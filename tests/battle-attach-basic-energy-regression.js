// Regression coverage for Basic-only Bench Energy attachment attacks.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');

function method(name, signature) {
  const marker = signature || ('\n      ' + name + '(');
  const start = name === 'attack' && signature ? html.lastIndexOf(marker) : html.indexOf(marker);
  assert.ok(start >= 0, 'missing method: ' + name);
  const end = html.indexOf('\n      },', start);
  assert.ok(end > start, 'could not find method end: ' + name);
  return html.slice(start, end + 8);
}

const parserContext = {
  energyMap: { G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless' },
  energyEffectType(value) {
    const key = String(value || '').trim().toUpperCase();
    return this.energyMap[key] || null;
  }
};
const parse = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();

const basicEffect = parse.call(parserContext,
  'Take a [Fire] Energy from your Energy Zone and attach it to 1 of your Benched Basic Pokémon.');
assert.equal(basicEffect?.attachEnergyTarget, 'bench');
assert.equal(basicEffect?.attachEnergyType, 'Fire');
assert.equal(basicEffect?.attachEnergyPokemonStage, 'Basic',
  'the Basic-only target condition must be retained');
assert.equal(basicEffect?.attachEnergyPokemonType, null,
  'a Basic-only target must not be restricted to the Energy type');

const typedEffect = parse.call(parserContext,
  'Take a [Water] Energy from your Energy Zone and attach it to 1 of your Benched [Water] Pokémon.');
assert.equal(typedEffect?.attachEnergyPokemonStage, null);
assert.equal(typedEffect?.attachEnergyPokemonType, 'Water',
  'existing explicit Pokémon-type filters must remain supported');

const selfEffect = parse.call(parserContext,
  'Take a [Fire] Energy from your Energy Zone and attach it to this Pokémon.');
assert.equal(selfEffect?.attachEnergyTarget, 'self',
  'the self-attachment parser must remain intact');

// Verify the final execution branch rejects an out-of-stage target even if a
// stale/invalid selection reaches the resolver.
const attackSignature = '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {';
const attackStart = html.lastIndexOf(attackSignature);
const branchStart = html.indexOf('if(ge.attachEnergyFromZone>0){', attackStart);
assert.ok(attackStart >= 0 && branchStart > attackStart, 'attack execution must support Energy Zone attachment');
const branchEnd = html.indexOf('\n        if(!opponentActiveProtected', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate Energy attachment execution');
const branch = html.slice(branchStart, branchEnd);

const CARD_MAP = {
  basicGrass: { name: 'Basic Grass', type: 'Grass', stage: 'Basic' },
  evolvedGrass: { name: 'Evolved Grass', type: 'Grass', stage: 'Stage1' }
};
function applyTo(target) {
  const s = {
    active: { cardId: 'basicGrass', energies: [] },
    bench: [target],
    energyTypes: ['Fire']
  };
  const logs = [];
  const context = {
    nightmareAura() {},
    log(message) { logs.push(message); }
  };
  const execute = new Function(
    'ge', 'side', 's', 'opp', 'choice', 'CARD_MAP', 'TYPE_META', 'getCardDisplayName',
    'return function(){' + branch + '};'
  )(
    basicEffect, 'player', s, { active: null, bench: [] }, { bench: 0 },
    CARD_MAP, { Fire: { code: '炎' } }, card => card?.name || 'Pokémon'
  );
  execute.call(context);
  return { s, logs };
}

let result = applyTo({ cardId: 'basicGrass', energies: [] });
assert.deepEqual(result.s.bench[0].energies, ['Fire']);
assert.equal(result.logs.length, 1);

result = applyTo({ cardId: 'evolvedGrass', energies: [] });
assert.deepEqual(result.s.bench[0].energies, [],
  'an evolved Pokémon must not receive Energy when the card text requires Basic');
assert.equal(result.logs.length, 0);

// Both the selection modal candidate list and the multi-Bench selection must
// apply the same stage constraint, not only the final effect resolver.
assert.match(html, /attachEnergyPokemonStage\|\|CARD_MAP\[item\.inst\.cardId\]\?\.stage===atk\.genericEffect\.attachEnergyPokemonStage/);
assert.match(html, /attachEnergyPokemonStage\|\|CARD_MAP\[b\.cardId\]\?\.stage===atk\.genericEffect\.attachEnergyPokemonStage/);

console.log('All Basic-only Bench Energy attachment regressions passed.');
