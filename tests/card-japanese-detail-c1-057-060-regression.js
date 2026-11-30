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
    id: 'C1-057', nameJa: 'ミュウex', hp: 130, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 151, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: true, abilities: [],
    attacks: [
      {
        name: 'ひみつのみちびき', damage: null,
        effect: 'コインを3回投げ、オモテの数ぶんの超エネルギーを自分のエネルギーゾーンから出し、ベンチの超ポケモンに好きなようにつける。',
        cost: { '超': 1 }
      },
      {
        name: 'サイコバーン', damage: '60', effect: '',
        cost: { '超': 1, '無': 1 }
      }
    ]
  },
  {
    id: 'C1-058', nameJa: 'マリル', hp: 60, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 183, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ころがる', damage: '20', effect: '', cost: { '超': 1 } }]
  },
  {
    id: 'C1-059', nameJa: 'マリルリ', hp: 120, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 184, weaknessText: '鋼', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '60x',
      effect: 'コインを2回投げ、オモテの数×60ダメージ。',
      cost: { '超': 1, '無': 1 }
    }]
  },
  {
    id: 'C1-060', nameJa: 'エーフィ', hp: 90, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 196, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'ブレインウェーブ', damage: '10+',
      effect: 'このポケモンの超エネルギーの数×20ダメージ追加。',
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3736);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3732);
assert.equal(report.summary.missingJapaneseDetails, 150);
assert.equal(report.summary.embeddedDetailCoveragePercent, 96.14);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-057 through C1-060 Japanese card-detail regressions passed.');