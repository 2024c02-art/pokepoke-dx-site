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
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const pairs = [['A1A-072','A1A-019','シャワーズ'],['A1A-073','A1A-030','デデンネ'],['A1A-074','A1A-047','マーシャドー']];
for (const [id, baseId, name] of pairs) {
  const card = details[id], base = details[baseId];
  assert.ok(card, id + ' alternate-art print record exists');
  assert.equal(card.id, id); assert.equal(card.set, 'A1A');
  assert.equal(card.nameJa, name);
  assert.equal(card.hp, base.hp); assert.equal(card.typeJa, base.typeJa);
  assert.equal(card.stageJa, base.stageJa);
  assert.equal(card.weaknessText, base.weaknessText);
  assert.equal(card.retreatCost, base.retreatCost);
  assert.deepEqual(card.abilities, base.abilities);
  assert.deepEqual(card.attacks, base.attacks);
  assert.equal(card.identityVerified, true); assert.equal(card.detailAvailable, true);
  assert.ok(card.sourceUrl.endsWith(id.replace('A1A','A1a')));
  assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/'));
}
console.log('A1a-072 through A1a-074 alternate-art Japanese detail regressions passed.');