// Regression checks for Rare Candy and the Genetic Apex Dragonite line.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchRareCandyCrossSetPreload } = await import('../functions/rare-candy-cross-set-preload.mjs');
  const html = fs.readFileSync('index.html', 'utf8');
  const runtimeHtml = patchRareCandyCrossSetPreload(html);
  assert.equal(patchRareCandyCrossSetPreload(runtimeHtml), runtimeHtml,
    'the Rare Candy patch must be idempotent');

  const start = runtimeHtml.indexOf('function normalizeEvolutionToken');
  const end = runtimeHtml.indexOf('function normalizeEnergyTypes', start);
  assert.ok(start >= 0 && end > start, 'evolution helpers must exist');

  const dratiniId = 'catalog_B2b_051';
  const dragoniteId = 'catalog_A1_185';
  const candyId = 'catalog_A3_144';
  const dratini = {
    id: dratiniId, name: 'ミニリュウ', jpName: 'ミニリュウ',
    category: 'Pokemon', stage: 'Basic', hp: 80,
    setCode: 'b2b', sourceSet: 'B2b', catalogKey: 'B2b-051'
  };
  const dragonite = {
    id: dragoniteId, name: 'A1-185', jpName: 'A1-185',
    category: 'Catalog', stage: null, hp: null,
    setCode: 'a1', sourceSet: 'A1', catalogKey: 'A1-185'
  };
  const candy = {
    id: candyId, name: 'A3-144', category: 'Trainer', subType: 'Item',
    setCode: 'a3', sourceSet: 'A3', catalogKey: 'A3-144',
    jpDetail: { id: 'A3-144', nameJa: 'ふしぎなアメ' }
  };
  const unrelatedBasic = {
    id: 'other-basic', name: 'ピカチュウ', jpName: 'ピカチュウ',
    category: 'Pokemon', stage: 'Basic'
  };
  const CARD_MAP = {
    [dratiniId]: dratini,
    [dragoniteId]: dragonite,
    [candyId]: candy,
    [unrelatedBasic.id]: unrelatedBasic
  };
  const CARDS = [dratini, dragonite, candy, unrelatedBasic];
  const helpers = new Function('CARD_MAP',
    runtimeHtml.slice(start, end) +
    '; return { getCardEvolutionNameAliases, isEvolutionFrom, isKnownRareCandyLine, isRareCandyCard, getRareCandyStage, getRareCandyPreloadSetCodes };'
  )(CARD_MAP);

  assert.equal(helpers.isKnownRareCandyLine(
    { ...dragonite, name: 'カイリュー', jpName: 'カイリュー' }, dratini
  ), true, 'Dragonite must be playable from Dratini before evolvesFrom is loaded');
  assert.equal(helpers.isKnownRareCandyLine(dragonite, unrelatedBasic), false,
    'Dragonite must not be evolved from an unrelated Basic Pokémon');
  assert.equal(helpers.isRareCandyCard(candy), true,
    'catalogue Rare Candy A3-144 must be identified through its Japanese print detail');
  assert.equal(helpers.isRareCandyCard({ id: 'catalog_A4b_314', catalogKey: 'A4b-314' }), true,
    'alternate Rare Candy print A4b-314 must be recognized by print ID');
  assert.equal(helpers.isRareCandyCard({ id: 'catalog_A4b_379', jpDetail: { nameJa: 'ふしぎなアメ' } }), true,
    'alternate Rare Candy print A4b-379 must be recognized by Japanese detail');
  assert.equal(helpers.isRareCandyCard({ id: 'trainer_other', name: '博士の研究' }), false,
    'unrelated Trainers must not be treated as Rare Candy');
  assert.ok(runtimeHtml.includes('escapeHtml(JSON.stringify(o.evoCardId))'),
    'Rare Candy target IDs must be HTML-escaped before entering the inline click attribute');
  assert.equal(helpers.getRareCandyStage({ stage: null, jpDetail: { stageJa: '２進化' } }), 'Stage2',
    'full-width Japanese evolution labels must normalize to Stage 2');
  assert.equal(helpers.getRareCandyStage({ stage: 'Stage 2' }), 'Stage2',
    'English spaced Stage 2 labels must normalize to Stage 2');

  const supplement = {
    sourceCodes: ['a1', 'a3', 'b2b'],
    gameplayLoaded: new Set(['a3']),
    calls: [],
    async loadSet(code) {
      this.calls.push(code);
      if (code === 'a1') {
        Object.assign(dragonite, {
          name: 'カイリュー', jpName: 'カイリュー',
          category: 'Pokemon', stage: 'Stage2', hp: 150
        });
      }
      this.gameplayLoaded.add(code);
    }
  };
  const board = {
    active: null,
    bench: [{
      cardId: dratiniId, hp: 60, maxHp: 80, turnPlayed: 0,
      energies: [], under: [], status: null, statusEffects: [], temporaryFlags: {}
    }],
    hand: [dragoniteId, candyId],
    discard: []
  };
  assert.deepEqual(helpers.getRareCandyPreloadSetCodes(board, CARD_MAP, supplement), ['a1'],
    'the unclassified Dragonite in hand must schedule its source gameplay shard');

  const timingStart = runtimeHtml.indexOf('      isFirstTurnFor(side) {');
  const timingEnd = runtimeHtml.indexOf('      canUseSupporter(side) {', timingStart);
  assert.ok(timingStart >= 0 && timingEnd > timingStart, 'the real turn/evolution timing methods must exist');
  const timingMethods = new Function('RULES', 'CARD_MAP',
    'return ({' + runtimeHtml.slice(timingStart, timingEnd) + '\n});'
  )({ NO_EVOLVE_ON_OWN_FIRST_TURN: true }, CARD_MAP);

  const optionsStart = runtimeHtml.indexOf('      getRareCandyOptions(side) {');
  const optionsEnd = runtimeHtml.indexOf('      resolveRareCandy(side, evoCardId', optionsStart);
  const trainerStart = runtimeHtml.indexOf('      async execTrainer(side, hIdx) {');
  const trainerEnd = runtimeHtml.indexOf('\n      resolveOpponentActiveSwitch(', trainerStart);
  const evolveStart = runtimeHtml.indexOf('      evolveCard(side, hIdx, z, i, allowRareCandy = false, deferRenderAndSync = false) {');
  const evolveEnd = runtimeHtml.indexOf('      getRareCandyOptions(side) {', evolveStart);
  const resolveStart = runtimeHtml.indexOf("      resolveRareCandy(side, evoCardId, z, i, candyCardId = 't_rare_candy') {");
  const resolveEnd = runtimeHtml.indexOf('      async resolveMisty(side, z, i) {', resolveStart);
  for (const [label, a, b] of [
    ['Rare Candy options', optionsStart, optionsEnd],
    ['Trainer execution', trainerStart, trainerEnd],
    ['evolution resolution', evolveStart, evolveEnd],
    ['Rare Candy resolution', resolveStart, resolveEnd]
  ]) assert.ok(a >= 0 && b > a, label + ' method must exist');

  const modal = {};
  const notices = [];
  const ui = {
    toast(message) { notices.push(String(message)); },
    renderMiniCard(cardId) { return '<card>' + cardId + '</card>'; },
    openSelectModal(title, body, rareCandyMode) {
      Object.assign(modal, { title, body, rareCandyMode });
    }
  };
  const getCardDisplayName = card => card?.jpName || card?.name || '';
  const escapeHtml = value => String(value ?? '');
  const getOptions = new Function(
    'CARD_MAP', 'CARDS', 'isKnownRareCandyLine', 'isEvolutionFrom', 'getRareCandyStage',
    'return ({' + runtimeHtml.slice(optionsStart, optionsEnd) + '\n}).getRareCandyOptions;'
  )(CARD_MAP, CARDS, helpers.isKnownRareCandyLine, helpers.isEvolutionFrom, helpers.getRareCandyStage);
  const execTrainer = new Function(
    'CARD_MAP', 'CARD_DATA_SUPPLEMENT', 'isRareCandyCard', 'getRareCandyPreloadSetCodes', 'getRareCandyStage',
    'ui', 'getCardDisplayName', 'escapeHtml',
    'return ({' + runtimeHtml.slice(trainerStart, trainerEnd) + '\n}).execTrainer;'
  )(CARD_MAP, supplement, helpers.isRareCandyCard, helpers.getRareCandyPreloadSetCodes, helpers.getRareCandyStage,
    ui, getCardDisplayName, escapeHtml);
  const evolveCard = new Function(
    'CARD_MAP', 'CARDS', 'isEvolutionFrom', 'isKnownRareCandyLine', 'getRareCandyStage',
    'sound', 'battleVfx', 'getCardDisplayName',
    'return ({' + runtimeHtml.slice(evolveStart, evolveEnd) + '\n}).evolveCard;'
  )(CARD_MAP, CARDS, helpers.isEvolutionFrom, helpers.isKnownRareCandyLine, helpers.getRareCandyStage,
    { rarePull() {} }, { triggerBurst() {} }, getCardDisplayName);
  const resolveRareCandy = new Function(
    'CARD_MAP', 'ui',
    'return ({' + runtimeHtml.slice(resolveStart, resolveEnd) + '\n}).resolveRareCandy;'
  )(CARD_MAP, ui);

  const battle = {
    p: board,
    o: { active: null, bench: [], hand: [], discard: [] },
    over: false, actionLocked: false, pendingRareCandy: false,
    currentSide: 'player', phase: 'play', turn: 3, isFirstTurnPlayer: true, sessionId: 41,
    isOnlineP2P: false,
    getPokemonAbilityEffect() { return {}; },
    ...timingMethods,
    getRareCandyOptions: getOptions,
    evolveCard,
    resolveRareCandy,
    showCutin() {},
    log() {},
    render() { this.renderCount = (this.renderCount || 0) + 1; },
    syncToPeer() {}
  };

  // Use the real Trainer execution method: it must load Dragonite's shard, then show Dratini.
  await execTrainer.call(battle, 'player', 1);
  assert.deepEqual(supplement.calls, ['a1'],
    'using Rare Candy with a collection-only Dragonite must load its A1 gameplay shard');
  assert.equal(battle.pendingRareCandy, true, 'a valid target must open the Rare Candy selection state');
  assert.equal(modal.rareCandyMode, true, 'the target picker must use Rare Candy selection mode');
  assert.match(modal.title, /ふしぎなアメ/);
  assert.match(modal.body, /ミニリュウ/,
    'the benched Dratini must appear as an available evolution target');
  assert.deepEqual(board.hand, [dragoniteId, candyId],
    'both cards must stay in hand until the target is confirmed');

  // Confirm the actual target and exercise the atomic evolution + Item discard path.
  const resolved = resolveRareCandy.call(battle, 'player', dragoniteId, 'bench', 0, candyId);
  assert.equal(resolved, true, 'Rare Candy must resolve after the player confirms Dratini');
  assert.equal(board.bench[0].cardId, dragoniteId, 'benched Dratini must evolve directly into Dragonite');
  assert.deepEqual(board.bench[0].under, [dratiniId], 'Dratini must stay under Dragonite as the evolution stack');
  assert.deepEqual(board.hand, [], 'Dragonite and Rare Candy must both leave the hand');
  assert.deepEqual(board.discard, [candyId], 'Rare Candy must move to the discard pile');
  assert.equal(battle.pendingRareCandy, false, 'the pending selection flag must clear after evolution');
  assert.equal(battle.actionLocked, false, 'battle actions must unlock after evolution');

  console.log('All Rare Candy / Dragonite runtime regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
