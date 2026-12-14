'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  const {patchIlimaKaiIonoTrainers}=await import('../functions/ilima-kai-iono-trainers.mjs');
  const {audit}=require('../scripts/audit-japanese-card-detail-coverage.js');
  const source=fs.readFileSync('index.html','utf8');
  const ids=['A4-157','A4-197'];
  const effect='ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。';

  const detailStart=source.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd=source.indexOf(';\n    const japaneseCardDetail',detailStart);
  assert.ok(detailStart>=0&&detailEnd>detailStart,'embedded Japanese card detail data exists');
  const raw=JSON.parse(source.slice(source.indexOf('{',detailStart),detailEnd));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);
  for(const id of ids){
    const card=details[id];
    assert.ok(card?.identityVerified,id+' exact print identity is present');
    assert.equal(card.nameJa,'コトネ',id+' Japanese name');
    assert.equal(card.trainerTypeJa,'サポート',id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' effect is declared');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese effect text');
    assert.ok(card.sourceUrl,id+' retains its print-specific record reference');
    assert.ok(card.secondarySourceUrl,id+' retains an independent Japanese reference');
  }
  const detailAudit=audit(source,japaneseCardDetailFieldPatches);
  for(const id of ids){
    assert.ok(detailAudit.completeTrainerEffectTextIds.includes(id),id+' passes the Japanese Trainer effect-text gate');
    assert.equal((detailAudit.trainerEffectTextGaps||[]).some(item=>item.id===id),false,id+' has no Trainer effect-text gap');
  }

  let patched=source;
  for(const [name,apply] of HTML_RUNTIME_PATCHES){
    const next=apply(patched);
    assert.equal(typeof next,'string',name+' returns HTML');
    assert.notEqual(next,patched,name+' applies in production order');
    patched=next;
  }
  assert.match(patched,/'A4-157':'t_kotone'/,'regular Kotone print has the exact runtime alias');
  assert.match(patched,/'A4-197':'t_kotone'/,'alternate Kotone print has the exact runtime alias');
  assert.match(patched,/resolveKotone\(side,benchIndex,hIdx\)/,'Kotone has its own validated production resolver');

  const once=patchIlimaKaiIonoTrainers(source);
  assert.notEqual(once,source,'the existing registered Trainer runtime patch applies');
  assert.equal(patchIlimaKaiIonoTrainers(once),once,'the Trainer runtime patch remains idempotent');

  const CARD_MAP={
    kotone:{id:'kotone',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kotone'},
    active:{id:'active',name:'バトル中のポケモン',category:'Pokemon',type:'Colorless',hp:100},
    benchA:{id:'benchA',name:'ベンチA',category:'Pokemon',type:'Water',hp:90},
    benchB:{id:'benchB',name:'ベンチB',category:'Pokemon',type:'Metal',hp:120}
  };
  const getCardDisplayName=card=>card?.name||'カード';
  const uiState={modal:null,toasts:[]};
  const ui={
    toast(message){uiState.toasts.push(message);},
    renderMiniCard(id){return '<span>'+id+'</span>';},
    openSelectModal(title,html,required){uiState.modal={title,html,required};},
    closeSelectModal(){}
  };
  const sound={draw(){},energy(){}};
  const bindings={
    CARD_MAP,
    getCardDisplayName,
    sound,
    ui,
    onlineLobby:{conn:{send(){}}},
    isRareCandyCard:()=>false,
    escapeHtml:value=>String(value||''),
    TYPE_META:{},
    CARD_DATA_SUPPLEMENT:{}
  };
  function extractMethod(html,startMarker,endMarker,name){
    const start=html.indexOf(startMarker);
    const end=html.indexOf(endMarker,start);
    assert.ok(start>=0&&end>start,name+' production method exists');
    const method=html.slice(start,end).trim();
    const argNames=Object.keys(bindings);
    return new Function(...argNames,'return ({'+method+'}).'+name+';')(...argNames.map(key=>bindings[key]));
  }
  const execTrainer=extractMethod(
    patched,'      async execTrainer(side, hIdx) {','\n      resolveKotone(','execTrainer'
  );
  const resolveKotone=extractMethod(
    patched,'      resolveKotone(side,benchIndex,hIdx) {','\n      resolveOpponentActiveSwitch(','resolveKotone'
  );
  const resolveSabrina=extractMethod(
    patched,'      resolveSabrina(victimSide, benchIndex) {','\n      // CPU picks its own new Active','resolveSabrina'
  );

  function makeBoard(){
    return {
      hand:['kotone'],
      discard:[],
      active:{cardId:'active',hp:60,maxHp:100,statuses:['Poisoned'],energies:[]},
      bench:[{cardId:'benchA',hp:90,maxHp:90,statuses:[],energies:[]}],
      supporterUsed:false
    };
  }
  function makeBattle(player,opponent,online=false,chosenIndex=0){
    const logs=[];
    let renders=0,syncs=0;
    const battle={
      p:player,o:opponent,over:false,actionLocked:false,turn:4,isOnlineP2P:online,
      canUseSupporter:()=>true,
      chooseOwnActiveIndex:()=>chosenIndex,
      clearSpecialConditions(inst){inst.statuses=[];},
      log(message){logs.push(message);},
      render(){renders++;},
      syncToPeer(){syncs++;},
      resolveKotone,
      resolveSabrina
    };
    return {battle,logs,get renders(){return renders;},get syncs(){return syncs;}};
  }

  // Player flow: a damaged Active is required, the Bench is selectable, and the Supporter is consumed only after selection.
  const playerBoard=makeBoard();
  const playerContext=makeBattle(playerBoard,{hand:[],discard:[],active:null,bench:[]},true);
  await execTrainer.call(playerContext.battle,'player',0);
  assert.ok(uiState.modal,'Kotone should open a Bench selection modal for the player');
  assert.equal(uiState.modal.required,false,'the player may leave the selection without consuming the card');
  assert.ok(uiState.modal.html.includes("battle.resolveKotone('player',0,0)"),
    'the modal must submit the selected Bench index and the original hand index');
  assert.deepEqual(playerBoard.hand,['kotone'],'Kotone remains in hand until a valid replacement is chosen');
  assert.equal(resolveKotone.call(playerContext.battle,'player',0,0),true,'a valid Kotone selection resolves');
  assert.deepEqual(playerBoard.hand,[],'Kotone leaves the hand after success');
  assert.deepEqual(playerBoard.discard,['kotone'],'Kotone is discarded after success');
  assert.equal(playerBoard.supporterUsed,true,'Kotone consumes the Supporter action');
  assert.equal(playerBoard.active.cardId,'benchA','the selected Benched Pokémon becomes Active');
  assert.equal(playerBoard.active.movedToActiveTurn,4,'the newly Active Pokémon is marked for the current turn');
  assert.equal(playerBoard.bench[0].cardId,'active','the previous Active moves to the Bench');
  assert.deepEqual(playerBoard.bench[0].statuses,[],'switching clears Special Conditions from the outgoing Active');
  assert.equal(playerContext.syncs,1,'the successful online switch synchronizes the board');
  assert.ok(playerContext.logs.some(message=>message.includes('コトネ')),'the effect is logged');

  // No damaged Active: do not open a selection and do not consume the Supporter.
  const undamaged=makeBoard();
  undamaged.active.hp=undamaged.active.maxHp;
  uiState.modal=null;
  const undamagedContext=makeBattle(undamaged,{hand:[],discard:[],active:null,bench:[]});
  await execTrainer.call(undamagedContext.battle,'player',0);
  assert.equal(uiState.modal,null,'an undamaged Active does not open the selection modal');
  assert.deepEqual(undamaged.hand,['kotone'],'an invalid use does not consume Kotone');
  assert.equal(undamagedContext.syncs,0);

  // No Bench replacement: the Supporter remains usable and in hand.
  const noBench=makeBoard();
  noBench.bench=[];
  const noBenchContext=makeBattle(noBench,{hand:[],discard:[],active:null,bench:[]});
  await execTrainer.call(noBenchContext.battle,'player',0);
  assert.deepEqual(noBench.hand,['kotone'],'Kotone cannot be consumed without a Benched replacement');

  // CPU flow: use the same production resolver and switch the chosen Benched Pokémon.
  const cpuBoard=makeBoard();
  cpuBoard.bench.push({cardId:'benchB',hp:120,maxHp:120,statuses:[],energies:[]});
  const cpuContext=makeBattle({hand:[],discard:[],active:null,bench:[]},cpuBoard,false,1);
  await execTrainer.call(cpuContext.battle,'opp',0);
  assert.equal(cpuBoard.active.cardId,'benchB','CPU Kotone selects the production helper chosen Bench Pokémon');
  assert.deepEqual(cpuBoard.hand,[]);
  assert.deepEqual(cpuBoard.discard,['kotone']);
  assert.equal(cpuBoard.supporterUsed,true);
  assert.equal(cpuContext.syncs,0,'the local CPU path does not send a P2P update');

  // The resolver also rejects stale or invalid target indices without consuming the Supporter.
  const stale=makeBoard();
  const staleContext=makeBattle(stale,{hand:[],discard:[],active:null,bench:[]});
  assert.equal(resolveKotone.call(staleContext.battle,'player',4,0),false);
  assert.deepEqual(stale.hand,['kotone']);
  assert.deepEqual(stale.discard,[]);

  console.log('A4-157 / A4-197 Kotone exact-detail, playability, player, CPU, invalid-target and online regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
