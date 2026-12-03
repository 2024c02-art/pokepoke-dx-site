// Regression coverage for Active Pokémon Abilities that Poison the Attacker.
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
const parserContext={energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'}};
const effect=parseAbility.call(parserContext,
  "If this Pokémon is in the Active Spot and is damaged by an attack from your opponent's Pokémon, the Attacking Pokémon is now Poisoned");
assert.deepEqual(effect,{passive:true,poisonAttackerOnDamage:true,requiresActive:true});

const CARD_MAP={
  attacker:{name:'Attacker'},
  defender:{name:'Defender'},
  immune:{name:'Immune Pokémon',ability:{genericEffect:{preventSpecialConditions:true}}}
};
const applyCondition=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('applySpecialCondition')+'}).applySpecialCondition;'
)(CARD_MAP,card=>card?.name||'Pokémon');
function pokemon(cardId){return {cardId,hp:100,maxHp:100,status:null,statusEffects:[],energies:[]};}
function context(){
  return {
    turn:3,
    p:{active:pokemon('attacker'),bench:[]},
    o:{active:pokemon('defender'),bench:[]},
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    log(message){this.lastLog=message;}
  };
}
let battle=context();
assert.equal(applyCondition.call(battle,battle.p.active,'Poisoned'),true);
assert.deepEqual(battle.p.active.statusEffects,['Poisoned']);
assert.equal(battle.p.active.status,null);

// The existing condition-immunity mechanism is respected by the new trigger.
battle.p.active=pokemon('immune');
assert.equal(applyCondition.call(battle,battle.p.active,'Poisoned'),false);
assert.deepEqual(battle.p.active.statusEffects,[]);

// Runtime wiring must be limited to non-zero damage against the opposing Active,
// and it must apply poison to the original attacking instance.
assert.match(html,/if\(damageToApply>0&&!opponentActiveProtected&&defendingInst&&opp\.active===defendingInst&&defendingAbility\?\.poisonAttackerOnDamage&&attackingInst\.hp>0\)\{\s*this\.applySpecialCondition\(attackingInst,'Poisoned'\);\s*\}/);
console.log('All Active Ability poison-retaliation regressions passed.');
