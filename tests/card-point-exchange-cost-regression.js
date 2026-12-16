'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchCardPointExchangePricing } = require('../functions/card-point-exchange-pricing.mjs');

const sourceHtml = fs.readFileSync('index.html', 'utf8');
const html = patchCardPointExchangePricing(sourceHtml);
assert.equal(patchCardPointExchangePricing(html), html, 'the shared-point patch must be idempotent');

const helperStart = html.indexOf('    const CARD_POINT_EXCHANGE_COSTS = Object.freeze({');
const helperEnd = html.indexOf('\n\n    /* ==================== 4. カードデータベース', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'the shared pricing helper must be injected before the card catalogue');
const helpers = new Function(
  html.slice(helperStart, helperEnd) +
  '\nreturn { CARD_POINT_EXCHANGE_COSTS, getCardPointExchangeCost };'
)();

const expected = {
  C: 35, U: 70, R: 150, RR: 500, AR: 400,
  SR: 1250, SAR: 1250, IM: 1500, S: 1000, SSR: 1350, UR: 2500
};
assert.deepEqual({ ...helpers.CARD_POINT_EXCHANGE_COSTS }, expected,
  'the shared price table must preserve the exact price for every rarity');

for (const [rarity, cost] of Object.entries(expected)) {
  assert.equal(helpers.getCardPointExchangeCost({ rarity }), cost,
    rarity + ' cards must use the shared price');
  assert.equal(helpers.getCardPointExchangeCost({ catalogRarity: rarity, rarity: 'C' }), cost,
    'catalogRarity must be preferred over fallback rarity for ' + rarity);
}
assert.equal(helpers.getCardPointExchangeCost({ rarity: 'UR', rarityEstimated: true }), 100);
assert.equal(helpers.getCardPointExchangeCost({ rarity: 'UNKNOWN' }), 100);
assert.equal(helpers.getCardPointExchangeCost({}), 35);

const loadStart = html.indexOf('        loaded.packPoints = this.sanitizeCount(loaded.packPoints, 0, Number.MAX_SAFE_INTEGER);');
const loadEnd = html.indexOf('\n        loaded.rating =', loadStart);
assert.ok(loadStart >= 0 && loadEnd > loadStart, 'the account-load migration must be present');
const migrationSource = html.slice(loadStart, loadEnd).replaceAll('this.sanitizeCount', 'sanitizeCount');
const sanitizeCount = (value, fallback = 0, max = 10000000) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : fallback;
const migratePoints = new Function('loaded', 'sanitizeCount', migrationSource);
const legacyAccount = { packPoints: 17, packPointsByExpansion: { a1: 35, b1: 80, A2: 12, 'bad-key': 999, bad: '9' } };
migratePoints(legacyAccount, sanitizeCount);
assert.equal(legacyAccount.packPoints, 144, 'all legacy expansion balances must be added to the former shared balance');
assert.equal(Object.hasOwn(legacyAccount, 'packPointsByExpansion'), false, 'the legacy expansion map must be removed after migration');
const migratedOnce = { ...legacyAccount };
migratePoints(migratedOnce, sanitizeCount);
assert.equal(migratedOnce.packPoints, 144, 'reloading an already migrated account must not duplicate its balance');

assert.ok(html.includes('document.getElementById(\'ui-points\').textContent = this.data.packPoints || 0;'),
  'the header must display one shared point balance');
assert.ok(html.includes('交換 ${getCardPointExchangeCost(c)}P'),
  'the catalogue must display the same canonical price used by card exchange');
assert.ok(!html.includes('const costMap = { C: 35'),
  'the old independent catalogue price map must be removed');
assert.ok(html.includes('accountMgr.data.packPoints = Math.min(Number.MAX_SAFE_INTEGER, (Number(accountMgr.data.packPoints) || 0) + pointsEarned);'),
  'opening any pack must add its points to the shared balance');
assert.ok(!html.includes('accountMgr.data.packPointsByExpansion[sourceSet]'),
  'opening a pack must not create expansion-specific points');

const craftStart = html.indexOf('      craftCard(id) {');
const craftEnd = html.indexOf('\n\n      saveDeck()', craftStart);
assert.ok(craftStart >= 0 && craftEnd > craftStart, 'the real card exchange method must remain present');
const craftSource = html.slice(craftStart, craftEnd);
assert.ok(craftSource.includes('const cost = getCardPointExchangeCost(c);'),
  'the actual exchange must use the same canonical price helper');
assert.ok(craftSource.includes('const balance = Number.isSafeInteger(accountMgr.data.packPoints)'),
  'the actual exchange must use the shared balance');
assert.ok(!craftSource.includes('packPointsByExpansion'),
  'the actual exchange must not consult the selected expansion');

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

for (const [rarity, cost] of Object.entries(expected)) {
  const card = { id: 'card_' + rarity, name: rarity, rarity, catalogRarity: rarity };
  const account = {
    data: { packPoints: cost + 9, collection: {} },
    saveCount: 0,
    saveCurrent() { this.saveCount++; }
  };
  const toasts = [];
  createCraft({ [card.id]: card }, account, toasts).call({ render() {} }, card.id);
  assert.equal(account.data.packPoints, 9, rarity + ' must deduct the exact cost from the shared balance');
  assert.equal(account.data.collection[card.id], 1);
  assert.equal(account.saveCount, 1);
  assert.ok(toasts.some(message => message.includes('交換しました')));
}

{
  const card = { id: 'estimated', name: '推定レアリティ', rarity: 'UR', catalogRarity: 'UR', rarityEstimated: true };
  const account = { data: { packPoints: 125, collection: {} }, saveCount: 0, saveCurrent() { this.saveCount++; } };
  createCraft({ estimated: card }, account, []).call({ render() {} }, card.id);
  assert.equal(account.data.packPoints, 25);
  assert.equal(account.data.collection.estimated, 1);
}

// Points earned from one pack can be spent on a card from another pack.
{
  const card = { id: 'cross-pack', name: '別パックのカード', rarity: 'UR', catalogRarity: 'UR', setCode: 'b1' };
  const account = { data: { packPoints: 2600, collection: {} }, saveCount: 0, saveCurrent() { this.saveCount++; } };
  createCraft({ 'cross-pack': card }, account, []).call({ render() {} }, card.id);
  assert.equal(account.data.packPoints, 100, 'a card can be exchanged using points earned from any pack');
  assert.equal(account.data.collection['cross-pack'], 1);
}

// Insufficient shared balance must not consume points or add a card.
{
  const card = { id: 'short', name: '不足ケース', rarity: 'UR', catalogRarity: 'UR', setCode: 'a1' };
  const account = { data: { packPoints: 2499, collection: {} }, saveCount: 0, saveCurrent() { this.saveCount++; } };
  const toasts = [];
  createCraft({ short: card }, account, toasts).call({ render() {} }, card.id);
  assert.equal(account.data.packPoints, 2499);
  assert.equal(account.data.collection.short, undefined);
  assert.equal(account.saveCount, 0);
  assert.ok(toasts.some(message => message.includes('ポイントが足りません')));
}

console.log('Shared pack-point migration, earning, and card exchange regressions passed.');
