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
    id: 'C1-065', nameJa: 'コスモウム', hp: 100, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 790, weaknessText: '悪', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '30', effect: '', cost: { '無': 2 } }]
  },
  {
    id: 'C1-066', nameJa: 'ルナアーラ', hp: 150, typeJa: '超', stageJa: '2進化',
    nationalDexNumber: 792, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'がちりんのつばさ', damage: '110',
      effect: 'このポケモンからエネルギーをすべて、ベンチポケモンに好きなようにつけ替える。',
      cost: { '超': 2 }
    }]
  },
  {
    id: 'C1-067', nameJa: 'ディグダ', hp: 50, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 50, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'あなをほる', damage: '10',
      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',
      cost: { '闘': 1 }
    }]
  },
  {
    id: 'C1-068', nameJa: 'ダグトリオ', hp: 90, typeJa: '闘', stageJa: '1進化',
    nationalDexNumber: 51, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'トリプルスマッシュ', damage: '30x',
      effect: 'コインを3回投げ、オモテの数×30ダメージ。',
      cost: { '闘': 1 }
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
console.log('C1-065 through C1-068 Japanese card-detail regressions passed.');