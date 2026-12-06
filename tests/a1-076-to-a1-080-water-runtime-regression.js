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
    'A1-076': {
      nameJa: 'スターミーex', dex: 121, hp: 130, stage: '1進化', retreat: 0,
      icons: [],
      originalAttack: { name: 'スプラッシュ', damage: '90', effect: '', cost: { '水': 2 } },
      attack: { name: 'ハイドロスプラッシュ', damage: '90', effect: '', cost: { '水': 2 } },
      gameplay: { name: 'Hydro Splash', cost: 'WW', damage: 90, effect: null },
      energy: ['Water', 'Water'], ex: true, points: 2
    },
    'A1-077': {
      nameJa: 'コイキング', dex: 129, hp: 30, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'はねる', damage: '10', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Splash', cost: 'C', damage: 10, effect: null },
      energy: ['Colorless'], ex: false, points: 1
    },
    'A1-078': {
      nameJa: 'ギャラドス', dex: 130, hp: 150, stage: '1進化', retreat: 4,
      icons: ['無', '無', '無', '無'],
      attack: {
        name: 'はかいこうせん',
        damage: '100',
        effect: '相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',
        cost: { '水': 4 }
      },
      gameplay: {
        name: 'Hyper Beam', cost: 'WWWW', damage: 100,
        effect: "Discard a random Energy from your opponent's Active Pokémon."
      },
      energy: ['Water', 'Water', 'Water', 'Water'], ex: false, points: 1
    },
    'A1-079': {
      nameJa: 'ラプラス', dex: 131, hp: 100, stage: 'たね', retreat: 2,
      icons: ['無', '無'],
      attack: {
        name: 'ハイドロポンプ',
        damage: '20',
        effect: '追加で水エネルギーが3個ついているなら、70ダメージ追加。',
        cost: { '水': 1 }
      },
      gameplay: {
        name: 'Hydro Pump', cost: 'W', damage: 20,
        effect: 'If this Pokémon has at least 3 extra [W] Energy attached, this attack does 70 more damage.'
      },
      energy: ['Water'], ex: false, points: 1
    },
    'A1-080': {
      nameJa: 'シャワーズ', dex: 134, hp: 130, stage: '1進化', retreat: 2,
      icons: ['無', '無'],
      attack: {
        name: 'バブルドレイン', damage: '60',
        effect: 'このポケモンのHPを30回復。',
        cost: { '水': 1, '無': 2 }
      },
      gameplay: {
        name: 'Bubble Drain', cost: 'WCC', damage: 60,
        effect: 'Heal 30 damage from this Pokémon.'
      },
      energy: ['Water', 'Colorless', 'Colorless'], ex: false, points: 1
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' exact Japanese card name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '水', id + ' printed Water type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '雷', id + ' printed Lightning Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' previous embedded National Pokédex number');
    assert.deepEqual(raw.abilities, [], id + ' must not receive an unprinted Ability');
    if (id === 'A1-076') {
      assert.deepEqual(raw.attacks, [card.originalAttack],
        'A1-076 previous attack list is explicitly guarded before correcting its Japanese move name');
    } else {
      assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese printed attack data');
    }
    const expectedPriorIcons = id === 'A1-076' ? [] : id === 'A1-077' ? ['無'] : ['無'];
    assert.deepEqual(raw.retreatEnergyIcons, expectedPriorIcons,
      id + ' previous embedded Retreat icons are the guarded source values');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  assert.deepEqual(japaneseCardDetailFieldPatches['A1-076'].replaceAttackListFrom,
    [expected['A1-076'].originalAttack],
    'A1-076 attack name correction must be guarded by the previous exact source value');
  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected printed Retreat icons');
    assert.deepEqual(details[id].attacks, [card.attack], id + ' final verified Japanese attack record');
  }

  // The actual catalogue path maps upstream ex/points to the battle card and KO resolver.
  assert.ok(html.includes('card.isEx=!!enDetail.ex;'),
    'production catalogue must preserve the official ex flag');
  assert.ok(html.includes('card.pointValue=Number(enDetail.points)||(card.isEx?2:1);'),
    'production catalogue must preserve two points for ex prints');
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(card.ex, id === 'A1-076', id + ' upstream ex classification');
    assert.equal(card.points, id === 'A1-076' ? 2 : 1, id + ' upstream point value');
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
    'A1-076': { id: 'A1-076', name: 'Starmie ex', jpName: 'スターミーex', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 130, maxHp: 130, retreat: 0, weakness: 'Lightning', isEx: true, pointValue: 2, attacks: [] },
    'A1-077': { id: 'A1-077', name: 'Magikarp', jpName: 'コイキング', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 30, maxHp: 30, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-078': { id: 'A1-078', name: 'Gyarados', jpName: 'ギャラドス', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 150, maxHp: 150, retreat: 4, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-079': { id: 'A1-079', name: 'Lapras', jpName: 'ラプラス', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, maxHp: 100, retreat: 2, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-080': { id: 'A1-080', name: 'Vaporeon', jpName: 'シャワーズ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 130, maxHp: 130, retreat: 2, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, card.energy, id + ' exact parsed Energy cost');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    if (id === 'A1-078') {
      assert.deepEqual(parsed[0].genericEffect, { discardOpponentRandomEnergy: 1 },
        'Gyarados must parse its random opponent Active Energy discard');
      assert.equal(parsed[0].damage, 100, 'Gyarados base Hyper Beam damage');
    } else if (id === 'A1-079') {
      assert.deepEqual(parsed[0].genericEffect, {
        minExtraEnergy: 3, energyType: 'Water', bonusIfExtraEnergy: 70
      }, 'Lapras must parse the three-extra-Water Energy condition');
      assert.equal(parsed[0].damage, 20, 'Lapras base Hydro Pump damage');
    } else if (id === 'A1-080') {
      assert.deepEqual(parsed[0].genericEffect, { selfHeal: 30 },
        'Vaporeon must parse its self-heal effect');
      assert.equal(parsed[0].damage, 60, 'Vaporeon base Bubble Drain damage');
    } else {
      assert.equal(parsed[0].genericEffect, null, id + ' must not receive an unprinted attack effect');
      assert.equal(parsed[0].damage, Number(card.gameplay.damage), id + ' exact base damage');
    }
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const getAttackAvailability = new Function(
    'CARD_MAP', 'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
  )(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP',
    'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP',
    'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;'
  )(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP',
    'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;'
  )(CARD_MAP);
  const isAttackProtected = new Function(
    'return ({' + method('isAttackProtected') + '}).isAttackProtected;'
  )();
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

  function setBoards(id, side, energies, opposingEnergies = []) {
    const attacker = {
      cardId: id, hp: id === 'A1-080' ? 70 : expected[id].hp,
      maxHp: expected[id].hp, energies: [...energies],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000,
      energies: [...opposingEnergies], status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: 'Player'
    };
    const other = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: 'CPU'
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

  const baseDamage = {
    'A1-076': 90,
    'A1-077': 10,
    'A1-078': 100,
    'A1-079': 20,
    'A1-080': 60
  };
  for (const [id, card] of Object.entries(expected)) {
    if (id === 'A1-078' || id === 'A1-079') continue;
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, card.energy);
      const attack = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: card.energy.slice(0, -1) }, attack.cost), false,
        id + ' must reject an Energy-short attack on ' + side);
      assert.equal(battle.canPay(attacker, attack.cost), true,
        id + ' must accept exact Energy cost on ' + side);
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - baseDamage[id],
        id + ' production player/CPU attack must apply printed base damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' production battle log must retain the exact Japanese attack name');
      if (id === 'A1-080') {
        assert.equal(attacker.hp, 100,
          'Bubble Drain must heal Vaporeon by 30, capped at its maximum HP');
      }
    }
  }

  // Gyarados discards one random Energy from the opponent Active after its 100 damage.
  for (const side of ['player', 'opp']) {
    const { defender } = setBoards(
      'A1-078', side, expected['A1-078'].energy, ['Fire', 'Lightning', 'Psychic']
    );
    const originalRandom = Math.random;
    Math.random = () => 0.99;
    try {
      battle.attack(side, 0);
    } finally {
      Math.random = originalRandom;
    }
    assert.equal(defender.hp, 4900, 'Hyper Beam must deal 100 before checking its Energy-discard effect');
    assert.equal(defender.energies.length, 2, 'Hyper Beam must discard exactly one Active Energy');
    assert.deepEqual(defender.energies, ['Fire', 'Lightning'],
      'Hyper Beam random Energy removal must use the selected random index');
    assert.ok(logs.some(message => message.includes('エネルギーをランダムに1個')),
      'Hyper Beam must log its random Energy discard');
  }

  // Lapras needs three extra Water Energy beyond the one-Water attack cost for +70 damage.
  for (const side of ['player', 'opp']) {
    for (const scenario of [
      { count: 1, expectedDamage: 20, label: 'attack cost only' },
      { count: 3, expectedDamage: 20, label: 'two extra Water Energy' },
      { count: 4, expectedDamage: 90, label: 'three extra Water Energy' }
    ]) {
      const attached = Array.from({ length: scenario.count }, () => 'Water');
      const { defender } = setBoards('A1-079', side, attached);
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - scenario.expectedDamage,
        'Lapras Hydro Pump must resolve ' + scenario.label + ' for ' + side);
    }
  }

  // Starmie ex must yield two points when it is Knocked Out, not one.
  {
    const attackingInst = {
      cardId: 'neutralTarget', hp: 100, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const starmieEx = {
      cardId: 'A1-076', hp: 0, maxHp: 130, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const replacement = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const playerBoard = {
      active: attackingInst, bench: [], points: 0, name: 'Player',
      discard: [], lastKOByOpponentAttack: null
    };
    const cpuBoard = {
      active: starmieEx, bench: [replacement], points: 0, name: 'CPU',
      discard: [], lastKOByOpponentAttack: null
    };
    const resolveKnockoutBatch = new Function(
      'CARD_MAP', 'getCardDisplayName',
      'return ({' + method('resolveKnockoutBatch') + '}).resolveKnockoutBatch;'
    )(CARD_MAP, getCardDisplayName);
    const koHarness = {
      p: playerBoard, o: cpuBoard, turn: 4, over: false, isOnlineP2P: false,
      pendingCpuPromotionAfterPlayer: false, pendingSelfKO: false,
      log(message) { logs.push(String(message)); },
      render() {},
      showDmg() {},
      endMatch() { throw new Error('Unexpected match end during a two-point ex Knock Out'); },
      openPromotionSelector() {}
    };
    const result = resolveKnockoutBatch.call(koHarness, {
      attackingSide: 'player', attackingInst, defendingInst: starmieEx, afterAttack: true
    });
    assert.equal(result, true, 'the real production Knock Out resolver should complete');
    assert.equal(playerBoard.points, 2, 'Starmie ex must award exactly two points on Knock Out');
    assert.equal(cpuBoard.active.cardId, 'neutralTarget',
      'the opponent must promote its remaining Benched Pokémon');
    assert.ok(cpuBoard.discard.includes('A1-076'),
      'the Knocked Out Starmie ex must be moved to the discard pile');
  }

  // All five Water prints have Lightning Weakness +20 via the production damage calculator.
  for (const [id, card] of Object.entries(expected)) {
    const defender = {
      cardId: id, hp: card.hp, maxHp: card.hp,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const attacker = {
      cardId: 'lightningAttacker', hp: 100, maxHp: 100,
      energies: ['Lightning'], status: null, statusEffects: [], under: [], tool: null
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

  console.log('A1-076–A1-080 exact Japanese fields, Starmie ex two-point KO rule, Gyarados random Active Energy discard, Lapras extra-Energy threshold, Vaporeon self-heal, exact Energy costs, player/CPU attacks, zero Retreat, and Lightning Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
