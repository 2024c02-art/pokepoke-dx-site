'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchWeaknessPreview}=require('../functions/weakness-preview.mjs');
const {patchTeamRocketBonus}=require('../functions/team-rocket-bonus.mjs');

const source=fs.readFileSync('index.source.html','utf8');
const html=patchTeamRocketBonus(patchWeaknessPreview(source));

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
const supplement=html.slice(supplementStart,supplementEnd);
const parserMethod=method(supplement,'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').trim().toUpperCase()]||null;}
};
const parsed=parse.call(parserContext,"If you haven't gotten any points, this attack does 60 more damage.");
assert.deepEqual(parsed,{bonusIfNoPoints:60},'Pheromosa Prelude must parse its exact no-points condition');

const calcStart=html.indexOf('calcDamagePreview(attInst, atk, defInst, side) {');
const calcEnd=html.indexOf('\n      resolveMoltresAbility',calcStart);
assert.ok(calcStart>=0&&calcEnd>calcStart,'damage calculator exists');
const calcSource=html.slice(calcStart,calcEnd);
const CARD_MAP={
  pheromosa:{name:'Pheromosa',type:'Grass',stage:'Basic',isEx:false,weakness:'Fire'},
  target:{name:'Target',type:'Water',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP','return ({'+calcSource+'}).calcDamagePreview;')(CARD_MAP);
const attacker={cardId:'pheromosa',hp:70,maxHp:70,energies:[]};
const defender={cardId:'target',hp:100,maxHp:100,energies:[]};
const attack={name:'Prelude',damage:30,cost:['Grass','Grass'],genericEffect:parsed};
function context(side,ownPoints,opponentPoints){
  const own={active:attacker,bench:[],discard:[],dmgBonus:0,points:ownPoints};
  const opposing={active:defender,bench:[],discard:[],dmgBonus:0,points:opponentPoints};
  return {
    p:side==='player'?own:opposing,
    o:side==='player'?opposing:own,
    turn:4,
    hasPokemonNamed(){return false;},
    energyEffectType(value){return value;},
    isAttackProtected(){return false;},
    attackDamageAfterDefenses(_inst,amount){return amount;},
    attackDamageWithActiveWeakness(_inst,amount){return {final:amount,isWeak:false};}
  };
}

assert.equal(calc.call(context('player',0,0),attacker,attack,defender,'player').final,90,
  'Pheromosa must do 30+60 while its side has earned zero points');
assert.equal(calc.call(context('player',1,0),attacker,attack,defender,'player').final,30,
  'the bonus must stop as soon as the attacker side has earned a point');
assert.equal(calc.call(context('player',0,2),attacker,attack,defender,'player').final,90,
  'the opponent point total must not suppress Pheromosa’s own zero-point bonus');
assert.equal(calc.call(context('opp',0,1),attacker,attack,defender,'opp').final,90,
  'the same zero-point condition must work when the CPU attacks');
assert.equal(calc.call(context('opp',1,0),attacker,attack,defender,'opp').final,30,
  'the CPU bonus must also stop after the CPU earns a point');

console.log('Pheromosa Prelude no-points bonus parser and player/CPU damage regressions passed.');
