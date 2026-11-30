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
    id: 'C1-041', nameJa: 'ゲコガシラ', hp: 70, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 657, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [{
      name: 'でたとこぶんしん',
      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札から「ゲコガシラ」をランダムに1枚、ベンチに出す。'
    }],
    attacks: [{
      name: 'スプラッシュ', damage: '30', effect: '',
      cost: { '水': 2 }
    }]
  },
  {
    id: 'C1-042', nameJa: 'メガゲッコウガex', hp: 200, typeJa: '水・悪', stageJa: '2進化',
    nationalDexNumber: 658, weaknessText: '雷', retreatCost: 0,
    retreatEnergyIcons: [], isEx: true,
    abilities: [],
    attacks: [{
      name: 'スプラッシュダーク', damage: '100',
      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',
      cost: { '水': 2 }
    }]
  },
  {
    id: 'C1-043', nameJa: 'ピカチュウex', hp: 120, typeJa: '雷', stageJa: 'たね',
    nationalDexNumber: 25, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: true,
    abilities: [],
    attacks: [
      { name: 'ピカパンチ', damage: '30', effect: '', cost: { '雷': 1 } },
      {
        name: 'いなずまテール', damage: '130',
        effect: 'このポケモンから雷エネルギーを2個トラッシュ。',
        cost: { '雷': 2, '無': 1 }
      }
    ]
  },
  {
    id: 'C1-044', nameJa: 'ビリリダマ', hp: 60, typeJa: '雷', stageJa: 'たね',
    nationalDexNumber: 100, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ころがる', damage: '10', effect: '',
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
  assert.equal(card.weaknessValue, '+20');
  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3732);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3728);
assert.equal(report.summary.missingJapaneseDetails, 154);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-041 through C1-044 Japanese card-detail regressions passed.');
