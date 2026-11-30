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
    id: 'C1-105', nameJa: 'オニスズメ', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 21, weaknessText: '雷', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'はばたく', damage: '20', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'C1-106', nameJa: 'オニドリル', hp: 90, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 22, weaknessText: '雷', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ドリルくちばし', damage: '50', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'C1-107', nameJa: 'イーブイ', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 133, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'しんかのきざし', damage: null,
      effect: '「イーブイ」から進化するカードを、自分の山札からランダムに1枚、手札に加える。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'C1-108', nameJa: 'ポリゴン', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 137, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'パワーボール', damage: '30',
      effect: 'このポケモンからエネルギーをランダムに1個トラッシュ。',
      cost: { '無': 1 }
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
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.cardEffectText, '');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, secondarySourceUrl);
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3784);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3780);
assert.equal(report.summary.missingJapaneseDetails, 102);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.37);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-105 through C1-108 Japanese card-detail regressions passed.');