'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchIlimaKaiIonoTrainers}=require('../functions/ilima-kai-iono-trainers.mjs');
const {patchA4TrainerEffects}=require('../functions/a4-trainer-effects.mjs');

const source=fs.readFileSync('index.html','utf8');
const withIlima=patchIlimaKaiIonoTrainers(source);
const html=patchA4TrainerEffects(withIlima);
assert.notEqual(html,withIlima,'the A4 Trainer runtime patch must apply after the existing Trainer patch');
assert.equal(patchA4TrainerEffects(html),html,'the A4 Trainer runtime patch must be idempotent');
assert.match(html,/t_a4_elemental_switch/,'Elemental Switch must route to its dedicated resolver');
assert.match(html,/t_a4_squirt_bottle/,'Squirt Bottle must route to its dedicated resolver');
assert.match(html,/resolveA4DarkPendant\\(side,defendingInst\\)/,'Dark Pendant must resolve after Active attack damage without breaking existing hand-reveal processing');
assert.match(html,/t_a4_rescue_scarf/,'Rescue Scarf must have a Knock Out resolution path');
assert.match(html,/Steel Apron prevents Special Conditions/,'Steel Apron must prevent Special Conditions');
assert.match(html,/damage-=10/,'Steel Apron must reduce qualifying attack damage by 10');

