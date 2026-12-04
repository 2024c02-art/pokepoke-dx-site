'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE_URL = process.env.PAGES_BASE_URL || 'https://pokepoke-dx-site.pages.dev';
const TIMEOUT = 90000;
const EXPECTED_DEPLOY_COMMIT = String(process.env.PAGES_EXPECTED_COMMIT || '').trim();

async function gotoReadyApp(page) {
  const deadline = Date.now() + 240000;
  let last = null;
  while (Date.now() < deadline) {
    const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const marker = page.locator('meta[name="pages-runtime-patches"]');
    const runtimeCommit = await marker.getAttribute('data-source-commit').catch(() => null);
    const patchVersion = await marker.getAttribute('content').catch(() => null);
    last = { status: response?.status() ?? null, runtimeCommit, patchVersion };
    if (last.status === 200 && patchVersion === 'static-v1' &&
        (!EXPECTED_DEPLOY_COMMIT || runtimeCommit === EXPECTED_DEPLOY_COMMIT)) {
      console.log('[Rare Candy deployment gate] ' + JSON.stringify(last));
      return response;
    }
    await page.waitForTimeout(5000);
  }
  throw new Error('The expected patched Pages deployment was not served: ' + JSON.stringify({
    expected: EXPECTED_DEPLOY_COMMIT || '(any patched deployment)', last
  }));
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  try {
    await gotoReadyApp(page);
    await page.waitForFunction(() => {
      try {
        return !!eval('battle') && !!eval('CARD_MAP') && !!eval('CARD_DATA_SUPPLEMENT') && !!eval('ui');
      } catch {
        return false;
      }
    }, null, { timeout: TIMEOUT });

    const setup = await page.evaluate(async () => {
      const cards = eval('CARDS');
      const cardMap = eval('CARD_MAP');
      const supplement = eval('CARD_DATA_SUPPLEMENT');
      const battle = eval('battle');
      const dratini = cards.find(card => card?.catalogKey === 'A1-183');
      const dragonite = cards.find(card => card?.catalogKey === 'A1-185');
      const candy = cards.find(card => card?.catalogKey === 'A3-144');

      if (!dratini || !dragonite || !candy) {
        throw new Error('Missing exact Japanese prints: ' + JSON.stringify({
          dratini: !!dratini, dragonite: !!dragonite, rareCandy: !!candy
        }));
      }
      if (dratini.category !== 'Pokemon' || dratini.stage !== 'Basic') {
        throw new Error('A1-183 Dratini was not classified as a Basic Pokémon: ' +
          JSON.stringify({ category: dratini.category, stage: dratini.stage, id: dratini.id }));
      }
      if (candy.category !== 'Trainer' || candy.subType !== 'Item') {
        throw new Error('A3-144 Rare Candy was not classified as an Item: ' +
          JSON.stringify({ category: candy.category, subType: candy.subType, id: candy.id }));
      }

      // Use the real combat methods and real timing rule, with a bench Basic that
      // has been in play since before this turn. Only visual battle rendering is
      // suppressed; the Item, preload, eligibility, evolution and discard methods
      // remain the production implementations.
      const original = {
        p: battle.p, o: battle.o, phase: battle.phase, currentSide: battle.currentSide,
        turn: battle.turn, isFirstTurnPlayer: battle.isFirstTurnPlayer,
        sessionId: battle.sessionId, over: battle.over, actionLocked: battle.actionLocked,
        pendingRareCandy: battle.pendingRareCandy, render: battle.render,
        log: battle.log, showCutin: battle.showCutin
      };
      const oldSoundRarePull = eval('sound').rarePull;
      const oldVfxBurst = eval('battleVfx').triggerBurst;

      const dratiniInstance = {
        cardId: dratini.id, hp: Number(dratini.hp), maxHp: Number(dratini.hp),
        turnPlayed: 0, energies: [], under: [], status: null,
        statusEffects: [], statusUntilTurn: 0, temporaryFlags: {}
      };
      battle.p = {
        active: null, bench: [dratiniInstance],
        hand: [dragonite.id, candy.id], discard: [], deck: [],
        energyTypes: ['Water', 'Lightning'], currentEnergy: null, nextEnergy: null,
        supporterUsed: false, trainerBlockedUntilTurn: 0, itemBlockedUntilTurn: 0
      };
      battle.o = {
        active: null, bench: [], hand: [], discard: [], deck: [],
        energyTypes: ['Fire'], currentEnergy: null, nextEnergy: null
      };
      battle.phase = 'play';
      battle.currentSide = 'player';
      battle.turn = 3;
      battle.isFirstTurnPlayer = true;
      battle.sessionId = Number(battle.sessionId || 0) + 100;
      battle.over = false;
      battle.actionLocked = false;
      battle.pendingRareCandy = false;
      battle.render = () => {};
      battle.log = () => {};
      battle.showCutin = () => {};
      eval('sound').rarePull = () => {};
      eval('battleVfx').triggerBurst = () => {};

      const eligibilityBeforeUse = battle.canEvolveInstanceNow('player', dratiniInstance);
      const stageBeforeLoad = {
        dratini: { category: dratini.category, stage: dratini.stage },
        dragonite: { category: dragonite.category, stage: dragonite.stage, collectionOnly: dragonite.collectionOnly },
        rareCandy: { category: candy.category, subType: candy.subType }
      };
      const loadedBeforeUse = supplement.gameplayLoaded.has('a1');

      await battle.execTrainer('player', 1);

      const modal = document.getElementById('modal-select');
      return {
        cardIds: { dratini: dratini.id, dragonite: dragonite.id, candy: candy.id },
        stageBeforeLoad,
        a1GameplayLoadedBeforeUse: loadedBeforeUse,
        a1GameplayLoadedAfterUse: supplement.gameplayLoaded.has('a1'),
        dragoniteAfterLoad: {
          category: cardMap[dragonite.id]?.category,
          stage: cardMap[dragonite.id]?.stage,
          collectionOnly: cardMap[dragonite.id]?.collectionOnly,
          attacks: (cardMap[dragonite.id]?.attacks || []).map(attack => attack.name)
        },
        eligibilityBeforeUse,
        modalVisible: !!modal && !modal.classList.contains('hidden'),
        modalTitle: document.getElementById('modal-select-title')?.textContent || '',
        modalText: document.getElementById('modal-select-grid')?.innerText || '',
        toastText: document.getElementById('toast-container')?.innerText || '',
        handBeforeConfirm: [...battle.p.hand],
        pendingRareCandy: battle.pendingRareCandy,
        actionLocked: battle.actionLocked
      };
    });

    console.log('[Rare Candy real battle path before selection] ' + JSON.stringify(setup));
    assert.equal(setup.a1GameplayLoadedAfterUse, true,
      'playing Rare Candy must load the actual Dragonite A1 gameplay shard');
    assert.equal(setup.dragoniteAfterLoad.category, 'Pokemon',
      'Dragonite must be a Pokémon after the real gameplay shard loads');
    assert.equal(setup.dragoniteAfterLoad.stage, 'Stage2',
      'Dragonite must be a Stage 2 after the real gameplay shard loads');
    assert.equal(setup.eligibilityBeforeUse, true,
      'the real timing rule must permit an established bench Dratini to evolve on turn 3');
    assert.equal(setup.modalVisible, true,
      'using Rare Candy must open the real evolution target modal');
    assert.match(setup.modalTitle, /ふしぎなアメ/);
    assert.match(setup.modalText, /ミニリュウから進化/,
      'the real modal must show the benched Dratini as an eligible target');
    assert.deepEqual(setup.handBeforeConfirm, [setup.cardIds.dragonite, setup.cardIds.candy],
      'Dragonite and Rare Candy must remain in hand until target confirmation');

    await page.locator('#modal-select-grid').getByText('ミニリュウから進化').click({ timeout: TIMEOUT });

    const finalState = await page.evaluate(() => {
      const battle = eval('battle');
      const bench = battle.p.bench[0];
      return {
        benchCardId: bench?.cardId || null,
        benchUnder: bench?.under || [],
        hand: [...battle.p.hand],
        discard: [...battle.p.discard],
        pendingRareCandy: battle.pendingRareCandy,
        actionLocked: battle.actionLocked,
        modalHidden: document.getElementById('modal-select')?.classList.contains('hidden') || false
      };
    });
    console.log('[Rare Candy real battle path after selection] ' + JSON.stringify(finalState));
    assert.equal(finalState.benchCardId, setup.cardIds.dragonite,
      'the selected bench Dratini must evolve into Dragonite after the real UI click');
    assert.deepEqual(finalState.benchUnder, [setup.cardIds.dratini],
      'the Dratini card must remain in the evolution stack');
    assert.deepEqual(finalState.hand, [],
      'Dragonite and Rare Candy must both leave the hand after a successful evolution');
    assert.deepEqual(finalState.discard, [setup.cardIds.candy],
      'Rare Candy must move to the discard pile after evolution');
    assert.equal(finalState.pendingRareCandy, false);
    assert.equal(finalState.actionLocked, false);
    assert.equal(finalState.modalHidden, true,
      'the real selection modal must close after confirming the evolution');
    assert.deepEqual(pageErrors, [], 'the Rare Candy browser path must not throw page errors');

    await page.evaluate(() => {
      eval('sound').rarePull = eval('sound').rarePull;
      eval('battleVfx').triggerBurst = eval('battleVfx').triggerBurst;
    });
    console.log('Rare Candy public browser integration passed: real A1 data load, legal bench timing, UI target selection, Dragonite evolution and Item discard.');
  } catch (error) {
    console.error('[Rare Candy browser smoke] FAILED', error);
    console.error('[Rare Candy browser smoke] page errors: ' + JSON.stringify(pageErrors));
    console.error('[Rare Candy browser smoke] console errors: ' + JSON.stringify(consoleErrors.slice(-20)));
    await page.screenshot({ path: '/tmp/pokepoke-rare-candy-failed.png', fullPage: true }).catch(() => {});
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
