// Runtime regression for Magcargo A4-031's repeated random damage across both boards.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchRandomBothPokemon}=await import('../functions/random-both-pokemon.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const patched=patchRandomBothPokemon(html);

  function method(source,name,signature){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method: '+name);
    const end=source.indexOf('\n      },',start);
    assert.ok(end>start,'could not find method end: '+name);
    return source.slice(start,end+8);
  }

  const supplementStart=patched.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=patched.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT must exist');
  const supplement=patched.slice(supplementStart,supplementEnd);
  const parserMethod=method(supplement,'parseGenericEffect');
  const parseGenericEffect=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parserContext={energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}};
  const printedText="1 other Pokémon (either yours or your opponent's) is chosen at random 3 times. For each time a Pokémon was chosen, do 50 damage to it.";
  assert.deepEqual(parseGenericEffect.call(parserContext,printedText),{
    randomBothPokemonDamage:50,
    randomBothPokemonDamageCount:3
  },'Magcargo printed effect must parse its target scope, hit count, and damage');

  const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  assert.match(attack,/if\(ge\.randomBothPokemonDamage>0\)/,'parsed effect must enter attack execution');
  assert.match(attack,/applyRandomBothPokemonDamage\(side,attackingInst,attC,ge\)/,
    'attack execution must delegate to the both-board random target resolver');

  const CARD_MAP={
    attacker:{name:'Attacker',type:'Fire',isEx:false,weakness:'None'},
    ownBench:{name:'Own Bench',type:'Colorless',weakness:'Fire',retreat:1},
    opponentActive:{name:'Opponent Active',type:'Water',weakness:'Fire',retreat:1},
    opponentBench:{name:'Opponent Bench',type:'Water',weakness:'Fire',retreat:1}
  };
  const displayName=card=>card?.name||'Pokémon';
  const damageAfterDefenses=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(patched,'attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP,displayName);
  const weaknessDamage=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(patched,'attackDamageWithActiveWeakness')+'}).attackDamageWithActiveWeakness;')(CARD_MAP,displayName);
  const preventFirst=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(patched,'preventFirstAttackDamage')+'}).preventFirstAttackDamage;')(CARD_MAP,displayName);
  const applyRandom=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(patched,'applyRandomBothPokemonDamage')+'}).applyRandomBothPokemonDamage;')(CARD_MAP,displayName);

  function makeContext(p,o){
    const events={damage:[],logs:[]};
    const ctx={
      p,o,turn:4,events,
      getPokemonAbility(){return null;},
      getPokemonAbilityEffect(){return null;},
      isAttackProtected(){return false;},
      hasPokemonNamed(){return false;},
      attackDamageAfterDefenses(...args){return damageAfterDefenses.call(this,...args);},
      attackDamageWithActiveWeakness(...args){return weaknessDamage.call(this,...args);},
      preventFirstAttackDamage(...args){return preventFirst.call(this,...args);},
      showDmg(...args){events.damage.push(args);},
      log(line){events.logs.push(line);}
    };
    return ctx;
  }
  const attacker={cardId:'attacker',hp:100,maxHp:100,energies:[]};
  const effect={randomBothPokemonDamage:50,randomBothPokemonDamageCount:3};

  // Repeated selections of an allied Benched Pokémon accumulate damage,
  // and the allied Pokémon's Weakness must not be applied.
  {
    const ownBench={cardId:'ownBench',hp:200,maxHp:200,energies:[]};
    const opponentActive={cardId:'opponentActive',hp:300,maxHp:300,energies:[]};
    const p={active:attacker,bench:[ownBench]};
    const o={active:opponentActive,bench:[]};
    const ctx=makeContext(p,o);
    const originalRandom=Math.random;
    try{
      Math.random=()=>0;
      const result=applyRandom.call(ctx,'player',attacker,CARD_MAP.attacker,effect);
      assert.deepEqual(result,{hitTotal:3,hitCount:3});
      assert.equal(ownBench.hp,50,'the same allied target must accumulate three 50-damage hits');
      assert.equal(opponentActive.hp,300,'unselected opposing Active must remain unchanged');
      assert.equal(attacker.hp,100,'the attacking Pokémon must not be an eligible target');
      assert.equal(ctx.events.damage.length,0,'allied Bench damage must not be displayed as Active damage');
    }finally{Math.random=originalRandom;}
  }

  // An opposing Active target receives the normal Active-only +20 Weakness bonus.
  {
    const ownBench={cardId:'ownBench',hp:300,maxHp:300,energies:[]};
    const opponentActive={cardId:'opponentActive',hp:300,maxHp:300,energies:[]};
    const opponentBench={cardId:'opponentBench',hp:300,maxHp:300,energies:[]};
    const p={active:attacker,bench:[ownBench]};
    const o={active:opponentActive,bench:[opponentBench]};
    const ctx=makeContext(p,o);
    const originalRandom=Math.random;
    try{
      Math.random=()=>0.5; // [own Bench, opponent Active, opponent Bench] -> opponent Active
      const result=applyRandom.call(ctx,'player',attacker,CARD_MAP.attacker,effect);
      assert.equal(result.hitTotal,3);
      assert.equal(opponentActive.hp,90,'each 50-damage hit against a Fire-weak Active must deal 70');
      assert.equal(ownBench.hp,300);
      assert.equal(opponentBench.hp,300);
      assert.equal(ctx.events.damage.length,3);
      assert.ok(ctx.events.damage.every(([zone,amount,isWeak])=>zone==='opp-active'&&amount===70&&isWeak),
        'opponent Active damage previews must include the Weakness bonus');
      assert.ok(ctx.events.logs.every(line=>line.includes('弱点+20')));
    }finally{Math.random=originalRandom;}
  }

  // A Pokémon that is Knocked Out by an earlier hit is removed from later random picks.
  {
    const ownBench={cardId:'ownBench',hp:300,maxHp:300,energies:[]};
    const opponentActive={cardId:'opponentActive',hp:60,maxHp:60,energies:[]};
    const opponentBench={cardId:'opponentBench',hp:300,maxHp:300,energies:[]};
    const p={active:attacker,bench:[ownBench]};
    const o={active:opponentActive,bench:[opponentBench]};
    const ctx=makeContext(p,o);
    const originalRandom=Math.random;
    const rolls=[0.5,0.99,0.99];
    try{
      Math.random=()=>rolls.shift()??0.99;
      const result=applyRandom.call(ctx,'player',attacker,CARD_MAP.attacker,effect);
      assert.equal(result.hitTotal,3);
      assert.equal(opponentActive.hp,-10,'the first selected Active target should be Knocked Out by Weakness');
      assert.equal(opponentBench.hp,200,'the now-Knocked-Out Active should not be selected again');
      assert.equal(ownBench.hp,300);
    }finally{Math.random=originalRandom;}
  }

  // Opponent attacks must display the player's opposing Active using the reverse HUD key.
  {
    const playerActive={cardId:'opponentActive',hp:300,maxHp:300,energies:[]};
    const opponentAttacker={cardId:'attacker',hp:100,maxHp:100,energies:[]};
    const playerBench={cardId:'ownBench',hp:300,maxHp:300,energies:[]};
    const p={active:playerActive,bench:[playerBench]};
    const o={active:opponentAttacker,bench:[]};
    const ctx=makeContext(p,o);
    const originalRandom=Math.random;
    try{
      Math.random=()=>0;
      applyRandom.call(ctx,'opp',opponentAttacker,CARD_MAP.attacker,effect);
      assert.ok(ctx.events.damage.every(([zone])=>zone==='player-active'),
        'opponent-side attack damage must be shown on player Active HUD');
    }finally{Math.random=originalRandom;}
  }

  console.log('All Magcargo random-both-board runtime regressions passed.');
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
