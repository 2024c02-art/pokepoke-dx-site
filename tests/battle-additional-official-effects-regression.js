// Regression checks for newly added official attack effect patterns and resolution hooks.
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
const parserContext={
  energyMap,
  energyEffectType(code){
    const key=String(code||'').trim().toUpperCase();
    return energyMap[key]||({GRASS:'Grass',FIRE:'Fire',WATER:'Water',LIGHTNING:'Lightning',PSYCHIC:'Psychic',FIGHTING:'Fighting',DARKNESS:'Darkness',METAL:'Metal',COLORLESS:'Colorless',DRAGON:'Dragon'})[key]||null;
  }
};
const parseAbility=new Function('return ({'+method('parseGenericAbility')+'}).parseGenericAbility;')();
const eiscueAbility=parseAbility.call(parserContext,
  "If this Pokémon has full HP, it takes −40 damage from attacks from your opponent's Pokémon.");
assert.deepEqual(eiscueAbility,{passive:true,passiveDamageReductionIfFullHp:40},
  'Eiscue Ice Face must reduce attack damage only while at full HP');

const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();

const bothBenchDamage=parse.call(parserContext,"This attack does 20 damage for each Benched Pokémon (both yours and your opponent's).");
assert.deepEqual(bothBenchDamage,{damagePerBothBenchPokemon:20},
  'Suicune ex Crystal Waltz scales by the total number of Benched Pokémon, not a flat bonus');

const benchBasicHeal=parse.call(parserContext,'Heal 30 damage from each of your Benched Basic Pokémon.');
assert.deepEqual(benchBasicHeal,{healEachOwnBenchBasic:30},
  'Ho-Oh must heal only Benched Basic Pokémon');

const halfHp=parse.call(parserContext,"Halve your opponent's Active Pokémon's remaining HP, rounded down.");
assert.deepEqual(halfHp,{halveOpponentActiveRemainingHp:true});

const tenHp=parse.call(parserContext,"Flip a coin. If heads, your opponent's Active Pokémon's remaining HP is now 10.");
assert.deepEqual(tenHp,{coinCount:1,setOpponentActiveRemainingHpTo10IfHeads:true});

const coinKnockout=parse.call(parserContext,"Flip 2 coins. If both of them are heads, your opponent's Active Pokémon is Knocked Out.");
assert.deepEqual(coinKnockout,{coinCount:2,knockOutOpponentActiveIfAllHeads:true});

const twoCoinFailure=parse.call(parserContext,"Flip 2 coins. If both of them are tails, this attack does nothing.");
assert.deepEqual(twoCoinFailure,{coinCount:2,coinFailDamageZero:true},
  'Druddigon Giga Claw must use two coins and deal no attack damage only when both are tails');

const attackShield=parse.call(parserContext,"Flip a coin. If heads, during your opponent's next turn, prevent all damage done to this Pokémon by attacks.");
assert.deepEqual(attackShield,{coinCount:1,preventOnlyAttackDamageNextTurnIfHeads:true});

const retaliation=parse.call(parserContext,"During your opponent's next turn, if this Pokémon is damaged by an attack, do 40 damage to the Attacking Pokémon.");
assert.deepEqual(retaliation,{counterDamageOnAttackNextTurn:40});

const knockoutRecoil=parse.call(parserContext,"If your opponent's Pokémon is Knocked Out by damage from this attack, this Pokémon also does 50 damage to itself.");
assert.deepEqual(knockoutRecoil,{selfDamageIfOpponentActiveKnockedOutByDamage:50});

const evolutionBonus=parse.call(parserContext,"This attack does 20 more damage for each Evolution Pokémon on your Bench.");
assert.deepEqual(evolutionBonus,{bonusPerBenchEvolutionPokemon:20});

const randomBench=parse.call(parserContext,"1 of your opponent's Benched Pokémon is chosen at random. This attack also does 50 damage to it.");
assert.deepEqual(randomBench,{
  randomOpponentPokemonDamage:50,
  randomOpponentPokemonDamageCount:1,
  randomOpponentPokemonDamageBenchOnly:true
});

const flail=parse.call(parserContext,"This attack does damage to your opponent's Active Pokémon equal to the damage this Pokémon has on it.");
assert.deepEqual(flail,{bonusSelfDamage:true});


const CARD_MAP={
  attacker:{type:'Fire',isEx:false,ability:null},
  basic:{type:'Water',stage:'Basic',weakness:'None',isEx:false},
  stage1:{type:'Water',stage:'Stage1',weakness:'None',isEx:false},
  stage2:{type:'Water',stage:'Stage2',weakness:'None',isEx:false},
  eiscue:{type:'Water',stage:'Basic',weakness:'None',isEx:false,ability:{genericEffect:eiscueAbility}}
};
const calculate=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
const attacker={cardId:'attacker',hp:100,maxHp:100,energies:[]};
const defender={cardId:'basic',hp:100,maxHp:100,energies:[]};
const attack={name:'Evolution Pressure',damage:30,cost:[],genericEffect:evolutionBonus};
function damageContext(bench, opponentBench = []){
  return {
    p:{active:attacker,bench,dmgBonus:0,discard:[]},
    o:{active:defender,bench:opponentBench,discard:[]},
    turn:4,
    hasPokemonNamed:()=>false,
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    energyEffectType:value=>value,
    attackDamageWithActiveWeakness(inst,amount,attackType,isEx){return {final:this.attackDamageAfterDefenses(inst,amount,attackType,isEx),isWeak:false};},
    isAttackProtected:()=>false,
    attackDamageAfterDefenses:(_inst,amount)=>amount
  };
}
assert.equal(calculate.call(damageContext([]),attacker,attack,defender,'player').final,30,
  'no Evolution Pokémon on the Bench should add no damage');
