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
  const { patchCoinEnergyAttachment } = await import('../functions/coin-energy-attachment.mjs');
  const { patchMoltresThreeCoinEnergyDistribution } = await import('../functions/moltres-three-coin-energy-distribution.mjs');

  let html = patchWeaknessPreview(fs.readFileSync('index.html', 'utf8'));
  html = patchAttackEffectInitializationOrder(html);
  html = patchCoinEnergyAttachment(html);
  html = patchMoltresThreeCoinEnergyDistribution(html);
  assert.match(html, /Moltres ex three-coin Bench Energy distribution patch v1/);
  assert.equal(patchMoltresThreeCoinEnergyDistribution(html), html,
    'the new Moltres effect patch must be idempotent');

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
  assert.ok(objectEnd > objectStart, 'embedded Japanese card detail cache must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-046': {
      nameJa: 'ファイヤー', dex: 146, hp: 100, type: '炎', stage: 'たね',
      weakness: '雷', retreat: 1, icons: ['無'], isEx: false,
      attacks: [{ name: 'ゴッドバード', damage: '130', effect: 'コインを1回投げウラなら、このワザは失敗。', cost: { '炎': 1, '無': 2 } }],
      gameplay: [{ name: 'Sky Attack', cost: 'RCC', damage: 130, effect: 'Flip a coin. If tails, this attack does nothing.' }]
    },
    'A1-047': {
      nameJa: 'ファイヤーex', dex: 146, hp: 140, type: '炎', stage: 'たね',
      weakness: '雷', retreat: 2, icons: ['無', '無'], isEx: true,
      attacks: [
        { name: 'れっかのまい', damage: '', effect: 'コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。', cost: { '炎': 1 } },
        { name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 1, '無': 2 } }
      ],
      gameplay: [
        { name: 'Inferno Dance', cost: 'R', damage: null, effect: 'Flip 3 coins. Take an amount of [R] Energy from your Energy Zone equal to the number of heads and attach it to your Benched [R] Pokémon in any way you like.' },
        { name: 'Heat Blast', cost: 'RCC', damage: 70, effect: null }
      ]
    },
    'A1-048': {
      nameJa: 'クイタラン', dex: 631, hp: 80, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      attacks: [{ name: 'かえん', damage: '30', effect: '', cost: { '炎': 1 } }],
      gameplay: [{ name: 'Combustion', cost: 'R', damage: 30, effect: null }]
    },
    'A1-049': {
      nameJa: 'ヤトウモリ', dex: 757, hp: 60, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      attacks: [{ name: 'ひっかく', damage: '20', effect: '', cost: { '炎': 1 } }],
      gameplay: [{ name: 'Scratch', cost: 'R', damage: 20, effect: null }]
    },
    'A1-050': {
      nameJa: 'エンニュート', dex: 758, hp: 90, type: '炎', stage: '1進化',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      attacks: [{ name: 'ほのおのツメ', damage: '60', effect: '', cost: { '炎': 1, '無': 1 } }],
      gameplay: [{ name: 'Fire Claws', cost: 'RC', damage: 60, effect: null }]
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese name');
    assert.equal(raw.hp, card.hp, id + ' exact HP');
    assert.equal(raw.typeJa, card.type, id + ' exact type');
    assert.equal(raw.stageJa, card.stage, id + ' exact Stage');
    assert.equal(raw.weaknessText, card.weakness, id + ' exact Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' exact Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' must not inherit an unverified embedded Dex number');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must use the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    assert.deepEqual(raw.abilities, [], id + ' must have no printed Ability');
    if (id === 'A1-047') {
      assert.deepEqual(raw.attacks, japaneseCardDetailFieldPatches[id].replaceAttackListFrom,
        'Moltres ex correction must be guarded by its exact legacy reversed attack list and 0-damage label');
      assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
        'Moltres ex Retreat icon change must guard the exact previous one-icon record');
    } else {
      assert.deepEqual(raw.attacks, card.attacks, id + ' exact Japanese attack list');
    }
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' embedded Retreat icons must match the exact legacy record');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat Energy icons');
    assert.deepEqual(details[id].attacks, card.attacks, id + ' exact Japanese attack order and damage labels');
  }

  // A1-047's exact Japanese print places Inferno Dance first and Heat Blast second.
  assert.equal(details['A1-047'].attacks[0].damage, '',
    'れっかのまい is an effect-only attack; it must not display damage 0');
  assert.equal(details['A1-047'].attacks[1].name, 'ヒートブラスト',
    'ヒートブラスト must follow れっかのまい in the printed order');

  const CARD_MAP = {
    'A1-046': { id: 'A1-046', name: 'Moltres', jpName: 'ファイヤー', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 100, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-047': { id: 'A1-047', name: 'Moltres ex', jpName: 'ファイヤーex', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 140, retreat: 2, weakness: 'Lightning', isEx: true, pointValue: 2, attacks: [] },
    'A1-048': { id: 'A1-048', name: 'Heatmor', jpName: 'クイタラン', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 80, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-049': { id: 'A1-049', name: 'Salandit', jpName: 'ヤトウモリ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-050': { id: 'A1-050', name: 'Salazzle', jpName: 'エンニュート', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 90, retreat: 1, weakness: 'Water', evolvesFrom: 'Salandit', attacks: [] },
    fireBenchA: { id: 'fireBenchA', name: 'Fire Bench A', jpName: 'ポニータ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
    fireBenchB: { id: 'fireBenchB', name: 'Fire Bench B', jpName: 'ギャロップ', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 100, retreat: 1, weakness: 'Water', attacks: [] },
    waterBench: { id: 'waterBench', name: 'Water Bench', jpName: 'ゼニガメ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Lightning', attacks: [] },
    defender: { id: 'defender', name: 'Neutral Target', jpName: '対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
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

  const expectedEffects = {
    'A1-046': { coinCount: 1, coinFailDamageZero: true },
    'A1-047': {
      coinCount: 3,
      coinAttachEnergyDistributionFromZonePerHeads: true,
      attachEnergyType: 'Fire',
      attachEnergyPokemonType: 'Fire'
    },
    'A1-048': null,
    'A1-049': null,
    'A1-050': null
  };
  const sourceAttacks = {};
  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, {
      attacks: Object.fromEntries(card.gameplay.map((attack, index) => [index + 1, attack]))
    });
    assert.equal(parsed.length, card.gameplay.length, id + ' production parser attack count');
    parsed.forEach((attack, index) => {
      const source = card.gameplay[index];
      assert.deepEqual(attack.cost, parseCost.call(parserContext, source.cost), id + ' exact Energy cost');
      assert.equal(attack.damage, Number(source.damage) || 0, id + ' exact printed damage');
      assert.equal(attack.unsupportedEffect, false, id + ' effect must not be classified unsupported');
    });
    if (id === 'A1-046') assert.deepEqual(parsed[0].genericEffect, expectedEffects[id]);
    if (id === 'A1-047') {
      assert.deepEqual(parsed[0].genericEffect, expectedEffects[id],
        'れっかのまい must parse as a three-coin Energy allocation effect');
      assert.deepEqual(parsed[1].genericEffect, null, 'ヒートブラスト has no extra effect');
    }
    if (!['A1-046', 'A1-047'].includes(id)) {
      assert.deepEqual(parsed[0].genericEffect, null, id + ' must have no extra generic effect');
    }
    sourceAttacks[id] = parsed.map((attack, index) => ({
      ...attack,
      jpName: card.attacks[index]?.name || card.attacks[0].name
    }));
    CARD_MAP[id].attacks = sourceAttacks[id];
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP', 'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP', 'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const logs = [], toasts = [], damageEvents = [], modals = [];
  let mockInputs = [];
  const ui = {
    toast(message) { toasts.push(String(message)); },
    openSelectModal(title, body, mode) { modals.push({ title: String(title), body: String(body), mode }); },
    closeSelectModal() { this.closeCount = (this.closeCount || 0) + 1; },
    renderMiniCard(id) { return '<card>' + id + '</card>'; }
  };
  const document = {
    getElementById() { return null; },
    querySelectorAll(selector) {
      assert.equal(selector, 'input[data-moltres-energy-count]');
      return mockInputs;
    }
  };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack must exist');
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
  )(
    CARD_MAP, ui, document, getCardDisplayName, getCardDisplayAttackName,
    { triggerAttackVfx() {} }, { attack() {}, superEffective() {}, draw() {}, energy() {} },
    { Fire: { code: '炎' }, Water: { code: '水' }, Lightning: { code: '雷' }, Colorless: { code: '無' } }, {},
    value => String(value ?? ''), () => {}
  );
  const resolveChoice = new Function('CARD_MAP', 'ui', 'document',
    'return ({' + method('resolveMoltresEnergyDistributionChoice') + '}).resolveMoltresEnergyDistributionChoice;'
  )(CARD_MAP, ui, document);
  const canPayFn = canPay;
  const calcFn = calcDamagePreview;
  const defensesFn = attackDamageAfterDefenses;
  const weaknessFn = attackDamageWithActiveWeakness;
  const protectionFn = isAttackProtected;
  const preventionFn = preventFirstAttackDamage;

  const battle = {
    p: null, o: null, turn: 4, sessionId: 7, over: false, actionLocked: false,
    phase: 'play', currentSide: 'player', pendingSelfKO: false, isOnlineP2P: false,
    isFirstTurnFor() { return false; },
    hasPokemonNamed() { return false; },
    canPay(...args) { return canPayFn.call(this, ...args); },
    calcDamagePreview(...args) { return calcFn.call(this, ...args); },
    attackDamageAfterDefenses(...args) { return defensesFn.call(this, ...args); },
    attackDamageWithActiveWeakness(...args) { return weaknessFn.call(this, ...args); },
    isAttackProtected(...args) { return protectionFn.call(this, ...args); },
    preventFirstAttackDamage(...args) { return preventionFn.call(this, ...args); },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    nightmareAura() {},
    attack,
    resolveMoltresEnergyDistributionChoice: resolveChoice
  };

  function setBoards(id, side = 'player', benchIds = []) {
    const card = expected[id];
    const attacker = {
      cardId: id, hp: card.hp, maxHp: card.hp, energies: id === 'A1-050' ? ['Fire', 'Colorless'] : id === 'A1-047' ? ['Fire', 'Colorless', 'Colorless'] : ['Fire'],
      status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'defender', hp: 5000, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const bench = benchIds.map(cardId => ({
      cardId, hp: CARD_MAP[cardId].hp, maxHp: CARD_MAP[cardId].hp, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    }));
    const own = { active: attacker, bench, hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
    const other = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.phase = 'play';
    battle.actionLocked = false;
    battle.over = false;
    battle.turn = 4;
    battle.pendingAttackChoice = null;
    return { attacker, defender, bench: own.bench };
  }

  // A1-046's printed coin-tails clause must fail the whole 130-damage attack.
  {
    const { attacker, defender } = setBoards('A1-046');
    attacker.energies = ['Fire', 'Colorless', 'Colorless'];
    const originalRandom = Math.random;
    try {
      Math.random = () => 0.99;
      battle.attack('player', 0);
      assert.equal(defender.hp, 5000, 'A1-046 tails must deal no damage');
      Math.random = () => 0.01;
      setBoards('A1-046');
      const second = battle.p.active;
      second.energies = ['Fire', 'Colorless', 'Colorless'];
      battle.attack('player', 0);
      assert.equal(battle.o.active.hp, 5000 - 130, 'A1-046 heads must deal 130 damage');
    } finally {
      Math.random = originalRandom;
    }
  }

  // A1-047: 2 heads are allocated 1+1 across two Benched Fire Pokémon; no Water Bench can be selected.
  {
    const { attacker, defender, bench } = setBoards('A1-047', 'player', ['fireBenchA', 'waterBench', 'fireBenchB']);
    attacker.energies = ['Fire'];
    assert.equal(battle.canPay(attacker, CARD_MAP['A1-047'].attacks[0].cost), true,
      'Inferno Dance must accept its printed single-Fire cost');
    const originalRandom = Math.random;
    let randomCalls = 0;
    try {
      Math.random = () => { randomCalls++; return randomCalls <= 2 ? 0.1 : 0.9; };
      battle.attack('player', 0);
    } finally {
      Math.random = originalRandom;
    }
    assert.equal(randomCalls, 3, 'Inferno Dance must roll exactly three coins');
    assert.equal(battle.actionLocked, true, 'the player must choose an Energy allocation after the coin toss');
    assert.equal(battle.pendingAttackChoice.coinHeads, 2);
    assert.equal(modals.length, 1);
    assert.match(modals[0].title, /炎エネルギー2個/);
    assert.match(modals[0].body, /data-moltres-energy-count="0"/);
    assert.match(modals[0].body, /data-moltres-energy-count="2"/);
    assert.doesNotMatch(modals[0].body, /data-moltres-energy-count="1"/,
      'Water Pokémon must not appear in the allocation modal');
    assert.deepEqual(bench.map(p => p.energies), [[], [], []],
      'Energy must not attach before the player confirms the allocation');

    mockInputs = [
      { value: '1', getAttribute(name) { return name === 'data-moltres-energy-count' ? '0' : null; } },
      { value: '1', getAttribute(name) { return name === 'data-moltres-energy-count' ? '2' : null; } }
    ];
    resolveChoice.call(battle);
    assert.deepEqual(bench.map(p => p.energies), [['Fire'], [], ['Fire']],
      'the two heads must be allocated to the two selected Fire Pokémon');
    assert.equal(randomCalls, 3,
      'resuming after the allocation modal must reuse the original three coin outcomes');
    assert.equal(battle.actionLocked, false);
    assert.equal(battle.pendingAttackChoice, null);
    assert.equal(battle.o.active.hp, 5000,
      'Inferno Dance itself is an effect-only attack and must not damage the opponent');
    assert.equal(ui.closeCount, 1);
  }

  // Tails-only Inferno Dance attaches nothing and opens no allocation chooser.
  {
    const { attacker, bench } = setBoards('A1-047', 'player', ['fireBenchA', 'fireBenchB']);
    attacker.energies = ['Fire'];
    const originalRandom = Math.random;
    try {
      Math.random = () => 0.99;
      battle.attack('player', 0);
    } finally {
      Math.random = originalRandom;
    }
    assert.equal(battle.actionLocked, false);
    assert.deepEqual(bench.map(p => p.energies), [[], []]);
    assert.equal(battle.pendingAttackChoice, null);
  }

  // The CPU may allocate all heads-worth to one Fire Bench Pokémon.
  {
    const { attacker, bench } = setBoards('A1-047', 'opp', ['fireBenchA', 'fireBenchB']);
    attacker.energies = ['Fire'];
    const originalRandom = Math.random;
    try {
      Math.random = () => 0.1;
      battle.attack('opp', 0);
    } finally {
      Math.random = originalRandom;
    }
    assert.deepEqual(bench.map(p => p.energies), [['Fire', 'Fire', 'Fire'], []],
      'CPU should attach all three heads-worth to one eligible Fire Pokémon');
  }

  // A1-047's second printed attack, Heat Blast, must remain separately playable for both sides.
  for (const side of ['player', 'opp']) {
    const { attacker, defender } = setBoards('A1-047', side);
    attacker.energies = ['Fire', 'Colorless', 'Colorless'];
    const data = CARD_MAP['A1-047'].attacks[1];
    assert.deepEqual(data.cost, ['Fire', 'Colorless', 'Colorless']);
    assert.equal(battle.canPay(attacker, data.cost), true,
      'Moltres ex Heat Blast must accept Fire + two Colorless Energy');
    battle.attack(side, 1);
    assert.equal(defender.hp, 4930,
      'Moltres ex Heat Blast must deal 70 in the player and CPU production resolvers');
  }

  // A1-047 ex Knock Out still awards exactly two points through the production KO resolver.
  {
    const resolveStart = html.indexOf('\n      resolveKnockoutBatch(');
    const resolveEnd = html.indexOf('\n      checkKO(', resolveStart);
    assert.ok(resolveStart >= 0 && resolveEnd > resolveStart);
    const resolveSource = html.slice(resolveStart + 7, resolveEnd);
    const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
      'return ({' + resolveSource + '}).resolveKnockoutBatch;'
    )(CARD_MAP, getCardDisplayName);
    const exPokemon = { cardId: 'A1-047', hp: 0, maxHp: 140, under: [], energies: [], tool: null };
    const backup = { cardId: 'defender', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
    const attacker = { cardId: 'defender', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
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
      'Knocking Out A1-047 Moltres ex must award two points');
  }

  // The three simpler A1 Fire prints resolve their exact damage in player and CPU production attackers.
  for (const id of ['A1-048', 'A1-049', 'A1-050']) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side);
      const data = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay(attacker, data.cost), true, id + ' exact printed cost is payable');
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - expected[id].gameplay[0].damage,
        id + ' production attack must apply printed damage for ' + side);
    }
  }

  // Moltres prints have Lightning Weakness; the other three prints have Water Weakness.
  for (const id of Object.keys(expected)) {
    const weaknessType = expected[id].weakness;
    const attackerId = weaknessType === '雷' ? 'lightningAttacker' : 'waterAttacker';
    const energyType = weaknessType === '雷' ? 'Lightning' : 'Water';
    const defender = { cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const attacker = { cardId: attackerId, hp: 100, maxHp: 100, energies: [energyType], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Lightning'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Lightning'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP[attackerId].attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' exact printed Weakness must add 20 with the production damage calculator'
    );
  }

  console.log('A1-046–A1-050 exact print data, Moltres coin attack, arbitrary Benched Fire Energy allocation, Moltres ex Knock Out, A1-046 attack failure, player/CPU attacks, and Fire Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
