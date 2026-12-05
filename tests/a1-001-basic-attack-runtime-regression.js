'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchWeaknessPreview}=await import('../functions/weakness-preview.mjs');
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const {applyJapaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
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
  const details=JSON.parse(html.slice(objectStart,objectEnd+1));
  applyJapaneseCardDetailFieldPatches(details);
  const detail=details['A1-001'];
  assert.ok(detail&&detail.identityVerified,'A1-001 exact print identity must be verified');
  assert.equal(detail.nameJa,'フシギダネ');
  assert.equal(detail.hp,70);
  assert.equal(detail.typeJa,'草');
  assert.equal(detail.stageJa,'たね');
  assert.equal(detail.weaknessText,'炎');
  assert.equal(detail.weaknessValue,'+20');
  assert.equal(detail.retreatCost,1);
  assert.equal(detail.nationalDexNumber,1,'A1-001 printed National Pokédex number must be 0001');
  assert.deepEqual(detail.abilities,[]);
  assert.deepEqual(detail.attacks,[{
    name:'つるのムチ',damage:'40',effect:'',cost:{'草':1,'無':1}
  }]);

  const CARD_MAP={
    'A1-001':{
      name:'Bulbasaur',jpName:'フシギダネ',sourceNameEN:'Bulbasaur',
      category:'Pokemon',type:'Grass',stage:'Basic',isEx:false,
      attacks:[{
        name:'Vine Whip',jpName:'つるのムチ',cost:['Grass','Colorless'],
        damage:40,text:'',genericEffect:null
      }]
    },
    weakTarget:{
      name:'Grass-weak target',jpName:'草弱点の対象',
      category:'Pokemon',type:'Colorless',stage:'Basic',isEx:false,
      weakness:'Grass',attacks:[]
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

  const attacker={cardId:'A1-001',hp:60,maxHp:60,energies:['Grass'],status:null,under:[],tool:null};
  const defender={cardId:'weakTarget',hp:100,maxHp:100,energies:[],status:null,statusEffects:[],under:[],tool:null};
  const player={active:attacker,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,energyTypes:['Grass','Colorless'],lastKOByOpponentAttack:null};
  const opponent={active:defender,bench:[],hand:[],deck:[],discard:[],points:0,dmgBonus:0,lastKOByOpponentAttack:null};

  const battle=Object.assign({}, {
    p:player,o:opponent,turn:3,sessionId:1,over:false,actionLocked:false,
    phase:'play',currentSide:'player',pendingSelfKO:false,isOnlineP2P:false,
    isFirstTurnFor(){return false;},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return ({Grass:'Grass',Colorless:'Colorless'})[value]||null;},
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

  assert.equal(battle.canPay(attacker,CARD_MAP['A1-001'].attacks[0].cost),false,
    'Grass Energy alone must not pay the Grass plus Colorless attack cost');
  const beforeAttackCount=logs.length;
  battle.attack('player',0);
  assert.equal(defender.hp,100,'the attack must not resolve when the Colorless Energy is missing');
  assert.equal(logs.length,beforeAttackCount,'an unpaid attack must not write a successful attack log');
  assert.ok(toasts.some(message=>message.includes('エネルギーが足りません')),
    'the player must receive the existing insufficient-Energy message');

  attacker.energies.push('Colorless');
  assert.equal(battle.canPay(attacker,CARD_MAP['A1-001'].attacks[0].cost),true,
    'one Grass plus one Colorless Energy must pay the printed cost');
  assert.deepEqual(
    calcDamagePreview.call(battle,attacker,CARD_MAP['A1-001'].attacks[0],defender,'player'),
    {final:60,isWeak:true,isProtected:false},
    '40 printed damage must become 60 against a Grass-weak Active target'
  );
  battle.attack('player',0);
  assert.equal(defender.hp,40,
    'the actual production attack resolver must apply 40 damage plus Active Weakness +20');
  assert.deepEqual(damageEvents,[{zone:'opp-active',amount:60,isWeak:true}],
    'the production attack resolver must display the Weakness-adjusted Active damage');
  assert.ok(logs.some(message=>message.includes('つるのムチ')&&message.includes('60ダメージ')),
    'the battle log must show the Japanese attack name and final damage');
  assert.deepEqual(attacker.energies,['Grass','Colorless'],
    'the ordinary Vine Whip attack does not discard its attached Energy');

  // CPU uses the same production resolver and the reverse Active HUD.
  {
    opponent.active.hp=100;
    damageEvents.splice(0);
    logs.splice(0);
    battle.p=opponent;
    battle.o=player;
    battle.currentSide='opp';
    battle.attack('opp',0);
    assert.equal(opponent.active.hp,40,
      'the CPU Vine Whip must apply 40 damage plus Active Weakness +20');
    assert.deepEqual(damageEvents,[{zone:'player-active',amount:60,isWeak:true}],
      'the CPU attack must display the player Active Weakness-adjusted damage');
    assert.ok(logs.some(message=>message.includes('つるのムチ')&&message.includes('60ダメージ')),
      'the CPU log must preserve the Japanese attack name and final damage');
    assert.deepEqual(attacker.energies,['Grass','Colorless'],
      'the CPU ordinary attack must not discard attached Energy');
  }

  console.log('A1-001 Bulbasaur exact-print, Energy payment, player/CPU production attack resolution, and Active Weakness regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