const cards={
  switch:{id:'switch',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_elemental_switch'},
  bottle:{id:'bottle',name:'ゼニガメじょうろ',category:'Trainer',subType:'Item',playableEffectCardId:'t_a4_squirt_bottle'},
  apron:{id:'apron',name:'鋼鉄のまえかけ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_steel_apron'},
  pendant:{id:'pendant',name:'ダークペンダント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_dark_pendant'},
  scarf:{id:'scarf',name:'レスキュースカーフ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_a4_rescue_scarf'},
  metal:{id:'metal',name:'メルメタル',type:'Metal',pointValue:1},
  dark:{id:'dark',name:'ブラッキー',type:'Darkness',pointValue:1},
  fire:{id:'fire',name:'ファイヤー',type:'Fire',pointValue:1},
  water:{id:'water',name:'シャワーズ',type:'Water',pointValue:1},
  spare:{id:'spare',name:'予備カード',category:'Trainer',subType:'Item'}
};
const CARD_MAP=cards;
const getCardDisplayName=card=>card?.name||'カード';
const sound={draw(){},energy(){}};
const ui={toast(){},openSelectModal(){},renderMiniCard(id){return '<span>'+id+'</span>'}};
const onlineLobby={conn:{send(){}}};
const names=['finishA4TrainerPlay','resolveA4ElementalSwitch','resolveA4SquirtBottle','resolveA4DarkPendant','playPokemonTool','applySpecialCondition','attackDamageAfterDefenses','resolveKnockoutBatch'];
function extractMethod(startMarker,endMarker,name,bindings={}){
  const start=html.indexOf(startMarker);
  const end=html.indexOf(endMarker,start);
  assert.ok(start>=0&&end>start,name+' must exist in the production patch');
  const method=html.slice(start,end).trim();
  const args=['CARD_MAP','getCardDisplayName','sound','ui','onlineLobby'];
  const defaults=[CARD_MAP,getCardDisplayName,sound,ui,onlineLobby];
  const values=args.map((key,index)=>Object.prototype.hasOwnProperty.call(bindings,key)?bindings[key]:defaults[index]);
  return new Function(...args,'return ({'+method+'}).'+name+';')(...values);
}
const methods={
  finishA4TrainerPlay:extractMethod('      finishA4TrainerPlay(','\n      resolveA4ElementalSwitch(','finishA4TrainerPlay'),
  resolveA4ElementalSwitch:extractMethod('      resolveA4ElementalSwitch(','\n      resolveA4SquirtBottle(','resolveA4ElementalSwitch'),
  resolveA4SquirtBottle:extractMethod('      resolveA4SquirtBottle(','\n      resolveA4DarkPendant(','resolveA4SquirtBottle'),
  resolveA4DarkPendant:extractMethod('      resolveA4DarkPendant(','\n      async execTrainer(','resolveA4DarkPendant'),
  playPokemonTool:extractMethod('      playPokemonTool(side,hIdx,z,i) {','\n      async execTrainer(','playPokemonTool'),
  applySpecialCondition:extractMethod('      applySpecialCondition(inst, condition) {','\n      clearSpecialConditions(','applySpecialCondition'),
  attackDamageAfterDefenses:extractMethod('      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {','\n      preventFirstAttackDamage(','attackDamageAfterDefenses'),
  resolveKnockoutBatch:extractMethod('      resolveKnockoutBatch({','\n      getEffectiveRetreatCost(','resolveKnockoutBatch')
};

function makeBoard({hand=[],active=null,bench=[],energies=[],deck=[],discard=[]}={}){
  return {hand:[...hand],active,bench:[...bench],energies:[...energies],deck:[...deck],discard:[...discard],points:0,name:'テスト',supporterUsed:false};
}
function makeBattle(p,o){
  return {
    p,o,over:false,actionLocked:false,phase:'play',currentSide:'player',turn:2,isOnlineP2P:false,
    render(){},syncToPeer(){},log(){},shuffle(values){return [...values]},
    clearSpecialConditions(inst){inst.status=null;inst.statusEffects=[];inst.statusUntilTurn=0;},
    isAttackProtected(){return false;},hasPokemonNamed(){return false;},
    showDmg(){},endMatch(){this.over=true;},openPromotionSelector(){},
    ...methods
  };
}

// Elemental Switch moves exactly one eligible Energy from a Benched Pokémon to the Active Pokémon.
{
  const p=makeBoard({
    hand:['switch','spare'],
    active:{cardId:'metal',hp:100,maxHp:130,energies:[]},
    bench:[{cardId:'fire',hp:80,maxHp:100,energies:['Fire','Water','Psychic']}],
    discard:[]
  });
  const battle=makeBattle(p,makeBoard());
  assert.equal(battle.resolveA4ElementalSwitch('player',0,0,1),true);
  assert.deepEqual(p.active.energies,['Water']);
  assert.deepEqual(p.bench[0].energies,['Fire','Psychic']);
  assert.deepEqual(p.hand,['spare']);
  assert.deepEqual(p.discard,['switch']);
}

// Squirt Bottle discards one Fire Energy, chosen from the opponent's Active Pokémon.
{
  const p=makeBoard({hand:['bottle','spare']});
  const o=makeBoard({active:{cardId:'fire',hp:70,maxHp:100,energies:['Fire','Water','Fire']}});
  const battle=makeBattle(p,o);
  assert.equal(battle.resolveA4SquirtBottle('player',0,2),true);
  assert.deepEqual(o.active.energies,['Fire','Water']);
  assert.deepEqual(p.hand,['spare']);
  assert.deepEqual(p.discard,['bottle']);
}

// Tool eligibility, Steel Apron's on-attach cure and future Special Condition immunity.
{
  const p=makeBoard({
    hand:['apron'],
    active:{cardId:'metal',hp:80,maxHp:130,energies:[],status:'Asleep',statusEffects:['Poisoned','Burned']}
  });
  const battle=makeBattle(p,makeBoard());
  assert.equal(battle.playPokemonTool('player',0,'active',0),true);
  assert.equal(p.active.tool,'apron');
  assert.equal(p.active.status,null);
  assert.deepEqual(p.active.statusEffects,[]);
  assert.equal(battle.applySpecialCondition(p.active,'Paralyzed'),false);
  assert.equal(p.active.status,null);
  const nonMetal={cardId:'fire',hp:80,maxHp:100,energies:[],tool:null};
  p.hand=['apron'];
  p.active=nonMetal;
  assert.equal(battle.playPokemonTool('player',0,'active',0),false);
  assert.deepEqual(p.hand,['apron']);
}

// Steel Apron -10 applies to attacks; unrelated non-attack damage is not reduced.
{
  const target={cardId:'metal',tool:'apron',hp:100,maxHp:130,energies:[]};
  const battle=makeBattle(makeBoard({active:target}),makeBoard());
  assert.equal(battle.attackDamageAfterDefenses(target,40,'Fire',false),30);
  assert.equal(battle.attackDamageAfterDefenses(target,40,null,false),40);
}

// Dark Pendant removes one random attacker-hand card and returns it to that player's deck after damage.
{
  const p=makeBoard({hand:['spare','switch'],deck:['top']});
  const darkTarget={cardId:'dark',tool:'pendant',hp:50,maxHp:100,energies:[]};
  const o=makeBoard({active:darkTarget});
  const battle=makeBattle(p,o);
  const oldRandom=Math.random;
  Math.random=()=>0.75;
  try {
    assert.equal(battle.resolveA4DarkPendant('player',darkTarget),true);
  } finally {
    Math.random=oldRandom;
  }
  assert.deepEqual(p.hand,['spare']);
  assert.deepEqual(p.deck,['top','switch']);
}

// Rescue Scarf only returns the Pokémon stack when the Knock Out is caused by the opponent's attack.
{
  const rescued={cardId:'metal',hp:0,maxHp:130,tool:'scarf',under:['evolution'],energies:['Metal']};
  const p=makeBoard({active:rescued,bench:[{cardId:'water',hp:80,maxHp:100,energies:[]}]});
  const o=makeBoard({active:{cardId:'fire',hp:100,maxHp:100,energies:['Fire']}});
  const battle=makeBattle(p,o);
  assert.equal(battle.resolveKnockoutBatch({attackingSide:'opp',attackingInst:o.active,defendingInst:rescued,afterAttack:true}),false);
  assert.deepEqual(p.hand,['evolution','metal'],'the Knocked Out Pokémon and evolution stack should return to hand');
  assert.deepEqual(p.discard,['scarf'],'the attached Tool should be discarded');
  assert.equal(rescued.tool,null);
  assert.equal(o.points,1);
}
{
  const poisoned={cardId:'metal',hp:0,maxHp:130,tool:'scarf',under:[],energies:[]};
  const p=makeBoard({active:poisoned,bench:[{cardId:'water',hp:80,maxHp:100,energies:[]}]});
  const o=makeBoard({active:{cardId:'fire',hp:100,maxHp:100,energies:['Fire']}});
  const battle=makeBattle(p,o);
  battle.resolveKnockoutBatch({attackingSide:'opp',attackingInst:o.active,defendingInst:poisoned,afterAttack:false,afterCheckup:true,nextSide:'player'});
  assert.deepEqual(p.hand,[],'Poison or Checkup Knock Out must not activate Rescue Scarf');
  assert.deepEqual(p.discard,['metal','scarf']);
}

console.log('A4-151–A4-155 Trainer Item and Tool runtime regressions passed.');
