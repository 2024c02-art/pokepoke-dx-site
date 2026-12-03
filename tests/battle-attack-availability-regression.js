'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchBattleAttackAvailability } = await import('../functions/battle-attack-availability.mjs');
  const source = fs.readFileSync('index.source.html', 'utf8');
  const patched = patchBattleAttackAvailability(source);

  assert.notEqual(patched, source, 'the battle availability patch must apply');
  assert.equal(patchBattleAttackAvailability(patched), patched,
    'the battle availability patch must be idempotent');
  assert.match(patched, /battle attack availability lazy gameplay patch v1/);
  assert.match(patched, /this\.loadBattleDeckGameplay\(pd\.cards, this\.sessionId\)/,
    'battle startup must preload the active deck card sets');
  assert.match(patched, /this\.pendingBattleCardLoads\.clear\(\)/,
    'new battles must invalidate pending card loads');
  assert.match(patched, /if \(this\.ensureBattleCardGameplayLoaded\(side, z, i\)\) return;/,
    'battle card inspection must wait for lazy gameplay data');

  const methodStart = patched.indexOf('      loadBattleDeckGameplay(cardIds, session = this.sessionId) {');
  const methodEnd = patched.indexOf('      startBattle(cfg) {', methodStart);
  assert.ok(methodStart >= 0 && methodEnd > methodStart, 'battle gameplay loading methods exist');
  const methodSource = patched.slice(methodStart, methodEnd);
  const loadSetCalls = [];
  const cardMap = {
    supplementalA: { sourceSet: 'A1' },
    supplementalB: { catalogKey: 'B4B-001' }
  };
  const data = {
    sourceCodes: ['a1', 'b4b'],
    gameplayLoaded: new Set(),
    async loadSet(code) {
      loadSetCalls.push(code);
      this.gameplayLoaded.add(code);
    }
  };
  const ui = { toast() {} };
  const battleMethods = new Function(
    'CARD_MAP', 'CARD_DATA_SUPPLEMENT', 'ui', 'openCardModalWithoutLoad',
    'return ({' + methodSource + '});'
  )(cardMap, data, ui, () => {});

  let renderCount = 0;
  const battle = Object.assign(battleMethods, {
    sessionId: 12,
    over: false,
    render() { renderCount++; }
  });
  const loaded = await battle.loadBattleDeckGameplay(['supplementalA', 'supplementalB'], 12);
  assert.equal(loaded, true, 'the deck data loader should complete successfully');
  assert.deepEqual(loadSetCalls.sort(), ['a1', 'b4b'],
    'only distinct supplemental card sets in the deck should be requested');
  assert.equal(renderCount, 1,
    'the battle UI must rerender after its card attack data is available');

  let finishLoad;
  const pendingData = {
    sourceCodes: ['a1'],
    gameplayLoaded: new Set(),
    loadSet() {
      return new Promise(resolve => { finishLoad = () => { this.gameplayLoaded.add('a1'); resolve(); }; });
    }
  };
  let modalCount = 0;
  let inspectCount = 0;
  let lazyRenderCount = 0;
  const lazyMethods = new Function(
    'CARD_MAP', 'CARD_DATA_SUPPLEMENT', 'ui', 'openCardModalWithoutLoad',
    'return ({' + methodSource + '});'
  )(cardMap, pendingData, ui, () => { modalCount++; });
  const selected = { cardId: 'supplementalA' };
  const lazyBattle = Object.assign(lazyMethods, {
    sessionId: 20,
    over: false,
    actionLocked: false,
    phase: 'play',
    currentSide: 'player',
    pendingBattleCardLoads: new Map(),
    p: { active: selected, bench: [] },
    render() { lazyRenderCount++; },
    inspectFieldPokemon(side, zone, index) {
      assert.equal(side, 'player');
      assert.equal(zone, 'active');
      assert.equal(index, 0);
      inspectCount++;
    }
  });
  assert.equal(lazyBattle.ensureBattleCardGameplayLoaded('player', 'active', 0), true,
    'the selected card should enter a loading state');
  assert.equal(modalCount, 1, 'a visible loading message should be shown');
  finishLoad();
  await new Promise(resolve => setTimeout(resolve, 0));
  assert.equal(lazyRenderCount, 1, 'field actions should refresh after lazy loading');
  assert.equal(inspectCount, 1, 'attack actions should be rebuilt from the newly loaded card');
  assert.equal(lazyBattle.pendingBattleCardLoads.size, 0, 'completed card loads should release their lock');

  const inspectStart = patched.indexOf('      inspectFieldPokemon(side, z, i) {');
  const inspectEnd = patched.indexOf('      inspectDiscard(side) {', inspectStart);
  assert.ok(inspectStart >= 0 && inspectEnd > inspectStart, 'the field inspection method exists');
  const inspectMethod = patched.slice(inspectStart, inspectEnd);
  assert.ok(inspectMethod.indexOf('ensureBattleCardGameplayLoaded') <
            inspectMethod.indexOf('const s = side ==='),
    'attack action HTML must be built only after the card-data loading gate');

  const buildScript = fs.readFileSync('scripts/build-static-index.mjs', 'utf8');
  assert.match(buildScript, /import \{ patchBattleAttackAvailability \} from '\.\.\/functions\/battle-attack-availability\.mjs';/,
    'the static HTML build must import the battle fix');
  assert.match(buildScript, /\['battle attack availability', patchBattleAttackAvailability\]/,
    'the static HTML build must apply the battle fix');
  assert.match(fs.readFileSync('functions/_middleware.js', 'utf8'), /return context\.next\(\)/,
    'the request middleware must pass through without runtime patching');

  console.log('Battle attack availability / lazy gameplay loading regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
