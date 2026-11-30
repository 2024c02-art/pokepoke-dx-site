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
    id: 'C1-077', nameJa: 'ドジョッチ', hp: 60, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 339, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'しんどう', damage: '20', effect: '', cost: { '闘': 1 } }]
  },
  {
    id: 'C1-078', nameJa: 'ナマズン', hp: 120, typeJa: '闘', stageJa: '1進化',
    nationalDexNumber: 340, weaknessText: '草', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{
      name: 'パワープレス', damage: '40+',
      effect: '追加で闘エネルギーが3個ついているなら、60ダメージ追加。',
      cost: { '闘': 1 }
    }]
  },
  {
    id: 'C1-079', nameJa: 'イワンコ', hp: 70, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 744, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'おてパンチ', damage: '10', effect: '', cost: { '闘': 1 } }]
  },
  {
    id: 'C1-080', nameJa: 'ルガルガンex', hp: 150, typeJa: '闘', stageJa: '1進化',
    nationalDexNumber: 745, weaknessText: '草', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true,
    abilities: [{
      name: 'ストライクバック',
      effect: 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。'
    }],
    attacks: [{ name: 'スラッシュクロー', damage: '70', effect: '', cost: { '闘': 1, '無': 1 } }]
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3752);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3748);
assert.equal(report.summary.missingJapaneseDetails, 134);
assert.equal(report.summary.embeddedDetailCoveragePercent, 96.55);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-077 through C1-080 Japanese card-detail regressions passed.');