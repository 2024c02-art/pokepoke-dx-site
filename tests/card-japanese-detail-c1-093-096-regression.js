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
    id: 'C1-093', nameJa: 'テッシード', hp: 70, typeJa: '鋼', stageJa: 'たね',
    nationalDexNumber: 597, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'つきさす', damage: '40', effect: '', cost: { '鋼': 2 } }]
  },
  {
    id: 'C1-094', nameJa: 'ナットレイ', hp: 120, typeJa: '鋼', stageJa: '1進化',
    nationalDexNumber: 598, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'ぶちかます', damage: '90', effect: '', cost: { '鋼': 3 } }]
  },
  {
    id: 'C1-095', nameJa: 'ソルガレオ', hp: 160, typeJa: '鋼', stageJa: '2進化',
    nationalDexNumber: 791, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{
      name: 'にちりんのツメ', damage: '90+',
      effect: '自分がすでにとったポイントの数×30ダメージ追加。',
      cost: { '鋼': 3 }
    }]
  },
  {
    id: 'C1-096', nameJa: 'メルタン', hp: 60, typeJa: '鋼', stageJa: 'たね',
    nationalDexNumber: 808, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '40', effect: '', cost: { '鋼': 1, '無': 1 } }]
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
assert.deepEqual(details['C1-094'].abilities, [], 'C1-094 has no Ability; do not import effects from other Ferrothorn prints');

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3780);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3776);
assert.equal(report.summary.missingJapaneseDetails, 106);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.27);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-093 through C1-096 Japanese card-detail regressions passed.');