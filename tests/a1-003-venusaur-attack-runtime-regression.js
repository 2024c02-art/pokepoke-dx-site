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

  function method(source,name){
    const start=source.indexOf('\n      '+name+'(');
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
  const raw=rawDetails['A1-003'];
  assert.ok(raw&&raw.identityVerified,'A1-003 exact Japanese print identity must be verified');
  assert.equal(raw.nameJa,'フシギバナ');
  assert.equal(raw.hp,160);
  assert.equal(raw.typeJa,'草');
  assert.equal(raw.stageJa,'2進化');
  assert.equal(raw.weaknessText,'炎');
  assert.equal(raw.retreatCost,3);
  assert.deepEqual(raw.retreatEnergyIcons,['無'],
    'the embedded record contains one icon, while the exact Japanese card face prints three');
  assert.deepEqual(raw.attacks,[{
    name:'メガドレイン',damage:'80',effect:'このポケモンのHPを30回復。',cost:{'草':2,'無':2}
  }]);
  assert.deepEqual(raw.abilities,[]);
  assert.equal(raw.nationalDexNumber,null,
    'the embedded record is missing the National Pokédex number visibly printed on A1-003');
  assert.equal(japaneseCardDetailFieldPatches['A1-003'].nationalDexNumber,3,
    'the exact-print correction must use the printed No.0003');
  assert.equal(japaneseCardDetailFieldPatches['A1-003'].weaknessValue,'+20',
    'the exact Japanese print carries Fire Weakness +20');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-003'].replaceRetreatEnergyIconsFrom,[['無']],
    'the Retreat icon correction must be guarded by the exact known prior one-icon value');

  applyJapaneseCardDetailFieldPatches(details);
  const detail=details['A1-003'];
  assert.equal(detail.nameJa,'フシギバナ');
  assert.equal(detail.nationalDexNumber,3,'A1-003 printed National Pokédex number must be 0003');
  assert.equal(detail.weaknessValue,'+20');
  assert.equal(detail.hp,160);
  assert.equal(detail.typeJa,'草');
  assert.equal(detail.stageJa,'2進化');
  assert.equal(detail.weaknessText,'炎');
  assert.equal(detail.retreatCost,3);
  assert.deepEqual(detail.retreatEnergyIcons,['無','無','無'],
    'A1-003 must display the three Retreat icons printed on the exact card face');
  assert.deepEqual(detail.abilities,[]);
  assert.deepEqual(detail.attacks,[{
    name:'メガドレイン',damage:'80',effect:'このポケモンのHPを30回復。',cost:{'草':2,'無':2}
  }]);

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
  const parsedEffect=parseGenericEffect.call(parserContext,'Heal 30 damage from this Pokémon.');
  assert.deepEqual(parsedEffect,{selfHeal:30},
    'the actual production generic effect parser must recognize Mega Drain self-healing');
  assert.deepEqual(parseGenericEffect.call(parserContext,'Heal 30 damage from this Pokémon'),{selfHeal:30},
    'the parser must also preserve the same effect when normalized without punctuation');

  const CARD_MAP={
    'A1-003':{
      name:'Venusaur',jpName:'フシギバナ',sourceNameEN:'Venusaur',
      category:'Pokemon',type:'Grass',stage:'Stage2',isEx:false,weakness:'Fire',
      attacks:[{
        name:'Mega Drain',jpName:'メガドレイン',
        cost:['Grass','Grass','Colorless','Colorless'],
        damage:80,text:'Heal 30 damage from this Pokémon.',genericEffect:parsedEffect
      }]
    },
    neutralTarget:{
      name:'Neutral target',jpName:'弱点なしの対象',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,
      weakness:'None',attacks:[]
    },
    fireAttacker:{
      name:'Fire test attacker',jpName:'炎の攻撃テスト',
      category:'Pokemon',type:'Fire',stage:'Basic',isEx:false,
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

  const venusaur={cardId:'A1-003',hp:100,maxHp:160,energies:['Grass','Grass','Colorless'],status:null,under:[],tool:null};
  const defender={cardId:'neutralTarget',hp:120,maxHp:120,energies:[],status:null,statusEffects:[],under:[],tool:null};
  const player={active:venusaur,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Grass','Colorless','Fire'],lastKOByOpponentAttack:null};
  const opponent={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Fire'],lastKOByOpponentAttack:null};

  const battle=Object.assign({},{
    p:player,o:opponent,turn:3,sessionId:1,over:false,actionLocked:false,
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

  assert.equal(battle.canPay(venusaur,CARD_MAP['A1-003'].attacks[0].cost),false,
    'two Grass plus one Colorless Energy must not pay the printed Grass x2 + Colorless x2 cost');
  const beforeAttackLogs=logs.length;
  battle.attack('player',0);
  assert.equal(defender.hp,120,'Mega Drain must not resolve while one Colorless Energy is missing');
  assert.equal(venusaur.hp,100,'an unpaid Mega Drain must not trigger its self-heal effect');
  assert.equal(logs.length,beforeAttackLogs,'an unpaid Mega Drain must not write a successful attack log');
  assert.ok(toasts.some(message=>message.includes('エネルギーが足りません')),
    'the player must receive the existing insufficient-Energy message');

  venusaur.energies.push('Colorless');
  assert.equal(battle.canPay(venusaur,CARD_MAP['A1-003'].attacks[0].cost),true,
    'two Grass plus two Colorless Energy must pay the exact printed attack cost');
  assert.deepEqual(
    calcDamagePreview.call(battle,venusaur,CARD_MAP['A1-003'].attacks[0],defender,'player'),
    {final:80,isWeak:false,isProtected:false},
    'Mega Drain must deal its printed 80 damage to a target without Weakness'
  );
  battle.attack('player',0);
  assert.equal(defender.hp,40,
    'the actual production battle resolver must apply the printed 80 Mega Drain damage');
  assert.equal(venusaur.hp,130,
    'the actual production battle resolver must heal 30 HP after Mega Drain damages the opponent');
  assert.deepEqual(damageEvents,[{zone:'opp-active',amount:80,isWeak:false}],
    'the player attack must show the printed 80 damage without a Weakness bonus');
  assert.ok(logs.some(message=>message.includes('メガドレイン')&&message.includes('80ダメージ')),
    'the battle log must preserve the Japanese attack name and printed 80 damage');
  assert.deepEqual(venusaur.energies,['Grass','Grass','Colorless','Colorless'],
    'Mega Drain does not discard attached Energy');

  // The CPU uses the same production resolver, including the self-heal effect.
  {
    const cpuVenusaur={cardId:'A1-003',hp:100,maxHp:160,energies:['Grass','Grass','Colorless','Colorless'],status:null,under:[],tool:null};
    const cpuTarget={cardId:'neutralTarget',hp:120,maxHp:120,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const cpuBoard={active:cpuVenusaur,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Grass','Colorless'],lastKOByOpponentAttack:null};
    const humanBoard={active:cpuTarget,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Fire'],lastKOByOpponentAttack:null};
    battle.p=humanBoard;
    battle.o=cpuBoard;
    battle.currentSide='opp';
    battle.attack('opp',0);
    assert.equal(cpuTarget.hp,40,'the CPU Mega Drain must deal the printed 80 damage');
    assert.equal(cpuVenusaur.hp,130,'the CPU must also heal its own Venusaur by exactly 30 HP');
    assert.deepEqual(damageEvents.slice(-1),[{zone:'player-active',amount:80,isWeak:false}],
      'the CPU attack must use the reverse Active HUD while preserving the printed damage');
    assert.ok(logs.some(message=>message.includes('メガドレイン')&&message.includes('80ダメージ')),
      'the CPU battle log must preserve the Japanese attack name and damage');
  }

  // Healing is capped at the printed 160 HP maximum and never overheals.
  {
    venusaur.hp=150;
    defender.hp=120;
    battle.p=player;
    battle.o=opponent;
    battle.currentSide='player';
    battle.attack('player',0);
    assert.equal(venusaur.hp,160,
      'Mega Drain must heal only the 10 missing HP and never exceed the 160 HP maximum');
  }

  // The printed Fire Weakness +20 is exercised through the production resolver.
  {
    const fireAttacker={cardId:'fireAttacker',hp:100,maxHp:100,energies:['Fire'],status:null,under:[],tool:null};
    const venusaurDefender={cardId:'A1-003',hp:90,maxHp:160,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const fireBoard={active:fireAttacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Fire'],lastKOByOpponentAttack:null};
    const venusaurBoard={active:venusaurDefender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Grass','Colorless'],lastKOByOpponentAttack:null};
    battle.p=fireBoard;
    battle.o=venusaurBoard;
    battle.currentSide='player';
    const fireAttack=CARD_MAP.fireAttacker.attacks[0];
    assert.deepEqual(
      calcDamagePreview.call(battle,fireAttacker,fireAttack,venusaurDefender,'player'),
      {final:60,isWeak:true,isProtected:false},
      'A1-003 printed Fire Weakness +20 must turn a 40-damage Fire attack into 60'
    );
    battle.attack('player',0);
    assert.equal(venusaurDefender.hp,30,
      'the production battle resolver must apply Fire Weakness +20 to Active A1-003');
    assert.deepEqual(damageEvents.slice(-1),[{zone:'opp-active',amount:60,isWeak:true}],
      'the Weakness-adjusted Fire attack must be displayed against Active A1-003');
  }

  console.log('A1-003 Venusaur exact-print, National Pokédex No.0003, Mega Drain Energy/damage/self-heal, HP cap, player/CPU runtime, and Fire Weakness regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
