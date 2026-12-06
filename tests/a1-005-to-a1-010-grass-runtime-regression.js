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
    'A1-005': {
      nameJa: 'キャタピー', dex: 10, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'ともだちをさがす', damage: '', effect: '自分の山札から草ポケモンをランダムに1枚、手札に加える。', cost: { '無': 1 }
    },
    'A1-006': {
      nameJa: 'トランセル', dex: 11, hp: 80, stage: '1進化', retreat: 2,
      icons: ['無', '無'], attackName: 'むしくい', damage: '30', effect: '', cost: { '無': 2 }
    },
    'A1-008': {
      nameJa: 'ビードル', dex: 13, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'チクチクさす', damage: '20', effect: '', cost: { '草': 1 }
    },
    'A1-009': {
      nameJa: 'コクーン', dex: 14, hp: 80, stage: '1進化', retreat: 2,
      icons: ['無', '無'], attackName: 'むしくい', damage: '30', effect: '', cost: { '草': 1 }
    },
    'A1-010': {
      nameJa: 'スピアー', dex: 15, hp: 120, stage: '2進化', retreat: 1,
      icons: ['無'], attackName: 'するどいはり', damage: '70', effect: '', cost: { '草': 1 }
    }
  };

  for (const [id, expectedCard] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity must be marked verified');
    assert.equal(raw.nameJa, expectedCard.nameJa, id + ' Japanese name');
    assert.equal(raw.hp, expectedCard.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '草', id + ' printed Grass type');
    assert.equal(raw.stageJa, expectedCard.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '炎', id + ' printed Fire Weakness');
    assert.equal(raw.retreatCost, expectedCard.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' legacy embedded National Pokédex number is missing');
    assert.deepEqual(raw.attacks, [{
      name: expectedCard.attackName,
      damage: id === 'A1-005' ? '0' : expectedCard.damage,
      effect: expectedCard.effect,
      cost: expectedCard.cost
    }], id + ' exact Japanese attack text and Energy cost');
    assert.deepEqual(raw.abilities, [], id + ' has no Ability');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, expectedCard.dex,
      id + ' must be assigned the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier must be +20');
  }

  assert.deepEqual(japaneseCardDetailFieldPatches['A1-005'].replaceAttackListFrom, rawDetails['A1-005'].attacks,
    'A1-005 effect-only correction must be guarded by its exact known legacy attack value');
  for (const id of ['A1-006', 'A1-009']) {
    assert.deepEqual(rawDetails[id].retreatEnergyIcons, ['無'],
      id + ' legacy cache has one Retreat icon; exact Japanese face shows two');
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat correction must reject unknown previous values');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, expectedCard] of Object.entries(expected)) {
    const card = details[id];
    assert.equal(card.nationalDexNumber, expectedCard.dex, id + ' National Pokédex number');
    assert.equal(card.weaknessValue, '+20', id + ' Weakness modifier');
    assert.deepEqual(card.retreatEnergyIcons, expectedCard.icons, id + ' Retreat Energy icons');
    assert.equal(card.attacks[0].damage, expectedCard.damage, id + ' displayed attack damage');
    assert.equal(card.attacks[0].effect, expectedCard.effect, id + ' displayed effect text');
  }

  const unexpectedMetapod = JSON.parse(JSON.stringify(rawDetails));
  unexpectedMetapod['A1-006'].retreatEnergyIcons = ['無', '無', '無'];
  assert.throws(
    () => applyJapaneseCardDetailFieldPatches(unexpectedMetapod),
    /conflicting Retreat Energy icons/,
    'A1-006 must reject an unreviewed Retreat icon definition'
  );
  const unexpectedKakuna = JSON.parse(JSON.stringify(rawDetails));
  unexpectedKakuna['A1-009'].retreatEnergyIcons = ['無', '無', '無'];
  assert.throws(
    () => applyJapaneseCardDetailFieldPatches(unexpectedKakuna),
    /conflicting Retreat Energy icons/,
    'A1-009 must reject an unreviewed Retreat icon definition'
  );

  const CARD_MAP = {
    'A1-005': { id: 'A1-005', name: 'Caterpie', jpName: 'キャタピー', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 50, weakness: 'Fire', attacks: [] },
    'A1-006': { id: 'A1-006', name: 'Metapod', jpName: 'トランセル', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 80, weakness: 'Fire', attacks: [] },
    'A1-008': { id: 'A1-008', name: 'Weedle', jpName: 'ビードル', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 50, weakness: 'Fire', attacks: [] },
    'A1-009': { id: 'A1-009', name: 'Kakuna', jpName: 'コクーン', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 80, weakness: 'Fire', attacks: [] },
    'A1-010': { id: 'A1-010', name: 'Beedrill', jpName: 'スピアー', category: 'Pokemon', type: 'Grass', stage: 'Stage2', hp: 120, weakness: 'Fire', attacks: [] },
    grassTarget: { id: 'grassTarget', name: 'Oddish', jpName: 'ナゾノクサ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, weakness: 'Fire', attacks: [] },
    fireTarget: { id: 'fireTarget', name: 'Charmander', jpName: 'ヒトカゲ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, weakness: 'Water', attacks: [] },
    fireAttacker: {
      id: 'fireAttacker', name: 'Fire Test', jpName: '炎の攻撃テスト',
      category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 100, weakness: 'None',
      attacks: [{ name: 'Fire Test', cost: ['Fire'], damage: 40, text: '', genericEffect: null }]
    },
    neutralTarget: {
      id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 1000, weakness: 'None', attacks: []
    }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { C: 'Colorless', G: 'Grass' },
    energyEffectType(code) { return ({ C: 'Colorless', G: 'Grass' })[String(code || '').toUpperCase()] || null; },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };
  const upstreamPrints = {
    'A1-005': { attacks: { 1: { cost: 'C', name: 'Find a Friend', damage: null, effect: 'Put 1 random [G] Pokémon from your deck into your hand.' } } },
    'A1-006': { attacks: { 1: { cost: 'CC', name: 'Bug Bite', damage: 30, effect: null } } },
    'A1-008': { attacks: { 1: { cost: 'G', name: 'Sting', damage: 20, effect: null } } },
    'A1-009': { attacks: { 1: { cost: 'G', name: 'Bug Bite', damage: 30, effect: null } } },
    'A1-010': { attacks: { 1: { cost: 'G', name: 'Sharp Sting', damage: 70, effect: null } } }
  };
  const attackNameJa = {
    'A1-005': 'ともだちをさがす',
    'A1-006': 'むしくい',
    'A1-008': 'チクチクさす',
    'A1-009': 'むしくい',
    'A1-010': 'するどいはり'
  };
  const attackCosts = {
    'A1-005': ['Colorless'],
    'A1-006': ['Colorless', 'Colorless'],
    'A1-008': ['Grass'],
    'A1-009': ['Grass'],
    'A1-010': ['Grass']
  };
  const expectedDamage = {
    'A1-005': 0,
    'A1-006': 30,
    'A1-008': 20,
    'A1-009': 30,
    'A1-010': 70
  };

  for (const [id, print] of Object.entries(upstreamPrints)) {
    const attacks = attacksFrom.call(parserContext, print);
    assert.equal(attacks.length, 1, id + ' must expose exactly one production attack');
    assert.deepEqual(attacks[0].cost, attackCosts[id], id + ' production Energy parser must preserve the printed Energy cost');
    assert.equal(attacks[0].damage, expectedDamage[id], id + ' production attack parser must preserve the printed damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' effect family must be supported by the production parser');
    assert.equal(attacks[0].name, print.attacks[1].name, id + ' upstream attack identity');

    if (id === 'A1-005') {
      assert.deepEqual(attacks[0].genericEffect, {
        action: 'searchRandomCardInDeck',
        searchDeckTarget: 'hand',
        searchDeckPokemonType: 'Grass',
        searchDeckCategory: 'Pokemon'
      }, 'A1-005 Find a Friend must parse into a Grass Pokémon deck-search effect');
    } else {
      assert.equal(attacks[0].genericEffect, null, id + ' printed vanilla attack must not invent an extra effect');
    }
    CARD_MAP[id].attacks = attacks.map(attack => ({ ...attack, jpName: attackNameJa[id] }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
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
  const resolveRandomDeckSearch = new Function('CARD_MAP', 'ui', 'getCardDisplayName',
    'return ({' + method('resolveRandomDeckSearch') + '}).resolveRandomDeckSearch;'
  )(CARD_MAP, { toast() {} }, card => card?.jpName || card?.name || 'ポケモン');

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
  const attackSource = html.slice(attackStart, attackEnd);
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + attackSource + '}).attack;'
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
    resolveRandomDeckSearch(...args) { return resolveRandomDeckSearch.call(this, ...args); },
    shuffle(cards) { return cards.slice(); },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  for (const [id, attackCost] of Object.entries(attackCosts)) {
    const attacker = {
      cardId: id, hp: CARD_MAP[id].hp, maxHp: CARD_MAP[id].hp,
      energies: [...attackCost], status: null, statusEffects: [],
      under: [], tool: null, attackBlockedUntilTurn: 0
    };
    const defender = {
      cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const player = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Colorless', 'Fire'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    const opponent = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null
    };
    battle.p = player;
    battle.o = opponent;
    battle.currentSide = 'player';
    const attackData = CARD_MAP[id].attacks[0];

    const insufficient = { ...attacker, energies: attacker.energies.slice(0, -1) };
    assert.equal(battle.canPay(insufficient, attackData.cost), false,
      id + ' must reject an Energy pool one short of the printed attack cost');
    assert.equal(battle.canPay(attacker, attackData.cost), true,
      id + ' must accept the exact printed attack Energy cost');
    if (id === 'A1-005') {
      assert.equal(attackData.damage, 0,
        'A1-005 is an effect-only attack; its generic attack parser must not invent numeric base damage');
    } else {
      assert.deepEqual(
        calcDamagePreview.call(battle, attacker, attackData, defender, 'player'),
        { final: expectedDamage[id], isWeak: false, isProtected: false },
        id + ' must preview exactly its printed damage against a neutral target'
      );
    }

    if (id === 'A1-005') {
      player.deck = ['grassTarget', 'fireTarget'];
      assert.equal(attackData.genericEffect.searchDeckPokemonType, 'Grass');
    }
    battle.attack('player', 0);
    assert.equal(defender.hp, 1000 - expectedDamage[id],
      id + ' production battle.attack must apply the printed attack damage');
    assert.deepEqual(attacker.energies, attackCost,
      id + ' ordinary attack must not discard the attached Energy');
    assert.ok(logs.some(message => message.includes(attackNameJa[id])),
      id + ' production battle log must use the Japanese attack name');
    if (id === 'A1-005') {
      assert.deepEqual(player.hand, ['grassTarget'],
        'A1-005 must put one Grass Pokémon from the deck into the hand');
      assert.deepEqual(player.deck, ['fireTarget'],
        'A1-005 must not select a non-Grass Pokémon');
      assert.equal(defender.hp, 1000,
        'A1-005 effect-only attack must not deal a printed numeric 0-damage attack hit');
    } else {
      assert.deepEqual(player.hand, [], id + ' vanilla attack must not change the hand');
      assert.deepEqual(player.deck, [], id + ' vanilla attack must not change the deck');
    }
  }

  // Each of these five exact prints carries Fire Weakness +20 in the production damage calculator.
  const fireAttacker = { cardId: 'fireAttacker', hp: 100, maxHp: 100, energies: ['Fire'], status: null, statusEffects: [], under: [], tool: null };
  for (const id of Object.keys(expected)) {
    const defender = { cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass'], lastKOByOpponentAttack: null };
    battle.o = { active: fireAttacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null };
    assert.deepEqual(
      calcDamagePreview.call(battle, fireAttacker, CARD_MAP.fireAttacker.attacks[0], defender, 'opp'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Fire Weakness +20 must be included by the production damage calculator'
    );
  }

  console.log('A1-005/A1-006/A1-008/A1-009/A1-010 exact Japanese details, attack parsing, production Energy payment, damage, Fire Weakness, and Caterpie deck-search regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
