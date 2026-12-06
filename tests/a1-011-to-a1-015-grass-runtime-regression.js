'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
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
    'A1-011': {
      nameJa: 'ナゾノクサ', dex: 43, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'ぶつかる', damage: '20', effect: '', cost: { '草': 1 },
      englishAttack: 'Ram', energy: ['Grass']
    },
    'A1-012': {
      nameJa: 'クサイハナ', dex: 44, hp: 80, stage: '1進化', retreat: 2,
      icons: ['無', '無'], attackName: 'よだれ', damage: '40', effect: '', cost: { '草': 1, '無': 1 },
      englishAttack: 'Drool', energy: ['Grass', 'Colorless']
    },
    'A1-013': {
      nameJa: 'ラフレシア', dex: 45, hp: 140, stage: '2進化', retreat: 3,
      icons: ['無', '無', '無'], attackName: 'アロマスリープ', damage: '80',
      effect: '相手のバトルポケモンをねむりにする。', cost: { '草': 2, '無': 1 },
      englishAttack: 'Soothing Scent', energy: ['Grass', 'Grass', 'Colorless']
    },
    'A1-014': {
      nameJa: 'パラス', dex: 46, hp: 70, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'ひっかく', damage: '30', effect: '', cost: { '草': 1, '無': 1 },
      englishAttack: 'Scratch', energy: ['Grass', 'Colorless']
    },
    'A1-015': {
      nameJa: 'パラセクト', dex: 47, hp: 120, stage: '1進化', retreat: 2,
      icons: ['無', '無'], attackName: 'きりさく', damage: '80', effect: '', cost: { '草': 2, '無': 1 },
      englishAttack: 'Slash', energy: ['Grass', 'Grass', 'Colorless']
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
    }], id + ' exact Japanese attack name, damage, effect and Energy cost');
    assert.deepEqual(raw.abilities, [], id + ' has no Ability');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Fire Weakness modifier must be +20');
  }

  for (const id of ['A1-012', 'A1-013', 'A1-015']) {
    assert.deepEqual(rawDetails[id].retreatEnergyIcons, ['無'],
      id + ' legacy embedded detail contains one Retreat icon before correction');
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' correction must be guarded against its exact previous Retreat value');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    const corrected = details[id];
    assert.equal(corrected.nationalDexNumber, card.dex, id + ' National Pokédex number');
    assert.equal(corrected.weaknessValue, '+20', id + ' Weakness modifier');
    assert.deepEqual(corrected.retreatEnergyIcons, card.icons, id + ' Retreat icons');
    assert.deepEqual(corrected.attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' fully corrected Japanese attack');
  }

  for (const id of ['A1-012', 'A1-013', 'A1-015']) {
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed prior Retreat value');
  }

  const CARD_MAP = {
    'A1-011': { id: 'A1-011', name: 'Oddish', jpName: 'ナゾノクサ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-012': { id: 'A1-012', name: 'Gloom', jpName: 'クサイハナ', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 80, retreat: 2, weakness: 'Fire', evolvesFrom: 'Oddish', attacks: [] },
    'A1-013': { id: 'A1-013', name: 'Vileplume', jpName: 'ラフレシア', category: 'Pokemon', type: 'Grass', stage: 'Stage2', hp: 140, retreat: 3, weakness: 'Fire', evolvesFrom: 'Gloom', attacks: [] },
    'A1-014': { id: 'A1-014', name: 'Paras', jpName: 'パラス', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 70, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-015': { id: 'A1-015', name: 'Parasect', jpName: 'パラセクト', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 120, retreat: 2, weakness: 'Fire', evolvesFrom: 'Paras', attacks: [] },
    neutralTarget: {
      id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 1000, retreat: 1, weakness: 'None',
      attacks: [{ name: 'Test Attack', cost: ['Colorless'], damage: 10, text: '', genericEffect: null }]
    },
    fireAttacker: {
      id: 'fireAttacker', name: 'Fire Test', jpName: '炎の攻撃テスト', category: 'Pokemon',
      type: 'Fire', stage: 'Basic', hp: 100, weakness: 'None',
      attacks: [{ name: 'Fire Test', cost: ['Fire'], damage: 40, text: '', genericEffect: null }]
    },
    benchTarget: { id: 'benchTarget', name: 'Benched Target', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 50, retreat: 1, weakness: 'None', attacks: [] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { G: 'Grass', C: 'Colorless' },
    energyEffectType(code) { return ({ G: 'Grass', C: 'Colorless' })[String(code || '').toUpperCase()] || null; },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };
  const upstream = {
    'A1-011': { attacks: { 1: { cost: 'G', name: 'Ram', damage: 20, effect: null } } },
    'A1-012': { attacks: { 1: { cost: 'GC', name: 'Drool', damage: 40, effect: null } } },
    'A1-013': { attacks: { 1: { cost: 'GGC', name: 'Soothing Scent', damage: 80, effect: 'Your opponent\'s Active Pokémon is now Asleep.' } } },
    'A1-014': { attacks: { 1: { cost: 'GC', name: 'Scratch', damage: 30, effect: null } } },
    'A1-015': { attacks: { 1: { cost: 'GGC', name: 'Slash', damage: 80, effect: null } } }
  };
  const japaneseAttackNames = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.attackName]));
  const attackCosts = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.energy]));
  const attackDamage = { 'A1-011': 20, 'A1-012': 40, 'A1-013': 80, 'A1-014': 30, 'A1-015': 80 };

  for (const [id, source] of Object.entries(upstream)) {
    const attacks = attacksFrom.call(parserContext, source);
    assert.equal(attacks.length, 1, id + ' must expose one production attack');
    assert.deepEqual(attacks[0].cost, attackCosts[id], id + ' production attack parser must preserve the printed Energy cost');
    assert.equal(attacks[0].damage, attackDamage[id], id + ' production attack parser must preserve the printed damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' printed attack effect must be supported');
    assert.equal(attacks[0].name, source.attacks[1].name, id + ' upstream attack identity');
    if (id === 'A1-013') {
      assert.deepEqual(attacks[0].genericEffect, { opponentStatuses: ['Asleep'] },
        'A1-013 Aroma Sleep must parse into the production opponent Active Sleep effect');
    } else {
      assert.equal(attacks[0].genericEffect, null, id + ' must not invent an extra attack effect');
    }
    CARD_MAP[id].attacks = attacks.map(attack => ({ ...attack, jpName: japaneseAttackNames[id] }));
  }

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
  const retreatToasts = [];
  const initiateRetreat = new Function('ui',
    'return ({' + method('initiateRetreat') + '}).initiateRetreat;'
  )({
    toast(message) { retreatToasts.push(String(message)); },
    openSelectModal() {}
  });

  const uiToasts = [];
  const ui = { toast(message) { uiToasts.push(String(message)); }, openSelectModal() {} };
  const document = { getElementById() { return null; } };
  const damageEvents = [];
  const logs = [];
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
    {}, {}, value => String(value ?? ''), () => {}
  );

  const battle = {
    p: null, o: null, turn: 3, sessionId: 1, over: false, actionLocked: false,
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
    initiateRetreat(...args) { return initiateRetreat.call(this, ...args); },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  for (const [id, card] of Object.entries(expected)) {
    const attacker = {
      cardId: id, hp: card.hp, maxHp: card.hp, energies: [...attackCosts[id]],
      status: null, statusEffects: [], statusUntilTurn: 0, under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: ['Colorless'],
      status: null, statusEffects: [], statusUntilTurn: 0, under: [], tool: null
    };
    const player = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Colorless', 'Fire'],
      lastKOByOpponentAttack: null, supporterUsed: false, retreated: false
    };
    const opponent = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null,
      retreated: false
    };
    battle.p = player;
    battle.o = opponent;
    battle.currentSide = 'player';
    const attackData = CARD_MAP[id].attacks[0];

    const insufficient = { ...attacker, energies: attacker.energies.slice(0, -1) };
    assert.equal(battle.canPay(insufficient, attackData.cost), false,
      id + ' must reject an Energy pool one short of the printed attack cost');
    assert.equal(battle.canPay(attacker, attackData.cost), true,
      id + ' must accept the exact printed Energy cost');
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, attackData, defender, 'player'),
      { final: attackDamage[id], isWeak: false, isProtected: false },
      id + ' must preview its printed damage against a neutral target'
    );

    battle.attack('player', 0);
    assert.equal(defender.hp, 1000 - attackDamage[id],
      id + ' production battle.attack must apply the printed damage');
    assert.deepEqual(attacker.energies, attackCosts[id],
      id + ' must not discard attached Energy without a printed effect');
    assert.ok(logs.some(message => message.includes(japaneseAttackNames[id])),
      id + ' production battle log must preserve the Japanese attack name');

    if (id === 'A1-013') {
      assert.equal(defender.status, 'Asleep',
        'A1-013 Aroma Sleep must place the opponent Active Pokémon to Sleep in the production attack resolver');
      assert.equal(defender.statusUntilTurn, 0,
        'Sleep is a persistent flip-at-checkup Special Condition rather than a fixed-turn lock');
      assert.ok(logs.some(message => message.includes('ねむり状態になった')),
        'the production attack log must announce the Sleep condition');

      const sleepingHp = defender.hp;
      battle.p = opponent;
      battle.o = player;
      battle.currentSide = 'player';
      battle.turn++;
      battle.attack('player', 0);
      assert.equal(attacker.hp, card.hp,
        'a sleeping Active Pokémon must not be able to attack through the production resolver');
      assert.ok(uiToasts.some(message => message.includes('ねむり状態のためワザを使えません')),
        'the production attack resolver must communicate the Sleep restriction');

      battle.p = opponent;
      battle.currentSide = 'player';
      battle.p.active = defender;
      battle.p.bench = [{ cardId: 'benchTarget', hp: 50, maxHp: 50, energies: [], status: null }];
      battle.p.retreated = false;
      battle.initiateRetreat();
      assert.equal(defender.status, 'Asleep',
        'Sleep must remain active before retreat is attempted');
      assert.ok(retreatToasts.some(message => message.includes('ねむり状態のためにげられません')),
        'a sleeping Active Pokémon must not be allowed to retreat in the production retreat handler');
      assert.deepEqual(defender.energies, ['Colorless'],
        'a refused retreat while asleep must not discard the Energy attached to make its attack otherwise payable');

      // A CPU-side Vileplume attack uses the same production status-resolution path.
      const cpuAttacker = {
        cardId: 'A1-013', hp: 140, maxHp: 140,
        energies: [...attackCosts['A1-013']], status: null, statusEffects: [], under: [], tool: null
      };
      const playerVictim = {
        cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: [],
        status: null, statusEffects: [], statusUntilTurn: 0, under: [], tool: null
      };
      battle.p = { active: playerVictim, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, lastKOByOpponentAttack: null, energyTypes: ['Fire'] };
      battle.o = { active: cpuAttacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, lastKOByOpponentAttack: null, energyTypes: ['Grass', 'Colorless'] };
      battle.currentSide = 'opp';
      battle.attack('opp', 0);
      assert.equal(playerVictim.status, 'Asleep',
        'CPU Vileplume must apply the same production Sleep effect to the player Active Pokémon');
    }
  }

  // All five Grass cards carry Fire Weakness +20, confirmed against their exact Japanese prints.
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

  console.log('A1-011/A1-012/A1-013/A1-014/A1-015 exact Japanese details, attack runtime, and Sleep status resolution regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
