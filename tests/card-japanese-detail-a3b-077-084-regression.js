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

const reprints = [
  ['A3B-077', 'A3B-043', 'ブラッキー'],
  ['A3B-078', 'A3B-055', 'イーブイ'],
  ['A3B-079', 'A3B-009', 'ブースターex'],
  ['A3B-080', 'A3B-024', 'アシレーヌex'],
  ['A3B-081', 'A3B-034', 'ニンフィアex'],
  ['A3B-082', 'A3B-053', 'カイリューex'],
  ['A3B-083', 'A3B-056', 'イーブイex'],
  ['A3B-084', 'A3B-057', 'カビゴンex']
];
const fields = [
  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',
  'weaknessText', 'weaknessValue', 'trainerTypeJa',
  'cardEffectAvailable', 'cardEffectText', 'retreatCost',
  'retreatEnergyIcons', 'abilities', 'attacks',
  'detailAvailable', 'identityVerified', 'isEx'
];
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
for (const [id, baseId, name] of reprints) {
  const card = details[id];
  const base = details[baseId];
  assert.ok(card, id + ' alternate-art record exists');
  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');
  assert.equal(card.id, id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(id.slice(-3)));
  assert.equal(card.nameJa, name);
  assert.equal(base.nameJa, name);
  for (const field of fields) {
    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);
  }
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3736);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3732);
assert.equal(report.summary.missingJapaneseDetails, 150);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const [id] of reprints) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');
}
console.log('A3b-077 through A3b-084 verified alternate-art identity/detail regressions passed.');
