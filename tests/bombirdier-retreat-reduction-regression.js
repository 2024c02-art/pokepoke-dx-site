'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function extractMethod(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

(async()=>{
  const {patchActiveDarknessRetreatReduction}=await import('../functions/bombirdier-retreat-reduction.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchActiveDarknessRetreatReduction(source);
  assert.equal(patchActiveDarknessRetreatReduction(html),html,
    'Bombirdier Retreat reduction patch must be idempotent');

  const parserStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const parserEnd=html.indexOf('\n    };',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'card-data parser object exists');
  const parserSource=html.slice(parserStart,parserEnd);
  const parseAbility=new Function(
    'return ({'+extractMethod(parserSource,'parseGenericAbility')+'}).parseGenericAbility;'
  )();
  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parserContext={
    energyMap,
    energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}
  };
  const effect=parseAbility.call(parserContext,
    "As long as this Pokémon is on your Bench, your Active [D] Pokémon's Retreat Cost is 1 less.");
  assert.deepEqual(effect,{
    passive:true,
    activeRetreatCostReduction:1,
    activeRetreatPokemonType:'Darkness'
  },'the Ability must retain the Bench-only and Darkness Active restrictions');

  const CARD_MAP={
    darknessActive:{name:'Darkness Active',type:'Darkness',stage:'Basic',retreat:2},
    waterActive:{name:'Water Active',type:'Water',stage:'Basic',retreat:2},
    bombirdier:{
      name:'Bombirdier',type:'Darkness',stage:'Basic',retreat:1,
      ability:{name:'Villainous Delivery',passive:true,genericEffect:effect}
    }
  };
  const retreatCost=new Function('CARD_MAP',
    'return ({'+extractMethod(html,'getEffectiveRetreatCost','getEffectiveRetreatCost(side,inst) {')+'}).getEffectiveRetreatCost;'
  )(CARD_MAP);

  const activeDarkness={cardId:'darknessActive',energies:[]};
  const activeWater={cardId:'waterActive',energies:[]};
  const bombirdier1={cardId:'bombirdier',energies:[]};
  const bombirdier2={cardId:'bombirdier',energies:[]};

  function context(side,active,bench){
    const player={active:null,bench:[],retreatDiscount:0};
    const cpu={active:null,bench:[],retreatDiscount:0};
    const board=side==='player'?player:cpu;
    board.active=active;
    board.bench=bench;
    return {p:player,o:cpu,turn:4};
  }

  assert.equal(retreatCost.call(context('player',activeDarkness,[bombirdier1]),'player',activeDarkness),1,
    'one Benched Bombirdier should reduce a Darkness Active retreat cost by one');
  assert.equal(retreatCost.call(context('player',activeDarkness,[bombirdier1,bombirdier2]),'player',activeDarkness),0,
    'multiple Benched Bombirdier Abilities should stack without going below zero');
  assert.equal(retreatCost.call(context('player',activeWater,[bombirdier1]),'player',activeWater),2,
    'the reduction must not affect a non-Darkness Active Pokémon');
  assert.equal(retreatCost.call(context('player',activeDarkness,[]),'player',activeDarkness),2,
    'the printed Retreat Cost must apply when Bombirdier is not on the Bench');
  assert.equal(retreatCost.call(context('player',bombirdier1,[activeDarkness]),'player',bombirdier1),1,
    'Bombirdier must not grant its own discount while it is Active rather than Benched');

  assert.equal(retreatCost.call(context('opp',activeDarkness,[bombirdier1]),'opp',activeDarkness),1,
    'the same passive reduction must be calculated for the CPU board');

  console.log('All Bombirdier Villainous Delivery parser and player/CPU Retreat Cost regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
