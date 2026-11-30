'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs', 'card-data-gameplay-work-queue.md');
const testsDir = path.join(root, 'tests');
const testPath = path.join(testsDir, 'card-japanese-detail-c1-109-124-regression.js');
const html = fs.readFileSync(indexPath, 'utf8');
const marker = 'const JAPANESE_CARD_DETAILS = ';
const detailStart = html.indexOf(marker);
const objectStart = html.indexOf('{', detailStart);
const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
assert.ok(detailStart >= 0 && objectStart > detailStart && detailEnd > objectStart,
  'Japanese detail object must exist');

function findObjectEnd(source, start) {
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  return -1;
}

const objectEnd = findObjectEnd(html, objectStart);
assert.ok(objectEnd > objectStart && objectEnd < detailEnd, 'Japanese detail JSON closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const before = audit(html);

const cards = [
  {
    id: 'C1-109', set: 'C1', number: 109, nameJa: 'ポリゴン2', hp: 90,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 233,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'たいあたり', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-109',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-110', set: 'C1', number: 110, nameJa: 'ポリゴンZ', hp: 130,
    typeJa: '無色', stageJa: '2進化', nationalDexNumber: 474,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'オーバースマッシュ', damage: '50',
      effect: '次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+50する。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-110',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-111', set: 'C1', number: 111, nameJa: 'カビゴン', hp: 130,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 143,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 3, retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'のしかかり', damage: '80',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '無': 4 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-111',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-112', set: 'C1', number: 112, nameJa: 'ザングース', hp: 80,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 335,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [{
      name: 'めんえき',
      effect: 'このポケモンは特殊状態にならない。'
    }],
    attacks: [{ name: 'ツメできりさく', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-112',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-113', set: 'C1', number: 113, nameJa: 'ビッパ', hp: 60,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 399,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'かじる', damage: '20', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-113',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-114', set: 'C1', number: 114, nameJa: 'ビーダル', hp: 120,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 400,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'かいりき', damage: '80', effect: '', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-114',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-115', set: 'C1', number: 115, nameJa: 'ミミロル', hp: 50,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 427,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '20x',
      effect: 'コインを2回投げ、オモテの数×20ダメージ。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-115',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-116', set: 'C1', number: 116, nameJa: 'ミミロップ', hp: 100,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 428,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '40x',
      effect: 'コインを2回投げ、オモテの数×40ダメージ。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-116',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-117', set: 'C1', number: 117, nameJa: 'ヌイコグマ', hp: 70,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 759,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-117',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-118', set: 'C1', number: 118, nameJa: 'キテルグマex', hp: 160,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 760,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 3, retreatEnergyIcons: ['無', '無', '無'], isEx: true,
    abilities: [],
    attacks: [{
      name: 'ひっさつラリアット', damage: '100+',
      effect: 'コインを2回投げ、すべてオモテなら、100ダメージ追加。',
      cost: { '無': 3 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-118',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-119', set: 'C1', number: 119, nameJa: 'あまいミツ',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'グッズ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-119',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-120', set: 'C1', number: 120, nameJa: 'いいきずぐすり',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'グッズ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-120',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-121', set: 'C1', number: 121, nameJa: 'ゴールドスプレー',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'グッズ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-121',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-122', set: 'C1', number: 122, nameJa: 'なんでもなおし',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'グッズ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-122',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-123', set: 'C1', number: 123, nameJa: 'しんかのきせき',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'ポケモンのどうぐ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-123',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  },
  {
    id: 'C1-124', set: 'C1', number: 124, nameJa: 'でんきだま',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'ポケモンのどうぐ',
    cardEffectAvailable: true, retreatCost: null, retreatEnergyIcons: [],
    abilities: [], attacks: [], detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-124',
    source: 'pokemontcgpocket.app (community database; not official)',
    secondarySourceUrl: 'https://www.pokemontcgpocket.app/ja/set/dual-fusion'
  }
];

const expectedIds = cards.map(card => card.id);
assert.equal(expectedIds.length, 16, 'exactly sixteen cards in this batch');
assert.deepEqual(expectedIds, [
  'C1-109', 'C1-110', 'C1-111', 'C1-112',
  'C1-113', 'C1-114', 'C1-115', 'C1-116',
  'C1-117', 'C1-118', 'C1-119', 'C1-120',
  'C1-121', 'C1-122', 'C1-123', 'C1-124'
]);
assert.equal(before.summary.catalogPrints, 3882);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3780);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3776);
assert.equal(before.summary.missingJapaneseDetails, 106);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.duplicateNormalizedDetailIds, []);
const missingById = new Map(before.missingJapaneseDetails.map(item => [item.id, item]));
assert.deepEqual(before.missingJapaneseDetails.slice(0, 16).map(item => item.id), expectedIds,
  'the batch must equal the first sixteen IDs in the current audit queue');
assert.deepEqual(before.missingJapaneseDetails.slice(0, 16).map(item => item.catalogNames[0]),
  cards.map(card => card.nameJa), 'catalogue names must match the sixteen audited IDs');

for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id),
    card.id + ' already exists; refusing to overwrite an existing ID');
  assert.ok(missingById.has(card.id), card.id + ' must still be in the missing-ID audit');
  if (card.trainerTypeJa) {
    assert.equal(card.hp, null);
    assert.equal(card.typeJa, null);
    assert.equal(card.cardEffectAvailable, true);
    assert.equal(card.abilities.length, 0);
    assert.equal(card.attacks.length, 0);
  } else {
    assert.equal(card.hp > 0, true);
    assert.ok(card.typeJa && card.stageJa && card.nationalDexNumber);
    assert.ok(card.attacks.length > 0);
  }
}

