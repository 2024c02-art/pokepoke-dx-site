'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchOctilleryAttackFailure, MARKER } =
    await import('../functions/octillery-attack-failure.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchOctilleryAttackFailure(source);

  assert.notEqual(patched, source, 'Octillery runtime patch must apply');
  assert.ok(patched.includes(MARKER), 'patched HTML must carry an idempotence marker');
  assert.equal(patchOctilleryAttackFailure(patched), patched, 'Octillery runtime patch must be idempotent');

  const parserStart = patched.indexOf('\n      parseGenericEffect(');
  const parserEnd = patched.indexOf('\n      },', parserStart);
  assert.ok(parserStart >= 0 && parserEnd > parserStart, 'generic attack-effect parser must exist');
  const parserSource = patched.slice(parserStart + 7, parserEnd + 8);
  const parseGenericEffect = new Function('return ({' + parserSource + '}).parseGenericEffect;')();
  const energyMap = {
    G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
    F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
  };
  const context = {
    energyMap,
    energyEffectType(value) {
      return energyMap[String(value || '').toUpperCase()] || null;
    }
  };
  const printedEffect = "If the Defending Pokémon tries to use an attack, your opponent flips a coin. If tails, that attack doesn't happen. This effect lasts until the Defending Pokémon leaves the Active Spot, and it doesn't stack.";
  assert.deepEqual(
    parseGenericEffect.call(context, printedEffect),
    { defendingAttackFailureWhileActive: true },
    'Octazooka text must parse as a persistent Defending Active attack-failure effect'
  );

  const attackStart = patched.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = patched.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'the production attack resolver must exist');
  const attack = patched.slice(attackStart, attackEnd);
  assert.match(attack, /const attackFailureUntil=Number\(s\.active\.attackFailureOnTailsUntilTurn\|\|0\);/,
    'attack resolver must read the Active attack-failure marker');
  assert.match(attack, /if\(attackFailureUntil<100000\)s\.active\.attackFailureOnTailsUntilTurn=0;/,
    'normal next-turn coin effects expire on first attack, but the persistent Octillery marker must remain');
  assert.match(attack, /opp\.active===defendingInst&&defendingInst\.hp>0&&ge\.defendingAttackFailureWhileActive/,
    'Octillery effect may only attach to the same surviving Defending Active Pokémon');
  assert.match(attack, /opp\.active\.attackFailureOnTailsUntilTurn=100000;/,
    'Octillery effect must use the persistent, non-stacking serialized marker');

  for (const [label, pattern] of [
    ['Retreat clears the marker when the affected Active leaves', /old\.attackFailureOnTailsUntilTurn=0; this\.p\.active = this\.p\.bench\.splice/],
    ['forced gust switch clears the marker', /const old = victim\.active;\s*this\.clearSpecialConditions\(old\);\s*old\.attackFailureOnTailsUntilTurn=0;\s*victim\.active = target;/],
    ['Ability self-switch clears the marker', /oldActive\.attackFailureOnTailsUntilTurn=0;\s*board\.active=inst;/],
    ['Ability gust clears the marker', /const old=opp\.active;this\.clearSpecialConditions\(old\);old\.attackFailureOnTailsUntilTurn=0;opp\.active=chosen\.inst;/],
    ['Ability active switch clears the marker', /const old=board\.active;this\.clearSpecialConditions\(old\);old\.attackFailureOnTailsUntilTurn=0;board\.active=chosen\.inst;/],
    ['Bench Ability switch clears the marker', /const old=board\.active;this\.clearSpecialConditions\(old\);old\.attackFailureOnTailsUntilTurn=0;board\.active=inst;/],
    ['self-switching attack clears the marker', /const outgoing=s\.active;\s*this\.clearSpecialConditions\(outgoing\);\s*outgoing\.attackFailureOnTailsUntilTurn=0;\s*s\.active=s\.bench/]
  ]) assert.match(patched, pattern, label);

  assert.match(patched, /attackFailureOnTailsUntilTurn/, 'the existing online snapshot must retain the serialized effect field');
  assert.match(patched, /attackFailureUntil>=this\.turn/, 'the ongoing effect must remain active for every later attack attempt');
  console.log('Octillery Octazooka persistent Active attack-failure parser, lifetime, switch cleanup, and online-state regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
