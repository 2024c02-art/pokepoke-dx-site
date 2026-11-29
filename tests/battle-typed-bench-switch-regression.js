// Regression coverage for Energy-type restricted Bench switch attacks.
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
  energyMap: { G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless' },
  energyEffectType(value) {
    const key = String(value || '').trim().toUpperCase();
    return this.energyMap[key] || null;
  }
};
const parse = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
const typedEffect = parse.call(parserContext,
  'Switch this Pokémon with 1 of your Benched [Lightning] Pokémon.');
assert.equal(typedEffect?.switchSelf, true);
assert.equal(typedEffect?.switchSelfBenchPokemonType, 'Lightning',
  'the requested Bench type must be retained');

const unrestrictedEffect = parse.call(parserContext,
  'Switch this Pokémon with 1 of your Benched Pokémon.');
assert.equal(unrestrictedEffect?.switchSelf, true);
assert.equal(unrestrictedEffect?.switchSelfBenchPokemonType, undefined,
  'unrestricted switch wording must remain unrestricted');

const attack = method('attack', '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
assert.match(attack, /switchSelfBenchPokemonType\|\|CARD_MAP\[b\.cardId\]\?\.type===atk\.genericEffect\.switchSelfBenchPokemonType/,
  'the Bench chooser must filter by the required Pokémon type');

const branchStart = attack.indexOf('if(!this.over&&!this.pendingSelfKO&&atk.genericEffect?.switchSelf&&');
assert.ok(branchStart >= 0, 'the switch execution branch must enforce eligibility');
const branchEnd = attack.indexOf('\n        this.resolvingAttackSide = null;', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate final switch execution');
const branch = attack.slice(branchStart, branchEnd);

const CARD_MAP = {
  active: { name: 'Active', type: 'Colorless' },
  lightning: { name: 'Lightning Pokémon', type: 'Lightning' },
  fire: { name: 'Fire Pokémon', type: 'Fire' }
};
function switchTo(cardId) {
  const active = { cardId: 'active', hp: 100, energies: [], statusEffects: ['Poisoned'] };
  const target = { cardId, hp: 100, energies: [], statusEffects: [] };
  const s = { active, bench: [target] };
  const logs = [];
  const context = {
    over: false,
    pendingSelfKO: false,
    turn: 5,
    clearSpecialConditions(inst) { inst.statusEffects = []; },
    log(message) { logs.push(message); }
  };
  const execute = new Function('atk', 's', 'attackingInst', 'choice', 'CARD_MAP', 'getCardDisplayName',
    'return function(){' + branch + '};'
  )(
    { genericEffect: typedEffect }, s, active, { bench: 0 }, CARD_MAP, card => card?.name || 'Pokémon'
  );
  execute.call(context);
  return { s, logs };
}

let result = switchTo('lightning');
assert.equal(result.s.active.cardId, 'lightning');
assert.equal(result.s.bench[0].cardId, 'active');
assert.equal(result.s.active.movedToActiveTurn, 5);

result = switchTo('fire');
assert.equal(result.s.active.cardId, 'active',
  'a wrong-type target must not be allowed to become Active');
assert.equal(result.s.bench[0].cardId, 'fire');
assert.deepEqual(result.logs, []);

console.log('All typed Bench switch regressions passed.');