const entries = cards.map(card => {
  const json = JSON.stringify(card, null, 4).replace(/\n/g, '\n    ');
  return '    "' + card.id + '": ' + json;
}).join(',\n');
const updatedHtml = html.slice(0, objectEnd) + ',\n' + entries + '\n' + html.slice(objectEnd);
const after = audit(updatedHtml);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3796);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3792);
assert.equal(after.summary.missingJapaneseDetails, 90);
assert.equal(after.summary.embeddedDetailCoveragePercent, 97.68);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
for (const card of cards) {
  assert.ok(!after.missingJapaneseDetails.some(item => item.id === card.id),
    card.id + ' must be removed from the missing list');
}

const regressionSource = [
  "'use strict';",
  "",
  "const fs = require('node:fs');",
  "const assert = require('node:assert/strict');",
  "const { audit } = require('../scripts/audit-japanese-card-detail-coverage');",
  "",
  "const html = fs.readFileSync('index.html', 'utf8');",
  "const marker = 'const JAPANESE_CARD_DETAILS = ';",
  "const objectStart = html.indexOf('{', html.indexOf(marker));",
  "let depth = 0, quote = '', escaped = false, objectEnd = -1;",
  "for (let i = objectStart; i < html.length; i++) {",
  "  const ch = html[i];",
  "  if (quote) {",
  "    if (escaped) escaped = false;",
  "    else if (ch === String.fromCharCode(92)) escaped = true;",
  "    else if (ch === quote) quote = '';",
  "    continue;",
  "  }",
  "  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }",
  "  if (ch === '{') depth++;",
  "  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }",
  "}",
  "assert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');",
  "const details = JSON.parse(html.slice(objectStart, objectEnd + 1));",
  "const expected = " + JSON.stringify(cards, null, 2) + ";",
  "for (const item of expected) assert.deepEqual(details[item.id], item, item.id + ' complete detail');",
  "const report = audit(html);",
  "assert.equal(report.summary.embeddedJapaneseDetailRecords, 3796);",
  "assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3792);",
  "assert.equal(report.summary.missingJapaneseDetails, 90);",
  "assert.equal(report.summary.embeddedDetailCoveragePercent, 97.68);",
  "assert.equal(report.summary.duplicateNormalizedDetailIds, 0);",
  "assert.deepEqual(report.duplicateNormalizedDetailIds, []);",
  "for (const item of expected) assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');",
  "console.log('C1-109 through C1-124 Japanese card-detail regressions passed.');",
  ""
].join('\n');
assert.ok(!fs.existsSync(testPath), 'new focused regression must not overwrite an existing file');

function bumpBaseline(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3780, 3796],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3776, 3792],
    ['missingJapaneseDetails', 106, 90]
  ];
  for (const [field, oldValue, newValue] of fields) {
    const pattern = new RegExp('assert\\.equal\\((?:report\\.)?summary\\.' + field + ',\\s*' + oldValue + '\\);');
    const matches = content.match(new RegExp(pattern.source, 'g')) || [];
    assert.equal(matches.length, 1, filePath + ' has one old ' + field + ' assertion');
    content = content.replace(pattern, match => match.replace(String(oldValue), String(newValue)));
  }
  fs.writeFileSync(filePath, content);
}

