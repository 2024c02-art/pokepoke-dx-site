// Regression coverage for Bench attack protection and multi-type team damage bonuses.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name){
  const start=html.indexOf('\n      '+name+'(');
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+9);
}

const typeMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parse=new Function('return ({'+method('parseGenericAbility')+'}).parseGenericAbility;')();
const parserContext={energyMap:typeMap,energyEffectType(value){return typeMap[String(value||'').toUpperCase()]||null;}};

const benchShield=parse.call(parserContext,'As long as this Pokémon is on your Bench, prevent all damage done to this Pokémon by attacks.');
assert.equal(benchShield?.passive,true);
assert.equal(benchShield?.preventDamageWhileBenched,true);

const teamBoost=parse.call(parserContext,"Attacks used by your [P] Pokémon and [M] Pokémon do +30 damage to your opponent's Active Pokémon.");
assert.equal(teamBoost?.passive,true);
assert.deepEqual(teamBoost?.passiveAttackDamageBonusTypes,['Psychic','Metal']);
assert.equal(teamBoost?.passiveAttackDamageBonus,30);

const thickFat=parse.call(parserContext,'This Pokémon takes −30 damage from attacks from [R] or [W] Pokémon.');
assert.equal(thickFat?.passive,true);
assert.equal(thickFat?.passiveDamageReduction,30);
assert.deepEqual(thickFat?.passiveDamageReductionTypes,['Fire','Water']);

const thickFat20=parse.call(parserContext,'This Pokémon takes −20 damage from attacks from [R] or [W] Pokémon.');
assert.equal(thickFat20?.passive,true);
assert.equal(thickFat20?.passiveDamageReduction,20);
assert.deepEqual(thickFat20?.passiveDamageReductionTypes,['Fire','Water']);

const CARD_MAP={
  shield:{name:'Bench Shield',category:'Pokemon',ability:{genericEffect:benchShield}},
  boost:{name:'Team Booster',category:'Pokemon',ability:{genericEffect:teamBoost}},
  attackerPsychic:{name:'Psychic Attacker',category:'Pokemon',type:'Psychic',weakness:'None',retreat:1},
  attackerMetal:{name:'Metal Attacker',category:'Pokemon',type:'Metal',weakness:'None',retreat:1},
  attackerFire:{name:'Fire Attacker',category:'Pokemon',type:'Fire',weakness:'None',retreat:1},
  defender:{name:'Defender',category:'Pokemon',type:'Water',weakness:'None',retreat:1},
  'A4-050':{name:'マリルリ',category:'Pokemon',type:'Water',ability:{genericEffect:thickFat}},
  'A2-032':{name:'イノムー',category:'Pokemon',type:'Water',ability:{genericEffect:thickFat20}},
  'A2-033':{name:'マンムー',category:'Pokemon',type:'Water',ability:{genericEffect:thickFat}},
  attackerWater:{name:'Water Attacker',category:'Pokemon',type:'Water'},
  attackerLightning:{name:'Lightning Attacker',category:'Pokemon',type:'Lightning'},
};
const defense=new Function('CARD_MAP','return ({'+method('attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP);
const calc=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);

function pokemon(cardId,hp=100){return {cardId,hp,maxHp:100,energies:[],statusEffects:[]};}
function damageContext(attacker,boosters,defender){
  const p={active:attacker,bench:boosters,dmgBonus:0,hand:[],discard:[],points:0};
  const o={active:defender,bench:[],points:0};
  return {
    p,o,turn:3,
    isAttackProtected(){return false;},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return typeMap[String(value||'').toUpperCase()]||null;},
    attackDamageAfterDefenses(inst,amount,type,isEx){return defense.call(this,inst,amount,type,isEx);}
  };
}

// A Bench-only shield blocks attack damage to that exact Pokémon, but not while it is Active.
let shielded=pokemon('shield');
let normalAttacker=pokemon('attackerFire');
let ctx=damageContext(normalAttacker,[],pokemon('defender'));
ctx.p.bench=[shielded];
assert.equal(defense.call(ctx,shielded,40,'Fire',false),0,'Bench shield must prevent all attack damage to its holder');
ctx.p.active=shielded;
ctx.p.bench=[];
assert.equal(defense.call(ctx,shielded,40,'Fire',false),40,'Bench-only shield must stop applying after the Pokémon becomes Active');

