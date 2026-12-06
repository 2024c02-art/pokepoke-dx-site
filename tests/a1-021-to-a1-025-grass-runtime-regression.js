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
    'A1-021': {
      nameJa: 'タマタマ', dex: 102, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'タネばくだん', damage: '20', effect: '', cost: { '草': 1 },
      energy: ['Grass'], englishAttack: 'Seed Bomb'
    },
    'A1-022': {
      nameJa: 'ナッシー', dex: 103, hp: 130, stage: '1進化', retreat: 3,
      icons: ['無', '無', '無'], attackName: 'ふみつけ', damage: '30',
      effect: 'コインを1回投げオモテなら、30ダメージ追加。', cost: { '草': 1 },
      energy: ['Grass'], englishAttack: 'Stomp'
    },
    'A1-023': {
      nameJa: 'ナッシーex', dex: 103, hp: 160, stage: '1進化', retreat: 3,
      icons: ['無', '無', '無'], attackName: 'トロピカルスイング', damage: '40',
      effect: 'コインを1回投げオモテなら、40ダメージ追加。', cost: { '草': 1 },
      energy: ['Grass'], englishAttack: 'Tropical Swing'
    },
    'A1-024': {
      nameJa: 'モンジャラ', dex: 114, hp: 80, stage: 'たね', retreat: 2,
      icons: ['無', '無'], attackName: 'すいとる', damage: '40',
      effect: 'このポケモンのHPを10回復。', cost: { '草': 1, '無': 1 },
      energy: ['Grass', 'Colorless'], englishAttack: 'Absorb'
    },
    'A1-025': {
      nameJa: 'ストライク', dex: 123, hp: 70, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'するどいカマ', damage: '30', effect: '', cost: { '草': 1 },
      energy: ['Grass'], englishAttack: 'Sharp Scythe'
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' Japanese name');
    assert.equal(raw.hp, card.hp, id + ' printed HP');
    assert.equal(raw.typeJa, '草', id + ' printed Grass type');
    assert.equal(raw.stageJa, card.stage, id + ' printed evolution stage');
    assert.equal(raw.weaknessText, '炎', id + ' printed Fire Weakness');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' legacy National Pokédex number is missing');
    assert.deepEqual(raw.attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' exact Japanese attack record');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  for (const id of ['A1-022', 'A1-023', 'A1-024']) {
    assert.deepEqual(rawDetails[id].retreatEnergyIcons, ['無'],
      id + ' previous Retreat icon cache value');
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat icon correction must be guarded against its exact prior value');
  }

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat icons');
    assert.deepEqual(details[id].attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' corrected Japanese attack');
  }
  for (const id of ['A1-022', 'A1-023', 'A1-024']) {
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject an unreviewed previous Retreat value');
  }

  const CARD_MAP = {
    'A1-021': { id: 'A1-021', name: 'Exeggcute', jpName: 'タマタマ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 50, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-022': { id: 'A1-022', name: 'Exeggutor', jpName: 'ナッシー', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 130, retreat: 3, weakness: 'Fire', evolvesFrom: 'Exeggcute', attacks: [] },
    'A1-023': { id: 'A1-023', name: 'Exeggutor ex', jpName: 'ナッシーex', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 160, retreat: 3, weakness: 'Fire', evolvesFrom: 'Exeggcute', isEx: true, attacks: [] },
    'A1-024': { id: 'A1-024', name: 'Tangela', jpName: 'モンジャラ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 80, retreat: 2, weakness: 'Fire', attacks: [] },
    'A1-025': { id: 'A1-025', name: 'Scyther', jpName: 'ストライク', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 70, retreat: 1, weakness: 'Fire', attacks: [] },
    neutralTarget: {
      id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象',
      category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 1000, retreat: 1, weakness: 'None',
      attacks: [{ name: 'Test Attack', cost: ['Colorless'], damage: 10, text: '', genericEffect: null }]
    },
    fireAttacker: {
      id: 'fireAttacker', name: 'Fire Test', jpName: '炎の攻撃テスト',
      category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 100, weakness: 'None',
      attacks: [{ name: 'Fire Test', cost: ['Fire'], damage: 40, text: '', genericEffect: null }]
    }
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
    'A1-021': { attacks: { 1: { cost: 'G', name: 'Seed Bomb', damage: 20, effect: null } } },
    'A1-022': { attacks: { 1: { cost: 'G', name: 'Stomp', damage: 30, effect: 'Flip a coin. If heads, this attack does 30 more damage.' } } },
    'A1-023': { attacks: { 1: { cost: 'G', name: 'Tropical Swing', damage: 40, effect: 'Flip a coin. If heads, this attack does 40 more damage.' } } },
    'A1-024': { attacks: { 1: { cost: 'GC', name: 'Absorb', damage: 40, effect: 'Heal 10 damage from this Pokémon.' } } },
    'A1-025': { attacks: { 1: { cost: 'G', name: 'Sharp Scythe', damage: 30, effect: null } } }
  };
  const attackCosts = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.energy]));
  const attackDamage = { 'A1-021': 20, 'A1-022': 30, 'A1-023': 40, 'A1-024': 40, 'A1-025': 30 };
  const attackNames = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.attackName]));
  const parsedEffects = {};

  for (const [id, source] of Object.entries(upstream)) {
    const attacks = attacksFrom.call(parserContext, source);
    assert.equal(attacks.length, 1, id + ' must expose exactly one production attack');
    assert.deepEqual(attacks[0].cost, attackCosts[id], id + ' production parser must preserve exact Energy cost');
    assert.equal(attacks[0].damage, attackDamage[id], id + ' production parser must preserve base damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' printed attack effect must be supported');
    assert.equal(attacks[0].name, source.attacks[1].name, id + ' upstream attack identity');
    parsedEffects[id] = attacks[0].genericEffect;
    if (id === 'A1-022') {
      assert.deepEqual(attacks[0].genericEffect, { coinCount: 1, coinBonusDamage: 30 },
        'Exeggutor Stomp must parse one coin and +30 damage on heads');
    } else if (id === 'A1-023') {
      assert.deepEqual(attacks[0].genericEffect, { coinCount: 1, coinBonusDamage: 40 },
        'Exeggutor ex Tropical Swing must parse one coin and +40 damage on heads');
    } else if (id === 'A1-024') {
      assert.deepEqual(attacks[0].genericEffect, { selfHeal: 10 },
        'Tangela Absorb must parse its 10 HP self-heal');
    } else {
      assert.equal(attacks[0].genericEffect, null, id + ' must not invent an extra effect');
    }
    CARD_MAP[id].attacks = attacks.map(attack => ({ ...attack, jpName: attackNames[id] }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP', 'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;')(CARD_MAP);
  const attackDamageAfterDefenses = new Function('CARD_MAP', 'return ({' + method('attackDamageAfterDefenses') + '}).attackDamageAfterDefenses;')(CARD_MAP);
  const attackDamageWithActiveWeakness = new Function('CARD_MAP', 'return ({' + method('attackDamageWithActiveWeakness') + '}).attackDamageWithActiveWeakness;')(CARD_MAP);
  const isAttackProtected = new Function('return ({' + method('isAttackProtected') + '}).isAttackProtected;')();
  const preventFirstAttackDamage = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('preventFirstAttackDamage') + '}).preventFirstAttackDamage;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const toasts = [], logs = [], damageEvents = [];
  const ui = { toast(message) { toasts.push(String(message)); }, openSelectModal() {} };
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
    {}, {}, value => String(value ?? ''), () => {}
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

  const originalRandom = Math.random;
  try {
    // One exact payment, one-short rejection, and full production resolution for each attack.
    for (const [id, card] of Object.entries(expected)) {
      const attackerHp = id === 'A1-024' ? 65 : card.hp;
      const attacker = {
        cardId: id, hp: attackerHp, maxHp: card.hp, energies: [...card.energy],
        status: null, statusEffects: [], under: [], tool: null
      };
      const defender = {
        cardId: 'neutralTarget', hp: 1000, maxHp: 1000, energies: [],
        status: null, statusEffects: [], under: [], tool: null
      };
      battle.p = {
        active: attacker, bench: [], hand: [], deck: [], discard: [],
        points: 0, dmgBonus: 0, energyTypes: ['Grass', 'Colorless', 'Fire'],
        lastKOByOpponentAttack: null
      };
      battle.o = {
        active: defender, bench: [], hand: [], deck: [], discard: [],
        points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null
      };
      battle.currentSide = 'player';
      const attackData = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: attacker.energies.slice(0, -1) }, attackData.cost), false,
        id + ' must reject an Energy pool one short of the printed attack cost');
      assert.equal(battle.canPay(attacker, attackData.cost), true,
        id + ' must accept the exact printed attack cost');

      if (id === 'A1-022' || id === 'A1-023') {
        // Tails: only the printed base damage is applied.
        Math.random = () => 0.99;
        battle.attack('player', 0);
        assert.equal(defender.hp, 1000 - attackDamage[id],
          id + ' coin tails must leave only the printed base damage');
        // Heads: the printed coin bonus is added by the production resolver.
        defender.hp = 1000;
        battle.currentSide = 'player';
        battle.turn++;
        battle.p.retreated = false;
        Math.random = () => 0.01;
        battle.attack('player', 0);
        const bonus = id === 'A1-022' ? 30 : 40;
        assert.equal(defender.hp, 1000 - attackDamage[id] - bonus,
          id + ' coin heads must add the exact printed bonus damage');
        assert.ok(logs.some(message => message.includes('コイントス！オモテ1回／1回。')),
          id + ' production log must record the coin result');
      } else {
        battle.attack('player', 0);
        assert.equal(defender.hp, 1000 - attackDamage[id],
          id + ' production attack resolver must apply the printed damage');
      }
      assert.deepEqual(attacker.energies, attackCosts[id],
        id + ' must not discard attached Energy without a printed effect');
      assert.ok(logs.some(message => message.includes(attackNames[id])),
        id + ' production log must preserve its Japanese attack name');

      if (id === 'A1-024') {
        assert.equal(attacker.hp, 75,
          'Tangela Absorb must heal the damaged attacker by exactly 10 HP after dealing 40');
        attacker.hp = 78;
        defender.hp = 1000;
        battle.currentSide = 'player';
        battle.turn++;
        battle.p.retreated = false;
        battle.attack('player', 0);
        assert.equal(attacker.hp, 80,
          'Tangela Absorb must stop at the printed 80 HP maximum and never over-heal');
      }
    }
  } finally {
    Math.random = originalRandom;
  }

  // All five exact prints carry Fire Weakness +20 in the production damage calculator.
  const fireAttacker = { cardId: 'fireAttacker', hp: 100, maxHp: 100, energies: ['Fire'], status: null, statusEffects: [], under: [], tool: null };
  for (const [id, card] of Object.entries(expected)) {
    const defender = { cardId: id, hp: card.hp, maxHp: card.hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass'], lastKOByOpponentAttack: null };
    battle.o = { active: fireAttacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null };
    assert.deepEqual(
      calcDamagePreview.call(battle, fireAttacker, CARD_MAP.fireAttacker.attacks[0], defender, 'opp'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Fire Weakness +20 must be applied to Active damage'
    );
  }

  console.log('A1-021/A1-022/A1-023/A1-024/A1-025 exact Japanese details, coin damage, self-heal, and production attack regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
