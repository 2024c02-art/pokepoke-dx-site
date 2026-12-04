'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const html=patchAttackEffectInitializationOrder(
    patchWeaknessPreview(fs.readFileSync('index.html','utf8'))
  );
  assert.match(html,/generic attack effect initialization order patch v1/);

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
  const details=JSON.parse(html.slice(objectStart,objectEnd+1));
  const detail=details['A2-031'];
  assert.ok(detail&&detail.identityVerified,'A2-031 exact print identity must be verified');
  assert.equal(detail.nameJa,'ウリムー');
  assert.equal(detail.hp,60);
  assert.equal(detail.typeJa,'水');
  assert.equal(detail.stageJa,'たね');
  assert.equal(detail.weaknessText,'鋼');
  assert.equal(detail.weaknessValue,'+20');
  assert.equal(detail.retreatCost,2);
  assert.deepEqual(detail.abilities,[]);
  assert.deepEqual(detail.attacks,[{
    name:'ずつき',damage:40,effect:'',cost:{'水':1,'無':1}
  }]);

  const CARD_MAP={
    'A2-031':{
      name:'Swinub',jpName:'ウリムー',sourceNameEN:'Swinub',
      category:'Pokemon',type:'Water',stage:'Basic',isEx:false,
      attacks:[{
        name:'Headbutt',jpName:'ずつき',cost:['Water','Colorless'],
        damage:40,text:'',genericEffect:null
      }]
    },
    weakTarget:{
      name:'Water-weak target',jpName:'水弱点の対象',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,
      weakness:'Water',attacks:[]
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
  const ui={toast(message){toasts.push(message);},openSelectModal(){}};
  const document={getElementById(){return null;}};
  const toasts=[],damageEvents=[],logs=[];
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

  const attacker={cardId:'A2-031',hp:60,maxHp:60,energies:['Water'],status:null,under:[],tool:null};
  const defender={cardId:'weakTarget',hp:100,maxHp:100,energies:[],status:null,statusEffects:[],under:[],tool:null};
  const player={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Water','Colorless'],lastKOByOpponentAttack:null};
  const opponent={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,lastKOByOpponentAttack:null};

  const battle=Object.assign({}, {
    p:player,o:opponent,turn:3,sessionId:1,over:false,actionLocked:false,
    phase:'play',currentSide:'player',pendingSelfKO:false,isOnlineP2P:false,
    isFirstTurnFor(){return false;},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return ({Water:'Water',Colorless:'Colorless'})[value]||null;},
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

  assert.equal(battle.canPay(attacker,CARD_MAP['A2-031'].attacks[0].cost),false,
    'Water Energy alone must not pay the Water plus Colorless attack cost');
  const beforeAttackCount=logs.length;
  battle.attack('player',0);
  assert.equal(defender.hp,100,'the attack must not resolve when the Colorless Energy is missing');
  assert.equal(logs.length,beforeAttackCount,'an unpaid attack must not write a successful attack log');
  assert.ok(toasts.some(message=>message.includes('エネルギーが足りません')),
    'the player must receive the existing insufficient-Energy message');

  attacker.energies.push('Colorless');
  assert.equal(battle.canPay(attacker,CARD_MAP['A2-031'].attacks[0].cost),true,
    'one Water plus one Colorless Energy must pay the printed cost');
  assert.deepEqual(
    calcDamagePreview.call(battle,attacker,CARD_MAP['A2-031'].attacks[0],defender,'player'),
    {final:60,isWeak:true,isProtected:false},
    '40 printed damage must become 60 against a Water-weak Active target'
  );
  battle.attack('player',0);
  assert.equal(defender.hp,40,
    'the actual production attack resolver must apply 40 damage plus Active Weakness +20');
  assert.deepEqual(damageEvents,[{zone:'opp-active',amount:60,isWeak:true}],
    'the production attack resolver must display the Weakness-adjusted Active damage');
  assert.ok(logs.some(message=>message.includes('ずつき')&&message.includes('60ダメージ')),
    'the battle log must show the Japanese attack name and final damage');
  assert.deepEqual(attacker.energies,['Water','Colorless'],
    'the ordinary Headbutt attack does not discard its attached Energy');

  console.log('A2-031 Swinub exact-print, Energy payment, and production attack-resolution regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
