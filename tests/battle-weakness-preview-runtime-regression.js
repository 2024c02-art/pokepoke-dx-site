// Runtime regression for the production Pages patch that keeps CPU previews
// consistent with Active-only Weakness rules.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

function method(source, signature) {
  const start = source.indexOf(signature);
  assert.ok(start >= 0, 'missing method: ' + signature);
  const end = source.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + signature);
  return source.slice(start, end + 8);
}

(async () => {
  const { patchWeaknessPreview, ORIGINAL_WEAKNESS_BLOCK, ACTIVE_ONLY_WEAKNESS_BLOCK } =
    await import('../functions/weakness-preview.mjs');

  const originalHtml = fs.readFileSync('index.html', 'utf8');
  assert.equal(originalHtml.split(ORIGINAL_WEAKNESS_BLOCK).length - 1, 1,
    'the runtime patch must match exactly one known calcDamagePreview implementation');

  const patchedHtml = patchWeaknessPreview(originalHtml);
  assert.equal(patchedHtml.split(ACTIVE_ONLY_WEAKNESS_BLOCK).length - 1, 1);
  assert.equal(patchedHtml.includes(ORIGINAL_WEAKNESS_BLOCK), false);

  const middleware = fs.readFileSync('functions/_middleware.js', 'utf8');
  assert.ok(middleware.includes('return context.next();'),
    'the Pages middleware must pass through without changing the game HTML');

  const patchRegistry = fs.readFileSync('scripts/pages-runtime-patches.mjs', 'utf8');
  assert.ok(patchRegistry.includes("import { patchWeaknessPreview } from '../functions/weakness-preview.mjs';"));
  assert.ok(patchRegistry.includes("['weakness preview', patchWeaknessPreview]"),
    'the static Pages registry must apply the tested Weakness patch to the served game page');

  const routes = JSON.parse(fs.readFileSync('_routes.json', 'utf8'));
  assert.deepEqual(routes, { version: 1, include: ['/api/card-data/*', '/api/support/*'], exclude: [] },
    'only card-data and support API routes should invoke Pages Functions; the HTML shell must remain static');

  const cardMap = {
    fireAttacker: { name: 'Fire Attacker', type: 'Fire', isEx: false },
    weakTarget: { name: 'Weak Target', type: 'Water', weakness: 'Fire', retreat: 1, stage: 'Basic' }
  };

  const calculateWeakness = new Function('CARD_MAP',
    'return ({' + method(patchedHtml, '\n      attackDamageWithActiveWeakness(') +
    '}).attackDamageWithActiveWeakness;'
  )(cardMap);
  const calculatePreview = new Function('CARD_MAP',
    'return ({' + method(patchedHtml, '\n      calcDamagePreview(') +
    '}).calcDamagePreview;'
  )(cardMap);

  const attacker = {
    cardId: 'fireAttacker', hp: 100, maxHp: 100, energies: [], under: [], tool: null
  };
  const activeTarget = {
    cardId: 'weakTarget', hp: 100, maxHp: 100, energies: [], statusEffects: []
  };
  const benchTarget = {
    cardId: 'weakTarget', hp: 100, maxHp: 100, energies: [], statusEffects: []
  };

  const battle = {
    turn: 3,
    p: { active: attacker, bench: [], dmgBonus: 0, hand: [], discard: [], points: 0, lastKOByOpponentAttack: null },
    o: { active: activeTarget, bench: [benchTarget], dmgBonus: 0, hand: [], discard: [], points: 0, lastKOByOpponentAttack: null },
    hasPokemonNamed() { return false; },
    energyEffectType() { return null; },
    attackDamageAfterDefenses(_target, amount) { return Math.max(0, Number(amount) || 0); },
    attackDamageWithActiveWeakness(target, amount, type, isEx, ignoreWeakness) {
      return calculateWeakness.call(this, target, amount, type, isEx, ignoreWeakness);
    },
    isAttackProtected() { return false; }
  };

  const ordinaryAttack = { name: 'Preview Test', damage: 30, cost: [], genericEffect: {} };
  let result = calculatePreview.call(battle, attacker, ordinaryAttack, activeTarget, 'player');
  assert.deepEqual(result, { final: 50, isWeak: true, isProtected: false },
    'a matching Active target must receive the +20 Weakness bonus in previews');

  result = calculatePreview.call(battle, attacker, ordinaryAttack, benchTarget, 'player');
  assert.deepEqual(result, { final: 30, isWeak: false, isProtected: false },
    'the same weak Pokémon on the Bench must not receive Weakness in previews');

  const ignoreWeaknessAttack = {
    name: 'Ignore Weakness', damage: 30, cost: [], genericEffect: { ignoreWeakness: true }
  };
  result = calculatePreview.call(battle, attacker, ignoreWeaknessAttack, activeTarget, 'player');
  assert.deepEqual(result, { final: 30, isWeak: false, isProtected: false },
    'attacks that ignore Weakness must remain unaffected');

  console.log('All production Active-only Weakness preview regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
