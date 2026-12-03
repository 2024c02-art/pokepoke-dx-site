// Regression coverage for name-dependent Retreat Cost Abilities.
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

const latiosEffect=parse.call(parserContext,'If you have Latias in play, this Pokémon has no Retreat Cost.');
assert.deepEqual(latiosEffect,{passive:true,retreatCostZeroIfNamedPokemonInPlay:'Latias'});

const tatsugiriEffect=parse.call(parserContext,'Your Active Dondozo has no Retreat Cost.');
assert.deepEqual(tatsugiriEffect,{passive:true,activeRetreatCostZeroIfNamedPokemonInPlay:'Dondozo'});

const CARD_MAP={
  latios:{name:'Latios',retreat:2,ability:{genericEffect:latiosEffect}},
  latias:{name:'Latias',retreat:1},
  dondozo:{name:'Dondozo',retreat:3},
  tatsugiri:{name:'Tatsugiri',retreat:1,ability:{genericEffect:tatsugiriEffect}}
};
const hasPokemonNamed=new Function('CARD_MAP','return ({'+method('hasPokemonNamed')+'}).hasPokemonNamed;')(CARD_MAP);
const retreatCost=new Function('CARD_MAP','return ({'+method('getEffectiveRetreatCost','\n      getEffectiveRetreatCost(side,inst)')+'}).getEffectiveRetreatCost;')(CARD_MAP);

const latios={cardId:'latios',energies:[]};
const latias={cardId:'latias',energies:[]};
function context(active,bench){
  return {
    p:{active,bench,retreatDiscount:0},
    o:{active:null,bench:[]},
    turn:3,
    isOwnFirstTurn:()=>false,
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    hasPokemonNamed(nameSide,name,excludeInst=null){
      return hasPokemonNamed.call(this,nameSide,name,excludeInst);
    }
  };
}
assert.equal(retreatCost.call(context(latios,[latias]),'player',latios),0,
  'Latios should have no Retreat Cost while Latias is in play');
assert.equal(retreatCost.call(context(latios,[]),'player',latios),2,
  'Latios should retain its printed Retreat Cost without Latias');

const dondozo={cardId:'dondozo',energies:[]};
const tatsugiri={cardId:'tatsugiri',energies:[]};
assert.equal(retreatCost.call(context(dondozo,[tatsugiri]),'player',dondozo),0,
  'a Benched Tatsugiri should remove the Active Dondozo Retreat Cost');
assert.equal(retreatCost.call(context(dondozo,[]),'player',dondozo),3,
  'Dondozo should retain its printed Retreat Cost without Tatsugiri');

console.log('All named-Pokémon Retreat Cost Ability regressions passed.');
