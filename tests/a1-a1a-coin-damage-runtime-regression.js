'use strict';

// Runtime coverage for variable-damage coin attacks in the A1/A1a 128-print batch.
// Every scenario calls the production battle.attack method, not only the parser or
// damage-preview helper.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { HTML_RUNTIME_PATCHES } = require('../scripts/pages-runtime-patches.mjs');

const fixture = JSON.parse(fs.readFileSync('tests/fixtures/a1-a1a-128-gameplay.json', 'utf8'));
const rawHtml = fs.readFileSync('index.html', 'utf8');
let html = rawHtml;
for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
  html = applyPatch(html);
  assert.equal(typeof html, 'string', name + ' must return the production HTML string');
}

function method(name, signature) {
  const start = html.indexOf(signature || ('\n      ' + name + '('));
  assert.ok(start >= 0, 'missing production method: ' + name);
  const end = html.indexOf('\n      },', start);
  assert.ok(end > start, 'could not isolate production method: ' + name);
  return html.slice(start, end + 8);
}

const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
const parseGenericEffect = new Function(
  'return ({' + method('parseGenericEffect') + '}).parseGenericEffect;'
)();
const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();

const ENERGY_MAP = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
  F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
};
const parserContext = {
  energyMap: ENERGY_MAP,
  energyEffectType(value) {
    const raw = String(value || '').trim();
    const code = raw.toUpperCase();
    return ENERGY_MAP[code] || ({
      grass: 'Grass', fire: 'Fire', water: 'Water', lightning: 'Lightning',
      psychic: 'Psychic', fighting: 'Fighting', darkness: 'Darkness',
      metal: 'Metal', colorless: 'Colorless', dragon: 'Dragon'
    })[raw.toLowerCase()] || null;
  },
  parseCost(value) { return parseCost.call(this, value); }
};
parserContext.parseGenericEffect = function (value) {
  return parseGenericEffect.call(this, value);
};

const CARD_MAP = {};
for (const gameCard of fixture) {
  const parsedAttacks = attacksFrom.call(parserContext, {
    attacks: Object.fromEntries(gameCard.attacks.map((attack, index) => [String(index + 1), attack]))
  });
  CARD_MAP[gameCard.id] = {
    id: gameCard.id,
    name: gameCard.name,
    sourceNameEN: gameCard.name,
    jpName: gameCard.nameJa,
    category: 'Pokemon',
    type: gameCard.type,
    stage: gameCard.stage,
    hp: gameCard.health,
    maxHp: gameCard.health,
    retreat: gameCard.retreat,
    weakness: gameCard.weakness || 'None',
    isEx: !!gameCard.ex,
    evolvesFrom: gameCard.evolvesFrom || null,
    attacks: parsedAttacks.map((attack, index) => ({
      ...attack,
      jpName: gameCard.attacks[index].name
    })),
    ability: null
  };
}
CARD_MAP.__COIN_TEST_DEFENDER__ = {
  id: '__COIN_TEST_DEFENDER__',
  name: 'Neutral Defender',
  jpName: '検証用の相手',
  category: 'Pokemon',
  type: 'Colorless',
  stage: 'Basic',
  hp: 5000,
  maxHp: 5000,
  retreat: 1,
  weakness: 'None',
  isEx: false,
  attacks: []
};

const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
const document = { getElementById() { return null; }, querySelectorAll() { return []; } };
const ui = {
  toast() {},
  openSelectModal() {},
  renderMiniCard() { return '<card>'; }
};
const sound = {
  attack() {}, superEffective() {}, draw() {}, energy() {}, heal() {}, coin() {}
};

const canPay = new Function('CARD_MAP',
  'return ({' + method('canPay') + '}).canPay;'
)(CARD_MAP);
const getAttackAvailability = new Function('CARD_MAP',
  'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
)(CARD_MAP);
const calcDamagePreview = new Function('CARD_MAP',
  'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
)(CARD_MAP);
const attackDamageAfterDefenses = new Function('CARD_MAP',
  'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
)(CARD_MAP);
const attackDamageWithActiveWeakness = new Function('CARD_MAP',
  'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;'
)(CARD_MAP);
const isAttackProtected = new Function(
  'return ({' + method('isAttackProtected') + '}).isAttackProtected;'
)();
const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
)(CARD_MAP, getCardDisplayName);
const resolveAttackChoice = new Function(
  'return ({' + method('resolveAttackChoice') + '}).resolveAttackChoice;'
)();
const createInst = new Function('CARD_MAP',
  'return ({' + method('createInst') + '}).createInst;'
)(CARD_MAP);
const shuffle = new Function('return ({' + method('shuffle') + '}).shuffle;')();
const resolveRandomDeckSearch = new Function('CARD_MAP', 'ui', 'getCardDisplayName',
  'return ({' + method('resolveRandomDeckSearch') + '}).resolveRandomDeckSearch;'
)(CARD_MAP, ui, getCardDisplayName);
const drawCards = new Function('sound',
  'return ({' + method('drawCards') + '}).drawCards;'
)(sound);
const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
)(CARD_MAP, getCardDisplayName);
const shouldApplyCoinEnergyAttachment = new Function(
  'return ({' + method('shouldApplyCoinEnergyAttachment') + '}).shouldApplyCoinEnergyAttachment;'
)();
const resolveAttackActivationChance = new Function(
  'return ({' + method('resolveAttackActivationChance') + '}).resolveAttackActivationChance;'
)();
const reflectMatsumotoDamage = new Function(
  'CARD_MAP', 'getCardDisplayName', 'return ({' + method('reflectMatsumotoDamage') + '}).reflectMatsumotoDamage;'
)(CARD_MAP, getCardDisplayName);
const getVictoryTarget = new Function(
  'return ({' + method('getVictoryTarget') + '}).getVictoryTarget;'
)();
const applyOpponentBenchDamage = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('applyOpponentBenchDamage') + '}).applyOpponentBenchDamage;'
)(CARD_MAP, getCardDisplayName);
const clearSpecialConditions = new Function('return ({' + method('clearSpecialConditions') + '}).clearSpecialConditions;')();
const nightmareAura = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('nightmareAura') + '}).nightmareAura;'
)(CARD_MAP, getCardDisplayName);
const chooseOwnActiveIndex = new Function('CARD_MAP',
  'return ({' + method('chooseOwnActiveIndex') + '}).chooseOwnActiveIndex;'
)(CARD_MAP);
const resolveSabrina = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('resolveSabrina') + '}).resolveSabrina;'
)(CARD_MAP, getCardDisplayName);
const resolveOpponentActiveSwitch = new Function('ui',
  'return ({' + method('resolveOpponentActiveSwitch') + '}).resolveOpponentActiveSwitch;'
)(ui);
const hasAvailableVictoryStar = new Function('CARD_MAP',
  'return ({' + method('hasAvailableVictoryStar') + '}).hasAvailableVictoryStar;'
)(CARD_MAP);
const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
)(CARD_MAP, getCardDisplayName);

