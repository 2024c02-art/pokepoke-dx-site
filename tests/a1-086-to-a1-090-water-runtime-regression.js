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
    'A1-086': {
      nameJa: 'スワンナ', dex: 581, hp: 90, stage: '1進化', retreat: 1,
      attack: { name: 'つばさでうつ', damage: '70', effect: '', cost: { '無': 3 } },
      gameplay: { name: 'Wing Attack', cost: 'CCC', damage: 70, effect: null },
      energy: ['Colorless', 'Colorless', 'Colorless']
    },
    'A1-087': {
      nameJa: 'ケロマツ', dex: 656, hp: 60, stage: 'たね', retreat: 1,
      attack: { name: 'はねまわる', damage: '10', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Flop', cost: 'C', damage: 10, effect: null },
      energy: ['Colorless']
    },
    'A1-088': {
      nameJa: 'ゲコガシラ', dex: 657, hp: 80, stage: '1進化', retreat: 1,
      attack: { name: 'みずきり', damage: '30', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Water Drip', cost: 'C', damage: 30, effect: null },
      energy: ['Colorless']
    },
    'A1-089': {
      nameJa: 'ゲッコウガ', dex: 658, hp: 120, stage: '2進化', retreat: 1,
      originalAttack: { name: 'かすみぎり', damage: '70', effect: '', cost: { '水': 1, '無': 1 } },
      attack: { name: 'かすみぎり', damage: '60', effect: '', cost: { '水': 1, '無': 1 } },
      gameplay: { name: 'Mist Slash', cost: 'WC', damage: 60, effect: null },
      energy: ['Water', 'Colorless']
    },
    'A1-090': {
      nameJa: 'ナマコブシ', dex: 771, hp: 70, stage: 'たね', retreat: 1,
      attack: { name: 'みずかけ', damage: '30', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Rain Splash', cost: 'W', damage: 30, effect: null },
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
    assert.equal(raw.nationalDexNumber, null, id + ' prior embedded National Pokédex number');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'], id + ' printed single Retreat icon');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' verified National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
    if (id === 'A1-089') {
      assert.deepEqual(raw.attacks, [card.originalAttack],
        'Greninja source 70-damage attack must be guarded before correction');
      assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceAttackListFrom,
        [card.originalAttack], 'Greninja must guard the exact previous attack record');
    } else {
      assert.deepEqual(raw.attacks, [card.attack], id + ' exact printed Japanese attack record');
    }
    if (id === 'A1-089') assert.deepEqual(raw.abilities, ['みずしゅりけん']);
    else assert.deepEqual(raw.abilities, [], id + ' must not receive an unprinted Ability');
  }

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, ['無'], id + ' printed Retreat icons');
    assert.deepEqual(details[id].attacks, [card.attack], id + ' final exact Japanese attack data');
  }
  assert.deepEqual(details['A1-089'].abilities, [{
    name: 'みずしゅりけん',
    effect: '自分の番に1回使える。相手のポケモン1匹に20ダメージ。'
  }], 'Greninja Japanese Water Shuriken text must be present exactly');
  assert.deepEqual(japaneseAbilityPatches['A1-089'], [{
    name: 'みずしゅりけん',
    effect: '自分の番に1回使える。相手のポケモン1匹に20ダメージ。'
  }], 'Greninja Ability JSON patch must remain registered');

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
    'A1-086': { id: 'A1-086', name: 'Swanna', jpName: 'スワンナ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, maxHp: 90, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-087': { id: 'A1-087', name: 'Froakie', jpName: 'ケロマツ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, maxHp: 60, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-088': { id: 'A1-088', name: 'Frogadier', jpName: 'ゲコガシラ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 80, maxHp: 80, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-089': { id: 'A1-089', name: 'Greninja', jpName: 'ゲッコウガ', category: 'Pokemon', type: 'Water', stage: 'Stage2', hp: 120, maxHp: 120, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    'A1-090': { id: 'A1-090', name: 'Pyukumuku', jpName: 'ナマコブシ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 70, maxHp: 70, retreat: 1, weakness: 'Lightning', isEx: false, pointValue: 1, attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, card.energy, id + ' exact production Energy cost');
    assert.equal(parsed[0].damage, Number(card.gameplay.damage), id + ' exact printed base damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    assert.equal(parsed[0].genericEffect, null, id + ' must not receive an unprinted attack effect');
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  const shellArmorEnglish = 'Once during your turn, you may do 20 damage to 1 of your opponent\'s Pokémon.';
  const greninjaAbilityEffect = parseGenericAbility.call(parserContext, shellArmorEnglish);
  assert.deepEqual(greninjaAbilityEffect, { action: 'damageOpponentOne', amount: 20 },
    'Greninja Water Shuriken must parse into a one-target 20-damage Ability');
  CARD_MAP['A1-089'].ability = {
    name: 'Water Shuriken',
    jpName: 'みずしゅりけん',
    text: shellArmorEnglish,
    genericEffect: greninjaAbilityEffect,
    passive: false
  };

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const getAttackAvailability = new Function('CARD_MAP',
    'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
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
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const modalTitles = [];
  const logs = [];
  const ui = {
    toast() {},
    openSelectModal(title, body) {
      modalTitles.push({ title: String(title), body: String(body) });
    },
    renderMiniCard(id) { return '<card>' + id + '</card>'; }
  };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const sound = { attack() {}, superEffective() {}, draw() {}, energy() {} };
  const battleVfx = { triggerAttackVfx() {}, triggerBurst() {} };

  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method must exist');
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
  )(
    CARD_MAP, ui, document, getCardDisplayName, getCardDisplayAttackName,
    battleVfx, sound,
    { Water: { code: '水' }, Lightning: { code: '雷' }, Colorless: { code: '無' } },
    {}, value => String(value ?? ''), () => {}
  );

  const resolveGenericAbility = new Function(
    'CARD_MAP', 'ui', 'getCardDisplayName', 'TYPE_META', 'sound', 'battleVfx',
    'return ({' + method('resolveGenericAbility') + '}).resolveGenericAbility;'
  )(
    CARD_MAP, ui, getCardDisplayName,
    { Water: { code: '水' }, Colorless: { code: '無' } },
    sound, battleVfx
  );
  const useAbility = new Function(
    'CARD_MAP', 'ui', 'getCardDisplayName', 'sound', 'battleVfx',
    'return ({' + method('useAbility') + '}).useAbility;'
  )(CARD_MAP, ui, getCardDisplayName, sound, battleVfx);

  const battle = {
    p: null, o: null, turn: 4, sessionId: 1, over: false, actionLocked: false,
    phase: 'play', currentSide: 'player', pendingSelfKO: false, isOnlineP2P: false,
    isFirstTurnFor() { return false; },
    getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
    resolveGenericAbility(...args) { return resolveGenericAbility.call(this, ...args); },
    useAbility(...args) { return useAbility.call(this, ...args); },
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
    syncToPeer() {},
    checkKO() { return false; },
    attack
  };

  const costs = {
    'A1-086': ['Colorless', 'Colorless', 'Colorless'],
    'A1-087': ['Colorless'],
    'A1-088': ['Colorless'],
    'A1-089': ['Water', 'Colorless'],
    'A1-090': ['Water']
  };
  const baseDamage = { 'A1-086': 70, 'A1-087': 10, 'A1-088': 30, 'A1-089': 60, 'A1-090': 30 };

  function setBoards(id, side, energies) {
    const attacker = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp,
      energies: [...energies], status: null, statusEffects: [], under: [], tool: null,
      abilityUsed: false
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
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

  // All five printed attacks must use the exact cost and damage for both player and CPU.
  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, costs[id]);
      const parsed = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: costs[id].slice(0, -1) }, parsed.cost), false,
        id + ' must reject one Energy short on ' + side);
      assert.equal(battle.canPay(attacker, parsed.cost), true,
        id + ' must accept the exact printed Energy on ' + side);
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - baseDamage[id],
        id + ' player/CPU battle.attack must apply the exact printed damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' battle log must use the exact Japanese attack name');
    }
  }

  // Lightning Weakness adds exactly 20 to Water Pokémon through the production calculator.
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
    assert.deepEqual(preview, { final: 60, isWeak: true, isProtected: false },
      id + ' Lightning Weakness must add exactly +20 to the 40-damage probe');
  }

  // Greninja Water Shuriken: a player can select a specific opposing Bench Pokémon.
  {
    const greninja = {
      cardId: 'A1-089', hp: 120, maxHp: 120, energies: [],
      abilityUsed: false, status: null, statusEffects: [], under: [], tool: null
    };
    const opposingActive = {
      cardId: 'neutralTarget', hp: 100, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const opposingBench = {
      cardId: 'neutralTarget', hp: 30, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: greninja, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water']
    };
    battle.o = {
      active: opposingActive, bench: [opposingBench], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water']
    };
    battle.currentSide = 'player';
    battle.over = false;
    battle.actionLocked = false;
    battle.turn = 4;
    const beforeModals = modalTitles.length;
    battle.useAbility('player', 'active', 0);
    assert.equal(greninja.abilityUsed, false,
      'Greninja must not spend Water Shuriken before target choice is confirmed');
    assert.equal(opposingActive.hp, 100, 'Water Shuriken must not auto-hit the Active before player choice');
    assert.equal(opposingBench.hp, 30, 'Water Shuriken must not auto-hit the Bench before player choice');
    assert.equal(modalTitles.length, beforeModals + 1, 'Water Shuriken must open a target picker');
    assert.ok(modalTitles.at(-1).title.includes('ダメージを与える相手のポケモンを選択'),
      'Water Shuriken target picker must ask the player to select an opposing Pokémon');
    assert.ok(modalTitles.at(-1).body.includes("resolveGenericAbility('player','active',0,'bench',0)"),
      'Water Shuriken picker must expose the exact Bench target resolver');
    battle.resolveGenericAbility('player', 'active', 0, 'bench', 0);
    assert.equal(opposingActive.hp, 100, 'Water Shuriken must leave the unselected Active unchanged');
    assert.equal(opposingBench.hp, 10, 'Water Shuriken must deal exactly 20 to the selected Bench Pokémon');
    assert.equal(greninja.abilityUsed, true, 'Water Shuriken must be consumed exactly once');
    battle.useAbility('player', 'active', 0);
    assert.equal(opposingBench.hp, 10, 'Greninja cannot use Water Shuriken a second time in the same turn');
  }

  // CPU Water Shuriken automatically chooses the valid lower-HP opposing target.
  {
    const opposingActive = {
      cardId: 'neutralTarget', hp: 100, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const opposingBench = {
      cardId: 'neutralTarget', hp: 30, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const greninja = {
      cardId: 'A1-089', hp: 120, maxHp: 120, energies: [],
      abilityUsed: false, status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: opposingActive, bench: [opposingBench], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water']
    };
    battle.o = {
      active: greninja, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water']
    };
    battle.currentSide = 'opp';
    battle.over = false;
    battle.actionLocked = false;
    battle.turn = 4;
    battle.useAbility('opp', 'active', 0);
    assert.equal(opposingActive.hp, 100, 'CPU Water Shuriken must not hit the higher-HP Active when the Bench is a better target');
    assert.equal(opposingBench.hp, 10, 'CPU Water Shuriken must target the lower-HP opposing Bench');
    assert.equal(greninja.abilityUsed, true, 'CPU Water Shuriken must also be consumed once');
    battle.useAbility('opp', 'active', 0);
    assert.equal(opposingBench.hp, 10, 'CPU Greninja cannot repeat Water Shuriken in the same turn');
  }

  console.log('A1-086–A1-090 exact Japanese print fields, corrected Greninja 60-damage Mist Slash, exact Energy gates, player/CPU attacks, Lightning Weakness, and player/CPU one-use Water Shuriken target resolution regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
