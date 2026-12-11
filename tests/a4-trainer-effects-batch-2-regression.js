'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchIlimaKaiIonoTrainers } = require('../functions/ilima-kai-iono-trainers.mjs');
const { patchA4TrainerEffectsBatch1 } = require('../functions/a4-trainer-effects-batch-1.mjs');
const { patchMatsumotoHitotoshiiCard } = require('../functions/matsumoto-hitotoshii-card.mjs');
const { patchA4TrainerEffectsBatch2 } = require('../functions/a4-trainer-effects-batch-2.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const withIlima = patchIlimaKaiIonoTrainers(source);
const withBatch1 = patchA4TrainerEffectsBatch1(withIlima);
const withMatsumoto = patchMatsumotoHitotoshiiCard(withBatch1);
const html = patchA4TrainerEffectsBatch2(withMatsumoto);

assert.notEqual(html, withMatsumoto, 'A4 Trainer batch 2 must apply after the coin animation extension');
assert.equal(patchA4TrainerEffectsBatch2(html), html, 'A4 Trainer batch 2 must be idempotent');
assert.match(html, /effectId==='t_fisherman'/, 'Fisherman must have a separate effect path');
assert.match(html, /effectId==='t_mikan'/, 'Mikan must have a separate effect path');
assert.match(html, /effectId==='t_hiker'/, 'Hiker must have a separate effect path');
assert.match(html, /resultMessages/, 'Fisherman must use card-specific coin-toss result messages');
assert.match(html, /pendingHikerOrder/, 'Hiker must retain its ordered-card selection state');
assert.match(html, /reductionFromOpponent/, 'Mikan damage reduction must only apply to the opponent\'s Pokémon attacks');

const cards = {
  fisherman: { id: 'fisherman', name: '釣り人', category: 'Trainer', subType: 'Supporter', playableEffectCardId: 't_fisherman' },
  mikan: { id: 'mikan', name: 'ミカン', category: 'Trainer', subType: 'Supporter', playableEffectCardId: 't_mikan' },
  hiker: { id: 'hiker', name: 'やまおとこ', category: 'Trainer', subType: 'Supporter', playableEffectCardId: 't_hiker' },
  waterA: { id: 'waterA', name: 'ゼニガメ', category: 'Pokemon', type: 'Water', hp: 60 },
  waterB: { id: 'waterB', name: 'ラプラス', category: 'Pokemon', type: 'Water', hp: 100 },
  waterC: { id: 'waterC', name: 'コイキング', category: 'Pokemon', type: 'Water', hp: 30 },
  firePokemon: { id: 'firePokemon', name: 'ヒトカゲ', category: 'Pokemon', type: 'Fire', hp: 60 },
  steelix: { id: 'steelix', name: 'ハガネール', sourceNameEN: 'Steelix', category: 'Pokemon', type: 'Metal', hp: 160 },
  skarmoryEx: { id: 'skarmoryEx', name: 'エアームドex', sourceNameEN: 'Skarmory ex', category: 'Pokemon', type: 'Metal', isEx: true, hp: 140 },
  fightingA: { id: 'fightingA', name: 'サイホーン', category: 'Pokemon', type: 'Fighting', hp: 70 },
  fightingB: { id: 'fightingB', name: 'サイドン', category: 'Pokemon', type: 'Fighting', hp: 120 },
  trainerA: { id: 'trainerA', name: 'テストカードA', category: 'Trainer', subType: 'Item' },
  trainerB: { id: 'trainerB', name: 'テストカードB', category: 'Trainer', subType: 'Item' }
};
const getName = card => card?.name || 'カード';
const quietSound = { draw() {}, energy() {} };
const modalCalls = [];
const ui = {
  toast() {},
  closeSelectModal() {},
  openSelectModal(title, body, locked) { modalCalls.push({ title, body, locked }); },
  renderMiniCard(cardId) { return '<div data-card="' + cardId + '"></div>'; }
};

function extractMethod(sourceText, startMarker, endMarker, name, bindings = {}) {
  const start = sourceText.indexOf(startMarker);
  const end = sourceText.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, name + ' method must exist');
  const method = sourceText.slice(start, end).trim();
  const args = ['CARD_MAP', 'getCardDisplayName', 'sound', 'ui', 'onlineLobby', 'isRareCandyCard', 'escapeHtml', 'TYPE_META'];
  const defaults = [cards, getName, quietSound, ui, { conn: { send() {} } }, () => false, value => String(value || ''), {}];
  const values = args.map((key, index) => Object.prototype.hasOwnProperty.call(bindings, key) ? bindings[key] : defaults[index]);
  return new Function(...args, 'return ({' + method + '}).' + name + ';')(...values);
}