const attackStart = html.indexOf(
  '      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {'
);
const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method exists');
const attack = new Function(
  'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
  'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
  'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
)(
  CARD_MAP, ui, document, getCardDisplayName, getCardDisplayAttackName,
  { triggerAttackVfx() {} },
  sound,
  {
    Grass: { code: '草' }, Fire: { code: '炎' }, Water: { code: '水' },
    Lightning: { code: '雷' }, Psychic: { code: '超' }, Fighting: { code: '闘' },
    Darkness: { code: '悪' }, Metal: { code: '鋼' }, Colorless: { code: '無' }
  },
  {},
  value => String(value ?? ''),
  () => {}
);

const logs = [];
const damageEvents = [];
const testedEffectAttackKeys = new Set();
const testedRuntimeAttackKeys = new Set();
const testedCpuRuntimeAttackKeys = new Set();
const battle = {
  p: null, o: null, turn: 4, sessionId: 1,
  over: false, actionLocked: false, phase: 'play', currentSide: 'player',
  pendingSelfKO: false, isOnlineP2P: false,
  pendingAttackChoice: null, pendingPromotionNext: null,
  pendingCpuPromotionAfterPlayer: false,
  isFirstTurnFor() { return false; },
  getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
  canPay(...args) { return canPay.call(this, ...args); },
  calcDamagePreview(...args) { return calcDamagePreview.call(this, ...args); },
  attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
  attackDamageWithActiveWeakness(...args) { return attackDamageWithActiveWeakness.call(this, ...args); },
  isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
  preventFirstAttackDamage(...args) { return preventFirstAttackDamage.call(this, ...args); },
  resolveAttackChoice(...args) { return resolveAttackChoice.apply(this, args); },
  shouldApplyCoinEnergyAttachment(...args) { return shouldApplyCoinEnergyAttachment.apply(this, args); },
  resolveAttackActivationChance(...args) { return resolveAttackActivationChance.apply(this, args); },
  reflectMatsumotoDamage(...args) { return reflectMatsumotoDamage.apply(this, args); },
  getVictoryTarget(...args) { return getVictoryTarget.apply(this, args); },
  applyOpponentBenchDamage(...args) { return applyOpponentBenchDamage.apply(this, args); },
  clearSpecialConditions(...args) { return clearSpecialConditions.apply(this, args); },
  nightmareAura(...args) { return nightmareAura.apply(this, args); },
  chooseOwnActiveIndex(...args) { return chooseOwnActiveIndex.apply(this, args); },
  resolveSabrina(...args) { return resolveSabrina.apply(this, args); },
  resolveOpponentActiveSwitch(...args) { return resolveOpponentActiveSwitch.apply(this, args); },
  hasAvailableVictoryStar(...args) { return hasAvailableVictoryStar.apply(this, args); },
  resolveKnockoutBatch(...args) { return resolveKnockoutBatch.apply(this, args); },
  energyEffectType(value) { return parserContext.energyEffectType(value); },
  getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || null; },
  hasPokemonNamed(side, name, excludeInst = null) {
    const board = side === 'player' ? this.p : this.o;
    const wanted = String(name || '').trim().toLowerCase();
    return [board?.active, ...(board?.bench || [])].filter(inst => inst && inst !== excludeInst).some(inst => {
      const card = CARD_MAP[inst.cardId] || {};
      return [card.sourceNameEN, card.name, card.jpName].filter(Boolean)
        .some(value => String(value).trim().toLowerCase() === wanted || String(value).trim().toLowerCase() === wanted + ' ex');
    });
  },
  applySpecialCondition(...args) { return applySpecialCondition.apply(this, args); },
  createInst(...args) { return createInst.apply(this, args); },
  shuffle(...args) { return shuffle.apply(this, args); },
  resolveRandomDeckSearch(...args) { return resolveRandomDeckSearch.apply(this, args); },
  drawCards(...args) { return drawCards.apply(this, args); },
  log(message) { logs.push(String(message)); },
  showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
  render() {},
  checkKO() {},
  endTurn() {},
  startTurn() {},
  endMatch() { this.over = true; },
  openPromotionSelector() {},
  attack
};

