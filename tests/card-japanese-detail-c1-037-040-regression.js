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
    id: 'C1-037', nameJa: 'ラプラス', hp: 100, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 131, weaknessText: '鋼', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'こおりのやいば', damage: null,
      effect: '相手のポケモン1匹に20ダメージ。',
      cost: { '水': 1 }
    }]
  },
  {
    id: 'C1-038', nameJa: 'パルキア', hp: 120, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 484, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'あくうせつだん', damage: '70',
      effect: '場に出ている相手のスタジアムをトラッシュ。',
      cost: { '水': 2, '無': 1 }
    }]
  },
  {
    id: 'C1-039', nameJa: 'バスラオ', hp: 70, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 550, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'いしあたま', damage: '40',
      effect: '次の相手の番、このポケモンが受けるワザのダメージを-30する。',
      cost: { '水': 1, '無': 1 }
    }]
  },
  {
    id: 'C1-040', nameJa: 'ケロマツ', hp: 60, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 656, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'はたく', damage: '20', effect: '',
      cost: { '水': 1 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3736);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3732);
assert.equal(report.summary.missingJapaneseDetails, 150);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-037 through C1-040 Japanese card-detail regressions passed.');