const execTrainer = extractMethod(
  html, '      async execTrainer(side, hIdx) {', '\n      resolveIlima(', 'execTrainer'
);

(async () => {
  const originalRandom = Math.random;
  try {
    const randomValues = [0.1, 0.4, 0.9, 0.2, 0.1];
    let randomIndex = 0;
    Math.random = () => randomValues[randomIndex++] ?? 0.1;

    const fishermanBoard = {
      hand: ['fisherman', 'trainerA'], discard: ['waterA', 'firePokemon', 'waterB', 'waterC'],
      active: { cardId: 'waterA', hp: 60, maxHp: 60, energies: [] }, bench: [],
      deck: [], supporterUsed: false
    };
    const coinCalls = [];
    const fishermanLogs = [];
    const fishermanBattle = {
      p: fishermanBoard, o: { hand: [], deck: [], discard: [], active: null, bench: [] },
      over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 3,
      isOnlineP2P: false,
      canUseSupporter() { return true; },
      playCoinTossSequence(...args) { coinCalls.push(args); return Promise.resolve(); },
      shuffle(cardsInDeck) { return cardsInDeck; },
      drawCards() {},
      log(message) { fishermanLogs.push(message); },
      render() {}
    };
    await execTrainer.call(fishermanBattle, 'player', 0);
    assert.deepEqual(coinCalls[0][2], [true, true, false],
      'Fisherman must flip three independent coins and count heads');
    assert.deepEqual(coinCalls[0][3], ['1回目：オモテ！', '2回目：オモテ！', '3回目：ウラ！'],
      'Fisherman must display the correct result for each coin');
    assert.equal(fishermanBoard.hand.length, 3, 'Fisherman must recover one Water Pokémon for each head');
    assert.deepEqual(fishermanBoard.hand.slice(1).sort(), ['waterA', 'waterB'],
      'Fisherman must recover Water Pokémon only, without selecting the same discard entry twice');
    assert.deepEqual(fishermanBoard.discard.sort(), ['firePokemon', 'fisherman', 'waterC'],
      'Fisherman must leave non-Water Pokémon and unrecovered Water Pokémon in the discard');
    assert.equal(fishermanBoard.supporterUsed, true, 'Fisherman must consume the Supporter for the turn');
    assert.ok(fishermanLogs.some(message => message.includes('オモテ2回')),
      'Fisherman must log the number of heads');

    const mikanBoard = {
      hand: ['mikan'], discard: [],
      active: { cardId: 'steelix', hp: 160, maxHp: 160, energies: [] },
      bench: [{ cardId: 'skarmoryEx', hp: 140, maxHp: 140, energies: [] }],
      deck: [], supporterUsed: false
    };
    const mikanBattle = {
      p: mikanBoard, o: { hand: [], deck: [], discard: [], active: null, bench: [] },
      over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 5,
      isOnlineP2P: false, canUseSupporter() { return true; },
      log() {}, render() {}
    };
    await execTrainer.call(mikanBattle, 'player', 0);
    for (const inst of [mikanBoard.active, ...mikanBoard.bench]) {
      assert.equal(inst.attackDamageReduction, 50, 'Mikan must give each Steelix / Skarmory ex 50 damage reduction');
      assert.equal(inst.attackDamageReductionUntilTurn, 6, 'Mikan must keep its protection through the opponent\'s next turn');
    }

    const attackDamageAfterDefenses = extractMethod(
      html,
      '      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackingSide=null) {',
      '\n      preventFirstAttackDamage(',
      'attackDamageAfterDefenses'
    );
    const steelDefender = mikanBoard.active;
    const damageBattle = {
      p: { active: steelDefender, bench: [mikanBoard.bench[0]] },
      o: { active: { cardId: 'firePokemon' }, bench: [] },
      turn: 6,
      isAttackProtected() { return false; },
      hasPokemonNamed() { return false; }
    };
    assert.equal(
      attackDamageAfterDefenses.call(damageBattle, steelDefender, 100, 'Fire', false, 'opp'),
      50,
      'Mikan must reduce opponent Pokémon attack damage by exactly 50'
    );
    assert.equal(
      attackDamageAfterDefenses.call(damageBattle, steelDefender, 100, 'Fire', false, 'player'),
      100,
      'Mikan must not reduce damage from the defending player\'s own Pokémon attacks'
    );
    damageBattle.turn = 7;
    assert.equal(
      attackDamageAfterDefenses.call(damageBattle, steelDefender, 100, 'Fire', false, 'opp'),
      100,
      'Mikan protection must expire after the opponent\'s next turn'
    );

    const fightingBoard = {
      hand: ['hiker'], discard: [],
      active: { cardId: 'fightingA', hp: 70, maxHp: 70, energies: [] },
      bench: [{ cardId: 'fightingB', hp: 120, maxHp: 120, energies: [] }],
      deck: ['trainerA', 'trainerB', 'waterC'],
      supporterUsed: false
    };
    const hikerBattle = {
      p: fightingBoard, o: { hand: [], deck: [], discard: [], active: null, bench: [] },
      over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 8,
      sessionId: 'session-hiker', isOnlineP2P: false,
      canUseSupporter() { return true; },
      log() {}, render() {}, syncToPeer() {}
    };
    const openHikerOrderSelection = extractMethod(
      html,
      '      openHikerOrderSelection() {',
      '\n      resolveHikerOrder(selectionIndex) {',
      'openHikerOrderSelection'
    );
    const resolveHikerOrder = extractMethod(
      html,
      '      resolveHikerOrder(selectionIndex) {',
      '\n      resolveElementalSwitch(',
      'resolveHikerOrder'
    );
    hikerBattle.openHikerOrderSelection = openHikerOrderSelection;
    await execTrainer.call(hikerBattle, 'player', 0);
    assert.deepEqual(fightingBoard.deck, ['waterC'],
      'Hiker must inspect exactly as many cards as the number of own Fighting Pokémon');
    assert.equal(hikerBattle.pendingHikerOrder.remainingCards.length, 2);
    assert.equal(hikerBattle.actionLocked, true, 'Hiker must keep the battle locked while the player arranges cards');
    assert.equal(fightingBoard.supporterUsed, true, 'Hiker must consume the Supporter for the turn');
    assert.equal(modalCalls.at(-1).locked, true, 'Hiker card-order choices must not be dismissible before completion');

    assert.equal(resolveHikerOrder.call(hikerBattle, 1), true,
      'Hiker must allow the player to choose the first card in the new order');
    assert.equal(resolveHikerOrder.call(hikerBattle, 0), true,
      'Hiker must allow the player to choose the next remaining card');
    assert.deepEqual(fightingBoard.deck, ['trainerB', 'trainerA', 'waterC'],
      'Hiker must place the chosen order back on top of the deck');
    assert.equal(hikerBattle.pendingHikerOrder, null, 'Hiker must clear its temporary selection state');
    assert.equal(hikerBattle.actionLocked, false, 'Hiker must unlock the battle after ordering is complete');

    const cappedHandBoard = {
      hand: ['fisherman', ...Array(9).fill('trainerA')], discard: ['waterA', 'waterB'],
      active: { cardId: 'waterA', hp: 60, maxHp: 60, energies: [] }, bench: [],
      deck: [], supporterUsed: false
    };
    const cappedHandBattle = {
      p: cappedHandBoard, o: { hand: [], deck: [], discard: [], active: null, bench: [] },
      over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 4,
      isOnlineP2P: false, canUseSupporter() { return true; },
      playCoinTossSequence() { return Promise.resolve(); },
      shuffle(cardsInDeck) { return cardsInDeck; }, drawCards() {}, log() {}, render() {}
    };
    const cappedRandomValues = [0.1, 0.1, 0.1, 0.1];
    let cappedRandomIndex = 0;
    Math.random = () => cappedRandomValues[cappedRandomIndex++] ?? 0.1;
    await execTrainer.call(cappedHandBattle, 'player', 0);
    assert.equal(cappedHandBoard.hand.length, 10,
      'Fisherman must never exceed the ten-card hand limit');
    assert.equal(cappedHandBoard.discard.filter(cardId => cardId === 'waterA' || cardId === 'waterB').length, 1,
      'Fisherman must stop recovering Water Pokémon when the hand reaches ten cards');

    const noFightingBoard = {
      hand: ['hiker'], discard: [],
      active: { cardId: 'firePokemon', hp: 60, maxHp: 60, energies: [] },
      bench: [], deck: ['trainerA', 'trainerB'], supporterUsed: false
    };
    const noFightingBattle = {
      p: noFightingBoard, o: { hand: [], deck: [], discard: [], active: null, bench: [] },
      over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 9,
      sessionId: 'session-no-fighting', isOnlineP2P: false,
      canUseSupporter() { return true; }, log() {}, render() {}
    };
    await execTrainer.call(noFightingBattle, 'player', 0);
    assert.deepEqual(noFightingBoard.deck, ['trainerA', 'trainerB'],
      'Hiker must not remove cards from the deck when no Fighting Pokémon are in play');
    assert.equal(noFightingBattle.pendingHikerOrder, undefined,
      'Hiker must not open a selection when no cards can be inspected');
    assert.equal(noFightingBattle.actionLocked, false,
      'Hiker must not leave the battle locked when there is no legal selection');

    console.log('A4 Trainer batch 2 Fisherman, Mikan, and Hiker regression checks passed.');
  } finally {
    Math.random = originalRandom;
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
