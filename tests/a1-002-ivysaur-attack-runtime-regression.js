'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const {applyJapaneseCardDetailFieldPatches,japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const html=patchAttackEffectInitializationOrder(
    patchWeaknessPreview(fs.readFileSync('index.html','utf8'))
  );
  assert.match(html,/generic attack effect initialization order patch v2/);

  function method(name){
    const start=html.indexOf('\n      '+name+'(');
    assert.ok(start>=0,'missing production method: '+name);
    const end=html.indexOf('\n      },',start);
    assert.ok(end>start,'could not isolate production method: '+name);
    return html.slice(start+7,end+8);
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
  const raw=rawDetails['A1-002'];
  assert.ok(raw&&raw.identityVerified,'A1-002 exact Japanese print identity must be verified');
  assert.equal(raw.nameJa,'フシギソウ');
  assert.equal(raw.hp,90);
  assert.equal(raw.typeJa,'草');
  assert.equal(raw.stageJa,'1進化');
  assert.equal(raw.weaknessText,'炎');
  assert.equal(raw.retreatCost,2);
  assert.deepEqual(raw.retreatEnergyIcons,['無'],
    'the embedded print record contains only one Retreat icon and must be corrected against the exact card face');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-002'].replaceRetreatEnergyIconsFrom,[['無']],
    'the Retreat icon correction must be guarded by the exact known prior one-icon value');
  assert.deepEqual(raw.attacks,[{
    name:'はっぱカッター',damage:'60',effect:'',cost:{'草':1,'無':2}
  }]);
  assert.deepEqual(raw.abilities,[]);
  assert.equal(raw.nationalDexNumber,null,
    'the embedded record is missing the National Pokédex number visibly printed on A1-002');
  assert.equal(japaneseCardDetailFieldPatches['A1-002'].nationalDexNumber,2,
    'the exact-print correction must use the printed No.0002');
  assert.equal(japaneseCardDetailFieldPatches['A1-002'].weaknessValue,'+20',
    'the exact print visibly carries Fire Weakness +20');

  applyJapaneseCardDetailFieldPatches(details);
  const detail=details['A1-002'];
  assert.equal(detail.nameJa,'フシギソウ');
  assert.equal(detail.nationalDexNumber,2,'A1-002 printed National Pokédex number must be 0002');
  assert.equal(detail.weaknessValue,'+20','A1-002 printed Fire Weakness modifier must be +20');
  assert.equal(detail.hp,90);
  assert.equal(detail.typeJa,'草');
  assert.equal(detail.stageJa,'1進化');
  assert.equal(detail.weaknessText,'炎');
  assert.equal(detail.retreatCost,2);
  assert.deepEqual(detail.retreatEnergyIcons,['無','無'],
    'A1-002 must display the two Retreat icons printed on its Japanese face');
  assert.deepEqual(detail.abilities,[]);
  assert.deepEqual(detail.attacks,[{
    name:'はっぱカッター',damage:'60',effect:'',cost:{'草':1,'無':2}
  }]);

  const CARD_MAP={
    'A1-002':{
      name:'Ivysaur',jpName:'フシギソウ',sourceNameEN:'Ivysaur',
      category:'Pokemon',type:'Grass',stage:'Stage1',isEx:false,
      weakness:'Fire',
      attacks:[{
        name:'Leaf Cutter',jpName:'はっぱカッター',
        cost:['Grass','Colorless','Colorless'],damage:60,text:'',genericEffect:null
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

  const canPay=new Function('CARD_MAP','return ({'+method('canPay')+'}).canPay;')(CARD_MAP);
  const calcDamagePreview=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses=new Function('CARD_MAP','return ({'+method('attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness=new Function('CARD_MAP','return ({'+method('attackDamageWithActiveWeakness')+'}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected=new Function('return ({'+method('isAttackProtected')+'}).isAttackProtected;')();
  const preventFirstAttackDamage=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method('preventFirstAttackDamage')+'}).preventFirstAttackDamage;'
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

  const attacker={cardId:'A1-002',hp:90,maxHp:90,energies:['Grass','Colorless'],status:null,under:[],tool:null};
  const defender={cardId:'neutralTarget',hp:100,maxHp:100,energies:[],status:null,statusEffects:[],under:[],tool:null};
  const player={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Grass','Colorless','Fire'],lastKOByOpponentAttack:null};
  const opponent={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
    energyTypes:['Fire'],lastKOByOpponentAttack:null};

  const battle=Object.assign({}, {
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

  assert.equal(battle.canPay(attacker,CARD_MAP['A1-002'].attacks[0].cost),false,
    'Grass plus only one Colorless Energy must not pay the printed Grass + Colorless x2 cost');
  const beforeAttackCount=logs.length;
  battle.attack('player',0);
  assert.equal(defender.hp,100,'Leaf Cutter must not resolve when one Colorless Energy is missing');
  assert.equal(logs.length,beforeAttackCount,'an unpaid Leaf Cutter must not write a successful attack log');
  assert.ok(toasts.some(message=>message.includes('エネルギーが足りません')),
    'the player must receive the existing insufficient-Energy message');

  attacker.energies.push('Colorless');
  assert.equal(battle.canPay(attacker,CARD_MAP['A1-002'].attacks[0].cost),true,
    'one Grass plus two Colorless Energy must pay the printed attack cost');
  assert.deepEqual(
    calcDamagePreview.call(battle,attacker,CARD_MAP['A1-002'].attacks[0],defender,'player'),
    {final:60,isWeak:false,isProtected:false},
    'Leaf Cutter must deal its printed 60 damage to a target without Weakness'
  );
  battle.attack('player',0);
  assert.equal(defender.hp,40,
    'the actual production attack resolver must apply exactly the printed 60 Leaf Cutter damage');
  assert.deepEqual(damageEvents,[{zone:'opp-active',amount:60,isWeak:false}],
    'the production attack resolver must display 60 damage without a Weakness bonus');
  assert.ok(logs.some(message=>message.includes('はっぱカッター')&&message.includes('60ダメージ')),
    'the battle log must show the Japanese attack name and printed damage');
  assert.deepEqual(attacker.energies,['Grass','Colorless','Colorless'],
    'Leaf Cutter does not discard its attached Energy');
  
  // CPU uses the same production resolver and reverse Active HUD for this print.
  {
    defender.hp=100;
    damageEvents.splice(0);
    logs.splice(0);
    battle.p=opponent;
    battle.o=player;
    battle.currentSide='opp';
    battle.attack('opp',0);
    assert.equal(defender.hp,40,
      'CPU Ivysaur Leaf Cutter must apply the printed 60 damage');
    assert.deepEqual(damageEvents,[{zone:'player-active',amount:60,isWeak:false}],
      'the CPU attack must use the reverse Active HUD and keep the printed damage exact');
    assert.ok(logs.some(message=>message.includes('はっぱカッター')&&message.includes('60ダメージ')),
      'the CPU log must preserve the Japanese attack name and printed damage');
    assert.deepEqual(attacker.energies,['Grass','Colorless','Colorless'],
      'the CPU ordinary attack must not discard attached Energy');
  }

  // A1-002 is Fire-weak. Exercise the same production resolver with a Fire attack
  // against Ivysaur in the Active Spot to prove the printed +20 Weakness is applied.
  {
    const fireAttacker={cardId:'fireAttacker',hp:100,maxHp:100,energies:['Fire'],status:null,under:[],tool:null};
    const ivysaurDefender={cardId:'A1-002',hp:90,maxHp:90,energies:[],status:null,statusEffects:[],under:[],tool:null};
    const fireBoard={active:fireAttacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Fire'],lastKOByOpponentAttack:null};
    const ivysaurBoard={active:ivysaurDefender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,
      energyTypes:['Grass','Colorless'],lastKOByOpponentAttack:null};
    battle.p=ivysaurBoard;
    battle.o=fireBoard;
    battle.currentSide='opp';
    const fireAttack=CARD_MAP.fireAttacker.attacks[0];
    assert.deepEqual(
      calcDamagePreview.call(battle,fireAttacker,fireAttack,ivysaurDefender,'opp'),
      {final:60,isWeak:true,isProtected:false},
      'A1-002 printed Fire Weakness +20 must turn a 40-damage Fire attack into 60'
    );
    battle.attack('opp',0);
    assert.equal(ivysaurDefender.hp,30,
      'the production attack resolver must apply Fire Weakness +20 to Active A1-002');
    assert.deepEqual(damageEvents.slice(-1),[{zone:'player-active',amount:60,isWeak:true}],
      'the Weakness-adjusted Fire attack must be displayed against A1-002 in the Active Spot');
    assert.ok(logs.some(message=>message.includes('ほのおテスト')&&message.includes('60ダメージ')),
      'the incoming Fire attack log must show the Weakness-adjusted damage');
  }

  console.log('A1-002 Ivysaur exact-print, National Pokédex No.0002, Leaf Cutter Energy/damage, player/CPU production runtime, and Fire Weakness regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
