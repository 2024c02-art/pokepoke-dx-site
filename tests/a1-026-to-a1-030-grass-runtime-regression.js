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
    'A1-026': {
      nameJa: 'カイロス', dex: 127, hp: 90, stage: 'たね', retreat: 2,
      icons: ['無', '無'], attackName: 'ダブルホーン', damage: '50',
      effect: 'コインを2回投げ、オモテの数×50ダメージ。', cost: { '草': 2 },
      energy: ['Grass', 'Grass'], englishAttack: 'Double Horn'
    },
    'A1-027': {
      nameJa: 'モンメン', dex: 546, hp: 50, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'くっつく', damage: '10', effect: '', cost: { '無': 1 },
      energy: ['Colorless'], englishAttack: 'Attach'
    },
    'A1-028': {
      nameJa: 'エルフーン', dex: 547, hp: 80, stage: '1進化', retreat: 1,
      icons: ['無'], attackName: 'ころがりアタック', damage: '40', effect: '', cost: { '無': 1 },
      energy: ['Colorless'], englishAttack: 'Rolling Tackle'
    },
    'A1-029': {
      nameJa: 'チュリネ', dex: 548, hp: 60, stage: 'たね', retreat: 1,
      icons: ['無'], attackName: 'ちょっとすいとる', damage: '10',
      effect: 'このポケモンのHPを10回復。', cost: { '草': 1 },
      energy: ['Grass'], englishAttack: 'Blot'
    },
    'A1-030': {
      nameJa: 'ドレディア', dex: 549, hp: 100, stage: '1進化', retreat: 1,
      icons: ['無'], attackName: 'リーフサプライ', damage: '50',
      effect: '自分のエネルギーゾーンから草エネルギーを1個出し、ベンチの草ポケモンにつける。',
      cost: { '草': 2 }, energy: ['Grass', 'Grass'], englishAttack: 'Leaf Supply'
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

  assert.deepEqual(rawDetails['A1-026'].retreatEnergyIcons, ['無'],
    'Pinsir legacy embedded retreat icon count is one before correction');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-026'].replaceRetreatEnergyIconsFrom, [['無']],
    'Pinsir retreat correction must be guarded against exact previous value');
  for (const id of ['A1-026']) {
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
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat icons');
    assert.deepEqual(details[id].attacks, [{
      name: card.attackName, damage: card.damage, effect: card.effect, cost: card.cost
    }], id + ' corrected Japanese attack');
  }

  const CARD_MAP = {
    'A1-026': { id: 'A1-026', name: 'Pinsir', jpName: 'カイロス', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 90, retreat: 2, weakness: 'Fire', attacks: [] },
    'A1-027': { id: 'A1-027', name: 'Cottonee', jpName: 'モンメン', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 50, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-028': { id: 'A1-028', name: 'Whimsicott', jpName: 'エルフーン', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 80, retreat: 1, weakness: 'Fire', evolvesFrom: 'Cottonee', attacks: [] },
    'A1-029': { id: 'A1-029', name: 'Petilil', jpName: 'チュリネ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Fire', attacks: [] },
    'A1-030': { id: 'A1-030', name: 'Lilligant', jpName: 'ドレディア', category: 'Pokemon', type: 'Grass', stage: 'Stage1', hp: 100, retreat: 1, weakness: 'Fire', evolvesFrom: 'Petilil', attacks: [] },
    grassBench: { id: 'grassBench', name: 'Grass Bench', jpName: '草ベンチ', category: 'Pokemon', type: 'Grass', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Fire', attacks: [] },
    nonGrassBench: { id: 'nonGrassBench', name: 'Non-Grass Bench', jpName: '草以外のベンチ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 60, retreat: 1, weakness: 'Water', attacks: [] },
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
    'A1-026': { attacks: { 1: { cost: 'GG', name: 'Double Horn', damage: 50, effect: 'Flip 2 coins. This attack does 50 damage for each heads.' } } },
    'A1-027': { attacks: { 1: { cost: 'C', name: 'Attach', damage: 10, effect: null } } },
    'A1-028': { attacks: { 1: { cost: 'C', name: 'Rolling Tackle', damage: 40, effect: null } } },
    'A1-029': { attacks: { 1: { cost: 'G', name: 'Blot', damage: 10, effect: 'Heal 10 damage from this Pokémon.' } } },
    'A1-030': { attacks: { 1: { cost: 'GG', name: 'Leaf Supply', damage: 50, effect: 'Take a [G] Energy from your Energy Zone and attach it to 1 of your Benched [G] Pokémon.' } } }
  };
  const attackCosts = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.energy]));
  const baseDamage = { 'A1-026': 50, 'A1-027': 10, 'A1-028': 40, 'A1-029': 10, 'A1-030': 50 };
  const attackNames = Object.fromEntries(Object.entries(expected).map(([id, card]) => [id, card.attackName]));

  for (const [id, source] of Object.entries(upstream)) {
    const attacks = attacksFrom.call(parserContext, source);
    assert.equal(attacks.length, 1, id + ' must expose exactly one production attack');
    assert.deepEqual(attacks[0].cost, attackCosts[id], id + ' production parser must preserve exact Energy cost');
    assert.equal(attacks[0].damage, baseDamage[id], id + ' production parser must preserve printed base damage');
    assert.equal(attacks[0].unsupportedEffect, false, id + ' production parser must support its effect');
    if (id === 'A1-026') {
      assert.deepEqual(attacks[0].genericEffect, { coinCount: 2, coinDamagePerHeads: 50 },
        'Pinsir Double Horn must parse two coins and 50 damage per heads');
    } else if (id === 'A1-029') {
      assert.deepEqual(attacks[0].genericEffect, { selfHeal: 10 },
        'Petilil Blot must parse a 10 HP self-heal');
    } else if (id === 'A1-030') {
      assert.deepEqual(attacks[0].genericEffect, {
        attachEnergyFromZone: 1,
        attachEnergyType: 'Grass',
        attachEnergyTarget: 'bench',
        attachEnergyPokemonStage: null,
        attachEnergyPokemonType: 'Grass'
      }, 'Lilligant Leaf Supply must parse a Grass Energy attachment restricted to a Benched Grass Pokémon');
    } else {
      assert.equal(attacks[0].genericEffect, null, id + ' must not invent any additional effect');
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

  const logs = [], toasts = [], damageEvents = [];
  const ui = { toast(message) { toasts.push(String(message)); }, openSelectModal() {}, renderMiniCard(id) { return '<card>' + id + '</card>'; } };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const energyAuraCalls = [];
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
    { Grass: { code: '草' }, Colorless: { code: '無' }, Fire: { code: '炎' } }, {},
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
    nightmareAura(side, target, energyType) { energyAuraCalls.push({ side, target: target.cardId, energyType }); },
    log(message) { logs.push(String(message)); },
    showDmg(zone, amount, isWeak) { damageEvents.push({ zone, amount, isWeak }); },
    render() {},
    resolveKnockoutBatch() {},
    endTurn() {},
    attack
  };

  const setBoards = (attackerId, hp = null) => {
    const card = expected[attackerId];
    const attacker = {
      cardId: attackerId, hp: hp == null ? card.hp : hp, maxHp: card.hp,
      energies: [...card.energy], status: null, statusEffects: [], under: [], tool: null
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
    battle.phase = 'play';
    battle.actionLocked = false;
    battle.over = false;
    return { attacker, defender };
  };

  function attackDataDiagnostic() {
    return CARD_MAP['A1-030'].attacks[0]?.genericEffect || null;
  }

  const originalRandom = Math.random;
  try {
    // Ordinary attacks, Pinsir's full 0/1/2-heads range, Petilil's heal, and Lilligant's typed Bench Energy attach.
    for (const [id, card] of Object.entries(expected)) {
      const attackerHp = id === 'A1-029' ? 50 : null;
      const { attacker, defender } = setBoards(id, attackerHp);
      const attackData = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: attacker.energies.slice(0, -1) }, attackData.cost), false,
        id + ' must reject one Energy short of the printed attack cost');
      assert.equal(battle.canPay(attacker, attackData.cost), true,
        id + ' must accept the exact printed attack cost');

      if (id === 'A1-026') {
        const outcomes = [
          { random: [0.99, 0.99], damage: 0, label: '0 heads' },
          { random: [0.01, 0.99], damage: 50, label: '1 head' },
          { random: [0.01, 0.01], damage: 100, label: '2 heads' }
        ];
        for (let i = 0; i < outcomes.length; i++) {
          if (i > 0) {
            const fresh = setBoards(id);
            battle.turn++;
            Math.random = (() => {
              const values = outcomes[i].random.slice();
              return () => values.shift() ?? 0.99;
            })();
            battle.attack('player', 0);
            assert.equal(battle.o.active.hp, 1000 - outcomes[i].damage,
              'Pinsir Double Horn must deal ' + outcomes[i].damage + ' for ' + outcomes[i].label);
          } else {
            const values = outcomes[i].random.slice();
            Math.random = () => values.shift() ?? 0.99;
            battle.attack('player', 0);
            assert.equal(defender.hp, 1000 - outcomes[i].damage,
              'Pinsir Double Horn must deal 0 for 0 heads');
          }
        }
        assert.ok(logs.some(message => message.includes('コイントス！オモテ2回／2回。')),
          'Pinsir production log must record two coin flips');
      } else if (id === 'A1-029') {
        battle.attack('player', 0);
        assert.equal(defender.hp, 990,
          'Petilil Blot must deal the printed 10 damage');
        assert.equal(attacker.hp, 60,
          'Petilil Blot must heal 10 HP after damage');
        const second = setBoards(id, 58);
        battle.turn++;
        battle.attack('player', 0);
        assert.equal(second.attacker.hp, 60,
          'Petilil Blot must cap recovery at its maximum HP of 60');
      } else if (id === 'A1-030') {
        battle.p.bench = [
          { cardId: 'grassBench', hp: 60, maxHp: 60, energies: [], status: null, statusEffects: [], under: [], tool: null },
          { cardId: 'nonGrassBench', hp: 60, maxHp: 60, energies: [], status: null, statusEffects: [], under: [], tool: null }
        ];
        battle.attack('player', 0, null, { bench: 0 });
        console.log('[A1-030 Leaf Supply diagnostic] ' + JSON.stringify({
          active: battle.p.active?.cardId,
          energyTypes: battle.p.energyTypes,
          bench: battle.p.bench.map(p => ({ cardId: p.cardId, energies: p.energies, cardType: CARD_MAP[p.cardId]?.type })),
          effect: attackDataDiagnostic(),
          logs: logs.slice(-6),
          toasts
        }));
        assert.equal(defender.hp, 950,
          'Lilligant Leaf Supply must deal its printed 50 damage');
        assert.deepEqual(battle.p.bench[0].energies, ['Grass'],
          'Leaf Supply must attach one Grass Energy from the Energy Zone to the Benched Grass Pokémon');
        assert.deepEqual(battle.p.bench[1].energies, [],
          'Leaf Supply must not attach Energy to a non-Grass Benched Pokémon');
        assert.deepEqual(energyAuraCalls, [{ side: 'player', target: 'grassBench', energyType: 'Grass' }],
          'the production energy-attachment aura must run only for the selected Grass target');
      } else {
        battle.attack('player', 0);
        assert.equal(defender.hp, 1000 - baseDamage[id],
          id + ' production attack must apply the printed damage');
      }
      assert.deepEqual(battle.p.active.energies, attackCosts[id],
        id + ' must not discard attached Energy without a printed effect');
      assert.ok(logs.some(message => message.includes(attackNames[id])),
        id + ' production battle log must preserve its Japanese attack name');
    }
  } finally {
    Math.random = originalRandom;
  }

  // All five exact Japanese prints carry Fire Weakness +20.
  const fireAttacker = { cardId: 'fireAttacker', hp: 100, maxHp: 100, energies: ['Fire'], status: null, statusEffects: [], under: [], tool: null };
  for (const [id, card] of Object.entries(expected)) {
    const defender = { cardId: id, hp: card.hp, maxHp: card.hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Grass'], lastKOByOpponentAttack: null };
    battle.o = { active: fireAttacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire'], lastKOByOpponentAttack: null };
    assert.deepEqual(
      calcDamagePreview.call(battle, fireAttacker, CARD_MAP.fireAttacker.attacks[0], defender, 'opp'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' Fire Weakness +20 must be applied by the production damage calculator'
    );
  }

  console.log('A1-026/A1-027/A1-028/A1-029/A1-030 exact Japanese details, Pinsir 0/1/2 coin damage, Petilil self-heal, and Lilligant Grass Bench Energy attachment regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
