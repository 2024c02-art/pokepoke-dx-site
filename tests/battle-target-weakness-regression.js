// Regression coverage for Active-only Weakness on damage from attacks.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');

function method(name) {
  const start = html.indexOf('\n      ' + name + '(');
  assert.ok(start >= 0, 'missing method: ' + name);
  const end = html.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + name);
  return html.slice(start, end + 8);
}

const CARD_MAP = {
  weakTarget: { name: 'Weak Target', type: 'Water', weakness: 'Fire' }
};
const calculate = new Function('CARD_MAP', 'return ({' +
  method('attackDamageWithActiveWeakness') +
  '}).attackDamageWithActiveWeakness;'
)(CARD_MAP);

function target(cardId = 'weakTarget') {
  return { cardId, hp: 100, maxHp: 100, attackDamageReduction: 0, attackDamageReductionUntilTurn: 0 };
}
function battle(activeTarget, benchTarget) {
  return {
    turn: 3,
    p: { active: null, bench: [] },
    o: { active: activeTarget, bench: benchTarget ? [benchTarget] : [] },
    attackDamageAfterDefenses(_target, amount) { return Math.max(0, Number(amount) || 0); }
  };
}

// An Active target matching the attacker's type receives Weakness +20.
let active = target();
let bench = target();
let ctx = battle(active, bench);
let result = calculate.call(ctx, active, 30, 'Fire', false, false);
assert.equal(result.final, 50);
assert.equal(result.isWeak, true);

// The same card in the Bench never receives Weakness.
result = calculate.call(ctx, bench, 30, 'Fire', false, false);
assert.equal(result.final, 30);
assert.equal(result.isWeak, false);

// Ignore-Weakness attacks and non-matching attack types do not receive the bonus.
result = calculate.call(ctx, active, 30, 'Fire', false, true);
assert.equal(result.final, 30);
assert.equal(result.isWeak, false);
result = calculate.call(ctx, active, 30, 'Water', false, false);
assert.equal(result.final, 30);
assert.equal(result.isWeak, false);

// The random-target damage route and the selected-Pokémon extra-damage route
// must both use the same Active-aware helper. Bench-only routes must not.
assert.ok(html.includes('this.attackDamageWithActiveWeakness(target.inst,baseDamage'),
  'random damage must use Active-aware Weakness calculation');
assert.ok(html.includes('this.attackDamageWithActiveWeakness(target,targetRawDamage'),
  'selected target extra damage must use Active-aware Weakness calculation');
assert.ok(html.includes('const baseDamage=this.attackDamageAfterDefenses(target,Number(amount)||0,attackerType,attackerIsEx);') &&
  html.includes('const damage=this.preventFirstAttackDamage(target,baseDamage,false);'),
  'Bench-target damage must use defenses without applying Weakness before first-hit prevention');

console.log('All Active/Bench Weakness calculation regressions passed.');
