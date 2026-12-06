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

  // Exact Japanese print-data check before and after the guarded field patch.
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
  const raw = rawDetails['A1-101'];
  assert.ok(raw && raw.identityVerified === true, 'A1-101 exact Japanese print identity');
  assert.equal(raw.nameJa, 'エレブー');
  assert.equal(raw.hp, 70, 'printed HP');
  assert.equal(raw.typeJa, '雷', 'printed Lightning type');
  assert.equal(raw.stageJa, 'たね', 'printed Basic stage');
  assert.equal(raw.weaknessText, '闘', 'printed Fighting Weakness');
  assert.equal(raw.retreatCost, 1, 'printed Retreat Cost');
  assert.deepEqual(raw.retreatEnergyIcons, ['無'], 'one printed Colorless Retreat icon');
  assert.deepEqual(raw.abilities, [], 'A1-101 has no Ability');
  assert.deepEqual(raw.attacks, [{
    name: 'かみなりパンチ',
    damage: '40',
    effect: 'コインを1回投げオモテなら、40ダメージ追加。ウラなら、このポケモンにも20ダメージ。',
    cost: { '雷': 2 }
  }], 'exact Japanese attack name, printed 40 base damage, effect, and Lightning x2 cost');
  assert.equal(raw.nationalDexNumber, null, 'known legacy National Pokédex field is empty');
  assert.equal(japaneseCardDetailFieldPatches['A1-101'].nationalDexNumber, 125);
  assert.equal(japaneseCardDetailFieldPatches['A1-101'].weaknessValue, '+20');

  const details = JSON.parse(JSON.stringify(rawDetails));
  applyJapaneseCardDetailFieldPatches(details);
  assert.equal(details['A1-101'].nationalDexNumber, 125, 'printed National Pokédex No.0125');
  assert.equal(details['A1-101'].weaknessValue, '+20', 'printed Weakness modifier');

  const unexpectedDex = JSON.parse(JSON.stringify(rawDetails));
  unexpectedDex['A1-101'].nationalDexNumber = 124;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpectedDex),
    /conflicting National Pokédex number/,
    'A1-101 must reject an unreviewed prior National Pokédex number');

  // Parse the official-effect translation with the production parser and card-list parser.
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
  const gameplayEffectText =
    'Flip a coin. If heads, this attack does 40 more damage. If tails, this Pokémon also does 20 damage to itself.';
  const parsedEffect = parseGenericEffect.call(parserContext, gameplayEffectText);
  assert.deepEqual(parsedEffect, {
    coinCount: 1,
    coinBonusDamage: 40,
    selfDamageOnTails: 20
  }, 'production parser must preserve heads bonus and tails self-damage separately');

  const parsedAttacks = attacksFrom.call(parserContext, {
    attacks: {
      1: { cost: 'LL', name: 'Thunder Punch', damage: 40, effect: gameplayEffectText }
    }
  });
  assert.equal(parsedAttacks.length, 1, 'one parsed A1-101 attack');
  assert.deepEqual(parsedAttacks[0].cost, ['Lightning', 'Lightning'], 'exact Lightning x2 cost');
  assert.equal(parsedAttacks[0].damage, 40, 'base damage remains 40');
  assert.equal(parsedAttacks[0].unsupportedEffect, false, 'heads/tails effect is supported');
  assert.deepEqual(parsedAttacks[0].genericEffect, parsedEffect);

  const cardMap = {
    'A1-101': {
      id: 'A1-101', name: 'Electabuzz', jpName: 'エレブー',
      category: 'Pokemon', type: 'Lightning', stage: 'Basic',
      hp: 70, maxHp: 70, retreat: 1, weakness: 'Fighting',
      attacks: parsedAttacks.map(attack => ({ ...attack, jpName: 'かみなりパンチ' }))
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

  const previousRandom = Math.random;
  function runAttack({ side, coin, targetId, attackerHp = 70, expectedOpponentDamage, expectedSelfHp }) {
    const attacker = {
      cardId: 'A1-101', hp: attackerHp, maxHp: 70,
      energies: ['Lightning', 'Lightning'],
      status: null, statusEffects: [], under: [], tool: null,
      attackBlockedUntilTurn: 0
    };
    const defender = {
      cardId: targetId, hp: 2000, maxHp: 2000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    const other = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning'],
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
    Math.random = () => coin === 'heads' ? 0 : 0.99;
    try {
      battle.attack(side, 0);
    } finally {
      Math.random = previousRandom;
    }
    assert.equal(defender.hp, 2000 - expectedOpponentDamage,
      side + ' ' + coin + ' must apply the printed coin-adjusted damage plus only applicable Active Weakness');
    assert.equal(attacker.hp, expectedSelfHp,
      side + ' ' + coin + ' must apply 20 self-damage only on tails');
    assert.deepEqual(attacker.energies, ['Lightning', 'Lightning'],
      side + ' ' + coin + ' normal attack must not discard its attached Energy');
    assert.equal(attacker.cardId, 'A1-101');
    assert.ok(logs.some(message => message.includes('コイントス！') &&
      message.includes(coin === 'heads' ? 'オモテ1回' : 'オモテ0回')),
      side + ' ' + coin + ' must log the actual coin result');
    assert.ok(logs.some(message => message.includes('かみなりパンチ')),
      side + ' ' + coin + ' battle log must use the Japanese attack name');
  }

  // One Lightning Energy is insufficient; two Lightning Energy pay the printed cost.
  const payer = { cardId: 'A1-101', energies: ['Lightning'] };
  assert.equal(battle.canPay(payer, cardMap['A1-101'].attacks[0].cost), false,
    'Lightning x1 cannot pay the printed Lightning x2 cost');
  payer.energies.push('Lightning');
  assert.equal(battle.canPay(payer, cardMap['A1-101'].attacks[0].cost), true,
    'Lightning x2 pays the printed attack cost');

  // Player and CPU heads/tails branches, including Weakness on the opposing Active Pokémon.
  runAttack({
    side: 'player', coin: 'heads', targetId: 'lightningWeakTarget',
    expectedOpponentDamage: 100, expectedSelfHp: 70
  });
  runAttack({
    side: 'player', coin: 'tails', targetId: 'neutralTarget',
    expectedOpponentDamage: 40, expectedSelfHp: 50
  });
  runAttack({
    side: 'opp', coin: 'heads', targetId: 'neutralTarget',
    expectedOpponentDamage: 80, expectedSelfHp: 70
  });
  runAttack({
    side: 'opp', coin: 'tails', targetId: 'lightningWeakTarget',
    expectedOpponentDamage: 60, expectedSelfHp: 50
  });

  console.log('A1-101 Electabuzz exact-print, Lightning x2 payment, coin heads +40, tails self-damage 20, Active Weakness, and player/CPU production battle regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