function runRuntimeAttack({ id, attackIndex = 0, rolls = [], extraEnergy = [], expectedDamage = null,
  opponentEnergies = [], opponentHand = [], expectedOpponentEnergies = null,
  expectedOpponentHand = null, expectedOwnHand = null, ownHand = [], ownDeck = [],
  expectedOwnDeck = null, expectedStatus = null, expectedStatusEffect = null, opponentStatus = null,
  opponentStatusEffects = [], ownBench = [], opponentBench = [], attackerHp = null,
  choice = null, expectedOpponentActiveHp = null, expectedOpponentBenchHps = null,
  expectedOwnBenchEnergies = null, expectedOpponentBenchEnergies = null,
  expectedAttackerEnergies = null, expectedAttackerHp = null,
  expectedOpponentActiveCardId = null, expectedOpponentBenchCardIds = null,
  expectedOwnActiveCardId = null, expectedOwnBenchCardIds = null,
  expectedAttackerPreventDamageUntilTurn = null, expectedAttackerDamageReduction = null,
  expectedAttackerDamageReductionUntilTurn = null, expectedOpponentAttackDamagePenalty = null,
  expectedOpponentAttackDamagePenaltyUntilTurn = null, expectedOpponentRetreatBlockedUntilTurn = null,
  expectedOpponentSupporterBlockedUntilTurn = null,
  expectCoinLog = rolls.length > 0, side = 'player', label }) {
  const card = CARD_MAP[id];
  assert.ok(card, label + ': card must exist in the frozen 128-print fixture');
  const selectedAttack = card.attacks[attackIndex];
  assert.ok(selectedAttack, label + ': selected attack must exist');
  const frozenCard = fixture.find(item => item.id === id);
  const frozenAttack = frozenCard?.attacks?.[attackIndex];
  assert.ok(frozenAttack, label + ': frozen print must contain the selected attack');
  testedRuntimeAttackKeys.add(id + '#' + attackIndex);
  if (side === 'opp') testedCpuRuntimeAttackKeys.add(id + '#' + attackIndex);
  assert.equal(selectedAttack.unsupportedEffect, false, label + ': effect must be supported by parser');
  if (String(frozenAttack.effect || '').trim()) {
    testedEffectAttackKeys.add(id + '#' + attackIndex);
    assert.ok(selectedAttack.genericEffect, label + ': effect parser result must be present');
  }

  const attacker = {
    cardId: id,
    hp: attackerHp ?? card.hp,
    maxHp: card.hp,
    energies: [...selectedAttack.cost, ...extraEnergy],
    status: null,
    statusEffects: [],
    under: [],
    tool: null,
    turnPlayed: 1,
    attackBlockedUntilTurn: 0
  };
  const defender = {
    cardId: '__COIN_TEST_DEFENDER__',
    hp: 5000,
    maxHp: 5000,
    energies: [...opponentEnergies],
    status: opponentStatus,
    statusEffects: [...opponentStatusEffects],
    under: [],
    tool: null
  };
  const makeBenchInstance = spec => {
    const cardId = typeof spec === 'string' ? spec : spec.cardId;
    const cardData = CARD_MAP[cardId] || CARD_MAP.__COIN_TEST_DEFENDER__;
    const maxHp = Number(typeof spec === 'string' ? cardData.hp : (spec.maxHp ?? cardData.hp)) || 100;
    return {
      cardId,
      hp: Number(typeof spec === 'string' ? maxHp : (spec.hp ?? maxHp)),
      maxHp,
      energies: [...(typeof spec === 'string' ? [] : (spec.energies || []))],
      status: null, statusEffects: [], under: [], tool: null,
      turnPlayed: 1, attackBlockedUntilTurn: 0
    };
  };
  const ownBenchInstances = ownBench.map(makeBenchInstance);
  const opponentBenchInstances = opponentBench.map(makeBenchInstance);
  const own = {
    active: attacker, bench: ownBenchInstances, hand: [...ownHand], deck: [...ownDeck], discard: [],
    points: 0, dmgBonus: 0, energyTypes: Object.values(ENERGY_MAP),
    lastKOByOpponentAttack: null, supporterUsed: false, name: side === 'player' ? 'Player' : 'Opponent'
  };
  const other = {
    active: defender, bench: opponentBenchInstances, hand: [...opponentHand], deck: [], discard: [],
    points: 0, dmgBonus: 0, energyTypes: Object.values(ENERGY_MAP),
    lastKOByOpponentAttack: null, supporterUsed: false, name: side === 'player' ? 'Opponent' : 'Player'
  };
  battle.p = side === 'player' ? own : other;
  battle.o = side === 'player' ? other : own;
  battle.turn = 4;
  battle.currentSide = side;
  battle.actionLocked = false;
  battle.over = false;
  battle.phase = 'play';
  battle.pendingSelfKO = false;
  battle.pendingAttackChoice = null;
  battle.pendingPromotionNext = null;
  battle.pendingCpuPromotionAfterPlayer = false;
  logs.splice(0);
  damageEvents.splice(0);

  let index = 0;
  const previousRandom = Math.random;
  Math.random = () => (index < rolls.length ? rolls[index++] : 0.99);
  try {
    battle.attack(side, attackIndex, null, choice);
  } finally {
    Math.random = previousRandom;
  }
  const expectedActiveHp = expectedOpponentActiveHp ?? (expectedDamage === null ? 5000 : 5000 - expectedDamage);
  assert.equal(defender.hp, expectedActiveHp,
    label + ': production battle.attack must apply the expected Active damage');
  assert.deepEqual(attacker.energies, expectedAttackerEnergies ?? [...selectedAttack.cost, ...extraEnergy],
    label + ': production attack must leave the expected attacker Energy');
  if (expectedAttackerHp !== null) {
    const attackerAfterAttack = own.active === attacker ? own.active : own.bench.find(inst => inst.cardId === id);
    assert.equal(attackerAfterAttack?.hp, expectedAttackerHp,
      label + ': the attacker must have the expected remaining HP');
  }
  if (expectCoinLog) assert.ok(logs.some(message => message.includes('コイントス！')),
    label + ': the actual coin result must be recorded in the battle log');
  if (expectedOpponentActiveCardId) assert.equal(other.active.cardId, expectedOpponentActiveCardId,
    label + ': the expected Pokémon must occupy the opponent Active Spot');
  if (expectedOwnActiveCardId) assert.equal(own.active.cardId, expectedOwnActiveCardId,
    label + ': the expected Pokémon must occupy your Active Spot');
  if (expectedOwnBenchCardIds) assert.deepEqual(own.bench.map(inst => inst.cardId), expectedOwnBenchCardIds,
    label + ': own Bench order must match the expected state');
  if (expectedAttackerHp !== null) {
    const attackerStillActive = own.active === attacker;
    const attackerAfterAttack = attackerStillActive ? own.active : own.bench.find(inst => inst.cardId === id);
    assert.equal(attackerAfterAttack?.hp, expectedAttackerHp,
      label + ': the attacker must have the expected remaining HP');
  }
  if (expectedAttackerPreventDamageUntilTurn !== null) assert.equal(attacker.preventAttackDamageUntilTurn, expectedAttackerPreventDamageUntilTurn,
    label + ': the production attack must set the damage-and-effect prevention turn');
  if (expectedAttackerDamageReduction !== null) assert.equal(attacker.attackDamageReduction, expectedAttackerDamageReduction,
    label + ': the production attack must set the next-turn damage reduction amount');
  if (expectedAttackerDamageReductionUntilTurn !== null) assert.equal(attacker.attackDamageReductionUntilTurn, expectedAttackerDamageReductionUntilTurn,
    label + ': the production attack must set the next-turn damage reduction duration');
  if (expectedOpponentAttackDamagePenalty !== null) assert.equal(other.active.attackDamagePenalty, expectedOpponentAttackDamagePenalty,
    label + ': the production attack must set the Defending Pokémon damage penalty');
  if (expectedOpponentAttackDamagePenaltyUntilTurn !== null) assert.equal(other.active.attackDamagePenaltyUntilTurn, expectedOpponentAttackDamagePenaltyUntilTurn,
    label + ': the production attack must set the Defending Pokémon penalty duration');
  if (expectedOpponentRetreatBlockedUntilTurn !== null) assert.equal(other.active.retreatBlockedUntilTurn, expectedOpponentRetreatBlockedUntilTurn,
    label + ': the production attack must block the Defending Pokémon Retreat');
  if (expectedOpponentSupporterBlockedUntilTurn !== null) assert.equal(other.supporterBlockedUntilTurn, expectedOpponentSupporterBlockedUntilTurn,
    label + ': the production attack must set the opponent Supporter lock duration');
  if (expectedOpponentBenchHps) assert.deepEqual(other.bench.map(inst => inst.hp), expectedOpponentBenchHps,
    label + ': opponent Bench damage must affect the selected Pokémon only');
  if (expectedOwnBenchEnergies) assert.deepEqual(own.bench.map(inst => inst.energies), expectedOwnBenchEnergies,
    label + ': own Bench Energy must match the expected state');
  if (expectedOpponentBenchEnergies) assert.deepEqual(other.bench.map(inst => inst.energies), expectedOpponentBenchEnergies,
    label + ': opponent Bench Energy must match the expected state');
  if (expectedOpponentBenchCardIds) assert.deepEqual(other.bench.map(inst => inst.cardId), expectedOpponentBenchCardIds,
    label + ': opponent Bench order must match the expected state');
  if (expectedStatus) {
    assert.ok(defender.status === expectedStatus || defender.statusEffects.includes(expectedStatus),
      label + ': production attack resolution must store the condition in its correct status field');
  } else {
    assert.equal(defender.status, null, label + ': no conditional status should be applied');
  }
  if (expectedStatusEffect) assert.ok(defender.statusEffects.includes(expectedStatusEffect),
    label + ': production status processing must retain the expected special condition');
  if (expectedOwnHand) assert.deepEqual(own.hand, expectedOwnHand,
    label + ': the player hand must match the exact post-attack draw state');
  if (expectedOwnDeck) assert.deepEqual(own.deck, expectedOwnDeck,
    label + ': the player deck must match the exact post-attack search/draw state');
  if (expectedOpponentEnergies) {
    assert.deepEqual(defender.energies, expectedOpponentEnergies,
      label + ': the opponent Active Energy effect must resolve exactly');
  }
  if (expectedOpponentHand) {
    assert.deepEqual(other.hand, expectedOpponentHand,
      label + ': the opponent hand effect must resolve exactly');
  }
  return { attacker, defender, own, other, logs: [...logs], attack: selectedAttack, coinsConsumed: index };
}

