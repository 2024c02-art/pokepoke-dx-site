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
  assert.ok(objectEnd > objectStart, 'embedded Japanese card detail object must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-056': {
      nameJa: 'カメックスex', dex: 9, hp: 180, stage: '2進化', retreat: 3,
      icons: ['無', '無', '無'], ex: true, pointValue: 2,
      attacks: [
        { name: 'なみのり', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
        { name: 'ハイドロバズーカ', damage: '100', effect: '追加で水エネルギーが2個ついているなら、60ダメージ追加。', cost: { '水': 2, '無': 1 } }
      ],
      gameplay: [
        { name: 'Surf', cost: 'WC', damage: 40, effect: null },
        { name: 'Hydro Bazooka', cost: 'WWC', damage: 100, effect: 'If this Pokémon has at least 2 extra [W] Energy attached, this attack does 60 more damage.' }
      ]
    },
    'A1-057': {
      nameJa: 'コダック', dex: 54, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], ex: false,
      attacks: [{ name: 'ずつう', damage: '10', effect: '次の相手の番、相手は手札からサポートを出して使えない。', cost: { '無': 1 } }],
      gameplay: [{ name: 'Headache', cost: 'C', damage: 10, effect: "Your opponent can't use any Supporter cards from their hand during their next turn." }]
    },
    'A1-058': {
      nameJa: 'ゴルダック', dex: 55, hp: 90, stage: '1進化', retreat: 1,
      icons: ['無'], ex: false,
      attacks: [{ name: 'アクアエッジ', damage: '70', effect: '', cost: { '水': 2 } }],
      gameplay: [{ name: 'Aqua Edge', cost: 'WW', damage: 70, effect: null }]
    },
    'A1-059': {
      nameJa: 'ニョロモ', dex: 60, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], ex: false,
      attacks: [{ name: 'ひれカッター', damage: '10', effect: '', cost: { '無': 1 } }],
      gameplay: [{ name: 'Razor Fin', cost: 'C', damage: 10, effect: null }]
    },
    'A1-060': {
      nameJa: 'ニョロゾ', dex: 61, hp: 90, stage: '1進化', retreat: 2,
      icons: ['無', '無'], ex: false,
      attacks: [{ name: 'げんこつ', damage: '40', effect: '', cost: { '無': 2 } }],
      gameplay: [{ name: 'Knuckle Punch', cost: 'CC', damage: 40, effect: null }]
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '水', id + ' printed Water type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '雷', id + ' printed Lightning Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' previous National Pokédex number is missing');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    const rawAttacks = id === 'A1-059'
      ? [{ name: ' ひれカッター', damage: '10', effect: '', cost: { '無': 1 } }]
      : card.attacks;
    assert.deepEqual(raw.attacks, rawAttacks, id + ' exact previous Japanese attack data');
    assert.deepEqual(raw.abilities, [], id + ' has no printed Ability');
  }

  for (const id of ['A1-056', 'A1-060']) {
    assert.deepEqual(rawDetails[id].retreatEnergyIcons, ['無'],
      id + ' current embedded Retreat icons are the one-icon legacy value');
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat icon correction must be guarded by the exact previous value');
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed previous Retreat icon list');
  }
  assert.deepEqual(rawDetails['A1-059'].attacks[0].name, ' ひれカッター',
    'A1-059 legacy card cache has an accidental leading space in the Japanese attack name');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-059'].replaceAttackListFrom,
    rawDetails['A1-059'].attacks,
    'A1-059 attack-name correction must be guarded by the exact previous attack list');

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat Energy icons');
    assert.deepEqual(details[id].attacks, card.attacks, id + ' corrected Japanese attack list');
  }

  const CARD_MAP = {
    'A1-056': { id: 'A1-056', name: 'Blastoise ex', jpName: 'カメックスex', category: 'Pokemon', type: 'Water', stage: 'Stage2', hp: 180, retreat: 3, weakness: 'Lightning', isEx: true, pointValue: 2, attacks: [] },
    'A1-057': { id: 'A1-057', name: 'Psyduck', jpName: 'コダック', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-058': { id: 'A1-058', name: 'Golduck', jpName: 'ゴルダック', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, retreat: 1, weakness: 'Lightning', evolvesFrom: 'Psyduck', attacks: [] },
    'A1-059': { id: 'A1-059', name: 'Poliwag', jpName: 'ニョロモ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-060': { id: 'A1-060', name: 'Poliwhirl', jpName: 'ニョロゾ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, retreat: 2, weakness: 'Lightning', evolvesFrom: 'Poliwag', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { C: 'Colorless', W: 'Water' },
    energyEffectType(code) {
      return ({ C: 'Colorless', W: 'Water' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: Object.fromEntries(card.gameplay.map((attack, index) => [index + 1, attack])) });
    assert.equal(parsed.length, card.gameplay.length, id + ' production parser attack count');
    for (let index = 0; index < parsed.length; index++) {
      assert.deepEqual(parsed[index].cost, parseCost.call(parserContext, card.gameplay[index].cost),
        id + ' attack ' + (index + 1) + ' production Energy cost');
      assert.equal(parsed[index].damage, card.gameplay[index].damage,
        id + ' attack ' + (index + 1) + ' production base damage');
      assert.equal(parsed[index].unsupportedEffect, false,
        id + ' attack ' + (index + 1) + ' must not be blocked as unsupported');
    }
    if (id === 'A1-056') {
      assert.deepEqual(parsed[1].genericEffect,
        { minExtraEnergy: 2, energyType: 'Water', bonusIfExtraEnergy: 60 },
        'A1-056 Hydro Bazooka must parse its exact extra-Water Energy threshold');
    } else if (id === 'A1-057') {
      assert.deepEqual(parsed[0].genericEffect,
        { opponentSupporterLockNextTurn: true },
        'A1-057 Headache must parse the opponent next-turn Supporter lock');
    } else {
      assert.equal(parsed[0].genericEffect, null,
        id + ' vanilla attack must not receive an invented additional effect');
    }
    CARD_MAP[id].attacks = parsed.map((attack, index) => ({
      ...attack,
      jpName: card.attacks[index].name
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
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  const costs = {
    'A1-056': [['Water', 'Colorless'], ['Water', 'Water', 'Colorless']],
    'A1-057': [['Colorless']],
    'A1-058': [['Water', 'Water']],
    'A1-059': [['Colorless']],
    'A1-060': [['Colorless', 'Colorless']]
  };

  function setBoards(id, side, energy) {
    const attacker = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [...energy],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const own = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'], lastKOByOpponentAttack: null, supporterUsed: false };
    const other = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Colorless'], lastKOByOpponentAttack: null, supporterUsed: false };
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
    for (let index = 0; index < card.gameplay.length; index++) {
      const attackCost = costs[id][index];
      for (const side of ['player', 'opp']) {
        const { attacker, defender, other } = setBoards(id, side, attackCost);
        const data = CARD_MAP[id].attacks[index];
        const oneShort = attacker.energies.slice(0, -1);
        assert.equal(battle.canPay({ ...attacker, energies: oneShort }, data.cost), false,
          id + ' attack ' + (index + 1) + ' must reject one missing Energy');
        assert.equal(battle.canPay(attacker, data.cost), true,
          id + ' attack ' + (index + 1) + ' must accept exact printed Energy');

        battle.attack(side, index);
        assert.equal(defender.hp, 5000 - card.gameplay[index].damage,
          id + ' production battle.attack must apply the exact printed base damage for ' + side);
        assert.ok(logs.some(message => message.includes(card.attacks[index].name)),
          id + ' battle log must retain exact Japanese attack name');

        if (id === 'A1-057') {
          assert.equal(other.supporterBlockedUntilTurn, 5,
            'Headache must prevent the defending player from using a Supporter during their next turn');
          assert.ok(logs.some(message => message.includes('サポートを使えない')),
            'Headache runtime log must report the Supporter lock');
        }
      }
    }
  }

  // A1-056 Hydro Bazooka adds 60 only after two Water Energy beyond the printed WWC cost.
  {
    const attacker = {
      cardId: 'A1-056', hp: 180, maxHp: 180,
      energies: ['Water', 'Water', 'Colorless'],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = { cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless'] };
    const hydro = CARD_MAP['A1-056'].attacks[1];
    assert.deepEqual(calcDamagePreview.call(battle, attacker, hydro, defender, 'player'),
      { final: 100, isWeak: false, isProtected: false }, '0 extra Water Energy must leave Hydro Bazooka at 100');
    attacker.energies.push('Water');
    assert.deepEqual(calcDamagePreview.call(battle, attacker, hydro, defender, 'player'),
      { final: 100, isWeak: false, isProtected: false }, '1 extra Water Energy must still leave Hydro Bazooka at 100');
    attacker.energies.push('Water');
    assert.deepEqual(calcDamagePreview.call(battle, attacker, hydro, defender, 'player'),
      { final: 160, isWeak: false, isProtected: false }, '2 extra Water Energy must raise Hydro Bazooka to 160');
  }

  // All five A1 prints are Lightning-weak; production Weakness calculation adds exactly +20.
  for (const id of Object.keys(expected)) {
    const defender = { cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const attacker = { cardId: 'lightningAttacker', hp: 100, maxHp: 100, energies: ['Lightning'], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Water'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Lightning', 'Water'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP.lightningAttacker.attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Lightning Weakness must add exactly 20 in the production damage calculator'
    );
  }

  // Production Knock Out resolution: Blastoise ex yields exactly two points.
  {
    const resolveStart = html.indexOf('\n      resolveKnockoutBatch(');
    const resolveEnd = html.indexOf('\n      checkKO(', resolveStart);
    assert.ok(resolveStart >= 0 && resolveEnd > resolveStart, 'production resolveKnockoutBatch must exist');
    const resolveSource = html.slice(resolveStart + 7, resolveEnd);
    const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
      'return ({' + resolveSource + '}).resolveKnockoutBatch;'
    )(CARD_MAP, getCardDisplayName);
    const exPokemon = { cardId: 'A1-056', hp: 0, maxHp: 180, under: [], energies: [], tool: null };
    const backup = { cardId: 'neutralTarget', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
    const attacker = { cardId: 'neutralTarget', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
    const koContext = {
      over: false, turn: 4, mode: 'cpu', isOnlineP2P: false,
      resolvingAttackSide: 'opp', resolvingKnockoutBatch: true,
      pendingSelfKO: false, pendingPromotionNext: null, pendingCpuPromotionAfterPlayer: false,
      promotionModalOpen: false, actionLocked: false, pendingRemotePassTurn: false,
      p: { active: exPokemon, bench: [backup], discard: [], points: 0, name: 'Player' },
      o: { active: attacker, bench: [], discard: [], points: 0, name: 'CPU' },
      log() {}, render() {}, showDmg() {},
      openPromotionSelector() { this.promotionOpened = true; },
      endMatch(winner, reason) { this.over = true; this.winner = winner; this.reason = reason; },
      startTurn() {}, syncToPeer() {}
    };
    resolveKnockoutBatch.call(koContext, {
      attackingSide: 'opp', attackingInst: attacker, defendingInst: exPokemon, afterAttack: true
    });
    assert.equal(koContext.o.points, 2,
      'Knocking Out A1-056 Blastoise ex must award exactly two points');
    assert.ok(koContext.p.discard.includes('A1-056'),
      'Knocked Out A1-056 must move to the discard pile');
  }

  console.log('A1-056–A1-060 exact print data, Psyduck Supporter lock, Hydro Bazooka extra-Water threshold, player/CPU battle resolution, Weakness, ex Knock Out points and Retreat corrections passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
