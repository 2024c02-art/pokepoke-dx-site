'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const ENERGY_TYPES = [
  'Grass', 'Fire', 'Water', 'Lightning', 'Psychic',
  'Fighting', 'Darkness', 'Metal', 'Colorless', 'Dragon'
];

function extractMethod(signature, label) {
  const start = html.indexOf(signature);
  assert.ok(start >= 0, 'missing ' + label + ' method');
  const end = html.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find end of ' + label + ' method');
  return html.slice(start, end + 8);
}

const normalizeStart = html.indexOf('function normalizeEnergyTypes(types) {');
assert.ok(normalizeStart >= 0, 'normalizeEnergyTypes helper must exist');
const normalizeEnd = html.indexOf('\n    }', normalizeStart);
assert.ok(normalizeEnd > normalizeStart, 'normalizeEnergyTypes helper end must exist');
const normalizeSource = html.slice(normalizeStart, normalizeEnd + 6);
const normalizeEnergyTypes = new Function(
  'ENERGY_TYPES',
  normalizeSource + '\nreturn normalizeEnergyTypes;'
)(ENERGY_TYPES);

// Selecting a second Energy type must retain it in the actual deck-builder state.
const toggleEnergyTypeSource = extractMethod(
  '\n      toggleEnergyType(t) {',
  'deckBuilder.toggleEnergyType'
);
const toggler = new Function('ui', 'sound',
  'return ({' + toggleEnergyTypeSource + '}).toggleEnergyType;'
)({ toast() { throw new Error('valid Energy selection should not show an error'); } }, { energy() {} });
const deckBuilder = {
  tempEnergies: ['Water'],
  render() { this.rendered = true; }
};
toggler.call(deckBuilder, 'Lightning');
assert.deepEqual(deckBuilder.tempEnergies, ['Water', 'Lightning']);
assert.equal(deckBuilder.rendered, true);

// Saving and active-deck lookup must preserve the selected array.
const saveDeckSource = extractMethod('\n      saveDeck() {', 'deckBuilder.saveDeck');
assert.match(saveDeckSource, /energies:\s*\[\.\.\.this\.tempEnergies\]/,
  'saveDeck must persist all selected Energy types, not only the first');

const getActiveDeckSource = extractMethod('\n      getActiveDeck() {', 'accountMgr.getActiveDeck');
assert.match(getActiveDeckSource, /energies:\s*normalizeEnergyTypes\(deck\.energies\)/,
  'active deck lookup must normalize the full saved Energy array');
const getActiveDeck = new Function('normalizeEnergyTypes', 'PRESET_DECKS',
  'return ({' + getActiveDeckSource + '}).getActiveDeck;'
)(normalizeEnergyTypes, { charizard: { name: 'Fallback', cards: [], energies: ['Fire'] } });
const selectedDeck = getActiveDeck.call({
  data: {
    activeDeckSlot: 0,
    decks: [{ name: 'Two types', cards: [], energies: ['Water', 'Lightning'] }]
  }
});
assert.deepEqual(selectedDeck.energies, ['Water', 'Lightning']);

// Battle startup must pass the entire active-deck Energy array into initSide.
const startBattleSource = extractMethod('\n      startBattle(cfg) {', 'battle.startBattle');
assert.match(startBattleSource,
  /this\.p\s*=\s*this\.initSide\(pd\.cards,\s*pd\.energies,/,
  'battle startup must use both Energy types from the selected deck');

// initSide stores every candidate type and selects one Energy randomly per turn.
const pickRandomEnergySource = extractMethod(
  '\n      pickRandomEnergy(types) {',
  'battle.pickRandomEnergy'
);
const initSideSource = extractMethod(
  '\n      initSide(deckIds, energyTypes, name, autoPlace = false) {',
  'battle.initSide'
);
const sideMethods = new Function('normalizeEnergyTypes', 'CARD_MAP',
  'return ({' + pickRandomEnergySource.trimEnd() + ',\\n' + initSideSource.trimStart() + '});'
)(normalizeEnergyTypes, {});
const battle = {
  shuffle(cards) { return [...cards]; },
  pickRandomEnergy: sideMethods.pickRandomEnergy
};
const originalRandom = Math.random;
try {
  Math.random = () => 0;
  const firstOutcome = sideMethods.initSide.call(battle, [], ['Water', 'Lightning'], 'Player');
  assert.deepEqual(firstOutcome.energyTypes, ['Water', 'Lightning'],
    'the initialized Energy Zone must retain all selected types');
  assert.equal(firstOutcome.nextEnergy, 'Water',
    'the first selected candidate must be reachable');

  Math.random = () => 0.999999;
  const secondOutcome = sideMethods.initSide.call(battle, [], ['Water', 'Lightning'], 'Player');
  assert.deepEqual(secondOutcome.energyTypes, ['Water', 'Lightning']);
  assert.equal(secondOutcome.nextEnergy, 'Lightning',
    'the second selected candidate must also be reachable');
} finally {
  Math.random = originalRandom;
}

// Online deck validation must also keep the complete Energy selection.
const validatePeerDeckSource = extractMethod(
  '\n      validatePeerDeck(cards, energies) {',
  'onlineLobby.validatePeerDeck'
);
const cards = Array.from({ length: 20 }, (_, index) => 'card-' + index);
const CARD_MAP = Object.fromEntries(cards.map((id, index) => [id, {
  id,
  category: index === 0 ? 'Pokemon' : 'Trainer',
  stage: index === 0 ? 'Basic' : null
}]));
const validatePeerDeck = new Function('CARD_MAP', 'getDeckCardIdentity', 'ENERGY_TYPES',
  'return ({' + validatePeerDeckSource + '}).validatePeerDeck;'
)(CARD_MAP, card => card.id, ENERGY_TYPES);
const peerDeck = validatePeerDeck.call({}, cards, ['Water', 'Lightning']);
assert.ok(peerDeck, 'a valid online deck with two Energy types must be accepted');
assert.deepEqual(peerDeck.energies, ['Water', 'Lightning']);

// The battle UI explicitly describes a random single Energy each turn.
assert.match(html, /選択したタイプから毎ターン1個がランダムに発生/,
  'the lobby must explain the one-random-Energy-per-turn rule');

console.log('Multi-type Energy selection, persistence, battle initialization, random draw, and online validation regressions passed.');