// Fixed coin sequences cover each variable-damage coin family represented in this batch.
runRuntimeAttack({
  id: 'A1-104', attackIndex: 1, rolls: [0.1, 0.1, 0.9, 0.9],
  expectedDamage: 100, label: 'A1-104 Zapdos ex: 2 heads out of 4, 50 damage per heads'
});
runRuntimeAttack({
  id: 'A1-111', rolls: [0.1],
  expectedDamage: 80, label: 'A1-111 Heliolisk: printed 40 plus 40 on heads'
});
runRuntimeAttack({
  id: 'A1-136', rolls: [0.1, 0.9],
  expectedDamage: 100, label: 'A1-136 Golurk: one heads out of 2, 100 damage per heads'
});
runRuntimeAttack({
  id: 'A1-153', rolls: [0.9, 0.9],
  expectedDamage: 0, label: 'A1-153 Marowak ex: zero heads out of 2 means zero damage'
});
const continuous = runRuntimeAttack({
  id: 'A1-201', rolls: [0.1, 0.1, 0.9],
  expectedDamage: 120, label: 'A1-201 Lickitung: two heads then stop on tails'
});
assert.equal(continuous.coinsConsumed, 3,
  'A1-201 must stop flipping immediately after the first tails');
runRuntimeAttack({
  id: 'A1-203', rolls: [0.1, 0.1],
  expectedDamage: 60, label: 'A1-203 Kangaskhan: 30 damage for each of 2 heads'
});
const celebi = runRuntimeAttack({
  id: 'A1A-003', rolls: [0.1, 0.9, 0.1], extraEnergy: ['Grass'],
  expectedDamage: 100, label: 'A1A-003 Celebi ex: one coin per attached Energy'
});
assert.equal(celebi.coinsConsumed, 3,
  'A1A-003 must flip exactly once for each of its three attached Energy');

