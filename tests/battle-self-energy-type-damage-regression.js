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
const parse=new Function('return ({'+method(html.slice(supplementStart,supplementEnd),'parseGenericEffect')+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'}
};
const effect=parse.call(parserContext,
  'If this Pokémon has any [W] Energy attached, this attack does 40 more damage.');
assert.deepEqual(effect,{
  bonusIfSelfHasEnergyType:'Water',
  bonusIfSelfHasEnergyTypeDamage:40
},'Poliwrath ex Hydro Knuckle must parse the attached Water Energy requirement');

const CARD_MAP={
  poliwrath:{name:'Poliwrath ex',type:'Fighting',stage:'Stage2',isEx:true,weakness:'Psychic'},
  target:{name:'Target',type:'Colorless',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP',
  'return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;'
)(CARD_MAP);
const attacker={cardId:'poliwrath',hp:180,maxHp:180,energies:[],tool:null};
const defender={cardId:'target',hp:120,maxHp:120,energies:[]};
const attack={name:'Hydro Knuckle',damage:100,cost:['Fighting','Colorless','Colorless'],genericEffect:effect};

function context(attackingSide,ownEnergyTypes,opponentEnergyTypes){
  attacker.energies=[...ownEnergyTypes];
  defender.energies=[...opponentEnergyTypes];
  const own={active:attacker,bench:[],hand:[],discard:[],points:0,dmgBonus:0};
  const opposing={active:defender,bench:[],hand:[],discard:[],points:0,dmgBonus:0};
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
    attackDamageWithActiveWeakness(_inst,amount){return {final:amount,isWeak:false};}
  };
}

assert.equal(calc.call(context('player',['Water'],[]),attacker,attack,defender,'player').final,140,
  'player Poliwrath ex must gain +40 with Water Energy attached to itself');
assert.equal(calc.call(context('player',['Fire'],[]),attacker,attack,defender,'player').final,100,
  'a non-Water Energy must not trigger Hydro Knuckle');
assert.equal(calc.call(context('player',[],['Water']),attacker,attack,defender,'player').final,100,
  'Water Energy attached only to the opponent must not trigger Hydro Knuckle');
assert.equal(calc.call(context('player',['Fire','Water','Psychic'],[]),attacker,attack,defender,'player').final,140,
  'one or more Water Energy must trigger once, not once per attached Water Energy');

assert.equal(calc.call(context('opp',['Water'],[]),attacker,attack,defender,'opp').final,140,
  'CPU Poliwrath ex must gain +40 with Water Energy attached to itself');
assert.equal(calc.call(context('opp',['Fire'],['Water']),attacker,attack,defender,'opp').final,100,
  'CPU Poliwrath ex must not trigger from Water Energy attached only to the player');

console.log('Poliwrath ex Hydro Knuckle attached-Water-Energy damage regressions passed.');
