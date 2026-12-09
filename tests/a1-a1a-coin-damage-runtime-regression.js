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
const resolveAttackActivationChance = new Function(
  'return ({' + method('resolveAttackActivationChance') + '}).resolveAttackActivationChance;'
)();
const reflectMatsumotoDamage = new Function(
  'CARD_MAP', 'getCardDisplayName', 'return ({' + method('reflectMatsumotoDamage') + '}).reflectMatsumotoDamage;'
)(CARD_MAP, getCardDisplayName);
const getVictoryTarget = new Function(
  'return ({' + method('getVictoryTarget') + '}).getVictoryTarget;'
)();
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
  resolveAttackActivationChance(...args) { return resolveAttackActivationChance.apply(this, args); },
  reflectMatsumotoDamage(...args) { return reflectMatsumotoDamage.apply(this, args); },
  getVictoryTarget(...args) { return getVictoryTarget.apply(this, args); },
  resolveKnockoutBatch(...args) { return resolveKnockoutBatch.apply(this, args); },
  energyEffectType(value) { return parserContext.energyEffectType(value); },
  getPokemonAbilityEffect(inst) { return CARD_MAP[inst?.cardId]?.ability?.genericEffect || null; },
  hasPokemonNamed() { return false; },
  applySpecialCondition(inst, status) {
    if (!Array.isArray(inst.statusEffects)) inst.statusEffects = [];
    if (!inst.statusEffects.includes(status)) inst.statusEffects.push(status);
    inst.status = status;
    return true;
  },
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

function runCoinAttack({ id, attackIndex = 0, rolls, extraEnergy = [], expectedDamage,
  opponentEnergies = [], opponentHand = [], expectedOpponentEnergies = null,
  expectedOpponentHand = null, expectedStatus = null, label }) {
  const card = CARD_MAP[id];
  assert.ok(card, label + ': card must exist in the frozen 128-print fixture');
  const selectedAttack = card.attacks[attackIndex];
  assert.ok(selectedAttack, label + ': selected attack must exist');
  assert.equal(selectedAttack.unsupportedEffect, false, label + ': effect must be supported by parser');
  assert.ok(selectedAttack.genericEffect, label + ': effect parser result must be present');

  const attacker = {
    cardId: id,
    hp: card.hp,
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
    status: null,
    statusEffects: [],
    under: [],
    tool: null
  };
  const own = {
    active: attacker, bench: [], hand: [], deck: [], discard: [],
    points: 0, dmgBonus: 0, energyTypes: Object.values(ENERGY_MAP),
    lastKOByOpponentAttack: null, supporterUsed: false, name: 'Player'
  };
  const other = {
    active: defender, bench: [], hand: [...opponentHand], deck: [], discard: [],
    points: 0, dmgBonus: 0, energyTypes: Object.values(ENERGY_MAP),
    lastKOByOpponentAttack: null, supporterUsed: false, name: 'Opponent'
  };
  battle.p = own;
  battle.o = other;
  battle.turn = 4;
  battle.currentSide = 'player';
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
    battle.attack('player', attackIndex);
  } finally {
    Math.random = previousRandom;
  }
  assert.equal(defender.hp, 5000 - expectedDamage,
    label + ': production battle.attack must apply the exact coin-adjusted damage');
  assert.deepEqual(attacker.energies, [...selectedAttack.cost, ...extraEnergy],
    label + ': resolving a normal attack must preserve attached Energy');
  assert.ok(logs.some(message => message.includes('コイントス！')),
    label + ': the actual coin result must be recorded in the battle log');
  if (expectedStatus) {
    assert.equal(defender.status, expectedStatus,
      label + ': production attack resolution must apply the conditional status');
    assert.ok(defender.statusEffects.includes(expectedStatus),
      label + ': the status must be retained in the target status list');
  } else {
    assert.equal(defender.status, null, label + ': no conditional status should be applied');
  }
  if (expectedOpponentEnergies) {
    assert.deepEqual(defender.energies, expectedOpponentEnergies,
      label + ': the opponent Active Energy effect must resolve exactly');
  }
  if (expectedOpponentHand) {
    assert.deepEqual(other.hand, expectedOpponentHand,
      label + ': the opponent hand effect must resolve exactly');
  }
  return { attacker, defender, other, logs: [...logs], attack: selectedAttack, coinsConsumed: index };
}

