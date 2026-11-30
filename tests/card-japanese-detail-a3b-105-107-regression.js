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

const variants = [
  ['A3B-105', 'A1-104', 'サンダーex'],
  ['A3B-106', 'A2-095', 'エルレイドex'],
  ['A3B-107', 'A3B-066', 'イーブイのバッグ']
];
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';

for (const [id, baseId, name] of variants) {
  const card = details[id];
  const base = details[baseId];
  assert.ok(card, id + ' Japanese print record exists');
  assert.ok(base && base.detailAvailable === true && base.identityVerified === true,
    baseId + ' verified base record exists');
  assert.equal(card.id, id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(id.slice(-3)));
  assert.equal(card.nameJa, name);
  assert.equal(base.nameJa, name);

  const cardContent = { ...card };
  const baseContent = { ...base };
  for (const field of ['id', 'set', 'number', 'sourceUrl', 'source', 'secondarySourceUrl']) {
    delete cardContent[field];
    delete baseContent[field];
  }
  assert.deepEqual(cardContent, baseContent,
    id + ' complete card data must match the verified same-card illustration variant ' + baseId);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, secondarySourceUrl);
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3724);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3720);
assert.equal(report.summary.missingJapaneseDetails, 162);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const [id] of variants) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');
}
console.log('A3b-105 through A3b-107 verified alternate-print Japanese detail regressions passed.');
