'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchRandomActiveEvolution}=require('../functions/random-active-evolution.mjs');

const source=fs.readFileSync('index.html','utf8');
const patched=patchRandomActiveEvolution(source);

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
const supplement=patched.slice(supplementStart,supplementEnd);
const parserMethod=method(supplement,'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').trim().toUpperCase()]||null;}
};
const effectText='Put a random card from your deck that evolves from this Pokémon onto this Pokémon to evolve it.';
const parsed=parse.call(parserContext,effectText);
assert.deepEqual(parsed,{evolveRandomFromDeck:true},
  'Magikarp Waterfall Evolution and Zorua Ascension must parse to the same effect');

const cardMap={
  magikarp:{name:'Magikarp',sourceNameEN:'Magikarp',category:'Pokemon',stage:'Basic',type:'Water',hp:30},
  gyarados:{name:'Gyarados',sourceNameEN:'Gyarados',evolvesFrom:'Magikarp',category:'Pokemon',stage:'Stage1',type:'Water',hp:150},
  megaGyarados:{name:'Mega Gyarados ex',sourceNameEN:'Mega Gyarados ex',evolvesFrom:'Magikarp',category:'Pokemon',stage:'Stage2',type:'Water',hp:220},
  zorua:{name:'Zorua',sourceNameEN:'Zorua',category:'Pokemon',stage:'Basic',type:'Darkness',hp:60},
  zoroark:{name:'Zoroark',sourceNameEN:'Zoroark',evolvesFrom:'Zorua',category:'Pokemon',stage:'Stage1',type:'Darkness',hp:100},
  unrelated:{name:'Pikachu',sourceNameEN:'Pikachu',category:'Pokemon',stage:'Stage1',evolvesFrom:'Pichu',type:'Lightning',hp:80},
  trainer:{name:'Item',category:'Trainer',stage:null,evolvesFrom:'Magikarp'}
};
const isEvolutionFrom=(evolution,previous)=>{
  const prior=[previous?.name,previous?.sourceNameEN].filter(Boolean).map(x=>String(x).toLowerCase());
  return [evolution?.evolvesFrom,evolution?.enDetail?.evolvesFrom,evolution?.jpDetail?.evolvesFrom]
    .filter(Boolean).some(x=>prior.includes(String(x).toLowerCase()));
};
const evolveHelper=new Function('CARD_MAP','isEvolutionFrom',
  'return ({'+method(patched,'evolveActiveFromRandomDeck')+'}).evolveActiveFromRandomDeck;'
)(cardMap,isEvolutionFrom);

function makeContext(side,active,deck,options={}){
  const board={active,bench:[],deck:[...deck],hand:[],discard:[]};
  const other={active:{cardId:'unrelated'},bench:[],deck:[],hand:[],discard:[]};
  const ctx={
    p:side==='player'?board:other,
    o:side==='player'?other:board,
    shuffleCalls:0,
    evolveCalls:[],
    getPokemonAbility(inst){return inst?cardMap[inst.cardId]?.ability||null:null;},
    getPokemonAbilityEffect(inst){return inst?cardMap[inst.cardId]?.ability?.genericEffect||null:null;},
    canEvolveInstanceNow(){return options.canEvolve!==false;},
    shuffle(cards){this.shuffleCalls++;return [...cards];},
    evolveCard(currentSide,handIndex,zone,index,allowRareCandy,deferRenderAndSync){
      this.evolveCalls.push({currentSide,handIndex,zone,index,allowRareCandy,deferRenderAndSync});
      const current=currentSide==='player'?this.p:this.o;
      const id=current.hand[handIndex];
      if(options.evolveFails)return false;
      current.hand.splice(handIndex,1);
      current.active.cardId=id;
      return true;
    },
    log(message){this.logs=(this.logs||[]).concat(message);}
  };
  return {ctx,board,other};
}