const previousBatchTests = fs.readdirSync(testsDir).filter(file =>
  /^card-japanese-detail-(?:a3b-\d{3}-\d{3}|c1-\d{3}-\d{3})-regression\.js$/.test(file)
);
assert.ok(previousBatchTests.length >= 40, 'all prior A3b/C1 batch tests must be present');
for (const file of previousBatchTests) bumpBaseline(path.join(testsDir, file));
bumpBaseline(path.join(testsDir, 'card-japanese-detail-coverage-regression.js'));

for (const file of fs.readdirSync(testsDir).filter(name =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(name))) {
  const filePath = path.join(testsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  const oldCoverage = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.27);';
  if (content.includes(oldCoverage)) {
    assert.equal(content.split(oldCoverage).length - 1, 1, file + ' prior coverage baseline must occur once');
    content = content.replace(oldCoverage,
      'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.68);');
    fs.writeFileSync(filePath, content);
  }
}
fs.writeFileSync(testPath, regressionSource);

let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(source, from, to) {
  const count = source.split(from).length - 1;
  assert.equal(count, 1, 'work queue occurrence must be unique: ' + from);
  return source.replace(from, to);
}
queue = replaceOnce(queue, '- Embedded Japanese details: **3,780 records**',
  '- Embedded Japanese details: **3,796 records**');
queue = replaceOnce(queue, '- Catalog prints matched to details: **3,776**',
  '- Catalog prints matched to details: **3,792**');
queue = replaceOnce(queue, '- Missing embedded Japanese detail: **106 prints** (**97.27%** coverage)',
  '- Missing embedded Japanese detail: **90 prints** (**97.68%** coverage)');
queue = replaceOnce(queue, 'The exact 106 missing print IDs', 'The exact 90 missing print IDs');

const section = [
  '',
  '',
  '## Japanese detail batch completed — C1 cards 109–124 (2026-11-30)',
  '',
  '- Added sixteen individually verified print-level Japanese records from Dual Fusion: C1-109 ポリゴン2, C1-110 ポリゴンZ, C1-111 カビゴン, C1-112 ザングース, C1-113 ビッパ, C1-114 ビーダル, C1-115 ミミロル, C1-116 ミミロップ, C1-117 ヌイコグマ, C1-118 キテルグマex, C1-119 あまいミツ, C1-120 いいきずぐすり, C1-121 ゴールドスプレー, C1-122 なんでもなおし, C1-123 しんかのきせき, and C1-124 でんきだま.',
  '- Checked all ten Pokémon card images for HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, attack cost, damage, and effect. This batch includes ザングース’s めんえき Ability and the coin-based effects on カビゴン, ミミロル, ミミロップ, and キテルグマex.',
  '- Added six Trainer records with their printed Japanese category (four グッズ and two ポケモンのどうぐ) and verified their printed effects from the individual Japanese card faces: coin-based healing, healing plus random Energy discard, opponent Stage 2 forced switch, Special Condition recovery, Basic-Pokémon damage reduction, and the Pikachu ex attack damage boost.',
  '- Added full-field regression coverage for all sixteen cards, updated all previous A3b/C1 batch audit baselines and the global coverage regression, and ran focused regression, all tests/*.js, coverage audit, duplicate normalized-ID checks, Node syntax checks, and git diff --check.',
  '- Updated audit: 3,780 → 3,796 embedded records; 3,776 → 3,792 catalogue prints matched; 106 → 90 missing; coverage 97.27% → 97.68%.',
  '- Sources: individual Japanese card pages and high-resolution card faces https://www.pokemontcgpocket.app/ja/card/C1-109 through /C1-124; Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; Pocket-DB (community game-file archive) entries where available. These are community-maintained references, not official Pokémon publications.',
  ''
].join('\n');
queue += section;

fs.writeFileSync(indexPath, updatedHtml);
fs.writeFileSync(queuePath, queue);
fs.writeFileSync(testPath, regressionSource);

console.log(JSON.stringify({
  added: cards.map(card => ({ id: card.id, nameJa: card.nameJa, type: card.trainerTypeJa || card.typeJa })),
  before: before.summary,
  after: after.summary,
  updatedPriorBatchTests: previousBatchTests.length,
  newRegression: 'tests/card-japanese-detail-c1-109-124-regression.js'
}, null, 2));
