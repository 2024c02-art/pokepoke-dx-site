'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const {patchCopyOpponentActiveAttack}=await import('../functions/copy-opponent-active-attack.mjs');
  const {patchBasicPokemonAbilitySuppression,MARKER}=await import('../functions/basic-pokemon-ability-suppression.mjs');
  const source=fs.readFileSync('index.source.html','utf8');
  const html=patchBasicPokemonAbilitySuppression(
    patchCopyOpponentActiveAttack(patchCardVerificationPlayability(source))
  );

  assert.notEqual(html,source,'Basic Ability suppression patch must apply');
  assert.ok(html.includes(MARKER),'patch marker must be present');
  assert.equal(patchBasicPokemonAbilitySuppression(html),html,'patch must be idempotent');

  const parserStart=html.indexOf('\n      parseGenericAbility(');
  const parserEnd=html.indexOf('\n      },',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic Ability parser exists');
  const parserSource=html.slice(parserStart+7,parserEnd+8);
  const parseGenericAbility=new Function('return ({'+parserSource+'}).parseGenericAbility;')();
  const parsed=parseGenericAbility.call({energyMap:{},energyEffectType:()=>null},
    "Basic Pokémon in play (both yours and your opponent's) have no Abilities.");
  assert.deepEqual(parsed,{passive:true,suppressBasicPokemonAbilities:true},
    'Power of Alchemy exact text must parse as a passive global suppression');

  const helperStart=html.indexOf('      getPokemonAbility(inst) {');
  const helperEnd=html.indexOf('\n      getPokemonAbilityEffect(inst) {',helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,'central Ability lookup helper exists');
  const helperSource=html.slice(helperStart,helperEnd);
  const CARD_MAP={
    basic:{category:'Pokemon',stage:'Basic',ability:{name:'Basic Ability',genericEffect:{drawCards:1}}},
    stage1:{category:'Pokemon',stage:'Stage1',ability:{name:'Evolution Ability',genericEffect:{drawCards:2}}},
    muk:{category:'Pokemon',stage:'Stage1',ability:{name:'Power of Alchemy',genericEffect:{passive:true,suppressBasicPokemonAbilities:true}}},
    noAbility:{category:'Pokemon',stage:'Basic',ability:null}
  };
  const getAbility=new Function('CARD_MAP','return ({'+helperSource+'}).getPokemonAbility;')(CARD_MAP);
  const basic={cardId:'basic'},stage1={cardId:'stage1'},muk={cardId:'muk'};
  const ctx={p:{active:basic,bench:[]},o:{active:null,bench:[]}};
  assert.equal(getAbility.call(ctx,basic),CARD_MAP.basic.ability,
    'a Basic Pokémon Ability works when no suppressor is in play');
  assert.equal(getAbility.call(ctx,stage1),CARD_MAP.stage1.ability,
    'evolved Pokémon Abilities are unaffected without a suppressor');

  // An Alolan Muk on either side suppresses Basic Pokémon on both sides.
  const opponentBasic={cardId:'basic'};
  ctx.p.bench=[muk];
  ctx.o.active=opponentBasic;
  assert.equal(getAbility.call(ctx,basic),null,
    'a Muk on your Bench suppresses your own Active Basic Pokémon Ability');
  assert.equal(getAbility.call(ctx,opponentBasic),null,
    'a Muk on your Bench suppresses the opponent Active Basic Pokémon Ability too');
  assert.equal(getAbility.call(ctx,stage1),CARD_MAP.stage1.ability,
    'non-Basic Pokémon keep their Abilities');
  assert.equal(getAbility.call(ctx,muk),CARD_MAP.muk.ability,
    'Alolan Muk is Stage 1 and its suppression Ability remains active');

  // Removing the last suppressor immediately restores Basic Pokémon Abilities.
  ctx.p.bench=[];
  assert.equal(getAbility.call(ctx,basic),CARD_MAP.basic.ability,
    'Basic Abilities restore as soon as no suppressor remains in play');
  assert.equal(getAbility.call(ctx,opponentBasic),CARD_MAP.basic.ability,
    'both boards restore Basic Abilities after Muk leaves play');

  const battleStart=html.indexOf('    const battle = {');
  const battleEnd=html.indexOf('    /* ==================== 13. メインアプリコントローラ',battleStart);
  const battle=html.slice(battleStart,battleEnd);
  assert.match(battle,/const ownEffect=this\.getPokemonAbilityEffect\(inst\)/,
    'Special Condition checks must honor suppressed Basic Abilities');
  assert.match(battle,/sourceEffect=this\.getPokemonAbilityEffect\(source\)/,
    'Checkup passive abilities must honor suppression');
  assert.match(battle,/ability=this\.getPokemonAbility\(inst\)/,
    'manual and generic Ability resolvers must honor suppression');
  assert.match(battle,/this\.getPokemonAbilityEffect\(attInst\)/,
    'Active attacker passive Abilities must honor suppression');
  assert.match(battle,/const hasAb = this\.getPokemonAbility\(inst\)/,
    'the field UI must not offer suppressed Basic Abilities');
  assert.doesNotMatch(battle,/CARD_MAP\[[^\]]+\]\?\.ability\?\.genericEffect/,
    'battle engine must not bypass the centralized suppressed-Ability lookup');

  console.log('Alolan Muk Power of Alchemy parser, both-board suppression, Stage 1 exception, restore-on-leave, and runtime gate regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