const originalRandom=Math.random;
try{
  // Magikarp can evolve into either eligible Gyarados print; unrelated cards are never selected.
  {
    const active={cardId:'magikarp',hp:20,maxHp:30,turnPlayed:1,energies:['Water','Colorless']};
    const {ctx,board}=makeContext('player',active,['gyarados','unrelated','megaGyarados','trainer']);
    Math.random=()=>0.75;
    assert.equal(evolveHelper.call(ctx,'player',active),true);
    assert.equal(active.cardId,'megaGyarados','random selection must choose only among direct evolutions');
    assert.deepEqual(board.deck,['gyarados','unrelated','trainer'],'chosen evolution leaves the deck');
    assert.deepEqual(board.hand,[],'the selected card is evolved directly, not left in hand');
    assert.equal(ctx.shuffleCalls,1,'the remaining deck is shuffled after a successful evolution');
    assert.deepEqual(ctx.evolveCalls,[{
      currentSide:'player',handIndex:0,zone:'active',index:0,allowRareCandy:false,deferRenderAndSync:true
    }]);
  }

  // Ascension-style evolution also resolves for the CPU's own Active Zorua.
  {
    const active={cardId:'zorua',hp:60,maxHp:60,turnPlayed:1,energies:['Darkness']};
    const {ctx,board}=makeContext('opp',active,['unrelated','zoroark']);
    Math.random=()=>0.2;
    assert.equal(evolveHelper.call(ctx,'opp',active),true);
    assert.equal(active.cardId,'zoroark');
    assert.deepEqual(board.deck,['unrelated']);
    assert.equal(ctx.evolveCalls[0].currentSide,'opp');
  }

  // The normal evolution timing rule still applies: no evolution on the turn the Pokémon entered play.
  {
    const active={cardId:'magikarp',hp:30,maxHp:30,turnPlayed:3};
    const {ctx,board}=makeContext('player',active,['gyarados'],{canEvolve:false});
    assert.equal(evolveHelper.call(ctx,'player',active),false);
    assert.deepEqual(board.deck,['gyarados']);
    assert.deepEqual(board.hand,[]);
    assert.equal(ctx.evolveCalls.length,0);
  }

  // If the deck has no card that evolves from this Pokémon, nothing is removed.
  {
    const active={cardId:'magikarp',hp:30,maxHp:30,turnPlayed:1};
    const {ctx,board}=makeContext('player',active,['unrelated','trainer']);
    assert.equal(evolveHelper.call(ctx,'player',active),false);
    assert.deepEqual(board.deck,['unrelated','trainer']);
    assert.equal(ctx.shuffleCalls,0);
  }

  // Opponent effects that prevent Active evolution must block this effect without consuming a card.
  {
    const active={cardId:'magikarp',hp:30,maxHp:30,turnPlayed:1};
    const {ctx,board,other}=makeContext('player',active,['gyarados']);
    other.active.cardId='evolutionLock';
    cardMap.evolutionLock={ability:{genericEffect:{preventOpponentActiveEvolution:true}}};
    assert.equal(evolveHelper.call(ctx,'player',active),false);
    assert.deepEqual(board.deck,['gyarados']);
  }

  // If the shared evolveCard path rejects the choice, restore the exact deck position and hand.
  {
    const active={cardId:'magikarp',hp:30,maxHp:30,turnPlayed:1};
    const {ctx,board}=makeContext('player',active,['gyarados','unrelated'],{evolveFails:true});
    Math.random=()=>0;
    assert.equal(evolveHelper.call(ctx,'player',active),false);
    assert.deepEqual(board.deck,['gyarados','unrelated']);
    assert.deepEqual(board.hand,[]);
  }
}finally{
  Math.random=originalRandom;
}

const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const evolveCall=attack.indexOf('if(ge.evolveRandomFromDeck)this.evolveActiveFromRandomDeck(side,attackingInst);');
const genericSearchCall=attack.indexOf("if(ge.searchDeckTarget)this.resolveRandomDeckSearch(side,ge,'ワザの効果');");
assert.ok(evolveCall>=0&&genericSearchCall>evolveCall,
  'self-evolution resolves as part of attack effects before the generic deck-search handler');

console.log('All random Active evolution attack regressions passed.');
