'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { buildReport } = require('../scripts/audit-card-complete-pass.js');

function japaneseFixture(overrides = {}) {
  return {
    summary: { catalogPrints: 2, pokemonPrintRecords: 2 },
    cataloguePrintIds: ['TST-001', 'TST-002'],
    pokemonPrintIds: ['TST-001', 'TST-002'],
    completePokemonDetailIds: ['TST-001', 'TST-002'],
    trainerPrintIds: [],
    completeTrainerEffectTextIds: [],
    incompletePokemonDetails: [],
    trainerEffectTextGaps: [],
    missingJapaneseDetails: [],
    ...overrides
  };
}
function effectsFixture(overrides = {}) {
  return {
    candidates: [],
    playabilityCards: [
      { id: 'tst-001', eligible: true, reasons: [], parserCandidates: [] },
      { id: 'tst-002', eligible: true, reasons: [], parserCandidates: [] }
    ],
    playability: { pokemonPrints: 2 },
    ...overrides
  };
}
const testFiles = [
  { path: 'tests/tst-001-regression.js', content: "const printId = 'TST-001'; assert.equal(true, true);" },
  { path: 'tests/tst-002-regression.js', content: "const printId = 'TST-002'; assert.equal(true, true);" }
];
const reviewedEntry = {
  printId: 'TST-001',
  reviewed: true,
  reviewedAt: '2026-12-04',
  exactPrintVerified: true,
  gameplayImplemented: true,
  battleRegressionCovered: true,
  coveredEffects: ['attack:Test Attack'],
  testFiles: ['tests/tst-001-regression.js']
};

let report = buildReport(japaneseFixture(), effectsFixture(), testFiles, { entries: [] });
assert.equal(report.summary.strictCompletePasses, 0,
  'field completeness, eligibility, and test ID references alone must not produce a strict pass');
assert.equal(report.cards[0].exactPrintData.status, 'fields-complete-but-exact-print-not-reviewed');
assert.equal(report.cards[0].battleRegression.status, 'no-explicit-test-file-reference');

report = buildReport(japaneseFixture(), effectsFixture(), testFiles, { entries: [reviewedEntry] });
assert.equal(report.summary.strictCompletePasses, 1);
assert.deepEqual(report.completePassIds, ['TST-001']);
assert.equal(report.cards[0].exactPrintData.status, 'pass');
assert.equal(report.cards[0].gameplay.status, 'pass');
assert.equal(report.cards[0].battleRegression.status, 'pass');