// Coin-gated effects that alter status or the opponent's resources.
runRuntimeAttack({
  id: 'A1-109', rolls: [0.1], expectedDamage: 80, expectedStatus: 'Paralyzed',
  label: 'A1-109 Eelektross: heads applies Paralysis to the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-112', rolls: [0.9], expectedDamage: 30,
  label: 'A1-112 Pinchurchin: tails leaves the opponent Active Pokémon without Paralysis'
});
runRuntimeAttack({
  id: 'A1-178', rolls: [0.1], expectedDamage: 20,
  opponentEnergies: ['Water', 'Fire', 'Psychic'], expectedOpponentEnergies: ['Water', 'Fire'],
  label: 'A1-178 Mawile: heads discards exactly one random Energy from the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-192', rolls: [0.9], expectedDamage: 50,
  opponentEnergies: ['Water', 'Fire'], expectedOpponentEnergies: ['Water', 'Fire'],
  label: 'A1-192 Fearow: tails preserves all opponent Active Energy'
});
runRuntimeAttack({
  id: 'A1-197', rolls: [0.1], expectedDamage: 40,
  opponentHand: ['A1-001', 'A1-002'], expectedOpponentHand: ['A1-001'],
  label: 'A1-197 Persian: heads discards exactly one random card from the opponent hand'
});
runRuntimeAttack({
  id: 'A1-197', rolls: [0.9], expectedDamage: 40,
  opponentHand: ['A1-001', 'A1-002'], expectedOpponentHand: ['A1-001', 'A1-002'],
  label: 'A1-197 Persian: tails leaves the opponent hand unchanged'
});

// Selected-target, Bench, switch, Energy Zone, and shared Energy-discard effects.
runRuntimeAttack({
  id: 'A1-106', rolls: [], expectCoinLog: false,
  opponentBench: [{ cardId: 'A1-111', hp: 50 }],
  choice: { targetZone: 'bench', targetIndex: 0 },
  expectedOpponentBenchHps: [20],
  label: 'A1-106 Zebstrika: direct attack choice applies 30 damage to exactly the selected opposing Pokémon'
});
runRuntimeAttack({
  id: 'A1-154', rolls: [], expectCoinLog: false,
  opponentBench: [{ cardId: 'A1-111', hp: 50 }, { cardId: 'A1-112', hp: 80 }],
  choice: { bench: 1 },
  expectedOpponentBenchHps: [50, 50],
  label: 'A1-154 Hitmonlee: Bench-only attack applies 30 damage to only the selected opposing Bench'
});
runRuntimeAttack({
  id: 'A1A-014', rolls: [], expectCoinLog: false,
  opponentBench: [{ cardId: 'A1-111', hp: 150 }],
  choice: { targetZone: 'bench', targetIndex: 0 },
  expectedOpponentBenchHps: [70],
  expectedAttackerEnergies: ['Colorless'],
  label: 'A1A-014 Volcarona: discard exactly two Fire Energy, then deal 80 to the selected opposing Pokémon'
});
runRuntimeAttack({
  id: 'A1-163', rolls: [], expectCoinLog: false,
  opponentBench: [{ cardId: 'A1-111', hp: 60 }],
  expectedDamage: 70, expectedOpponentActiveCardId: 'A1-111',
  expectedOpponentBenchCardIds: ['__COIN_TEST_DEFENDER__'],
  label: 'A1-163 Grapploct: deal 70 to the opponent Active and resolve the forced opponent switch'
});
runRuntimeAttack({
  id: 'A1-213', rolls: [], expectCoinLog: false,
  ownBench: ['A1-111', 'A1-112', 'A1-113'],
  expectedDamage: 90,
  label: 'A1-213 Cinccino: 30 damage for each of three own Benched Pokémon'
});
runRuntimeAttack({
  id: 'A1-181', rolls: [], expectCoinLog: false,
  expectedAttackerEnergies: ['Metal', 'Metal'],
  label: 'A1-181 Meltan: attach one Metal Energy from the Energy Zone to itself'
});
runRuntimeAttack({
  id: 'A1A-001', rolls: [], expectCoinLog: false,
  expectedAttackerEnergies: ['Colorless', 'Grass'],
  label: 'A1A-001 Exeggcute: attach one Grass Energy from the Energy Zone to itself'
});
runRuntimeAttack({
  id: 'A1A-018', rolls: [], expectCoinLog: false,
  extraEnergy: [],
  ownBench: [{ cardId: 'A1-111', energies: ['Grass'] }],
  opponentEnergies: ['Fire'],
  opponentBench: [{ cardId: 'A1-112', energies: ['Metal'] }],
  expectedAttackerEnergies: ['Water', 'Water', 'Water', 'Colorless'],
  expectedOpponentEnergies: ['Fire'],
  expectedOwnBenchEnergies: [['Grass']],
  expectedOpponentBenchEnergies: [[]],
  expectedOpponentActiveHp: 4860,
  label: 'A1A-018 Gyarados ex: discard one random Energy from all Pokémon in play after dealing 140 Active damage'
});

