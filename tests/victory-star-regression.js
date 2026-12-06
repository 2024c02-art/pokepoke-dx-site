'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchAttackEffectInitializationOrder}=await import('../functions/attack-effect-initialization-order.mjs');
  const {patchOctilleryAttackFailure}=await import('../functions/octillery-attack-failure.mjs');
  const {patchBattleAttackAvailability}=await import('../functions/battle-attack-availability.mjs');
  const {patchBattleAttackState}=await import('../functions/battle-attack-state.mjs');
  const {patchTimeRecallAttacks}=await import('../functions/time-recall.mjs');
  const {patchVictoryStarReroll,MARKER}=await import('../functions/victory-star.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const prepared=patchOctilleryAttackFailure(patchBattleAttackState(patchBattleAttackAvailability(patchAttackEffectInitializationOrder(source))));
  const html=patchVictoryStarReroll(patchTimeRecallAttacks(prepared));

  assert.notEqual(html,source,'Victory Star patch must apply');
  assert.ok(html.includes(MARKER),'patched HTML must contain an idempotence marker');
  assert.equal(patchVictoryStarReroll(html),html,'Victory Star patch must be idempotent');

  const parserStart=html.indexOf('\n      parseGenericAbility(');
  const parserEnd=html.indexOf('\n      },',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'Ability parser exists');
  const parserSource=html.slice(parserStart+7,parserEnd+8);
  const parseGenericAbility=new Function('return ({'+parserSource+'}).parseGenericAbility;')();
  const effectText="Once during your turn, after you flip any coins for an attack of 1 of your [R] Pokémon, you may ignore all results of those coin flips and begin flipping those coins again. You can't use more than 1 Victory Star Ability each turn.";
  assert.deepEqual(parseGenericAbility.call({energyMap:{}},effectText),{passive:true,victoryStarReroll:true},
    'Victini Victory Star exact Ability text must parse');

  const helperStart=html.indexOf('      hasAvailableVictoryStar(side) {');
  const helperEnd=html.indexOf('\n      inspectFieldPokemon(',helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,'Victory Star helpers must exist');
  const helpers=html.slice(helperStart,helperEnd);
  const CARD_MAP={
    victini:{category:'Pokemon',ability:{genericEffect:{victoryStarReroll:true}}},
    other:{category:'Pokemon',ability:{genericEffect:{}}},
    basic:{category:'Pokemon',ability:null}
  };
  const methods=new Function('CARD_MAP','return ({'+helpers+'});')(CARD_MAP);
  const v1={cardId:'victini',abilityUsed:false};
  const v2={cardId:'victini',abilityUsed:false};
  const battle={p:{active:v1,bench:[v2]},o:{active:{cardId:'other'},bench:[]}};
  assert.equal(methods.hasAvailableVictoryStar.call(battle,'player'),true,
    'a friendly Active or Benched Victini enables Victory Star');
  assert.equal(methods.hasAvailableVictoryStar.call(battle,'opp'),false,
    'the opponent’s Victory Star cannot be used by the current side');
  assert.equal(methods.consumeVictoryStar.call(battle,'player'),true);
  assert.equal(v1.abilityUsed,true);
  assert.equal(v2.abilityUsed,true,
    'using one Victory Star must consume all friendly copies for the turn');
  assert.equal(methods.hasAvailableVictoryStar.call(battle,'player'),false);
  assert.equal(methods.consumeVictoryStar.call(battle,'player'),false,
    'additional Victory Star copies must not allow a second use in the same turn');

  const cpu=methods.shouldCpuUseVictoryStar;
  assert.equal(cpu.call(methods,{coinFailDamageZero:true},0,2),true,
    'CPU should reroll an all-tails result that makes the attack do nothing');
  assert.equal(cpu.call(methods,{coinAllHeadsBonus:50},1,2),true,
    'CPU should reroll when an all-heads bonus was missed');
  assert.equal(cpu.call(methods,{selfDamageOnTails:20},1,2),true,
    'CPU should reroll to avoid a tails-triggered self-damage');
  assert.equal(cpu.call(methods,{coinBonusDamage:20},2,2),false,
    'CPU should keep an all-heads result');
  assert.equal(cpu.call(methods,{coinBonusDamage:20},1,2),false,
    'CPU should not spend the Ability on a neutral partial coin result');

  assert.match(html,/const attackFailureUntil=Number\(s\.active\.attackFailureOnTailsUntilTurn\|\|0\);[\s\S]*if\(!choice\?\.attackFailureResolved&&attackFailureUntil>=this\.turn\)/,
    'Victory Star retry guard must match the production Octillery attack-failure patch');
  assert.match(html,/attackFailureResolved:true/,
    'a resumed attack must not repeat a pre-existing attack-failure coin flip');
  assert.match(html,/discardHandCardCostResolved:true/,
    'a resumed attack must not discard a second card from hand');
  assert.match(html,/victoryStarCoinResult/,
    'resuming after the choice must reuse the final coin result');
  assert.match(html,/coin<coinRolls;coin\+\+\)if\(Math\.random\(\)<0\.5\)rerolledHeads\+\+/,
    'the player and CPU reflip exactly the original number of coins');
  assert.match(html,/attC\.type==='Fire'/,
    'Victory Star only applies to an attack by a Fire Pokémon');
  assert.match(html,/abilityUsed: !!inst\.abilityUsed/,
    'the once-per-turn ability-use marker is carried in online board snapshots');
  assert.match(html,/s\.bench\.forEach\(b => \{ b\.abilityUsed = false; \}\)/,
    'all used Victory Star copies refresh at the beginning of their owner’s next turn');

  const patchRegistry=fs.readFileSync('scripts/pages-runtime-patches.mjs','utf8');
  assert.ok(patchRegistry.includes("import { patchVictoryStarReroll } from '../functions/victory-star.mjs';"));
  assert.ok(patchRegistry.includes("['Victory Star coin reroll', patchVictoryStarReroll]"));
  const octilleryOrder=patchRegistry.indexOf("['Octillery persistent Active attack-failure effect'");
  const timeRecallOrder=patchRegistry.indexOf("['Time Recall previous-evolution attacks'");
  const victoryStarOrder=patchRegistry.indexOf("['Victory Star coin reroll'");
  assert.ok(octilleryOrder>=0&&octilleryOrder<timeRecallOrder&&timeRecallOrder<victoryStarOrder,
    'Cloudflare must apply the Victory Star patch after Octillery and Time Recall');
  const audit=fs.readFileSync('scripts/audit-card-effect-support.js','utf8');
  assert.ok(audit.includes("import('./pages-runtime-patches.mjs')"),
    'the effect audit must import the same ordered runtime registry as Cloudflare');
  assert.match(audit,/HTML_RUNTIME_PATCHES/,
    'the effect audit must apply the shared runtime patches before parsing');
  console.log('Victory Star parser, once-per-turn use, coin reroll replay, cost protection, and runtime wiring regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
