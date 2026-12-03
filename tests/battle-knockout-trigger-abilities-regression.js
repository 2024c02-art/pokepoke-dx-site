// Regression coverage for Knockout-prevention and KO-retaliation Abilities.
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

const parseAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
const parserContext = {
  energyMap: {},
  energyEffectType() { return null; }
};

const survivalAbility = parseAbility.call(parserContext,
  'If this Pokémon would be Knocked Out by damage from an attack, flip a coin. If heads, this Pokémon is not Knocked Out, and its remaining HP becomes 10.');
assert.equal(survivalAbility?.preventKnockoutIfHeadsSetHp, 10);

const retaliationAbility = parseAbility.call(parserContext,
  "If this Pokémon is in the Active Spot and is Knocked Out by damage from an attack from your opponent's Pokémon, flip a coin. If heads, the Attacking Pokémon is Knocked Out.");
assert.equal(retaliationAbility?.knockoutAttackerIfHeadsOnActiveKnockout, true);

const spiritombAbility = parseAbility.call(parserContext,
  "If this Pokémon is in the Active Spot and is Knocked Out by damage from an attack from your opponent's Pokémon, do 10 damage to each of your opponent's Pokémon.");
assert.equal(spiritombAbility?.damageEachOpponentPokemonOnKnockout, 10);
assert.equal(spiritombAbility?.requiresActive, true,
  'Spiritomb splash damage only triggers when it is Knocked Out from the Active Spot');

const CARD_MAP = {
  attacker: { name: 'Attacker', category: 'Pokemon', stage: 'Basic', type: 'Fire', pointValue: 1, isEx: false },
  conkeldurr: { name: 'Conkeldurr', category: 'Pokemon', stage: 'Stage2', type: 'Fighting', pointValue: 1, isEx: false, ability: { genericEffect: survivalAbility } },
  cursola: { name: 'Galarian Cursola', category: 'Pokemon', stage: 'Stage1', type: 'Psychic', pointValue: 1, isEx: false, ability: { genericEffect: retaliationAbility } },
  spiritomb: { name: 'Spiritomb', category: 'Pokemon', stage: 'Basic', type: 'Darkness', pointValue: 1, isEx: false, ability: { genericEffect: spiritombAbility } },
  pointGuard: { name: 'Point Guard', category: 'Pokemon', stage: 'Basic', type: 'Colorless', pointValue: 1, isEx: false, ability: { genericEffect: { preventOpponentPointsOnKnockoutIfHeads: true } } }
};
const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
  'return ({' + method('resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
)(CARD_MAP, card => card?.name || 'Pokémon');

function board(active, bench = [], name = 'Player') {
  return { active, bench, discard: [], points: 0, name, lastKOByOpponentAttack: null };
}
function pokemon(cardId, hp = 100, maxHp = 100) {
  return { cardId, hp, maxHp, energies: [], under: [], tool: null };
}
function context(playerBoard, opponentBoard) {
  const logs = [];
  const ends = [];
  return {
    p: playerBoard,
    o: opponentBoard,
    over: false,
    turn: 4,
    isOnlineP2P: false,
    resolvingKnockoutBatch: false,
    getPokemonAbility(inst) { return inst ? CARD_MAP[inst.cardId]?.ability || null : null; },
    getPokemonAbilityEffect(inst) { return inst ? CARD_MAP[inst.cardId]?.ability?.genericEffect || null : null; },
    log(message) { logs.push(message); },
    render() {},
    openPromotionSelector() {},
    endMatch(winner, reason) { ends.push({ winner, reason }); this.over = true; },
    showDmg() {},
    logs,
    ends
  };
}

