'use strict';
const assert = require('node:assert/strict');
const { buildReport } = require('../scripts/audit-card-complete-pass.js');

function japaneseFixture(overrides = {}) {
  return {
    summary: { catalogPrints: 2, pokemonPrintRecords: 2 },
    cataloguePrintIds: ['A1-001', 'A1-002'],
    pokemonPrintIds: ['A1-001', 'A1-002'],
    completePokemonDetailIds: ['A1-001', 'A1-002'],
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
      { id: 'a1-001', eligible: true, reasons: [], parserCandidates: [] },
      { id: 'a1-002', eligible: true, reasons: [], parserCandidates: [] }
    ],
    playability: { pokemonPrints: 2 },
    ...overrides
  };
}
const testFiles = [
  { path: 'tests/a1-001-regression.js', content: "const printId = 'A1-001'; assert.equal(true, true);" },
  { path: 'tests/a1-002-regression.js', content: "const printId = 'A1-002'; assert.equal(true, true);" }
];
const reviewedEntry = {
  printId: 'A1-001',
  reviewed: true,
  reviewedAt: '2026-12-04',
  exactPrintVerified: true,
  gameplayImplemented: true,
  battleRegressionCovered: true,
  coveredEffects: ['attack:Test Attack'],
  testFiles: ['tests/a1-001-regression.js']
};

let report = buildReport(japaneseFixture(), effectsFixture(), testFiles, { entries: [] });
assert.equal(report.summary.strictCompletePasses, 0,
  'field completeness, eligibility, and test ID references alone must not produce a strict pass');
assert.equal(report.cards[0].exactPrintData.status, 'fields-complete-but-exact-print-not-reviewed');
assert.equal(report.cards[0].battleRegression.status, 'test-file-reference-only-not-proof');

report = buildReport(japaneseFixture(), effectsFixture(), testFiles, { entries: [reviewedEntry] });
assert.equal(report.summary.strictCompletePasses, 1);
assert.deepEqual(report.completePassIds, ['A1-001']);
assert.equal(report.cards[0].exactPrintData.status, 'pass');
assert.equal(report.cards[0].gameplay.status, 'pass');
assert.equal(report.cards[0].battleRegression.status, 'pass');

report = buildReport(
  japaneseFixture({
    incompletePokemonDetails: [{ id: 'A1-001', missingFields: ['HP'] }],
    completePokemonDetailIds: ['A1-002']
  }),
  effectsFixture(), testFiles, { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'a reviewed manifest cannot override missing printed fields');

report = buildReport(
  japaneseFixture(),
  effectsFixture({
    playabilityCards: [
      { id: 'a1-001', eligible: true, reasons: [], parserCandidates: [{ id: 'a1-001', kind: 'attack' }] },
      { id: 'a1-002', eligible: true, reasons: [], parserCandidates: [] }
    ],
    candidates: [{ id: 'a1-001', kind: 'attack' }]
  }),
  testFiles, { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'a parser candidate cannot be overridden by a reviewed gameplay flag');

report = buildReport(
  japaneseFixture(), effectsFixture(),
  [{ path: 'tests/a1-001-regression.js', content: 'assert.equal(true, true);' }],
  { entries: [reviewedEntry] }
);
assert.equal(report.summary.strictCompletePasses, 0,
  'the cited regression file must exist and reference the exact print ID');

console.log('All strict card complete-pass audit regression checks passed.');
