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
  assert.ok(objectEnd > objectStart, 'embedded Japanese detail cache must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(rawDetails));

  const expected = {
    'A1-041': {
      nameJa: 'ウインディex', dex: 59, hp: 150, type: '炎', stage: '1進化',
      weakness: '水', retreat: 2, icons: ['無', '無'], isEx: true, pointValue: 2,
      energy: ['Fire', 'Fire', 'Colorless'], baseDamage: 120,
      attack: { name: 'もうかのとっしん', damage: '120', effect: 'このポケモンにも20ダメージ。', cost: { '炎': 2, '無': 1 } },
      gameplay: { cost: 'RRC', name: 'Inferno Onrush', damage: 120, effect: 'This Pokémon also does 20 damage to itself.' },
      genericEffect: { selfDamage: 20 }
    },
    'A1-042': {
      nameJa: 'ポニータ', dex: 77, hp: 60, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      energy: ['Fire'], baseDamage: 20,
      attack: { name: 'ほのお', damage: '20', effect: '', cost: { '炎': 1 } },
      gameplay: { cost: 'R', name: 'Flare', damage: 20, effect: null },
      genericEffect: null
    },
    'A1-043': {
      nameJa: 'ギャロップ', dex: 78, hp: 100, type: '炎', stage: '1進化',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      energy: ['Fire'], baseDamage: 40,
      attack: { name: 'ほのおのたてがみ', damage: '40', effect: '', cost: { '炎': 1 } },
      gameplay: { cost: 'R', name: 'Fire Mane', damage: 40, effect: null },
      genericEffect: null
    },
    'A1-044': {
      nameJa: 'ブーバー', dex: 126, hp: 80, type: '炎', stage: 'たね',
      weakness: '水', retreat: 2, icons: ['無', '無'], isEx: false,
      energy: ['Fire', 'Fire'], baseDamage: 50,
      attack: { name: 'マグマパンチ', damage: '50', effect: '', cost: { '炎': 2 } },
      gameplay: { cost: 'RR', name: 'Magma Punch', damage: 50, effect: null },
      genericEffect: null
    },
    'A1-045': {
      nameJa: 'ブースター', dex: 136, hp: 120, type: '炎', stage: '1進化',
      weakness: '水', retreat: 2, icons: ['無', '無'], isEx: false,
      energy: ['Fire', 'Colorless', 'Colorless'], baseDamage: 110,
      attack: { name: 'かえんほうしゃ', damage: '110', effect: 'このポケモンから炎エネルギーを1個トラッシュ。', cost: { '炎': 1, '無': 2 } },
      gameplay: { cost: 'RCC', name: 'Flamethrower', damage: 110, effect: 'Discard 1 [R] Energy from this Pokémon.' },
      genericEffect: { discardEnergy: 1, energyType: 'Fire' }
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese card name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, card.type, id + ' printed type');
    assert.equal(raw.stageJa, card.stage, id + ' printed stage');
    assert.equal(raw.weaknessText, card.weakness, id + ' printed Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' embedded National Pokédex value is absent');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must carry the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    assert.deepEqual(raw.abilities, [], id + ' has no printed Ability');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact Japanese attack list');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' embedded Retreat icon list is the exact legacy one-icon value');
  }

  for (const id of ['A1-041', 'A1-044', 'A1-045']) {
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat correction must be guarded against the exact previous icon list');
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
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat Energy icons');
  }

  const CARD_MAP = {
    'A1-041': { id: 'A1-041', name: 'Arcanine ex', jpName: 'ウインディex', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 150, retreat: 2, weakness: 'Water', isEx: true, pointValue: 2, attacks: [] },
    'A1-042': { id: 'A1-042', name: 'Ponyta', jpName: 'ポニータ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-043': { id: 'A1-043', name: 'Rapidash', jpName: 'ギャロップ', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 100, retreat: 1, weakness: 'Water', evolvesFrom: 'Ponyta', attacks: [] },
    'A1-044': { id: 'A1-044', name: 'Magmar', jpName: 'ブーバー', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 80, retreat: 2, weakness: 'Water', attacks: [] },
    'A1-045': { id: 'A1-045', name: 'Flareon', jpName: 'ブースター', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 120, retreat: 2, weakness: 'Water', evolvesFrom: 'Eevee', attacks: [] },
    defender: { id: 'defender', name: 'Neutral Target', jpName: '対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [{ name: 'Basic hit', cost: ['Colorless'], damage: 40, text: '', genericEffect: null }] },
    waterAttacker: { id: 'waterAttacker', name: 'Water Test', jpName: '水テスト', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Test', cost: ['Water'], damage: 40, text: '', genericEffect: null }] }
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
    const parsed = attacksFrom.call(parserContext, {
      attacks: { 1: card.gameplay }
    });
    assert.equal(parsed.length, 1, id + ' must expose exactly one production attack');
    assert.deepEqual(parsed[0].cost, parseCost.call(parserContext, card.gameplay.cost), id + ' printed Energy cost');
    assert.equal(parsed[0].damage, card.baseDamage, id + ' printed damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' must not be blocked as unsupported');
    assert.deepEqual(parsed[0].genericEffect, card.genericEffect, id + ' exact production generic effect');
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  // Explicitly preserve the printed Ponyta card face: its attack has no discard effect.
  assert.equal(expected['A1-042'].gameplay.effect, null,
    'A1-042 Ponyta has no printed Energy-discard effect');
  assert.equal(expected['A1-042'].genericEffect, null,
    'A1-042 must not receive the inaccurate Energy-discard effect found in one Japanese fan-maintained list');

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
    { Fire: { code: '炎' }, Water: { code: '水' }, Colorless: { code: '無' } }, {},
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
      cardId: 'defender', hp: 5000, maxHp: 5000, energies: ['Colorless'],
      status: null, statusEffects: [], under: [], tool: null
    };
    const own = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
    const other = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water', 'Colorless'], lastKOByOpponentAttack: null };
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
    for (const [id, card] of Object.entries(expected)) {
      for (const side of ['player', 'opp']) {
        const { attacker, defender } = setBoards(id, side);
        const data = CARD_MAP[id].attacks[0];
        const shortEnergy = attacker.energies.slice(0, data.cost.length - 1);
        assert.equal(battle.canPay({ ...attacker, energies: shortEnergy }, data.cost), false,
          id + ' must reject a payment with one fewer Energy than the printed total cost');
        assert.equal(battle.canPay(attacker, data.cost), true,
          id + ' must accept exact printed Energy payment');

        battle.attack(side, 0);
        assert.equal(defender.hp, 5000 - card.baseDamage,
          id + ' production battle.attack must apply the printed attack damage');

        if (id === 'A1-041') {
          assert.equal(attacker.hp, 130,
            id + ' Inferno Onrush must also inflict exactly 20 recoil damage');
        } else if (id === 'A1-045') {
          assert.deepEqual(attacker.energies, ['Colorless', 'Colorless'],
            id + ' Flamethrower must discard exactly one Fire Energy and keep both Colorless Energy');
        } else {
          assert.deepEqual(attacker.energies, card.energy,
            id + ' attacks must not discard or otherwise alter Energy');
        }
        assert.ok(logs.some(message => message.includes(card.attack.name)),
          id + ' battle log must use the exact Japanese attack name');
      }
    }
  } finally {
    Math.random = originalRandom;
  }

  // Production Weakness calculation: Water attacks into Fire Pokémon add 20 damage.
  for (const [id, card] of Object.entries(expected)) {
    const defender = { cardId: id, hp: card.hp, maxHp: card.hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const attacker = { cardId: 'waterAttacker', hp: 100, maxHp: 100, energies: ['Water'], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP.waterAttacker.attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Water Weakness must add 20 by the production damage calculator'
    );
  }

  // The exact A1-041 ex print must award two points when its Active Pokémon is Knocked Out.
  {
    const resolveStart = html.indexOf('\n      resolveKnockoutBatch(');
    const resolveEnd = html.indexOf('\n      checkKO(', resolveStart);
    assert.ok(resolveStart >= 0 && resolveEnd > resolveStart, 'production resolveKnockoutBatch must exist');
    const resolveSource = html.slice(resolveStart + 7, resolveEnd);
    const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
      'return ({' + resolveSource + '}).resolveKnockoutBatch;'
    )(CARD_MAP, getCardDisplayName);
    const exPokemon = { cardId: 'A1-041', hp: 0, maxHp: 150, under: [], energies: [], tool: null };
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
    const result = resolveKnockoutBatch.call(koContext, {
      attackingSide: 'opp', attackingInst: attacker, defendingInst: exPokemon, afterAttack: true
    });
    assert.equal(result, false, 'the human player must receive the Promotion choice after the KO');
    assert.equal(koContext.o.points, 2, 'Knocking Out A1-041 Arcanine ex must award exactly two points');
    assert.ok(koContext.p.discard.includes('A1-041'), 'A1-041 must move to the discard pile');
    assert.equal(koContext.p.active, null, 'Knocked Out Arcanine ex must leave the Active Spot');
    assert.equal(koContext.pendingSelfKO, true, 'the player must be prompted to promote a new Active');
  }

  console.log('A1-041–A1-045 exact-print data, A1-042 no-effect verification, two-point Arcanine ex KO, Inferno Onrush recoil, Flareon Energy discard, player/CPU attacks, and Water Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
