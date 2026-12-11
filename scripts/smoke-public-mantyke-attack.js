'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE_URL = process.env.PAGES_BASE_URL || 'https://pokepoke-dx-site.pages.dev';
const EXPECTED_COMMIT = String(process.env.PAGES_EXPECTED_COMMIT || '').trim();
const TIMEOUT = 90000;
const PRINTS = ['A4a-023', 'A4a-105', 'B2-210'];

async function waitForExactDeployment(page) {
  const deadline = Date.now() + 240000;
  let last = null;
  while (Date.now() < deadline) {
    const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const marker = page.locator('meta[name="pages-runtime-patches"]');
    const version = await marker.getAttribute('content').catch(() => null);
    const commit = await marker.getAttribute('data-source-commit').catch(() => null);
    last = { status: response?.status() ?? null, version, commit };
    if (last.status === 200 && version === 'static-v1' && commit === EXPECTED_COMMIT) {
      console.log('[Mantyke deployment gate] ' + JSON.stringify(last));
      return;
    }
    await page.waitForTimeout(5000);
  }
  throw new Error('The exact Pages deployment was not served: ' + JSON.stringify({
    expected: EXPECTED_COMMIT, last
  }));
}

(async () => {
  assert.match(EXPECTED_COMMIT, /^[a-f0-9]{40}$/i,
    'the live Mantyke browser test must be tied to the exact deployed commit');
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
    await waitForExactDeployment(page);
    await page.waitForFunction(() => {
      try {
        return !!eval('battle') && !!eval('CARD_MAP') && !!eval('CARDS') &&
          !!eval('CARD_DATA_SUPPLEMENT') && !!eval('ui');
      } catch {
        return false;
      }
    }, null, { timeout: TIMEOUT });

    const initial = await page.evaluate(async (printIds) => {
      const cards = eval('CARDS');
      const cardMap = eval('CARD_MAP');
      const supplement = eval('CARD_DATA_SUPPLEMENT');
      const game = eval('battle');

      await supplement.loadSet('a4a', true);
      await supplement.loadSet('b2', true);
      await supplement.loadSet('a1', true);

      const byPrint = id => cards.find(card => String(card?.catalogKey || '').toUpperCase() === id.toUpperCase());
      const basic = byPrint('A1-001');
      const evolved = byPrint('A1-003');
      const opponent = cards.find(card =>
        card?.category === 'Pokemon' && card?.stage === 'Basic' &&
        String(card?.catalogKey || '').toUpperCase().startsWith('A1-') &&
        card.id !== basic?.id
      );
      if (!basic || !evolved || !opponent) {
        throw new Error('The live smoke setup cards are missing: ' + JSON.stringify({
          basic: !!basic, evolved: !!evolved, opponent: !!opponent
        }));
      }
      if (basic.stage !== 'Basic' || evolved.stage !== 'Stage2' || opponent.stage !== 'Basic') {
        throw new Error('The smoke setup cards have unexpected stages: ' + JSON.stringify({
          basic: basic.stage, evolved: evolved.stage, opponent: opponent.stage,
          opponentPrint: opponent.catalogKey
        }));
      }

      const result = printIds.map(printId => {
        const card = byPrint(printId);
        if (!card) return { printId, missing: true };
        const attack = card.attacks?.[0] || null;
        return {
          printId,
          cardId: card.id,
          catalogKey: card.catalogKey,
          category: card.category,
          stage: card.stage,
          collectionOnly: !!card.collectionOnly,
          attackName: attack?.name || null,
          attackCost: attack?.cost ?? null,
          attackDamage: attack?.damage ?? null,
          unsupportedEffect: attack?.unsupportedEffect ?? null,
          genericEffect: attack?.genericEffect || null
        };
      });
      return {
        printData: result,
        basicId: basic.id,
        evolvedId: evolved.id,
        opponentId: opponent.id,
        loaded: {
          a4a: supplement.gameplayLoaded.has('a4a'),
          b2: supplement.gameplayLoaded.has('b2'),
          a1: supplement.gameplayLoaded.has('a1')
        },
        mantykeRuntimePatchIncluded: document.documentElement.innerHTML.includes('Mantyke Splashy Toss runtime fallback patch v2'),
        runtimeAttackSource: String(game.attack).slice(0, 1200)
      };
    }, PRINTS);

    console.log('[Mantyke live card data] ' + JSON.stringify(initial));
    for (const item of initial.printData) {
      assert.equal(item.missing, undefined, item.printId + ' must exist in the deployed card catalogue');
      assert.equal(item.collectionOnly, false, item.printId + ' must be battle playable');
      assert.equal(item.category, 'Pokemon', item.printId + ' must be a Pokémon');
      assert.equal(item.stage, 'Basic', item.printId + ' must be a Basic Pokémon');
    }
    assert.deepEqual(initial.loaded, { a4a: true, b2: true, a1: true },
      'the live gameplay shards must be loaded before the real attack is invoked');
    assert.equal(initial.mantykeRuntimePatchIncluded, true,
      'the served static HTML must include the Mantyke attack-time fallback in the deployed runtime');

    for (const printId of PRINTS) {
      const opened = await page.evaluate(({ printId, basicId, evolvedId, opponentId }) => {
        const cards = eval('CARDS');
        const card = cards.find(value => String(value?.catalogKey || '').toUpperCase() === printId.toUpperCase());
        const game = eval('battle');
        const logs = [];
        if (!card) throw new Error('Missing Mantyke card ' + printId);

        const player = game.initSide([card.id, basicId, evolvedId], ['Water'], 'Mantyke smoke player', false);
        player.active = game.createInst(card.id, 0);
        player.bench = [game.createInst(evolvedId, 0), game.createInst(basicId, 0)];
        player.hand = [];
        player.deck = [];
        player.energyTypes = ['Water'];

        const opponent = game.initSide([opponentId], ['Fire'], 'Mantyke smoke CPU', false);
        opponent.active = game.createInst(opponentId, 0);
        opponent.hand = [];
        opponent.deck = [];
        opponent.energyTypes = ['Fire'];

        game.p = player;
        game.o = opponent;
        game.phase = 'play';
        game.currentSide = 'player';
        game.turn = 3;
        game.isFirstTurnPlayer = true;
        game.isOnlineP2P = false;
        game.mode = 'cpu';
        game.raidConfig = null;
        game.over = false;
        game.actionLocked = false;
        game.pendingSelfKO = false;
        game.pendingAttackChoice = null;
        game.pendingGenomeAttack = null;
        game.pendingRareCandy = false;
        game.pendingRetreat = null;
        game.promotionModalOpen = false;
        game.render = () => {};
        game.endTurn = () => {};
        game.log = message => logs.push(String(message));
        game.showDmg = () => {};
        game.nightmareAura = () => {};
        game.syncToPeer = () => {};

        window.__mantykeSmokeLogs = logs;
        window.__mantykeSmokePrint = printId;
        window.__mantykeSmokeOpponentHp = opponent.active.hp;

        const attack = card.attacks?.[0];
        const availability = game.getAttackAvailability('player', player.active, attack);
        if (!availability.ok) {
          throw new Error('Attack availability failed before the real click: ' + JSON.stringify({
            printId, availability, attack, activeId: player.active.cardId, currentSide: game.currentSide,
            phase: game.phase, turn: game.turn, energyZone: player.energyTypes
          }));
        }

        game.attack('player', 0);
        const modal = document.getElementById('modal-select');
        const grid = document.getElementById('modal-select-grid');
        const targets = grid?.querySelectorAll('[onclick*="resolveAttackChoice"]') || [];
        return {
          printId,
          cardId: card.id,
          attackName: attack?.name || null,
          rawGenericEffect: attack?.genericEffect || null,
          availability,
          activeEnergies: [...player.active.energies],
          benchStages: player.bench.map(inst => cards.find(value => value.id === inst.cardId)?.stage),
          pendingAttackChoice: game.pendingAttackChoice ? {
            side: game.pendingAttackChoice.side,
            atkIdx: game.pendingAttackChoice.atkIdx,
            choice: game.pendingAttackChoice.choice
          } : null,
          actionLocked: game.actionLocked,
          modalVisible: !!modal && !modal.classList.contains('hidden'),
          modalTitle: document.getElementById('modal-select-title')?.textContent || '',
          targetCount: targets.length,
          targetHtml: grid?.innerHTML || '',
          logs: [...logs]
        };
      }, { printId, basicId: initial.basicId, evolvedId: initial.evolvedId, opponentId: initial.opponentId });

      console.log('[Mantyke real attack before target selection] ' + JSON.stringify(opened));
      assert.equal(opened.availability.ok, true, printId + ' real battle attack must be available');
      assert.equal(opened.modalVisible, true,
        printId + ' real battle.attack() must open the target-selection modal');
      assert.equal(opened.targetCount, 1,
        printId + ' must show exactly the one eligible Benched Basic, excluding the Stage 2');

      await page.locator('#modal-select-grid [onclick*="resolveAttackChoice"]').first().click({ timeout: TIMEOUT });
      await page.waitForFunction(() => {
        const game = eval('battle');
        return !!game?.p?.bench?.[1]?.energies?.includes('Water');
      }, null, { timeout: TIMEOUT });

      const finalState = await page.evaluate(() => {
        const game = eval('battle');
        return {
          printId: window.__mantykeSmokePrint,
          activeId: game.p.active?.cardId || null,
          activeEnergies: [...(game.p.active?.energies || [])],
          bench: game.p.bench.map(inst => ({
            cardId: inst.cardId,
            stage: eval('CARD_MAP')[inst.cardId]?.stage,
            energies: [...(inst.energies || [])]
          })),
          opponentHp: game.o.active?.hp ?? null,
          opponentHpBefore: window.__mantykeSmokeOpponentHp,
          energyZone: [...game.p.energyTypes],
          pendingAttackChoice: game.pendingAttackChoice,
          actionLocked: game.actionLocked,
          logs: [...(window.__mantykeSmokeLogs || [])],
          modalHidden: document.getElementById('modal-select')?.classList.contains('hidden') || false
        };
      });
      console.log('[Mantyke real attack after target selection] ' + JSON.stringify(finalState));

      assert.deepEqual(finalState.activeEnergies, [],
        printId + ' must not attach Energy to the Active Mantyke');
      assert.deepEqual(finalState.bench.map(item => item.energies), [[], ['Water']],
        printId + ' must attach exactly one Water Energy to the selected Benched Basic');
      assert.equal(finalState.opponentHp, finalState.opponentHpBefore,
        printId + ' must do no attack damage while applying its effect');
      assert.equal(finalState.pendingAttackChoice, null);
      assert.equal(finalState.actionLocked, false);
      assert.equal(finalState.modalHidden, true);
      assert.ok(finalState.logs.some(message => message.includes('エネルギーを1個つけた')),
        printId + ' must log the Energy attachment from the real production attack resolver');
    }

    assert.deepEqual(pageErrors, [], 'the deployed Mantyke attack path must not throw browser errors');
    console.log('Mantyke public browser integration passed for A4A-023, A4A-105, and B2-210 through the real battle.attack() and target-selection UI.');
  } catch (error) {
    console.error('[Mantyke public browser smoke] FAILED', error);
    console.error('[Mantyke public browser smoke] page errors: ' + JSON.stringify(pageErrors));
    console.error('[Mantyke public browser smoke] console errors: ' + JSON.stringify(consoleErrors.slice(-20)));
    await page.screenshot({ path: '/tmp/pokepoke-mantyke-attack-failed.png', fullPage: true }).catch(() => {});
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
