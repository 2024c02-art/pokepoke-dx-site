// Regression coverage for Rare Candy cross-set metadata loading.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchRareCandyCrossSetPreload } = await import('../functions/rare-candy-cross-set-preload.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchRareCandyCrossSetPreload(source);

  assert.notEqual(patched, source, 'the cross-set Rare Candy patch must apply');
  assert.equal(patchRareCandyCrossSetPreload(patched), patched, 'the patch must be idempotent');
  assert.match(patched, /getRareCandyPreloadSetCodes\(s, CARD_MAP, CARD_DATA_SUPPLEMENT\)/,
    'Rare Candy must use the complete-hand preload helper');
  assert.doesNotMatch(patched, /const stage2InHand = s\.hand\.map\(cardId => CARD_MAP\[cardId\]\)/,
    'the preload must not depend on Stage 2 being identified before loading');

  const helperStart = patched.indexOf('function getRareCandyStage');
  const helperEnd = patched.indexOf('function normalizeEnergyTypes', helperStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart, 'the preload helper must be present');
  const helpers = new Function(
    patched.slice(helperStart, helperEnd) + '; return { getRareCandyStage, getRareCandyPreloadSetCodes };'
  )();
  const getSetCodes = helpers.getRareCandyPreloadSetCodes;

  const cardMap = {
    dratini: {
      id: 'catalog_B2b_051', name: 'ミニリュウ', category: 'Pokemon',
      stage: 'Basic', setCode: 'B2b', catalogKey: 'B2b-051'
    },
    dragonite: {
      id: 'catalog_A1_185', name: 'カイリュー', category: 'Catalog',
      stage: null, sourceSet: 'A1', catalogKey: 'A1-185'
    },
    rareCandy: {
      id: 'catalog_A3b_123', name: 'ふしぎなアメ', category: 'Trainer',
      subType: 'Item', setCode: 'A3b', catalogKey: 'A3b-123'
    },
    trainer: {
      id: 'catalog_B4_010', name: '博士の研究', category: 'Trainer',
      subType: 'Supporter', setCode: 'B4', catalogKey: 'B4-010'
    }
  };
  const board = {
    active: null,
    bench: [{ cardId: 'dratini' }],
    hand: ['rareCandy', 'dragonite', 'trainer']
  };
  const supplement = {
    sourceCodes: ['a1', 'a3b', 'b2b', 'b4'],
    gameplayLoaded: new Set()
  };

  assert.deepEqual(getSetCodes(board, cardMap, supplement), ['a1'],
    'only the unclassified Stage 2 hand card source set must be loaded; the on-field Basic is already identified from Japanese detail');
  supplement.gameplayLoaded.add('b2b');
  assert.deepEqual(getSetCodes(board, cardMap, supplement), ['a1'],
    'an unrelated on-field Basic Pokémon set must not affect Rare Candy preload selection');
  assert.deepEqual(getSetCodes({ active: null, bench: [], hand: ['rareCandy', 'trainer'] }, cardMap, supplement), [],
    'Trainer sets alone must not trigger unrelated gameplay downloads');

  console.log('Rare Candy cross-set preload regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