const originalRandom = Math.random;
try {
  // Heads: Conkeldurr survives with 10 HP and awards no KO points.
  Math.random = () => 0.1;
  let attacker = pokemon('attacker');
  let defender = pokemon('conkeldurr', 0, 140);
  let battle = context(board(attacker, [], '自分'), board(defender, [], '相手'));
  const continued = resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(continued, true);
  assert.equal(defender.hp, 10);
  assert.equal(battle.p.points, 0);
  assert.equal(battle.o.discard.length, 0);
  assert.equal(battle.ends.length, 0);

  // Tails: Conkeldurr is Knocked Out normally and its point is awarded.
  Math.random = () => 0.9;
  attacker = pokemon('attacker');
  defender = pokemon('conkeldurr', 0, 140);
  battle = context(board(attacker, [], '自分'), board(defender, [], '相手'));
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(battle.p.points, 1);
  assert.equal(battle.o.discard.includes('conkeldurr'), true);
  assert.equal(battle.ends[0]?.winner, 'player');

  // Heads: Galarian Cursola's KO trigger knocks out the Attacking Pokémon too.
  Math.random = () => 0.1;
  attacker = pokemon('attacker');
  defender = pokemon('cursola', 0, 100);
  battle = context(board(attacker, [], '自分'), board(defender, [], '相手'));
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(attacker.hp, 0);
  assert.equal(battle.p.points, 1);
  assert.equal(battle.o.points, 1);
  assert.equal(battle.p.discard.includes('attacker'), true);
  assert.equal(battle.o.discard.includes('cursola'), true);
  assert.equal(battle.ends[0]?.winner, 'draw',
    'both active Pokémon being Knocked Out simultaneously must resolve as a draw when neither side has a Bench');

  // If Cursola's retaliation Knocks Out the attacker, that attacker's own
  // Knockout point-prevention Ability must resolve before the match winner is
  // decided. With both players at two points, only the original attack KO counts.
  Math.random = () => 0.1;
  attacker = pokemon('pointGuard', 20, 100);
  defender = pokemon('cursola', 0, 100);
  battle = context(board(attacker, [], '自分'), board(defender, [], '相手'));
  battle.p.points = 2;
  battle.o.points = 2;
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(battle.p.active, null,
    'Cursola retaliation must Knock Out the original attacking Pokémon');
  assert.equal(battle.p.points, 3,
    "the original Cursola Knockout must award the attacker's third point");
  assert.equal(battle.o.points, 2,
    'the retaliated attacker point must be prevented before the opponent reaches three');
  assert.equal(battle.ends[0]?.winner, 'player',
    'the point-prevention Ability must resolve before deciding the match winner');
  assert.equal(battle.p.discard.includes('pointGuard'), true);
  assert.equal(battle.o.discard.includes('cursola'), true);

  // Spiritomb's KO Ability damages every opposing Pokémon before points are resolved.
  Math.random = () => 0.9;
  attacker = pokemon('attacker', 100, 100);
  const damagedBenchPokemon = pokemon('attacker', 80, 100);
  defender = pokemon('spiritomb', 0, 100);
  battle = context(board(attacker, [damagedBenchPokemon], '自分'), board(defender, [], '相手'));
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(battle.p.active.hp, 90,
    'the Active Pokémon must take Ability damage without Weakness');
  assert.equal(battle.p.bench[0].hp, 70,
    'all Benched Pokémon must also take the Ability damage');
  assert.equal(battle.p.points, 1,
    'the original Knockout must still award points after the Ability damage');

  // A Benched Spiritomb does not trigger an Active-Spot-only Ability when it is Knocked Out.
  attacker = pokemon('attacker', 100, 100);
  const unaffectedActive = pokemon('attacker', 100, 100);
  const unaffectedBench = pokemon('attacker', 80, 100);
  const benchedSpiritomb = pokemon('spiritomb', 0, 100);
  battle = context(board(attacker, [unaffectedBench], '自分'), board(unaffectedActive, [benchedSpiritomb], '相手'));
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: attacker,
    defendingInst: benchedSpiritomb,
    afterAttack: true
  });
  assert.equal(battle.p.active.hp, 100, 'the Active Pokémon must not take splash damage from a Benched Spiritomb');
  assert.equal(battle.p.bench[0].hp, 80, 'the Bench must not take splash damage from a Benched Spiritomb');
  assert.equal(battle.p.points, 1, 'the normal Knock Out point must still be awarded for the Benched Spiritomb');
  assert.equal(battle.o.discard.includes('spiritomb'), true, 'the Benched Spiritomb should still be Knocked Out normally');

  // Spiritomb's attack-KO splash can itself Knock Out several Pokémon.
  // A newly Knocked Out Pokémon's unconditional point-prevention Ability
  // must resolve even though it was Knocked Out by Ability damage.
  Math.random = () => 0.1;
  const guardedAttacker = pokemon('pointGuard', 10, 100);
  const splashKnockout = pokemon('attacker', 10, 100);
  const playerBackup = pokemon('attacker', 50, 100);
  const cpuBackup = pokemon('attacker', 50, 100);
  defender = pokemon('spiritomb', 0, 100);
  battle = context(
    board(guardedAttacker, [splashKnockout, playerBackup], '自分'),
    board(defender, [cpuBackup], '相手')
  );
  resolveKnockoutBatch.call(battle, {
    attackingSide: 'player',
    attackingInst: guardedAttacker,
    defendingInst: defender,
    afterAttack: true
  });
  assert.equal(battle.p.active, null,
    'Spiritomb splash damage must Knock Out the opposing Active when its HP reaches zero');
  assert.equal(battle.p.bench.length, 1,
    'all splash-KO Benched Pokémon must be removed while the surviving Bench remains');
  assert.equal(battle.p.bench[0], playerBackup);
  assert.equal(battle.p.discard.includes('pointGuard'), true);
  assert.equal(battle.p.discard.includes('attacker'), true);
  assert.equal(battle.p.points, 1,
    'Spiritomb Knock Out awards the attacker one point');
  assert.equal(battle.o.points, 1,
    'the ordinary splash-KO awards one point but Point Guard prevents the other');
  assert.equal(battle.o.active.cardId, 'attacker',
    'the Spiritomb player must promote its surviving Bench after the Active is Knocked Out');
  assert.equal(battle.pendingSelfKO, true,
    'the splash-KO side must enter its normal promotion flow');

  // KO-prevention is not triggered by non-attack Knockouts.
  defender = pokemon('conkeldurr', 0, 140);
  battle = context(board(pokemon('attacker'), [], '自分'), board(defender, [], '相手'));
  Math.random = () => 0.1;
  resolveKnockoutBatch.call(battle, { attackingSide: null, afterCheckup: true });
  assert.equal(defender.hp, 0);
  assert.equal(battle.p.points, 1);
} finally {
  Math.random = originalRandom;
}

console.log('All KO-prevention and KO-retaliation Ability regressions passed.');
