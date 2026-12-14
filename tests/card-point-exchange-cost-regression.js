'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchCardPointExchangePricing } = require('../functions/card-point-exchange-pricing.mjs');

const sourceHtml = fs.readFileSync('index.html', 'utf8');
const html = patchCardPointExchangePricing(sourceHtml);
assert.equal(patchCardPointExchangePricing(html), html, 'the pricing patch must be idempotent');

const helperStart = html.indexOf('    const CARD_POINT_EXCHANGE_COSTS = Object.freeze({');
const helperEnd = html.indexOf('\n\n    /* ==================== 4. カードデータベース', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'the shared exchange price helper must be injected before the card catalogue');
const helpers = new Function(
  html.slice(helperStart, helperEnd) +
  '\nreturn { CARD_POINT_EXCHANGE_COSTS, getCardPointExchangeCost };'
)();

const expected = {
  C: 35, U: 70, R: 150, RR: 500, AR: 400,
  SR: 1250, SAR: 1250, IM: 1500, S: 1000, SSR: 1350, UR: 2500
};
assert.deepEqual({ ...helpers.CARD_POINT_EXCHANGE_COSTS }, expected,
  'the single price table must match the existing actual deduction costs');

for (const [rarity, cost] of Object.entries(expected)) {
  assert.equal(helpers.getCardPointExchangeCost({ rarity }), cost,
    rarity + ' cards must display and charge the same price');
  assert.equal(helpers.getCardPointExchangeCost({ catalogRarity: rarity, rarity: 'C' }), cost,
    'catalogRarity must be preferred over fallback rarity for ' + rarity);
}
assert.equal(helpers.getCardPointExchangeCost({ rarity: 'UR', rarityEstimated: true }), 100,
  'estimated rarity must use the fixed 100-point fallback');
assert.equal(helpers.getCardPointExchangeCost({ rarity: 'UNKNOWN' }), 100,
  'unknown rarities must retain the 100-point fallback');
assert.equal(helpers.getCardPointExchangeCost({}), 35,
  'a card with no rarity must retain the C-rarity fallback');

assert.ok(html.includes('交換 ${getCardPointExchangeCost(c)}P'),
  'the card catalogue must render the shared exact cost');
assert.ok(!html.includes('const costMap = { C: 35'),
  'the former independent display price map must be removed');
const craftStart = html.indexOf('      craftCard(id) {');
const craftEnd = html.indexOf('\n\n      saveDeck()', craftStart);
assert.ok(craftStart >= 0 && craftEnd > craftStart, 'the real craftCard exchange method must remain present');
const craftSource = html.slice(craftStart, craftEnd);
assert.ok(craftSource.includes('const cost = getCardPointExchangeCost(c);'),
  'the actual deduction path must call the same helper');

const createCraft = (cards, accountMgr, toasts) => new Function(
  'CARD_MAP', 'getCardPointExchangeCost', 'accountMgr', 'ui', 'sound', 'getCardDisplayName',
  'return ({' + craftSource + '\n}).craftCard;'
)(
  cards,
  helpers.getCardPointExchangeCost,
  accountMgr,
  { toast: message => toasts.push(message) },
  { energy() {} },
  card => card.name
);

// Exercise the real exchange method for each rarity in the canonical table.
for (const [rarity, cost] of Object.entries(expected)) {
  const card = { id: 'card_' + rarity, name: rarity, rarity, catalogRarity: rarity, setCode: 'a1' };
  const account = {
    data: { packPointsByExpansion: { a1: cost + 9 }, packPoints: 50, collection: {} },
    saveCount: 0,
    saveCurrent() { this.saveCount++; }
  };
  const toasts = [];
  createCraft({ [card.id]: card }, account, toasts).call({ render() {} }, card.id);
  assert.equal(account.data.packPointsByExpansion.a1, 9, rarity + ' must deduct its exact expansion points first');
  assert.equal(account.data.packPoints, 50, rarity + ' must not use legacy points when expansion points cover the cost');
  assert.equal(account.data.collection[card.id], 1, rarity + ' exchange must add exactly one copy');
  assert.equal(account.saveCount, 1, rarity + ' exchange must save exactly once');
  assert.ok(toasts.some(message => message.includes('交換しました')), rarity + ' exchange must report success');
}

// Estimated rarity displays and charges the same 100 points.
{
  const card = { id: 'estimated', name: '推定レアリティ', rarity: 'UR', catalogRarity: 'UR', rarityEstimated: true, setCode: 'a1' };
  const account = { data: { packPointsByExpansion: { a1: 125 }, packPoints: 0, collection: {} }, saveCount: 0,
    saveCurrent() { this.saveCount++; } };
  createCraft({ estimated: card }, account, []).call({ render() {} }, card.id);
  assert.equal(account.data.packPointsByExpansion.a1, 25);
  assert.equal(account.data.collection.estimated, 1);
}

// Expansion-specific points are consumed before the legacy shared balance.
{
  const card = { id: 'mixed', name: '混在残高', rarity: 'UR', catalogRarity: 'UR', setCode: 'a1' };
  const account = { data: { packPointsByExpansion: { a1: 1000 }, packPoints: 1600, collection: {} }, saveCount: 0,
    saveCurrent() { this.saveCount++; } };
  createCraft({ mixed: card }, account, []).call({ render() {} }, card.id);
  assert.equal(account.data.packPointsByExpansion.a1, 0);
  assert.equal(account.data.packPoints, 100);
  assert.equal(account.data.collection.mixed, 1);
}

// Insufficient combined balance must not consume points or add a card.
{
  const card = { id: 'short', name: '不足ケース', rarity: 'UR', catalogRarity: 'UR', setCode: 'a1' };
  const account = { data: { packPointsByExpansion: { a1: 2499 }, packPoints: 0, collection: {} }, saveCount: 0,
    saveCurrent() { this.saveCount++; } };
  const toasts = [];
  createCraft({ short: card }, account, toasts).call({ render() {} }, card.id);
  assert.equal(account.data.packPointsByExpansion.a1, 2499);
  assert.equal(account.data.collection.short, undefined);
  assert.equal(account.saveCount, 0);
  assert.ok(toasts.some(message => message.includes('ポイントが足りません')));
}

console.log('Card point-exchange display and charge prices match for every rarity.');