// Remaining conditional damage, next-turn restrictions, recoil, and self-switch effects.
runRuntimeAttack({
  id: 'A1-117', opponentEnergies: ['Water', 'Fire'],
  expectedDamage: 120,
  label: 'A1-117 Alakazam: add 30 damage for each Energy on the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1A-002', opponentEnergies: ['Water', 'Fire'],
  expectedDamage: 120,
  label: 'A1A-002 Exeggutor: add 20 damage for each Energy on the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-122', expectedDamage: 50,
  expectedOpponentSupporterBlockedUntilTurn: 5,
  label: 'A1-122 Gengar: block the opponent Supporter during their next turn'
});
runRuntimeAttack({
  id: 'A1-126', expectedDamage: 30,
  expectedAttackerDamageReduction: 20,
  expectedAttackerDamageReductionUntilTurn: 5,
  label: 'A1-126 Mr. Mime: reduce damage taken during the opponent next turn by 20'
});
runRuntimeAttack({
  id: 'A1-140', rolls: [0.1], expectedDamage: 40,
  expectedAttackerPreventDamageUntilTurn: 5,
  label: 'A1-140 Dugtrio: coin heads prevents attack damage and effects during the opponent next turn'
});
runRuntimeAttack({
  id: 'A1-142', attackerHp: 70, expectedDamage: 100,
  label: 'A1-142 Primeape: deal 60 extra damage when this Pokémon already has damage'
});
runRuntimeAttack({
  id: 'A1-149', expectedDamage: 150, expectedAttackerHp: 110,
  label: 'A1-149 Golem: apply 50 self-damage after its 150-damage attack'
});
runRuntimeAttack({
  id: 'A1-151', expectedDamage: 0,
  expectedOpponentAttackDamagePenalty: 20,
  expectedOpponentAttackDamagePenaltyUntilTurn: 5,
  label: 'A1-151 Cubone: reduce the Defending Pokémon attack damage by 20 during its next turn'
});
runRuntimeAttack({
  id: 'A1-165', expectedDamage: 60,
  expectedOpponentRetreatBlockedUntilTurn: 5,
  label: 'A1-165 Arbok: the Defending Pokémon cannot Retreat during its next turn'
});
runRuntimeAttack({
  id: 'A1-168', ownBench: ['A1-171'], expectedDamage: 130,
  label: 'A1-168 Nidoqueen: add 50 damage for each Benched Nidoking'
});
runRuntimeAttack({
  id: 'A1-175', opponentStatusEffects: ['Poisoned'], expectedDamage: 120,
  label: 'A1-175 Muk: add 50 damage if the opponent Active Pokémon is Poisoned'
});
runRuntimeAttack({
  id: 'A1A-009', extraEnergy: ['Grass', 'Grass', 'Grass'], expectedDamage: 90,
  label: 'A1A-009 Dhelmise: add 70 damage with three extra Grass Energy attached'
});
runRuntimeAttack({
  id: 'A1-115', ownBench: ['A1-113'], expectedDamage: 0,
  choice: { bench: 0 },
  expectedOwnActiveCardId: 'A1-113',
  expectedOwnBenchCardIds: ['A1-115'],
  label: 'A1-115 Abra: switch itself with the selected Benched Pokémon after the attack'
});

// Healing, named-Pokémon deck search, draw, and direct Special Condition effects.
runRuntimeAttack({
  id: 'A1-159', attackerHp: 70, expectedDamage: 50, expectedAttackerHp: 120,
  label: 'A1-159 Kabutops: restore HP equal to the actual damage dealt to the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-166', ownDeck: ['A1-169'], expectedDamage: 0,
  expectedOwnDeck: [], expectedOwnBenchCardIds: ['A1-169'],
  label: 'A1-166 Nidoran♀: randomly find the matching Nidoran♂ print and put it onto the Bench'
});
runRuntimeAttack({
  id: 'A1-196', ownDeck: ['A1-166', 'A1-169'], expectedDamage: 10,
  expectedOwnHand: ['A1-166'], expectedOwnDeck: ['A1-169'],
  label: 'A1-196 Meowth: draw exactly the top card of the deck'
});
runRuntimeAttack({
  id: 'A1-171', expectedDamage: 90, expectedStatusEffect: 'Poisoned',
  label: 'A1-171 Nidoking: Poison Horn adds Poisoned through production Special Condition handling'
});
runRuntimeAttack({
  id: 'A1-174', expectedDamage: 10, expectedStatusEffect: 'Poisoned',
  label: 'A1-174 Grimer: Poison Gas adds Poisoned through production Special Condition handling'
});
runRuntimeAttack({
  id: 'A1-195', expectedDamage: 80, expectedStatus: 'Asleep',
  label: 'A1-195 Wigglytuff ex: Sleepy Song applies Asleep through production Special Condition handling'
});
runRuntimeAttack({
  id: 'A1A-008', expectedDamage: 50, expectedStatus: 'Asleep',
  label: 'A1A-008 Shiinotic: Flickering Spores applies Asleep through production Special Condition handling'
});
runRuntimeAttack({
  id: 'A1A-016', expectedDamage: 30, expectedStatusEffect: 'Poisoned',
  label: 'A1A-016 Salazzle: Poison Claws adds Poisoned through production Special Condition handling'
});


