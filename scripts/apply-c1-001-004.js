'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-001-004-regression.js');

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
    id: 'C1-001', set: 'C1', number: 1, nameJa: 'フシギダネ',
    hp: 70, typeJa: '草', stageJa: 'たね', nationalDexNumber: 1,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'やどりぎのタネ', damage: '30',
      effect: 'このポケモンのHPを10回復。',
      cost: { '草': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-001',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-002', set: 'C1', number: 2, nameJa: 'フシギソウ',
    hp: 100, typeJa: '草', stageJa: '1進化', nationalDexNumber: 2,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'リーフドレイン', damage: '50',
      effect: 'このポケモンのHPを20回復。',
      cost: { '草': 1, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-002',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-003', set: 'C1', number: 3, nameJa: 'フシギバナ',
    hp: 150, typeJa: '草', stageJa: '2進化', nationalDexNumber: 3,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'],
    abilities: [{
      name: 'サニーヒール',
      effect: '自分の番に1回使える。自分のバトルポケモンのHPを30回復。'
    }],
    attacks: [{
      name: 'ソーラービーム', damage: '90',
      effect: '', cost: { '草': 1, '無': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-003',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-004', set: 'C1', number: 4, nameJa: 'タマタマ',
    hp: 60, typeJa: '草', stageJa: 'たね', nationalDexNumber: 102,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ひとやすみ', damage: null,
      effect: 'このポケモンのHPを20回復。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-004',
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
const priorA3bTests = fs.readdirSync(testsDir)
  .filter(name => /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name))
  .sort();
assert.ok(priorA3bTests.length >= 14, 'all previous A3b batch regression files are present');

const regressionTargets = [...priorA3bTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3672, 3676],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3668, 3672],
  ['missingJapaneseDetails', 214, 210]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-001', nameJa: 'フシギダネ', hp: 70, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 1, weaknessText: '炎', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'やどりぎのタネ', damage: '30',\n      effect: 'このポケモンのHPを10回復。',\n      cost: { '草': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-002', nameJa: 'フシギソウ', hp: 100, typeJa: '草', stageJa: '1進化',\n    nationalDexNumber: 2, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'リーフドレイン', damage: '50',\n      effect: 'このポケモンのHPを20回復。',\n      cost: { '草': 1, '無': 2 }\n    }]\n  },\n  {\n    id: 'C1-003', nameJa: 'フシギバナ', hp: 150, typeJa: '草', stageJa: '2進化',\n    nationalDexNumber: 3, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [{\n      name: 'サニーヒール',\n      effect: '自分の番に1回使える。自分のバトルポケモンのHPを30回復。'\n    }],\n    attacks: [{\n      name: 'ソーラービーム', damage: '90',\n      effect: '', cost: { '草': 1, '無': 3 }\n    }]\n  },\n  {\n    id: 'C1-004', nameJa: 'タマタマ', hp: 60, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 102, weaknessText: '炎', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ひとやすみ', damage: null,\n      effect: 'このポケモンのHPを20回復。',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3676);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3672);\nassert.equal(report.summary.missingJapaneseDetails, 210);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-001 through C1-004 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,672 records**',
  '- Embedded Japanese details: **3,676 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,668**',
  '- Catalog prints matched to details: **3,672**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **214 prints** (**94.49%** coverage)',
  '- Missing embedded Japanese detail: **210 prints** (**94.59%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 214 missing print IDs are produced by the CI artifact ',
  'The exact 210 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 001–004 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-001 フシギダネ, C1-002 フシギソウ, C1-003 フシギバナ, and C1-004 タマタマ.',
  '- Checked Japanese names, HP, types, evolution stages, National Pokédex numbers, Fire Weakness (+20), Retreat Costs, attack names, Energy symbols, damage, and healing text against the individual Japanese card pages and their Energy-icon assets.',
  '- Preserved the individual healing amounts: フシギダネ heals itself by 10, フシギソウ heals itself by 20, and タマタマ heals itself by 20. Registered フシギバナ’s サニーヒール as an Ability that heals the Active Pokémon by 30 once per turn, separately from ソーラービーム.',
  '- Added focused field-level regressions for all four cards, advanced the prior A3b batch tests and global coverage regression to the new audit baseline, and ran the complete regression suite.',
  '- Updated audit: 3,672 → 3,676 embedded records; 3,668 → 3,672 catalogue prints matched; 214 → 210 missing; coverage 94.49% → 94.59%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-001 through /C1-004 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-001 through C1-004 with individually verified Japanese card data.');
console.log('Updated previous A3b batch regression files: ' + priorA3bTests.length);
