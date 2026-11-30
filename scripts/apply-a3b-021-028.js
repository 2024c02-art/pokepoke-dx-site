'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');

function findJsonObject(source, marker) {
  const markerStart = source.indexOf(marker);
  assert.ok(markerStart >= 0, marker + ' exists');
  const objectStart = source.indexOf('{', markerStart);
  assert.ok(objectStart >= 0, marker + ' JSON starts');
  let depth = 0;
  let quote = '';
  let escaped = false;
  let objectEnd = -1;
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
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

const cards = [
  {
    id: 'A3B-021', set: 'A3B', number: 21, nameJa: 'ママンボウ',
    hp: 110, typeJa: '水', stageJa: 'たね', nationalDexNumber: 594,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'みずのはどう', damage: '50',
      effect: '相手のバトルポケモンをねむりにする。',
      cost: { '水': 1, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-021',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-022', set: 'A3B', number: 22, nameJa: 'アシマリ',
    hp: 70, typeJa: '水', stageJa: 'たね', nationalDexNumber: 728,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'みずまき', damage: '30', effect: '', cost: { '水': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-022',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-023', set: 'A3B', number: 23, nameJa: 'オシャマリ',
    hp: 90, typeJa: '水', stageJa: '1進化', nationalDexNumber: 729,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'みずでっぽう', damage: '40', effect: '', cost: { '水': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-023',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-024', set: 'A3B', number: 24, nameJa: 'アシレーヌex',
    hp: 180, typeJa: '水', stageJa: '2進化', nationalDexNumber: 730,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [
      {
        name: 'ハイドロポンプ', damage: '40+',
        effect: '追加で水エネルギーが1個ついているなら、40ダメージ追加。',
        cost: { '水': 1 }
      },
      {
        name: 'うたかたのアリア', damage: '100',
        effect: 'このポケモンのHPを20回復。',
        cost: { '水': 3 }
      }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-024',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-025', set: 'A3B', number: 25, nameJa: 'サンダース',
    hp: 90, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 135,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ビギニングボルト', damage: '40+',
      effect: 'この番、このポケモンに進化していたなら、20ダメージ追加。',
      cost: { '雷': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-025',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-026', set: 'A3B', number: 26, nameJa: 'バチュル',
    hp: 40, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 595,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'プチショック', damage: '10',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '雷': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-026',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-027', set: 'A3B', number: 27, nameJa: 'デンチュラ',
    hp: 80, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 596,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 0,
    retreatEnergyIcons: [], abilities: [],
    attacks: [{
      name: 'サンダーショック', damage: '70',
      effect: 'このポケモンからエネルギーをすべてトラッシュ。相手のバトルポケモンをマヒにする。',
      cost: { '雷': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-027',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-028', set: 'A3B', number: 28, nameJa: 'エーフィ',
    hp: 100, typeJa: '超', stageJa: '1進化', nationalDexNumber: 196,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'エナジークラッシュ', damage: '20x',
      effect: '相手のポケモン全員のエネルギーの数×20ダメージ。',
      cost: { '超': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-028',
    source: sourceLabel, secondarySourceUrl: wikiUrl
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

const countUpdates = [
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3585);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3593);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 301);', 'assert.equal(summary.missingJapaneseDetails, 293);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 301);', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 301);', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 301);', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'A3b-013-020 missing print count']
];

const filesToUpdate = new Map();
for (const [relativePath, before, after, label] of countUpdates) {
  let content = filesToUpdate.get(relativePath);
  if (content === undefined) content = fs.readFileSync(path.join(root, relativePath), 'utf8');
  content = replaceOnce(content, before, after, label);
  filesToUpdate.set(relativePath, content);
}
for (const [relativePath, content] of filesToUpdate) {
  fs.writeFileSync(path.join(root, relativePath), content);
}
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-021-028-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-021', nameJa: 'ママンボウ', hp: 110, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 594, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'みずのはどう', damage: '50',\n      effect: '相手のバトルポケモンをねむりにする。',\n      cost: { '水': 1, '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-022', nameJa: 'アシマリ', hp: 70, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 728, weaknessText: '雷', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'みずまき', damage: '30', effect: '', cost: { '水': 1, '無': 1 } }]\n  },\n  {\n    id: 'A3B-023', nameJa: 'オシャマリ', hp: 90, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 729, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'みずでっぽう', damage: '40', effect: '', cost: { '水': 1, '無': 1 } }]\n  },\n  {\n    id: 'A3B-024', nameJa: 'アシレーヌex', hp: 180, typeJa: '水', stageJa: '2進化',\n    nationalDexNumber: 730, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: true,\n    abilities: [],\n    attacks: [\n      {\n        name: 'ハイドロポンプ', damage: '40+',\n        effect: '追加で水エネルギーが1個ついているなら、40ダメージ追加。',\n        cost: { '水': 1 }\n      },\n      {\n        name: 'うたかたのアリア', damage: '100',\n        effect: 'このポケモンのHPを20回復。',\n        cost: { '水': 3 }\n      }\n    ]\n  },\n  {\n    id: 'A3B-025', nameJa: 'サンダース', hp: 90, typeJa: '雷', stageJa: '1進化',\n    nationalDexNumber: 135, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ビギニングボルト', damage: '40+',\n      effect: 'この番、このポケモンに進化していたなら、20ダメージ追加。',\n      cost: { '雷': 1 }\n    }]\n  },\n  {\n    id: 'A3B-026', nameJa: 'バチュル', hp: 40, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 595, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'プチショック', damage: '10',\n      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',\n      cost: { '雷': 1 }\n    }]\n  },\n  {\n    id: 'A3B-027', nameJa: 'デンチュラ', hp: 80, typeJa: '雷', stageJa: '1進化',\n    nationalDexNumber: 596, weaknessText: '闘', retreatCost: 0,\n    retreatEnergyIcons: [], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'サンダーショック', damage: '70',\n      effect: 'このポケモンからエネルギーをすべてトラッシュ。相手のバトルポケモンをマヒにする。',\n      cost: { '雷': 2 }\n    }]\n  },\n  {\n    id: 'A3B-028', nameJa: 'エーフィ', hp: 100, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 196, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'エナジークラッシュ', damage: '20x',\n      effect: '相手のポケモン全員のエネルギーの数×20ダメージ。',\n      cost: { '超': 1 }\n    }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);\nassert.equal(report.summary.missingJapaneseDetails, 293);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-021 through A3b-028 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,585 records**',
  '- Embedded Japanese details: **3,593 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,581**',
  '- Catalog prints matched to details: **3,589**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **301 prints** (**92.25%** coverage)',
  '- Missing embedded Japanese detail: **293 prints** (**92.45%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 301 missing print IDs are produced by the CI artifact ',
  'The exact 293 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 021–028 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-021 ママンボウ, 022 アシマリ, 023 オシャマリ, 024 アシレーヌex, 025 サンダース, 026 バチュル, 027 デンチュラ, and 028 エーフィ.',
  '- Checked card names, HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs, and printed attack effects against individual Japanese card pages and card scans.',
  '- Preserved ママンボウ’s Sleep effect, アシレーヌex’s two distinct attacks and 20-HP recovery, サンダース’s this-turn evolution bonus, バチュル’s coin-gated Paralysis, デンチュラ’s full Energy discard plus Paralysis, and エーフィ’s damage scaling from all opposing Pokémon’s attached Energy.',
  '- Added focused field-by-field regression assertions and advanced all earlier A3b batch tests and the global coverage test to the new count baseline.',
  '- Updated audit: 3,585 → 3,593 embedded records; 3,581 → 3,589 catalogue prints matched; 301 → 293 missing; coverage 92.25% → 92.45%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-021 through /A3b-028 and the card scans from https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-021 through A3b-028; no gameplay logic was changed.');