// A dual-type team Ability adds its bonus to both named types and not to unrelated types.
const booster=pokemon('boost');
const defender=pokemon('defender');
function preview(attackerId){
  const attacker=pokemon(attackerId);
  const board=damageContext(attacker,[booster],defender);
  return calc.call(board,attacker,{name:'Test Attack',damage:40,cost:[],genericEffect:null},defender,'player').final;
}
assert.equal(preview('attackerPsychic'),70,'Psychic attackers receive the team bonus');
assert.equal(preview('attackerMetal'),70,'Metal attackers receive the team bonus');
assert.equal(preview('attackerFire'),40,'unlisted types must not receive the team bonus');

// Azumarill's A4-050 Thick Fat reduces incoming attacks from Fire and Water
// Pokémon only; attacks from other types retain their full damage.
const thickFatTarget=pokemon('A4-050');
function thickFatDamage(targetId,attackerId,amount=50){
  const target=pokemon(targetId);
  const attacker=pokemon(attackerId);
  const board=damageContext(attacker,[],target);
  return defense.call(board,target,amount,CARD_MAP[attackerId].type,false);
}
assert.equal(thickFatDamage('A4-050','attackerFire'),20,'A4-050 Thick Fat reduces Fire attack damage by 30');
assert.equal(thickFatDamage('A4-050','attackerWater'),20,'A4-050 Thick Fat reduces Water attack damage by 30');
assert.equal(thickFatDamage('A4-050','attackerLightning'),50,'A4-050 Thick Fat does not reduce Lightning attack damage');
assert.equal(thickFatDamage('A4-050','attackerPsychic'),50,'A4-050 Thick Fat does not reduce Psychic attack damage');
assert.equal(thickFatDamage('A2-032','attackerFire'),30,'A2-032 Piloswine Thick Fat reduces Fire damage by 20');
assert.equal(thickFatDamage('A2-032','attackerWater'),30,'A2-032 Piloswine Thick Fat reduces Water damage by 20');
assert.equal(thickFatDamage('A2-032','attackerLightning'),50,'A2-032 Piloswine Thick Fat leaves Lightning damage unchanged');
assert.equal(thickFatDamage('A2-033','attackerFire'),20,'A2-033 Mamoswine Thick Fat reduces Fire damage by 30');
assert.equal(thickFatDamage('A2-033','attackerWater'),20,'A2-033 Mamoswine Thick Fat reduces Water damage by 30');
assert.equal(thickFatDamage('A2-033','attackerPsychic'),50,'A2-033 Mamoswine Thick Fat leaves Psychic damage unchanged');

// Thick Fat also protects the exact print while it is on the Bench, and damage cannot become negative.
const benchThickFatTarget=pokemon('A4-050');
const benchBoard=damageContext(pokemon('attackerFire'),[],pokemon('defender'));
benchBoard.o.bench=[benchThickFatTarget];
assert.equal(defense.call(benchBoard,benchThickFatTarget,50,'Fire',false),20,
  'A4-050 Thick Fat also reduces Fire attack damage while Benched');
assert.equal(defense.call(benchBoard,benchThickFatTarget,20,'Water',false),0,
  'A4-050 damage reduction must not produce negative damage');
const benchPiloswine=pokemon('A2-032');
const benchPiloswineBoard=damageContext(pokemon('attackerFire'),[],pokemon('defender'));
benchPiloswineBoard.o.bench=[benchPiloswine];
assert.equal(defense.call(benchPiloswineBoard,benchPiloswine,50,'Fire',false),30,
  'A2-032 Piloswine applies its exact 20-damage reduction while Benched');
assert.equal(defense.call(benchPiloswineBoard,benchPiloswine,10,'Water',false),0,
  'A2-032 damage reduction must not produce negative damage');

console.log('All Bench defense and multi-type team damage regressions passed.');
