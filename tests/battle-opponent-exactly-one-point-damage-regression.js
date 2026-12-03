'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchTeamRocketBonus}=require('../functions/team-rocket-bonus.mjs');
const {patchWeaknessPreview}=require('../functions/weakness-preview.mjs');

const html=patchTeamRocketBonus(patchWeaknessPreview(fs.readFileSync('index.source.html','utf8')));

function method(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd=html.indexOf('\n    };',supplementStart);
assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT exists');
const parserSource=html.slice(supplementStart,supplementEnd);
const parse=new Function('return ({'+method(parserSource,'parseGenericEffect')+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').toUpperCase()]||null;}
};
const effect=parse.call(parserContext,
  'If your opponent has gotten exactly 1 point, this attack does 40 more damage.');
assert.deepEqual(effect,{
  bonusIfOpponentHasExactPoints:1,
  bonusIfOpponentHasExactPointsDamage:40
},'Buzzwole Ground Beat must parse its exact opponent-point condition');

const CARD_MAP={
  buzzwole:{name:'Buzzwole',type:'Grass',stage:'Basic',isEx:false,weakness:'Fire'},
  target:{name:'Target',type:'Colorless',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP',
  'return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;'
)(CARD_MAP);
const attacker={cardId:'buzzwole',hp:110,maxHp:110,energies:[],tool:null};
const defender={cardId:'target',hp:120,maxHp:120,energies:[]};
const attack={name:'Ground Beat',damage:40,cost:['Grass','Grass'],genericEffect:effect};

function context(attackingSide,attackerPoints,opponentPoints){
  const own={active:attacker,bench:[],hand:[],discard:[],points:attackerPoints,dmgBonus:0};
  const opposing={active:defender,bench:[],hand:[],discard:[],points:opponentPoints,dmgBonus:0};
  return {
    p:attackingSide==='player'?own:opposing,
    o:attackingSide==='player'?opposing:own,
    turn:4,
    hasPokemonNamed(){return false;},
    getPokemonAbility(){return null;},
    getPokemonAbilityEffect(){return null;},
    energyEffectType(value){return value;},
    isAttackProtected(){return false;},
    attackDamageAfterDefenses(_inst,amount){return amount;},
    attackDamageWithActiveWeakness(inst,amount,type,isEx){return {final:this.attackDamageAfterDefenses(inst,amount,type,isEx),isWeak:false};}
  };
}

assert.equal(calc.call(context('player',0,1),attacker,attack,defender,'player').final,80,
  'the bonus must apply when the player is attacking and the opponent has exactly one point');
assert.equal(calc.call(context('player',0,0),attacker,attack,defender,'player').final,40,
  'the bonus must not apply when the opponent has zero points');
assert.equal(calc.call(context('player',0,2),attacker,attack,defender,'player').final,40,
  'the bonus must not apply when the opponent has two points');
assert.equal(calc.call(context('player',1,1),attacker,attack,defender,'player').final,80,
  'the player own point count must not suppress the opponent-point condition');

assert.equal(calc.call(context('opp',0,1),attacker,attack,defender,'opp').final,80,
  "the CPU attack must receive the bonus when the player's point total is exactly one");
assert.equal(calc.call(context('opp',0,0),attacker,attack,defender,'opp').final,40,
  'the CPU attack must not receive the bonus when the player has zero points');
assert.equal(calc.call(context('opp',0,2),attacker,attack,defender,'opp').final,40,
  'the CPU attack must not receive the bonus when the player has two points');

console.log('Buzzwole Ground Beat exact opponent-point damage bonus regressions passed.');
