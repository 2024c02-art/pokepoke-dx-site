'use strict';

// Production runtime regression coverage for the 9 Ability prints in the A1/A1a 128-print batch.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { HTML_RUNTIME_PATCHES } = require('../scripts/pages-runtime-patches.mjs');

const fixture = JSON.parse(fs.readFileSync('tests/fixtures/a1-a1a-128-gameplay.json', 'utf8'));
let html = fs.readFileSync('index.html', 'utf8');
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

const ENERGY_MAP = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
  F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
};
const energyEffectType = value => {
  const raw = String(value || '').trim();
  return ENERGY_MAP[raw.toUpperCase()] || ({
    grass: 'Grass', fire: 'Fire', water: 'Water', lightning: 'Lightning',
    psychic: 'Psychic', fighting: 'Fighting', darkness: 'Darkness',
    metal: 'Metal', colorless: 'Colorless', dragon: 'Dragon'
  })[raw.toLowerCase()] || null;
};
const parserContext = { energyMap: ENERGY_MAP, energyEffectType };
const parseGenericAbility = new Function(
  'return ({' + method('parseGenericAbility') + '}).parseGenericAbility;'
)();

const CARD_MAP = {};
const abilityPrints = fixture.filter(card => card.ability?.exists);
for (const card of fixture) {
  const parsedAbility = card.ability?.exists
    ? parseGenericAbility.call(parserContext, card.ability.effect)
    : null;
  if (card.ability?.exists) {
    assert.ok(parsedAbility, card.id + ' ' + card.nameJa + ' Ability text must parse');
  }
  CARD_MAP[card.id] = {
    id: card.id,
    name: card.name,
    sourceNameEN: card.name,
    jpName: card.nameJa,
    category: 'Pokemon',
    type: card.type,
    stage: card.stage,
    hp: card.health,
    maxHp: card.health,
    isEx: !!card.ex,
    attacks: [],
    ability: parsedAbility ? {
      name: card.ability.name,
      passive: !!parsedAbility.passive,
      genericEffect: parsedAbility
    } : null
  };
}
assert.equal(abilityPrints.length, 9, 'the frozen batch contains exactly 9 Ability prints');

const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, '');
const TYPE_META = {
  Grass: { code: '草' }, Fire: { code: '炎' }, Water: { code: '水' },
  Lightning: { code: '雷' }, Psychic: { code: '超' }, Fighting: { code: '闘' },
  Darkness: { code: '悪' }, Metal: { code: '鋼' }, Colorless: { code: '無' }
};
const toastMessages = [];
const ui = {
  toast(message) { toastMessages.push(String(message)); },
  openSelectModal() {},
  renderMiniCard() { return '<card>'; }
};
const sound = { energy() {}, coin() {}, draw() {} };
const battleVfx = { triggerBurst() {}, triggerAttackVfx() {} };
const RULES = { SUPPORTER_ALLOWED_ON_FIRST_TURN: true };

const getPokemonAbility = new Function('CARD_MAP',
  'return ({' + method('getPokemonAbility') + '}).getPokemonAbility;'
)(CARD_MAP);
const getPokemonAbilityEffect = new Function('CARD_MAP',
  'return ({' + method('getPokemonAbilityEffect') + '}).getPokemonAbilityEffect;'
)(CARD_MAP);
const canUseSupporter = new Function('CARD_MAP', 'RULES',
  'return ({' + method('canUseSupporter') + '}).canUseSupporter;'
)(CARD_MAP, RULES);
const canPay = new Function('CARD_MAP',
  'return ({' + method('canPay') + '}).canPay;'
)(CARD_MAP);
const isAttackProtected = new Function(
  'return ({' + method('isAttackProtected') + '}).isAttackProtected;'
)();
const attackDamageAfterDefenses = new Function('CARD_MAP',
  'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
)(CARD_MAP);
const resolveGenericAbility = new Function(
  'CARD_MAP', 'ui', 'sound', 'battleVfx', 'getCardDisplayName', 'TYPE_META', 'escapeHtml',
  'return ({' + method('resolveGenericAbility') + '}).resolveGenericAbility;'
)(CARD_MAP, ui, sound, battleVfx, getCardDisplayName, TYPE_META, escapeHtml);
const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
)(CARD_MAP, getCardDisplayName);
const clearSpecialConditions = new Function(
  'return ({' + method('clearSpecialConditions') + '}).clearSpecialConditions;'
)();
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

