// Regression coverage for hand-size and opponent-Ability-count damage bonuses.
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

const parserContext = {
  energyMap: {},
  energyEffectType() { return null; }
};
const parse = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();

const handBonus = parse.call(parserContext,
  'If you have exactly 1, 3, or 5 cards in your hand, this attack does 60 more damage.');
assert.deepEqual(handBonus?.bonusIfHandSize, [1, 3, 5]);
assert.equal(handBonus?.bonusIfHandSizeDamage, 60);

const evenHandBonus = parse.call(parserContext,
  'If you have exactly 2, 4, or 6 cards in your hand, this attack does 30 more damage.');
assert.deepEqual(evenHandBonus?.bonusIfHandSize, [2, 4, 6]);
assert.equal(evenHandBonus?.bonusIfHandSizeDamage, 30);

const abilityCountBonus = parse.call(parserContext,
  "This attack does 40 more damage for each of your opponent's Pokémon in play that has an Ability.");
assert.equal(abilityCountBonus?.bonusPerOpponentPokemonWithAbility, 40);

const CARD_MAP = {
  attacker: { type: 'Grass', isEx: false },
  target: { type: 'Fire', weakness: 'None', stage: 'Basic', isEx: false },
  opponentAbility1: { type: 'Water', ability: { name: 'Ability 1' } },
  opponentAbility2: { type: 'Lightning', ability: { name: 'Ability 2' } },
  opponentNoAbility: { type: 'Colorless', ability: null }
};
const calcDamage = new Function('CARD_MAP',
  'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
)(CARD_MAP);
const attacker = { cardId: 'attacker', hp: 100, maxHp: 100, energies: [] };
const defender = { cardId: 'target', hp: 200, maxHp: 200, energies: [] };

function damageContext(hand, opponentBench) {
  return {
    p: { active: attacker, bench: [], hand: [...hand], dmgBonus: 0, discard: [], points: 0 },
    o: {
      active: { cardId: 'opponentAbility1', hp: 100, maxHp: 100, energies: [] },
      bench: opponentBench,
      points: 0
    },
    turn: 3,
    hasPokemonNamed() { return false; },
    getPokemonAbility(inst) { return inst ? CARD_MAP[inst.cardId]?.ability || null : null; },
    getPokemonAbilityEffect(inst) { return inst ? CARD_MAP[inst.cardId]?.ability?.genericEffect || null : null; },
    energyEffectType(value) { return value; },
    isAttackProtected() { return false; },
    attackDamageAfterDefenses(_target, amount) { return amount; },
    attackDamageWithActiveWeakness(inst, amount, type, isEx) { return { final: this.attackDamageAfterDefenses(inst, amount, type, isEx), isWeak: false }; }
  };
}

function calculate(effect, hand, opponentBench = []) {
  const context = damageContext(hand, opponentBench);
  return calcDamage.call(context, attacker, { name: 'Test', damage: 40, genericEffect: effect },
    defender, 'player').final;
}

// The bonus applies only to the explicitly enumerated hand sizes.
for (const size of [1, 3, 5]) {
  assert.equal(calculate(handBonus, Array(size).fill('card')), 100);
}
for (const size of [0, 2, 4, 6]) {
  assert.equal(calculate(handBonus, Array(size).fill('card')), 40);
}
assert.equal(calculate(evenHandBonus, ['a', 'b']), 70);
assert.equal(calculate(evenHandBonus, ['a', 'b', 'c']), 40);

// The opponent's Active Pokémon and all Benched Pokémon with Abilities count.
const opponentBench = [
  { cardId: 'opponentAbility2', hp: 100, maxHp: 100, energies: [] },
  { cardId: 'opponentNoAbility', hp: 100, maxHp: 100, energies: [] }
];
assert.equal(calculate(abilityCountBonus, [], opponentBench), 120,
  'two Ability-bearing opponent Pokémon should contribute two bonuses');
assert.equal(calculate(abilityCountBonus, [], [
  { cardId: 'opponentNoAbility', hp: 100, maxHp: 100, energies: [] }
]), 80,
  'only the opponent Active Pokémon with an Ability should count');

console.log('All conditional attack damage bonus regressions passed.');
