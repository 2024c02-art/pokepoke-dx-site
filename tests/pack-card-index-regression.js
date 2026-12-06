'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchPackCardIndex, PATCH_MARKER } = require('../functions/pack-card-index.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const patched = patchPackCardIndex(source);

assert.ok(patched.includes(PATCH_MARKER), 'the pack-card cache patch must be installed');
assert.ok(patched.includes('const theme = deckBuilder.getCardsForPack(packId);'),
  'pack opening must use the shared indexed card lookup');
assert.ok(patched.includes('const targets = this.getCardsForPack(packId);'),
  'pack completion rewards must use the indexed card lookup');
assert.ok(patched.includes('const cards = this.getCardsForPack(pack.id);'),
  'collection progress must use the indexed card lookup');
assert.equal(patchPackCardIndex(patched), patched,
  'applying the runtime patch twice must be idempotent');

// Exercise the exact production lookup method against a small catalogue.
const methodStart = patched.indexOf('      getCardsForPack(packId) {');
const methodEnd = patched.indexOf('\n\n      claimPackReward(packId) {', methodStart);
assert.ok(methodStart >= 0 && methodEnd > methodStart,
  'the indexed lookup method must be injected into deckBuilder');
const methodSource = patched.slice(methodStart, methodEnd);
const cards = [
  { id: 'A', packIds: ['p1', 'p2'] },
  { id: 'B', packIds: ['p1'] },
  { id: 'C', packIds: ['p2'] },
  { id: 'D', packIds: [] }
];
const getCardsForPack = new Function('CARDS',
  'return ({' + methodSource + '\n}).getCardsForPack;')(cards);
const deckBuilder = { getCardsForPack };

const p1 = deckBuilder.getCardsForPack('p1');
assert.deepEqual(p1.map(card => card.id), ['A', 'B']);
assert.deepEqual(deckBuilder.getCardsForPack('p2').map(card => card.id), ['A', 'C']);
assert.deepEqual(deckBuilder.getCardsForPack('missing'), []);
assert.strictEqual(deckBuilder.getCardsForPack('p1'), p1,
  'repeated rendering must reuse the cached pack array rather than rescan the catalogue');
assert.ok(deckBuilder._cardsByPackId instanceof Map,
  'the lookup index must be retained after its first construction');

console.log('Pack-to-card index regression checks passed.');
