'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const { applyJapaneseAbilityPatches } = await import('../functions/japanese-ability-details.mjs');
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
    'A1-061': {
      nameJa: 'ニョロボン', dex: 62, hp: 150, stage: '2進化', retreat: 2,
      icons: ['無', '無'],
      attack: { name: 'メガトンパンチ', damage: '80', effect: '', cost: { '水': 1, '無': 2 } },
      gameplay: { name: 'Mega Punch', cost: 'WCC', damage: 80, effect: null },
      type: 'Water', attackEnergy: ['Water', 'Colorless', 'Colorless']
    },
    'A1-062': {
      nameJa: 'メノクラゲ', dex: 72, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'],
      attack: { name: 'ひっぱたく', damage: '20', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Gentle Slap', cost: 'W', damage: 20, effect: null },
      type: 'Water', attackEnergy: ['Water']
    },
    'A1-063': {
      nameJa: 'ドククラゲ', dex: 73, hp: 110, stage: '1進化', retreat: 2,
      icons: ['無', '無'],
      attack: { name: 'どくのしょくしゅ', damage: '50', effect: '相手のバトルポケモンをどくにする。', cost: { '水': 1, '無': 1 } },
      gameplay: { name: 'Poison Tentacles', cost: 'WC', damage: 50, effect: "Your opponent's Active Pokémon is now Poisoned." },
      type: 'Water', attackEnergy: ['Water', 'Colorless']
    },
    'A1-064': {
      nameJa: 'パウワウ', dex: 86, hp: 80, stage: 'たね', retreat: 2,
      icons: ['無', '無'],
      attack: { name: 'ずつき', damage: '30', effect: '', cost: { '無': 2 } },
      gameplay: { name: 'Headbutt', cost: 'CC', damage: 30, effect: null },
      type: 'Water', attackEnergy: ['Colorless', 'Colorless']
    },
    'A1-065': {
      nameJa: 'ジュゴン', dex: 87, hp: 120, stage: '1進化', retreat: 3,
      icons: ['無', '無', '無'],
      attack: { name: 'なみのり', damage: '90', effect: '', cost: { '水': 3 } },
      gameplay: { name: 'Surf', cost: 'WWW', damage: 90, effect: null },
      type: 'Water', attackEnergy: ['Water', 'Water', 'Water']
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' exact Japanese name');
    assert.equal(raw.hp, card.hp, id + ' exact printed HP');
    assert.equal(raw.typeJa, '水', id + ' exact printed Water type');
    assert.equal(raw.stageJa, card.stage, id + ' exact printed evolution stage');
    assert.equal(raw.weaknessText, '雷', id + ' exact printed Lightning Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' exact printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' embedded National Pokédex number is missing');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier must be +20');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack data');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' embedded Retreat icon record must match the exact known one-icon source value');
    if (card.retreat > 1) {
      assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
        id + ' Retreat icon correction must be guarded against the exact source value');
    } else {
      assert.equal(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, undefined,
        id + ' already has the correct single Retreat icon and must not need a replacement patch');
    }
  }
  assert.deepEqual(rawDetails['A1-061'].abilities, ['はんげき']);
  assert.deepEqual(rawDetails['A1-062'].abilities, []);
  assert.deepEqual(rawDetails['A1-063'].abilities, []);
  assert.deepEqual(rawDetails['A1-064'].abilities, []);
  assert.deepEqual(rawDetails['A1-065'].abilities, []);

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat Energy icons');
  }
  assert.deepEqual(details['A1-061'].abilities, [{
    name: 'はんげき',
    effect: 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'
  }], 'A1-061 must retain the complete verified Japanese Counterattack Ability text');

  const CARD_MAP = {
    'A1-061': { id: 'A1-061', name: 'Poliwrath', jpName: 'ニョロボン', category: 'Pokemon', type: 'Water', stage: 'Stage2', hp: 150, retreat: 2, weakness: 'Lightning', attacks: [] },
    'A1-062': { id: 'A1-062', name: 'Tentacool', jpName: 'メノクラゲ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-063': { id: 'A1-063', name: 'Tentacruel', jpName: 'ドククラゲ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 110, retreat: 2, weakness: 'Lightning', evolvesFrom: 'Tentacool', attacks: [] },
    'A1-064': { id: 'A1-064', name: 'Seel', jpName: 'パウワウ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 80, retreat: 2, weakness: 'Lightning', attacks: [] },
    'A1-065': { id: 'A1-065', name: 'Dewgong', jpName: 'ジュゴン', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 120, retreat: 3, weakness: 'Lightning', evolvesFrom: 'Seel', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    attackTest: { id: 'attackTest', name: 'Attack Test', jpName: '攻撃テスト', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test Strike', cost: ['Colorless'], damage: 40, text: '', genericEffect: null }] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const parseGenericAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { C: 'Colorless', W: 'Water' },
    energyEffectType(code) {
      return ({ C: 'Colorless', W: 'Water' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); },
    parseGenericAbility(text) { return parseGenericAbility.call(this, text); }
  };

  const upstreamAbilities = {
    'A1-061': {
      name: 'Counterattack',
      effect: "If this Pokémon is in the Active Spot and is damaged by an attack from your opponent's Pokémon, do 20 damage to the Attacking Pokémon."
    }
  };
  const counterEffect = parseGenericAbility.call(parserContext, upstreamAbilities['A1-061'].effect);
  assert.deepEqual(counterEffect, {
    passive: true, counterDamageOnAttack: 20, requiresActive: true
  }, 'A1-061 production Ability parser must retain Active-only 20-damage Counterattack');
  CARD_MAP['A1-061'].ability = {
    name: 'Counterattack', jpName: 'はんげき',
    text: upstreamAbilities['A1-061'].effect,
    passive: true, genericEffect: counterEffect
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, parseCost.call(parserContext, card.gameplay.cost),
      id + ' production Energy parser must preserve the exact attack cost');
    assert.equal(parsed[0].damage, card.gameplay.damage, id + ' production base damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    if (id === 'A1-063') {
      assert.deepEqual(parsed[0].genericEffect, { opponentStatuses: ['Poisoned'] },
        'Tentacruel Poison Tentacles must parse the Active Poison effect');
    } else {
      assert.equal(parsed[0].genericEffect, null, id + ' plain attacks must not receive an invented extra effect');
    }
    CARD_MAP[id].attacks = parsed.map((attack, index) => ({
      ...attack, jpName: card.attack.name
    }));
  }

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

  const logs = [], toasts = [], damageEvents = [];
  const ui = { toast(message) { toasts.push(String(message)); }, openSelectModal() {}, renderMiniCard(id) { return '<card>' + id + '</card>'; } };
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
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  const costs = {
    'A1-061': ['Water', 'Colorless', 'Colorless'],
    'A1-062': ['Water'],
    'A1-063': ['Water', 'Colorless'],
    'A1-064': ['Colorless', 'Colorless'],
    'A1-065': ['Water', 'Water', 'Water']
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

  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, costs[id]);
      const attack = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: costs[id].slice(0, -1) }, attack.cost), false,
        id + ' must reject a one-Energy-short payment');
      assert.equal(battle.canPay(attacker, attack.cost), true,
        id + ' must accept its exact printed Energy cost');
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - card.gameplay.damage,
        id + ' production battle.attack must apply its exact printed damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' production battle log must preserve the exact Japanese attack name');
      if (id !== 'A1-063') {
        assert.deepEqual(defender.statusEffects, [],
          id + ' must not apply an unprinted Special Condition');
      }
    }
  }

  // Counterattack triggers only when Poliwrath is the Active Pokémon and its Active receives attack damage.
  for (const side of ['player', 'opp']) {
    const attacker = {
      cardId: 'attackTest', hp: 100, maxHp: 100, energies: ['Colorless'],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'A1-061', hp: 150, maxHp: 150, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const own = { active: side === 'player' ? attacker : defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'] };
    const other = { active: side === 'player' ? defender : attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'] };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.turn = 4;
    battle.phase = 'play';
    battle.actionLocked = false;
    battle.over = false;
    battle.attack(side, 0);
    assert.equal(defender.hp, 110, 'A1-061 Active Poliwrath must receive the 40-damage attack');
    assert.equal(attacker.hp, 80, 'A1-061 Counterattack must return exactly 20 damage to the attacker on ' + side);
    assert.ok(logs.some(message => message.includes('ニョロボンの特性') && message.includes('20ダメージ')),
      'Counterattack must be recorded in the production battle log');
  }

  // A benched Poliwrath never activates Counterattack when a different Pokémon is Active.
  {
    const attacker = { cardId: 'attackTest', hp: 100, maxHp: 100, energies: ['Colorless'], status: null, statusEffects: [], under: [], tool: null };
    const active = { cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const poliwrath = { cardId: 'A1-061', hp: 150, maxHp: 150, energies: [], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Colorless'] };
    battle.o = { active, bench: [poliwrath], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Colorless'] };
    battle.currentSide = 'player';
    battle.attack('player', 0);
    assert.equal(active.hp, 4960, 'the opponent Active Pokémon must receive 40 damage');
    assert.equal(attacker.hp, 100, 'a benched Poliwrath must not Counterattack');
  }

  // Tentacruel applies Poison to only the opponent's Active Pokémon through the production status resolver.
  {
    const attacker = {
      cardId: 'A1-063', hp: 110, maxHp: 110, energies: ['Water', 'Colorless'],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless'] };
    battle.currentSide = 'player';
    battle.attack('player', 0);
    assert.equal(defender.hp, 4950, 'Poison Tentacles must apply its 50 direct attack damage');
    assert.deepEqual(defender.statusEffects, ['Poisoned'],
      'Poison Tentacles must poison the opponent Active through applySpecialCondition');
    assert.equal(defender.status, null,
      'Poison must be represented in the persistent Special Condition list');
  }

  // Active Weakness is +20 for all five prints in the production damage calculator.
  for (const [id, card] of Object.entries(expected)) {
    const defender = {
      cardId: id, hp: card.hp, maxHp: card.hp,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const attacker = {
      cardId: 'lightningAttacker', hp: 100, maxHp: 100, energies: ['Lightning'],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Water'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Water'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP.lightningAttacker.attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' printed Lightning Weakness must add exactly +20'
    );
  }

  console.log('A1-061–A1-065 exact print fields, Counterattack Active/Bench/CPU rules, Poison Tentacles status runtime, exact Energy payment, player/CPU attack resolution and Lightning Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
