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
  const { patchAttackTargetChoicePrompt } = await import('../functions/attack-target-choice-prompt.mjs');

  const source = fs.readFileSync('index.html', 'utf8');
  const beforeDefending = patchTargetedAttackHeal(
    patchRandomActiveEvolution(patchTeamRocketBonus(patchWeaknessPreview(source)))
  );
  const html = patchAttackTargetChoicePrompt(
    patchBattleAttackState(
      patchBattleAttackAvailability(
        patchEnergyBlender(patchIgnoreActiveDefendingEffects(beforeDefending))
      )
    )
  );

  function method(name, ending = '\n      },') {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing production method: ' + name);
    const end = html.indexOf(ending, start);
    assert.ok(end > start, 'could not isolate production method: ' + name);
    return html.slice(start + 7, end + ending.length);
  }

  // Exact Japanese print check before and after guarded corrections.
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
  const raw = rawDetails['A1-103'];
  assert.ok(raw && raw.identityVerified === true, 'A1-103 exact Japanese print identity');
  assert.equal(raw.nameJa, 'サンダー');
  assert.equal(raw.hp, 100, 'printed HP');
  assert.equal(raw.typeJa, '雷', 'printed Lightning type');
  assert.equal(raw.stageJa, 'たね', 'printed Basic stage');
  assert.equal(raw.weaknessText, '雷', 'printed Lightning Weakness');
  assert.equal(raw.retreatCost, 1, 'printed Retreat Cost');
  assert.deepEqual(raw.retreatEnergyIcons, ['無'], 'one printed Colorless Retreat icon');
  assert.deepEqual(raw.abilities, [], 'A1-103 has no Ability');
  assert.deepEqual(raw.attacks, [{
    name: 'らくらい',
    damage: '100',
    effect: '自分のベンチポケモン1匹にも30ダメージ。',
    cost: { '無': 1, '雷': 2 }
  }], 'exact Japanese attack name, base damage, self-Bench effect, and Energy cost');
  assert.equal(raw.nationalDexNumber, null, 'known legacy National Pokédex field is empty');
  assert.equal(japaneseCardDetailFieldPatches['A1-103'].nationalDexNumber, 145);
  assert.equal(japaneseCardDetailFieldPatches['A1-103'].weaknessValue, '+20');

  const details = JSON.parse(JSON.stringify(rawDetails));
  applyJapaneseCardDetailFieldPatches(details);
  assert.equal(details['A1-103'].nationalDexNumber, 145, 'printed National Pokédex No.0145');
  assert.equal(details['A1-103'].weaknessValue, '+20', 'printed Lightning Weakness modifier');

  const unexpectedDex = JSON.parse(JSON.stringify(rawDetails));
  unexpectedDex['A1-103'].nationalDexNumber = 146;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpectedDex),
    /conflicting National Pokédex number/,
    'A1-103 must reject an unreviewed prior National Pokédex number');

  // A1-103 was eligible with no parser candidates in the per-print gameplay audit.
  // Exercise the actual production attack parser and its own-Bench damage target.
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
  const gameplayEffectText = 'This attack also does 30 damage to 1 of your Benched Pokémon.';
  const parsedEffect = parseGenericEffect.call(parserContext, gameplayEffectText);
  assert.deepEqual(parsedEffect, {
    selfBenchDamageTarget: 30
  }, 'production parser must represent 30 damage to one of your own Benched Pokémon');

  const parsedAttacks = attacksFrom.call(parserContext, {
    attacks: {
      1: { cost: 'LLC', name: 'Thunder', damage: 100, effect: gameplayEffectText }
    }
  });
  assert.equal(parsedAttacks.length, 1, 'one parsed A1-103 attack');
  assert.deepEqual(parsedAttacks[0].cost, ['Lightning', 'Lightning', 'Colorless'],
    'exact Lightning x2 + Colorless x1 cost');
  assert.equal(parsedAttacks[0].damage, 100, 'printed base damage remains 100');
  assert.equal(parsedAttacks[0].unsupportedEffect, false, 'own-Bench damage effect is supported');
  assert.deepEqual(parsedAttacks[0].genericEffect, parsedEffect);

  const cardMap = {
    'A1-103': {
      id: 'A1-103', name: 'Zapdos', jpName: 'サンダー',
      category: 'Pokemon', type: 'Lightning', stage: 'Basic',
      hp: 100, maxHp: 100, retreat: 1, weakness: 'Lightning',
      attacks: parsedAttacks.map(attack => ({ ...attack, jpName: 'らくらい' }))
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
    },
    ownBenchWater: {
      id: 'ownBenchWater', name: 'Water bench', jpName: '自分の水ベンチ',
      category: 'Pokemon', type: 'Water', stage: 'Basic',
      hp: 70, maxHp: 70, retreat: 1, weakness: 'Lightning', attacks: []
    },
    ownBenchGrass: {
      id: 'ownBenchGrass', name: 'Grass bench', jpName: '自分の草ベンチ',
      category: 'Pokemon', type: 'Grass', stage: 'Basic',
      hp: 70, maxHp: 70, retreat: 1, weakness: 'Fire', attacks: []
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
  const resolveAttackChoice = new Function(
    'return ({' + method('resolveAttackChoice') + '}).resolveAttackChoice;'
  )();
  const resolveKnockoutBatch = new Function(
    'CARD_MAP', 'getCardDisplayName',
    'return ({' + method('resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
  )(cardMap, card => card?.jpName || card?.name || 'ポケモン');

  const toasts = [], logs = [], damageEvents = [], modals = [];
  const ui = {
    toast(message) { toasts.push(String(message)); },
    openSelectModal(title, content) { modals.push({ title: String(title), content: String(content) }); },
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
    pendingAttackChoice: null, pendingPromotionNext: null, pendingCpuPromotionAfterPlayer: false,
    isFirstTurnFor() { return false; },
    getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
    canPay(...args) { return canPay.call(this, ...args); },
    calcDamagePreview(...args) { return calcDamagePreview.call(this, ...args); },
    attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
    attackDamageWithActiveWeakness(...args) { return attackDamageWithActiveWeakness.call(this, ...args); },
    isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
    preventFirstAttackDamage(...args) { return preventFirstAttackDamage.call(this, ...args); },
    resolveAttackChoice(...args) { return resolveAttackChoice.apply(this, args); },
    resolveKnockoutBatch(...args) { return resolveKnockoutBatch.apply(this, args); },
    energyEffectType(value) { return ({ Lightning: 'Lightning', Colorless: 'Colorless', Fighting: 'Fighting' })[value] || null; },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    checkKO() {},
    endTurn() {},
    startTurn() {},
    endMatch() { this.over = true; },
    openPromotionSelector() {},
    attack
  };

  function instance(cardId, hp, maxHp) {
    return {
      cardId, hp, maxHp,
      energies: [], status: null, statusEffects: [],
      under: [], tool: null
    };
  }
  function makeBoards(side, { bench = [], targetId = 'neutralTarget' } = {}) {
    const attacker = instance('A1-103', 100, 100);
    attacker.energies = ['Lightning', 'Lightning', 'Colorless'];
    const own = {
      active: attacker,
      bench: bench.map(([cardId, hp]) => instance(cardId, hp, cardMap[cardId].hp)),
      hand: [], deck: [], discard: [], points: 0, dmgBonus: 0,
      energyTypes: ['Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: side === 'player' ? 'Player' : 'CPU'
    };
    const other = {
      active: instance(targetId, 2000, 2000),
      bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0,
      energyTypes: ['Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: side === 'player' ? 'CPU' : 'Player'
    };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.turn = 4;
    battle.actionLocked = false;
    battle.over = false;
    battle.phase = 'play';
    battle.pendingSelfKO = false;
    battle.pendingAttackChoice = null;
    battle.pendingPromotionNext = null;
    battle.pendingCpuPromotionAfterPlayer = false;
    logs.splice(0);
    damageEvents.splice(0);
    modals.splice(0);
    return { attacker, own, other };
  }

  // One missing Energy type blocks the attack; the exact printed cost is Lightning x2 + Colorless x1.
  const shortPayment = { cardId: 'A1-103', energies: ['Lightning', 'Lightning'] };
  assert.equal(battle.canPay(shortPayment, cardMap['A1-103'].attacks[0].cost), false,
    'Lightning x2 alone cannot pay the printed Lightning x2 + Colorless cost');
  const exactPayment = { cardId: 'A1-103', energies: ['Lightning', 'Lightning', 'Colorless'] };
  assert.equal(battle.canPay(exactPayment, cardMap['A1-103'].attacks[0].cost), true,
    'Lightning x2 + Colorless pay the printed attack cost');

  // Player chooses one of multiple own Benched Pokémon. The actual UI-choice resolver
  // must carry the chosen index into the production attack resolver.
  {
    const { attacker, own, other } = makeBoards('player', {
      bench: [['ownBenchWater', 50], ['ownBenchGrass', 50]],
      targetId: 'lightningWeakTarget'
    });
    battle.attack('player', 0);
    assert.equal(battle.actionLocked, true,
      'player input is locked while the own-Bench target is being chosen: ' +
      JSON.stringify({
        currentSide: battle.currentSide,
        phase: battle.phase,
        over: battle.over,
        pendingSelfKO: battle.pendingSelfKO,
        attacker: own.active?.cardId,
        ownBench: own.bench.map(inst => ({ cardId: inst.cardId, hp: inst.hp })),
        genericEffect: cardMap['A1-103'].attacks[0].genericEffect,
        toasts, logs, modals,
        pendingAttackChoice: battle.pendingAttackChoice
      }));
    assert.ok(battle.pendingAttackChoice, 'the attack waits for the player target choice');
    assert.equal(modals.length, 1, 'the attack opens one target-selection modal');
    assert.match(modals[0].title, /自分のベンチ/, 'the target-selection title identifies the player own Bench');
    assert.equal(other.active.hp, 2000, 'damage must wait until the player chooses a Bench target');

    battle.resolveAttackChoice('bench', 1);
    assert.equal(battle.actionLocked, false, 'target selection unlocks player input');
    assert.equal(battle.pendingAttackChoice, null, 'the pending attack choice is cleared');
    assert.equal(other.active.hp, 1880, '100 attack damage plus Active Weakness +20 is applied');
    assert.equal(own.bench[0].hp, 50, 'the unselected own Bench Pokémon is not damaged');
    assert.equal(own.bench[1].hp, 20, 'the selected own Bench Pokémon receives exactly 30 damage');
    assert.deepEqual(attacker.energies, ['Lightning', 'Lightning', 'Colorless'],
      'the attack does not discard attached Energy');
    assert.ok(logs.some(message => message.includes('らくらい')));
    assert.ok(logs.some(message => message.includes('自分のベンチの草ベンチに30ダメージ')));
  }

  // CPU selects one of its own Benched Pokémon through the same production battle.attack resolver.
  {
    const { attacker, own, other } = makeBoards('opp', {
      bench: [['ownBenchWater', 50], ['ownBenchGrass', 50]],
      targetId: 'neutralTarget'
    });
    battle.attack('opp', 0);
    assert.equal(other.active.hp, 1900, 'CPU applies the printed 100 damage to the player Active');
    assert.equal(own.bench[0].hp, 20, 'CPU own-Bench target receives exactly 30 damage');
    assert.equal(own.bench[1].hp, 50, 'CPU affects one own-Bench Pokémon only');
    assert.deepEqual(attacker.energies, ['Lightning', 'Lightning', 'Colorless']);
    assert.ok(logs.some(message => message.includes('らくらい')));
  }

  // If the chosen Bench target is Knocked Out by the self-Bench effect, the real KO batch
  // removes it and awards the opposing player a point.
  {
    const { own, other } = makeBoards('player', {
      bench: [['ownBenchWater', 20]],
      targetId: 'neutralTarget'
    });
    battle.attack('player', 0);
    assert.equal(other.active.hp, 1900, 'main attack still resolves when the self-Bench target is Knocked Out');
    assert.equal(own.bench.length, 0, 'the Knocked Out own-Bench Pokémon is removed from the Bench');
    assert.deepEqual(own.discard, ['ownBenchWater'], 'the Knocked Out Bench card goes to its owner discard');
    assert.equal(other.points, 1, 'the opponent receives one point for the self-inflicted Knock Out');
  }

  // With no Pokémon on the Bench, the attack still deals its main damage and has no 30-damage target.
  {
    const { own, other } = makeBoards('player', { bench: [], targetId: 'neutralTarget' });
    battle.attack('player', 0);
    assert.equal(other.active.hp, 1900, 'main attack resolves when the attacker has no Bench Pokémon');
    assert.equal(own.bench.length, 0);
    assert.deepEqual(own.discard, []);
    assert.equal(other.points, 0);
  }

  // Actual attack entry point must reject insufficient payment before damage is applied.
  {
    const { own, other } = makeBoards('player', { bench: [], targetId: 'neutralTarget' });
    own.active.energies = ['Lightning', 'Lightning'];
    battle.attack('player', 0);
    assert.equal(other.active.hp, 2000, 'unpaid attack cannot damage the opponent');
    assert.deepEqual(own.active.energies, ['Lightning', 'Lightning'],
      'unpaid attack cannot consume attached Energy');
    assert.equal(modals.length, 0, 'an unpaid attack must not open the Bench-selection modal');
  }

  console.log('A1-103 Zapdos exact-print, Lightning x2 + Colorless payment, self-Bench target selection, one-target-only damage, player/CPU runtime, Bench Knock Out, Active Weakness, and no-Bench regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
