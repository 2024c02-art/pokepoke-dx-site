// Regression coverage for generic healing Ability parser variants.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');

function method(name) {
  const start = html.indexOf('\\n      ' + name + '(');
  assert.ok(start >= 0, 'missing method: ' + name);
  const end = html.indexOf('\\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + name);
  return html.slice(start, end + 8);
}

const parse = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
const context = {
  energyMap: {},
  energyEffectType() { return null; }
};

let effect = parse.call(context, 'Once during your turn, you may heal 30 damage from 1 of your Pokémon');
assert.equal(effect?.action, 'healOwnOne');
assert.equal(effect?.amount, 30);
assert.equal(effect?.requiresSelfHasTool, false);
assert.equal(effect?.requiresActive, false);

effect = parse.call(context, 'Once during your turn, if this Pokémon has a Pokémon Tool attached, you may heal 40 damage from 1 of your Pokémon');
assert.equal(effect?.action, 'healOwnOne');
assert.equal(effect?.amount, 40);
assert.equal(effect?.requiresSelfHasTool, true);
assert.equal(effect?.requiresActive, false);

effect = parse.call(context, 'Once during your turn, if this Pokémon is in the Active Spot, you may heal 50 damage from 1 of your Pokémon');
assert.equal(effect?.action, 'healOwnOne');
assert.equal(effect?.amount, 50);
assert.equal(effect?.requiresSelfHasTool, false);
assert.equal(effect?.requiresActive, true);

effect = parse.call(context, 'Once during your turn, if this Pokémon has a Pokémon Tool attached, if this Pokémon is in the Active Spot, you may heal 60 damage from 1 of your Pokémon');
assert.equal(effect?.action, 'healOwnOne');
assert.equal(effect?.amount, 60);
assert.equal(effect?.requiresSelfHasTool, true);
assert.equal(effect?.requiresActive, true);

assert.equal(parse.call(context, 'This Ability has no healing effect'), null,
  'unrecognized Ability text should return null rather than throwing');

console.log('All generic healing Ability parser regressions passed.');