function pokemon(cardId, { energies = [], hp = null, status = null, statusEffects = [] } = {}) {
  const card = CARD_MAP[cardId];
  assert.ok(card, 'test board must use a Pokémon from the frozen batch: ' + cardId);
  const maxHp = Number(card.hp) || 100;
  return {
    cardId,
    hp: hp ?? maxHp,
    maxHp,
    energies: [...energies],
    status,
    statusEffects: [...statusEffects],
    under: [],
    tool: null,
    abilityUsed: false,
    turnPlayed: 1,
    movedToActiveTurn: 0
  };
}
function board(activeId, { bench = [], deck = [], hand = [], energyTypes = [] } = {}) {
  return {
    active: activeId ? pokemon(activeId) : null,
    bench: bench.map(spec => typeof spec === 'string' ? pokemon(spec) : pokemon(spec.cardId, spec)),
    deck: [...deck],
    hand: [...hand],
    discard: [],
    points: 0,
    dmgBonus: 0,
    energyTypes: [...energyTypes],
    supporterUsed: false,
    supporterBlockedUntilTurn: 0,
    trainerBlockedUntilTurn: 0,
    name: 'Test'
  };
}

const battle = {
  p: null, o: null, turn: 5, sessionId: 1,
  currentSide: 'player', isOnlineP2P: false,
  over: false, actionLocked: false, phase: 'play',
  getPokemonAbility(...args) { return getPokemonAbility.apply(this, args); },
  getPokemonAbilityEffect(...args) { return getPokemonAbilityEffect.apply(this, args); },
  hasPokemonNamed() { return false; },
  isFirstTurnFor() { return false; },
  log(message) { this.logs.push(String(message)); },
  render() {},
  checkKO() {},
  showDmg() {},
  drawCards(side, count) {
    const b = side === 'player' ? this.p : this.o;
    let drawn = 0;
    while (drawn < count && b.deck.length && b.hand.length < 10) {
      b.hand.push(b.deck.shift());
      drawn++;
    }
    return drawn;
  },
  applySpecialCondition(...args) { return applySpecialCondition.call(this, ...args); },
  clearSpecialConditions(...args) { return clearSpecialConditions.apply(this, args); },
  nightmareAura(...args) { return nightmareAura.apply(this, args); },
  canPay(...args) { return canPay.call(this, ...args); },
  isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
  attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
  chooseOwnActiveIndex(...args) { return chooseOwnActiveIndex.apply(this, args); },
  resolveSabrina(...args) { return resolveSabrina.apply(this, args); },
  resolveOpponentActiveSwitch(...args) { return resolveOpponentActiveSwitch.apply(this, args); },
  resolveGenericAbility(...args) { return resolveGenericAbility.apply(this, args); },
  logs: []
};
function reset(playerActiveId, opponentActiveId, player = {}, opponent = {}) {
  battle.p = board(playerActiveId, player);
  battle.o = board(opponentActiveId, opponent);
  battle.turn = 5;
  battle.currentSide = 'player';
  battle.over = false;
  battle.actionLocked = false;
  battle.isOnlineP2P = false;
  battle.logs.splice(0);
  toastMessages.splice(0);
}

// A1-123 Gengar ex — the opponent cannot use Supporters while it is Active.
reset('A1-113', 'A1-123');
assert.equal(canUseSupporter.call(battle, 'player'), false,
  'A1-123 Gengar ex must lock the opponent Supporter while Active');
const gengar = battle.o.active;
battle.o.active = pokemon('A1-113');
battle.o.bench.push(gengar);
assert.equal(canUseSupporter.call(battle, 'player'), true,
  'the Supporter lock must end when Gengar ex moves to the Bench');
battle.o.active = battle.o.bench.pop();
assert.equal(canUseSupporter.call(battle, 'player'), false,
  'moving Gengar ex back into the Active Spot restores the Supporter lock');

// A1-125 Hypno — coin-heads puts the opponent Active Pokémon to Sleep; tails does not.
reset('A1-125', 'A1A-017');
{
  const previousRandom = Math.random;
  Math.random = () => 0.1;
  try {
    assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
  } finally {
    Math.random = previousRandom;
  }
  assert.equal(battle.o.active.status, 'Asleep',
    'A1-125 Sleep Pendulum heads must put the opponent Active Pokémon Asleep');
  assert.equal(battle.p.active.abilityUsed, true,
    'A1-125 one-time Ability use must be recorded after heads');
}
reset('A1-125', 'A1A-017');
{
  const previousRandom = Math.random;
  Math.random = () => 0.9;
  try {
    assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
  } finally {
    Math.random = previousRandom;
  }
  assert.notEqual(battle.o.active.status, 'Asleep',
    'A1-125 Sleep Pendulum tails must not apply Sleep');
  assert.equal(battle.p.active.abilityUsed, true,
    'A1-125 one-time Ability use must be recorded after tails too');
}

