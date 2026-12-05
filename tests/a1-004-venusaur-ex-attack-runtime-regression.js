'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const html=patchAttackEffectInitializationOrder(
    patchWeaknessPreview(fs.readFileSync('index.html','utf8'))
  );
  assert.match(html,/generic attack effect initialization order patch v2/);

  function method(source,name,signature){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing production method: '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not isolate production method: '+name);
    return source.slice(start+7,end+8);
  }

  const detailStart=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart=html.indexOf('{',detailStart);
  let depth=0,quote='',escaped=false,objectEnd=-1;
  for(let i=objectStart;i<html.length;i++){
    const ch=html[i];
    if(quote){
      if(escaped)escaped=false;
      else if(ch==='\\')escaped=true;
      else if(ch===quote)quote='';
      continue;
    }
    if(ch==='"'||ch==="'"){quote=ch;continue;}
    if(ch==='{')depth++;
    else if(ch==='}'&&--depth===0){objectEnd=i;break;}
  }
  assert.ok(objectEnd>objectStart,'embedded Japanese card detail cache must exist');
  const rawDetails=JSON.parse(html.slice(objectStart,objectEnd+1));
  const details=JSON.parse(JSON.stringify(rawDetails));
  const raw=rawDetails['A1-004'];
  assert.ok(raw&&raw.identityVerified,'A1-004 exact Japanese print identity must be verified');
  assert.equal(raw.nameJa,'フシギバナex');
  assert.equal(raw.hp,190);
  assert.equal(raw.typeJa,'草');
  assert.equal(raw.stageJa,'2進化');
  assert.equal(raw.weaknessText,'炎');
  assert.equal(raw.retreatCost,3);
  assert.deepEqual(raw.retreatEnergyIcons,['無'],
    'the embedded record contains one icon, while the exact Japanese A1-004 card face prints three');
  assert.deepEqual(raw.attacks,[
    {name:'はっぱカッター',damage:'60',effect:'',cost:{'草':1,'無':2}},
    {name:'ジャイアントブルーム',damage:'100',effect:'このポケモンのHPを30回復。',cost:{'草':2,'無':2}}
  ]);
  assert.deepEqual(raw.abilities,[]);
  assert.equal(raw.nationalDexNumber,null,
    'the embedded record is missing the National Pokédex number visibly printed on A1-004');
  assert.equal(japaneseCardDetailFieldPatches['A1-004'].nationalDexNumber,3,
    'A1-004 must use the printed species number No.0003');
  assert.equal(japaneseCardDetailFieldPatches['A1-004'].weaknessValue,'+20');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-004'].replaceRetreatEnergyIconsFrom,[['無']],
    'the Retreat icon correction must be guarded by the exact known prior one-icon value');

  applyJapaneseCardDetailFieldPatches(details);
  const detail=details['A1-004'];
  assert.equal(detail.nameJa,'フシギバナex');
  assert.equal(detail.nationalDexNumber,3);
  assert.equal(detail.weaknessValue,'+20');
  assert.equal(detail.hp,190);
  assert.equal(detail.typeJa,'草');
  assert.equal(detail.stageJa,'2進化');
  assert.equal(detail.weaknessText,'炎');
  assert.equal(detail.retreatCost,3);
  assert.deepEqual(detail.retreatEnergyIcons,['無','無','無']);
  assert.deepEqual(detail.abilities,[]);
  assert.deepEqual(detail.attacks,[
    {name:'はっぱカッター',damage:'60',effect:'',cost:{'草':1,'無':2}},
    {name:'ジャイアントブルーム',damage:'100',effect:'このポケモンのHPを30回復。',cost:{'草':2,'無':2}}
  ]);

  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,
    'production gameplay parser source must exist');
  const supplementSource=html.slice(supplementStart,supplementEnd);
  const parseGenericEffect=new Function(
    'return ({'+method(supplementSource,'parseGenericEffect')+'}).parseGenericEffect;'
  )();
  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parserContext={
    energyMap,
    typeMap:{Grass:'Grass',Fire:'Fire',Water:'Water',Lightning:'Lightning',Psychic:'Psychic',Fighting:'Fighting',Darkness:'Darkness',Metal:'Metal',Colorless:'Colorless',Dragon:'Dragon'},
    energyEffectType(value){
      const raw=String(value||'').trim();
      return energyMap[raw.toUpperCase()]||null;
    }
  };
  const parsedHeal=parseGenericEffect.call(parserContext,'Heal 30 damage from this Pokémon.');
  assert.deepEqual(parsedHeal,{selfHeal:30},
    'the production generic parser must recognize Giant Bloom self-healing');

  const CARD_MAP={
    'A1-004':{
      name:'Venusaur ex',jpName:'フシギバナex',sourceNameEN:'Venusaur ex',
      category:'Pokemon',type:'Grass',stage:'Stage2',isEx:true,pointValue:2,weakness:'Fire',
      attacks:[
        {
          name:'Razor Leaf',jpName:'はっぱカッター',
          cost:['Grass','Colorless','Colorless'],damage:60,text:'',genericEffect:null
        },
        {
          name:'Giant Bloom',jpName:'ジャイアントブルーム',
          cost:['Grass','Grass','Colorless','Colorless'],damage:100,
          text:'Heal 30 damage from this Pokémon.',genericEffect:parsedHeal
        }
      ]
    },
    neutralTarget:{
      name:'Neutral target',jpName:'弱点なしの対象',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,pointValue:1,
      weakness:'None',attacks:[]
    },
    fireAttacker:{
      name:'Fire test attacker',jpName:'炎の攻撃テスト',
      category:'Pokemon',type:'Fire',stage:'Basic',isEx:false,pointValue:1,
      attacks:[{
        name:'Fire Test',jpName:'ほのおテスト',cost:['Fire'],damage:40,text:'',genericEffect:null
      }]
    }
  };

  const canPay=new Function('CARD_MAP','return ({'+method(html,'canPay')+'}).canPay;')(CARD_MAP);
  const calcDamagePreview=new Function('CARD_MAP','return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses=new Function('CARD_MAP','return ({'+method(html,'attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness=new Function('CARD_MAP','return ({'+method(html,'attackDamageWithActiveWeakness')+'}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected=new Function('return ({'+method(html,'isAttackProtected')+'}).isAttackProtected;')();
  const preventFirstAttackDamage=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(html,'preventFirstAttackDamage')+'}).preventFirstAttackDamage;'
  )(CARD_MAP,card=>card?.jpName||card?.name||'ポケモン');

  const battleVfx={triggerAttackVfx(){}};
  const sound={attack(){},superEffective(){},draw(){}};
  const toasts=[],damageEvents=[],logs=[];
  const ui={toast(message){toasts.push(message);},openSelectModal(){}};
  const document={getElementById(){return null;}};
  const getCardDisplayName=card=>card?.jpName||card?.name||'ポケモン';
  const getCardDisplayAttackName=(_card,attack)=>attack?.jpName||attack?.name||'ワザ';
  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'production battle.attack method must exist');
  const attackSource=html.slice(attackStart,attackEnd);
  const attack=new Function(
    'CARD_MAP','ui','document','getCardDisplayName','getCardDisplayAttackName',
    'battleVfx','sound','TYPE_META','ENERGY_CODE_TO_TYPE','escapeHtml','setTimeout',
    'return ({'+attackSource+'}).attack;'
  )(
    CARD_MAP,ui,document,getCardDisplayName,getCardDisplayAttackName,
    battleVfx,sound,{}, {},value=>String(value??''),()=>{}
  );

  const razorPlayer={cardId:'A1-004',hp:150,maxHp:190,energies:['Grass','Colorless','Colorless'],status:null,under:[],tool:null};
  const razorTarget={cardId:'neutralTarget',hp:120,maxHp:120,energies:[],status:null,statusEffects:[],under:[],tool:null};
  const razorBoard={active:razorPlayer,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Grass','Colorless','Fire'],lastKOByOpponentAttack:null};
  const razorOpponent={active:razorTarget,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Fire'],lastKOByOpponentAttack:null};

  const battle=Object.assign({},{
    p:razorBoard,o:razorOpponent,turn:3,sessionId:1,over:false,actionLocked:false,
    phase:'play',currentSide:'player',pendingSelfKO:false,isOnlineP2P:false,
    isFirstTurnFor(){return false;},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return ({Grass:'Grass',Colorless:'Colorless',Fire:'Fire'})[value]||null;},
    canPay(...args){return canPay.call(this,...args);},
    calcDamagePreview(...args){return calcDamagePreview.call(this,...args);},
    attackDamageAfterDefenses(...args){return attackDamageAfterDefenses.call(this,...args);},
    attackDamageWithActiveWeakness(...args){return attackDamageWithActiveWeakness.call(this,...args);},
    isAttackProtected(...args){return isAttackProtected.call(this,...args);},
    preventFirstAttackDamage(...args){return preventFirstAttackDamage.call(this,...args);},
    showDmg(zone,amount,isWeak){damageEvents.push({zone,amount,isWeak});},
    log(message){logs.push(message);},
    render(){},
    resolveKnockoutBatch(){},
    attack
  });

  assert.equal(battle.canPay(razorPlayer,CARD_MAP['A1-004'].attacks[0].cost),true,
    'Razor Leaf must require one Grass plus two Colorless Energy');
  assert.equal(battle.canPay(razorPlayer,CARD_MAP['A1-004'].attacks[1].cost),false,
    'two Grass plus two Colorless Energy must be required for Giant Bloom, not Razor Leaf’s lower cost');
  battle.attack('player',0);
  assert.equal(razorTarget.hp,60,
    'the actual production resolver must apply Razor Leaf’s printed 60 damage');
  assert.equal(razorPlayer.hp,150,
    'Razor Leaf has no healing effect and must not heal the attacker');
  assert.deepEqual(damageEvents,[{zone:'opp-active',amount:60,isWeak:false}],
    'Razor Leaf must display 60 damage without Weakness against a neutral target');
  assert.ok(logs.some(message=>message.includes('はっぱカッター')&&message.includes('60ダメージ')),
    'the battle log must preserve the Japanese Razor Leaf name and damage');

  // Giant Bloom: exact four-Energy payment, 100 damage, and 30 self-healing.
  {
    const venusaur={cardId:'A1-004',hp:150,maxHp:190,energies:['Grass','Grass','Colorless','Colorless'],status:null,under:[],tool:null};
    const target={cardId:'neutralTarget',hp:150,maxHp:150,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const player={active:venusaur,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Grass','Colorless','Fire'],lastKOByOpponentAttack:null};
    const opponent={active:target,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Fire'],lastKOByOpponentAttack:null};
    battle.p=player;
    battle.o=opponent;
    battle.currentSide='player';
    assert.deepEqual(
      calcDamagePreview.call(battle,venusaur,CARD_MAP['A1-004'].attacks[1],target,'player'),
      {final:100,isWeak:false,isProtected:false},
      'Giant Bloom must deal exactly 100 damage to a target without Weakness'
    );
    battle.attack('player',1);
    assert.equal(target.hp,50,'Giant Bloom must deal the printed 100 damage');
    assert.equal(venusaur.hp,180,'Giant Bloom must heal the attacker by 30 HP');
    assert.deepEqual(venusaur.energies,['Grass','Grass','Colorless','Colorless'],
      'neither printed attack discards Energy');
  }

  // CPU Giant Bloom must use the same production damage and self-heal path.
  {
    const cpuVenusaur={cardId:'A1-004',hp:150,maxHp:190,energies:['Grass','Grass','Colorless','Colorless'],status:null,under:[],tool:null};
    const cpuTarget={cardId:'neutralTarget',hp:150,maxHp:150,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const cpuBoard={active:cpuVenusaur,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Grass','Colorless'],lastKOByOpponentAttack:null};
    const humanBoard={active:cpuTarget,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Fire'],lastKOByOpponentAttack:null};
    battle.p=humanBoard;
    battle.o=cpuBoard;
    battle.currentSide='opp';
    battle.attack('opp',1);
    assert.equal(cpuTarget.hp,50,'CPU Giant Bloom must deal the printed 100 damage');
    assert.equal(cpuVenusaur.hp,180,'CPU Giant Bloom must heal its own Venusaur ex by 30 HP');
    assert.deepEqual(damageEvents.slice(-1),[{zone:'player-active',amount:100,isWeak:false}],
      'CPU Giant Bloom must use the reverse Active HUD and preserve 100 damage');
  }

  // Healing must stop at the printed 190 HP maximum.
  {
    const venusaur={cardId:'A1-004',hp:180,maxHp:190,energies:['Grass','Grass','Colorless','Colorless'],status:null,under:[],tool:null};
    const target={cardId:'neutralTarget',hp:150,maxHp:150,energies:[],status:null,statusEffects:[],under:[],tool:null};
    battle.p={active:venusaur,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Grass','Colorless']};
    battle.o={active:target,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Fire']};
    battle.currentSide='player';
    battle.attack('player',1);
    assert.equal(venusaur.hp,190,
      'Giant Bloom must heal only the 10 missing HP and never exceed 190');
  }

  // The printed Fire Weakness +20 is tested against an Active A1-004.
  {
    const fireAttacker={cardId:'fireAttacker',hp:100,maxHp:100,energies:['Fire'],status:null,under:[],tool:null};
    const venusaurDefender={cardId:'A1-004',hp:190,maxHp:190,energies:[],status:null,statusEffects:[],under:[],tool:null};
    battle.p={active:fireAttacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Fire']};
    battle.o={active:venusaurDefender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Grass','Colorless']};
    battle.currentSide='player';
    assert.deepEqual(
      calcDamagePreview.call(battle,fireAttacker,CARD_MAP.fireAttacker.attacks[0],venusaurDefender,'player'),
      {final:60,isWeak:true,isProtected:false},
      'Fire Weakness +20 must turn a 40-damage Fire attack into 60 against Active A1-004'
    );
    battle.attack('player',0);
    assert.equal(venusaurDefender.hp,130,
      'the production resolver must apply the printed +20 Weakness to Active A1-004');
  }

  // The Pokémon ex rule is generic, but this exact print must receive two points on KO.
  {
    const resolveKnockoutBatch=new Function('CARD_MAP','getCardDisplayName',
      'return ({'+method(html,'resolveKnockoutBatch','\n      resolveKnockoutBatch({attackingSide=null')+'}).resolveKnockoutBatch;'
    )(CARD_MAP,getCardDisplayName);
    const exPokemon={cardId:'A1-004',hp:0,maxHp:190,under:[],energies:[],tool:null};
    const backup={cardId:'neutralTarget',hp:100,maxHp:100,under:[],energies:[],tool:null};
    const cpuAttacker={cardId:'fireAttacker',hp:80,maxHp:100,under:[],energies:[],tool:null};
    const koContext={
      over:false,turn:4,mode:'cpu',isOnlineP2P:false,
      resolvingAttackSide:'opp',resolvingKnockoutBatch:true,
      pendingSelfKO:false,pendingPromotionNext:null,pendingCpuPromotionAfterPlayer:false,
      promotionModalOpen:false,actionLocked:false,pendingRemotePassTurn:false,
      p:{active:exPokemon,bench:[backup],discard:[],points:0,name:'Player'},
      o:{active:cpuAttacker,bench:[],discard:[],points:0,name:'CPU'},
      log(){},render(){},showDmg(){},
      openPromotionSelector(){this.promotionOpened=true;},
      endMatch(winner,reason){this.over=true;this.winner=winner;this.reason=reason;},
      startTurn(){},syncToPeer(){}
    };
    assert.equal(CARD_MAP['A1-004'].isEx,true);
    assert.equal(CARD_MAP['A1-004'].pointValue,2);
    resolveKnockoutBatch.call(koContext,{
      attackingSide:'opp',attackingInst:cpuAttacker,defendingInst:exPokemon,afterAttack:true
    });
    assert.equal(koContext.o.points,2,
      'Knocking Out this exact Pokémon ex print must award the opponent two points');
    assert.equal(koContext.p.discard.includes('A1-004'),true,
      'the exact A1-004 print must be removed to discard on Knock Out');
    assert.equal(koContext.p.active,null);
    assert.equal(koContext.pendingSelfKO,true);
    assert.equal(koContext.pendingPromotionNext.side,'player');
  }

  console.log('A1-004 Venusaur ex exact-print, both attacks, Giant Bloom healing, HP cap, player/CPU runtime, Fire Weakness, and two-point ex Knock Out regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
