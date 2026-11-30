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
    id: 'C1-029', nameJa: 'ゼニガメ', hp: 60, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 7, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'あわ', damage: '10',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '水': 1 }
    }]
  },
  {
    id: 'C1-030', nameJa: 'カメール', hp: 90, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 8, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'かいてんアタック', damage: '50', effect: '',
      cost: { '水': 1, '無': 1 }
    }]
  },
  {
    id: 'C1-031', nameJa: 'カメックス', hp: 150, typeJa: '水', stageJa: '2進化',
    nationalDexNumber: 9, weaknessText: '雷', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: false,
    abilities: [{
      name: 'アクアチャージ',
      effect: '自分の番に1回使える。自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。'
    }],
    attacks: [{
      name: 'なみのり', damage: '100', effect: '',
      cost: { '水': 3 }
    }]
  },
  {
    id: 'C1-032', nameJa: 'パウワウ', hp: 70, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 86, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'たきのぼり', damage: '40', effect: '',
      cost: { '水': 2 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3720);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);
assert.equal(report.summary.missingJapaneseDetails, 166);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-029 through C1-032 Japanese card-detail regressions passed.');
