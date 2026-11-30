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
    id: 'C1-101', nameJa: 'ギラティナex', hp: 150, typeJa: 'ドラゴン', stageJa: 'たね',
    nationalDexNumber: 487, weaknessText: null, weaknessValue: null,
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: true, abilities: [],
    attacks: [
      { name: 'きりさく', damage: '50', effect: '', cost: { '無': 2 } },
      {
        name: 'ドラゴンインパクト', damage: '140',
        effect: 'このポケモンからエネルギーをランダムに2個トラッシュ。',
        cost: { '草': 1, '超': 1, '無': 1 }
      }
    ]
  },
  {
    id: 'C1-102', nameJa: 'ポッポ', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 16, weaknessText: '雷', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'ともだちをさがす', damage: null,
      effect: '自分の山札から無色ポケモンをランダムに1枚、手札に加える。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'C1-103', nameJa: 'ピジョン', hp: 70, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 17, weaknessText: '雷', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'カッターウインド', damage: '40', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'C1-104', nameJa: 'ピジョット', hp: 130, typeJa: '無色', stageJa: '2進化',
    nationalDexNumber: 18, weaknessText: '雷', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'クリーンヒット', damage: '40+',
      effect: '相手のバトルポケモンが進化ポケモンなら、80ダメージ追加。',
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3776);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3772);
assert.equal(report.summary.missingJapaneseDetails, 110);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.17);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-101 through C1-104 Japanese card-detail regressions passed.');