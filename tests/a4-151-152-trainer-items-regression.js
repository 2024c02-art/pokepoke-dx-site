'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');

  const source=fs.readFileSync('index.html','utf8');
  const detailStart=source.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd=source.indexOf(';\n    const japaneseCardDetail',detailStart);
  assert.ok(detailStart>=0&&detailEnd>detailStart,'Japanese print detail cache exists');
  const raw=JSON.parse(source.slice(source.indexOf('{',detailStart),detailEnd));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);

  const expected={
    'A4-151':{
      name:'エレメンタルつけかえ',
      subtype:'グッズ',
      effect:'自分のベンチポケモンから炎または水または雷エネルギーを1個選び、バトルポケモンにつけ替える。',
      secondary:'https://tcgpocket.centropkmn.com/ja_JP/a4/151-elemental-switch'
    },
    'A4-152':{
      name:'ゼニガメじょうろ',
      subtype:'グッズ',
      effect:'相手のバトルポケモンから炎エネルギーを1個トラッシュ。',
      secondary:'https://tcgpocket.centropkmn.com/ja_JP/a4/152-squirt-bottle'
    }
  };
  for(const [id,spec] of Object.entries(expected)){
    assert.equal(raw[id]?.id,id,id+' exact print ID');
    assert.equal(raw[id]?.identityVerified,true,id+' exact print identity must be verified');
    assert.equal(raw[id]?.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id,id+' Japanese record reference');
    assert.equal(raw[id]?.secondarySourceUrl,spec.secondary,id+' independent Japanese card-face reference');
    assert.equal(raw[id]?.nameJa,spec.name,id+' exact Japanese name');
    assert.equal(details[id]?.trainerTypeJa,spec.subtype,id+' Japanese Trainer subtype');
    assert.equal(details[id]?.cardEffectAvailable,true,id+' effect availability');
    assert.equal(details[id]?.cardEffectText,spec.effect,id+' complete Japanese Trainer effect');
    assert.ok(japaneseCardDetailFieldPatches[id],id+' print-specific guarded field patch is registered');
  }
  const twice=JSON.parse(JSON.stringify(details));
  applyJapaneseCardDetailFieldPatches(twice);
  assert.deepEqual(twice,details,'Trainer detail patches must be idempotent');

  const unlocked=patchCardVerificationPlayability(source);
  assert.match(unlocked,/'A4-151':'t_elemental_switch'/,'A4-151 must map to its exact runtime handler');
  assert.match(unlocked,/'A4-152':'t_squirt_bottle'/,'A4-152 must map to its exact runtime handler');
  assert.match(unlocked,/card\.playableEffectCardId=trainerEffectIds\[record\.key\]/,
    'only an exact Trainer print with a registered handler may be unlocked');

  let html=source;
  for(const [name,applyPatch] of HTML_RUNTIME_PATCHES){
    const next=applyPatch(html);
    assert.equal(typeof next,'string',name+' must return HTML source');
    html=next;
  }

  function extractMethod(source,name){
    const start=source.indexOf('\n      '+name+'(');
    assert.ok(start>=0,'missing production battle method '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not isolate production battle method '+name);
    return source.slice(start+7,end+8);
  }

  const CARD_MAP={
    'A4-151':{id:'A4-151',category:'Trainer',subType:'Item',playableEffectCardId:'t_elemental_switch'},
    'A4-152':{id:'A4-152',category:'Trainer',subType:'Item',playableEffectCardId:'t_squirt_bottle'}
  };
  const sound={draw(){}};
  const moveEnergy=new Function('CARD_MAP','sound',
    'return ({'+extractMethod(html,'resolveA4ElementalSwitch')+'}).resolveA4ElementalSwitch;'
  )(CARD_MAP,sound);
  const discardFire=new Function(
    'return ({'+extractMethod(html,'resolveA4SquirtBottle')+'}).resolveA4SquirtBottle;'
  )();

  // The production Trainer executor must open a choice and leave the Item in hand until selection.
  const execStart=html.indexOf('\n      async execTrainer(side, hIdx) {');
  const execEnd=html.indexOf('\n      resolveA4ElementalSwitch(',execStart);
  assert.ok(execStart>=0&&execEnd>execStart,'production Trainer executor exists');
  const execMethod=html.slice(execStart+7,execEnd);
  assert.match(execMethod,/if\(effectId==='t_elemental_switch'\)/,
    'A4-151 must enter the production preflight and target-selection branch');
  assert.match(execMethod,/resolveA4ElementalSwitch\(side,option\.i,option\.type,hIdx\)/,
    'the Item selection must call the production Energy transfer resolver');
  assert.match(execMethod,/else if \(effectId === 't_squirt_bottle'\) \{ this\.resolveA4SquirtBottle\(side\); \}/,
    'A4-152 must call the production Squirt Bottle resolver');
  assert.ok(execMethod.indexOf("if(effectId==='t_elemental_switch')")<execMethod.indexOf('s.hand.splice(hIdx, 1)'),
    'Elemental Switch must keep the card in hand until a valid target is selected');

  const methodUi={
    opened:null,
    toast(){},
    renderMiniCard(){return '<mini-card></mini-card>';},
    openSelectModal(title,markup,wide){this.opened={title,markup,wide};},
    closeSelectModal(){}
  };
  const execTrainer=new Function('CARD_MAP','sound','ui','escapeHtml','isRareCandyCard',
    'return ({'+execMethod+'}).execTrainer;'
  )(CARD_MAP,sound,methodUi,value=>String(value),()=>false);
  const selectionBoard={
    hand:['A4-151'],discard:[],
    active:{energies:[]},
    bench:[{cardId:'test-benched-pokemon',energies:['Fire','Water','Metal']}]
  };
  const selectionBattle={
    p:selectionBoard,o:{hand:[],active:null,bench:[]},turn:3,over:false,actionLocked:false,
    isOnlineP2P:false,
    canUseSupporter(){return true;},log(){},render(){},syncToPeer(){},
    resolveA4ElementalSwitch(){}
  };
  await execTrainer.call(selectionBattle,'player',0);
  assert.equal(methodUi.opened?.title,'エレメンタルつけかえ：移動するエネルギーを選択',
    'the production Trainer executor must ask the player to select one eligible Energy');
  assert.match(methodUi.opened.markup,/resolveA4ElementalSwitch\('player',0,'Fire',0\)/,
    'the selection UI must pass the selected Bench Pokémon and Fire Energy to the production helper');
  assert.match(methodUi.opened.markup,/resolveA4ElementalSwitch\('player',0,'Water',0\)/,
    'the selection UI must also offer eligible Water Energy');
  assert.deepEqual(selectionBoard.hand,['A4-151'],
    'the Item must remain in hand while the player is choosing');

  // All three allowed Energy types move exactly one unit and preserve unrelated Energy.
  for(const energyType of ['Fire','Water','Lightning']){
    const player={
      hand:['A4-151'],discard:[],
      active:{energies:['Psychic']},
      bench:[{cardId:'test-benched-pokemon',energies:[energyType,'Metal']}]
    };
    const log=[];
    let renders=0,syncs=0;
    const battle={
      p:player,o:{active:null,bench:[]},turn:3,over:false,actionLocked:false,isOnlineP2P:true,
      log(message){log.push(message);},
      render(){renders++;},
      syncToPeer(value){assert.equal(value,false);syncs++;}
    };
    assert.equal(moveEnergy.call(battle,'player',0,energyType,0),true,
      energyType+' Energy should transfer from the selected Bench Pokémon');
    assert.deepEqual(player.active.energies,['Psychic',energyType],
      energyType+' Energy must attach to the Active Pokémon');
    assert.deepEqual(player.bench[0].energies,['Metal'],
      'exactly one selected Energy must leave the Bench Pokémon');
    assert.deepEqual(player.hand,[],'the Item is consumed once the selected transfer succeeds');
    assert.deepEqual(player.discard,['A4-151'],'the used Item must be discarded');
    assert.equal(renders,1,'the board must re-render after transfer');
    assert.equal(syncs,1,'the player transfer must sync to the online opponent');
    assert.ok(log.some(message=>message.includes('つけ替えた')),
      'the transfer must be logged');
  }

  {
    const player={hand:['A4-151'],discard:[],active:{energies:[]},bench:[{cardId:'test',energies:['Psychic','Metal']}]};
    const battle={p:player,o:{},turn:3,over:false,actionLocked:false,isOnlineP2P:false,
      log(){},render(){},syncToPeer(){}};
    assert.equal(moveEnergy.call(battle,'player',0,'Psychic',0),false,
      'Elemental Switch must reject non-Fire/Water/Lightning Energy');
    assert.deepEqual(player.hand,['A4-151'],'invalid transfer must not consume the Item');
    assert.deepEqual(player.bench[0].energies,['Psychic','Metal'],'invalid transfer must not change the Bench');
  }

  {
    const player={hand:['A4-151'],discard:[],active:{energies:[]},bench:[{cardId:'test',energies:['Fire']}]};
    player.itemBlockedUntilTurn=4;
    const battle={p:player,o:{},turn:4,over:false,actionLocked:false,isOnlineP2P:false,
      log(){},render(){},syncToPeer(){}};
    assert.equal(moveEnergy.call(battle,'player',0,'Fire',0),false,
      'the transfer helper must obey the current Item lock');
    player.itemBlockedUntilTurn=0;
    battle.actionLocked=true;
    assert.equal(moveEnergy.call(battle,'player',0,'Fire',0),false,
      'the transfer helper must also reject an action-locked board');
    assert.deepEqual(player.hand,['A4-151'],'a blocked transfer must leave the Item in hand');
  }

  // Direct Squirt Bottle resolver: remove one opponent Fire Energy, preserve every other type.
  {
    const player={active:{energies:['Fire','Water']}};
    const opponent={active:{energies:['Water','Fire','Fire','Lightning']}};
    const log=[];
    const battle={p:player,o:opponent,log(message){log.push(message);}};
    assert.equal(discardFire.call(battle,'player'),true,'the Squirt Bottle must discard Fire Energy');
    assert.deepEqual(opponent.active.energies,['Water','Fire','Lightning'],
      'the opponent Active loses exactly one Fire Energy');
    assert.ok(log.some(message=>message.includes('炎エネルギーを1個トラッシュ')),
      'the Squirt Bottle discard is logged');
    assert.equal(discardFire.call(battle,'player'),true,
      'a second use may discard a second Fire Energy if one remains');
    assert.deepEqual(opponent.active.energies,['Water','Lightning']);
    assert.equal(discardFire.call(battle,'player'),false,'no Fire Energy means no additional discard');
    assert.deepEqual(opponent.active.energies,['Water','Lightning'],'non-Fire Energy remains attached');
    assert.equal(discardFire.call(battle,'opp'),true,'CPU use must target the human player Active Pokémon');
    assert.deepEqual(player.active.energies,['Water'],'CPU-side Squirt Bottle removes Fire from the opposite Active');
  }

  // Exercise actual execTrainer consumption and the production Squirt Bottle resolver together.
  {
    const player={hand:['A4-152'],discard:[],active:{energies:[]},bench:[]};
    const opponent={active:{energies:['Water','Fire','Lightning']}};
    const logs=[];
    let renders=0,syncs=0;
    const battle={
      p:player,o:opponent,turn:3,over:false,actionLocked:false,isOnlineP2P:false,
      canUseSupporter(){return true;},
      resolveA4SquirtBottle(side){return discardFire.call(this,side);},
      log(message){logs.push(message);},render(){renders++;},syncToPeer(){syncs++;}
    };
    await execTrainer.call(battle,'player',0);
    assert.deepEqual(player.hand,[],'the used Squirt Bottle leaves the hand');
    assert.deepEqual(player.discard,['A4-152'],'the used Squirt Bottle enters the discard pile');
    assert.deepEqual(opponent.active.energies,['Water','Lightning'],
      'the production Trainer executor must trigger the exact opponent Active Fire Energy discard');
    assert.equal(renders,1,'the production Trainer executor refreshes the board after use');
    assert.equal(syncs,0,'offline use does not invoke online synchronization');
    assert.ok(logs.some(message=>message.includes('炎エネルギーを1個トラッシュ')),
      'the production Trainer executor and helper log the Squirt Bottle effect');
  }

  console.log('A4-151 Elemental Switch and A4-152 Squirt Bottle Japanese print, unlock and production runtime regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
