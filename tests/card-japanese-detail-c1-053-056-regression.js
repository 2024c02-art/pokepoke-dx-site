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
    id: 'C1-053', nameJa: 'ケーシィ', hp: 50, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 63, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ビーム', damage: '30', effect: '', cost: { '超': 1 } }]
  },
  {
    id: 'C1-054', nameJa: 'ユンゲラー', hp: 80, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 64, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ねんどうだん', damage: '50', effect: '', cost: { '超': 1, '無': 1 } }]
  },
  {
    id: 'C1-055', nameJa: 'フーディン', hp: 130, typeJa: '超', stageJa: '2進化',
    nationalDexNumber: 65, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'マインドジャック', damage: '50+',
      effect: '相手のベンチポケモンの数×30ダメージ追加。',
      cost: { '超': 1, '無': 1 }
    }]
  },
  {
    id: 'C1-056', nameJa: 'メガミュウツーXex', hp: 180, typeJa: '超・闘', stageJa: 'たね',
    nationalDexNumber: 150, weaknessText: '悪', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true, abilities: [],
    attacks: [{
      name: 'デュアルインパクト', damage: '100+',
      effect: '場にスタジアムが出ているなら、40ダメージ追加。',
      cost: { '超': 2, '無': 1 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3756);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3752);
assert.equal(report.summary.missingJapaneseDetails, 130);
assert.equal(report.summary.embeddedDetailCoveragePercent, 96.65);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-053 through C1-056 Japanese card-detail regressions passed.');