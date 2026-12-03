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
  'If your opponent has exactly 2, 4, or 6 cards in their hand, this attack does 40 more damage.');
assert.deepEqual(effect,{
  bonusIfOpponentHandSize:[2,4,6],
  bonusIfOpponentHandSizeDamage:40
},'Grumpig Swaying Dance must parse exactly 2, 4, or 6 cards in the opponent hand');

const CARD_MAP={
  grumpig:{name:'Grumpig',type:'Psychic',stage:'Stage1',isEx:false,weakness:'Darkness'},
  target:{name:'Target',type:'Colorless',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP',
  'return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;'
)(CARD_MAP);
const attacker={cardId:'grumpig',hp:110,maxHp:110,energies:['Psychic'],tool:null};
const defender={cardId:'target',hp:120,maxHp:120,energies:[]};
const attack={name:'Swaying Dance',damage:40,cost:['Psychic'],genericEffect:effect};

function context(attackingSide,ownHandSize,opponentHandSize){
  const own={active:attacker,bench:[],hand:Array(ownHandSize).fill('own-card'),discard:[],points:0,dmgBonus:0};
  const opposing={active:defender,bench:[],hand:Array(opponentHandSize).fill('opponent-card'),discard:[],points:0,dmgBonus:0};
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

for(const size of [2,4,6]){
  assert.equal(calc.call(context('player',0,size),attacker,attack,defender,'player').final,80,
    'player Grumpig must receive +40 when opponent hand size is '+size);
  assert.equal(calc.call(context('opp',0,size),attacker,attack,defender,'opp').final,80,
    'CPU Grumpig must receive +40 when player hand size is '+size);
}
for(const size of [0,1,3,5,7]){
  assert.equal(calc.call(context('player',2,size),attacker,attack,defender,'player').final,40,
    'opponent hand size '+size+' must not qualify');
  assert.equal(calc.call(context('opp',2,size),attacker,attack,defender,'opp').final,40,
    'player hand size '+size+' must not qualify for CPU Grumpig');
}
assert.equal(calc.call(context('player',2,3),attacker,attack,defender,'player').final,40,
  "the attacking player's own qualifying hand size must not trigger an opponent-hand effect");

console.log('Grumpig Swaying Dance opponent hand-size damage regressions passed.');
