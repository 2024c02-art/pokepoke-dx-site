'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const {
  patchDeckBuilderFilterCache,
  PATCH_MARKER
} = require('../functions/deck-builder-filter-cache.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const patched = patchDeckBuilderFilterCache(source);
assert.ok(patched.includes(PATCH_MARKER), 'the filtered-card cache patch must be installed');
assert.ok(patched.includes('const filtered = this.getFilteredCards(q);'),
  'deck rendering must reuse the cached filtered-card lookup');
assert.ok(patched.includes('this.catalogRevision++;'),
  'new supplemental card data must invalidate the cached results');
assert.equal(patchDeckBuilderFilterCache(patched), patched,
  'applying the patch twice must be idempotent');

const start = patched.indexOf('      getFilteredCards(q) {');
const end = patched.indexOf('\n\n      render() {', start);
assert.ok(start >= 0 && end > start, 'the deck-builder filtering method must be injected');
const methodSource = patched.slice(start, end);

const cards = [
  { id: 'pika', category: 'Pokemon', collectionOnly: false, name: 'Pikachu', jpName: 'ピカチュウ' },
  { id: 'bulba', category: 'Pokemon', collectionOnly: true, name: 'Bulbasaur', jpName: 'フシギダネ' },
  { id: 'ball', category: 'Trainer', collectionOnly: false, name: 'Poké Ball', jpName: 'モンスターボール' }
];
let displayNameCalls = 0;
const getCardDisplayName = card => {
  displayNameCalls++;
  return card.jpName || card.name;
};
const supplement = { catalogRevision: 0 };
const getFilteredCards = new Function(
  'CARDS', 'CARD_DATA_SUPPLEMENT', 'getCardDisplayName',
  'return ({' + methodSource + '\n}).getFilteredCards;'
)(cards, supplement, getCardDisplayName);
const builder = { viewMode: 'build', filter: 'ALL', getFilteredCards };

const buildAll = builder.getFilteredCards('');
assert.deepEqual(buildAll.map(card => card.id), ['pika', 'ball'],
  'build mode must continue excluding collection-only cards');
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

builder.viewMode = 'build';
builder.filter = 'Pokemon';
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika']);
cards[1].collectionOnly = false;
supplement.catalogRevision++;
assert.deepEqual(builder.getFilteredCards('').map(card => card.id), ['pika', 'bulba'],
  'loading a supplemental gameplay shard must invalidate the cached eligibility filter');

console.log('Deck-builder filtered-card cache regression checks passed.');
