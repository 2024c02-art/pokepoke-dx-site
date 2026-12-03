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
  'If you have the same number of cards in your hand as your opponent, this attack does 40 more damage.');
assert.deepEqual(effect,{bonusIfHandsMatchDamage:40},
  'Chimecho Extrasensory must parse a matching-hand-size damage condition');

const CARD_MAP={
  chimecho:{name:'Chimecho',type:'Psychic',stage:'Basic',isEx:false,weakness:'Darkness'},
  target:{name:'Target',type:'Colorless',stage:'Basic',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP',
  'return ({'+method(html,'calcDamagePreview')+'}).calcDamagePreview;'
)(CARD_MAP);
const attacker={cardId:'chimecho',hp:70,maxHp:70,energies:['Psychic','Colorless'],tool:null};
const defender={cardId:'target',hp:120,maxHp:120,energies:[]};
const attack={name:'Extrasensory',damage:40,cost:['Psychic','Colorless'],genericEffect:effect};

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
    attackDamageWithActiveWeakness(_inst,amount){return {final:amount,isWeak:false};}
  };
}

for(const size of [0,1,3,6]){
  assert.equal(calc.call(context('player',size,size),attacker,attack,defender,'player').final,80,
    'player Chimecho must receive +40 when both hands contain '+size+' cards');
  assert.equal(calc.call(context('opp',size,size),attacker,attack,defender,'opp').final,80,
    'CPU Chimecho must receive +40 when both hands contain '+size+' cards');
}
for(const [ownSize,opponentSize] of [[0,1],[1,0],[2,3],[3,2],[5,6]]){
  assert.equal(calc.call(context('player',ownSize,opponentSize),attacker,attack,defender,'player').final,40,
    'different hand sizes must not qualify: '+ownSize+' vs '+opponentSize);
  assert.equal(calc.call(context('opp',ownSize,opponentSize),attacker,attack,defender,'opp').final,40,
    'CPU comparison must use its own and opposing hand sizes: '+ownSize+' vs '+opponentSize);
}

console.log('Chimecho Extrasensory matching-hand-size damage regressions passed.');