// A1-132 Gardevoir — attach Psychic Energy to the Active Psychic Pokémon.
reset('A1-132', 'A1A-017', { energyTypes: ['Psychic'] });
assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
assert.deepEqual(battle.p.active.energies, ['Psychic'],
  'A1-132 Psy Shadow must attach one Psychic Energy from the Energy Zone');
assert.equal(battle.p.active.abilityUsed, true,
  'A1-132 Psy Shadow must consume its once-per-turn use');

// A1-177 Weezing — Gas Leak is usable only while Weezing is Active.
reset('A1-177', 'A1A-017');
assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
assert.ok(battle.o.active.statusEffects.includes('Poisoned'),
  'A1-177 Gas Leak must Poison the opponent Active Pokémon');
assert.equal(battle.p.active.abilityUsed, true);
reset('A1-113', 'A1A-017', { bench: ['A1-177'] });
assert.equal(battle.resolveGenericAbility('player', 'bench', 0), false,
  'A1-177 Gas Leak must not be usable from the Bench');
assert.equal(battle.p.bench[0].abilityUsed, false,
  'an invalid Bench activation must not consume the Ability');

// A1-182 Melmetal — Hard Coat reduces all attack damage by exactly 20.
reset('A1-113', 'A1-182');
assert.equal(battle.attackDamageAfterDefenses(battle.o.active, 50, 'Fire', false), 30,
  'A1-182 Hard Coat must reduce 50 attack damage to 30');
assert.equal(battle.attackDamageAfterDefenses(battle.o.active, 10, 'Water', false), 0,
  'A1-182 Hard Coat must not create negative damage');

// A1-188 Pidgeot — Drive Off switches the opponent Active Pokémon to its Bench.
reset('A1-188', 'A1A-017', { }, { bench: ['A1-112'] });
assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
assert.equal(battle.o.active.cardId, 'A1-112',
  'A1-188 Drive Off must promote the only opposing Bench Pokémon');
assert.equal(battle.o.bench[0].cardId, 'A1A-017',
  'A1-188 Drive Off must move the former Active Pokémon to the Bench');
assert.equal(battle.p.active.abilityUsed, true);

// A1-209 Porygon — Data Scan reveals the top card without drawing it.
reset('A1-209', 'A1A-017', { deck: ['A1A-017', 'A1A-018'] });
assert.equal(battle.resolveGenericAbility('player', 'active', 0), true);
assert.deepEqual(battle.p.deck, ['A1A-017', 'A1A-018'],
  'A1-209 Data Scan must reveal, not draw, the top card');
assert.ok(battle.logs.some(message => message.includes('コイキング')),
  'A1-209 Data Scan must log the actual top card name');
assert.equal(battle.p.active.abilityUsed, true);

// A1A-006 Serperior — each Grass Energy provides two, and two copies do not stack.
reset('A1A-006', 'A1A-017', {
  bench: [{ cardId: 'A1A-004', energies: ['Grass'] }]
});
const snivy = battle.p.bench[0];
assert.equal(battle.canPay(snivy, ['Grass', 'Grass']), true,
  'A1A-006 Jungle Totem must make one Grass Energy pay two Grass Energy');
assert.equal(battle.canPay(snivy, ['Grass', 'Grass', 'Grass']), false,
  'A1A-006 Jungle Totem must not create a third Grass Energy from one attachment');
battle.p.bench.push(pokemon('A1A-006'));
assert.equal(battle.canPay(snivy, ['Grass', 'Grass']), true,
  'a second Serperior must not change the non-stacking multiplier');
assert.equal(battle.canPay(snivy, ['Grass', 'Grass', 'Grass']), false,
  'two Serperior Abilities must still not stack to four Grass Energy');

// A1A-019 Vaporeon — repeatedly move one Water Energy from a Water Bench Pokémon to the Active.
reset('A1A-019', 'A1A-017', {
  bench: [{ cardId: 'A1A-017', energies: ['Water', 'Water'] }]
});
assert.equal(battle.resolveGenericAbility('player', 'active', 0, 'bench', 0), true);
assert.deepEqual(battle.p.active.energies, ['Water']);
assert.deepEqual(battle.p.bench[0].energies, ['Water']);
assert.equal(battle.resolveGenericAbility('player', 'active', 0, 'bench', 0), true,
  'A1A-019 Wash Out is repeatable during the same turn');
assert.deepEqual(battle.p.active.energies, ['Water', 'Water']);
assert.deepEqual(battle.p.bench[0].energies, []);
assert.equal(battle.p.active.abilityUsed, false,
  'A1A-019 repeatable Ability must not set the once-per-turn use flag');

console.log('A1/A1a 9-print Ability runtime regressions passed through production Ability and battle helpers.');
