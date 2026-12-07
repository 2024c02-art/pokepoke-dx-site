'use strict';

// Exact-print runtime regression coverage for A4-133 through A4-147.
// A4-136 and A4-148 have separate card-specific runtime suites.
const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
function method(source, name, signature) {
  const start = source.indexOf(signature || ('\n      ' + name + '('));
  assert.ok(start >= 0, 'missing production method: ' + name);
  const end = source.indexOf('\n      },', start);
  assert.ok(end > start, 'could not isolate production method: ' + name);
  return source.slice(start, end + 8);
}
const energyMap = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
  F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless',
  GRASS: 'Grass', FIRE: 'Fire', WATER: 'Water', LIGHTNING: 'Lightning',
  PSYCHIC: 'Psychic', FIGHTING: 'Fighting', DARKNESS: 'Darkness',
  METAL: 'Metal', COLORLESS: 'Colorless'
};
const parserContext = {
  energyMap,
  energyEffectType(value) {
    const key = String(value || '').trim().toUpperCase();
    return energyMap[key] || null;
  }
};
const parseGenericEffect = new Function(
  'return ({' + method(html, 'parseGenericEffect') + '}).parseGenericEffect;'
)();
const parseGenericAbility = new Function(
  'return ({' + method(html, 'parseGenericAbility') + '}).parseGenericAbility;'
)();

const CARD_MAP = {
  kangaskhan: { name: 'ガルーラ', sourceNameEN: 'Kangaskhan', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 100, weakness: 'Fighting', isEx: false, attacks: [] },
  eevee: { name: 'イーブイ', sourceNameEN: 'Eevee', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 60, weakness: 'Fighting', isEx: false, attacks: [] },
  porygon: { name: 'ポリゴン', sourceNameEN: 'Porygon', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 60, weakness: 'Fighting', isEx: false, attacks: [] },
  porygonz: { name: 'ポリゴンZ', sourceNameEN: 'Porygon-Z', category: 'Pokemon', type: 'Colorless', stage: 'Stage2', hp: 130, weakness: 'Fighting', isEx: false, attacks: [] },
  sentret: { name: 'オタチ', sourceNameEN: 'Sentret', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 60, weakness: 'Fighting', isEx: false, attacks: [] },
  furret: { name: 'オオタチ', sourceNameEN: 'Furret', category: 'Pokemon', type: 'Colorless', stage: 'Stage1', hp: 90, weakness: 'Fighting', isEx: false, attacks: [] },
  hoothoot: { name: 'ホーホー', sourceNameEN: 'Hoothoot', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 50, weakness: 'Lightning', isEx: false, attacks: [] },
  noctowl: { name: 'ヨルノズク', sourceNameEN: 'Noctowl', category: 'Pokemon', type: 'Colorless', stage: 'Stage1', hp: 100, weakness: 'Lightning', isEx: false, attacks: [] },
  aipom: { name: 'エイパム', sourceNameEN: 'Aipom', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 50, weakness: 'Fighting', isEx: false, attacks: [] },
  ambipom: { name: 'エテボース', sourceNameEN: 'Ambipom', category: 'Pokemon', type: 'Colorless', stage: 'Stage1', hp: 100, weakness: 'Fighting', isEx: false, attacks: [] },
  dunsparce: { name: 'ノコッチ', sourceNameEN: 'Dunsparce', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 50, weakness: 'Fighting', isEx: false, attacks: [] },
  teddiursa: { name: 'ヒメグマ', sourceNameEN: 'Teddiursa', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 60, weakness: 'Fighting', isEx: false, attacks: [] },
  ursaring: { name: 'リングマ', sourceNameEN: 'Ursaring', category: 'Pokemon', type: 'Colorless', stage: 'Stage1', hp: 120, weakness: 'Fighting', isEx: false, attacks: [] },
  stantler: { name: 'オドシシ', sourceNameEN: 'Stantler', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 80, weakness: 'Fighting', isEx: false, attacks: [] },
  defenderBasic: { name: 'Defender Basic', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 120, weakness: 'None', isEx: false, attacks: [] },
  defenderEvolution: { name: 'Defender Evolution', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 120, weakness: 'None', isEx: false, attacks: [] },
  target: { name: 'Target', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, weakness: 'None', isEx: false, attacks: [] },
  grassBasic: { name: 'Grass Basic', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 70, weakness: 'None', isEx: false, attacks: [] },
  fireBasic: { name: 'Fire Basic', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 70, weakness: 'None', isEx: false, attacks: [] },
  trainer: { name: 'Trainer', category: 'Trainer', subType: 'Item' }
};
function cardInst(cardId, overrides = {}) {
  const hp = CARD_MAP[cardId]?.hp || 100;
  return {
    cardId, hp, maxHp: hp, energies: [], tool: null,
    turnPlayed: 1, movedToActiveTurn: null,
    status: null, statusEffects: [], under: [],
    ...overrides
  };
}
function damageContext(attacker, defender, turn = 5) {
  return {
    p: { active: attacker, bench: [], hand: [], discard: [], points: 0, dmgBonus: 0, supporterUsed: false, sweetsRelayUses: 0 },
    o: { active: defender, bench: [], hand: [], discard: [], points: 0 },
    turn,
    hasPokemonNamed() { return false; },
    energyEffectType(value) { return energyMap[String(value || '').toUpperCase()] || null; },
    isAttackProtected() { return false; },
    attackDamageAfterDefenses(_inst, amount) { return amount; }
  };
}