assert.equal(calculate.call(damageContext([{cardId:'stage1'},{cardId:'stage2'}]),attacker,attack,defender,'player').final,70,
  'each Stage 1 or Stage 2 Pokémon on the Bench should add the printed bonus');
assert.equal(calculate.call(damageContext([{cardId:'basic'}]),attacker,attack,defender,'player').final,30,
  'Basic Pokémon on the Bench should not count as Evolutions');

const suicuneAttack={name:'Crystal Waltz',damage:20,cost:['Water','Water'],genericEffect:bothBenchDamage};
assert.equal(calculate.call(damageContext([]),attacker,suicuneAttack,defender,'player').final,0,
  'Crystal Waltz deals no damage when neither player has Benched Pokémon');
assert.equal(calculate.call(damageContext([{cardId:'basic'}],[{cardId:'basic'},{cardId:'stage1'}]),attacker,suicuneAttack,defender,'player').final,60,
  'Crystal Waltz deals 20 damage per Benched Pokémon across both sides');

const damagedAttacker={cardId:'attacker',hp:70,maxHp:100,energies:[]};
assert.ok(html.includes('if(ge.healEachOwnBenchBasic)'),
  'attack resolution must apply the restricted Benched Basic healing effect');
const healStart=html.indexOf('if(ge.healEachOwnBenchBasic)');
const healEnd=html.indexOf(String.fromCharCode(10)+'        if(ge.selfClearSpecialConditions)',healStart);
assert.ok(healStart>=0&&healEnd>healStart,'could not isolate Benched Basic healing resolver');
const healBlock=html.slice(healStart,healEnd);
const applyBenchBasicHeal=new Function('ge','s','CARD_MAP','return function(){'+healBlock+'};');
const hoohCardMap={basic:{stage:'Basic'},stage1:{stage:'Stage1'}};
const activeBefore={cardId:'basic',hp:40,maxHp:100};
const basic1={cardId:'basic',hp:60,maxHp:100};
const basic2={cardId:'basic',hp:90,maxHp:100};
const evolved={cardId:'stage1',hp:50,maxHp:100};
const hoohState={active:activeBefore,bench:[basic1,basic2,evolved]};
const healLogs=[];
applyBenchBasicHeal(benchBasicHeal,hoohState,hoohCardMap).call({log(message){healLogs.push(message);}});
assert.equal(activeBefore.hp,40,'Ho-Oh must not heal its Active Pokémon');
assert.equal(basic1.hp,90,'Ho-Oh must heal a Benched Basic Pokémon by 30');
assert.equal(basic2.hp,100,'Ho-Oh must cap healing at maximum HP');
assert.equal(evolved.hp,50,'Ho-Oh must not heal an evolved Benched Pokémon');

const flailAttack={name:'Flail',damage:0,cost:[],genericEffect:flail};
assert.equal(calculate.call(damageContext([]),damagedAttacker,flailAttack,defender,'player').final,30,
  'damage-counter attacks should deal damage equal to the damage already on the attacker');


const defenses=new Function('CARD_MAP','return ({'+method('attackDamageAfterDefenses')+'}).attackDamageAfterDefenses;')(CARD_MAP);
const protectedPokemon={cardId:'basic',preventAttackDamageOnlyUntilTurn:5};
function defenseContext(turn){
  return {
    p:{active:protectedPokemon,bench:[]},
    o:{active:attacker,bench:[]},
    turn,
    isAttackProtected:()=>false,
    hasPokemonNamed:()=>false,
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    energyEffectType:value=>value
  };
}
assert.equal(defenses.call(defenseContext(5),protectedPokemon,60,'Fire',false),0,
  'attack-damage-only protection should apply during the stored opponent turn');
assert.equal(defenses.call(defenseContext(6),protectedPokemon,60,'Fire',false),60,
  'attack-damage-only protection should expire after the stored opponent turn');

const eiscueAtFullHp={cardId:'eiscue',hp:100,maxHp:100};
assert.equal(defenses.call(defenseContext(5),eiscueAtFullHp,60,'Fire',false),20,
  'Eiscue must prevent 40 attack damage at full HP');
const damagedEiscue={cardId:'eiscue',hp:90,maxHp:100};
assert.equal(defenses.call(defenseContext(5),damagedEiscue,60,'Fire',false),60,
  'Eiscue must not reduce attack damage after it has taken damage');

const attackMethod=method('attack','\n      attack(side, atkIdx');
assert.match(attackMethod,/setOpponentActiveRemainingHpTo10IfHeads/,'the attack resolver must apply the set-HP effect');
assert.match(attackMethod,/knockOutOpponentActiveIfAllHeads/,'the attack resolver must apply the two-heads Knock Out effect');
assert.match(attackMethod,/selfDamageIfOpponentActiveKnockedOutByDamage/,'the attack resolver must apply conditional recoil');
assert.match(attackMethod,/preventOnlyAttackDamageNextTurnIfHeads/,'the attack resolver must record next-turn attack-damage protection');
assert.match(attackMethod,/counterDamageOnAttackNextTurn/,'the attack resolver must record and resolve next-turn retaliation');

assert.ok(html.includes('if(coinEffect.coinFailDamageZero&&coinHeads===0) rolledDamage=0'),
  'multi-coin all-tails failures must zero the attack damage');

console.log('All additional official attack effect regressions passed.');
