// Regression coverage for a Benched evolution-line damage Ability.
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

const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parserContext={energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}};
const parse=new Function('return ({'+method('parseGenericAbility')+'}).parseGenericAbility;')();
const ability=parse.call(parserContext,"As long as this Pokémon is on your Bench, attacks used by your Pokémon that evolve from Poliwhirl do +40 damage to your opponent's Active Pokémon.");
assert.deepEqual(ability,{
  passive:true,
  passiveAttackDamageBonusIfAttackerEvolvesFrom:'Poliwhirl',
  passiveAttackDamageBonus:40,
  requiresBench:true
});

const CARD_MAP={
  politoed:{name:'Politoed',type:'Water',stage:'Stage2',evolvesFrom:'Poliwhirl',ability:{genericEffect:ability}},
  poliwrath:{name:'Poliwrath',type:'Water',stage:'Stage2',evolvesFrom:'Poliwhirl',ability:null},
  blastoise:{name:'Blastoise',type:'Water',stage:'Stage2',evolvesFrom:'Wartortle',ability:null},
  target:{name:'Target',type:'Fire',weakness:'None',stage:'Basic',retreat:1}
};
const calculate=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
const defender={cardId:'target',hp:150,maxHp:150,energies:[]};
const attack={name:'Test',damage:30,cost:[],genericEffect:null};
function instance(cardId){return {cardId,hp:120,maxHp:120,energies:[]};}
function ctx(attacker,bench){
  return {
    p:{active:attacker,bench,dmgBonus:0,discard:[],hand:[],points:0},
    o:{active:defender,bench:[],discard:[],hand:[],points:0},
    turn:3,
    hasPokemonNamed:()=>false,
    energyEffectType:value=>value,
    isAttackProtected:()=>false,
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    attackDamageAfterDefenses:(_inst,amount)=>amount,
    attackDamageWithActiveWeakness(inst,amount,type,isEx){return {final:this.attackDamageAfterDefenses(inst,amount,type,isEx),isWeak:false};}
  };
}
assert.equal(calculate.call(ctx(instance('poliwrath'),[instance('politoed')]),instance('poliwrath'),attack,defender,'player').final,70,
  'a Benched Politoed should grant +40 damage to Pokémon that evolve from Poliwhirl');
assert.equal(calculate.call(ctx(instance('blastoise'),[instance('politoed')]),instance('blastoise'),attack,defender,'player').final,30,
  'the bonus must not apply to Pokémon from another evolution line');
assert.equal(calculate.call(ctx(instance('poliwrath'),[]),instance('poliwrath'),attack,defender,'player').final,30,
  'the bonus must not apply when Politoed is not on the Bench');

console.log('All Benched evolution-line attack Ability regressions passed.');
