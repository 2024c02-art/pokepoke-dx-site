// Regression coverage for the Game8 Ilima + Snorlax / Dragonite deck.
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchGiratinaExCardData } = await import('../functions/giratina-ex-card-data.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const html = patchGiratinaExCardData(source);
  assert.notEqual(html, source, 'the Giratina ex A2b-035 correction must apply');
  assert.equal(patchGiratinaExCardData(html), html, 'the patch must be idempotent');

  function method(name) {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing method: ' + name);
    const end = html.indexOf('\n      },', start);
    assert.ok(end > start, 'could not find method end: ' + name);
    return html.slice(start, end + 9);
  }

  const giratinaStart = html.indexOf("{ id: 'c_giratina_vstar'");
  assert.ok(giratinaStart >= 0, 'Giratina ex fallback catalogue record must exist');
  const giratina = html.slice(giratinaStart, giratinaStart + 1200);
  assert.match(giratina, /type: 'Psychic'/, 'Giratina ex must be Psychic type');
  assert.match(giratina, /pack: 'a2b_shining'/, 'Giratina ex must use the Shining High pack');
  assert.match(giratina, /weakness: 'Darkness'/, 'Giratina ex must have Darkness weakness');
  assert.match(giratina, /endsTurn: true/, 'Broken-Space Bellow must end the turn');
  assert.match(giratina, /genericEffect: \{ selfDamage: 20 \}/, 'Chaotic Impact must deal 20 self-damage');

  const energyMap = {
    G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
    F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
  };
  const parserContext = {
    energyMap,
    energyEffectType(value) {
      return energyMap[String(value || '').toUpperCase()] || null;
    }
  };
  const parseAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
  const parseEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();

  assert.deepEqual(
    parseAbility.call(parserContext,
      'Once during your turn, you may take a [P] Energy from your Energy Zone and attach it to this Pokémon. If you use this Ability, your turn ends.'),
    { action: 'attachEnergySelf', energyType: 'Psychic', energyCount: 1, endsTurn: true },
    'Giratina ex Ability must parse its Psychic Energy attachment and end-turn condition'
  );
  assert.deepEqual(
    parseEffect.call(parserContext, 'This Pokémon also does 20 damage to itself.'),
    { selfDamage: 20 },
    'Giratina ex attack self-damage must be parsed'
  );

  const safeguard = parseAbility.call(parserContext,
    "Prevent all damage done to this Pokémon by attacks from your opponent's Pokémon ex.");
  assert.deepEqual(safeguard, { passive: true, preventDamageFromOpponentEx: true },
    'Oricorio Safeguard must parse as an ex-only damage shield');

  const cardMap = {
    'a3-066': { ability: { genericEffect: safeguard } }
  };
  const damageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(cardMap);
  const oricorio = { cardId: 'a3-066', hp: 70, maxHp: 70 };
  const defenseContext = {
    turn: 1,
    p: { active: oricorio, bench: [] },
    o: { active: null, bench: [] },
    isAttackProtected() { return false; },
    hasPokemonNamed() { return false; }
  };
  assert.equal(damageAfterDefenses.call(defenseContext, oricorio, 100, 'Psychic', true), 0,
    'Oricorio must prevent attacks from opposing Pokémon ex');
  assert.equal(damageAfterDefenses.call(defenseContext, oricorio, 100, 'Psychic', false), 100,
    'Oricorio must still take attacks from non-ex Pokémon');

  assert.match(html,
    /if \(c\.ability\.genericEffect\?\.action\) \{ this\.resolveGenericAbility\(side,z,i\); return; \}/,
    'Giratina ex must be routed through the shared generic Ability resolver');
  assert.match(html,
    /if\(ge\.endsTurn&&!this\.over&&!this\.pendingSelfKO\)\{if\(side==='player'\)this\.endTurn\(\)/,
    'generic Abilities marked endsTurn must finish the acting player turn');

  const normalizeMatch = html.match(/function normalizeEnergyTypes\(types\) \{[\s\S]*?\n    \}/);
  assert.ok(normalizeMatch, 'energy type normalization helper must exist');
  const normalizeEnergyTypes = new Function('ENERGY_TYPES',
    normalizeMatch[0] + '; return normalizeEnergyTypes;'
  )(['Psychic', 'Water', 'Lightning']);
  assert.deepEqual(normalizeEnergyTypes(['Psychic', 'Water', 'Lightning']),
    ['Psychic', 'Water', 'Lightning'],
    'the deck must retain Psychic, Water, and Lightning Energy together');

  const deckCounts = {
    'カビゴン': 2, 'ミニリュウ': 2, 'カイリュー': 2, 'ギラティナex': 1,
    'オドリドリ（ぱちぱち）': 1, 'カイ': 1, 'ナンジャモ': 1, 'イリマ': 2,
    '博士の研究': 2, '大きなマント': 2, 'モンスターボール': 2, 'ふしぎなアメ': 2
  };
  assert.equal(Object.keys(deckCounts).length, 12, 'the reference deck must contain 12 card types');
  assert.equal(Object.values(deckCounts).reduce((sum, count) => sum + count, 0), 20,
    'the reference deck must contain 20 cards');

  console.log('Ilima / Snorlax / Dragonite deck regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
