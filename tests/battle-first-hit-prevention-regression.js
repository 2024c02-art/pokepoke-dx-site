// Regression coverage for first-hit prevention Abilities such as Mimikyu ex.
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

const parseAbility=new Function('return ({'+method('parseGenericAbility')+'}).parseGenericAbility;')();
const parserContext={energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'}};
const effect=parseAbility.call(parserContext,
  'When this Pokémon is first damaged by an attack after coming into play, prevent that damage');
assert.deepEqual(effect,{passive:true,preventFirstAttackDamageOnce:true});

const CARD_MAP={
  mimic:{name:'Mimikyu ex',ability:{genericEffect:effect}},
  normal:{name:'Normal Pokémon'}
};
const prevent=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('preventFirstAttackDamage')+'}).preventFirstAttackDamage;'
)(CARD_MAP,card=>card?.name||'Pokémon');
const logs=[];
const context={
  getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
  log(message){logs.push(message);}
};
const target=()=>({cardId:'mimic',hp:120,firstAttackDamagePrevented:false});
let inst=target();
assert.equal(prevent.call(context,inst,80,false),0,'first attack damage must be prevented');
assert.equal(inst.hp,120,'the helper must leave HP unchanged');
assert.equal(inst.firstAttackDamagePrevented,true,'the one-time shield must be consumed');
assert.equal(prevent.call(context,inst,30,false),30,'later attacks deal normal damage');
assert.equal(prevent.call(context,inst,0,false),0,'zero damage must not consume or change the shield');

inst=target();
assert.equal(prevent.call(context,inst,50,true),50,'other attack immunity does not consume the first-hit Ability');
assert.equal(inst.firstAttackDamagePrevented,false);

inst={cardId:'normal',hp:100};
assert.equal(prevent.call(context,inst,30,false),30,'Pokémon without the Ability take normal damage');

// Bench attacks must consume the same one-time shield, not only Active damage.
const applyBenchDamage=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('applyOpponentBenchDamage')+'}).applyOpponentBenchDamage;'
)(CARD_MAP,card=>card?.name||'Pokémon');
inst=target();
inst.hp=120;
const benchContext={
  o:{bench:[inst]},p:{bench:[]},log(message){this.lastLog=message;},
  attackDamageAfterDefenses(_target,amount){return amount;},
  preventFirstAttackDamage:prevent.bind(context)
};
let benchResult=applyBenchDamage.call(benchContext,'player',[0],30,'Fire',false,'ベンチへのワザ');
assert.equal(benchResult[0].damage,0,'the first Bench attack damage must be prevented');
assert.equal(inst.hp,120);
assert.equal(inst.firstAttackDamagePrevented,true);
benchResult=applyBenchDamage.call(benchContext,'player',[0],30,'Fire',false,'ベンチへのワザ');
assert.equal(benchResult[0].damage,30,'the next Bench attack damage must apply normally');
assert.equal(inst.hp,90);

// Multi-target, all-Bench and random-damage paths all use the same shield.
assert.match(html,/this\.preventFirstAttackDamage\(target,baseDamage,false\)/);
assert.match(html,/this\.preventFirstAttackDamage\(b,damage,false\)/);
assert.match(html,/this\.preventFirstAttackDamage\(target\.inst,damageResult\.final,false\)/);

// The attack resolver uses the protected amount for HP, healing, reactions, and VFX.
assert.match(html,/const damageToApply=this\.preventFirstAttackDamage\(opp\.active,dmg,opponentActiveProtected\|\|!!ge\.ignoreOpponentActiveEffects\);/);
assert.match(html,/if\(damageToApply>0\)\{\s*opp\.active\.hp -= damageToApply;/);
assert.match(html,/ge\.selfHealEqualDamageDone&&damageToApply>0/);
assert.match(html,/const totalCounterDamage=abilityCounterDamage\+timedCounterDamage/,
  'passive Ability retaliation and temporary next-turn retaliation should share one resolver');
console.log('All first-hit attack-damage prevention Ability regressions passed.');
