// Regression coverage for Knockout Abilities that prevent point awards.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name,signature){
  const start=html.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

const parseAbility=new Function('return ({'+method('parseGenericAbility')+'}).parseGenericAbility;')();
const abilityContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'}
};
const effect=parseAbility.call(abilityContext,
  "When this Pokémon is Knocked Out, flip a coin. If heads, your opponent can't get any points for it");
assert.deepEqual(effect,{preventOpponentPointsOnKnockoutIfHeads:true});

const CARD_MAP={
  attacker:{name:'Attacker',pointValue:1},
  dusknoir:{name:'Dusknoir',pointValue:1,ability:{genericEffect:effect}},
  backup:{name:'Backup',pointValue:1}
};
const getName=card=>card?.name||'Pokémon';
const resolveBatch=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('resolveKnockoutBatch')+'}).resolveKnockoutBatch;')(CARD_MAP,getName);
const checkKO=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('checkKO')+'}).checkKO;')(CARD_MAP,getName);

function pokemon(cardId,hp=100){return {cardId,hp,maxHp:100,under:[],energies:[],tool:null};}
function makeContext(){
  return {
    over:false,turn:3,isOnlineP2P:false,resolvingAttackSide:null,resolvingKnockoutBatch:false,
    p:{active:pokemon('attacker'),bench:[],discard:[],points:0,name:'Player'},
    o:{active:pokemon('dusknoir',0),bench:[pokemon('backup')],discard:[],points:0,name:'CPU'},
    getPokemonAbility(inst){return inst?CARD_MAP[inst.cardId]?.ability||null:null;},
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    log(){},render(){},openPromotionSelector(){},showDmg(){},
    endMatch(winner,reason){this.over=true;this.winner=winner;this.reason=reason;}
  };
}
const originalRandom=Math.random;
try{
  // The Ability parser result is honoured during batched attack Knockouts.
  let context=makeContext();
  Math.random=()=>0.1;
  resolveBatch.call(context,{attackingSide:'player',attackingInst:context.p.active,defendingInst:context.o.active,afterAttack:true});
  assert.equal(context.p.points,0,'heads must prevent the opponent from scoring');
  assert.equal(context.o.discard.includes('dusknoir'),true,'the Pokémon is still Knocked Out and discarded');
  assert.equal(context.o.active.cardId,'backup','the replacement Active Pokémon must still be promoted');

  context=makeContext();
  Math.random=()=>0.9;
  resolveBatch.call(context,{attackingSide:'player',attackingInst:context.p.active,defendingInst:context.o.active,afterAttack:true});
  assert.equal(context.p.points,1,'tails must award the normal point');

  // Direct non-batched Knockouts (for example, Ability damage) use the same rule.
  context=makeContext();
  Math.random=()=>0.1;
  checkKO.call(context,'opp','active',0,false);
  assert.equal(context.p.points,0,'heads must prevent points in direct Knockout handling');
  assert.equal(context.o.discard.includes('dusknoir'),true);
  assert.equal(context.o.active.cardId,'backup');

  context=makeContext();
  Math.random=()=>0.9;
  checkKO.call(context,'opp','active',0,false);
  assert.equal(context.p.points,1,'tails must award the normal point in direct handling');
}finally{
  Math.random=originalRandom;
}
console.log('All Knockout point-prevention Ability regressions passed.');
