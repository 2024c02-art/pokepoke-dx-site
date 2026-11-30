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
    id: 'A3B-013', set: 'A3B', number: 13, nameJa: 'ガオガエン',
    hp: 150, typeJa: '炎', stageJa: '2進化', nationalDexNumber: 727,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'DDラリアット', damage: '100x',
      effect: 'コインを2回投げ、オモテの数×100ダメージ。',
      cost: { '炎': 2, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-013',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-014', set: 'A3B', number: 14, nameJa: 'ヤトウモリ',
    hp: 60, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 757,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ひのこ', damage: '30',
      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',
      cost: { '炎': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-014',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-015', set: 'A3B', number: 15, nameJa: 'エンニュート',
    hp: 90, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 758,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 0,
    retreatEnergyIcons: [], abilities: [],
    attacks: [{ name: 'かえん', damage: '40', effect: '', cost: { '炎': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-015',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-016', set: 'A3B', number: 16, nameJa: 'シャワーズ',
    hp: 120, typeJa: '水', stageJa: '1進化', nationalDexNumber: 134,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'はかいのうずしお', damage: '70',
      effect: 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',
      cost: { '水': 1, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-016',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-017', set: 'A3B', number: 17, nameJa: 'グレイシア',
    hp: 100, typeJa: '水', stageJa: '1進化', nationalDexNumber: 471,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'こおりのやいば', damage: '0',
      effect: '相手のポケモン1匹に50ダメージ。',
      cost: { '水': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-017',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-018', set: 'A3B', number: 18, nameJa: 'バニプッチ',
    hp: 60, typeJa: '水', stageJa: 'たね', nationalDexNumber: 582,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '水': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-018',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-019', set: 'A3B', number: 19, nameJa: 'バニリッチ',
    hp: 80, typeJa: '水', stageJa: '1進化', nationalDexNumber: 583,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '30+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '水': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-019',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-020', set: 'A3B', number: 20, nameJa: 'バイバニラ',
    hp: 140, typeJa: '水', stageJa: '2進化', nationalDexNumber: 584,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ダブルスピン', damage: '80x',
      effect: 'コインを2回投げ、オモテの数×80ダメージ。',
      cost: { '水': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-020',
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
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3577);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3585);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3573);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 309);', 'assert.equal(summary.missingJapaneseDetails, 301);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3577);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3573);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 309);', 'assert.equal(report.summary.missingJapaneseDetails, 301);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3577);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3573);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 309);', 'assert.equal(report.summary.missingJapaneseDetails, 301);', 'A3b-005-012 missing print count']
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
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-013-020-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-013', nameJa: 'ガオガエン', hp: 150, typeJa: '炎', stageJa: '2進化',\n    nationalDexNumber: 727, weaknessText: '水', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'DDラリアット', damage: '100x',\n      effect: 'コインを2回投げ、オモテの数×100ダメージ。',\n      cost: { '炎': 2, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-014', nameJa: 'ヤトウモリ', hp: 60, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 757, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ひのこ', damage: '30',\n      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',\n      cost: { '炎': 1 }\n    }]\n  },\n  {\n    id: 'A3B-015', nameJa: 'エンニュート', hp: 90, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 758, weaknessText: '水', retreatCost: 0,\n    retreatEnergyIcons: [], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'かえん', damage: '40', effect: '', cost: { '炎': 1 } }]\n  },\n  {\n    id: 'A3B-016', nameJa: 'シャワーズ', hp: 120, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 134, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'はかいのうずしお', damage: '70',\n      effect: 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',\n      cost: { '水': 1, '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-017', nameJa: 'グレイシア', hp: 100, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 471, weaknessText: '鋼', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'こおりのやいば', damage: '0',\n      effect: '相手のポケモン1匹に50ダメージ。',\n      cost: { '水': 2 }\n    }]\n  },\n  {\n    id: 'A3B-018', nameJa: 'バニプッチ', hp: 60, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 582, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '10+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',\n      cost: { '水': 1 }\n    }]\n  },\n  {\n    id: 'A3B-019', nameJa: 'バニリッチ', hp: 80, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 583, weaknessText: '鋼', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '30+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',\n      cost: { '水': 1 }\n    }]\n  },\n  {\n    id: 'A3B-020', nameJa: 'バイバニラ', hp: 140, typeJa: '水', stageJa: '2進化',\n    nationalDexNumber: 584, weaknessText: '鋼', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ダブルスピン', damage: '80x',\n      effect: 'コインを2回投げ、オモテの数×80ダメージ。',\n      cost: { '水': 1, '無': 1 }\n    }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3585);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3581);\nassert.equal(report.summary.missingJapaneseDetails, 301);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-013 through A3b-020 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,577 records**',
  '- Embedded Japanese details: **3,585 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,573**',
  '- Catalog prints matched to details: **3,581**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **309 prints** (**92.04%** coverage)',
  '- Missing embedded Japanese detail: **301 prints** (**92.25%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 309 missing print IDs are produced by the CI artifact ',
  'The exact 301 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 013–020 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-013 ガオガエン, 014 ヤトウモリ, 015 エンニュート, 016 シャワーズ, 017 グレイシア, 018 バニプッチ, 019 バニリッチ, and 020 バイバニラ.',
  '- Matched names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attack names, damage, Energy costs and printed effects against the individual Japanese card pages and card scans.',
  '- Preserved DDラリアット’s two-coin ×100 damage, ヤトウモリ’s Fire-Energy discard, エンニュート’s free Retreat, シャワーズ’s coin-until-tails random Energy discard, グレイシア’s selected-Pokémon 50 damage, the shared スイーツリレー +20 condition on バニプッチ/バニリッチ, and バイバニラ’s two-coin ×80 attack.',
  '- Added focused assertions for all eight records and advanced the previous A3b batch tests and global coverage assertions to the new audit baseline.',
  '- Updated audit: 3,577 → 3,585 embedded records; 3,573 → 3,581 catalogue prints matched; 309 → 301 missing; coverage 92.04% → 92.25%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-013 through /A3b-020; card scans and expansion index https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-013 through A3b-020; no gameplay logic was changed.');
console.log('Comparable selected-target attack record A1A-021: ' + JSON.stringify(details['A1A-021']?.attacks?.[0] ?? null));
