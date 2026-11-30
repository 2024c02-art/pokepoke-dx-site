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
    id: 'C1-061', nameJa: 'ソーナンス', hp: 90, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 202, weaknessText: '悪', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'とびだしヘッド', damage: '30', effect: '', cost: { '超': 1 } }]
  },
  {
    id: 'C1-062', nameJa: 'デオキシス', hp: 100, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 386, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'サイコブースト', damage: '100',
      effect: '次の自分の番、このポケモンの「サイコブースト」のダメージを-50する。',
      cost: { '超': 2, '無': 1 }
    }]
  },
  {
    id: 'C1-063', nameJa: 'ミミッキュ', hp: 70, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 778, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'ドレスアップ', damage: '20+',
      effect: 'このポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。',
      cost: { '超': 1 }
    }]
  },
  {
    id: 'C1-064', nameJa: 'コスモッグ', hp: 60, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 789, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'ちりあつめ', damage: null,
      effect: '自分の山札を1枚引く。',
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3760);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3756);
assert.equal(report.summary.missingJapaneseDetails, 126);
assert.equal(report.summary.embeddedDetailCoveragePercent, 96.75);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-061 through C1-064 Japanese card-detail regressions passed.');