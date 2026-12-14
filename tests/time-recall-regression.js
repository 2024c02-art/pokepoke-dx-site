'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { HTML_RUNTIME_PATCHES } = await import('../scripts/pages-runtime-patches.mjs');
  const { patchTimeRecallAttacks, MARKER } = await import('../functions/time-recall.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  let prepared = source;
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    if (name === 'Time Recall previous-evolution attacks') break;
    prepared = applyPatch(prepared);
  }
  const timeRecallHtml = patchTimeRecallAttacks(prepared);
  const timeRecallIndex = HTML_RUNTIME_PATCHES.findIndex(([name]) => name === 'Time Recall previous-evolution attacks');
  assert.ok(timeRecallIndex >= 0, 'Time Recall patch must be registered');
  let html = timeRecallHtml;
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES.slice(timeRecallIndex + 1)) html = applyPatch(html);

  assert.notEqual(html, source, 'Time Recall runtime patch must apply');
  assert.ok(html.includes(MARKER), 'patched HTML must carry its idempotence marker');
  assert.equal(patchTimeRecallAttacks(html), html, 'Time Recall patch must be idempotent');

  const parserStart = html.indexOf('\n      parseGenericAbility(');
  const parserEnd = html.indexOf('\n      },', parserStart);
  assert.ok(parserStart >= 0 && parserEnd > parserStart, 'generic Ability parser must exist');
  const parserSource = html.slice(parserStart + 7, parserEnd + 8);
  const parseGenericAbility = new Function('return ({' + parserSource + '}).parseGenericAbility;')();
  const parsed = parseGenericAbility.call({ energyMap: {} },
    'Each of your evolved Pokémon can use any attack from its previous Evolutions. (You still need the necessary Energy to use each attack.)');
  assert.deepEqual(parsed, { passive: true, timeRecall: true },
    'Celebi Time Recall wording must parse as a persistent passive effect');

  const helperStart = html.indexOf('      getAvailableAttacks(inst,side) {');
  const helperEnd = html.indexOf('\n      inspectFieldPokemon(', helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'previous-evolution attack helper must exist');
  const helperSource = html.slice(helperStart, helperEnd);
  const CARD_MAP = {
    celebi: { category: 'Pokemon', ability: { genericEffect: { timeRecall: true } }, attacks: [] },
    evolved: { category: 'Pokemon', attacks: [{ name: 'Now', cost: ['Fire'], costComplete: true }] },
    basic: { category: 'Pokemon', attacks: [{ name: 'Basic Move', cost: ['Colorless'], costComplete: true }] },
    stage1: { category: 'Pokemon', attacks: [{ name: 'Stage 1 Move', cost: ['Water'], costComplete: true }] },
    unsupported: { category: 'Pokemon', attacks: [{ name: 'Unknown', cost: ['Fire'], costComplete: true, unsupportedEffect: true }] },
    incomplete: { category: 'Pokemon', attacks: [{ name: 'Unknown Cost', cost: [], costComplete: false }] },
    collectionOnly: { category: 'Pokemon', collectionOnly: true, attacks: [{ name: 'Not Ready', cost: [], costComplete: true }] },
    memoryLight: { category: 'Trainer', subType: 'Tool', playableEffectCardId: 't_a4a_memory_light' }
  };
  const getAvailableAttacks = new Function('CARD_MAP',
    'return ({' + helperSource + '}).getAvailableAttacks;')(CARD_MAP);
  const mockBattle = {
    p: { active: { cardId: 'evolved' }, bench: [{ cardId: 'celebi' }] },
    o: { active: null, bench: [] },
    getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || {}; }
  };
  const evolvedInstance = {
    cardId: 'evolved',
    under: ['basic', 'stage1', 'unsupported', 'incomplete', 'collectionOnly']
  };
  const available = getAvailableAttacks.call(mockBattle, evolvedInstance, 'player');
  assert.deepEqual(available.map(entry => [entry.attack.name, entry.sourceCardId, entry.isPrevious]), [
    ['Now', null, false],
    ['Basic Move', 'basic', true],
    ['Stage 1 Move', 'stage1', true]
  ], 'Time Recall should offer current and supported previous-evolution attacks, but not unimplemented previous attacks');

  const withoutOwnCelebi = getAvailableAttacks.call({
    p: { active: { cardId: 'evolved' }, bench: [] },
    o: { active: { cardId: 'celebi' }, bench: [] },
    getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || {}; }
  }, evolvedInstance, 'player');
  assert.deepEqual(withoutOwnCelebi.map(entry => entry.attack.name), ['Now'],
    'the opponent’s Time Recall must not enable the player’s previous-evolution attacks');

  const ownCelebiActive = getAvailableAttacks.call({
    p: { active: { cardId: 'celebi' }, bench: [] },
    o: { active: null, bench: [] },
    getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || {}; }
  }, evolvedInstance, 'player');
  assert.equal(ownCelebiActive.length, 3,
    'Time Recall works while Celebi is in the Active Spot as well as on the Bench');

  const memoryLightHolder = { ...evolvedInstance, tool: 'memoryLight' };
  const withoutCelebiButHoldingMemoryLight = getAvailableAttacks.call({
    p: { active: memoryLightHolder, bench: [] },
    o: { active: null, bench: [] },
    getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || {}; }
  }, memoryLightHolder, 'player');
  assert.equal(withoutCelebiButHoldingMemoryLight.length, 3,
    'Memory Light must grant previous-evolution attacks to its attached evolved Pokémon without requiring Celebi');

  const untooledPokemon = { ...evolvedInstance, tool: null };
  const withoutLightOrCelebi = getAvailableAttacks.call({
    p: { active: untooledPokemon, bench: [] },
    o: { active: null, bench: [] },
    getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || {}; }
  }, untooledPokemon, 'player');
  assert.equal(withoutLightOrCelebi.length, 1,
    'Memory Light must not grant previous-evolution attacks to other Pokémon');

  assert.match(html,/CARD_MAP\\[s\\.active\\?\\.tool\\]\\?\\.playableEffectCardId==='t_a4a_memory_light'/,
    'attack execution must re-check that Memory Light is still attached to the Active Pokémon');

  assert.match(html, /timeRecallSourceCardId/,
    'selected previous attacks must retain their source print through target-choice resolution');
  assert.match(html, /s\.active\.under\.some\(id=>String\(id\)===selectedTimeRecallSourceId\)/,
    'attack execution must reject source cards that are not actually under the evolved Pokémon');
  assert.match(html, /timeRecallActive/,
    'attack execution must re-check that Time Recall is still in play');
  assert.match(html, /this\.getAvailableAttacks\(o\.active,'opp'\)/,
    'CPU attack selection must include legal previous-evolution attacks');
  assert.match(html, /getCardDisplayAttackName\(selectedAttackCard,atk,atkIdx\)/,
    'the battle log must display the selected previous-evolution attack name');

  console.log('Time Recall parser, previous-evolution attack selection, legality checks, and CPU regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
