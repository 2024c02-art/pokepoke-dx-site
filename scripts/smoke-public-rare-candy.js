'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE_URL = process.env.PAGES_BASE_URL || 'https://pokepoke-dx-site.pages.dev';
const TIMEOUT = 90000;
const EXPECTED_DEPLOY_COMMIT = String(process.env.PAGES_EXPECTED_COMMIT || '').trim();
const SCENARIOS = {
  a1: { setCode: 'a1', dratiniPrint: 'A1-183', dragonitePrint: 'A1-185', label: 'A1-183/A1-185' },
  b2b: { setCode: 'b2b', dratiniPrint: 'B2b-051', dragonitePrint: 'B2b-053', label: 'B2b-051/B2b-053' }
};
const selectedScenarioKey = String(process.env.RARE_CANDY_PRINT_SET || 'a1').trim().toLowerCase();
const selectedScenario = SCENARIOS[selectedScenarioKey];
if (!selectedScenario) throw new Error('Unknown RARE_CANDY_PRINT_SET: ' + selectedScenarioKey);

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
      console.log('[Rare Candy deployment gate] ' + JSON.stringify({ ...last, printPair: selectedScenario.label }));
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

    const setup = await page.evaluate(async (scenario) => {
      const cards = eval('CARDS');
      const cardMap = eval('CARD_MAP');
      const supplement = eval('CARD_DATA_SUPPLEMENT');
      // Load the selected Dratini/Dragonite print set and Rare Candy catalogue, but keep gameplay cold until the Item is used.
      await supplement.loadSet(scenario.setCode, true, false);
      await supplement.loadSet('a3', true, false);
      const game = eval('battle');
      const dratini = cards.find(card => card?.catalogKey === scenario.dratiniPrint);
      const dragonite = cards.find(card => card?.catalogKey === scenario.dragonitePrint);
      const candy = cards.find(card => card?.catalogKey === 'A3-144');

      if (!dratini || !dragonite || !candy) {
        throw new Error('Missing exact Japanese prints ' + scenario.label + '/A3-144: ' + JSON.stringify({
          dratini: !!dratini, dragonite: !!dragonite, rareCandy: !!candy
        }));
      }
      if (dratini.category !== 'Pokemon' || dratini.stage !== 'Basic') {
        throw new Error(scenario.dratiniPrint + ' Dratini was not classified as a Basic Pokémon: ' +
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
        p: game.p, o: game.o, phase: game.phase, currentSide: game.currentSide,
        turn: game.turn, isFirstTurnPlayer: game.isFirstTurnPlayer,
        sessionId: game.sessionId, over: game.over, actionLocked: game.actionLocked,
        pendingRareCandy: game.pendingRareCandy, render: game.render,
        log: game.log, showCutin: game.showCutin
      };

      const dratiniInstance = {
        cardId: dratini.id, hp: Number(dratini.hp), maxHp: Number(dratini.hp),
        turnPlayed: 0, energies: [], under: [], status: null,
        statusEffects: [], statusUntilTurn: 0, temporaryFlags: {}
      };
      game.p = {
        active: null, bench: [dratiniInstance],
        hand: [dragonite.id, candy.id], discard: [], deck: [],
        energyTypes: ['Water', 'Lightning'], currentEnergy: null, nextEnergy: null,
        supporterUsed: false, trainerBlockedUntilTurn: 0, itemBlockedUntilTurn: 0
      };
      game.o = {
        active: null, bench: [], hand: [], discard: [], deck: [],
        energyTypes: ['Fire'], currentEnergy: null, nextEnergy: null
      };
      game.phase = 'play';
      game.currentSide = 'player';
      game.turn = 3;
      game.isFirstTurnPlayer = true;
      game.sessionId = Number(game.sessionId || 0) + 100;
      game.over = false;
      game.actionLocked = false;
      game.pendingRareCandy = false;
      game.render = original.render;
      game.log = () => {};
      game.showCutin = () => {};
      eval('sound').rarePull = () => {};
      eval('battleVfx').triggerBurst = () => {};

      const eligibilityBeforeUse = game.canEvolveInstanceNow('player', dratiniInstance);
      const stageBeforeLoad = {
        dratini: { category: dratini.category, stage: dratini.stage },
        dragonite: { category: dragonite.category, stage: dragonite.stage, collectionOnly: dragonite.collectionOnly },
        rareCandy: { category: candy.category, subType: candy.subType }
      };
      const loadedBeforeUse = supplement.gameplayLoaded.has(scenario.setCode);

      const rareCandyPlayable = game.isPlayable(candy.id);
      if (!rareCandyPlayable) {
        throw new Error('Rare Candy is not playable from the real hand state: ' +
          JSON.stringify({ turn: game.turn, currentSide: game.currentSide, phase: game.phase,
            trainerBlockedUntilTurn: game.p.trainerBlockedUntilTurn,
            itemBlockedUntilTurn: game.p.itemBlockedUntilTurn }));
      }
      const appUi = eval('ui');
      const modalReady = new Promise(resolve => {
        const originalOpenSelectModal = appUi.openSelectModal;
        appUi.openSelectModal = function (...args) {
          const result = originalOpenSelectModal.apply(this, args);
          resolve();
          return result;
        };
      });
      // Render the actual battle hand and click its Rare Candy DOM card, exactly as the player does.
      game.render();
      const candyHandCard = document.querySelector('#player-hand [onclick="battle.playHandCard(1)"]');
      if (!candyHandCard) {
        throw new Error('Rare Candy did not render as the second clickable card in the real player hand');
      }
      const rareCandyHandDomClick = candyHandCard.classList.contains('playable-glow');
      candyHandCard.click();
      await Promise.race([
        modalReady,
        new Promise((_, reject) => setTimeout(
          () => reject(new Error('Clicking the rendered Rare Candy hand card did not open the evolution target modal')),
          30000
        ))
      ]);

      const modal = document.getElementById('modal-select');
      return {
        cardIds: { dratini: dratini.id, dragonite: dragonite.id, candy: candy.id },
        stageBeforeLoad,
        gameplayLoadedBeforeUse: loadedBeforeUse,
        gameplayLoadedAfterUse: supplement.gameplayLoaded.has(scenario.setCode),
        dragoniteAfterLoad: {
          category: cardMap[dragonite.id]?.category,
          stage: cardMap[dragonite.id]?.stage,
          collectionOnly: cardMap[dragonite.id]?.collectionOnly,
          attacks: (cardMap[dragonite.id]?.attacks || []).map(attack => attack.name)
        },
        eligibilityBeforeUse,
        rareCandyPlayable,
        rareCandyHandDomClick,
        modalVisible: !!modal && !modal.classList.contains('hidden'),
        modalTitle: document.getElementById('modal-select-title')?.textContent || '',
        modalText: document.getElementById('modal-select-grid')?.innerText || '',
        toastText: document.getElementById('toast-container')?.innerText || '',
        handBeforeConfirm: [...game.p.hand],
        pendingRareCandy: game.pendingRareCandy,
        actionLocked: game.actionLocked
      };
    }, selectedScenario);

    console.log('[Rare Candy real battle path before selection] ' + JSON.stringify(setup));
    assert.equal(setup.gameplayLoadedAfterUse, true,
      'playing Rare Candy must load the actual Dragonite ' + selectedScenario.setCode + ' gameplay shard');
    assert.equal(setup.dragoniteAfterLoad.category, 'Pokemon',
      'Dragonite must be a Pokémon after the real gameplay shard loads');
    assert.equal(setup.dragoniteAfterLoad.stage, 'Stage2',
      'Dragonite must be a Stage 2 after the real gameplay shard loads');
    assert.equal(setup.eligibilityBeforeUse, true,
      'the real timing rule must permit an established bench Dratini to evolve on turn 3');
    assert.equal(setup.rareCandyPlayable, true,
      'the real hand UI must consider Rare Candy playable in the legal test state');
    assert.equal(setup.rareCandyHandDomClick, true,
      'the rendered Rare Candy card must receive the same playable glow as a user-visible playable Item');
    assert.equal(setup.modalVisible, true,
      'using Rare Candy must open the real evolution target modal');
    assert.match(setup.modalTitle, /ふしぎなアメ/);
    assert.match(setup.modalText, /ミニリュウから進化/,
      'the real modal must show the benched Dratini as an eligible target');
    assert.deepEqual(setup.handBeforeConfirm, [setup.cardIds.dragonite, setup.cardIds.candy],
      'Dragonite and Rare Candy must remain in hand until target confirmation');

    await page.locator('#modal-select-grid').getByText('ミニリュウから進化').click({ timeout: TIMEOUT });

    const finalState = await page.evaluate(() => {
      const game = eval('battle');
      const bench = game.p.bench[0];
      return {
        benchCardId: bench?.cardId || null,
        benchUnder: bench?.under || [],
        hand: [...game.p.hand],
        discard: [...game.p.discard],
        pendingRareCandy: game.pendingRareCandy,
        actionLocked: game.actionLocked,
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

    console.log('Rare Candy public browser integration passed: real ' + selectedScenario.label + ' Dratini + Dragonite cross-pack Item load, legal bench timing, UI target selection, evolution and Item discard.');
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