// Fixed coin sequences cover each variable-damage coin family represented in this batch.
runCoinAttack({
  id: 'A1-104', attackIndex: 1, rolls: [0.1, 0.1, 0.9, 0.9],
  expectedDamage: 100, label: 'A1-104 Zapdos ex: 2 heads out of 4, 50 damage per heads'
});
runCoinAttack({
  id: 'A1-111', rolls: [0.1],
  expectedDamage: 80, label: 'A1-111 Heliolisk: printed 40 plus 40 on heads'
});
runCoinAttack({
  id: 'A1-136', rolls: [0.1, 0.9],
  expectedDamage: 100, label: 'A1-136 Golurk: one heads out of 2, 100 damage per heads'
});
runCoinAttack({
  id: 'A1-153', rolls: [0.9, 0.9],
  expectedDamage: 0, label: 'A1-153 Marowak ex: zero heads out of 2 means zero damage'
});
const continuous = runCoinAttack({
  id: 'A1-201', rolls: [0.1, 0.1, 0.9],
  expectedDamage: 120, label: 'A1-201 Lickitung: two heads then stop on tails'
});
assert.equal(continuous.coinsConsumed, 3,
  'A1-201 must stop flipping immediately after the first tails');
runCoinAttack({
  id: 'A1-203', rolls: [0.1, 0.1],
  expectedDamage: 60, label: 'A1-203 Kangaskhan: 30 damage for each of 2 heads'
});
const celebi = runCoinAttack({
  id: 'A1A-003', rolls: [0.1, 0.9, 0.1], extraEnergy: ['Grass'],
  expectedDamage: 100, label: 'A1A-003 Celebi ex: one coin per attached Energy'
});
assert.equal(celebi.coinsConsumed, 3,
  'A1A-003 must flip exactly once for each of its three attached Energy');

// Coin-gated effects that alter status or the opponent's resources.
runCoinAttack({
  id: 'A1-109', rolls: [0.1], expectedDamage: 80, expectedStatus: 'Paralyzed',
  label: 'A1-109 Eelektross: heads applies Paralysis to the opponent Active Pokémon'
});
runCoinAttack({
  id: 'A1-112', rolls: [0.9], expectedDamage: 30,
  label: 'A1-112 Pinchurchin: tails leaves the opponent Active Pokémon without Paralysis'
});
runCoinAttack({
  id: 'A1-178', rolls: [0.1], expectedDamage: 20,
  opponentEnergies: ['Water', 'Fire', 'Psychic'], expectedOpponentEnergies: ['Water', 'Fire'],
  label: 'A1-178 Mawile: heads discards exactly one random Energy from the opponent Active Pokémon'
});
runCoinAttack({
  id: 'A1-192', rolls: [0.9], expectedDamage: 50,
  opponentEnergies: ['Water', 'Fire'], expectedOpponentEnergies: ['Water', 'Fire'],
  label: 'A1-192 Fearow: tails preserves all opponent Active Energy'
});
runCoinAttack({
  id: 'A1-197', rolls: [0.1], expectedDamage: 40,
  opponentHand: ['A1-001', 'A1-002'], expectedOpponentHand: ['A1-001'],
  label: 'A1-197 Persian: heads discards exactly one random card from the opponent hand'
});
runCoinAttack({
  id: 'A1-197', rolls: [0.9], expectedDamage: 40,
  opponentHand: ['A1-001', 'A1-002'], expectedOpponentHand: ['A1-001', 'A1-002'],
  label: 'A1-197 Persian: tails leaves the opponent hand unchanged'
});

console.log('A1/A1a variable-damage coin runtime regressions passed through production battle.attack.');
