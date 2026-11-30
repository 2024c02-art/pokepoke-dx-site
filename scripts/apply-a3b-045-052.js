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
    id: 'A3B-045', set: 'A3B', number: 45, nameJa: 'チョロネコ',
    hp: 60, typeJa: '悪', stageJa: 'たね', nationalDexNumber: 509,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'じゃれおとす', damage: null,
      effect: '相手のバトルポケモンから「ポケモンのどうぐ」をトラッシュ。',
      cost: { '悪': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-045',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-046', set: 'A3B', number: 46, nameJa: 'レパルダス',
    hp: 90, typeJa: '悪', stageJa: '1進化', nationalDexNumber: 510,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'スラッシュクロー', damage: '70', effect: '', cost: { '悪': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-046',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-047', set: 'A3B', number: 47, nameJa: 'クチート',
    hp: 70, typeJa: '鋼', stageJa: 'たね', nationalDexNumber: 303,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'まんりきばさみ', damage: '30',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '鋼': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-047',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-048', set: 'A3B', number: 48, nameJa: 'トゲデマル',
    hp: 80, typeJa: '鋼', stageJa: 'たね', nationalDexNumber: 777,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'さかだつトゲ', damage: '30',
      effect: '次の相手の番、このポケモンがワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。',
      cost: { '鋼': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-048',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-049', set: 'A3B', number: 49, nameJa: 'メルタン',
    hp: 60, typeJa: '鋼', stageJa: 'たね', nationalDexNumber: 808,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ずつき', damage: '20', effect: '', cost: { '鋼': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-049',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-050', set: 'A3B', number: 50, nameJa: 'メルメタル',
    hp: 140, typeJa: '鋼', stageJa: '1進化', nationalDexNumber: 809,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], abilities: [],
    attacks: [{ name: 'メガトンパンチ', damage: '90', effect: '', cost: { '鋼': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-050',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-051', set: 'A3B', number: 51, nameJa: 'ミニリュウ',
    hp: 60, typeJa: 'ドラゴン', stageJa: 'たね', nationalDexNumber: 147,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-051',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-052', set: 'A3B', number: 52, nameJa: 'ハクリュー',
    hp: 90, typeJa: 'ドラゴン', stageJa: '1進化', nationalDexNumber: 148,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'たきのぼり', damage: '60', effect: '', cost: { '水': 1, '雷': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-052',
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
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3617);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 277);', 'assert.equal(summary.missingJapaneseDetails, 269);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-013-020 missing print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-021-028 embedded detail count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-021-028 matched print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-021-028 missing print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-029-036 embedded detail count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-029-036 matched print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-029-036 missing print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'A3b-037-044 embedded detail count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'A3b-037-044 matched print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'A3b-037-044 missing print count']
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
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-045-052-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-045', nameJa: 'チョロネコ', hp: 60, typeJa: '悪', stageJa: 'たね',\n    nationalDexNumber: 509, weaknessText: '草', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'じゃれおとす', damage: null,\n      effect: '相手のバトルポケモンから「ポケモンのどうぐ」をトラッシュ。',\n      cost: { '悪': 1 }\n    }]\n  },\n  {\n    id: 'A3B-046', nameJa: 'レパルダス', hp: 90, typeJa: '悪', stageJa: '1進化',\n    nationalDexNumber: 510, weaknessText: '草', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'スラッシュクロー', damage: '70', effect: '', cost: { '悪': 2 } }]\n  },\n  {\n    id: 'A3B-047', nameJa: 'クチート', hp: 70, typeJa: '鋼', stageJa: 'たね',\n    nationalDexNumber: 303, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'まんりきばさみ', damage: '30',\n      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',\n      cost: { '鋼': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-048', nameJa: 'トゲデマル', hp: 80, typeJa: '鋼', stageJa: 'たね',\n    nationalDexNumber: 777, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'さかだつトゲ', damage: '30',\n      effect: '次の相手の番、このポケモンがワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。',\n      cost: { '鋼': 2 }\n    }]\n  },\n  {\n    id: 'A3B-049', nameJa: 'メルタン', hp: 60, typeJa: '鋼', stageJa: 'たね',\n    nationalDexNumber: 808, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ずつき', damage: '20', effect: '', cost: { '鋼': 1 } }]\n  },\n  {\n    id: 'A3B-050', nameJa: 'メルメタル', hp: 140, typeJa: '鋼', stageJa: '1進化',\n    nationalDexNumber: 809, weaknessText: '闘', weaknessValue: '+20', retreatCost: 4,\n    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{ name: 'メガトンパンチ', damage: '90', effect: '', cost: { '鋼': 3 } }]\n  },\n  {\n    id: 'A3B-051', nameJa: 'ミニリュウ', hp: 60, typeJa: 'ドラゴン', stageJa: 'たね',\n    nationalDexNumber: 147, weaknessText: null, weaknessValue: null, retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-052', nameJa: 'ハクリュー', hp: 90, typeJa: 'ドラゴン', stageJa: '1進化',\n    nationalDexNumber: 148, weaknessText: null, weaknessValue: null, retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'たきのぼり', damage: '60', effect: '', cost: { '水': 1, '雷': 1 } }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, item.weaknessValue);\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);\nassert.equal(report.summary.missingJapaneseDetails, 269);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-045 through A3b-052 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,609 records**',
  '- Embedded Japanese details: **3,617 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,605**',
  '- Catalog prints matched to details: **3,613**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **277 prints** (**92.86%** coverage)',
  '- Missing embedded Japanese detail: **269 prints** (**93.07%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 277 missing print IDs are produced by the CI artifact ',
  'The exact 269 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 045–052 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-045 チョロネコ, 046 レパルダス, 047 クチート, 048 トゲデマル, 049 メルタン, 050 メルメタル, 051 ミニリュウ, and 052 ハクリュー.',
  '- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs and effects against individual Japanese card pages, card images and the expansion table.',
  '- Preserved チョロネコ’s Pokémon Tool discard attack with no printed base damage; クチート’s coin-gated Paralysis; トゲデマル’s next-turn damage retaliation; メルメタル’s four-Energy Retreat Cost; and the Dragon-type cards’ unprinted Weakness fields plus Water/Lightning costs on ハクリュー.',
  '- Added focused field-level assertions and updated every earlier A3b batch regression to the new coverage baseline.',
  '- Updated audit: 3,609 → 3,617 embedded records; 3,605 → 3,613 catalogue prints matched; 277 → 269 missing; coverage 92.86% → 93.07%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-045 through /A3b-052; A3b card table https://wikiwiki.jp/poke-poke/%E3%83%8F%E3%82%A4%E3%82%AF%E3%83%A9%E3%82%B9%E3%83%91%E3%83%83%E3%82%AFex and https://wikiwiki.jp/poke-poke/%E6%9C%AA%E7%9F%A5%E3%81%AA%E3%82%8B%E6%B0%B4%E5%9F%9F. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-045 through A3b-052; no gameplay logic was changed.');
