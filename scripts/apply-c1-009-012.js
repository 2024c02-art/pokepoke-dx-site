'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-009-012-regression.js');

function findJsonObject(source, marker) {
  const markerStart = source.indexOf(marker);
  assert.ok(markerStart >= 0, marker + ' exists');
  const objectStart = source.indexOf('{', markerStart);
  assert.ok(objectStart >= 0, marker + ' JSON starts');
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, marker + ' JSON closes');
  return { objectStart, objectEnd };
}

function replaceOnce(source, before, after, label) {
  assert.ok(source.includes(before), label + ' baseline text exists');
  assert.equal(source.indexOf(before), source.lastIndexOf(before), label + ' baseline text is unique');
  return source.replace(before, after);
}

let html = fs.readFileSync(htmlPath, 'utf8');
const detailRange = findJsonObject(html, 'const JAPANESE_CARD_DETAILS = ');
const details = JSON.parse(html.slice(detailRange.objectStart, detailRange.objectEnd + 1));
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const setUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';

const cards = [
  {
    id: 'C1-009', set: 'C1', number: 9, nameJa: 'シキジカ',
    hp: 60, typeJa: '草', stageJa: 'たね', nationalDexNumber: 585,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'はねまわる', damage: '40', effect: '', cost: { '草': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-009',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-010', set: 'C1', number: 10, nameJa: 'メブキジカ',
    hp: 120, typeJa: '草', stageJa: '1進化', nationalDexNumber: 586,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'らくようタックル', damage: '100',
      effect: 'このポケモンから草エネルギーを1個トラッシュ。',
      cost: { '草': 1, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-010',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-011', set: 'C1', number: 11, nameJa: 'タマゲタケ',
    hp: 60, typeJa: '草', stageJa: 'たね', nationalDexNumber: 590,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '草': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-011',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-012', set: 'C1', number: 12, nameJa: 'モロバレル',
    hp: 100, typeJa: '草', stageJa: '1進化', nationalDexNumber: 591,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'おどろかす', damage: '50',
      effect: '相手の手札からランダムに1枚、オモテを見て、山札にもどす。',
      cost: { '草': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-012',
    source: sourceLabel, secondarySourceUrl: setUrl
  }
];

for (const card of cards) {
  assert.equal(details[card.id], undefined, card.id + ' is currently missing');
  details[card.id] = card;
}
html = html.slice(0, detailRange.objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(detailRange.objectEnd + 1);
fs.writeFileSync(htmlPath, html);

const testsDir = path.join(root, 'tests');
const priorBatchTests = fs.readdirSync(testsDir)
  .filter(name =>
    /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name) ||
    /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(name)
  )
  .sort();
assert.ok(priorBatchTests.length >= 17, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3680, 3684],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3676, 3680],
  ['missingJapaneseDetails', 206, 202]
];
for (const filename of regressionTargets) {
  const fullPath = path.join(testsDir, filename);
  let testContent = fs.readFileSync(fullPath, 'utf8');
  for (const [field, before, after] of assertionSpecs) {
    const summaryAssertion = 'assert.equal(summary.' + field + ', ' + before + ');';
    const reportAssertion = 'assert.equal(report.summary.' + field + ', ' + before + ');';
    const oldAssertion = testContent.includes(summaryAssertion) ? summaryAssertion : reportAssertion;
    assert.ok(testContent.includes(oldAssertion), filename + ' ' + field + ' baseline assertion exists');
    testContent = replaceOnce(
      testContent,
      oldAssertion,
      oldAssertion.replace(', ' + before + ');', ', ' + after + ');'),
      filename + ' ' + field
    );
  }
  fs.writeFileSync(fullPath, testContent);
}
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-009', nameJa: 'シキジカ', hp: 60, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 585, weaknessText: '炎', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'はねまわる', damage: '40', effect: '', cost: { '草': 1, '無': 1 } }]\n  },\n  {\n    id: 'C1-010', nameJa: 'メブキジカ', hp: 120, typeJa: '草', stageJa: '1進化',\n    nationalDexNumber: 586, weaknessText: '炎', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'らくようタックル', damage: '100',\n      effect: 'このポケモンから草エネルギーを1個トラッシュ。',\n      cost: { '草': 1, '無': 2 }\n    }]\n  },\n  {\n    id: 'C1-011', nameJa: 'タマゲタケ', hp: 60, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 590, weaknessText: '炎', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '草': 1 } }]\n  },\n  {\n    id: 'C1-012', nameJa: 'モロバレル', hp: 100, typeJa: '草', stageJa: '1進化',\n    nationalDexNumber: 591, weaknessText: '炎', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'おどろかす', damage: '50',\n      effect: '相手の手札からランダムに1枚、オモテを見て、山札にもどす。',\n      cost: { '草': 1, '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3684);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3680);\nassert.equal(report.summary.missingJapaneseDetails, 202);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-009 through C1-012 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,680 records**',
  '- Embedded Japanese details: **3,684 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,676**',
  '- Catalog prints matched to details: **3,680**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **206 prints** (**94.69%** coverage)',
  '- Missing embedded Japanese detail: **202 prints** (**94.80%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 206 missing print IDs are produced by the CI artifact ',
  'The exact 202 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 009–012 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-009 シキジカ, C1-010 メブキジカ, C1-011 タマゲタケ, and C1-012 モロバレル.',
  '- Checked names, HP, Grass type, evolution stages, National Pokédex numbers, Fire Weakness (+20), Retreat Costs, attack names, printed damage/effects, and Energy icons against each Japanese card page.',
  '- Preserved メブキジカ’s discard of one Grass Energy after らくようタックル, and モロバレル’s reveal-and-return of a random card from the opponent’s hand. Recorded the distinct Grass/Colorless attack costs and 1/2 Energy Retreat Costs.',
  '- Added focused field-level regressions for all four records, advanced all previous A3b/C1 batch tests and the global coverage regression, and ran the full regression suite and coverage audit.',
  '- Updated audit: 3,680 → 3,684 embedded records; 3,676 → 3,680 catalogue prints matched; 206 → 202 missing; coverage 94.69% → 94.80%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-009 through /C1-012 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-009 through C1-012 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
