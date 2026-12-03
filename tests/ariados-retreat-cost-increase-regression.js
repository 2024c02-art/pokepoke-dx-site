'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchActiveDarknessRetreatReduction}=require('../functions/bombirdier-retreat-reduction.mjs');

function extractMethod(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

const html=patchActiveDarknessRetreatReduction(fs.readFileSync('index.html','utf8'));
assert.equal(patchActiveDarknessRetreatReduction(html),html,'the combined Retreat Ability patch must be idempotent');
const parserStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
const parserEnd=html.indexOf('\n    };',parserStart);
assert.ok(parserStart>=0&&parserEnd>parserStart,'card data parser object must exist');
const parseAbility=new Function('return ({'+extractMethod(html.slice(parserStart,parserEnd),'parseGenericAbility')+'}).parseGenericAbility;')();
const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parsed=parseAbility.call({energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}},
  "Your opponent's Active Pokémon's Retreat Cost is 1 more.");
assert.deepEqual(parsed,{passive:true,opponentActiveRetreatCostIncrease:1},'Ariados Trap Territory must parse as a passive +1 increase');

const CARD_MAP={
  active:{name:'Active',type:'Fire',stage:'Basic',retreat:1},
  bench:{name:'Bench',type:'Water',stage:'Basic',retreat:1},
  free:{name:'Free Retreat',type:'Water',stage:'Basic',retreat:2,ability:{genericEffect:{activeRetreatCostZero:true}}},
  ariados:{name:'Ariados',type:'Grass',stage:'Stage1',retreat:1,ability:{name:'Trap Territory',genericEffect:parsed}}
};
const retreatCost=new Function('CARD_MAP',
  'return ({'+extractMethod(html,'getEffectiveRetreatCost','getEffectiveRetreatCost(side,inst) {')+'}).getEffectiveRetreatCost;'
)(CARD_MAP);
const normalActive={cardId:'active',energies:[]};
const normalBench={cardId:'bench',energies:[]};
const ariadosActive={cardId:'ariados',energies:[]};
const ariadosBench1={cardId:'ariados',energies:[]};
const ariadosBench2={cardId:'ariados',energies:[]};
const freeActive={cardId:'free',energies:[]};
function context(pActive,pBench,oActive,oBench){
  return {
    p:{active:pActive,bench:pBench,retreatDiscount:0},
    o:{active:oActive,bench:oBench,retreatDiscount:0},
    turn:4,isOwnFirstTurn(){return false;},hasPokemonNamed(){return false;},
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;}
  };
}

assert.equal(retreatCost.call(context(normalActive,[],null,[]),'player',normalActive),1,
  'without Ariados the printed Retreat Cost must remain unchanged');
assert.equal(retreatCost.call(context(normalActive,[],ariadosActive,[]),'player',normalActive),2,
  'Ariados in the opponent Active Spot must increase the player Active Retreat Cost');
assert.equal(retreatCost.call(context(normalActive,[],normalBench,[ariadosBench1]),'player',normalActive),2,
  'Ariados on the opponent Bench must also apply while it remains in play');
assert.equal(retreatCost.call(context(normalActive,[],ariadosActive,[ariadosBench1]),'player',normalActive),3,
  'two Ariados effects must stack on the opposing Active Retreat Cost');
assert.equal(retreatCost.call(context(normalActive,[ariadosBench1],null,[]),'player',normalActive),1,
  'your own Ariados must not increase your own Active Retreat Cost');
assert.equal(retreatCost.call(context(null,[normalBench],ariadosActive,[]),'player',normalBench),1,
  'Trap Territory must not affect a Pokémon on the opponent Bench');
assert.equal(retreatCost.call(context(ariadosActive,[],normalActive,[]),'opp',normalActive),2,
  'the Ability must work the same way when the CPU retreats');
assert.equal(retreatCost.call(context(freeActive,[],null,[ariadosBench1]),'player',freeActive),0,
  'a separate no-Retreat-Cost effect must take priority over Trap Territory');

console.log('Ariados Trap Territory parser and Active/Bench/player/CPU/stacking Retreat Cost regressions passed.');
