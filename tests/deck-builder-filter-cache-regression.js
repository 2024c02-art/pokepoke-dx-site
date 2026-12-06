'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchCardVerificationPlayability } = require('../functions/card-verification-playability.mjs');
const {
  patchDeckBuilderFilterCache,
  PATCH_MARKER
} = require('../functions/deck-builder-filter-cache.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const readyForCache = patchCardVerificationPlayability(source);
const patched = patchDeckBuilderFilterCache(readyForCache);
assert.ok(patched.includes(PATCH_MARKER), 'the filtered-card cache patch must be installed');
assert.ok(patched.includes('const filtered = this.getFilteredCards(q);'),
  'deck rendering must reuse the cached filtered-card lookup');
assert.ok(patched.includes('this.catalogRevision++;'),
  'new supplemental card data must invalidate the cached results');
assert.ok(patched.includes('this.collectionRevision = (this.collectionRevision || 0) + 1;'),
  'saving a collection change must invalidate pending-owned-card visibility');
assert.equal(patchDeckBuilderFilterCache(patched), patched,
  'applying the patch twice must be idempotent');

const start = patched.indexOf('      getFilteredCards(q) {');
const end = patched.indexOf('\n\n      render() {', start);
assert.ok(start >= 0 && end > start, 'the deck-builder filtering method must be injected');
const methodSource = patched.slice(start, end);

const cards = [
  { id: 'pika', category: 'Pokemon', collectionOnly: false, setCode: 'A1', name: 'Pikachu', jpName: 'ピカチュウ' },
  { id: 'bulba', category: 'Pokemon', collectionOnly: true, setCode: 'A1', name: 'Bulbasaur', jpName: 'フシギダネ' },
  { id: 'ball', category: 'Trainer', collectionOnly: false, setCode: 'A1', name: 'Poké Ball', jpName: 'モンスターボール' }
];
let displayNameCalls = 0;
const getCardDisplayName = card => {
  displayNameCalls++;
  return card.jpName || card.name;
};
const supplement = { catalogRevision: 0, gameplayLoaded: new Set() };
const accountMgr = { collectionRevision: 0, data: { collection: {} } };
const getFilteredCards = new Function(
  'CARDS', 'CARD_DATA_SUPPLEMENT', 'getCardDisplayName', 'accountMgr',
  'return ({' + methodSource + '\n}).getFilteredCards;'
)(cards, supplement, getCardDisplayName, accountMgr);
const builder = { viewMode: 'build', filter: 'ALL', getFilteredCards };

const buildAll = builder.getFilteredCards('');
assert.deepEqual(buildAll.map(card => card.id), ['pika', 'ball'],
  'build mode must continue excluding unowned collection-only cards');
const callsAfterFirstQuery = displayNameCalls;
assert.strictEqual(builder.getFilteredCards(''), buildAll,
  'a repeated query with the same view/filter/revision must reuse its array');
assert.equal(displayNameCalls, callsAfterFirstQuery,
  'a cached query must not re-run display-name normalization');

builder.filter = 'Pokemon';
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika'],
  'changing category must produce a distinct filtered result');
builder.viewMode = 'dex';
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika', 'bulba'],
  'Dex mode must continue including collection-only cards');
assert.deepEqual(builder.getFilteredCards('フシギダネ').map(card => card.id), ['bulba'],
  'Japanese card-name searching must remain available');

// When a pack pull makes an unsupported Pokémon owned, keep it visible only while
// its gameplay shard is pending so the real Add action can load and recheck it.
builder.viewMode = 'build';
builder.filter = 'Pokemon';
accountMgr.data.collection.bulba = 1;
accountMgr.collectionRevision++;
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika', 'bulba'],
  'a newly owned collection-only Pokémon must appear while its exact gameplay shard is loading');

supplement.gameplayLoaded.add('a1');
supplement.catalogRevision++;
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika'],
  'a card still marked collection-only must disappear after its shard confirms it is unsupported');
cards[1].collectionOnly = false;
accountMgr.collectionRevision++;
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika', 'bulba'],
  'a card unlocked by its loaded gameplay shard must appear without a stale cache entry');

console.log('Deck-builder filtered-card cache regression checks passed.');
