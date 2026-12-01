'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE_URL = process.env.PAGES_BASE_URL || 'https://pokepoke-dx-site.pages.dev';
const TIMEOUT = 45000;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const dataResponses = [];
  const pageErrors = [];

  page.on('response', response => {
    const url = response.url();
    if (url.includes('/api/card-data/a1/collection')) {
      dataResponses.push({
        status: response.status(),
        source: response.headers()['x-card-data-source'] || null,
        url
      });
    }
  });
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    console.log('[pack browser smoke] Loading ' + BASE_URL);
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => {
      try { return !!eval('app') && !!eval('packSystem') && !!eval('accountMgr'); }
      catch { return false; }
    }, null, { timeout: TIMEOUT });

    const before = await page.evaluate(() => {
      const manager = eval('accountMgr');
      manager.data.hourglass = 200;
      manager.data.packPointsByExpansion = manager.data.packPointsByExpansion || {};
      manager.saveCurrent();
      const owned = Object.values(manager.data.collection || {}).reduce(
        (sum, value) => sum + Math.max(0, Number(value) || 0), 0
      );
      return {
        hourglass: Number(manager.data.hourglass) || 0,
        points: Number(manager.data.packPointsByExpansion.a1) || 0,
        owned
      };
    });

    assert.equal(before.hourglass, 200, 'the isolated browser account must have enough test hourglasses');

    // Navigate through the same home-screen button a user would press.
    const homeOpenButton = page.getByRole('button', { name: /拡張パック開封/ }).first();
    await homeOpenButton.click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const screen = document.getElementById('screen-pack');
      return !!screen && !screen.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });

    // Choose the actual Mewtwo pack tile and its one-pack opening button.
    const mewtwoTile = page.locator('#pack-grid .pack-3d')
      .filter({ hasText: '最強の遺伝子 ミュウツー' }).first();
    await mewtwoTile.waitFor({ state: 'visible', timeout: TIMEOUT });
    await mewtwoTile.getByRole('button', { name: /1パック開封/ }).click({ timeout: TIMEOUT });

    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-swipe-stage');
      return !!stage && !stage.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });

    // The pack is opened by the actual tap/click surface, including its 280 ms animation.
    await page.locator('#swipe-pack-box').click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const results = document.getElementById('pack-results');
      const summary = document.getElementById('pack-result-summary')?.textContent || '';
      return !!results && !results.classList.contains('hidden') && summary.includes('1パック(5枚)開封');
    }, null, { timeout: TIMEOUT });

    const after = await page.evaluate(() => {
      const manager = eval('accountMgr');
      const packSystem = eval('packSystem');
      const supplemental = eval('CARD_DATA_SUPPLEMENT');
      const owned = Object.values(manager.data.collection || {}).reduce(
        (sum, value) => sum + Math.max(0, Number(value) || 0), 0
      );
      const cards = eval('CARDS').filter(card => (card.packIds || []).includes('a1_mewtwo'));
      return {
        hourglass: Number(manager.data.hourglass) || 0,
        points: Number(manager.data.packPointsByExpansion.a1) || 0,
        owned,
        pulled: Array.isArray(packSystem.lastPulled) ? packSystem.lastPulled.length : 0,
        pool: cards.length,
        collectionLoaded: supplemental.collectionLoaded.has('a1'),
        summary: document.getElementById('pack-result-summary')?.textContent || '',
        resultCards: document.querySelectorAll('#pack-opening-results-grid > *').length,
        ids: Array.isArray(packSystem.lastPulled) ? packSystem.lastPulled.map(item => item.card?.id) : []
      };
    });

    assert.equal(after.collectionLoaded, true, 'A1 collection shard must be marked loaded after the browser request');
    assert.ok(after.pool >= 126, 'the Mewtwo pack pool must include its 79 exclusive and 47 shared cards; saw ' + after.pool);
    assert.equal(after.pulled, 5, 'one standard booster must produce five cards');
    assert.ok(after.resultCards >= 5, 'five pulled cards must be rendered into the results grid');
    assert.equal(after.hourglass, before.hourglass - 12, 'one pack must spend exactly 12 hourglasses');
    assert.equal(after.points, before.points + 5, 'one pack must award exactly five A1 pack points');
    assert.equal(after.owned, before.owned + 5, 'all five pulled cards must increase owned-card counts');
    assert.ok(after.ids.every(id => typeof id === 'string' && id.length > 0), 'every pulled card must have a real card ID');
    assert.ok(dataResponses.some(response => response.status === 200),
      'the browser must successfully fetch the public A1 collection shard: ' + JSON.stringify(dataResponses));
    assert.deepEqual(pageErrors, [], 'the public app must not throw browser runtime errors: ' + pageErrors.join(' | '));

    console.log('[pack browser smoke] REAL OPEN SUCCESS: ' + JSON.stringify({
      pack: 'a1_mewtwo',
      pool: after.pool,
      pulled: after.pulled,
      rendered: after.resultCards,
      hourglassesSpent: before.hourglass - after.hourglass,
      packPointsEarned: after.points - before.points,
      ownedCardsAdded: after.owned - before.owned,
      dataResponses
    }));
  } catch (error) {
    await page.screenshot({ path: '/tmp/mewtwo-pack-open-failure.png', fullPage: true }).catch(() => {});
    console.error('[pack browser smoke] FAILED: ' + (error?.stack || error));
    const details = await page.evaluate(() => ({
      url: location.href,
      screen: ['screen-home','screen-pack'].map(id => ({
        id, hidden: document.getElementById(id)?.classList.contains('hidden')
      })),
      stages: ['pack-stage','pack-swipe-stage','pack-ten-stage','pack-results'].map(id => ({
        id, hidden: document.getElementById(id)?.classList.contains('hidden')
      })),
      summary: document.getElementById('pack-result-summary')?.textContent || '',
      toast: document.getElementById('modal-result')?.textContent || ''
    })).catch(() => null);
    console.error('[pack browser smoke] State: ' + JSON.stringify({ details, dataResponses, pageErrors }));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
