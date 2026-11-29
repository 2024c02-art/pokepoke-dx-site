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

const parseAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
const greninjaAbility = parseAbility.call(parserContext,
  'Once during your turn, you may switch your Active [W] Pokémon with 1 of your Benched Pokémon.');
assert.deepEqual(greninjaAbility, {
  action: 'switchOwnActiveWithBench',
  activePokemonType: 'Water'
}, 'Greninja ex must restrict the outgoing Active Pokémon to Water but allow any Bench type');

const optionalSwitchEffect = parse.call(parserContext,
  'You may switch this Pokémon with 1 of your Benched Pokémon.');
assert.equal(optionalSwitchEffect?.switchSelf, true,
  'optional attack switch wording must use the existing post-attack switch resolver');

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
function switchTo(cardId, effect = typedEffect) {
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
    { genericEffect: effect }, s, active, { bench: 0 }, CARD_MAP, card => card?.name || 'Pokémon'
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

result = switchTo('fire', optionalSwitchEffect);
assert.equal(result.s.active.cardId, 'fire',
  'an optional post-attack switch may move any Benched Pokémon to the Active Spot');
assert.equal(result.s.bench[0].cardId, 'active');

// Greninja ex Shifting Stream: require a Water Active, but allow any Benched Pokémon.
const CARD_MAP_FOR_ABILITY = {
  greninja: { name: 'Greninja ex', type: 'Water', ability: { name: 'Shifting Stream', genericEffect: greninjaAbility } },
  water: { name: 'Water Active', type: 'Water' },
  fire: { name: 'Fire Bench', type: 'Fire' },
  lightning: { name: 'Lightning Bench', type: 'Lightning' },
  fireActive: { name: 'Fire Active', type: 'Fire' }
};
const resolveAbility = new Function('CARD_MAP', 'getCardDisplayName', 'ui', 'sound', 'battleVfx',
  'return ({' + method('resolveGenericAbility') + '}).resolveGenericAbility;'
)(CARD_MAP_FOR_ABILITY, card => card?.name || 'Pokémon', { toast() {} }, { energy() {} }, { triggerBurst() {} });
function abilityContext(activeId, benchIds) {
  const active = { cardId: activeId, hp: 100, maxHp: 100, energies: [], statusEffects: ['Poisoned'] };
  const bench = benchIds.map(cardId => ({ cardId, hp: 100, maxHp: 100, energies: [], statusEffects: [] }));
  return {
    turn: 7, actionLocked: false, over: false, isOnlineP2P: false,
    currentSide: 'player',
    p: { active, bench, hand: [], discard: [], deck: [], energyTypes: [], points: 0 },
    o: { active: { cardId: 'water', hp: 100, maxHp: 100 }, bench: [], hand: [], discard: [], deck: [], energyTypes: [], points: 0 },
    clearSpecialConditions(inst) { inst.statusEffects = []; },
    log(message) { (this.logs ||= []).push(message); },
    render() { this.renderCount = (this.renderCount || 0) + 1; },
    syncToPeer() {}
  };
}
let abilityEngine = abilityContext('water', ['greninja', 'fire']);
assert.equal(resolveAbility.call(abilityEngine, 'player', 'bench', 0, 'bench', 1), true,
  'Greninja ex may switch a Water Active with a Fire Bench Pokémon');
assert.equal(abilityEngine.p.active.cardId, 'fire');
assert.equal(abilityEngine.p.bench[1].cardId, 'water');
assert.equal(abilityEngine.p.active.movedToActiveTurn, 7);
assert.equal(abilityEngine.p.active.abilityUsed, undefined);
assert.equal(abilityEngine.p.bench[0].abilityUsed, true, 'using the Ability consumes its once-per-turn use');

abilityEngine = abilityContext('fireActive', ['greninja', 'water']);
assert.equal(resolveAbility.call(abilityEngine, 'player', 'bench', 0, 'bench', 1), false,
  'Greninja ex cannot switch when the Active Pokémon is not Water');
assert.equal(abilityEngine.p.active.cardId, 'fireActive');
assert.deepEqual(abilityEngine.p.bench.map(p => p.cardId), ['greninja', 'water']);

console.log('All Greninja ex Shifting Stream regression checks passed.');

console.log('All typed Bench switch regressions passed.');