// Remaining eight effect-bearing attacks: condition damage, self-Energy discard,
// coin bonus damage, and switching the Active Pokémon after an attack.
runRuntimeAttack({
  id: 'A1-127', opponentEnergies: ['Fire', 'Water'], expectedDamage: 70,
  label: 'A1-127 Jynx: add 20 damage for each Energy attached to the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-128', expectedDamage: 120,
  expectedAttackerEnergies: ['Colorless', 'Colorless'],
  label: 'A1-128 Mewtwo: discard exactly two Psychic Energy after Power Blast'
});
runRuntimeAttack({
  id: 'A1-129', attackIndex: 1, expectedDamage: 150,
  expectedAttackerEnergies: ['Colorless', 'Colorless'],
  label: 'A1-129 Mewtwo ex: discard exactly two Psychic Energy after Psydrive'
});
runRuntimeAttack({
  id: 'A1A-010', rolls: [0.1], expectedDamage: 40,
  label: 'A1A-010 Ponyta: Stomp adds 30 damage on heads'
});
runRuntimeAttack({
  id: 'A1A-010', rolls: [0.9], expectedDamage: 10,
  label: 'A1A-010 Ponyta: Stomp keeps base damage on tails'
});
runRuntimeAttack({
  id: 'A1A-011', rolls: [0.1], expectedDamage: 100,
  label: 'A1A-011 Rapidash: Rising Lunge adds 60 damage on heads'
});
runRuntimeAttack({
  id: 'A1A-011', rolls: [0.9], expectedDamage: 40,
  label: 'A1A-011 Rapidash: Rising Lunge keeps base damage on tails'
});
runRuntimeAttack({
  id: 'A1A-012', expectedDamage: 80, expectedAttackerEnergies: [],
  label: 'A1A-012 Magmar: Fire Blast discards exactly two Fire Energy'
});
runRuntimeAttack({
  id: 'A1A-015', opponentStatusEffects: ['Poisoned'], expectedDamage: 50,
  label: 'A1A-015 Salandit: Venoshock adds 40 damage while the opponent is Poisoned'
});
runRuntimeAttack({
  id: 'A1A-015', expectedDamage: 10,
  label: 'A1A-015 Salandit: Venoshock deals only base damage when the opponent is not Poisoned'
});
runRuntimeAttack({
  id: 'A1A-017', ownBench: ['A1A-010'], expectedDamage: 0,
  choice: { bench: 0 },
  expectedOwnActiveCardId: 'A1A-010',
  expectedOwnBenchCardIds: ['A1A-017'],
  label: 'A1A-017 Magikarp: Leap Out switches itself with the selected Benched Pokémon'
});

// All attack entries for A1-104 through A1-119 must execute through the production resolver.
runRuntimeAttack({
  id: 'A1-104', attackIndex: 0, expectedDamage: 20,
  label: 'A1-104 Zapdos ex: Peck deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-105', expectedDamage: 20,
  label: 'A1-105 Blitzle: Elekick deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-107', expectedDamage: 30,
  label: 'A1-107 Tynamo: Tiny Charge deals its printed 30 damage'
});
runRuntimeAttack({
  id: 'A1-108', expectedDamage: 40,
  label: 'A1-108 Eelektrik: Head Bolt deals its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-110', expectedDamage: 20,
  label: 'A1-110 Helioptile: Tail Whap deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-113', expectedDamage: 20,
  label: 'A1-113 Clefairy: Slap deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-114', expectedDamage: 40,
  label: 'A1-114 Clefable: Magical Shot deals its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-116', expectedDamage: 60,
  label: 'A1-116 Kadabra: Psychic deals its printed 60 damage'
});
runRuntimeAttack({
  id: 'A1-118', expectedDamage: 30,
  label: 'A1-118 Slowpoke: Tail Whap deals its printed 30 damage'
});
runRuntimeAttack({
  id: 'A1-119', expectedDamage: 80,
  label: 'A1-119 Slowbro: Psychic deals its printed 80 damage'
});

// CPU-side production attack resolution for every attack on A1-104 through A1-119.
// The attacking board is switched into battle.o and the defender into battle.p, matching
// the real battle.attack('opp') resolver and its reversed Active/Bench target semantics.
runRuntimeAttack({
  id: 'A1-104', attackIndex: 0, expectedDamage: 20, side: 'opp',
  label: 'CPU A1-104 Zapdos ex: Peck deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-104', attackIndex: 1, rolls: [0.1, 0.1, 0.9, 0.9],
  expectedDamage: 100, side: 'opp',
  label: 'CPU A1-104 Zapdos ex: Thundering Hurricane applies two heads from four coins'
});
runRuntimeAttack({
  id: 'A1-105', expectedDamage: 20, side: 'opp',
  label: 'CPU A1-105 Blitzle: Elekick deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-106', side: 'opp', expectCoinLog: false,
  opponentBench: [{ cardId: 'A1-110', hp: 50 }],
  choice: { targetZone: 'bench', targetIndex: 0 },
  expectedOpponentBenchHps: [20],
  label: 'CPU A1-106 Zebstrika: Thunder Spear damages only the selected player Bench Pokémon'
});
runRuntimeAttack({
  id: 'A1-107', expectedDamage: 30, side: 'opp',
  label: 'CPU A1-107 Tynamo: Tiny Charge deals its printed 30 damage'
});
runRuntimeAttack({
  id: 'A1-108', expectedDamage: 40, side: 'opp',
  label: 'CPU A1-108 Eelektrik: Head Bolt deals its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-109', rolls: [0.1], expectedDamage: 80,
  expectedStatus: 'Paralyzed', side: 'opp',
  label: 'CPU A1-109 Eelektross: Thunder Fang applies Paralysis on heads'
});
runRuntimeAttack({
  id: 'A1-110', expectedDamage: 20, side: 'opp',
  label: 'CPU A1-110 Helioptile: Tail Whap deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-111', rolls: [0.1], expectedDamage: 80, side: 'opp',
  label: 'CPU A1-111 Heliolisk: Quick Attack adds 40 on heads'
});
runRuntimeAttack({
  id: 'A1-112', rolls: [0.1], expectedDamage: 30,
  expectedStatus: 'Paralyzed', side: 'opp',
  label: 'CPU A1-112 Pincurchin: Thunder Shock applies Paralysis on heads'
});
runRuntimeAttack({
  id: 'A1-113', expectedDamage: 20, side: 'opp',
  label: 'CPU A1-113 Clefairy: Slap deals its printed 20 damage'
});
runRuntimeAttack({
  id: 'A1-114', expectedDamage: 40, side: 'opp',
  label: 'CPU A1-114 Clefable: Magical Shot deals its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-115', side: 'opp', expectedDamage: 0, ownBench: ['A1-110'],
  choice: { bench: 0 },
  expectedOwnActiveCardId: 'A1-110',
  expectedOwnBenchCardIds: ['A1-115'],
  label: 'CPU A1-115 Abra: Teleport switches the CPU Active Pokémon with its selected Bench Pokémon'
});
runRuntimeAttack({
  id: 'A1-116', expectedDamage: 60, side: 'opp',
  label: 'CPU A1-116 Kadabra: Psychic deals its printed 60 damage'
});
runRuntimeAttack({
  id: 'A1-117', opponentEnergies: ['Water', 'Fire'], expectedDamage: 120, side: 'opp',
  label: 'CPU A1-117 Alakazam: Psychic adds 30 for each Energy on the player Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-118', expectedDamage: 30, side: 'opp',
  label: 'CPU A1-118 Slowpoke: Tail Whap deals its printed 30 damage'
});
runRuntimeAttack({
  id: 'A1-119', expectedDamage: 80, side: 'opp',
  label: 'CPU A1-119 Slowbro: Psychic deals its printed 80 damage'
});

