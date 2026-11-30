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
    id: 'A3B-037', set: 'A3B', number: 37, nameJa: 'マホイップ',
    hp: 80, typeJa: '超', stageJa: '1進化', nationalDexNumber: 869,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ドカもりスイーツ', damage: '40x',
      effect: 'この対戦中、自分のポケモンが「スイーツリレー」を使った回数×40ダメージ。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-037',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-038', set: 'A3B', number: 38, nameJa: 'ドジョッチ',
    hp: 70, typeJa: '闘', stageJa: 'たね', nationalDexNumber: 339,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'マッドショット', damage: '30', effect: '', cost: { '闘': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-038',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-039', set: 'A3B', number: 39, nameJa: 'ナマズン',
    hp: 130, typeJa: '闘', stageJa: '1進化', nationalDexNumber: 340,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'じしん', damage: '130',
      effect: '自分のベンチポケモン全員にも10ダメージ。',
      cost: { '闘': 1, '無': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-039',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-040', set: 'A3B', number: 40, nameJa: 'コジョフー',
    hp: 60, typeJa: '闘', stageJa: 'たね', nationalDexNumber: 619,
    weaknessText: '超', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'いっぱつげり', damage: '40',
      effect: 'コインを1回投げウラなら、このワザは失敗。',
      cost: { '闘': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-040',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-041', set: 'A3B', number: 41, nameJa: 'コジョンド',
    hp: 90, typeJa: '闘', stageJa: '1進化', nationalDexNumber: 620,
    weaknessText: '超', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'けたぐり', damage: '70', effect: '', cost: { '闘': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-041',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-042', set: 'A3B', number: 42, nameJa: 'メレシー',
    hp: 80, typeJa: '闘', stageJa: 'たね', nationalDexNumber: 703,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ハードロール', damage: '30',
      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',
      cost: { '闘': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-042',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-043', set: 'A3B', number: 43, nameJa: 'ブラッキー',
    hp: 100, typeJa: '悪', stageJa: '1進化', nationalDexNumber: 197,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ブラックバインド', damage: '40',
      effect: '次の相手の番、このワザを受けたたねポケモンはワザが使えない。',
      cost: { '悪': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-043',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-044', set: 'A3B', number: 44, nameJa: 'ヤミラミ',
    hp: 70, typeJa: '悪', stageJa: 'たね', nationalDexNumber: 302,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ひっかく', damage: '30', effect: '', cost: { '悪': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-044',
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
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3609);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 285);', 'assert.equal(summary.missingJapaneseDetails, 277);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'A3b-013-020 missing print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'A3b-021-028 embedded detail count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'A3b-021-028 matched print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'A3b-021-028 missing print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);', 'A3b-029-036 embedded detail count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);', 'A3b-029-036 matched print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 285);', 'assert.equal(report.summary.missingJapaneseDetails, 277);', 'A3b-029-036 missing print count']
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
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-037-044-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-037', nameJa: 'マホイップ', hp: 80, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 869, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'ドカもりスイーツ', damage: '40x',\n      effect: 'この対戦中、自分のポケモンが「スイーツリレー」を使った回数×40ダメージ。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-038', nameJa: 'ドジョッチ', hp: 70, typeJa: '闘', stageJa: 'たね',\n    nationalDexNumber: 339, weaknessText: '草', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{ name: 'マッドショット', damage: '30', effect: '', cost: { '闘': 1, '無': 1 } }]\n  },\n  {\n    id: 'A3B-039', nameJa: 'ナマズン', hp: 130, typeJa: '闘', stageJa: '1進化',\n    nationalDexNumber: 340, weaknessText: '草', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'じしん', damage: '130',\n      effect: '自分のベンチポケモン全員にも10ダメージ。',\n      cost: { '闘': 1, '無': 3 }\n    }]\n  },\n  {\n    id: 'A3B-040', nameJa: 'コジョフー', hp: 60, typeJa: '闘', stageJa: 'たね',\n    nationalDexNumber: 619, weaknessText: '超', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'いっぱつげり', damage: '40',\n      effect: 'コインを1回投げウラなら、このワザは失敗。',\n      cost: { '闘': 1 }\n    }]\n  },\n  {\n    id: 'A3B-041', nameJa: 'コジョンド', hp: 90, typeJa: '闘', stageJa: '1進化',\n    nationalDexNumber: 620, weaknessText: '超', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{ name: 'けたぐり', damage: '70', effect: '', cost: { '闘': 2 } }]\n  },\n  {\n    id: 'A3B-042', nameJa: 'メレシー', hp: 80, typeJa: '闘', stageJa: 'たね',\n    nationalDexNumber: 703, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'ハードロール', damage: '30',\n      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',\n      cost: { '闘': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-043', nameJa: 'ブラッキー', hp: 100, typeJa: '悪', stageJa: '1進化',\n    nationalDexNumber: 197, weaknessText: '草', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'ブラックバインド', damage: '40',\n      effect: '次の相手の番、このワザを受けたたねポケモンはワザが使えない。',\n      cost: { '悪': 1 }\n    }]\n  },\n  {\n    id: 'A3B-044', nameJa: 'ヤミラミ', hp: 70, typeJa: '悪', stageJa: 'たね',\n    nationalDexNumber: 302, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{ name: 'ひっかく', damage: '30', effect: '', cost: { '悪': 1 } }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.cardEffectAvailable);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3609);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3605);\nassert.equal(report.summary.missingJapaneseDetails, 277);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-037 through A3b-044 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,601 records**',
  '- Embedded Japanese details: **3,609 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,597**',
  '- Catalog prints matched to details: **3,605**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **285 prints** (**92.66%** coverage)',
  '- Missing embedded Japanese detail: **277 prints** (**92.86%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 285 missing print IDs are produced by the CI artifact ',
  'The exact 277 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 037–044 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-037 マホイップ, 038 ドジョッチ, 039 ナマズン, 040 コジョフー, 041 コジョンド, 042 メレシー, 043 ブラッキー, and 044 ヤミラミ.',
  '- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs and attack effects against the individual Japanese card pages and the A3b card scans.',
  '- Preserved マホイップ’s in-match スイーツリレー use counter, ナマズン’s 10 damage to every own Benched Pokémon, コジョフー’s coin-fail condition, メレシー’s coin-gated next-turn protection, and ブラッキー’s next-turn attack lock on the Basic Pokémon hit.',
  '- Added focused field-by-field regressions for all eight cards and advanced all earlier A3b batch tests plus the overall coverage assertions.',
  '- Updated audit: 3,601 → 3,609 embedded records; 3,597 → 3,605 catalogue prints matched; 285 → 277 missing; coverage 92.66% → 92.86%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-037 through /A3b-044; the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D; card scans https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-037 through A3b-044; no gameplay logic was changed.');
