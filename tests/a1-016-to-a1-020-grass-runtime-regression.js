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
  assert.match(html, /generic attack effect initialization order patch v2/);

  function method(name) {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing production method: ' + name);
    const end = html.indexOf('\n      },', start);
    assert.ok(end > start, 'could not isolate production method: ' + name);
    return html.slice(start + 7, end + 8);
  }

  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart = html.indexOf('{', detailStart);
  let depth = 0;
  let quote = '';
  let escaped = false;
  let objectEnd = -1;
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
    else if (ch === '}' && --depth === 0) {
      objectEnd = i;
      break;
    }
  }
  assert.ok(objectEnd > objectStart, 'embedded Japanese card detail cache must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-016': {
      nameJa: 'コンパン', dex: 48, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'たいあたり', damage: '20', effect: '', cost: { '草': 1 },
      englishAttack: 'Tackle', energy: ['Grass']
    },
    'A1-017': {
      nameJa: 'モルフォン', dex: 49, hp: 80, stage: '1進化', retreat: 1,
      icons: ['無'], attackName: 'どくのこな', damage: '30',
      effect: '相手のバトルポケモンをどくにする。', cost: { '草': 1 },
      englishAttack: 'Poison Powder', energy: ['Grass']
    },
    'A1-018': {
      nameJa: 'マダツボミ', dex: 69, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'つるのムチ', damage: '20', effect: '', cost: { '草': 1 },
      englishAttack: 'Vine Whip', energy: ['Grass']
    },
    'A1-019': {
      nameJa: 'ウツドン', dex: 70, hp: 90, stage: '1進化', retreat: 2,
      icons: ['無', '無'], attackName: 'はっぱカッター', damage: '40', effect: '',
      cost: { '草': 1, '無': 1 }, englishAttack: 'Razor Leaf', energy: ['Grass', 'Colorless']
    },
    'A1-020': {
      nameJa: 'ウツボット', dex: 71, hp: 140, stage: '2進化', retreat: 2,
      icons: ['無', '無'], attackName: 'つるのムチ', damage: '60', effect: '',
      cost: { '草': 1, '無': 1 }, englishAttack: 'Vine Whip', energy: ['Grass', 'Colorless']
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity must be verified');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '草', id + ' printed Grass type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '炎', id + ' printed Fire Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' legacy embedded National Pokédex number is missing');
    assert.deepEqual(raw.attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' exact Japanese attack record');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Fire Weakness modifier must be +20');
  }

  for (const id of ['A1-019', 'A1-020']) {
    assert.deepEqual(rawDetails[id].retreatEnergyIcons, ['無'],
      id + ' legacy Retreat display has one icon and must match two printed icons');
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat icon correction must be guarded against its exact previous value');
  }

  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details, { strict: false });
  for (const [id, card] of Object.entries(expected)) {
    const corrected = details[id];
    assert.equal(corrected.nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(corrected.weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(corrected.retreatEnergyIcons, card.icons, id + ' corrected Retreat icons');
    assert.deepEqual(corrected.attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' fully corrected Japanese attack');
  }

  const abilityDetail = details['A1-020'].abilities;
  assert.deepEqual(abilityDetail, [{
    name: 'かおりのわな',
    effect: 'このポケモンがバトル場にいるなら、自分の番に1回使える。相手のベンチのたねポケモンを1匹選び、バトルポケモンと入れ替える。'
  }], 'A1-020 Japanese Fragrance Trap ability text must be present on the exact print');
  assert.deepEqual(japaneseAbilityPatches['A1-020'], abilityDetail,
    'the exact Japanese ability text must match the verified ability patch');

  for (const id of ['A1-019', 'A1-020']) {
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed prior Retreat icon value');
  }

  const CARD_MAP = {
    'A1-016': { id: 'A1-016', name: 'Venonat', jpName: 'コンパン', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-017': { id: 'A1-017', name: 'Venomoth', jpName: 'モルフォン', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 80, retreat: 1, weakness: 'Fire', evolvesFrom: 'Venonat', attacks: [] },
    'A1-018': { id: 'A1-018', name: 'Bellsprout', jpName: 'マダツボミ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-019': { id: 'A1-019', name: 'Weepinbell', jpName: 'ウツドン', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 90, retreat: 2, weakness: 'Fire', evolvesFrom: 'Bellsprout', attacks: [] },
    'A1-020': {
      id: 'A1-020', name: 'Victreebel', jpName: 'ウツボット', category: 'Pokemon',
      type: 'Grass', stage: 'Stage2', hp: 140, retreat: 2, weakness: 'Fire',
      evolvesFrom: 'Weepinbell', attacks: [],
      ability: { name: 'Fragrance Trap', jpName: 'かおりのわな', genericEffect: null }
    },
    neutralTarget: {
      id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 1000, retreat: 1, weakness: 'None',
      attacks: [{ name: 'Test Attack', cost: ['Colorless'], damage: 10, text: '', genericEffect: null }]
    },
    fireAttacker: {
      id: 'fireAttacker', name: 'Fire Test', jpName: '炎の攻撃テスト',
      category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 100, weakness: 'None',
      attacks: [{ name: 'Fire Test', cost: ['Fire'], damage: 40, text: '', genericEffect: null }]
    },
    opponentBasicA: { id: 'opponentBasicA', name: 'Basic A', jpName: '相手のたねA', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'None', attacks: [] },
    opponentBasicB: { id: 'opponentBasicB', name: 'Basic B', jpName: '相手のたねB', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 70, retreat: 1, weakness: 'None', attacks: [] },
    opponentStage1: { id: 'opponentStage1', name: 'Stage 1', jpName: '相手の1進化', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 80, retreat: 1, weakness: 'None', attacks: [] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const parseGenericAbility = new Function('return ({' + method('parseGenericAbility') + '}).parseGenericAbility;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { G: 'Grass', C: 'Colorless' },
    energyEffectType(code) { return ({ G: 'Grass', C: 'Colorless' })[String(code || '').toUpperCase()] || null; },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  const upstream = {
    'A1-016': { attacks: { 1: { cost: 'G', name: 'Tackle', damage: 20, effect: null } } },
    'A1-017': { attacks: { 1: { cost: 'G', name: 'Poison Powder', damage: 30, effect: "Your opponent's Active Pokémon is now Poisoned." } } },
    'A1-018': { attacks: { 1: { cost: 'G', name: 'Vine Whip', damage: 20, effect: null } } },
    'A1-019': { attacks: { 1: { cost: 'GC', name: 'Razor Leaf', damage: 40, effect: null } } },
    'A1-020': { attacks: { 1: { cost: 'GC', name: 'Vine Whip', damage: 60, effect: null } } }
  };
  const attackCosts = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.energy]));
  const attackDamages = { 'A1-016': 20, 'A1-017': 30, 'A1-018': 20, 'A1-019': 40, 'A1-020': 60 };
  const japaneseAttackNames = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.attackName]));

  for (const [id, source] of Object.entries(upstream)) {
    const attacks = attacksFrom.call(parserContext, source);
    assert.equal(attacks.length, 1, id + ' must expose one production attack');
    assert.deepEqual(attacks[0].cost, attackCosts[id], id + ' production parser must preserve exact Energy cost');
    assert.equal(attacks[0].damage, attackDamages[id], id + ' production parser must preserve exact printed damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' production parser must support the printed attack effect');
    if (id === 'A1-017') {
      assert.deepEqual(attacks[0].genericEffect, { opponentStatuses: ['Poisoned'] },
        'A1-017 Poison Powder must parse into the production opponent Poison effect');
    } else {
      assert.equal(attacks[0].genericEffect, null, id + ' must not invent an extra attack effect');
    }
    CARD_MAP[id].attacks = attacks.map(attack => ({ ...attack, jpName: japaneseAttackNames[id] }));
  }

  const abilityTextEN = "If this Pokémon is in the Active Spot, once during your turn, you may switch in 1 of your opponent's Benched Basic Pokémon to the Active Spot.";
  const parsedAbility = parseGenericAbility.call(parserContext, abilityTextEN);
  assert.deepEqual(parsedAbility, {
    action: 'gustOpponent',
    requiresActive: true,
    requireBasic: true
  }, 'A1-020 Fragrance Trap must parse into the production active-only gust of a Basic Bench Pokémon');
  CARD_MAP['A1-020'].ability.genericEffect = parsedAbility;
  CARD_MAP['A1-020'].ability.passive = false;

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP', 'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP', 'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const toasts = [];
  const modals = [];
  const ui = {
    toast(message) { toasts.push(String(message)); },
    renderMiniCard(id) { return '<card>' + id + '</card>'; },
    openSelectModal(title, body) { modals.push({ title: String(title), body: String(body) }); },
    closeSelectModal() {}
  };
  const document = { getElementById() { return null; } };
  const logs = [];
  const damageEvents = [];
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const escapeHtml = value => String(value ?? '');
  const TYPE_META = {};
  const sound = { attack() {}, energy() {}, superEffective() {}, draw() {} };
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
    battleVfx, sound, TYPE_META, {}, escapeHtml, () => {}
  );

  const resolveGenericAbility = new Function(
    'CARD_MAP', 'ui', 'getCardDisplayName', 'escapeHtml', 'TYPE_META', 'sound', 'battleVfx',
    'return ({' + method('resolveGenericAbility') + '}).resolveGenericAbility;'
  )(CARD_MAP, ui, getCardDisplayName, escapeHtml, TYPE_META, sound, battleVfx);
  const useAbility = new Function('CARD_MAP', 'ui',
    'return ({' + method('useAbility') + '}).useAbility;'
  )(CARD_MAP, ui);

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
    resolveGenericAbility(...args) { return resolveGenericAbility.call(this, ...args); },
    useAbility(...args) { return useAbility.call(this, ...args); },
    clearSpecialConditions(inst) { if (inst) { inst.status = null; inst.statusEffects = []; inst.statusUntilTurn = 0; } },
    shuffle(cards) { return cards.slice(); },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    syncToPeer() {},
    attack
  };

  for (const [id, card] of Object.entries(expected)) {
    const attacker = {
      cardId: id, hp: card.hp, maxHp: card.hp, energies: [...card.energy],
      status: null, statusEffects: [], statusUntilTurn: 0, under: [], tool: null,
      abilityUsed: false
    };
    const defender = {
      cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: [],
      status: null, statusEffects: [], statusUntilTurn: 0, under: [], tool: null
    };
    battle.p = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Colorless', 'Fire'],
      lastKOByOpponentAttack: null, supporterUsed: false, retreated: false
    };
    battle.o = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Fire'],
      lastKOByOpponentAttack: null, supporterUsed: false, retreated: false
    };
    battle.currentSide = 'player';
    const attackData = CARD_MAP[id].attacks[0];
    const insufficient = { ...attacker, energies: attacker.energies.slice(0, -1) };
    assert.equal(battle.canPay(insufficient, attackData.cost), false,
      id + ' must reject one Energy short of the printed attack cost');
    assert.equal(battle.canPay(attacker, attackData.cost), true,
      id + ' must accept the exact printed attack cost');
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, attackData, defender, 'player'),
      { final: attackDamages[id], isWeak: false, isProtected: false },
      id + ' must preview the exact printed attack damage against a neutral Active');
    battle.attack('player', 0);
    assert.equal(defender.hp, 1000 - attackDamages[id],
      id + ' production battle.attack must apply the printed damage');
    assert.deepEqual(attacker.energies, attackCosts[id],
      id + ' must not discard attached Energy without a printed cost');
    assert.ok(logs.some(message => message.includes(card.attackName)),
      id + ' production battle log must retain the Japanese attack name');

    if (id === 'A1-017') {
      assert.ok(defender.statusEffects.includes('Poisoned'),
        'Venomoth Poison Powder must inflict Poison through the production battle resolver');
      assert.ok(logs.some(message => message.includes('どく状態になった')),
        'the production battle log must identify the Poison condition');
    }
  }

  // Each exact A1 Grass print receives +20 from a Fire attack in the production damage calculator.
  const fireAttacker = {
    cardId: 'fireAttacker', hp: 100, maxHp: 100, energies: ['Fire'],
    status: null, statusEffects: [], under: [], tool: null
  };
  for (const [id, card] of Object.entries(expected)) {
    const defender = {
      cardId: id, hp: card.hp, maxHp: card.hp, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass'], lastKOByOpponentAttack: null };
    battle.o = { active: fireAttacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null };
    assert.deepEqual(
      calcDamagePreview.call(battle, fireAttacker, CARD_MAP.fireAttacker.attacks[0], defender, 'opp'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Fire Weakness +20 must be applied by the production damage calculator'
    );
  }

  // A1-020 Fragrance Trap is Active-only and can only target a Benched Basic Pokémon.
  const victimActive = {
    cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: ['Colorless'],
    status: 'Asleep', statusEffects: [], statusUntilTurn: 0, under: [], tool: null
  };
  const victimBasicA = {
    cardId: 'opponentBasicA', hp: 60, maxHp: 60, energies: [], status: null,
    statusEffects: [], statusUntilTurn: 0, under: [], tool: null
  };
  const victimBasicB = {
    cardId: 'opponentBasicB', hp: 70, maxHp: 70, energies: [], status: null,
    statusEffects: [], statusUntilTurn: 0, under: [], tool: null
  };
  const victimStage1 = {
    cardId: 'opponentStage1', hp: 80, maxHp: 80, energies: [], status: null,
    statusEffects: [], statusUntilTurn: 0, under: [], tool: null
  };
  const victreebel = {
    cardId: 'A1-020', hp: 140, maxHp: 140, energies: ['Grass', 'Colorless'],
    status: null, statusEffects: [], under: [], tool: null, abilityUsed: false
  };
  battle.p = { active: null, bench: [victreebel], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass'], retreated: false };
  battle.o = { active: victimActive, bench: [victimBasicA, victimBasicB, victimStage1], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire'], retreated: false };
  battle.currentSide = 'player';
  const beforeToasts = toasts.length;
  battle.useAbility('player', 'bench', 0);
  assert.ok(toasts.slice(beforeToasts).some(message => message.includes('バトル場にいるときだけ')),
    'A1-020 Fragrance Trap must not be usable while Victreebel is on the Bench');
  assert.equal(victreebel.abilityUsed, false,
    'attempting the Active-only Ability from the Bench must not spend its once-per-turn use');

  battle.p.active = victreebel;
  battle.p.bench = [];
  battle.useAbility('player', 'active', 0);
  assert.equal(modals.length, 1, 'Fragrance Trap must prompt when more than one opponent Basic Bench target exists');
  assert.match(modals[0].title, /バトル場に呼び出す相手のベンチ/);
  assert.match(modals[0].body, /opponentBasicA/);
  assert.match(modals[0].body, /opponentBasicB/);
  assert.doesNotMatch(modals[0].body, /opponentStage1/,
    'Fragrance Trap must not offer a Stage 1 opponent Bench Pokémon');
  assert.equal(victreebel.abilityUsed, false,
    'opening the target picker must not spend the Ability before a target is confirmed');

  assert.equal(battle.resolveGenericAbility('player', 'active', 0, 'bench', 1), true,
    'the real generic ability resolver must accept the selected Basic opponent Bench Pokémon');
  assert.equal(battle.o.active.cardId, 'opponentBasicB',
    'Fragrance Trap must switch the selected opponent Basic into the Active Spot');
  assert.equal(battle.o.bench[1].cardId, 'neutralTarget',
    'the former opponent Active must move to the selected Bench slot');
  assert.deepEqual(battle.o.active.energies, [],
    'Fragrance Trap must move the selected Bench Basic into the Active Spot without inventing Energy');
  assert.equal(victreebel.abilityUsed, true,
    'Fragrance Trap must be marked used after the player confirms a valid target');
  assert.deepEqual(battle.o.bench.map(pokemon => pokemon.cardId), [
    'opponentBasicA', 'neutralTarget', 'opponentStage1'
  ], 'non-selected Bench Pokémon must retain their original order and identity');
  assert.equal(victimActive.status, null,
    'switching the sleeping Active out must clear its Special Condition by normal retreat/switch rules');

  console.log('A1-016/A1-017/A1-018/A1-019/A1-020 exact Japanese details, production attack/Poison runtime, and Victreebel Basic-only gust Ability regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
