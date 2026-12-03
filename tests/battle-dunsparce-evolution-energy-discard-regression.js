'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchDunsparceEvolutionEnergyDiscard}=require('../functions/dunsparce-evolution-energy-discard.mjs');

const source=fs.readFileSync('index.source.html','utf8');
const patched=patchDunsparceEvolutionEnergyDiscard(source);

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
const parserMethod=method(patched.slice(supplementStart,supplementEnd),'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){return this.energyMap[String(code||'').trim().toUpperCase()]||null;}
};
const effectText="If this Pokémon evolved from Dunsparce during this turn, discard 2 random Energy from your opponent's Active Pokémon.";
const effect=parse.call(parserContext,effectText);
assert.deepEqual(effect,{
  discardOpponentRandomEnergyIfEvolvedFromThisTurn:['Dunsparce','ノコッチ'],
  discardOpponentRandomEnergyIfEvolvedFromThisTurnCount:2
},'Dudunsparce Sudden Drilling must parse its same-turn evolution condition and two Energy discards');

const attack=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const start=attack.indexOf('const opponentActiveProtected=this.isAttackProtected(opp.active);');
const end=attack.indexOf('\n        const handDiscardCount',start);
assert.ok(start>=0&&end>start,'opponent Active Energy discard resolver exists');
const discardBlock=attack.slice(start,end);
const execute=new Function('ge','attackingInst','attC','coinHeads','opp','TYPE_META',
  'return function(){'+discardBlock+';return {opponentEnergyDiscards,removedOpponentEnergy,opponentActiveProtected};};');
const TYPE_META={Grass:{code:'草'},Fire:{code:'炎'},Water:{code:'水'},Lightning:{code:'雷'}};
const originalRandom=Math.random;

function run(side,{turn,turnPlayed,evolvesFrom,energies,protectedUntil=0,ge=effect,coinHeads=0}){
  const active={energies:[...energies],preventAttackDamageUntilTurn:protectedUntil};
  const ctx={turn,logs:[],isAttackProtected(inst){return Number(inst.preventAttackDamageUntilTurn||0)>=this.turn;},log(message){this.logs.push(message);}};
  const fn=execute(ge,{turnPlayed},{evolvesFrom},coinHeads,{active},TYPE_META);
  const result=fn.call(ctx);
  return {remaining:active.energies,logs:ctx.logs,...result};
}

try{
  for(const side of ['player','opp']){
    Math.random=()=>0;
    const result=run(side,{turn:5,turnPlayed:5,evolvesFrom:'Dunsparce',energies:['Water','Fire','Grass']});
    assert.equal(result.removedOpponentEnergy,2,side+' attack must discard up to two random Energies after a Dunsparce evolution this turn');
    assert.equal(result.remaining.length,1,side+' attack must leave the third Energy attached');
    assert.equal(result.logs.length,1,side+' attack must log the Energy discard once');
  }

  // Japanese evolution-source metadata must resolve the same card line.
  {
    Math.random=()=>0;
    const result=run('player',{turn:7,turnPlayed:7,evolvesFrom:'ノコッチ',energies:['Water','Fire']});
    assert.equal(result.removedOpponentEnergy,2,'Japanese evolution metadata must match the Dunsparce source');
  }

  // No effect if the attacker evolved on an earlier turn.
  {
    const result=run('player',{turn:5,turnPlayed:4,evolvesFrom:'Dunsparce',energies:['Water','Fire']});
    assert.equal(result.removedOpponentEnergy,0,'the same-turn condition must be enforced');
    assert.deepEqual(result.remaining,['Water','Fire']);
  }

  // No effect if the evolution parent is not Dunsparce.
  {
    const result=run('player',{turn:5,turnPlayed:5,evolvesFrom:'Dunsparce ex',energies:['Water','Fire']});
    assert.equal(result.removedOpponentEnergy,0,'an unrelated evolution line must not trigger the discard');
  }

  // Opponent Active attack protection still prevents the secondary Energy discard.
  {
    const result=run('player',{turn:5,turnPlayed:5,evolvesFrom:'Dunsparce',energies:['Water','Fire'],protectedUntil:5});
    assert.equal(result.removedOpponentEnergy,0,'the opponent Active protection gate must remain intact');
    assert.deepEqual(result.remaining,['Water','Fire']);
  }

  // Fewer than two attached Energy means only the available Energy can be discarded.
  {
    Math.random=()=>0;
    const result=run('opp',{turn:5,turnPlayed:5,evolvesFrom:'Dunsparce',energies:['Water']});
    assert.equal(result.removedOpponentEnergy,1,'discard count must never exceed attached Energy');
    assert.deepEqual(result.remaining,[]);
  }

  // Existing generic one-Energy discard behavior remains unchanged.
  {
    const result=run('player',{turn:5,turnPlayed:1,evolvesFrom:'Other',energies:['Water','Fire'],ge:{discardOpponentRandomEnergy:true}});
    assert.equal(result.removedOpponentEnergy,1,'existing generic one-Energy discard must still work');
  }
}finally{
  Math.random=originalRandom;
}

console.log('All same-turn Dunsparce evolution Energy-discard regressions passed.');
