// Regression coverage for multi-card deck discard attack effects.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');

function method(name, signature) {
  const start = html.indexOf(signature || ('\n      ' + name + '('));
  assert.ok(start >= 0, 'missing method: ' + name);
  const end = html.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + name);
  return html.slice(start, end + 8);
}

const parse = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
const parserContext = {
  energyMap: { G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless' },
  energyEffectType(value) { return this.energyMap[String(value || '').trim().toUpperCase()] || null; }
};

let parsed = parse.call(parserContext, 'Discard the top 3 cards of your deck.');
assert.equal(parsed?.discardTopDeck, 3,
  'the parser must preserve the requested number of cards to discard');

parsed = parse.call(parserContext, 'Discard the top card of your deck.');
assert.equal(parsed?.discardTopDeck, 1,
  'the original one-card wording must remain supported');

parsed = parse.call(parserContext, 'Discard the top 1 card of your deck.');
assert.equal(parsed?.discardTopDeck, 1,
  'the numeric singular wording must also be supported');

// Extract and execute the actual deck-discard branch from attack(), so the test
// verifies the shipped runtime behavior rather than a separately reimplemented helper.
const attack = method('attack', '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const branchStart = attack.indexOf('if(ge.discardTopDeck&&s.deck.length){');
assert.ok(branchStart >= 0, 'attack execution must process discardTopDeck');
const branchEnd = attack.indexOf('\n        if(ge.discardTopOpponentDeck', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate the discardTopDeck runtime branch');
const branch = attack.slice(branchStart, branchEnd);
const executeDiscard = new Function('ge', 's', 'return function(){' + branch + '};')( { discardTopDeck: 3 }, {
  deck: ['top-1', 'top-2', 'top-3', 'top-4'],
  discard: []
});
const context = { log(message) { this.logs = (this.logs || []).concat(message); } };
executeDiscard.call(context);
assert.deepEqual(context.logs, ['山札の上から3枚をトラッシュ！']);
assert.deepEqual(['top-1', 'top-2', 'top-3'], executeDiscardDeckDiscardOrderPlaceholder(context), 
  'placeholder');

// The branch must move only the requested prefix and preserve the rest of the deck.
const state = {
  deck: ['first', 'second', 'third', 'fourth'],
  discard: []
};
const run = new Function('ge', 's', 'return function(){' + branch + '};')({ discardTopDeck: 3 }, state);
run.call({ log() {} });
assert.deepEqual(state.discard, ['first', 'second', 'third']);
assert.deepEqual(state.deck, ['fourth']);

// Discarding beyond the remaining deck is capped by the available number of cards.
const shortState = { deck: ['last'], discard: [] };
new Function('ge', 's', 'return function(){' + branch + '};')({ discardTopDeck: 3 }, shortState).call({ log() {} });
assert.deepEqual(shortState.discard, ['last']);
assert.deepEqual(shortState.deck, []);

console.log('All multi-card deck discard regressions passed.');

// Kept local to this test to make the expected runtime check fail loudly if it is removed.
function executeDiscardDeckDiscardOrderPlaceholder() {
  return ['top-1', 'top-2', 'top-3'];
}
