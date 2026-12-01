'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchTargetedAttackHeal}=require('../functions/targeted-attack-heal.mjs');

const source=fs.readFileSync('index.html','utf8');
const patched=patchTargetedAttackHeal(source);

function method(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

const supplementStart=patched.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd=patched.indexOf('\n    };',supplementStart);
assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT exists');
const parserMethod=method(patched.slice(supplementStart,supplementEnd),'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').trim().toUpperCase()]||null;}
};
assert.deepEqual(parse.call(parserContext,'Heal 20 damage from 1 of your Pokémon.'),
  {healOwnPokemonTarget:20},
  'Sweet Scent must parse a single-Pokémon healing target and amount');
assert.deepEqual(parse.call(parserContext,'Heal 30 damage from 1 of your Pokémon.'),
  {healOwnPokemonTarget:30},
  'the same handler must preserve different printed healing amounts');
assert.deepEqual(parse.call(parserContext,'Heal 50 damage from 1 of your Benched Pokémon.'),
  {healOwnPokemonTarget:50,healOwnPokemonTargetZone:'bench'},
  'A4a-063 Azurill must retain its Bench-only healing restriction');

const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
assert.match(attack,/genericHealOwnPokemonTarget=Number\(atk\.genericEffect\?\.healOwnPokemonTarget\|\|0\)/);
assert.match(attack,/\(genericSelfPokemonDamageTarget>0\|\|genericHealOwnPokemonTarget>0\)\s*\?\s*'ownPokemon'/);
assert.match(attack,/Number\(t\.inst\.hp\)<Number\(t\.inst\.maxHp\)/,
  'full-HP Pokémon must not be offered as healing targets');
assert.match(attack,/atk\.genericEffect\?\.healOwnPokemonTargetZone!=='bench'\|\|t\.z==='bench'/,
  'Bench-only attacks must not offer the Active Pokémon as a healing target');
assert.match(attack,/genericHealOwnPokemonTarget>0\?'HPを回復する':'ダメージを受ける'/,
  'the target picker explains whether a Pokémon is being healed or damaged');

const healStart=attack.indexOf('if(ge.healOwnPokemonTarget>0&&choice?.targetZone){');
const healEnd=attack.indexOf('\n        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){',healStart);
assert.ok(healStart>=0&&healEnd>healStart,'single-target attack healing resolver exists');
const healBlock=attack.slice(healStart,healEnd);
const resolveHeal=new Function('ge','s','choice','CARD_MAP','getCardDisplayName',
  'return function(){'+healBlock+'};');
const cardMap={active:{name:'Active'},bench:{name:'Bench'}};
const logs=[];
const active={cardId:'active',hp:80,maxHp:100};
const bench={cardId:'bench',hp:95,maxHp:100};
const state={active,bench:[bench]};
resolveHeal({healOwnPokemonTarget:20},state,{targetZone:'bench',targetIndex:0},cardMap,card=>card.name)
  .call({log(message){logs.push(message);}});
assert.equal(bench.hp,100,'healing is capped at the target maximum HP');
assert.equal(active.hp,80,'only the selected Pokémon is healed');
assert.deepEqual(logs,['ワザの効果！自分のBenchのHPを5回復！']);

const alreadyFull={cardId:'bench',hp:100,maxHp:100};
const noHealLogs=[];
resolveHeal({healOwnPokemonTarget:20},{active,bench:[alreadyFull]},
  {targetZone:'bench',targetIndex:0},cardMap,card=>card.name)
  .call({log(message){noHealLogs.push(message);}});
assert.equal(alreadyFull.hp,100,'a full-HP Pokémon cannot gain more HP');
assert.deepEqual(noHealLogs,[],'no zero-amount healing log is emitted');

// A4a-063 is Bench-only; even a stale or forged Active selection must be rejected.
const benchOnlyActive={cardId:'active',hp:80,maxHp:100};
const benchOnlyTarget={cardId:'bench',hp:40,maxHp:100};
const benchOnlyState={active:benchOnlyActive,bench:[benchOnlyTarget]};
const benchOnlyEffect={healOwnPokemonTarget:50,healOwnPokemonTargetZone:'bench'};
resolveHeal(benchOnlyEffect,benchOnlyState,{targetZone:'active'},cardMap,card=>card.name)
  .call({log(){}});
assert.equal(benchOnlyActive.hp,80,'Bench-only healing must not heal the Active Pokémon');
assert.equal(benchOnlyTarget.hp,40,'an invalid Active choice must not redirect the healing effect');
resolveHeal(benchOnlyEffect,benchOnlyState,{targetZone:'bench',targetIndex:0},cardMap,card=>card.name)
  .call({log(){}});
assert.equal(benchOnlyTarget.hp,90,'a legal Benched target receives the printed healing');

console.log('All targeted attack healing regressions passed.');
