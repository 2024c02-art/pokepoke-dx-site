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
  { id: 'C1-045', nameJa: 'マルマイン', hp: 90, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 101, weaknessText: '闘', retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [], attacks: [{ name: 'じばく', damage: '90', effect: 'このポケモンにも90ダメージ。', cost: { '無': 2 } }] },
  { id: 'C1-046', nameJa: 'マッギョ', hp: 100, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 618, weaknessText: '闘', retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [], attacks: [{ name: 'ライトニングボール', damage: '80', effect: '', cost: { '雷': 2, '無': 1 } }] },
  { id: 'C1-047', nameJa: 'ゼラオラ', hp: 90, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 807, weaknessText: '闘', retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [], attacks: [{ name: '10まんボルト', damage: '90', effect: 'このポケモンからエネルギーをすべてトラッシュ。', cost: { '雷': 2 } }] },
  { id: 'C1-048', nameJa: 'パモ', hp: 40, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 921, weaknessText: '闘', retreatCost: 0, retreatEnergyIcons: [], isEx: false, abilities: [], attacks: [{ name: 'エレキック', damage: '20', effect: '', cost: { '雷': 1 } }] }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3748);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3744);
assert.equal(report.summary.missingJapaneseDetails, 138);
assert.equal(report.summary.embeddedDetailCoveragePercent, 96.45);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-045 through C1-048 Japanese card-detail regressions passed.');
