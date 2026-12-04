// A1-185 Dragonite: exact effect parsing and production battle resolution.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const {patchRandomOpponentPokemonDamage}=await import('../functions/random-opponent-pokemon-damage.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchRandomOpponentPokemonDamage(
    patchAttackEffectInitializationOrder(patchWeaknessPreview(source))
  );

  function extractMethod(sourceText,name){
    const start=sourceText.indexOf('\n      '+name+'(');
    assert.ok(start>=0,'missing production method: '+name);
    const end=sourceText.indexOf('\n      },',start);
    assert.ok(end>start,'could not isolate production method: '+name);
    return sourceText.slice(start+7,end+8);
  }

  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'production card data supplement must exist');
  const supplement=html.slice(supplementStart,supplementEnd);
  const parseGenericEffect=new Function('return ({'+
    extractMethod(supplement,'parseGenericEffect')+'}).parseGenericEffect;')();
  const parseCost=new Function('return ({'+
    extractMethod(supplement,'parseCost')+'}).parseCost;')();
  const attacksFrom=new Function('return ({'+
    extractMethod(supplement,'attacksFrom')+'}).attacksFrom;')();

  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parserContext={
    energyMap,
    energyEffectType(value){
      const raw=String(value||'').trim();
      return energyMap[raw.toUpperCase()]||({grass:'Grass',fire:'Fire',water:'Water',lightning:'Lightning',psychic:'Psychic',fighting:'Fighting',darkness:'Darkness',metal:'Metal',colorless:'Colorless',dragon:'Dragon'})[raw.toLowerCase()]||null;
    },
    parseGenericEffect,
    parseCost
  };

  const printedEnglishEffect="1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.";
  assert.deepEqual(parseGenericEffect.call(parserContext,printedEnglishEffect),{
    randomOpponentPokemonDamage:50,
    randomOpponentPokemonDamageCount:4
  },'A1-185 must parse all opponent Pokémon, not only Benched targets, four times for 50 each');

  const parsedAttacks=attacksFrom.call(parserContext,{
    attacks:{
      1:{name:'Draco Meteor',cost:'WLCC',damage:null,effect:printedEnglishEffect},
      2:{name:null,cost:null,damage:null,effect:null}
    }
  });
  assert.equal(parsedAttacks.length,1);
  const dragoniteAttack=parsedAttacks[0];
  assert.deepEqual(dragoniteAttack.cost,['Water','Lightning','Colorless','Colorless'],
    'A1-185 must parse its exact Water + Lightning + two Colorless attack cost');
  assert.equal(dragoniteAttack.damage,0,
    'Draco Meteor has no printed numeric base damage and must not add a base 50');
  assert.equal(dragoniteAttack.damageLabel,'');
  assert.deepEqual(dragoniteAttack.genericEffect,{
    randomOpponentPokemonDamage:50,
    randomOpponentPokemonDamageCount:4
  });
  assert.equal(dragoniteAttack.unsupportedEffect,false,
    'the printed Dragonite random damage effect must be supported by the generic parser');

  const CARD_MAP={
    'A1-185':{
      name:'Dragonite',jpName:'カイリュー',sourceNameEN:'Dragonite',
      category:'Pokemon',type:'Dragon',stage:'Stage2',isEx:false,hp:160,weakness:'None',
      attacks:[dragoniteAttack]
    },
    'A1-244':{
      name:'Dragonite',jpName:'カイリュー',sourceNameEN:'Dragonite',
      category:'Pokemon',type:'Dragon',stage:'Stage2',isEx:false,hp:160,weakness:'None',
      attacks:[dragoniteAttack]
    },
    weakTarget:{
      name:'Weak Target',jpName:'弱点のポケモン',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,weakness:'Dragon',
      attacks:[]
    },
    neutralTarget:{
      name:'Neutral Target',jpName:'ベンチのポケモン',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,weakness:'None',
      attacks:[]
    }
  };

  const canPay=new Function('CARD_MAP','return ({'+extractMethod(html,'canPay')+'}).canPay;')(CARD_MAP);
  const calcDamagePreview=new Function('CARD_MAP','return ({'+extractMethod(html,'calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses=new Function('CARD_MAP','return ({'+extractMethod(html,'attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness=new Function('CARD_MAP','return ({'+extractMethod(html,'attackDamageWithActiveWeakness')+'}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected=new Function('return ({'+extractMethod(html,'isAttackProtected')+'}).isAttackProtected;')();
  const preventFirstAttackDamage=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+extractMethod(html,'preventFirstAttackDamage')+'}).preventFirstAttackDamage;'
  )(CARD_MAP,card=>card?.jpName||card?.name||'Pokémon');

  const toasts=[],damageEvents=[],logs=[];
  const getCardDisplayName=card=>card?.jpName||card?.name||'Pokémon';
  const getCardDisplayAttackName=(_card,attack)=>attack?.jpName||attack?.name||'ワザ';
  const ui={toast(message){toasts.push(String(message));},openSelectModal(){}};
  const document={getElementById(){return null;}};
  const battleVfx={triggerAttackVfx(){}};
  const sound={attack(){},superEffective(){},draw(){}};
  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'production battle.attack resolver must exist');
  const attack=new Function(
    'CARD_MAP','ui','document','getCardDisplayName','getCardDisplayAttackName',
    'battleVfx','sound','TYPE_META','ENERGY_CODE_TO_TYPE','escapeHtml','setTimeout',
    'return ({'+html.slice(attackStart,attackEnd)+'}).attack;'
  )(
    CARD_MAP,ui,document,getCardDisplayName,getCardDisplayAttackName,
    battleVfx,sound,{}, {},value=>String(value??''),()=>{}
  );

  function makeBoardPokemon(cardId,hp,energies=[]){
    return {cardId,hp,maxHp:hp,energies:[...energies],status:null,statusEffects:[],under:[],tool:null};
  }
  function makeBattle(attackerSide,{activeHp=400,benchHp=null,activeCard='weakTarget',benchCard='neutralTarget',attackerPrint='A1-185'}={}){
    const attacker=makeBoardPokemon(attackerPrint,160,['Water','Lightning','Colorless','Colorless']);
    const defendingActive=makeBoardPokemon(activeCard,activeHp);
    const defendingBench=benchHp==null?null:makeBoardPokemon(benchCard,benchHp);
    const attackerBoard={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Water','Lightning','Colorless'],lastKOByOpponentAttack:null};
    const defendingBoard={active:defendingActive,bench:defendingBench?[defendingBench]:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:[],lastKOByOpponentAttack:null};
    const p=attackerSide==='player'?attackerBoard:defendingBoard;
    const o=attackerSide==='player'?defendingBoard:attackerBoard;
    return {
      p,o,turn:3,sessionId:1,over:false,actionLocked:false,
      phase:'play',currentSide:attackerSide,pendingSelfKO:false,isOnlineP2P:false,
      isFirstTurnFor(){return false;},
      hasPokemonNamed(){return false;},
      energyEffectType(value){return ({Water:'Water',Lightning:'Lightning',Colorless:'Colorless',Dragon:'Dragon'})[value]||null;},
      canPay(...args){return canPay.call(this,...args);},
      calcDamagePreview(...args){return calcDamagePreview.call(this,...args);},
      attackDamageAfterDefenses(...args){return attackDamageAfterDefenses.call(this,...args);},
      attackDamageWithActiveWeakness(...args){return attackDamageWithActiveWeakness.call(this,...args);},
      isAttackProtected(...args){return isAttackProtected.call(this,...args);},
      preventFirstAttackDamage(...args){return preventFirstAttackDamage.call(this,...args);},
      showDmg(zone,amount,isWeak){damageEvents.push({zone,amount,isWeak});},
      log(message){logs.push(String(message));},
      render(){},
      resolveKnockoutBatch(){},
      startTurn(){},
      attack
    };
  }

  // The four-symbol cost must be paid exactly; three Energy cannot use the attack.
  {
    const battle=makeBattle('player');
    const attacker=battle.p.active;
    attacker.energies=['Water','Lightning','Colorless'];
    assert.equal(battle.canPay(attacker,dragoniteAttack.cost),false,
      'Water + Lightning + one Colorless must not pay the four-Energy Draco Meteor cost');
    battle.attack('player',0);
    assert.equal(battle.o.active.hp,400,'an unpaid Draco Meteor must not resolve');
    assert.ok(toasts.some(message=>message.includes('エネルギーが足りません')),
      'the player must receive the normal insufficient-Energy message');
  }

  // Four repeated selections of the opponent Active apply Active-only Weakness.
  // Base damage remains zero; only the four 50-damage hits (70 with Weakness) resolve.
  {
    const battle=makeBattle('player',{activeHp:400});
    const originalRandom=Math.random;
    damageEvents.length=0;logs.length=0;
    try{
      Math.random=()=>0;
      battle.attack('player',0);
    }finally{Math.random=originalRandom;}
    assert.equal(battle.o.active.hp,120,'four 50-damage hits plus Active Weakness must deal exactly 280, with no extra base 50');
    assert.deepEqual(damageEvents,Array.from({length:4},()=>({zone:'opp-active',amount:70,isWeak:true})),
      'each of the four selected Active hits must receive Weakness and use the opponent Active HUD');
    assert.equal(logs.filter(line=>line.includes('りゅうせいぐん！')).length,4,
      'the attack log must show exactly four random hits');
  }

  // An Active hit can Knock Out the Active Pokémon; later hits must then select
  // from the remaining Bench Pokémon. Bench hits receive no Weakness bonus.
  {
    const battle=makeBattle('player',{activeHp:70,benchHp:250});
    const originalRandom=Math.random;
    damageEvents.length=0;logs.length=0;
    try{
      Math.random=()=>0;
      battle.attack('player',0);
    }finally{Math.random=originalRandom;}
    assert.equal(battle.o.active.hp,0,'the Active Pokémon must be Knocked Out by the first 50 + 20 Weakness hit');
    assert.equal(battle.o.bench[0].hp,100,'the three later selections must hit the remaining Bench Pokémon for 50 each without Weakness');
    assert.deepEqual(damageEvents,[{zone:'opp-active',amount:70,isWeak:true}],
      'only the Active hit should be displayed in the Active HUD');
    assert.equal(logs.filter(line=>line.includes('りゅうせいぐん！')).length,4,
      'the attack must complete all four selections, redistributing after a Knock Out');
  }

  // The same production resolver works when CPU attacks the player's Active Pokémon.
  {
    const battle=makeBattle('opp',{activeHp:400});
    const originalRandom=Math.random;
    damageEvents.length=0;logs.length=0;
    try{
      Math.random=()=>0;
      battle.attack('opp',0);
    }finally{Math.random=originalRandom;}
    assert.equal(battle.p.active.hp,120,"CPU Draco Meteor must apply four 50 + 20 Weakness hits to the player Active");
    assert.deepEqual(damageEvents,Array.from({length:4},()=>({zone:'player-active',amount:70,isWeak:true})),
      'CPU random hits must use the reverse player Active HUD');
  }

  // The A1-244 alternate-art print must execute the same printed effect under its own exact print ID.
  {
    const battle=makeBattle('player',{activeHp:400,attackerPrint:'A1-244'});
    const originalRandom=Math.random;
    damageEvents.length=0;logs.length=0;
    try{
      Math.random=()=>0;
      assert.equal(battle.p.active.cardId,'A1-244');
      assert.equal(battle.canPay(battle.p.active,dragoniteAttack.cost),true,
        'A1-244 must pay the same Water + Lightning + two Colorless printed cost');
      battle.attack('player',0);
    }finally{Math.random=originalRandom;}
    assert.equal(battle.o.active.hp,120,
      'A1-244 production attack resolution must deal four 50-damage hits plus Active Weakness +20');
    assert.deepEqual(damageEvents,Array.from({length:4},()=>({zone:'opp-active',amount:70,isWeak:true})),
      'A1-244 must resolve the four random hits through the production Active Weakness path');
    assert.equal(logs.filter(line=>line.includes('りゅうせいぐん！')).length,4,
      'A1-244 must complete all four random hits under its alternate print ID');
  }

  console.log('Dragonite A1-185 exact parser, Energy cost, effect-only damage, Active Weakness, Bench targeting, Knock Out redistribution, CPU runtime, and A1-244 alternate-print runtime regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