report = buildReport(
  japaneseFixture({
    incompletePokemonDetails: [{ id: 'TST-001', missingFields: ['HP'] }],
    completePokemonDetailIds: ['TST-002']
  }),
  effectsFixture(), testFiles, { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'a reviewed manifest cannot override missing printed fields');

report = buildReport(
  japaneseFixture(),
  effectsFixture({
    playabilityCards: [
      { id: 'tst-001', eligible: true, reasons: [], parserCandidates: [{ id: 'tst-001', kind: 'attack' }] },
      { id: 'tst-002', eligible: true, reasons: [], parserCandidates: [] }
    ],
    candidates: [{ id: 'tst-001', kind: 'attack' }]
  }),
  testFiles, { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'a parser candidate cannot be overridden by a reviewed gameplay flag');

report = buildReport(
  japaneseFixture(), effectsFixture(),
  [{ path: 'tests/tst-001-regression.js', content: 'assert.equal(true, true);' }],
  { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'the cited regression file must exist and reference the exact print ID');


const reprintTestFiles = [
  ...testFiles,
  {
    path: 'tests/tst-002-reprint-fingerprint.js',
    content: "const prints = ['TST-001', 'TST-002']; getJapanesePrintGameplayFingerprint(first); getJapanesePrintGameplayFingerprint(alternate); inheritPlayablePokemonReprint(card, peer);"
  },
  {
    path: 'tests/tst-002-runtime.js',
    content: "const printId = 'TST-002'; battle.attack('player', 0);"
  }
];
const inheritedEntry = {
  ...reviewedEntry,
  printId: 'TST-002',
  gameplayInheritedFromPrint: 'TST-001',
  testFiles: [
    'tests/tst-002-reprint-fingerprint.js',
    'tests/tst-002-runtime.js'
  ]
};
report = buildReport(
  japaneseFixture(),
  effectsFixture({
    playabilityCards: [
      { id: 'tst-001', eligible: true, reasons: [], parserCandidates: [] }
    ],
    playability: { pokemonPrints: 1 }
  }),
  reprintTestFiles,
  { entries: [reviewedEntry, inheritedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 2,
  'an exact-print reprint can pass when an audited direct peer, fingerprint verification, and its own runtime test all agree');
assert.deepEqual(report.completePassIds, ['TST-001', 'TST-002']);
const inheritedCard = report.cards.find(card => card.id === 'TST-002');
assert.equal(inheritedCard.gameplay.status, 'pass');
assert.equal(inheritedCard.gameplay.eligibleUpperBound, false,
  'the inherited print must remain distinct from the upstream gameplay-audit record');
assert.equal(inheritedCard.gameplay.implementationSource, 'verified-reprint-inheritance');
assert.equal(inheritedCard.gameplay.inheritedFromPrint, 'TST-001');
assert.equal(report.summary.gameplayVerifiedByReprintInheritance, 1);

const missingRuntimeTest = buildReport(
  japaneseFixture(),
  effectsFixture({
    playabilityCards: [
      { id: 'tst-001', eligible: true, reasons: [], parserCandidates: [] }
    ],
    playability: { pokemonPrints: 1 }
  }),
  reprintTestFiles,
  { entries: [reviewedEntry, { ...inheritedEntry, testFiles: ['tests/tst-002-reprint-fingerprint.js'] }] }
);
assert.equal(missingRuntimeTest.summary.strictCompletePasses, 1,
  'a matching fingerprint alone must not prove that the inherited print executes in battle');
assert.equal(missingRuntimeTest.cards.find(card => card.id === 'TST-002').gameplay.status,
  'reprint-inheritance-not-confirmed');

const chainedPeer = buildReport(
  japaneseFixture(),
  effectsFixture({
    playabilityCards: [
      { id: 'tst-001', eligible: true, reasons: [], parserCandidates: [] }
    ],
    playability: { pokemonPrints: 1 }
  }),
  reprintTestFiles,
  { entries: [
    { ...reviewedEntry, gameplayInheritedFromPrint: 'TST-002' },
    inheritedEntry
  ] }
);
assert.equal(chainedPeer.summary.strictCompletePasses, 0,
  'reprint gameplay inheritance must point to a directly audited peer, never another inherited print');


const trainerTestContent = fs.readFileSync(
  path.join(__dirname, 'a4-kotone-trainer-regression.js'), 'utf8'
);
const trainerJapanese = {
  summary: { catalogPrints: 1, pokemonPrintRecords: 0 },
  cataloguePrintIds: ['A4-157'],
  pokemonPrintIds: [],
  completePokemonDetailIds: [],
  trainerPrintIds: ['A4-157'],
  completeTrainerEffectTextIds: ['A4-157'],
  incompletePokemonDetails: [],
  trainerEffectTextGaps: [],
  missingJapaneseDetails: []
};
const trainerEffects = {
  candidates: [],
  playabilityCards: [],
  playability: { pokemonPrints: 0 }
};
const trainerTestFiles = [{
  path: 'tests/a4-kotone-trainer-regression.js',
  content: trainerTestContent
}];
const trainerEntry = {
  printId: 'A4-157',
  reviewed: true,
  reviewedAt: '2026-12-14',
  exactPrintVerified: true,
  gameplayImplemented: true,
  battleRegressionCovered: true,
  coveredEffects: ['supporter: switch a damaged Active Pokémon with 1 Benched Pokémon'],
  testFiles: ['tests/a4-kotone-trainer-regression.js'],
  trainerRuntimeEvidence: {
    effectId: 't_kotone',
    patchFile: 'functions/ilima-kai-iono-trainers.mjs',
    patchFunction: 'patchIlimaKaiIonoTrainers'
  }
};
const trainerReport = buildReport(
  trainerJapanese, trainerEffects, trainerTestFiles, { entries: [trainerEntry] }
);
assert.equal(trainerReport.summary.strictCompletePasses, 1,
  'a Trainer may pass only when its exact text, registered runtime effect, and effect regression all agree');
assert.equal(trainerReport.cards[0].kind, 'trainer');
assert.equal(trainerReport.cards[0].gameplay.implementationSource, 'reviewed-trainer-runtime');
assert.equal(trainerReport.cards[0].gameplay.status, 'pass');
assert.equal(trainerReport.cards[0].exactPrintData.status, 'pass');
assert.equal(trainerReport.cards[0].battleRegression.status, 'pass');

const trainerWithoutRuntimeEvidence = buildReport(
  trainerJapanese, trainerEffects, trainerTestFiles,
  { entries: [{ ...trainerEntry, trainerRuntimeEvidence: undefined }] }
);
assert.equal(trainerWithoutRuntimeEvidence.summary.strictCompletePasses, 0,
  'a Trainer test-file reference alone must not prove production gameplay');

const trainerWithMissingText = buildReport(
  {
    ...trainerJapanese,
    completeTrainerEffectTextIds: [],
    trainerEffectTextGaps: [{ id: 'A4-157' }]
  },
  trainerEffects, trainerTestFiles, { entries: [trainerEntry] }
);
assert.equal(trainerWithMissingText.summary.strictCompletePasses, 0,
  'runtime evidence must not override missing exact Japanese Trainer effect text');

console.log('All strict card complete-pass audit regression checks passed.');
