'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const { patchWeaknessPreview } = await import('../functions/weakness-preview.mjs');
  const { patchTeamRocketBonus } = await import('../functions/team-rocket-bonus.mjs');
  const { patchRandomActiveEvolution } = await import('../functions/random-active-evolution.mjs');
  const { patchTargetedAttackHeal } = await import('../functions/targeted-attack-heal.mjs');
  const { patchIgnoreActiveDefendingEffects } = await import('../functions/ignore-active-defending-effects.mjs');
  const { patchEnergyBlender } = await import('../functions/energy-blender.mjs');
  const { patchBattleAttackAvailability } = await import('../functions/battle-attack-availability.mjs');
  const { patchBattleAttackState } = await import('../functions/battle-attack-state.mjs');

  const source = fs.readFileSync('index.html', 'utf8');
  const beforeDefending = patchTargetedAttackHeal(
    patchRandomActiveEvolution(patchTeamRocketBonus(patchWeaknessPreview(source)))
  );
  const html = patchBattleAttackState(
    patchBattleAttackAvailability(
      patchEnergyBlender(patchIgnoreActiveDefendingEffects(beforeDefending))
    )
  );

  function method(name, ending = '\n      },') {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing production method: ' + name);
    const end = html.indexOf(ending, start);
    assert.ok(end > start, 'could not isolate production method: ' + name);
    return html.slice(start + 7, end + ending.length);
  }

  // Exact Japanese print check before and after guarded correction.
  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart = html.indexOf('{', detailStart);
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, 'embedded Japanese card detail data must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const raw = rawDetails['A1-102'];
  assert.ok(raw && raw.identityVerified === true, 'A1-102 exact Japanese print identity');
  assert.equal(raw.nameJa, 'サンダース');
  assert.equal(raw.hp, 90, 'printed HP');
  assert.equal(raw.typeJa, '雷', 'printed Lightning type');
  assert.equal(raw.stageJa, '1進化', 'printed Stage 1');
  assert.equal(raw.weaknessText, '闘', 'printed Fighting Weakness');
  assert.equal(raw.retreatCost, 1, 'printed Retreat Cost');
  assert.deepEqual(raw.retreatEnergyIcons, ['無'], 'one printed Colorless Retreat icon');
  assert.deepEqual(raw.abilities, [], 'A1-102 has no Ability');
  assert.deepEqual(raw.attacks, [{
    name: 'ミサイルばり',
    damage: '40',
    effect: 'コインを4回投げ、オモテの数×40ダメージ。',
    cost: { '無': 1, '雷': 1 }
  }], 'exact Japanese attack name, 40x damage, effect, and Lightning + Colorless cost');
  assert.equal(raw.nationalDexNumber, null, 'known legacy National Pokédex field is empty');
  assert.equal(japaneseCardDetailFieldPatches['A1-102'].nationalDexNumber, 135);
  assert.equal(japaneseCardDetailFieldPatches['A1-102'].weaknessValue, '+20');

  const details = JSON.parse(JSON.stringify(rawDetails));
  applyJapaneseCardDetailFieldPatches(details);
  assert.equal(details['A1-102'].nationalDexNumber, 135, 'printed National Pokédex No.0135');
  assert.equal(details['A1-102'].weaknessValue, '+20', 'printed Weakness modifier');

  const unexpectedDex = JSON.parse(JSON.stringify(rawDetails));
  unexpectedDex['A1-102'].nationalDexNumber = 134;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpectedDex),
    /conflicting National Pokédex number/,
    'A1-102 must reject an unreviewed prior National Pokédex number');

  // A1-102 was eligible with no parser candidates in the per-print gameplay audit.
  // Exercise the actual production parser with the four-coin printed effect.
  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { L: 'Lightning', C: 'Colorless' },
    energyEffectType(code) {
      return ({ L: 'Lightning', C: 'Colorless' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };
  const gameplayEffectText = 'Flip 4 coins. This attack does 40 damage for each heads.';
  const parsedEffect = parseGenericEffect.call(parserContext, gameplayEffectText);
  assert.deepEqual(parsedEffect, {
    coinCount: 4,
    coinDamagePerHeads: 40
  }, 'production parser must represent four coin flips and 40 damage per heads');

  const parsedAttacks = attacksFrom.call(parserContext, {
    attacks: {
      1: { cost: 'LC', name: 'Pin Missile', damage: 40, effect: gameplayEffectText }
    }
  });
  assert.equal(parsedAttacks.length, 1, 'one parsed A1-102 attack');
  assert.deepEqual(parsedAttacks[0].cost, ['Lightning', 'Colorless'], 'exact Lightning + Colorless cost');
  assert.equal(parsedAttacks[0].damage, 40, 'base damage metadata remains 40');
  assert.equal(parsedAttacks[0].unsupportedEffect, false, 'four-coin attack effect is supported');
  assert.deepEqual(parsedAttacks[0].genericEffect, parsedEffect);

  const cardMap = {
    'A1-102': {
      id: 'A1-102', name: 'Jolteon', jpName: 'サンダース',
      category: 'Pokemon', type: 'Lightning', stage: 'Stage1',
      hp: 90, maxHp: 90, retreat: 1, weakness: 'Fighting',
      attacks: parsedAttacks.map(attack => ({ ...attack, jpName: 'ミサイルばり' }))
    },
    neutralTarget: {
      id: 'neutralTarget', name: 'Neutral target', jpName: '弱点なしの対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic',
      hp: 2000, maxHp: 2000, retreat: 1, weakness: 'None', attacks: []
    },
    lightningWeakTarget: {
      id: 'lightningWeakTarget', name: 'Lightning-weak target', jpName: '雷弱点の対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic',
      hp: 2000, maxHp: 2000, retreat: 1, weakness: 'Lightning', attacks: []
    }
  };

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(cardMap);
  const getAttackAvailability = new Function('CARD_MAP',
    'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
  )(cardMap);
  const calcDamagePreview = new Function('CARD_MAP',
    'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
  )(cardMap);
  const attackDamageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(cardMap);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP',
    'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;'
  )(cardMap);
  const isAttackProtected = new Function(
    'return ({' + method('isAttackProtected') + '}).isAttackProtected;'
  )();
  const preventFirstAttackDamage = new Function(
    'CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(cardMap, card => card?.jpName || card?.name || 'ポケモン');

  const toasts = [], logs = [], damageEvents = [];
  const ui = {
    toast(message) { toasts.push(String(message)); },
    openSelectModal() {},
    renderMiniCard() { return '<card>'; }
  };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method exists');
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
  )(
    cardMap, ui, document, getCardDisplayName, getCardDisplayAttackName,
    { triggerAttackVfx() {} },
    { attack() {}, superEffective() {}, draw() {}, energy() {} },
    {
      Lightning: { code: '雷' },
      Colorless: { code: '無' },
      Fighting: { code: '闘' }
    },
    {},
    value => String(value ?? ''),
    () => {}
  );

  const battle = {
    p: null, o: null, turn: 4, sessionId: 1,
    over: false, actionLocked: false, phase: 'play', currentSide: 'player',
    pendingSelfKO: false, isOnlineP2P: false,
    isFirstTurnFor() { return false; },
    getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
    canPay(...args) { return canPay.call(this, ...args); },
    calcDamagePreview(...args) { return calcDamagePreview.call(this, ...args); },
    attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
    attackDamageWithActiveWeakness(...args) { return attackDamageWithActiveWeakness.call(this, ...args); },
    isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
    preventFirstAttackDamage(...args) { return preventFirstAttackDamage.call(this, ...args); },
    energyEffectType(value) { return ({ Lightning: 'Lightning', Colorless: 'Colorless', Fighting: 'Fighting' })[value] || null; },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    checkKO() {},
    endTurn() {},
    startTurn() {},
    attack
  };

  // One Energy short must be rejected before any coin is rolled or damage is applied.
  const shortEnergyAttacker = { cardId: 'A1-102', energies: ['Lightning'] };
  assert.equal(battle.canPay(shortEnergyAttacker, cardMap['A1-102'].attacks[0].cost), false,
    'Lightning alone cannot pay the printed Lightning + Colorless cost');
  const exactEnergyAttacker = { cardId: 'A1-102', energies: ['Lightning', 'Colorless'] };
  assert.equal(battle.canPay(exactEnergyAttacker, cardMap['A1-102'].attacks[0].cost), true,
    'Lightning + Colorless pay the printed attack cost');

  const previousRandom = Math.random;
  function patternForHeads(heads) {
    return Array.from({ length: 4 }, (_, i) => i < heads ? 0.1 : 0.9);
  }
  function runAttack(side, heads, targetId) {
    const attacker = {
      cardId: 'A1-102', hp: 90, maxHp: 90,
      energies: ['Lightning', 'Colorless'],
      status: null, statusEffects: [], under: [], tool: null,
      attackBlockedUntilTurn: 0
    };
    const defender = {
      cardId: targetId, hp: 2000, maxHp: 2000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    const other = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.turn = 4;
    battle.actionLocked = false;
    battle.over = false;
    battle.phase = 'play';
    battle.pendingSelfKO = false;
    logs.splice(0);
    damageEvents.splice(0);
    const randomValues = patternForHeads(heads);
    let randomIndex = 0;
    Math.random = () => randomValues[randomIndex++] ?? 0.99;
    try {
      battle.attack(side, 0);
    } finally {
      Math.random = previousRandom;
    }
    assert.equal(randomIndex, 4, side + ' must flip exactly four coins');
    const baseDamage = heads * 40;
    const weaknessBonus = targetId === 'lightningWeakTarget' && baseDamage > 0 ? 20 : 0;
    assert.equal(defender.hp, 2000 - baseDamage - weaknessBonus,
      side + ' with ' + heads + ' heads must apply 40 damage per heads and Active Weakness only when damage is positive');
    assert.equal(attacker.hp, 90, side + ' attack must not create unprinted self-damage');
    assert.deepEqual(attacker.energies, ['Lightning', 'Colorless'],
      side + ' attack must not discard attached Energy');
    assert.ok(logs.some(message => message.includes('コイントス！') &&
      message.includes('オモテ' + heads + '回') && message.includes('4回')),
      side + ' must log the real four-coin result');
    assert.ok(logs.some(message => message.includes('ミサイルばり')),
      side + ' battle log must use the Japanese attack name');
  }

  // Exercise every possible heads count from 0 through 4 for both player and CPU.
  for (const side of ['player', 'opp']) {
    for (let heads = 0; heads <= 4; heads++) {
      const targetId = heads % 2 === 0 ? 'lightningWeakTarget' : 'neutralTarget';
      runAttack(side, heads, targetId);
    }
  }

  // The insufficient-Energy attack must not roll coins or spend any Energy.
  battle.p = {
    active: {
      cardId: 'A1-102', hp: 90, maxHp: 90, energies: ['Lightning'],
      status: null, statusEffects: [], under: [], tool: null
    },
    bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0,
    energyTypes: ['Lightning', 'Colorless']
  };
  battle.o = {
    active: {
      cardId: 'neutralTarget', hp: 2000, maxHp: 2000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    },
    bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0,
    energyTypes: ['Lightning', 'Colorless']
  };
  battle.currentSide = 'player';
  logs.splice(0);
  const previousRandomForFailure = Math.random;
  let failedAttackRandomCalls = 0;
  Math.random = () => { failedAttackRandomCalls++; return 0.1; };
  try { battle.attack('player', 0); }
  finally { Math.random = previousRandomForFailure; }
  assert.equal(failedAttackRandomCalls, 0, 'unpaid attack must not roll any coins');
  assert.equal(battle.o.active.hp, 2000, 'unpaid attack must not damage the opponent');
  assert.deepEqual(battle.p.active.energies, ['Lightning'], 'unpaid attack must not consume the attached Energy');

  console.log('A1-102 Jolteon exact-print, Lightning + Colorless payment, all 0-4 coin outcomes, Active Weakness, and player/CPU production battle regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
