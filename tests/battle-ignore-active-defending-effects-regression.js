'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchIgnoreActiveDefendingEffects}=require('../functions/ignore-active-defending-effects.mjs');
const {patchWeaknessPreview}=require('../functions/weakness-preview.mjs');

const source=fs.readFileSync('index.source.html','utf8');
const patched=patchIgnoreActiveDefendingEffects(patchWeaknessPreview(source));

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
const effectText="This attack's damage isn't affected by Weakness or by any effects on your opponent's Active Pokémon.";
const effect=parse.call(parserContext,effectText);
assert.deepEqual(effect,{ignoreOpponentActiveEffects:true},
  'Swift must mark the opposing Active damage as unaffected by Weakness or its effects');

const calcMethod=method(patched,'calcDamagePreview','\n      calcDamagePreview(attInst, atk, defInst, side) {');
const defensesMethod=method(patched,'attackDamageAfterDefenses');
const protectedMethod=method(patched,'isAttackProtected');
const weaknessMethod=method(patched,'attackDamageWithActiveWeakness');
const firstHitMethod=method(patched,'preventFirstAttackDamage');
const calc=new Function('CARD_MAP','return ({'+[
  protectedMethod,defensesMethod,weaknessMethod,calcMethod
].join(',')+'}).calcDamagePreview;')({
  attacker:{type:'Fighting',isEx:false},
  reducer:{weakness:'Fighting',ability:{genericEffect:{passiveDamageReduction:30}}},
  shielded:{weakness:'Fighting'},
  firstHit:{weakness:'Fighting',ability:{genericEffect:{preventFirstAttackDamageOnce:true}}},
  clean:{weakness:'Fighting'}
});
const ctxMethods=new Function('CARD_MAP','getCardDisplayName','return ({'+[
  protectedMethod,defensesMethod,weaknessMethod,firstHitMethod
].join(',')+'});')({
  attacker:{type:'Fighting',isEx:false},
  reducer:{weakness:'Fighting',ability:{genericEffect:{passiveDamageReduction:30}}},
  shielded:{weakness:'Fighting',ability:{genericEffect:{preventDamageFromOpponentEx:true}}},
  firstHit:{weakness:'Fighting',ability:{genericEffect:{preventFirstAttackDamageOnce:true}}},
  clean:{weakness:'Fighting'}
},card=>card?.name||'Unknown');

function boardFor(side,attacker,defender){
  const own={active:attacker,bench:[],hand:[],dmgBonus:0,points:0};
  const enemy={active:defender,bench:[],hand:[],dmgBonus:0,points:0};
  return side==='player'?{p:own,o:enemy}:{p:enemy,o:own};
}
const attack={damage:40,cost:[],genericEffect:effect};
for(const side of ['player','opp']){
  const attacker={cardId:'attacker',hp:100,maxHp:100,energies:[]};
  const defender={cardId:'reducer',hp:100,maxHp:100,energies:[]};
  const context=Object.assign(boardFor(side,attacker,defender),{
    turn:4,
    hasPokemonNamed(){return false;}
  },ctxMethods);
  const ignored=calc.call(context,attacker,attack,defender,side);
  assert.equal(ignored.final,40,side+' attack must ignore both Weakness and Active damage reduction');
  assert.equal(ignored.isWeak,false,side+' attack must not show Weakness bonus');

  const normalAttack={damage:40,cost:[],genericEffect:{}};
  const ordinary=calc.call(context,attacker,normalAttack,defender,side);
  assert.equal(ordinary.final,30,side+' normal attack must still add Weakness then apply 30 damage reduction');
  assert.equal(ordinary.isWeak,true,side+' normal attack still receives Weakness');

  const protectedDefender={cardId:'shielded',hp:100,maxHp:100,energies:[],preventAttackDamageUntilTurn:4};
  const protectedContext=Object.assign(boardFor(side,attacker,protectedDefender),{
    turn:4,
    hasPokemonNamed(){return false;}
  },ctxMethods);
  assert.equal(calc.call(protectedContext,attacker,attack,protectedDefender,side).final,40,
    side+' attack must bypass the defending Active damage-prevention effect');
  assert.equal(calc.call(protectedContext,attacker,normalAttack,protectedDefender,side).final,0,
    side+' ordinary attack must still be prevented by the defending Active effect');

  // The wording only bypasses effects on the opponent's Active Pokémon, not on a Benched Pokémon.
  const benchDefender={cardId:'reducer',hp:100,maxHp:100,energies:[]};
  const benchContext=Object.assign(boardFor(side,attacker,{cardId:'clean'}),{
    turn:4,
    hasPokemonNamed(){return false;}
  },ctxMethods);
  benchContext[side==='player'?'o':'p'].bench=[benchDefender];
  assert.equal(calc.call(benchContext,attacker,attack,benchDefender,side).final,10,
    side+' attack must still apply Bench damage reduction while bypassing only the opposing Active');
}

// "Ignore opposing Active effects" must bypass the separate first-hit prevention hook too.
const firstHitDefender={cardId:'firstHit',hp:100,maxHp:100,firstAttackDamagePrevented:false};
const firstHitContext=Object.assign(boardFor('player',{cardId:'attacker'},firstHitDefender),{
  turn:4,hasPokemonNamed(){return false;},log(){}
},ctxMethods);
assert.equal(firstHitContext.preventFirstAttackDamage(firstHitDefender,40,false),0,
  'ordinary damage still activates first-hit prevention');
assert.equal(firstHitContext.preventFirstAttackDamage(firstHitDefender,40,true),40,
  'the flagged attack bypasses the separate first-hit prevention hook');

const attackSource=method(patched,'attack','\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
assert.match(attackSource,/preventFirstAttackDamage\(opp\.active,dmg,opponentActiveProtected\|\|!!ge\.ignoreOpponentActiveEffects\)/,
  'main attack damage must pass the bypass through first-hit prevention');
assert.match(attackSource,/if\(opp\.active&&!opponentActiveProtected&&ge\.opponentStatuses\)/,
  'the bypass must not disable the existing protection gate for secondary Special Conditions');

console.log('All ignore-Active-defending-effects attack regressions passed.');