// Boundary and alternate-target branches for the exact-print-reviewed A1 subgroup.
runRuntimeAttack({
  id: 'A1-104', attackIndex: 1, rolls: [0.9, 0.9, 0.9, 0.9],
  expectedDamage: 0,
  label: 'A1-104 Zapdos ex: zero heads from all four coins deals zero damage'
});
runRuntimeAttack({
  id: 'A1-104', attackIndex: 1, rolls: [0.1, 0.1, 0.1, 0.1],
  expectedDamage: 200, side: 'opp',
  label: 'CPU A1-104 Zapdos ex: four heads from all four coins deal 200 damage'
});
runRuntimeAttack({
  id: 'A1-106', choice: { targetZone: 'active', targetIndex: 0 },
  expectedDamage: 30, expectCoinLog: false,
  label: 'A1-106 Zebstrika: target choice can select the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-106', choice: { targetZone: 'active', targetIndex: 0 },
  expectedDamage: 30, expectCoinLog: false, side: 'opp',
  label: 'CPU A1-106 Zebstrika: target choice can select the player Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-109', rolls: [0.9], expectedDamage: 80,
  label: 'A1-109 Eelektross: tails does not Paralyze the opponent Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-109', rolls: [0.9], expectedDamage: 80, side: 'opp',
  label: 'CPU A1-109 Eelektross: tails does not Paralyze the player Active Pokémon'
});
runRuntimeAttack({
  id: 'A1-111', rolls: [0.9], expectedDamage: 40,
  label: 'A1-111 Heliolisk: tails leaves Quick Attack at its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-111', rolls: [0.9], expectedDamage: 40, side: 'opp',
  label: 'CPU A1-111 Heliolisk: tails leaves Quick Attack at its printed 40 damage'
});
runRuntimeAttack({
  id: 'A1-117', expectedDamage: 60,
  label: 'A1-117 Alakazam: Psychic has no Energy bonus when the opposing Active has none'
});
runRuntimeAttack({
  id: 'A1-117', expectedDamage: 60, side: 'opp',
  label: 'CPU A1-117 Alakazam: Psychic has no Energy bonus when the player Active has none'
});

// Keep the 128-print batch honest: every effect-bearing attack in the frozen
// fixture must execute through production battle.attack at least once.
const expectedEffectAttackKeys = fixture.flatMap(card =>
  (card.attacks || [])
    .map((attack, index) => ({ attack, index }))
    .filter(({ attack }) => String(attack.effect || '').trim())
    .map(({ index }) => card.id + '#' + index)
).sort();
assert.equal(expectedEffectAttackKeys.length, 49,
  'the frozen A1/A1a batch must contain exactly 49 effect-bearing attack entries');
assert.deepEqual([...testedEffectAttackKeys].sort(), expectedEffectAttackKeys,
  'every effect-bearing attack in the frozen 128-print batch must have a production battle.attack regression');

const reviewedA1PrintIds = new Set(Array.from({ length: 16 }, (_, index) => 'A1-' + String(104 + index).padStart(3, '0')));
const expectedReviewedA1AttackKeys = fixture
  .filter(card => reviewedA1PrintIds.has(card.id))
  .flatMap(card => card.attacks.map((attack, index) => card.id + '#' + index))
  .sort();
assert.equal(expectedReviewedA1AttackKeys.length, 17,
  'A1-104 through A1-119 contain exactly 17 printed attack entries');
assert.deepEqual(
  [...testedRuntimeAttackKeys].filter(key => reviewedA1PrintIds.has(key.split('#')[0])).sort(),
  expectedReviewedA1AttackKeys,
  'every attack on the exact-print-reviewed A1-104 through A1-119 cards must execute through player-side production battle.attack'
);
assert.deepEqual(
  [...testedCpuRuntimeAttackKeys].filter(key => reviewedA1PrintIds.has(key.split('#')[0])).sort(),
  expectedReviewedA1AttackKeys,
  'every attack on the exact-print-reviewed A1-104 through A1-119 cards must execute through CPU-side production battle.attack'
);

console.log('A1/A1a effect coverage and A1-104–A1-119 player/CPU exact-print runtime regressions passed through production battle.attack.');
