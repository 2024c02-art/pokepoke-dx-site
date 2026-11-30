'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coveragePath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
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
    id: 'A3B-001', set: 'A3B', number: 1, nameJa: 'トロピウス',
    hp: 100, typeJa: '草', stageJa: 'たね', nationalDexNumber: 357,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'カッターウインド', damage: '60', effect: '', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-001',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-002', set: 'A3B', number: 2, nameJa: 'リーフィア',
    hp: 90, typeJa: '草', stageJa: '1進化', nationalDexNumber: 470,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'リーフブラスト', damage: '10+',
      effect: 'このポケモンの草エネルギーの数×20ダメージ追加。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-002',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-003', set: 'A3B', number: 3, nameJa: 'アマカジ',
    hp: 60, typeJa: '草', stageJa: 'たね', nationalDexNumber: 761,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'はねまわる', damage: '10', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-003',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-004', set: 'A3B', number: 4, nameJa: 'アママイコ',
    hp: 80, typeJa: '草', stageJa: '1進化', nationalDexNumber: 762,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'リーフステップ', damage: '40', effect: '', cost: { '草': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-004',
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

let coverageTest = fs.readFileSync(coveragePath, 'utf8');
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3565);',
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3569);',
  'embedded Japanese detail record count'
);
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3561);',
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3565);',
  'matched catalogue print count'
);
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.missingJapaneseDetails, 321);',
  'assert.equal(summary.missingJapaneseDetails, 317);',
  'missing catalogue print count'
);
fs.writeFileSync(coveragePath, coverageTest);
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-001-004-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'A3B-001', nameJa: 'トロピウス', hp: 100, stageJa: 'たね', nationalDexNumber: 357,\n    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],\n    attacks: [{ name: 'カッターウインド', damage: '60', effect: '', cost: { '無': 3 } }]\n  },\n  {\n    id: 'A3B-002', nameJa: 'リーフィア', hp: 90, stageJa: '1進化', nationalDexNumber: 470,\n    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],\n    attacks: [{\n      name: 'リーフブラスト', damage: '10+',\n      effect: 'このポケモンの草エネルギーの数×20ダメージ追加。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-003', nameJa: 'アマカジ', hp: 60, stageJa: 'たね', nationalDexNumber: 761,\n    weaknessText: '炎', retreatCost: 1, retreatEnergyIcons: ['無'],\n    attacks: [{ name: 'はねまわる', damage: '10', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-004', nameJa: 'アママイコ', hp: 80, stageJa: '1進化', nationalDexNumber: 762,\n    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],\n    attacks: [{ name: 'リーフステップ', damage: '40', effect: '', cost: { '草': 1 } }]\n  }\n];\n\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, '草');\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, []);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, false);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3569);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3565);\nassert.equal(report.summary.missingJapaneseDetails, 317);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\n\nconsole.log('A3b-001 through A3b-004 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = queue.replace(
  'Generated from the GitHub Actions audits on 2026-11-29 (main).',
  'Generated from the GitHub Actions audits on 2026-11-30 (main).'
);
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,026 records**',
  '- Embedded Japanese details: **3,569 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,022**',
  '- Catalog prints matched to details: **3,565**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **860 prints** (**77.85%** coverage)',
  '- Missing embedded Japanese detail: **317 prints** (**91.83%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 860 missing print IDs are produced by the CI artifact japanese-card-detail-coverage.',
  'The exact 317 missing print IDs are produced by the CI artifact japanese-card-detail-coverage.',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 001–004 (2026-11-30)',
  '',
  '- Added four verified Japanese print-level records: A3b-001 トロピウス, A3b-002 リーフィア, A3b-003 アマカジ, and A3b-004 アママイコ.',
  '- Matched each record to its individual Japanese card page and cross-checked HP, type, evolution stage, weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect against the A3b card table.',
  '- Preserved Leafeon’s Grass-Energy-count damage bonus and kept the other three attacks effect-free; did not copy similarly named cards from other expansions because their printed attacks differ.',
  '- Added focused field-by-field regression checks and updated the overall coverage assertions.',
  '- Updated audit: 3,565 → 3,569 embedded records; 3,561 → 3,565 catalogue prints matched; 321 → 317 missing; coverage 91.73% → 91.83%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-001 through /A3b-004 and the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-001 through A3b-004; no gameplay logic was changed.');
