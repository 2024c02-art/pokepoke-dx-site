// Regression coverage for attack damage targeting any one of your own Pokémon.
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
  energyMap: {},
  energyEffectType() { return null; }
};
const effect = parse.call(parserContext,
  'This attack also does 20 damage to 1 of your Pokémon.');
assert.equal(effect?.selfPokemonDamageTarget, 20,
  'the unrestricted own-Pokémon target text must parse');

const benchOnly = parse.call(parserContext,
  'This attack also does 20 damage to 1 of your Benched Pokémon.');
assert.equal(benchOnly?.selfBenchDamageTarget, 20,
  'the existing Bench-only wording must remain separate');
assert.equal(benchOnly?.selfPokemonDamageTarget, undefined);

const attack = method('attack', '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
assert.match(attack, /genericSelfPokemonDamageTarget/);
assert.match(attack, /pickKind==='ownPokemon'/);
assert.match(attack, /\[\.\.\.\(s\.active\?\[\{z:'active'/,
  'the own-Pokémon selector must include the Active Pokémon as well as the Bench');
assert.match(attack, /resolveAttackChoice\('\$\{t\.z\}',\$\{t\.i\}\)/,
  'the selector must preserve Active/Bench zone and target index');
assert.match(attack, /pickKind!=='ownPokemon'/,
  'the own-Pokémon selection must not fall through to the Bench-only picker');

const branchStart = attack.indexOf('if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){');
assert.ok(branchStart >= 0, 'attack execution must apply selected own-Pokémon damage');
const branchEnd = attack.indexOf('\n        if(ge.selfBenchDamageTarget>0', branchStart);
assert.ok(branchEnd > branchStart, 'could not isolate own-Pokémon damage execution');
const branch = attack.slice(branchStart, branchEnd);

const CARD_MAP = {
  ownActive: { name: 'Own Active' },
  ownBench: { name: 'Own Bench' }
};
function apply(choice, active, bench) {
  const s = { active, bench };
  const logs = [];
  const vfx = [];
  const context = {
    attackDamageAfterDefenses(_target, amount) { return amount; },
    showDmg(zone, amount) { vfx.push({ zone, amount }); },
    log(message) { logs.push(message); }
  };
  new Function('ge', 'choice', 's', 'side', 'attC', 'CARD_MAP', 'getCardDisplayName',
    'return function(){' + branch + '};'
  )(effect, choice, s, 'player', { type: 'Psychic', isEx: false }, CARD_MAP, card => card?.name || 'Pokémon').call(context);
  return { s, logs, vfx };
}

let active = { cardId: 'ownActive', hp: 100, maxHp: 100 };
let result = apply({ targetZone: 'active', targetIndex: 0 }, active, []);
assert.equal(result.s.active.hp, 80);
assert.deepEqual(result.vfx, [{ zone: 'player-active', amount: 20 }]);
assert.equal(result.logs[0], 'ワザの効果！自分のOwn Activeに20ダメージ！');

const bench = { cardId: 'ownBench', hp: 90, maxHp: 90 };
result = apply({ targetZone: 'bench', targetIndex: 0 }, { cardId: 'ownActive', hp: 100, maxHp: 100 }, [bench]);
assert.equal(result.s.bench[0].hp, 70);
assert.deepEqual(result.vfx, []);
assert.equal(result.logs[0], 'ワザの効果！自分のOwn Benchに20ダメージ！');

// An absent target is ignored safely.
result = apply({ targetZone: null, targetIndex: -1 }, null, []);
assert.deepEqual(result.logs, []);

console.log('All own-Pokémon targeted damage regressions passed.');