// A4-133: ふりおろす is 20 damage, with +40 only against an evolved Active Pokémon.
{
  const effect = parseGenericEffect.call(parserContext,
    "If your opponent's Active Pokémon is an Evolution Pokémon, this attack does 40 more damage.");
  assert.deepEqual(effect, { bonusIfOpponentIsEvolution: 40 });
  const calcDamage = new Function('CARD_MAP',
    'return ({' + method(html, 'calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
  const attacker = cardInst('kangaskhan');
  const attack = { name: 'ふりおろす', damage: 20, genericEffect: effect };
  const basic = cardInst('defenderBasic');
  const evolved = cardInst('defenderEvolution');
  assert.equal(calcDamage.call(damageContext(attacker, basic), attacker, attack, basic, 'player').final, 20);
  assert.equal(calcDamage.call(damageContext(attacker, evolved), attacker, attack, evolved, 'player').final, 60);
}

// A4-134: ともだちをさがす places a random Pokémon from the Deck into the hand, not a Trainer.
{
  const effect = parseGenericEffect.call(parserContext,
    'Put a random Pokémon from your deck into your hand.');
  assert.equal(effect.searchDeckTarget, 'hand');
  assert.equal(effect.searchDeckCategory, 'Pokemon');
  const resolve = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method(html, 'resolveRandomDeckSearch') + '}).resolveRandomDeckSearch;'
  )(CARD_MAP, card => card?.name || 'Card');
  const board = { deck: ['grassBasic', 'trainer', 'fireBasic'], hand: [], bench: [], discard: [] };
  const log = [];
  const context = {
    p: board, o: {}, turn: 5,
    shuffle(cards) { return [...cards]; },
    log(message) { log.push(message); },
    ui: { toast() {} }
  };
  const oldRandom = Math.random;
  try {
    Math.random = () => 0.99;
    assert.equal(resolve.call(context, 'player', effect, 'ワザの効果'), true);
  } finally {
    Math.random = oldRandom;
  }
  assert.deepEqual(board.hand, ['fireBasic']);
  assert.deepEqual(board.deck, ['grassBasic', 'trainer']);
  assert.equal(log.length, 1);
}

// A4-135, A4-138, and A4-143: unaffected single-attack damage remains the printed 20/20/40.
{
  const calcDamage = new Function('CARD_MAP',
    'return ({' + method(html, 'calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
  for (const [id, damage] of [['porygon', 20], ['sentret', 20], ['ambipom', 40]]) {
    const attacker = cardInst(id);
    const defender = cardInst('target');
    const result = calcDamage.call(damageContext(attacker, defender), attacker,
      { name: 'printed attack', damage, genericEffect: null }, defender, 'player');
    assert.equal(result.final, damage, id + ' printed damage');
  }
}

// A4-137: Slow Beam adds one Colorless Energy to the Defending Pokémon's attack cost for the next turn only.
{
  const effect = parseGenericEffect.call(parserContext,
    "During your opponent's next turn, attacks used by the Defending Pokémon cost 1 more [Colorless].");
  assert.deepEqual(effect, {
    defendingAttackCostIncreaseNextTurn: 1,
    defendingAttackCostType: 'Colorless'
  });
  const attackMethod = method(html, 'attack',
    '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const start = attackMethod.indexOf('if(!opponentActiveProtected&&ge.defendingAttackCostIncreaseNextTurn>0){');
  const end = attackMethod.indexOf('\n        if(!opponentActiveProtected&&ge.defendingRetreatCostIncreaseNextTurn>0)', start);
  assert.ok(start >= 0 && end > start, 'A4-137 production temporary attack-cost resolver');
  const defender = cardInst('defenderBasic', { energies: ['Colorless'] });
  const opponent = { active: defender };
  const applyCost = new Function('ge', 'opp', 'opponentActiveProtected',
    'return function(){' + attackMethod.slice(start, end) + '};'
  )(effect, opponent, false);
  const costContext = { turn: 5, log() {} };
  applyCost.call(costContext);
  assert.equal(defender.attackCostIncrease, 1);
  assert.equal(defender.attackCostIncreaseType, 'Colorless');
  assert.equal(defender.attackCostIncreaseUntilTurn, 6);

  const canPay = new Function('CARD_MAP',
    'return ({' + method(html, 'canPay') + '}).canPay;'
  )(CARD_MAP);
  const paymentContext = {
    p: { active: defender, bench: [] },
    o: { active: cardInst('kangaskhan'), bench: [] },
    hasPokemonNamed() { return false; },
    turn: 6
  };
  assert.equal(canPay.call(paymentContext, defender, ['Colorless']), false,
    'the added Colorless cost must block a one-Energy attack next turn');
  defender.energies.push('Colorless');
  assert.equal(canPay.call(paymentContext, defender, ['Colorless']), true,
    'two Colorless Energy must satisfy printed cost plus the temporary increase');
  defender.energies.pop();
  paymentContext.turn = 7;
  assert.equal(canPay.call(paymentContext, defender, ['Colorless']), true,
    'the temporary cost increase must expire after the opponent turn');
}

// Exercise the production coin-roll block used by attacks.
const attackMethod = method(html, 'attack',
  '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
const coinStart = attackMethod.indexOf('const coinEffect=atk.genericEffect||{};');
const coinEnd = attackMethod.indexOf('\n        if(!isGenomeHack', coinStart);
assert.ok(coinStart >= 0 && coinEnd > coinStart, 'production coin-roll block exists');
const rollCoins = new Function('ge', 's', 'atk',
  attackMethod.slice(coinStart, coinEnd) + '\nreturn { atk, coinHeads, coinRolls };'
);
function runCoins(effect, baseDamage, sequence) {
  const oldRandom = Math.random;
  let index = 0;
  const logs = [];
  try {
    Math.random = () => sequence[index++] ?? 0.99;
    const result = rollCoins.call({ log(message) { logs.push(message); } },
      effect, { active: { energies: [] }, bench: [] },
      { name: 'attack', damage: baseDamage, genericEffect: effect });
    return { ...result, logs };
  } finally {
    Math.random = oldRandom;
  }
}

// A4-139: Tail Smash fails only on tails.
{
  const effect = parseGenericEffect.call(parserContext, 'Flip a coin. If tails, this attack does nothing.');
  assert.deepEqual(effect, { coinCount: 1, coinFailDamageZero: true });
  assert.equal(runCoins(effect, 80, [0.9]).atk.damage, 0);
  assert.equal(runCoins(effect, 80, [0.1]).atk.damage, 80);
}

// A4-141: Fly fails on tails; heads gives its printed 90 damage and protects against all attack damage/effects next turn.
{
  const effect = parseGenericEffect.call(parserContext,
    'Flip a coin. If tails, this attack does nothing. If heads, during your opponent\'s next turn, prevent all damage from—and effects of—attacks done to this Pokémon.');
  assert.deepEqual(effect, {
    coinCount: 1, coinFailDamageZero: true, preventAttackDamageNextTurnIfHeads: true
  });
  const tails = runCoins(effect, 90, [0.9]);
  const heads = runCoins(effect, 90, [0.1]);
  assert.equal(tails.atk.damage, 0);
  assert.equal(heads.atk.damage, 90);
  assert.equal(heads.coinHeads, 1);

  const start = attackMethod.indexOf('if(attackerIsStillActive()&&ge.preventAttackDamageNextTurnIfHeads&&coinHeads>0){');
  const end = attackMethod.indexOf('\n        if(attackerIsStillActive()&&ge.preventOnlyAttackDamageNextTurnIfHeads', start);
  assert.ok(start >= 0 && end > start, 'A4-141 protection effect resolver exists');
  const noctowl = cardInst('noctowl');
  const applyProtection = new Function('ge', 'coinHeads', 'attackingInst', 'attackerIsStillActive',
    'return function(){' + attackMethod.slice(start, end) + '};'
  )(effect, heads.coinHeads, noctowl, () => true);
  applyProtection.call({ turn: 5, log() {} });
  assert.equal(noctowl.preventAttackDamageUntilTurn, 6);

  const isAttackProtected = new Function('return ({' + method(html, 'isAttackProtected') + '}).isAttackProtected;')();
  const attackDamageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method(html, 'attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(CARD_MAP);
  const defenseContext = {
    turn: 6, p: { active: cardInst('kangaskhan'), bench: [] }, o: { active: noctowl, bench: [] },
    isAttackProtected(inst) { return isAttackProtected.call(this, inst); },
    hasPokemonNamed() { return false; }
  };
  assert.equal(isAttackProtected.call(defenseContext, noctowl), true);
  assert.equal(attackDamageAfterDefenses.call(defenseContext, noctowl, 90, 'Fire', false), 0,
    'A4-141 heads must prevent incoming attack damage on the next opponent turn');
  defenseContext.turn = 7;
  assert.equal(isAttackProtected.call(defenseContext, noctowl), false,
    'A4-141 prevention must expire after the one protected turn');
  assert.equal(attackDamageAfterDefenses.call(defenseContext, noctowl, 90, 'Fire', false), 90);
}

// A4-140: Insomnia blocks Asleep specifically, without granting blanket Special Condition immunity.
{
  const ability = parseGenericAbility.call(parserContext, 'This Pokémon can\'t be Asleep.');
  assert.deepEqual(ability, { passive: true, cannotBeAsleep: true });
  CARD_MAP.hoothoot.ability = { name: 'ふみん', genericEffect: ability };
  const applyCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method(html, 'applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.name || 'ポケモン');
  const hoothoot = cardInst('hoothoot');
  const context = {
    p: { active: hoothoot, bench: [] }, o: { active: cardInst('defenderBasic'), bench: [] },
    turn: 5, log() {}
  };
  assert.equal(applyCondition.call(context, hoothoot, 'Asleep'), false);
  assert.equal(hoothoot.status, null);
  assert.equal(applyCondition.call(context, hoothoot, 'Paralyzed'), true);
  assert.equal(hoothoot.status, 'Paralyzed');
}

// A4-142: Sarumane draws only the difference needed to match the opponent's hand size.
{
  const effect = parseGenericEffect.call(parserContext,
    'Draw cards until you have the same number of cards in your hand as your opponent.');
  assert.deepEqual(effect, { drawUntilOpponentHandSize: true });
  const drawTestSource = fs.readFileSync('tests/battle-draw-until-opponent-hand-regression.js', 'utf8');
  assert.match(drawTestSource, /A4-142/,
    'the separate production-attack regression suite must be tied to this exact print');
}

// A4-144: Snake Flash applies Paralysis only on heads, using the production attack status branch.
{
  const effect = parseGenericEffect.call(parserContext,
    "Flip a coin. If heads, your opponent's Active Pokémon is now Paralyzed.");
  assert.deepEqual(effect, { opponentStatusesIfHeads: ['Paralyzed'] });
  const start = attackMethod.indexOf('if(opp.active&&!opponentActiveProtected&&ge.opponentStatusesIfHeads&&coinHeads>0)');
  const end = attackMethod.indexOf('\n        if(opp.active&&!opponentActiveProtected&&ge.opponentStatusesIfTails', start);
  assert.ok(start >= 0 && end > start, 'A4-144 heads-only Special Condition resolver');
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method(html, 'applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.name || 'ポケモン');
  const paralyzed = cardInst('target');
  const heads = runCoins(effect, 20, [0.1]);
  const tails = runCoins(effect, 20, [0.9]);
  assert.equal(heads.coinHeads, 1);
  assert.equal(tails.coinHeads, 0);
  const applyHeadStatus = new Function('ge', 'coinHeads', 'opp', 'opponentActiveProtected',
    'return function(){' + attackMethod.slice(start, end) + '};'
  )(effect, heads.coinHeads, { active: paralyzed }, false);
  applyHeadStatus.call({
    applySpecialCondition: applySpecialCondition.bind({
      p: { active: cardInst('kangaskhan'), bench: [] },
      o: { active: paralyzed, bench: [] },
      turn: 5,
      log() {}
    })
  });
  assert.equal(paralyzed.status, 'Paralyzed');

  const tailsTarget = cardInst('target');
  const applyNoStatus = new Function('ge', 'coinHeads', 'opp', 'opponentActiveProtected',
    'return function(){' + attackMethod.slice(start, end) + '};'
  )(effect, tails.coinHeads, { active: tailsTarget }, false);
  applyNoStatus.call({
    applySpecialCondition() { throw new Error('tails must not apply Paralysis'); }
  });
  assert.equal(tailsTarget.status, null);
}

// A4-145: Honey Tasting heals 20 from the attacker and never exceeds its maximum HP.
{
  const effect = parseGenericEffect.call(parserContext, 'Heal 20 damage from this Pokémon.');
  assert.deepEqual(effect, { selfHeal: 20 });
  const start = attackMethod.indexOf('if(ge.selfHeal) s.active.hp=');
  const end = attackMethod.indexOf('\n        if(ge.healEachOwnBenchBasic)', start);
  assert.ok(start >= 0 && end > start, 'A4-145 self-heal production resolver');
  const heal = new Function('ge', 's', attackMethod.slice(start, end));
  const damaged = cardInst('teddiursa', { hp: 40, maxHp: 60 });
  heal(effect, { active: damaged });
  assert.equal(damaged.hp, 60);
  const almostFull = cardInst('teddiursa', { hp: 55, maxHp: 60 });
  heal(effect, { active: almostFull });
  assert.equal(almostFull.hp, 60, 'self-healing must be capped at printed maximum HP');
}

// A4-146: Tail Smash resolves two coin flips and adds 20 for each heads.
{
  const effect = parseGenericEffect.call(parserContext,
    'Flip 2 coins. This attack does 20 more damage for each heads.');
  assert.deepEqual(effect, { coinCount: 2, coinBonusDamage: 20 });
  assert.equal(runCoins(effect, 60, [0.1, 0.9]).atk.damage, 80);
  assert.equal(runCoins(effect, 60, [0.1, 0.2]).atk.damage, 100);
  assert.equal(runCoins(effect, 60, [0.9, 0.8]).atk.damage, 60);
}

// A4-147: Stantler gets +50 only while it has a Pokémon Tool attached.
{
  const effect = parseGenericEffect.call(parserContext,
    'If this Pokémon has a Pokémon Tool attached, this attack does 50 more damage.');
  assert.deepEqual(effect, { bonusIfSelfHasTool: 50 });
  const calcDamage = new Function('CARD_MAP',
    'return ({' + method(html, 'calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
  const attacker = cardInst('stantler');
  const defender = cardInst('target');
  const attack = { name: 'きょうかホーン', damage: 20, genericEffect: effect };
  assert.equal(calcDamage.call(damageContext(attacker, defender), attacker, attack, defender, 'player').final, 20);
  attacker.tool = 'basicTool';
  assert.equal(calcDamage.call(damageContext(attacker, defender), attacker, attack, defender, 'player').final, 70);
}

console.log('A4-133 to A4-147 generic runtime regressions passed; A4-136 and A4-148 use their dedicated suites.');
