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
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').toUpperCase()]||null;}
};
const effect=parse.call(parserContext,
  "If this Pokémon and your opponent's Active Pokémon have 1 or more of the same type of Energy attached, this attack does 30 more damage.");
assert.deepEqual(effect,{bonusIfSharedEnergyType:30},
  'Kecleon Samesies Slap must parse the shared-Energy-type condition');

const CARD_MAP={
  kecleon:{name:'Kecleon',type:'Colorless',stage:'Basic',isEx:false,weakness:'Fighting'},
  target:{name:'Target',type:'Colorless',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP',
  'return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;'
)(CARD_MAP);
const attacker={cardId:'kecleon',hp:80,maxHp:80,energies:['Fire','Water'],tool:null};
const defender={cardId:'target',hp:120,maxHp:120,energies:['Water','Darkness']};
const attack={name:'Samesies Slap',damage:20,cost:['Colorless'],genericEffect:effect};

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

assert.equal(calc.call(context('player',['Fire','Water'],['Water','Darkness']),attacker,attack,defender,'player').final,50,
  'player Kecleon must gain +30 when both Active Pokémon share Water Energy');
assert.equal(calc.call(context('player',['Fire'],['Water']),attacker,attack,defender,'player').final,20,
  'different Energy types must not qualify');
assert.equal(calc.call(context('player',[],['Water']),attacker,attack,defender,'player').final,20,
  'an Energy type on only the opponent must not qualify');
assert.equal(calc.call(context('player',['Water'],[]),attacker,attack,defender,'player').final,20,
  'an Energy type on only the attacker must not qualify');

assert.equal(calc.call(context('opp',['Fire','Water'],['Water','Darkness']),attacker,attack,defender,'opp').final,50,
  "CPU Kecleon must use its own Energy types and the player's Active Energy types");
assert.equal(calc.call(context('opp',['Fire'],['Water']),attacker,attack,defender,'opp').final,20,
  'CPU Kecleon must not gain damage when the Active Energy types differ');

console.log('Kecleon Samesies Slap shared-Energy-type damage regressions passed.');
