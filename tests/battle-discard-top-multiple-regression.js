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

let opponentParsed = parse.call(parserContext, "Discard the top 3 cards of your opponent's deck.");
assert.equal(opponentParsed?.discardTopOpponentDeck, 3,
  'the parser must preserve the number of cards discarded from the opponent deck');

opponentParsed = parse.call(parserContext, "Discard the top card of your opponent's deck.");
assert.equal(opponentParsed?.discardTopOpponentDeck, 1,
  'the original one-card opponent-deck wording must remain supported');

// Extract and execute the actual runtime branches from attack().
const attack = method('attack', '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');

const branchStart = attack.indexOf('if(ge.discardTopDeck&&s.deck.length){');
assert.ok(branchStart >= 0, 'attack execution must process discardTopDeck');
const branchEnd = attack.indexOf('\n        if(ge.discardTopOpponentDeck', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate the discardTopDeck runtime branch');
const branch = attack.slice(branchStart, branchEnd);

const state = {
  deck: ['first', 'second', 'third', 'fourth'],
  discard: []
};
const context = { logs: [], log(message) { this.logs.push(message); } };
const execute = new Function('ge', 's', 'return function(){' + branch + '};')({ discardTopDeck: 3 }, state);
execute.call(context);
assert.deepEqual(state.discard, ['first', 'second', 'third']);
assert.deepEqual(state.deck, ['fourth']);
assert.deepEqual(context.logs, ['山札の上から3枚をトラッシュ！']);

// A one-card effect keeps its original log and works when only one card remains.
const shortState = { deck: ['last'], discard: [] };
const shortContext = { logs: [], log(message) { this.logs.push(message); } };
new Function('ge', 's', 'return function(){' + branch + '};')({ discardTopDeck: 3 }, shortState).call(shortContext);
assert.deepEqual(shortState.discard, ['last']);
assert.deepEqual(shortState.deck, []);
assert.deepEqual(shortContext.logs, ['山札の一番上のカードをトラッシュ！']);

const opponentBranchStart = attack.indexOf('if(ge.discardTopOpponentDeck&&opp.deck.length){');
assert.ok(opponentBranchStart >= 0, 'attack execution must process discardTopOpponentDeck');
const opponentBranchEnd = attack.indexOf('\n        if(ge.drawCards)', opponentBranchStart);
assert.ok(opponentBranchEnd > opponentBranchStart, 'could not isolate opponent deck discard runtime branch');
const opponentBranch = attack.slice(opponentBranchStart, opponentBranchEnd);

const opponentState = {
  deck: ['opponent-1', 'opponent-2', 'opponent-3', 'opponent-4'],
  discard: []
};
const opponentContext = { logs: [], log(message) { this.logs.push(message); } };
new Function('ge', 'opp', 'return function(){' + opponentBranch + '};')(
  { discardTopOpponentDeck: 3 }, opponentState
).call(opponentContext);
assert.deepEqual(opponentState.discard, ['opponent-1', 'opponent-2', 'opponent-3']);
assert.deepEqual(opponentState.deck, ['opponent-4']);
assert.deepEqual(opponentContext.logs, ['相手の山札の上から3枚をトラッシュ！']);

const shortOpponentState = { deck: ['last-opponent'], discard: [] };
const shortOpponentContext = { logs: [], log(message) { this.logs.push(message); } };
new Function('ge', 'opp', 'return function(){' + opponentBranch + '};')(
  { discardTopOpponentDeck: 3 }, shortOpponentState
).call(shortOpponentContext);
assert.deepEqual(shortOpponentState.discard, ['last-opponent']);
assert.deepEqual(shortOpponentState.deck, []);
assert.deepEqual(shortOpponentContext.logs, ['相手の山札の一番上のカードをトラッシュ！']);

console.log('All multi-card deck discard regressions passed.');
