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
  assert.ok(objectEnd > objectStart, 'embedded Japanese card details must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-051': {
      nameJa: 'ヤクデ', dex: 850, hp: 60, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'],
      attack: { name: 'かじる', damage: '10', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Gnaw', cost: 'C', damage: 10, effect: null },
      energy: ['Colorless'], damage: 10, genericEffect: null
    },
    'A1-052': {
      nameJa: 'マルヤクデ', dex: 851, hp: 130, type: '炎', stage: '1進化',
      weakness: '水', retreat: 3, icons: ['無', '無', '無'],
      attack: { name: 'だいもんじ', damage: '130', effect: 'このポケモンから炎エネルギーを1個トラッシュ。', cost: { '炎': 1, '無': 3 } },
      gameplay: { name: 'Fire Blast', cost: 'RCCC', damage: 130, effect: 'Discard a [R] Energy from this Pokémon.' },
      energy: ['Fire', 'Fire', 'Colorless', 'Colorless', 'Colorless'],
      damage: 130, genericEffect: { discardEnergy: 1, energyType: 'Fire' }
    },
    'A1-053': {
      nameJa: 'ゼニガメ', dex: 7, hp: 60, type: '水', stage: 'たね',
      weakness: '雷', retreat: 1, icons: ['無'],
      attack: { name: 'みずでっぽう', damage: '20', effect: '', cost: { '水': 1 } },
      gameplay: { name: 'Water Gun', cost: 'W', damage: 20, effect: null },
      energy: ['Water'], damage: 20, genericEffect: null
    },
    'A1-054': {
      nameJa: 'カメール', dex: 8, hp: 80, type: '水', stage: '1進化',
      weakness: '雷', retreat: 1, icons: ['無'],
      attack: { name: 'スプラッシュ', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
      gameplay: { name: 'Wave Splash', cost: 'WC', damage: 40, effect: null },
      energy: ['Water', 'Colorless'], damage: 40, genericEffect: null
    },
    'A1-055': {
      nameJa: 'カメックス', dex: 9, hp: 150, type: '水', stage: '2進化',
      weakness: '雷', retreat: 3, icons: ['無', '無', '無'],
      attack: { name: 'ハイドロポンプ', damage: '80', effect: '追加で水エネルギーが2個ついているなら、60ダメージ追加。', cost: { '水': 2, '無': 1 } },
      gameplay: { name: 'Hydro Pump', cost: 'WWC', damage: 80, effect: 'If this Pokémon has at least 2 extra [W] Energy attached, this attack does 60 more damage.' },
      energy: ['Water', 'Water', 'Water', 'Water', 'Colorless'],
      damage: 140, genericEffect: { minExtraEnergy: 2, energyType: 'Water', bonusIfExtraEnergy: 60 }
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese card name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, card.type, id + ' printed type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, card.weakness, id + ' printed Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' embedded National Pokédex number is missing');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack list');
    assert.deepEqual(raw.abilities, [], id + ' has no printed Ability');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' embedded Retreat icon cache must match the known prior single-icon value');
  }

  for (const id of ['A1-052', 'A1-055']) {
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat icon fix must be guarded against the exact prior value');
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed previous Retreat icon count');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat Energy icons');
  }

  const CARD_MAP = {
    'A1-051': { id: 'A1-051', name: 'Sizzlipede', jpName: 'ヤクデ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-052': { id: 'A1-052', name: 'Centiskorch', jpName: 'マルヤクデ', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 130, retreat: 3, weakness: 'Water', evolvesFrom: 'Sizzlipede', attacks: [] },
    'A1-053': { id: 'A1-053', name: 'Squirtle', jpName: 'ゼニガメ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-054': { id: 'A1-054', name: 'Wartortle', jpName: 'カメール', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 80, retreat: 1, weakness: 'Lightning', evolvesFrom: 'Squirtle', attacks: [] },
    'A1-055': { id: 'A1-055', name: 'Blastoise', jpName: 'カメックス', category: 'Pokemon', type: 'Water', stage: 'Stage2', hp: 150, retreat: 3, weakness: 'Lightning', evolvesFrom: 'Wartortle', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    waterAttacker: { id: 'waterAttacker', name: 'Water Test', jpName: '水テスト', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test', cost: ['Water'], damage: 40, text: '', genericEffect: null }] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] }
  };

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { C: 'Colorless', R: 'Fire', W: 'Water' },
    energyEffectType(code) {
      return ({ C: 'Colorless', R: 'Fire', W: 'Water' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production parser attack count');
    assert.deepEqual(parsed[0].cost, parseCost.call(parserContext, card.gameplay.cost),
      id + ' production Energy parser must preserve the exact printed cost');
    assert.equal(parsed[0].damage, card.gameplay.damage, id + ' production parser base damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' printed effect must not be classified unsupported');
    assert.deepEqual(parsed[0].genericEffect, card.genericEffect,
      id + ' exact production generic-effect parser output');
    CARD_MAP[id].attacks = parsed.map(attack => ({
      ...attack,
      jpName: card.attack.name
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
  const ui = {
    toast(message) { toasts.push(String(message)); },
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
    { Fire: { code: '炎' }, Water: { code: '水' }, Lightning: { code: '雷' }, Colorless: { code: '無' } },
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

  const exactEnergy = {
    'A1-051': ['Colorless'],
    'A1-052': ['Fire', 'Fire', 'Colorless', 'Colorless', 'Colorless'],
    'A1-053': ['Water'],
    'A1-054': ['Water', 'Colorless'],
    'A1-055': ['Water', 'Water', 'Water', 'Water', 'Colorless']
  };
  function setBoards(id, side, energy = exactEnergy[id]) {
    const attacker = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [...energy],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    const other = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Lightning', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false
    };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.phase = 'play';
    battle.actionLocked = false;
    battle.over = false;
    battle.turn = 4;
    return { attacker, defender, own };
  }

  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender, own } = setBoards(id, side);
      const data = CARD_MAP[id].attacks[0];
      const shortEnergy = attacker.energies.slice(0, data.cost.length - 1);
      assert.equal(battle.canPay({ ...attacker, energies: shortEnergy }, data.cost), false,
        id + ' must reject an Energy pool one short of the exact attack cost');
      assert.equal(battle.canPay(attacker, data.cost), true,
        id + ' must accept the exact printed attack cost');

      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - card.damage,
        id + ' production battle.attack must apply the exact printed damage for ' + side);
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' battle log must preserve the exact Japanese attack name for ' + side);

      if (id === 'A1-052') {
        assert.deepEqual(attacker.energies, ['Fire', 'Colorless', 'Colorless', 'Colorless'],
          'だいもんじ must discard exactly one Fire Energy and keep the other attached Energy');
      } else if (id !== 'A1-055') {
        assert.deepEqual(attacker.energies, exactEnergy[id],
          id + ' must not discard any Energy');
      }
    }
  }

  // Hydro Pump requires two extra Water Energy beyond the two paid toward its printed cost.
  {
    const attacker = {
      cardId: 'A1-055', hp: 150, maxHp: 150,
      energies: ['Water', 'Water', 'Colorless'], status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: 5000, maxHp: 5000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless']
    };
    battle.o = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Colorless']
    };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP['A1-055'].attacks[0], defender, 'player'),
      { final: 80, isWeak: false, isProtected: false },
      'Hydro Pump with only its attack cost must deal 80'
    );
    attacker.energies.push('Water');
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP['A1-055'].attacks[0], defender, 'player'),
      { final: 80, isWeak: false, isProtected: false },
      'Hydro Pump with one extra Water Energy must still deal 80'
    );
    attacker.energies.push('Water');
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP['A1-055'].attacks[0], defender, 'player'),
      { final: 140, isWeak: false, isProtected: false },
      'Hydro Pump with two extra Water Energy must add exactly 60'
    );
  }

  // Active Weakness: A1-051/052 are Water-weak Fire; A1-053/054/055 are Lightning-weak Water.
  for (const id of Object.keys(expected)) {
    const weakness = expected[id].weakness;
    const testAttackerId = weakness === '水' ? 'waterAttacker' : 'lightningAttacker';
    const energyType = weakness === '水' ? 'Water' : 'Lightning';
    const attacker = {
      cardId: testAttackerId, hp: 100, maxHp: 100, energies: [energyType],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning']
    };
    battle.o = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning']
    };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP[testAttackerId].attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' production Weakness calculation must apply the printed +20 Active bonus'
    );
  }

  console.log('A1-051–A1-055 exact Japanese print details, Fire Blast Energy discard, Hydro Pump extra-Energy threshold, player/CPU attack resolution, exact Energy payment and Water/Lightning Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
