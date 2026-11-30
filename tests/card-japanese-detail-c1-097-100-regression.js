'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', start);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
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
assert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));

const expected = [
  {
    id: 'C1-097', nameJa: 'メルメタル', hp: 120, typeJa: '鋼', stageJa: '1進化',
    nationalDexNumber: 809, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [{
      name: 'メタルスクラム',
      effect: 'このポケモンがいるかぎり、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。この特性は重ならない。'
    }],
    attacks: [{ name: 'がちんこ', damage: '70', effect: '', cost: { '鋼': 2, '無': 1 } }]
  },
  {
    id: 'C1-098', nameJa: 'ミニリュウ', hp: 70, typeJa: 'ドラゴン', stageJa: 'たね',
    nationalDexNumber: 147, weaknessText: null, weaknessValue: null,
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ひっかける', damage: '30', effect: '', cost: { '無': 2 } }]
  },
  {
    id: 'C1-099', nameJa: 'ハクリュー', hp: 100, typeJa: 'ドラゴン', stageJa: '1進化',
    nationalDexNumber: 148, weaknessText: null, weaknessValue: null,
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ビーム', damage: '60', effect: '', cost: { '無': 3 } }]
  },
  {
    id: 'C1-100', nameJa: 'メガカイリューex', hp: 240, typeJa: 'ドラゴン', stageJa: '2進化',
    nationalDexNumber: 149, weaknessText: null, weaknessValue: null,
    retreatCost: 4, retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true,
    abilities: [],
    attacks: [{
      name: 'ドラゴニックメテオ', damage: null,
      effect: '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。',
      cost: { '水': 1, '雷': 1, '無': 3 }
    }]
  }
];

const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
for (const item of expected) {
  const card = details[item.id];
  assert.ok(card, item.id + ' Japanese card detail exists');
  assert.equal(card.id, item.id);
  assert.equal(card.set, 'C1');
  assert.equal(card.number, Number(item.id.slice(-3)));
  for (const [field, value] of Object.entries(item)) {
    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);
  }
  assert.equal(card.trainerTypeJa, null);
  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);
  assert.equal(card.cardEffectText, '');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, secondarySourceUrl);
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3776);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3772);
assert.equal(report.summary.missingJapaneseDetails, 110);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.17);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-097 through C1-100 Japanese card-detail regressions passed.');