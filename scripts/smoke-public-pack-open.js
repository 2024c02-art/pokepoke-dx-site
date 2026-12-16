'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE_URL = process.env.PAGES_BASE_URL || 'https://pokepoke-dx-site.pages.dev';
const TIMEOUT = 45000;
const EXPECTED_DEPLOY_COMMIT = String(process.env.PAGES_EXPECTED_COMMIT || '').trim();

async function gotoReadyApp(page, label) {
  const deadline = Date.now() + 240000;
  let last = null;
  while (Date.now() < deadline) {
    const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const runtimeMeta = page.locator('meta[name="pages-runtime-patches"]');
    const runtimeCommit = await runtimeMeta.getAttribute('data-source-commit').catch(() => null);
    const patchVersion = await runtimeMeta.getAttribute('content').catch(() => null);
    last = {
      status: response?.status() ?? null,
      runtimeCommit,
      patchCache: patchVersion || null
    };
    if (response?.status() === 200 && patchVersion === 'static-v1' &&
        (!EXPECTED_DEPLOY_COMMIT || last.runtimeCommit === EXPECTED_DEPLOY_COMMIT)) {
      console.log('[deployment gate] ' + label + ': ' + JSON.stringify(last));
      return response;
    }
    console.log('[deployment gate] ' + label + ' waiting for expected deployment: ' + JSON.stringify(last));
    await page.waitForTimeout(5000);
  }
  throw new Error('Cloudflare Pages did not serve the expected patched commit within four minutes: ' +
    JSON.stringify({ expected: EXPECTED_DEPLOY_COMMIT || '(any patched deployment)', last }));
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const dataResponses = [];
  const pageErrors = [];
  const browserConsoleErrors = [];
  let attackDiagnostic = null;
  page.on('console', message => { if(message.type()==='error') browserConsoleErrors.push(message.text()); });

  page.on('response', response => {
    const url = response.url();
    if (/\/api\/card-data\/(?:a1|a2)\/(?:collection|gameplay)/.test(url)) {
      dataResponses.push({
        status: response.status(),
        source: response.headers()['x-card-data-source'] || null,
        url
      });
    }
  });
  page.on('pageerror', error => pageErrors.push({message:error.message,stack:String(error.stack||'').split('\\n').slice(0,10).join('\\n')}));

  async function openOnePack(tileTitle) {
    const tile = page.locator('#pack-grid .pack-3d').filter({ hasText: tileTitle }).first();
    await tile.waitFor({ state: 'visible', timeout: TIMEOUT });
    await tile.getByRole('button', { name: /1パック開封/ }).click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-swipe-stage');
      return !!stage && !stage.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });
    await page.locator('#swipe-pack-box').click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-reveal-stage');
      const cards = eval('packSystem').revealCards;
      return !!stage && !stage.classList.contains('hidden') && Array.isArray(cards) && cards.length === 5;
    }, null, { timeout: TIMEOUT });
    // The production reveal flow asks the user to flip each card before showing the results grid.
    for (let index = 0; index < 5; index += 1) {
      await page.locator('#pack-reveal-action').click({ timeout: TIMEOUT });
      await page.waitForFunction(expected => Number(eval('packSystem').revealIndex) === expected,
        index, { timeout: TIMEOUT });
      await page.waitForTimeout(650);
    }
    await page.locator('#pack-reveal-action').click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const results = document.getElementById('pack-results');
      const summary = document.getElementById('pack-result-summary')?.textContent || '';
      return !!results && !results.classList.contains('hidden') && summary.includes('1パック(5枚)開封');
    }, null, { timeout: TIMEOUT });
    const layout = await inspectResultGrid();
    assert.equal(layout.overlapPairs.length, 0,
      'the five-card result list must not overlap: ' + JSON.stringify(layout));
    return layout;
  }

  async function openTenPacks(tileTitle) {
    await page.locator('#pack-results').getByRole('button', { name: 'パック一覧へ' }).click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-stage');
      return !!stage && !stage.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });
    const tile = page.locator('#pack-grid .pack-3d').filter({ hasText: tileTitle }).first();
    await tile.waitFor({ state: 'visible', timeout: TIMEOUT });
    await tile.getByRole('button', { name: /10連開封 50枚/ }).click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-ten-stage');
      return !!stage && !stage.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-reveal-stage');
      const system = eval('packSystem');
      return !!stage && !stage.classList.contains('hidden') &&
        system.revealMode === 'bulk' &&
        Array.isArray(system.revealCards) &&
        system.revealCards.length === 50;
    }, null, { timeout: TIMEOUT });
    await page.waitForTimeout(3000);
    const reveal = await page.evaluate(() => ({
      cardCount: document.querySelectorAll('#pack-reveal-grid > .pack-reveal-bulk-card').length,
      rareCards: document.querySelectorAll('#pack-reveal-grid > .pack-reveal-bulk-card--rare').length,
      revealMode: eval('packSystem').revealMode
    }));
    assert.equal(reveal.cardCount, 50, '10-pack reveal must stagger all 50 card faces');
    assert.equal(reveal.revealMode, 'bulk', '10-pack opening must use the bulk reveal mode');
    await page.screenshot({ path: '/tmp/pokepoke-pack-reveal.png', fullPage: true });
    await page.locator('#pack-reveal-action').click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const results = document.getElementById('pack-results');
      const summary = document.getElementById('pack-result-summary')?.textContent || '';
      return !!results && !results.classList.contains('hidden') &&
        summary.includes('10パック(50枚)開封');
    }, null, { timeout: TIMEOUT });
    const layout = await inspectResultGrid();
    assert.equal(layout.resultCards, 50, 'the 10-pack result grid must contain all 50 cards');
    assert.equal(layout.overlapPairs.length, 0,
      'the 50-card result grid must not overlap: ' + JSON.stringify(layout));
    await page.screenshot({ path: '/tmp/pokepoke-pack-results.png', fullPage: true });
    return layout;
  }

  async function inspectResultGrid() {
    return page.evaluate(() => {
      const grid = document.getElementById('pack-opening-results-grid');
      const cards = [...(grid?.children || [])].map(node => node.querySelector('.pk-card')).filter(Boolean);
      const rects = cards.map(card => {
        const rect = card.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
      });
      const overlaps = [];
      for (let i = 0; i < rects.length; i += 1) {
        for (let j = i + 1; j < rects.length; j += 1) {
          const a = rects[i], b = rects[j];
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) overlaps.push([i, j]);
        }
      }
      return {
        summary: document.getElementById('pack-result-summary')?.textContent || '',
        resultCards: grid?.children.length || 0,
        renderedCardText: [...(grid?.children || [])].map(node => (node.textContent || '').trim()).filter(Boolean).length,
        overlapPairs: overlaps,
        gridColumns: grid ? getComputedStyle(grid).gridTemplateColumns : '',
        cardRects: rects.slice(0, 3)
      };
    });
  }

  async function readAccount() {
    return page.evaluate(() => {
      const manager = eval('accountMgr');
      const owned = Object.values(manager.data.collection || {}).reduce(
        (sum, value) => sum + Math.max(0, Number(value) || 0), 0
      );
      return {
        hourglass: Number(manager.data.hourglass) || 0,
        packPoints: Number(manager.data.packPoints) || 0,
        displayedPoints: Number(document.getElementById('ui-points')?.textContent) || 0,
        hasLegacyExpansionPoints: Object.prototype.hasOwnProperty.call(manager.data, 'packPointsByExpansion'),
        owned
      };
    });
  }

  try {
    console.log('[pack browser smoke] Loading ' + BASE_URL);
    const failedRequests = [];
    const documentResponses = [];
    page.on('requestfailed', request => failedRequests.push({
      url: request.url(),
      error: request.failure()?.errorText || 'unknown'
    }));
    page.on('response', response => {
      if (response.request().resourceType() === 'document') {
        documentResponses.push({ url: response.url(), status: response.status(), patchCache: response.headers()['x-pages-html-patch-cache'] || null });
      }
    });

    const documentResponse = await gotoReadyApp(page, 'main pack smoke');
    console.log('[pack browser smoke] Main document HTTP status: ' +
      (documentResponse?.status() ?? 'no response'));
    const initialPage = await page.evaluate(() => ({
      title: document.title,
      url: location.href,
      htmlLength: document.documentElement?.outerHTML?.length || 0,
      homeScreenPresent: !!document.getElementById('screen-home'),
      packScreenPresent: !!document.getElementById('screen-pack'),
      bodyText: (document.body?.innerText || '').slice(0, 700),
      scriptSources: [...document.scripts].map(script => script.src || '(inline)').slice(0, 20)
    }));
    console.log('[pack browser smoke] Initial page: ' + JSON.stringify(initialPage));
    if (!initialPage.homeScreenPresent || !initialPage.packScreenPresent) {
      throw new Error('The browser did not receive the application HTML shell: ' +
        JSON.stringify({ initialPage, documentResponses, failedRequests }));
    }
    await page.waitForFunction(() => {
      try { return !!eval('app') && !!eval('packSystem') && !!eval('accountMgr'); }
      catch { return false; }
    }, null, { timeout: TIMEOUT });
    await page.screenshot({ path: '/tmp/pokepoke-home.png', fullPage: true });
    await page.screenshot({ path: '/tmp/pokepoke-home-viewport.png' });

    await page.evaluate(() => {
      const manager = eval('accountMgr');
      manager.data.hourglass = 200;
      manager.data.packPoints = 0;
      delete manager.data.packPointsByExpansion;
      manager.saveCurrent();
    });
    const before = await readAccount();
    assert.equal(before.hourglass, 200, 'the isolated browser account must have enough test hourglasses');
    assert.equal(before.packPoints, 0, 'the isolated browser account must begin with an empty shared point balance');
    assert.equal(before.hasLegacyExpansionPoints, false, 'the loaded browser account must not retain expansion-specific points');
    assert.equal(before.displayedPoints, before.packPoints, 'the header must display the shared point balance');

    // Use a separate page so the deck-add smoke test below retains its own cold A1 state.
    // Load only the collection catalogue, then open Dragonite before loading its gameplay shard.
    const dragoniteColdContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const dragoniteColdPage = await dragoniteColdContext.newPage();
    try {
      const coldShell = await gotoReadyApp(dragoniteColdPage, 'Dragonite detail cold start');
      assert.equal(coldShell?.status(), 200, 'the isolated Dragonite cold-start page must receive the public app shell');
      await dragoniteColdPage.waitForFunction(() => {
        try { return !!eval('app') && !!eval('CARD_DATA_SUPPLEMENT') && !!eval('ui'); }
        catch { return false; }
      }, null, { timeout: TIMEOUT });
      const dragoniteCollectionSetup = await dragoniteColdPage.evaluate(async () => {
        const supplement = eval('CARD_DATA_SUPPLEMENT');
        await supplement.loadSet('a1', true, false);
        const card = eval('CARDS').find(item => item?.catalogKey === 'A1-185');
        return { exists: !!card, collectionOnly: card?.collectionOnly ?? null, gameplayLoaded: supplement.gameplayLoaded.has('a1') };
      });
      assert.equal(dragoniteCollectionSetup.exists, true, 'A1 collection data must contain the normal Dragonite print');
      assert.equal(dragoniteCollectionSetup.collectionOnly, true, 'the collection-only Dragonite must not yet have gameplay data');
      assert.equal(dragoniteCollectionSetup.gameplayLoaded, false, 'loading collection data alone must not load A1 gameplay');

      const dragoniteFirstView = await dragoniteColdPage.evaluate(() => {
        const supplement = eval('CARD_DATA_SUPPLEMENT');
        const card = eval('CARDS').find(item => item?.catalogKey === 'A1-185');
        const before = {
          collectionOnly: card?.collectionOnly ?? null,
          gameplayLoaded: supplement.gameplayLoaded.has('a1'),
          category: card?.category ?? null,
          setCode: card?.setCode || card?.sourceSet || null
        };
        const modalMethod = eval('ui').openCardModal.toString();
        const modalLoadingWrapperDetected = modalMethod.includes('CARD_DATA_SUPPLEMENT.loadSet(code,false)') &&
          modalMethod.includes('収録カードの数値・ワザ・特性を照合中');
        eval('ui').openCardModal(card);
        return {
          ...before,
          modalLoadingWrapperDetected,
          modalMethodPreview: modalMethod.slice(0, 1100),
          modalVisible: !document.getElementById('modal-card-detail').classList.contains('hidden'),
          loadingNotice: (document.getElementById('toast-container')?.textContent || '').includes('対戦データを確認しています')
        };
      });
      console.log('[Dragonite cold-start modal probe] ' + JSON.stringify({
        responseStatus: coldShell?.status(),
        patchCache: coldShell?.headers()?.['x-pages-html-patch-cache'] || null,
        collectionSetup: dragoniteCollectionSetup,
        firstView: dragoniteFirstView
      }));
      assert.equal(dragoniteFirstView.collectionOnly, true, 'Dragonite first view must begin as a collection-only print');
      assert.equal(dragoniteFirstView.gameplayLoaded, false, 'Dragonite first view must begin before A1 gameplay loads');
      assert.equal(dragoniteFirstView.modalVisible, false, 'the modal must wait rather than show a false unsupported warning');
      assert.equal(dragoniteFirstView.loadingNotice, true, 'the first view must show the gameplay-loading notice');
      await dragoniteColdPage.waitForFunction(() => {
        const supplement = eval('CARD_DATA_SUPPLEMENT');
        const card = eval('CARDS').find(item => item?.catalogKey === 'A1-185');
        const modal = document.getElementById('modal-card-detail');
        const body = document.getElementById('modal-card-body');
        return supplement.gameplayLoaded.has('a1') && card?.collectionOnly === false && !!modal && !modal.classList.contains('hidden') &&
          (body?.textContent || '').includes('りゅうせいぐん') &&
          !(body?.textContent || '').includes('このカードは対戦シミュレーターの効果処理が未対応');
      }, null, { timeout: TIMEOUT });
      const dragoniteFirstViewAfterLoad = await dragoniteColdPage.evaluate(() => {
        const card = eval('CARDS').find(item => item?.catalogKey === 'A1-185');
        const body = document.getElementById('modal-card-body');
        return { collectionOnly: card?.collectionOnly, attack: card?.attacks?.[0]?.jpName || card?.attacks?.[0]?.name,
          attackEffect: body?.textContent?.includes('ランダムに4回') || false,
          unsupportedWarning: body?.textContent?.includes('このカードは対戦シミュレーターの効果処理が未対応') || false,
          incompleteWarning: body?.textContent?.includes('カード詳細に未補完の項目があります') || false,
          verificationStatus: card?.dataVerificationStatus || null,
          verificationIssues: card?.dataVerificationIssues || [],
          verificationMissingFields: card?.dataVerificationMissingFields || [],
          verificationCoverage: card?.dataVerificationCoverage || [] };
      });
      assert.equal(dragoniteFirstViewAfterLoad.collectionOnly, false, 'Dragonite must become deck-eligible after gameplay loads');
      assert.equal(dragoniteFirstViewAfterLoad.attack, 'りゅうせいぐん', 'Dragonite detail must refresh with its Japanese attack');
      assert.equal(dragoniteFirstViewAfterLoad.attackEffect, true, 'Dragonite detail must show the four-hit random damage effect');
      assert.equal(dragoniteFirstViewAfterLoad.unsupportedWarning, false, 'Dragonite must not retain a stale unsupported warning');
      assert.equal(dragoniteFirstViewAfterLoad.incompleteWarning, false, 'Dragonite must not show an incomplete-card-detail warning');
      assert.equal(dragoniteFirstViewAfterLoad.verificationStatus, 'verified', 'Dragonite card detail must be fully verified');
      assert.deepEqual(dragoniteFirstViewAfterLoad.verificationIssues, [], 'Dragonite must have no unresolved verification issues');
      assert.deepEqual(dragoniteFirstViewAfterLoad.verificationMissingFields, [], 'Dragonite must have no missing verification fields');
      assert.deepEqual(dragoniteFirstViewAfterLoad.verificationCoverage, [], 'Dragonite must have no Japanese source-coverage gaps');
    } finally {
      await dragoniteColdContext.close();
    }

    // Exercise the real deck-builder screen with an owned Dragonite and a deliberately pending A1 gameplay shard.
    const dragoniteDeckContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const dragoniteDeckPage = await dragoniteDeckContext.newPage();
    try {
      const deckShell = await gotoReadyApp(dragoniteDeckPage, 'Dragonite deck-builder cold start');
      assert.equal(deckShell?.status(), 200, 'the Dragonite deck-builder test must receive the public app shell');
      await dragoniteDeckPage.waitForFunction(() => {
        try { return !!eval('app') && !!eval('CARD_DATA_SUPPLEMENT') && !!eval('accountMgr'); }
        catch { return false; }
      }, null, { timeout: TIMEOUT });

      const coldDeckSetup = await dragoniteDeckPage.evaluate(async () => {
        const supplement = eval('CARD_DATA_SUPPLEMENT');
        await supplement.loadSet('a1', true, false);
        const card = eval('CARDS').find(item => item?.catalogKey === 'A1-185');
        if (!card) throw new Error('The A1 collection catalogue must contain Dragonite before gameplay loading.');
        const manager = eval('accountMgr');
        manager.data.collection = manager.data.collection || {};
        manager.data.collection[card.id] = Math.max(1, Number(manager.data.collection[card.id]) || 0);
        manager.saveCurrent();
        // Keep the page in the same cold-start state a user can encounter while the other shards load.
        supplement.loadAllGameplay = () => new Promise(() => {});
        return {
          cardId: card.id,
          collectionOnly: card.collectionOnly,
          gameplayLoaded: supplement.gameplayLoaded.has('a1'),
          owned: manager.data.collection[card.id]
        };
      });
      assert.equal(coldDeckSetup.collectionOnly, true, 'Dragonite must begin as a collection-only catalogue entry');
      assert.equal(coldDeckSetup.gameplayLoaded, false, 'the A1 gameplay shard must still be pending when the builder opens');
      assert.ok(coldDeckSetup.owned > 0, 'the isolated browser account must own the tested Dragonite print');

      await dragoniteDeckPage.getByRole('button', { name: '20枚デッキ編成' }).click({ timeout: TIMEOUT });
      await dragoniteDeckPage.locator('#deck-search').fill('カイリュー');
      await dragoniteDeckPage.evaluate(() => {
        const builder = eval('deckBuilder');
        builder.tempDeck = [];
        builder.render();
      });

      const addButton = dragoniteDeckPage.locator('#pool-grid button[onclick*="deckBuilder.addCard"]');
      await addButton.waitFor({ state: 'visible', timeout: TIMEOUT });
      const dragoniteListState = await dragoniteDeckPage.evaluate(cardId => {
        const card = eval('CARDS').find(item => item?.id === cardId);
        return {
          visibleText: document.getElementById('pool-grid')?.innerText || '',
          buttonCount: document.querySelectorAll('#pool-grid button[onclick*="deckBuilder.addCard"]').length,
          collectionOnly: card?.collectionOnly ?? null,
          gameplayLoaded: eval('CARD_DATA_SUPPLEMENT').gameplayLoaded.has('a1')
        };
      }, coldDeckSetup.cardId);
      assert.match(dragoniteListState.visibleText, /カイリュー/,
        'the owned Dragonite must be visible in the real builder list while A1 gameplay is pending');
      assert.equal(dragoniteListState.buttonCount, 1,
        'the visible Dragonite must have its normal deck-add control');
      assert.equal(dragoniteListState.collectionOnly, true,
        'the UI must not prematurely claim that the card is playable before gameplay is loaded');
      assert.equal(dragoniteListState.gameplayLoaded, false,
        'the visibility check must run before the gameplay shard resolves');

      await addButton.click({ timeout: TIMEOUT });
      await dragoniteDeckPage.waitForFunction(cardId => {
        const builder = eval('deckBuilder');
        const card = eval('CARD_MAP')[cardId];
        return builder.tempDeck.includes(cardId) &&
          card?.collectionOnly === false &&
          eval('CARD_DATA_SUPPLEMENT').gameplayLoaded.has('a1');
      }, coldDeckSetup.cardId, { timeout: TIMEOUT });
      const dragoniteRealUIResult = await dragoniteDeckPage.evaluate(cardId => ({
        inDeck: eval('deckBuilder').tempDeck.includes(cardId),
        collectionOnly: eval('CARD_MAP')[cardId]?.collectionOnly ?? null,
        gameplayLoaded: eval('CARD_DATA_SUPPLEMENT').gameplayLoaded.has('a1'),
        deckCount: eval('deckBuilder').tempDeck.length
      }), coldDeckSetup.cardId);
      assert.equal(dragoniteRealUIResult.inDeck, true,
        'clicking the real Dragonite plus button must add it after the A1 gameplay shard loads');
      assert.equal(dragoniteRealUIResult.collectionOnly, false,
        'the real deck-builder path must reclassify the sourced, supported Dragonite');
      console.log('[Dragonite deck UI smoke] SUCCESS: ' + JSON.stringify({ coldDeckSetup, dragoniteListState, dragoniteRealUIResult }));
    } finally {
      await dragoniteDeckContext.close();
    }

    // Reproduce an immediate deck-add click before the selected card's gameplay shard is loaded.
    const dragoniteLazyRegistration = await page.evaluate(async () => {
      const supplement = eval('CARD_DATA_SUPPLEMENT');
      const builder = eval('deckBuilder');
      const manager = eval('accountMgr');
      const cards = eval('CARDS');
      const originalDeck = [...(builder.tempDeck || [])];
      const originalEnergy = [...(builder.tempEnergies || ['Fire'])];
      const a1LoadedBeforeClick = supplement.gameplayLoaded.has('a1');
      const results = [];
      try {
        builder.tempDeck = [];
        for (const printId of ['A1-185', 'A1-244']) {
          const card = cards.find(item => item?.catalogKey === printId);
          if (!card) throw new Error('Dragonite print is missing before gameplay loading: ' + printId);
          const hadOwnedEntry = Object.prototype.hasOwnProperty.call(manager.data.collection, card.id);
          const previousOwned = manager.data.collection[card.id];
          manager.data.collection[card.id] = Math.max(1, Number(previousOwned) || 0);
          await builder.addCard(card.id);
          results.push({
            printId,
            collectionOnly: card.collectionOnly,
            added: builder.tempDeck.includes(card.id),
            gameplayLoaded: supplement.gameplayLoaded.has('a1')
          });
          if (hadOwnedEntry) manager.data.collection[card.id] = previousOwned;
          else delete manager.data.collection[card.id];
        }
      } finally {
        builder.tempDeck = originalDeck;
        builder.tempEnergies = originalEnergy;
        builder.render();
      }
      return {a1LoadedBeforeClick,results};
    });
    assert.equal(dragoniteLazyRegistration.a1LoadedBeforeClick, false,
      'the lazy-registration test must begin before A1 gameplay has been loaded');
    assert.ok(dragoniteLazyRegistration.results.length === 2 &&
      dragoniteLazyRegistration.results.every(card => card.collectionOnly === false && card.added && card.gameplayLoaded),
      'an immediate deck-add click must wait for gameplay data and accept both supported Dragonite prints: ' +
      JSON.stringify(dragoniteLazyRegistration));

    // Load every expansion used by the Game8 Ilima deck and add the exact 20-card list in the real builder.
    const ilimaDeckContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const ilimaDeckPage = await ilimaDeckContext.newPage();
    try {
      const deckShell = await gotoReadyApp(ilimaDeckPage, 'Game8 Ilima deck registration');
      assert.equal(deckShell?.status(), 200, 'the Ilima deck test must receive the public app shell');
      await ilimaDeckPage.getByRole('button', { name: '20枚デッキ編成' }).click({ timeout: TIMEOUT });
      await ilimaDeckPage.waitForFunction(() => !!document.getElementById('pool-grid'), null, { timeout: TIMEOUT });

      const ilimaDeckResult = await ilimaDeckPage.evaluate(async () => {
        const supplement = eval('CARD_DATA_SUPPLEMENT');
        for (const setCode of ['a1', 'a2', 'a2a', 'a2b', 'a3']) {
          await supplement.loadSet(setCode, false);
        }
        const cards = eval('CARDS');
        const builder = eval('deckBuilder');
        const manager = eval('accountMgr');
        const rareCandyChecker = eval('isRareCandyCard');
        const recipe = [
          { printId:'A1-211', count:2, name:'カビゴン' },
          { printId:'A1-183', count:2, name:'ミニリュウ' },
          { printId:'A1-185', count:2, name:'カイリュー' },
          { printId:'A2b-035', count:1, name:'ギラティナex' },
          { printId:'A3-066', count:1, name:'オドリドリ' },
          { printId:'A2a-072', count:1, name:'カイ', effect:'t_kai' },
          { printId:'A2b-069', count:1, name:'ナンジャモ', effect:'t_iono' },
          { printId:'A3-149', count:2, name:'イリマ', effect:'t_ilima' },
          { cardId:'t_prof_research', count:2, name:'博士の研究' },
          { printId:'A2-147', count:2, name:'大きなマント', effect:'t_giant_cape' },
          { cardId:'t_pokeball', count:2, name:'モンスターボール' },
          { printId:'A3-144', count:2, name:'ふしぎなアメ', rareCandy:true }
        ];
        const originalDeck = [...(builder.tempDeck || [])];
        const originalEnergy = [...(builder.tempEnergies || ['Fire'])];
        const originalName = builder.tempName;
        const oldCollection = new Map();
        const resolve = item => item.cardId
          ? cards.find(card => card?.id === item.cardId) || null
          : cards.find(card => String(card?.catalogKey || '').toUpperCase() === item.printId.toUpperCase()) || null;
        const items = recipe.map(item => {
          const card = resolve(item);
          if (!card) throw new Error('Required Game8 deck card is missing: ' + (item.printId || item.cardId));
          if (!oldCollection.has(card.id)) {
            oldCollection.set(card.id, {
              exists: Object.prototype.hasOwnProperty.call(manager.data.collection, card.id),
              value: manager.data.collection[card.id]
            });
          }
          return {
            ...item, id:card.id, category:card.category, subType:card.subType || null,
            collectionOnly:!!card.collectionOnly, gameplayReusedFromPrint:card.gameplayReusedFromPrint || null,
            effectId:card.playableEffectCardId || null,
            dataVerificationStatus:card.dataVerificationStatus || null,
            conflicts:card.dataVerificationConflicts || [],
            attacks:(card.attacks || []).map(attack => ({
              name:attack.jpName || attack.name, costComplete:attack.costComplete === true,
              unsupported:!!attack.unsupportedEffect, damage:attack.damageLabel || '',
              hasGenericEffect:!!attack.genericEffect
            })),
            abilitySupported:!card.ability || !!card.ability.genericEffect,
            rareCandyExpected:!!item.rareCandy,
            rareCandyRecognized:!!item.rareCandy && rareCandyChecker(card)
          };
        });
        try {
          builder.tempDeck = [];
          for (const item of items) {
            if (item.collectionOnly) throw new Error(item.name + ' is still marked collection-only: ' + JSON.stringify(item));
            if (item.effect && item.effectId !== item.effect) {
              throw new Error(item.name + ' is missing its runtime effect alias: ' + JSON.stringify(item));
            }
            if (item.rareCandyExpected && !item.rareCandyRecognized) throw new Error('Rare Candy handler is not recognized');
            if (item.category === 'Pokemon') {
              const card = cards.find(entry => entry.id === item.id);
              if (!card.attacks?.length || card.attacks.some(attack =>
                !attack || attack.costComplete !== true || attack.unsupportedEffect ||
                (!String(attack.damageLabel ?? '').trim() && !attack.genericEffect))) {
                throw new Error(item.name + ' has an unimplemented attack or Energy cost: ' + JSON.stringify(item));
              }
              if (!item.abilitySupported) throw new Error(item.name + ' has an unimplemented Ability');
              if (item.conflicts.length) throw new Error(item.name + ' has conflicting gameplay fields: ' + item.conflicts.join(','));
            }
            manager.data.collection[item.id] = item.count;
            for (let copy=0; copy<item.count; copy++) await builder.addCard(item.id);
          }
          const ownershipIssues = builder.getOwnershipIssues(builder.tempDeck);
          const deck = [...builder.tempDeck];
          builder.tempName = 'Game8 イリマデッキ smoke';
          if (deck.length !== 20) throw new Error('Expected 20 cards but added ' + deck.length);
          if (ownershipIssues.length) throw new Error('Deck builder reports ownership/availability issues: ' + JSON.stringify(ownershipIssues));
          builder.saveDeck();
          const saved = manager.data.decks[manager.data.activeDeckSlot || 0];
          if (saved.cards.length !== 20) throw new Error('Saved deck does not contain 20 cards');
          return {
            setsLoaded:['a1','a2','a2a','a2b','a3'].every(code => supplement.gameplayLoaded.has(code)),
            cards:items, added:deck.length, ownershipIssues, savedDeckCount:saved.cards.length,
            exactCounts:recipe.map(item => ({name:item.name,count:deck.filter(id=>id===resolve(item).id).length}))
          };
        } finally {
          for (const [id,entry] of oldCollection) {
            if (entry.exists) manager.data.collection[id]=entry.value;
            else delete manager.data.collection[id];
          }
          builder.tempDeck = originalDeck;
          builder.tempEnergies = originalEnergy;
          builder.tempName = originalName;
          builder.render();
        }
      });
      assert.equal(ilimaDeckResult.setsLoaded, true, 'all Game8 deck expansion gameplay shards must load');
      assert.equal(ilimaDeckResult.added, 20, 'the exact Game8 Ilima deck must add 20 cards');
      assert.equal(ilimaDeckResult.savedDeckCount, 20, 'the 20-card Ilima deck must save successfully');
      assert.deepEqual(ilimaDeckResult.ownershipIssues, [], 'all 20 deck cards must pass the real deck ownership/playability check');
      assert.ok(ilimaDeckResult.cards.every(card => !card.collectionOnly),
        'every card in the Game8 Ilima deck must be available to the real deck builder: ' + JSON.stringify(ilimaDeckResult.cards));
      console.log('[Game8 Ilima deck UI smoke] SUCCESS: ' + JSON.stringify(ilimaDeckResult));
    } finally {
      await ilimaDeckContext.close();
    }

    // Navigate through the same home-screen button a user would press.
    await page.getByRole('button', { name: /拡張パック開封/ }).first().click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const screen = document.getElementById('screen-pack');
      return !!screen && !screen.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });

    // Verify the in-pack catalogue before opening: the public collection list must render cards.
    const mewtwoTile = page.locator('#pack-grid .pack-3d').filter({ hasText: '最強の遺伝子 ミュウツー' }).first();
    await mewtwoTile.getByRole('button', { name: /収録カードを見る/ }).click({ timeout: TIMEOUT });
    // The catalogue modal must show a visible loading state immediately.
    await page.waitForFunction(() => {
      const modal = document.getElementById('modal-pack-cards');
      const grid = document.getElementById('game-pack-cards-grid');
      return !!modal && !modal.classList.contains('hidden') &&
        !!grid && grid.querySelectorAll(':scope > div').length > 0;
    }, null, { timeout: 10000 });
    await page.waitForFunction(() => {
      const modal = document.getElementById('modal-pack-cards');
      const grid = document.getElementById('game-pack-cards-grid');
      const title = document.getElementById('pack-cards-title')?.textContent || '';
      return !!modal && !modal.classList.contains('hidden') &&
        !!grid && /収録カード/.test(title) &&
        grid.querySelectorAll(':scope > div').length > 0 &&
        !grid.textContent.includes('読み込み中');
    }, null, { timeout: TIMEOUT });
    const catalogue = await page.evaluate(() => ({
      title: document.getElementById('pack-cards-title')?.textContent || '',
      count: document.getElementById('pack-cards-count')?.textContent || '',
      renderedEntries: document.getElementById('game-pack-cards-grid')?.querySelectorAll(':scope > div').length || 0,
      hasJapaneseNames: /ミュウ|フシギ|ヒトカゲ|ゼニガメ/.test(
        document.getElementById('game-pack-cards-grid')?.textContent || ''
      )
    }));
    assert.match(catalogue.title, /収録カード/,
      'the Mewtwo pack catalogue must open with its pack-specific title');
    assert.ok(catalogue.renderedEntries > 0,
      'the Mewtwo pack catalogue must render card entries: ' + JSON.stringify(catalogue));
    assert.ok(catalogue.hasJapaneseNames,
      'the Mewtwo pack catalogue must render Japanese card names: ' + JSON.stringify(catalogue));
    await page.locator('#modal-pack-cards').getByRole('button', { name: '閉じる' }).click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const modal = document.getElementById('modal-pack-cards');
      return !!modal && modal.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });

    // First, verify the Mewtwo pack in A1.
    const mewtwo = await openOnePack('最強の遺伝子 ミュウツー');
    const afterMewtwo = await readAccount();
    assert.equal(mewtwo.resultCards, 5, 'Mewtwo pack must render exactly five card results');
    assert.equal(mewtwo.renderedCardText, 5, 'all Mewtwo result cards must show visible information');
    assert.equal(afterMewtwo.hourglass, before.hourglass - 12, 'Mewtwo pack must spend 12 hourglasses');
    assert.equal(afterMewtwo.packPoints, before.packPoints + 5, 'Mewtwo pack must award five shared exchange points');
    assert.equal(afterMewtwo.hasLegacyExpansionPoints, false, 'opening a pack must not recreate an expansion-specific point map');
    assert.equal(afterMewtwo.displayedPoints, afterMewtwo.packPoints, 'the header must show the updated shared point balance');
    assert.equal(afterMewtwo.owned, before.owned + 5, 'Mewtwo pack must add five owned cards');

    // Return to the pack grid and verify a different pack contributes to the same shared balance.
    await page.locator('#pack-results').getByRole('button', { name: 'パック一覧へ' }).click({ timeout: TIMEOUT });
    await page.waitForFunction(() => {
      const stage = document.getElementById('pack-stage');
      return !!stage && !stage.classList.contains('hidden');
    }, null, { timeout: TIMEOUT });

    const palkia = await openOnePack('時空の激闘 パルキア');
    const afterPalkia = await readAccount();
    const palkiaTenPack = await openTenPacks('時空の激闘 パルキア');
    const afterPalkiaTenPack = await readAccount();

    // Regression-check both normal Dragonite prints against the deployed, patched A1 gameplay loader.
    const dragonitePlayability = await page.evaluate(async () => {
      const supplement = eval('CARD_DATA_SUPPLEMENT');
      await supplement.loadSet('a1', false, true);
      const cards = eval('CARDS');
      return ['A1-185', 'A1-244'].map(printId => {
        const card = cards.find(item => item?.catalogKey === printId) || null;
        const attack = card?.attacks?.[0] || null;
        return {
          printId,
          cardId: card?.id || null,
          name: card?.jpName || card?.name || null,
          collectionOnly: card?.collectionOnly ?? null,
          stage: card?.stage || null,
          hp: card?.hp ?? null,
          dataVerificationStatus: card?.dataVerificationStatus || null,
          dataVerificationConflicts: card?.dataVerificationConflicts || [],
          dataVerificationMissingFields: card?.dataVerificationMissingFields || [],
          attackName: attack?.jpName || attack?.name || null,
          attackCost: attack?.cost || [],
          costComplete: attack?.costComplete ?? null,
          unsupportedEffect: attack?.unsupportedEffect ?? null,
          genericEffect: attack?.genericEffect || null,
          attackText: attack?.text || null,
          gameplayLoaded: supplement.gameplayLoaded.has('a1')
        };
      });
    });
    assert.equal(dragonitePlayability.length, 2, 'both normal Dragonite prints must be checked');
    assert.ok(dragonitePlayability.every(card => card.collectionOnly === false),
      'both normal Dragonite prints must be eligible for deck registration after A1 gameplay loads: ' +
      JSON.stringify(dragonitePlayability));
    assert.ok(dragonitePlayability.every(card => card.costComplete === true && !card.unsupportedEffect &&
      card.genericEffect?.randomOpponentPokemonDamage === 50 &&
      card.genericEffect?.randomOpponentPokemonDamageCount === 4),
      'both normal Dragonite prints must have a fully parsed Draco Meteor effect and Energy cost: ' +
      JSON.stringify(dragonitePlayability));

    // Exercise the real deck-builder insertion guard for each verified owned print.
    const dragoniteRegistration = await page.evaluate(() => {
      const builder = eval('deckBuilder');
      const manager = eval('accountMgr');
      const cards = eval('CARDS');
      const originalDeck = [...(builder.tempDeck || [])];
      const results = [];
      try {
        for (const printId of ['A1-185', 'A1-244']) {
          const card = cards.find(item => item?.catalogKey === printId);
          if (!card) throw new Error('Dragonite print is missing from the catalogue: ' + printId);
          const hadOwnedEntry = Object.prototype.hasOwnProperty.call(manager.data.collection, card.id);
          const previousOwned = manager.data.collection[card.id];
          manager.data.collection[card.id] = Math.max(1, Number(previousOwned) || 0);
          builder.tempDeck = [];
          builder.addCard(card.id);
          results.push({
            printId,
            cardId: card.id,
            collectionOnly: card.collectionOnly,
            added: builder.tempDeck.includes(card.id)
          });
          if (hadOwnedEntry) manager.data.collection[card.id] = previousOwned;
          else delete manager.data.collection[card.id];
        }
      } finally {
        builder.tempDeck = originalDeck;
        builder.render();
      }
      return results;
    });
    assert.equal(dragoniteRegistration.length, 2, 'both normal Dragonite deck insertions must be exercised');
    assert.ok(dragoniteRegistration.every(card => card.collectionOnly === false && card.added),
      'the actual deck-builder addCard path must accept both owned Dragonite prints: ' +
      JSON.stringify(dragoniteRegistration));
    assert.equal(palkia.resultCards, 5, 'Palkia pack must render exactly five card results');
    assert.equal(palkia.renderedCardText, 5, 'all Palkia result cards must show visible information');
    assert.equal(afterPalkia.hourglass, before.hourglass - 24, 'both packs must spend 24 hourglasses');
    assert.equal(afterPalkia.packPoints, before.packPoints + 10, 'Mewtwo and Palkia packs must contribute to one shared point balance');
    assert.equal(afterPalkia.hasLegacyExpansionPoints, false, 'opening a different pack must not create expansion-specific points');
    assert.equal(afterPalkia.displayedPoints, afterPalkia.packPoints, 'the header must continue displaying the shared point balance');
    assert.equal(afterPalkia.owned, before.owned + 10, 'both packs must add ten owned cards');
    assert.equal(palkiaTenPack.resultCards, 50, 'Palkia 10-pack opening must reveal exactly 50 cards');
    assert.equal(palkiaTenPack.renderedCardText, 50, 'all 50 Palkia 10-pack cards must show visible information');
    assert.equal(afterPalkiaTenPack.hourglass, afterPalkia.hourglass - 120, '10-pack opening must spend 120 additional hourglasses');
    assert.equal(afterPalkiaTenPack.packPoints, afterPalkia.packPoints + 50, '10-pack opening must award 50 additional shared exchange points');
    assert.equal(afterPalkiaTenPack.hasLegacyExpansionPoints, false, '10-pack opening must not create an expansion-specific point map');
    assert.equal(afterPalkiaTenPack.displayedPoints, afterPalkiaTenPack.packPoints, 'the header must show all 50 additional shared points');
    assert.equal(afterPalkiaTenPack.owned, afterPalkia.owned + 50, '10-pack opening must add 50 additional owned cards');

    assert.ok(dataResponses.some(response =>
      response.status === 200 && response.url.includes('/api/card-data/a1/collection')),
      'the browser must successfully fetch the public A1 collection shard: ' + JSON.stringify(dataResponses));
    assert.ok(dataResponses.some(response =>
      response.status === 200 && response.url.includes('/api/card-data/a2/collection')),
      'the browser must successfully fetch the public A2 collection shard: ' + JSON.stringify(dataResponses));
    assert.deepEqual(pageErrors, [], 'the public app must not throw browser runtime errors: ' + pageErrors.join(' | '));

    // Verify that two selected Energy types survive deck lookup and render in every real UI surface.
    const dualEnergyUI = await page.evaluate(() => {
      const manager = eval('accountMgr');
      const slot = Number(manager.data.activeDeckSlot) || 0;
      if (!manager.data.decks?.[slot]?.cards?.length) throw new Error('No active deck is available for the dual-Energy browser check');
      manager.data.decks[slot].energies = ['Water', 'Lightning'];
      manager.saveCurrent();
      manager.refreshUI();
      const homeCandidates = document.querySelectorAll('#home-deck-energies svg').length;
      const lobbyCandidates = document.querySelectorAll('#lobby-active-deck-energies svg').length;
      const simulator = eval('battle');
      simulator.startBattle({ mode: 'cpu' });
      return {
        savedEnergyTypes: [...manager.getActiveDeck().energies],
        homeCandidates,
        lobbyCandidates,
        battleEnergyTypes: [...simulator.p.energyTypes],
        battleCandidates: document.querySelectorAll('#battle-energy-type-pool svg').length,
        nextGeneratedEnergy: simulator.p.nextEnergy
      };
    });
    assert.deepEqual(dualEnergyUI.savedEnergyTypes, ['Water', 'Lightning'],
      'the saved active deck must retain both selected Energy types');
    assert.equal(dualEnergyUI.homeCandidates, 2, 'the Home screen must show both Energy candidates');
    assert.equal(dualEnergyUI.lobbyCandidates, 2, 'the online lobby must show both Energy candidates');
    assert.deepEqual(dualEnergyUI.battleEnergyTypes, ['Water', 'Lightning'],
      'battle initialization must receive both Energy types');
    assert.equal(dualEnergyUI.battleCandidates, 2, 'the battle Energy Zone must show both candidate icons');
    assert.ok(['Water', 'Lightning'].includes(dualEnergyUI.nextGeneratedEnergy),
      'the next generated Energy must be randomly selected from the two saved types');

    // Exercise the actual UI button and battle.attack() against a deterministic test board.
    const battleAttack = await page.evaluate(async () => {
      const simulator = eval('battle');
      const manager = eval('accountMgr');
      const deck = manager.getActiveDeck();
      // Use a deterministic sourced card pair from the loaded catalogue rather than assuming
      // the user's active deck contains a plain-damage Basic Pokémon.
      const catalogueCards = eval('CARDS');
      const attacker = catalogueCards.find(card =>
        card?.category === 'Pokemon' &&
        card.stage === 'Basic' &&
        Array.isArray(card.attacks) &&
        card.attacks[0] &&
        Number(card.attacks[0].damage) > 0 &&
        Array.isArray(card.attacks[0].cost) &&
        card.attacks[0].cost.length > 0 &&
        !card.attacks[0].unsupportedEffect &&
        !card.attacks[0].genericEffect &&
        !card.attacks[0].fx &&
        !String(card.attacks[0].text || '').trim()
      );
      if (!attacker) throw new Error('The loaded catalogue has no Basic Pokémon with a plain damage attack.');
      const attack = attacker.attacks[0];
      const defender = catalogueCards.find(card =>
        card?.category === 'Pokemon' && card.id !== attacker.id
      );
      if (!defender) throw new Error('The loaded catalogue has no second Pokémon for the browser check.');
      await simulator.loadBattleDeckGameplay([...new Set([...deck.cards, attacker.id, defender.id])], simulator.sessionId);

      // Invalidate delayed CPU work from the preceding simulator setup and keep this as a local-only turn.
      simulator.sessionId++;
      simulator.isOnlineP2P = true;
      simulator.pendingBattleCardLoads?.clear();
      simulator.pendingSelfKO = false;
      simulator.pendingRareCandy = false;
      simulator.pendingGenomeAttack = null;
      simulator.pendingAttackChoice = null;
      simulator.pendingRetreat = null;
      simulator.pendingGustChoice = null;
      simulator.pendingRemoteChoice = null;
      simulator.actionLocked = false;
      simulator.p.active = simulator.createInst(attacker.id, 0);
      simulator.p.active.energies = [...attack.cost];
      simulator.p.active.status = null;
      simulator.p.bench = [];
      simulator.p.points = 0;
      simulator.o.active = simulator.createInst(defender.id, 0);
      simulator.o.active.hp = 999;
      simulator.o.active.maxHp = 999;
      simulator.o.active.status = null;
      simulator.o.bench = [];
      simulator.o.points = 0;
      simulator.phase = 'play';
      simulator.turn = 2;
      simulator.currentSide = 'player';
      simulator.isFirstTurnPlayer = true;
      simulator.over = false;
      simulator.promotionModalOpen = false;

      if (typeof simulator.getAttackAvailability !== 'function') {
        throw new Error('The deployed page is missing the shared attack-availability method.');
      }
      const attackSource = simulator.attack.toString();
      const geUseAt = attackSource.indexOf('ge.discardOpponentActiveToolsBeforeDamage');
      const geTokens = [];
      for(let at=attackSource.indexOf('ge');at>=0;at=attackSource.indexOf('ge',at+2)){
        const before=at===0?'':attackSource[at-1],after=attackSource[at+2]||'';
        if(!/[A-Za-z0-9_$]/.test(before)&&!/[A-Za-z0-9_$]/.test(after))geTokens.push(at);
      }
      const geDeclarations = [];
      for(const token of ['const ge=','let ge=','var ge=']){
        for(let at=attackSource.indexOf(token);at>=0;at=attackSource.indexOf(token,at+token.length))geDeclarations.push(at+token.indexOf('ge'));
      }
      geDeclarations.sort((a,b)=>a-b);
      const runtimePatchProbe = {
        htmlMarker: document.documentElement.outerHTML.includes('battle attack state unification patch v2'),
        attackMethodHasGeDeclaration: attackSource.includes('const ge=atk.genericEffect||{};'),
        geUseAt,
        geDeclarations,
        geTokens,
        tokensBeforeFirstDeclaration: geTokens.filter(index => !geDeclarations.length || index < geDeclarations[0]).map(index =>
          attackSource.slice(Math.max(0,index-100),Math.min(attackSource.length,index+160))),
        geUseSnippet: geUseAt >= 0 ? attackSource.slice(Math.max(0,geUseAt-650),geUseAt+950) : attackSource.slice(0,1200)
      };
      const availability = simulator.getAttackAvailability('player', simulator.p.active, attack);
      if (!availability.ok) throw new Error('The prepared attack is not available: ' + availability.reason);
      simulator.render();

      const actionsHtml =
        '<button id="smoke-attack-button" onclick="battle.attack(&quot;player&quot;,0);ui.closeCardModal()">ワザを使う</button>';
      eval('ui').openCardModal(attacker, actionsHtml);
      // Keep the real card-detail modal and action button available even if an asynchronous card lookup
      // replaces the initial modal contents while the smoke test is running.
      const modal = document.getElementById('modal-card-detail');
      const actions = document.getElementById('modal-card-actions');
      if (!modal || !actions) throw new Error('The battle card-detail modal is missing.');
      if (!actions.querySelector('#smoke-attack-button')) actions.innerHTML = actionsHtml;
      modal.classList.remove('hidden');

      return {
        attackerId: attacker.id,
        attackerName: attacker.jpName || attacker.name,
        attackName: attack.name,
        attackDamage: Number(attack.damage),
        attackCost: [...attack.cost],
        availability,
        runtimePatchProbe,
        defenderId: defender.id,
        defenderName: defender.jpName || defender.name,
        defenderHpBefore: simulator.o.active.hp
      };
    });
    attackDiagnostic = battleAttack.runtimePatchProbe;
    const liveAttackButton = page.locator('#smoke-attack-button');
    await liveAttackButton.waitFor({ state: 'visible', timeout: TIMEOUT });
    const liveAttackButtonState = await liveAttackButton.evaluate(button => ({
      text: (button.textContent || '').trim(),
      disabled: !!button.disabled
    }));
    assert.equal(liveAttackButtonState.disabled, false,
      'a properly prepared active Pokémon must have an enabled attack button: ' +
      JSON.stringify({ battleAttack, liveAttackButtonState }));
    await liveAttackButton.click({ timeout: TIMEOUT });
    await page.waitForFunction(
      beforeHp => {
        const simulator = eval('battle');
        return !!simulator.o?.active && Number(simulator.o.active.hp) < beforeHp;
      },
      battleAttack.defenderHpBefore,
      { timeout: TIMEOUT }
    );
    const battleAttackResult = await page.evaluate(() => ({
      defenderHpAfter: eval('battle').o.active.hp,
      currentSide: eval('battle').currentSide,
      recentLog: (eval('battle').logs || []).slice(0, 3)
    }));

    assert.ok(battleAttackResult.defenderHpAfter < battleAttack.defenderHpBefore,
      'clicking the real attack button must reduce the opposing Active Pokémon HP: ' +
      JSON.stringify({ battleAttack, battleAttackResult }));

    console.log('[pack browser smoke] REAL OPEN SUCCESS: ' + JSON.stringify({
      packs: [
        { id: 'a1_mewtwo', rendered: mewtwo.resultCards, sharedPointsEarned: afterMewtwo.packPoints - before.packPoints },
        { id: 'a2_palkia', rendered: palkia.resultCards, cumulativeSharedPointsEarned: afterPalkia.packPoints - before.packPoints },
        { id: 'a2_palkia_ten_pack', rendered: palkiaTenPack.resultCards, additionalSharedPointsEarned: afterPalkiaTenPack.packPoints - afterPalkia.packPoints }
      ],
      hourglassesSpent: before.hourglass - afterPalkiaTenPack.hourglass,
      ownedCardsAdded: afterPalkiaTenPack.owned - before.owned,
      dragonitePlayability,
      dragoniteRegistration,
      dualEnergyUI,
      battleAttack: { ...battleAttack, ...battleAttackResult, attackButton: liveAttackButtonState },
      dataResponses,
      documentResponses
    }));
  } catch (error) {
    await page.screenshot({ path: '/tmp/multi-pack-open-failure.png', fullPage: true }).catch(() => {});
    console.error('[pack browser smoke] FAILED: ' + (error?.stack || error));
    const details = await page.evaluate(() => ({
      url: location.href,
      screen: ['screen-home','screen-pack'].map(id => ({
        id, hidden: document.getElementById(id)?.classList.contains('hidden')
      })),
      stages: ['pack-stage','pack-swipe-stage','pack-ten-stage','pack-reveal-stage','pack-results'].map(id => ({
        id, hidden: document.getElementById(id)?.classList.contains('hidden')
      })),
      summary: document.getElementById('pack-result-summary')?.textContent || '',
      catalogueModalHidden: document.getElementById('modal-pack-cards')?.classList.contains('hidden') ?? null,
      catalogueCount: document.getElementById('pack-cards-count')?.textContent || '',
      catalogueGridText: document.getElementById('game-pack-cards-grid')?.innerText?.slice(0,500) || '',
      toast: document.getElementById('modal-result')?.textContent || '',
      title: document.title,
      bodyText: (document.body?.innerText || '').slice(0, 700),
      htmlLength: document.documentElement?.outerHTML?.length || 0
    })).catch(() => null);
    console.error('[pack browser smoke] State: ' + JSON.stringify({
      details, dataResponses, pageErrors, browserConsoleErrors, attackDiagnostic,
      runtimePatchProbe: (() => { try { return document.documentElement.outerHTML.includes('battle attack state unification patch v2'); } catch(error) { return String(error); } })(),
      runtimeAttackSource: (() => {
        try {
          const source = eval('battle').attack.toString();
          const at = source.indexOf('ge.discardOpponentActiveToolsBeforeDamage');
          return { patchedMarker: source.includes('const ge=atk.genericEffect||{};'),
            snippet: at >= 0 ? source.slice(Math.max(0,at-700),at+1400) : source.slice(0,1800) };
        } catch(error) { return { error:String(error) }; }
      })(),
      failedRequests: typeof failedRequests === 'undefined' ? [] : failedRequests,
      documentResponses: typeof documentResponses === 'undefined' ? [] : documentResponses
    }));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
