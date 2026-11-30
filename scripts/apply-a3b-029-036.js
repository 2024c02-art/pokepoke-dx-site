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
    id: 'A3B-029', set: 'A3B', number: 29, nameJa: 'コロモリ',
    hp: 60, typeJa: '超', stageJa: 'たね', nationalDexNumber: 527,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'かぜおこし', damage: '20', effect: '', cost: { '超': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-029',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-030', set: 'A3B', number: 30, nameJa: 'ココロモリ',
    hp: 100, typeJa: '超', stageJa: '1進化', nationalDexNumber: 528,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'サイコショット', damage: '40', effect: '', cost: { '超': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-030',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-031', set: 'A3B', number: 31, nameJa: 'ペロッパフ',
    hp: 60, typeJa: '超', stageJa: 'たね', nationalDexNumber: 684,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-031',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-032', set: 'A3B', number: 32, nameJa: 'ペロリーム',
    hp: 120, typeJa: '超', stageJa: '1進化', nationalDexNumber: 685,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '30+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、60ダメージ追加。',
      cost: { '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-032',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-033', set: 'A3B', number: 33, nameJa: 'ニンフィア',
    hp: 90, typeJa: '超', stageJa: '1進化', nationalDexNumber: 700,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'エボルハーモニー', damage: '40+',
      effect: '自分のベンチの進化ポケモンの数×30ダメージ追加。',
      cost: { '超': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-033',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-034', set: 'A3B', number: 34, nameJa: 'ニンフィアex',
    hp: 140, typeJa: '超', stageJa: '1進化', nationalDexNumber: 700,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'ハッピーリボン',
      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札を2枚引く。'
    }],
    attacks: [{ name: 'ようせいのかぜ', damage: '70', effect: '', cost: { '超': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-034',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-035', set: 'A3B', number: 35, nameJa: 'ミミッキュ',
    hp: 70, typeJa: '超', stageJa: 'たね', nationalDexNumber: 778,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'まねてみる', damage: null,
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',
      cost: { '超': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-035',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-036', set: 'A3B', number: 36, nameJa: 'マホミル',
    hp: 50, typeJa: '超', stageJa: 'たね', nationalDexNumber: 868,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-036',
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
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3593);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3601);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 293);', 'assert.equal(summary.missingJapaneseDetails, 285);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'A3b-013-020 missing print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3593);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'A3b-021-028 embedded detail count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3589);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'A3b-021-028 matched print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 293);', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'A3b-021-028 missing print count']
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
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-029-036-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-029', nameJa: 'コロモリ', hp: 60, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 527, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{ name: 'かぜおこし', damage: '20', effect: '', cost: { '超': 1 } }]\n  },\n  {\n    id: 'A3B-030', nameJa: 'ココロモリ', hp: 100, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 528, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{ name: 'サイコショット', damage: '40', effect: '', cost: { '超': 1 } }]\n  },\n  {\n    id: 'A3B-031', nameJa: 'ペロッパフ', hp: 60, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 684, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '10+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-032', nameJa: 'ペロリーム', hp: 120, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 685, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '30+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、60ダメージ追加。',\n      cost: { '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-033', nameJa: 'ニンフィア', hp: 90, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 700, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'エボルハーモニー', damage: '40+',\n      effect: '自分のベンチの進化ポケモンの数×30ダメージ追加。',\n      cost: { '超': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-034', nameJa: 'ニンフィアex', hp: 140, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 700, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: true, cardEffectAvailable: true,\n    abilities: [{\n      name: 'ハッピーリボン',\n      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札を2枚引く。'\n    }],\n    attacks: [{ name: 'ようせいのかぜ', damage: '70', effect: '', cost: { '超': 1, '無': 1 } }]\n  },\n  {\n    id: 'A3B-035', nameJa: 'ミミッキュ', hp: 70, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 778, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'まねてみる', damage: null,\n      effect: 'コインを1回投げオモテなら、相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',\n      cost: { '超': 2 }\n    }]\n  },\n  {\n    id: 'A3B-036', nameJa: 'マホミル', hp: 50, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 868, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '10+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.cardEffectAvailable);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);\nassert.equal(report.summary.missingJapaneseDetails, 285);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-029 through A3b-036 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,593 records**',
  '- Embedded Japanese details: **3,601 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,589**',
  '- Catalog prints matched to details: **3,597**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **293 prints** (**92.45%** coverage)',
  '- Missing embedded Japanese detail: **285 prints** (**92.66%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 293 missing print IDs are produced by the CI artifact ',
  'The exact 285 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 029–036 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-029 コロモリ, 030 ココロモリ, 031 ペロッパフ, 032 ペロリーム, 033 ニンフィア, 034 ニンフィアex, 035 ミミッキュ, and 036 マホミル.',
  '- Checked names, HP, types, stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, damage, Energy costs, and effects against the individual Japanese card pages and A3b card scans.',
  '- Preserved the distinct スイーツリレー bonus values on ペロッパフ (+20), ペロリーム (+60), and マホミル (+20); ニンフィア’s Bench-evolution count bonus; ニンフィアex’s hand-evolution-only ハッピーリボン draw Ability; and ミミッキュ’s coin-gated copying of an opposing Active Pokémon’s attack.',
  '- Added focused field-by-field regression assertions and updated all previous A3b batch tests and the global detail coverage test to the new baseline.',
  '- Updated audit: 3,593 → 3,601 embedded records; 3,589 → 3,597 catalogue prints matched; 293 → 285 missing; coverage 92.45% → 92.66%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-029 through /A3b-036; the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D; card scans https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-029 through A3b-036; no gameplay logic was changed.');
