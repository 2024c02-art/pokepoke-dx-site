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
  assert.ok(objectEnd > objectStart, 'embedded Japanese detail cache must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-031': {
      nameJa: 'メェークル', dex: 672, hp: 70, type: '草', stage: 'たね',
      weakness: '炎', retreat: 1, icons: ['無'],
      attack: { name: 'ふいをつく', damage: '40', effect: 'コインを投げウラなら、このワザは失敗。', cost: { '無': 1 } },
      energy: ['Colorless'], baseDamage: 40, englishEffect: 'Flip a coin. If tails, this attack does nothing.'
    },
    'A1-032': {
      nameJa: 'ゴーゴート', dex: 673, hp: 120, type: '草', stage: '1進化',
      weakness: '炎', retreat: 2, icons: ['無', '無'],
      attack: { name: 'はっぱカッター', damage: '70', effect: '', cost: { '草': 1, '無': 2 } },
      energy: ['Grass', 'Colorless', 'Colorless'], baseDamage: 70, englishEffect: null
    },
    'A1-033': {
      nameJa: 'ヒトカゲ', dex: 4, hp: 60, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'],
      attack: { name: 'ひのこ', damage: '30', effect: 'このポケモンから炎エネルギーを1個トラッシュ。', cost: { '炎': 1 } },
      energy: ['Fire'], baseDamage: 30, englishEffect: 'Discard a [R] Energy from this Pokémon.'
    },
    'A1-034': {
      nameJa: 'リザード', dex: 5, hp: 90, type: '炎', stage: '1進化',
      weakness: '水', retreat: 2, icons: ['無', '無'],
      attack: { name: 'ほのおのツメ', damage: '60', effect: '', cost: { '炎': 1, '無': 2 } },
      energy: ['Fire', 'Colorless', 'Colorless'], baseDamage: 60, englishEffect: null
    },
    'A1-035': {
      nameJa: 'リザードン', dex: 6, hp: 150, type: '炎', stage: '2進化',
      weakness: '水', retreat: 2, icons: ['無', '無'],
      attack: { name: 'ほのおのうず', damage: '150', effect: 'このポケモンから炎エネルギーを2個トラッシュ。', cost: { '炎': 2, '無': 2 } },
      energy: ['Fire', 'Fire', 'Colorless', 'Colorless'], baseDamage: 150,
      englishEffect: 'Discard 2 [R] Energy from this Pokémon.'
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese card name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, card.type, id + ' printed Pokémon type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, card.weakness, id + ' printed Weakness type');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.deepEqual(raw.abilities, [], id + ' has no printed Ability');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack name/text/cost/damage');
    assert.equal(raw.nationalDexNumber, null, id + ' legacy National Pokédex value is absent');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must carry the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' legacy embedded Retreat icon list is the exact one-icon value');
  }
  for (const id of ['A1-032', 'A1-034', 'A1-035']) {
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat correction must be guarded by the exact old one-icon value');
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed previous Retreat icon count');
  }
  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat icon count');
  }

  const CARD_MAP = {
    'A1-031': { id: 'A1-031', name: 'Skiddo', jpName: 'メェークル', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 70, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-032': { id: 'A1-032', name: 'Gogoat', jpName: 'ゴーゴート', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 120, retreat: 2, weakness: 'Fire', evolvesFrom: 'Skiddo', attacks: [] },
    'A1-033': { id: 'A1-033', name: 'Charmander', jpName: 'ヒトカゲ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-034': { id: 'A1-034', name: 'Charmeleon', jpName: 'リザード', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 90, retreat: 2, weakness: 'Water', evolvesFrom: 'Charmander', attacks: [] },
    'A1-035': { id: 'A1-035', name: 'Charizard', jpName: 'リザードン', category: 'Pokemon', type: 'Fire', stage: 'Stage2', hp: 150, retreat: 2, weakness: 'Water', evolvesFrom: 'Charmeleon', attacks: [] },
    defender: { id: 'defender', name: 'Neutral Target', jpName: '対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    fireAttacker: { id: 'fireAttacker', name: 'Fire Test', jpName: '炎テスト', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test', cost: ['Fire'], damage: 40, text: '', genericEffect: null }] },
    waterAttacker: { id: 'waterAttacker', name: 'Water Test', jpName: '水テスト', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test', cost: ['Water'], damage: 40, text: '', genericEffect: null }] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { C: 'Colorless', G: 'Grass', R: 'Fire', W: 'Water' },
    energyEffectType(code) {
      return ({ C: 'Colorless', G: 'Grass', R: 'Fire', W: 'Water' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };
  const gameplay = {
    'A1-031': { attacks: { 1: { cost: 'C', name: 'Surprise Attack', damage: 40, effect: expected['A1-031'].englishEffect } } },
    'A1-032': { attacks: { 1: { cost: 'GCC', name: 'Razor Leaf', damage: 70, effect: null } } },
    'A1-033': { attacks: { 1: { cost: 'R', name: 'Ember', damage: 30, effect: expected['A1-033'].englishEffect } } },
    'A1-034': { attacks: { 1: { cost: 'RCC', name: 'Fire Claws', damage: 60, effect: null } } },
    'A1-035': { attacks: { 1: { cost: 'RRCC', name: 'Fire Spin', damage: 150, effect: expected['A1-035'].englishEffect } } }
  };
  for (const [id, source] of Object.entries(gameplay)) {
    const attacks = attacksFrom.call(parserContext, source);
    assert.equal(attacks.length, 1, id + ' must expose one production attack');
    assert.deepEqual(attacks[0].cost, expected[id].energy, id + ' exact gameplay Energy cost');
    assert.equal(attacks[0].damage, expected[id].baseDamage, id + ' exact gameplay base damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' attack must not be blocked as unsupported');
    const expectedEffect = id === 'A1-031'
      ? { coinCount: 1, coinFailDamageZero: true }
      : id === 'A1-033'
        ? { discardEnergy: 1, energyType: 'Fire' }
        : id === 'A1-035'
          ? { discardEnergy: 2, energyType: 'Fire' }
          : null;
    assert.deepEqual(attacks[0].genericEffect, expectedEffect,
      id + ' production effect parser must return the exact effect shape');
    CARD_MAP[id].attacks = attacks.map(attack => ({
      ...attack,
      jpName: expected[id].attack.name
    }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP', 'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP', 'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;')(CARD_MAP);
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
    { Grass: { code: '草' }, Fire: { code: '炎' }, Water: { code: '水' }, Colorless: { code: '無' } }, {},
    value => String(value ?? ''), () => {}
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

  function setBoards(id, side = 'player') {
    const card = expected[id];
    const attacker = {
      cardId: id, hp: card.hp, maxHp: card.hp, energies: [...card.energy],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'defender', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const own = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
    const other = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.phase = 'play';
    battle.actionLocked = false;
    battle.over = false;
    battle.turn = 4;
    return { attacker, defender };
  }

  const originalRandom = Math.random;
  try {
    // Exact cost checks and the real player/CPU attack resolver for all five prints.
    for (const id of Object.keys(expected)) {
      for (const side of ['player', 'opp']) {
        const { attacker, defender } = setBoards(id, side);
        const attackData = CARD_MAP[id].attacks[0];
        assert.equal(battle.canPay({ ...attacker, energies: attacker.energies.slice(0, -1) }, attackData.cost), false,
          id + ' must reject one Energy short of the printed attack cost');
        assert.equal(battle.canPay(attacker, attackData.cost), true,
          id + ' must accept the exact printed Energy cost');

        if (id === 'A1-031') {
          Math.random = () => 0.01;
          battle.attack(side, 0);
          assert.equal(defender.hp, 5000 - 40,
            id + ' must deal 40 on heads through the production attack resolver');
          const tails = setBoards(id, side);
          Math.random = () => 0.99;
          battle.attack(side, 0);
          assert.equal(tails.defender.hp, 5000,
            id + ' must fail and deal no damage on tails');
        } else {
          battle.attack(side, 0);
          assert.equal(defender.hp, 5000 - expected[id].baseDamage,
            id + ' must apply printed damage through production battle.attack');
        }

        if (id === 'A1-033') {
          assert.deepEqual(attacker.energies, [],
            id + ' Ember must discard one Fire Energy after resolving its 30 damage');
        } else if (id === 'A1-035') {
          assert.deepEqual(attacker.energies, ['Colorless', 'Colorless'],
            id + ' Fire Spin must discard exactly two Fire Energy and preserve both Colorless Energy');
        } else {
          assert.deepEqual(attacker.energies, expected[id].energy,
            id + ' must not discard Energy when its printed attack has no discard effect');
        }
        assert.ok(logs.some(message => message.includes(expected[id].attack.name)),
          id + ' production battle log must preserve the Japanese attack name');
      }
    }
  } finally {
    Math.random = originalRandom;
  }

  // Production Weakness calculation: +20 for Fire into Grass and Water into Fire.
  const weaknessCases = [
    ['A1-031', 'fireAttacker'],
    ['A1-032', 'fireAttacker'],
    ['A1-033', 'waterAttacker'],
    ['A1-034', 'waterAttacker'],
    ['A1-035', 'waterAttacker']
  ];
  for (const [id, attackerId] of weaknessCases) {
    const defender = { cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const attacker = { cardId: attackerId, hp: 100, maxHp: 100, energies: ['Fire'], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP[attackerId].attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' exact Japanese Weakness must add 20 in the production damage calculator'
    );
  }

  console.log('A1-031–A1-035 exact-print details, effect parsing, player/CPU battle resolution, coin failure, typed Energy discard, Weakness, and Retreat corrections passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
