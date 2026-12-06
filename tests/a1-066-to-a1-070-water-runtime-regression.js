'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const {
    applyJapaneseAbilityPatches,
    japaneseAbilityPatches
  } = await import('../functions/japanese-ability-details.mjs');
  const { patchWeaknessPreview } = await import('../functions/weakness-preview.mjs');
  const { patchAttackEffectInitializationOrder } = await import('../functions/attack-effect-initialization-order.mjs');
  const html = patchAttackEffectInitializationOrder(
    patchWeaknessPreview(fs.readFileSync('index.html', 'utf8'))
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
    'A1-066': {
      nameJa: 'シェルダー', dex: 90, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'ベロではたく', damage: '20', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Tongue Slap', cost: 'W', damage: 20, effect: null },
      energy: ['Water']
    },
    'A1-067': {
      nameJa: 'パルシェン', dex: 91, hp: 120, stage: '1進化', retreat: 3,
      icons: ['無', '無', '無'],
      attack: { name: 'なみのり', damage: '70', effect: '', cost: { '水': 2, '無': 1 } },
      gameplay: { name: 'Surf', cost: 'WWC', damage: 70, effect: null },
      energy: ['Water', 'Water', 'Colorless']
    },
    'A1-068': {
      nameJa: 'クラブ', dex: 98, hp: 70, stage: 'たね', retreat: 2,
      icons: ['無', '無'],
      attack: { name: 'はさむ', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
      gameplay: { name: 'Vise Grip', cost: 'WC', damage: 40, effect: null },
      energy: ['Water', 'Colorless']
    },
    'A1-069': {
      nameJa: 'キングラー', dex: 99, hp: 120, stage: '1進化', retreat: 3,
      icons: ['無', '無', '無'],
      attack: {
        name: 'ひっさつクラブ',
        damage: '80',
        effect: 'コインを2回投げ、すべてオモテなら、80ダメージ追加。',
        cost: { '水': 2, '無': 1 }
      },
      gameplay: {
        name: 'KO Crab', cost: 'WWC', damage: 80,
        effect: 'Flip 2 coins. If both of them are heads, this attack does 80 more damage.'
      },
      energy: ['Water', 'Water', 'Colorless']
    },
    'A1-070': {
      nameJa: 'タッツー', dex: 116, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'みずでっぽう', damage: '20', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Water Gun', cost: 'W', damage: 20, effect: null },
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
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack fields');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' previous embedded Retreat icon value is guarded before correction');
  }
  assert.deepEqual(rawDetails['A1-066'].abilities, []);
  assert.deepEqual(rawDetails['A1-067'].abilities, ['シェルアーマー']);
  assert.deepEqual(rawDetails['A1-068'].abilities, []);
  assert.deepEqual(rawDetails['A1-069'].abilities, []);
  assert.deepEqual(rawDetails['A1-070'].abilities, []);

  for (const [id, card] of Object.entries(expected)) {
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected printed Retreat icons');
  }
  assert.deepEqual(details['A1-067'].abilities, [{
    name: 'シェルアーマー',
    effect: 'このポケモンが受けるワザのダメージを-10する。'
  }], 'A1-067 must keep the complete verified Japanese Shell Armor text');
  assert.ok(japaneseAbilityPatches['A1-067'], 'A1-067 Japanese Ability patch must remain registered');

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const parseGenericAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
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
    'A1-066': { id: 'A1-066', name: 'Shellder', jpName: 'シェルダー', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-067': { id: 'A1-067', name: 'Cloyster', jpName: 'パルシェン', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 120, retreat: 3, weakness: 'Lightning', attacks: [] },
    'A1-068': { id: 'A1-068', name: 'Krabby', jpName: 'クラブ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 70, retreat: 2, weakness: 'Lightning', attacks: [] },
    'A1-069': { id: 'A1-069', name: 'Kingler', jpName: 'キングラー', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 120, retreat: 3, weakness: 'Lightning', attacks: [] },
    'A1-070': { id: 'A1-070', name: 'Horsea', jpName: 'タッツー', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, card.energy, id + ' exact production Energy cost');
    assert.equal(parsed[0].damage, Number(card.gameplay.damage), id + ' exact production base damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    if (id === 'A1-069') {
      assert.deepEqual(parsed[0].genericEffect, { coinCount: 2, coinAllHeadsBonus: 80 },
        'Kingler must parse its two-coin all-heads bonus');
    } else {
      assert.equal(parsed[0].genericEffect, null, id + ' must not receive an invented attack effect');
    }
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  const shellArmorEnglish = 'This Pokémon takes -10 damage from attacks.';
  const shellArmorEffect = parseGenericAbility.call(parserContext, shellArmorEnglish);
  assert.deepEqual(shellArmorEffect, {
    passive: true, passiveDamageReduction: 10, passiveDamageReductionTypes: []
  }, 'A1-067 Shell Armor must parse as an unconditional -10 attack damage passive');
  CARD_MAP['A1-067'].ability = {
    name: 'Shell Armor', jpName: 'シェルアーマー',
    text: shellArmorEnglish, genericEffect: shellArmorEffect, passive: true
  };

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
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
  const ui = {
    toast(message) {},
    openSelectModal() {},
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
    'A1-066': ['Water'],
    'A1-067': ['Water', 'Water', 'Colorless'],
    'A1-068': ['Water', 'Colorless'],
    'A1-069': ['Water', 'Water', 'Colorless'],
    'A1-070': ['Water']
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
    battle.over = false;
    battle.phase = 'play';
    battle.turn = 4;
    return { attacker, defender, own, other };
  }

  const baseDamage = { 'A1-066': 20, 'A1-067': 70, 'A1-068': 40, 'A1-069': 80, 'A1-070': 20 };
  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, costs[id]);
      const attack = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: costs[id].slice(0, -1) }, attack.cost), false,
        id + ' must reject one Energy short on ' + side);
      assert.equal(battle.canPay(attacker, attack.cost), true,
        id + ' must accept its exact printed Energy cost on ' + side);
      if (id === 'A1-069') continue;
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - baseDamage[id],
        id + ' player/CPU attack must apply its exact printed base damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' battle log must use its exact Japanese attack name');
    }
  }

  // Kingler's two-coin effect adds 80 only when both coins are heads, for player and CPU.
  for (const side of ['player', 'opp']) {
    for (const scenario of [
      { rolls: [0.1, 0.8], expectedDamage: 80, label: 'one head' },
      { rolls: [0.1, 0.2], expectedDamage: 160, label: 'two heads' }
    ]) {
      const { defender } = setBoards('A1-069', side, costs['A1-069']);
      const savedRandom = Math.random;
      const rolls = [...scenario.rolls];
      Math.random = () => {
        assert.ok(rolls.length > 0, 'Kingler must not roll more than two coins');
        return rolls.shift();
      };
      try {
        battle.attack(side, 0);
      } finally {
        Math.random = savedRandom;
      }
      assert.equal(defender.hp, 5000 - scenario.expectedDamage,
        'A1-069 ' + side + ' attack damage with ' + scenario.label);
      assert.equal(rolls.length, 0, 'A1-069 must flip exactly two coins');
    }
  }

  // Cloyster's Shell Armor reduces incoming attack damage by 10 in the Active Spot.
  {
    const { defender } = setBoards('A1-066', 'player', costs['A1-066']);
    Object.assign(defender, {
      cardId: 'A1-067', hp: 120, maxHp: 120,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    });
    battle.attack('player', 0);
    assert.equal(defender.hp, 110, 'A1-067 Active Shell Armor must reduce 20 damage to 10');
  }

  // Shell Armor also protects a Benched Cloyster from attack damage.
  {
    setBoards('A1-066', 'player', costs['A1-066']);
    const benchedCloyster = {
      cardId: 'A1-067', hp: 120, maxHp: 120, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.o.bench.push(benchedCloyster);
    assert.equal(battle.attackDamageAfterDefenses(benchedCloyster, 20, 'Water', false), 10,
      'A1-067 Shell Armor must also reduce damage on the Bench');
  }

  // Lightning Weakness is +20; Cloyster then reduces the final attack damage by 10.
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
      final: id === 'A1-067' ? 50 : 60,
      isWeak: true,
      isProtected: false
    }, id + ' Lightning Weakness and Shell Armor must resolve in the correct order');
  }

  console.log('A1-066–A1-070 exact Japanese print fields, National Pokédex numbers, Retreat icons, Shell Armor Active/Bench reduction, Kingler two-coin all-heads bonus, exact Energy payments, player/CPU attacks, and Lightning Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
