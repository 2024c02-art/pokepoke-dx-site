'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', blockStart);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) { if (escaped) escaped = false; else if (ch === '\\') escaped = true; else if (ch === quote) quote = ''; continue; }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const pairs = [
  ['A1A-075','A1A-003','セレビィex'],
  ['A1A-076','A1A-018','ギャラドスex'],
  ['A1A-077','A1A-032','ミュウex'],
  ['A1A-078','A1A-046','プテラex'],
  ['A1A-079','A1A-059','ピジョットex'],
  ['A1A-080','A1A-066','かけだし調査員'],
  ['A1A-081','A1A-067','グリーン'],
  ['A1A-082','A1A-068','リーフ'],
  ['A1A-083','A1A-032','ミュウex'],
  ['A1A-084','A1A-046','プテラex'],
  ['A1A-085','A1A-003','セレビィex'],
  ['A1A-086','A1A-032','ミュウex']
];
for (const [id, baseId, name] of pairs) {
  const card = details[id], base = details[baseId];
  assert.ok(card, id + ' alternate-art print record exists');
  assert.ok(base, baseId + ' verified base record exists');
  assert.equal(card.id, id);
  assert.equal(card.set, 'A1A');
  assert.equal(card.nameJa, name);
  assert.equal(card.hp, base.hp, id + ' HP must match the verified base print');
  assert.equal(card.typeJa, base.typeJa, id + ' type');
  assert.equal(card.stageJa, base.stageJa, id + ' stage');
  assert.equal(card.weaknessText, base.weaknessText, id + ' weakness');
  assert.equal(card.retreatCost, base.retreatCost, id + ' retreat cost');
  assert.deepEqual(card.abilities, base.abilities, id + ' abilities');
  assert.deepEqual(card.attacks, base.attacks, id + ' attacks');
  assert.equal(card.trainerTypeJa, base.trainerTypeJa, id + ' Trainer type');
  assert.equal(card.cardEffectAvailable, base.cardEffectAvailable, id + ' Trainer effect availability');
  assert.equal(card.cardEffectText, base.cardEffectText, id + ' Trainer effect text');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.ok(card.sourceUrl.endsWith(id.replace('A1A-', 'A1a-')));
  assert.ok(card.secondarySourceUrl.startsWith('https://wikiwiki.jp/poke-poke/'));
}
console.log('A1a-075 through A1a-086 verified Japanese alternate-art detail regressions passed.');
