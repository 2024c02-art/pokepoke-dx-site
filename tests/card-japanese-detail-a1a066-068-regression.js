'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', blockStart);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) { if (escaped) escaped = false; else if (ch === '\\\\') escaped = true; else if (ch === quote) quote = ''; continue; }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart, 'Japanese detail map must close');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const rookie = details['A1A-066'];
assert.ok(rookie, 'A1A-066 かけだし調査員 exists');
assert.equal(rookie.nameJa, 'かけだし調査員');
assert.equal(rookie.trainerTypeJa, 'サポート');
assert.equal(rookie.cardEffectAvailable, true);
assert.equal(rookie.cardEffectText, '自分のバトル場の「ミュウex」を手札にもどす。');
assert.deepEqual(rookie.attacks, []);
assert.equal(rookie.detailAvailable, true);
assert.equal(rookie.identityVerified, true);
const green = details['A1A-067'];
assert.ok(green, 'A1A-067 グリーン exists');
assert.equal(green.nameJa, 'グリーン');
assert.equal(green.trainerTypeJa, 'サポート');
assert.equal(green.cardEffectAvailable, true);
assert.equal(green.cardEffectText, '次の相手の番、自分のポケモン全員が、相手のポケモンから受けるワザのダメージを-10する。');
assert.deepEqual(green.attacks, []);
assert.equal(green.detailAvailable, true);
assert.equal(green.identityVerified, true);
const leaf = details['A1A-068'];
assert.ok(leaf, 'A1A-068 リーフ exists');
assert.equal(leaf.nameJa, 'リーフ');
assert.equal(leaf.trainerTypeJa, 'サポート');
assert.equal(leaf.cardEffectAvailable, true);
assert.equal(leaf.cardEffectText, 'この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。');
assert.deepEqual(leaf.attacks, []);
assert.equal(leaf.detailAvailable, true);
assert.equal(leaf.identityVerified, true);
for (const card of [rookie, green, leaf]) { assert.equal(card.set, 'A1A'); assert.ok(card.sourceUrl.includes('/ja/card/A1a-')); assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/')); }
console.log('A1a-066 through A1a-068 Japanese Supporter detail regressions passed.');