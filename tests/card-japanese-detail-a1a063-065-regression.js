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
const amber = details['A1A-063'];
assert.ok(amber, 'A1A-063 ひみつのコハク exists');
assert.equal(amber.nameJa, 'ひみつのコハク');
assert.equal(amber.hp, 40);
assert.equal(amber.typeJa, null);
assert.equal(amber.trainerTypeJa, 'グッズ');
assert.equal(amber.cardEffectAvailable, true);
assert.equal(amber.cardEffectText, 'このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。');
assert.deepEqual(amber.attacks, []);
assert.equal(amber.detailAvailable, true);
assert.equal(amber.identityVerified, true);
const flute = details['A1A-064'];
assert.ok(flute, 'A1A-064 ポケモンの笛 exists');
assert.equal(flute.nameJa, 'ポケモンの笛');
assert.equal(flute.trainerTypeJa, 'グッズ');
assert.equal(flute.cardEffectAvailable, true);
assert.equal(flute.cardEffectText, '相手のトラッシュからたねポケモンを1枚選び、相手のベンチに出す。');
assert.deepEqual(flute.attacks, []);
assert.equal(flute.detailAvailable, true);
assert.equal(flute.identityVerified, true);
const slab = details['A1A-065'];
assert.ok(slab, 'A1A-065 幻の石板 exists');
assert.equal(slab.nameJa, '幻の石板');
assert.equal(slab.trainerTypeJa, 'グッズ');
assert.equal(slab.cardEffectAvailable, true);
assert.equal(slab.cardEffectText, '自分の山札を上から1枚見て、そのカードが超ポケモンなら、手札に加える。超ポケモンでないなら、山札の下にもどす。');
assert.deepEqual(slab.attacks, []);
assert.equal(slab.detailAvailable, true);
assert.equal(slab.identityVerified, true);
for (const card of [amber, flute, slab]) { assert.equal(card.set, 'A1A'); assert.ok(card.sourceUrl.includes('/ja/card/A1a-')); assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/')); }
console.log('A1a-063 through A1a-065 Japanese Trainer detail regressions passed.');