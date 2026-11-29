// Regression checks for randomizing the opponent's next Energy Zone output.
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
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const text="Change the type of the next Energy that will be generated for your opponent to 1 of the following at random: [G],[R],[W],[L],[P],[F],[D], or [M].";
const effect=parse.call({...parserContext,parseGenericEffect:parse},text);
assert.deepEqual(effect,{
  randomizeNextGeneratedEnergyForOpponent:['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal']
});

const randomize=new Function('TYPE_META','return ({'+method('randomizeNextGeneratedEnergy')+'}).randomizeNextGeneratedEnergy;')({
  Grass:{code:'G'},Fire:{code:'R'},Water:{code:'W'},Lightning:{code:'L'},
  Psychic:{code:'P'},Fighting:{code:'F'},Darkness:{code:'D'},Metal:{code:'M'}
});
const board={nextEnergy:'Colorless'};
const ctx={p:{nextEnergy:'Water'},o:board};
assert.equal(randomize.call(ctx,'opp',['Fire']), 'Fire',
  'a single permitted type should deterministically set the next Energy');
assert.equal(board.nextEnergy,'Fire');
assert.equal(randomize.call(ctx,'opp',[]),null,
  'an empty allowed type list must not overwrite the next Energy');
assert.equal(board.nextEnergy,'Fire');

const attack=method('attack','\n      attack(side, atkIdx');
assert.match(attack,/randomizeNextGeneratedEnergyForOpponent/);
assert.match(attack,/this\.randomizeNextGeneratedEnergy\(side==='player'\?'opp':'player'/);

console.log('All next Energy Zone type randomization regressions passed.');
