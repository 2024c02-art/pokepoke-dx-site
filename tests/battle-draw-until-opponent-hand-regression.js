// Regression coverage for the Aipom-style draw-until-hand-size attack effect.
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

const energyMap = { G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless' };
const parserContext = {
  energyMap,
  energyEffectType(value) { return energyMap[String(value || '').trim().toUpperCase()] || null; }
};
const parse = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
const parsed = parse.call(parserContext,
  'Draw cards until you have the same number of cards in your hand as your opponent.');
assert.equal(parsed?.drawUntilOpponentHandSize, true,
  'the parser must identify the draw-until effect');

const attack = method('attack', '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const branchStart = attack.indexOf('if(ge.drawUntilOpponentHandSize){');
assert.ok(branchStart >= 0, 'attack execution must handle drawUntilOpponentHandSize');
const branchEnd = attack.indexOf('\n        if(ge.shuffleOwnHandDrawOpponentHand)', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate the draw-until runtime branch');
const branch = attack.slice(branchStart, branchEnd);

const drawCards = new Function('sound',
  'return ({' + method('drawCards', '\n      drawCards(side, cnt) {') + '}).drawCards;'
)({ draw() {} });

function execute(playerHand, playerDeck, opponentHand) {
  const player = { hand: [...playerHand], deck: [...playerDeck], discard: [] };
  const opponent = { hand: [...opponentHand], deck: [], discard: [] };
  const logs = [];
  const context = {
    p: player,
    o: opponent,
    drawCards,
    log(message) { logs.push(message); }
  };
  new Function('ge', 's', 'opp', 'side', 'attC', 'getCardDisplayName',
    'return function(){' + branch + '};'
  )(parsed, player, opponent, 'player', { name: 'Imitate' }, () => 'Aipom').call(context);
  return { player, opponent, logs };
}

// The player draws only the difference to match the opponent's current hand size.
let result = execute(['a', 'b'], ['c', 'd', 'e', 'f'], ['x', 'y', 'z', 'w', 'v']);
assert.deepEqual(result.player.hand, ['a', 'b', 'c', 'd', 'e']);
assert.deepEqual(result.player.deck, ['f']);
assert.deepEqual(result.logs, ['Aipomのワザ効果：相手と同じ手札枚数になるまで3枚引いた！']);

// If the player already has at least as many cards, the effect draws nothing.
result = execute(['a', 'b', 'c'], ['d', 'e'], ['x']);
assert.deepEqual(result.player.hand, ['a', 'b', 'c']);
assert.deepEqual(result.player.deck, ['d', 'e']);
assert.deepEqual(result.logs, []);

// A short deck draws only the cards available and does not fabricate cards.
result = execute(['a'], ['b'], ['x', 'y', 'z']);
assert.deepEqual(result.player.hand, ['a', 'b']);
assert.deepEqual(result.player.deck, []);
assert.deepEqual(result.logs, ['Aipomのワザ効果：相手と同じ手札枚数になるまで1枚引いた！']);

console.log('All draw-until-opponent-hand-size regressions passed.');
