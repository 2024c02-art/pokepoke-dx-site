// Regression coverage for attacks that choose an unused Special Condition at random.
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
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const parserContext={energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;},parseGenericEffect:parse};
const effectText="1 Special Condition from among Asleep, Burned, Confused, Paralyzed, and Poisoned is chosen at random, and your opponent's Active Pokémon is now affected by that Special Condition. Any Special Conditions already affecting that Pokémon will not be chosen.";
const effect=parse.call(parserContext,effectText);
assert.deepEqual(effect,{
  opponentRandomStatusNotAlready:['Asleep','Burned','Confused','Paralyzed','Poisoned']
});

const applyRandom=new Function('return ({'+method('applyRandomUnusedSpecialCondition','\n      applyRandomUnusedSpecialCondition(inst,candidates)')+'}).applyRandomUnusedSpecialCondition;')();
const alreadyFour={status:'Asleep',statusEffects:['Burned','Poisoned','Paralyzed']};
const applied=[];
const ctx={applySpecialCondition(inst,status){applied.push({inst,status});}};
assert.equal(applyRandom.call(ctx,alreadyFour,effect.opponentRandomStatusNotAlready),'Confused',
  'the only missing Special Condition should be selected');
assert.deepEqual(applied,[{inst:alreadyFour,status:'Confused'}]);

const allFive={status:'Asleep',statusEffects:['Burned','Poisoned','Paralyzed','Confused']};
assert.equal(applyRandom.call(ctx,allFive,effect.opponentRandomStatusNotAlready),null,
  'no already-active Special Condition should be selected again');
assert.equal(applied.length,1);

const attack=method('attack','\n      attack(side, atkIdx');
assert.match(attack,/opponentRandomStatusNotAlready/);
assert.match(attack,/applyRandomUnusedSpecialCondition\(opp\.active,ge\.opponentRandomStatusNotAlready\)/);

console.log('All random unused Special Condition regressions passed.');
