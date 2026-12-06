'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const {
    applyJapaneseAbilityPatches
  } = await import('../functions/japanese-ability-details.mjs');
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
  assert.ok(objectEnd > objectStart, 'embedded Japanese card details must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-071': {
      nameJa: 'シードラ', dex: 117, hp: 70, stage: '1進化', retreat: 1,
      icons: ['無'],
      attack: { name: 'ウォーターアロー', damage: '50', effect: '相手のポケモン1匹に50ダメージ。', cost: { '水': 3 } },
      gameplay: { name: 'Water Arrow', cost: 'WWW', damage: null, effect: "This attack does 50 damage to 1 of your opponent's Pokémon." },
      energy: ['Water', 'Water', 'Water']
    },
    'A1-072': {
      nameJa: 'トサキント', dex: 118, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'はねまわる', damage: '10', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Flop', cost: 'C', damage: 10, effect: null },
      energy: ['Colorless']
    },
    'A1-073': {
      nameJa: 'アズマオウ', dex: 119, hp: 100, stage: '1進化', retreat: 1,
      icons: ['無'],
      attack: { name: 'つのでつつく', damage: '80', effect: 'コインを1回投げウラなら、このワザは失敗。', cost: { '水': 1 } },
      gameplay: { name: 'Horn Hazard', cost: 'W', damage: 80, effect: 'Flip a coin. If tails, this attack does nothing.' },
      energy: ['Water']
    },
    'A1-074': {
      nameJa: 'ヒトデマン', dex: 120, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'ひらてうち', damage: '20', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Smack', cost: 'W', damage: 20, effect: null },
      energy: ['Water']
    },
    'A1-075': {
      nameJa: 'スターミー', dex: 121, hp: 90, stage: '1進化', retreat: 0,
      icons: [],
      attack: { name: 'スプラッシュ', damage: '40', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Wave Splash', cost: 'W', damage: 40, effect: null },
      energy: ['Water']
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' exact Japanese name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '水', id + ' printed Water type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '雷', id + ' printed Lightning Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' previous embedded National Pokédex number');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack data');
    assert.deepEqual(raw.retreatEnergyIcons, card.icons,
      id + ' printed Retreat icons must already be accurate');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' verified Retreat icons');
  }

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { W: 'Water', C: 'Colorless', L: 'Lightning' },
    energyEffectType(code) {
      return ({ W: 'Water', C: 'Colorless', L: 'Lightning' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  const CARD_MAP = {
    'A1-071': { id: 'A1-071', name: 'Seadra', jpName: 'シードラ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 70, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-072': { id: 'A1-072', name: 'Goldeen', jpName: 'トサキント', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-073': { id: 'A1-073', name: 'Seaking', jpName: 'アズマオウ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 100, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-074': { id: 'A1-074', name: 'Staryu', jpName: 'ヒトデマン', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 50, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-075': { id: 'A1-075', name: 'Starmie', jpName: 'スターミー', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, retreat: 0, weakness: 'Lightning', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, card.energy, id + ' exact Energy cost');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    if (id === 'A1-071') {
      assert.equal(parsed[0].damage, 0, 'Seadra Water Arrow is effect-only damage');
      assert.deepEqual(parsed[0].genericEffect, {
        opponentPokemonDamage: 50,
        opponentPokemonDamageRequiresDamage: false
      }, 'Seadra must parse its chosen opposing Pokémon damage');
    } else if (id === 'A1-073') {
      assert.equal(parsed[0].damage, 80, 'Seaking base attack damage');
      assert.deepEqual(parsed[0].genericEffect, {
        coinCount: 1, coinFailDamageZero: true
      }, 'Seaking must parse fail-on-tails');
    } else {
      assert.equal(parsed[0].damage, Number(card.gameplay.damage), id + ' printed base damage');
      assert.equal(parsed[0].genericEffect, null, id + ' must not receive an unprinted effect');
    }
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const getAttackAvailability = new Function(
    'CARD_MAP', 'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
  )(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP',
    'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;'
  )(CARD_MAP);
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const logs = [];
  const modalTitles = [];
  const ui = {
    toast() {},
    openSelectModal(title) { modalTitles.push(String(title)); },
    renderMiniCard(id) { return '<card>' + id + '</card>'; }
  };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method must exist');
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
  )(
    CARD_MAP, ui, document, getCardDisplayName, getCardDisplayAttackName,
    { triggerAttackVfx() {} }, { attack() {}, superEffective() {}, draw() {} },
    { Water: { code: '水' }, Lightning: { code: '雷' }, Colorless: { code: '無' } },
    {}, value => String(value ?? ''), () => {}
  );

  const battle = {
    p: null, o: null, turn: 4, sessionId: 1, over: false, actionLocked: false,
    phase: 'play', currentSide: 'player', pendingSelfKO: false, isOnlineP2P: false,
    isFirstTurnFor() { return false; },
    getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
    hasPokemonNamed() { return false; },
    canPay(...args) { return canPay.call(this, ...args); },
    calcDamagePreview(...args) { return calcDamagePreview.call(this, ...args); },
    attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
    attackDamageWithActiveWeakness(...args) { return attackDamageWithActiveWeakness.call(this, ...args); },
    isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
    preventFirstAttackDamage(...args) { return preventFirstAttackDamage.call(this, ...args); },
    applySpecialCondition(...args) { return applySpecialCondition.call(this, ...args); },
    log(message) { logs.push(String(message)); },
    showDmg() {},
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  const costs = {
    'A1-071': ['Water', 'Water', 'Water'],
    'A1-072': ['Colorless'],
    'A1-073': ['Water'],
    'A1-074': ['Water'],
    'A1-075': ['Water']
  };

  function setBoards(id, side, energies) {
    const attacker = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp,
      energies: [...energies], status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    const other = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.actionLocked = false;
    battle.pendingAttackChoice = null;
    battle.over = false;
    battle.phase = 'play';
    battle.turn = 4;
    return { attacker, defender, own, other };
  }

  const baseDamage = { 'A1-072': 10, 'A1-074': 20, 'A1-075': 40 };
  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, costs[id]);
      const parsedAttack = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: costs[id].slice(0, -1) }, parsedAttack.cost), false,
        id + ' must reject one Energy short on ' + side);
      assert.equal(battle.canPay(attacker, parsedAttack.cost), true,
        id + ' must accept exact printed Energy on ' + side);

      if (id === 'A1-071' || id === 'A1-073') continue;
      if (id === 'A1-075') assert.equal(CARD_MAP[id].retreat, 0, 'Starmie has zero Retreat Cost');
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - baseDamage[id],
        id + ' player/CPU attack must apply exact printed damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' battle log must include exact Japanese attack name');
    }
  }

  // Seadra's effect-only attack must damage the chosen target, including a Benched Pokémon.
  {
    const { other } = setBoards('A1-071', 'player', costs['A1-071']);
    const benchTarget = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    other.bench.push(benchTarget);
    battle.attack('player', 0, null, { targetZone: 'bench', targetIndex: 0 });
    assert.equal(other.active.hp, 5000, 'Seadra Water Arrow must not damage the other Active when Bench was chosen');
    assert.equal(benchTarget.hp, 4950, 'Seadra Water Arrow must deal 50 damage to its chosen Benched target');
    assert.ok(logs.some(message => message.includes('ワザ効果！') && message.includes('50ダメージ')),
      'Seadra Water Arrow target damage must be logged');
  }
  // Player target selection must expose the Active/Bench chooser when no target has been chosen.
  {
    const { other } = setBoards('A1-071', 'player', costs['A1-071']);
    const benchTarget = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    other.bench.push(benchTarget);
    battle.attack('player', 0);
    assert.equal(battle.actionLocked, true, 'Seadra must lock actions while awaiting target selection');
    assert.equal(battle.pendingAttackChoice.side, 'player', 'Seadra must retain the pending player attack selection');
    assert.ok(modalTitles.at(-1).includes('ウォーターアロー'),
      'Seadra must open a target selection dialog');
    assert.equal(other.active.hp, 5000, 'Seadra must not damage a target before the player selects one');
    assert.equal(benchTarget.hp, 5000, 'Seadra must not damage the Bench before the player selects one');
  }

  // CPU target selection must automatically choose a legal opponent Pokémon.
  {
    const { other } = setBoards('A1-071', 'opp', costs['A1-071']);
    const benchTarget = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    other.bench.push(benchTarget);
    battle.attack('opp', 0);
    assert.equal(other.active.hp, 4950, 'CPU Seadra should select the Active target when targets are otherwise equal');
    assert.equal(benchTarget.hp, 5000, 'CPU Seadra target selection must not damage an unselected Bench Pokémon');
  }

  // Seaking's attack deals 80 on heads and fails completely on tails, for both player and CPU.
  for (const side of ['player', 'opp']) {
    for (const scenario of [
      { roll: 0.8, expectedDamage: 0, label: 'tails' },
      { roll: 0.1, expectedDamage: 80, label: 'heads' }
    ]) {
      const { defender } = setBoards('A1-073', side, costs['A1-073']);
      const savedRandom = Math.random;
      Math.random = () => scenario.roll;
      try {
        battle.attack(side, 0);
      } finally {
        Math.random = savedRandom;
      }
      assert.equal(defender.hp, 5000 - scenario.expectedDamage,
        'A1-073 ' + side + ' damage on ' + scenario.label);
    }
  }

  // Lightning Weakness adds 20 to these Water targets, using the production calculator.
  for (const [id, card] of Object.entries(expected)) {
    const defender = {
      cardId: id, hp: card.hp, maxHp: card.hp,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const attacker = {
      cardId: 'lightningAttacker', hp: 100, maxHp: 100, energies: ['Lightning'],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning']
    };
    battle.o = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Lightning']
    };
    const preview = calcDamagePreview.call(
      battle, attacker, CARD_MAP.lightningAttacker.attacks[0], defender, 'player'
    );
    assert.deepEqual(preview, {
      final: 60, isWeak: true, isProtected: false
    }, id + ' Lightning Weakness must add exactly +20');
  }

  console.log('A1-071–A1-075 exact Japanese fields, Seadra targeted 50 damage, Seaking fail-on-tails, exact Energy gates, player/CPU attack resolution, Starmie zero Retreat Cost, and Lightning Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
