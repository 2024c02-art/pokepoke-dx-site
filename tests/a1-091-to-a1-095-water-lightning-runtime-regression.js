'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const { patchWeaknessPreview } = await import('../functions/weakness-preview.mjs');
  const { patchTeamRocketBonus } = await import('../functions/team-rocket-bonus.mjs');
  const { patchRandomActiveEvolution } = await import('../functions/random-active-evolution.mjs');
  const { patchTargetedAttackHeal } = await import('../functions/targeted-attack-heal.mjs');
  const { patchIgnoreActiveDefendingEffects } = await import('../functions/ignore-active-defending-effects.mjs');
  const { patchEnergyBlender } = await import('../functions/energy-blender.mjs');
  const { patchBattleAttackAvailability } = await import('../functions/battle-attack-availability.mjs');
  const { patchBattleAttackState } = await import('../functions/battle-attack-state.mjs');

  const source = fs.readFileSync('index.html', 'utf8');
  const beforeDefending = patchTargetedAttackHeal(
    patchRandomActiveEvolution(patchTeamRocketBonus(patchWeaknessPreview(source)))
  );
  const html = patchBattleAttackState(
    patchBattleAttackAvailability(
      patchEnergyBlender(patchIgnoreActiveDefendingEffects(beforeDefending))
    )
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
    'A1-091': {
      nameJa: 'ハギギシリ', dex: 779, hp: 90, rawHp: 70,
      typeJa: '水', type: 'Water', weaknessText: '雷', weakness: 'Lightning',
      stage: 'たね', retreat: 1,
      attack: {
        name: 'きずをえぐる', damage: '10',
        effect: '相手のバトルポケモンがダメージを受けているなら、60ダメージ追加。',
        cost: { '水': 1, '無': 1 }
      },
      gameplay: {
        name: 'Second Strike', cost: 'WC', damage: 10,
        effect: "If your opponent's Active Pokémon has damage on it, this attack does 60 more damage."
      },
      energy: ['Water', 'Colorless']
    },
    'A1-092': {
      nameJa: 'ユキハミ', dex: 872, hp: 50,
      typeJa: '水', type: 'Water', weaknessText: '鋼', weakness: 'Metal',
      stage: 'たね', retreat: 1,
      attack: { name: 'ぶつかる', damage: '10', effect: '', cost: { '無': 1 } },
      gameplay: { name: 'Ram', cost: 'C', damage: 10, effect: null },
      energy: ['Colorless']
    },
    'A1-093': {
      nameJa: 'モスノウ', dex: 873, hp: 90,
      typeJa: '水', type: 'Water', weaknessText: '鋼', weakness: 'Metal',
      stage: '1進化', retreat: 1,
      attack: {
        name: 'こなゆき', damage: '40',
        effect: '相手のバトルポケモンをねむりにする。',
        cost: { '水': 1, '無': 1 }
      },
      gameplay: {
        name: 'Powder Snow', cost: 'WC', damage: 40,
        effect: "Your opponent's Active Pokémon is now Asleep."
      },
      energy: ['Water', 'Colorless']
    },
    'A1-094': {
      nameJa: 'ピカチュウ', dex: 25, hp: 60,
      typeJa: '雷', type: 'Lightning', weaknessText: '闘', weakness: 'Fighting',
      stage: 'たね', retreat: 1,
      attack: { name: 'かじる', damage: '20', effect: '', cost: { '雷': 1 } },
      gameplay: { name: 'Gnaw', cost: 'L', damage: 20, effect: null },
      energy: ['Lightning']
    },
    'A1-095': {
      nameJa: 'ライチュウ', dex: 26, hp: 100,
      typeJa: '雷', type: 'Lightning', weaknessText: '闘', weakness: 'Fighting',
      stage: '1進化', retreat: 1,
      attack: {
        name: '10まんボルト', damage: '140',
        effect: 'このポケモンからエネルギーをすべてトラッシュ。',
        cost: { '雷': 3 }
      },
      gameplay: {
        name: 'Thunderbolt', cost: 'LLL', damage: 140,
        effect: 'Discard all Energy from this Pokémon.'
      },
      energy: ['Lightning', 'Lightning', 'Lightning']
    }
  };

  for (const [id, card] of Object.entries(expected)) {
    const raw = rawDetails[id];
    assert.ok(raw && raw.identityVerified, id + ' exact Japanese print identity');
    assert.equal(raw.nameJa, card.nameJa, id + ' exact Japanese card name');
    assert.equal(raw.hp, card.rawHp ?? card.hp, id + ' source HP value');
    assert.equal(raw.typeJa, card.typeJa, id + ' exact printed type');
    assert.equal(raw.stageJa, card.stage, id + ' exact printed evolution stage');
    assert.equal(raw.weaknessText, card.weaknessText, id + ' exact printed Weakness type');
    assert.equal(raw.retreatCost, card.retreat, id + ' printed Retreat Cost');
    assert.equal(raw.nationalDexNumber, null, id + ' previous embedded National Pokédex number');
    assert.deepEqual(raw.retreatEnergyIcons, ['無'], id + ' printed single Retreat icon');
    assert.deepEqual(raw.attacks, [card.attack], id + ' exact printed Japanese attack data');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' verified National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' printed Weakness modifier');
  }

  assert.deepEqual(japaneseCardDetailFieldPatches['A1-091'].replaceHpFrom, [70],
    'A1-091 must permit replacing only the exact incorrect embedded HP 70');
  assert.equal(japaneseCardDetailFieldPatches['A1-091'].hp, 90,
    'A1-091 must be corrected to the confirmed printed HP 90');

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].hp, card.hp, id + ' final printed HP');
    assert.equal(details[id].weaknessValue, '+20', id + ' printed Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, ['無'], id + ' printed Retreat icons');
    assert.deepEqual(details[id].attacks, [card.attack], id + ' exact Japanese attack after patch');
  }
  const conflictingDetails = JSON.parse(JSON.stringify(rawDetails));
  conflictingDetails['A1-091'].hp = 80;
  assert.throws(
    () => applyJapaneseCardDetailFieldPatches(conflictingDetails),
    /conflicting HP value for A1-091/i,
    'A1-091 HP correction must reject any unexpected old HP, rather than overwrite blindly'
  );

  const parseCost = new Function('return ({' + method('parseCost') + '}).parseCost;')();
  const parseGenericEffect = new Function('return ({' + method('parseGenericEffect') + '}).parseGenericEffect;')();
  const attacksFrom = new Function('return ({' + method('attacksFrom') + '}).attacksFrom;')();
  const parserContext = {
    energyMap: { W: 'Water', C: 'Colorless', L: 'Lightning' },
    energyEffectType(code) {
      return ({ W: 'Water', C: 'Colorless', L: 'Lightning' })[String(code || '').toUpperCase()] || null;
    },
    parseCost(code) { return parseCost.call(this, code); },
    parseGenericEffect(text) { return parseGenericEffect.call(this, text); }
  };

  const CARD_MAP = {
    'A1-091': { id: 'A1-091', name: 'Bruxish', jpName: 'ハギギシリ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 90, maxHp: 90, retreat: 1, weakness: 'Lightning', attacks: [] },
    'A1-092': { id: 'A1-092', name: 'Snom', jpName: 'ユキハミ', category: 'Pokemon', type: 'Water', stage: 'Basic', hp: 50, maxHp: 50, retreat: 1, weakness: 'Metal', attacks: [] },
    'A1-093': { id: 'A1-093', name: 'Frosmoth', jpName: 'モスノウ', category: 'Pokemon', type: 'Water', stage: 'Stage1', hp: 90, maxHp: 90, retreat: 1, weakness: 'Metal', attacks: [] },
    'A1-094': { id: 'A1-094', name: 'Pikachu', jpName: 'ピカチュウ', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 60, maxHp: 60, retreat: 1, weakness: 'Fighting', attacks: [] },
    'A1-095': { id: 'A1-095', name: 'Raichu', jpName: 'ライチュウ', category: 'Pokemon', type: 'Lightning', stage: 'Stage1', hp: 100, maxHp: 100, retreat: 1, weakness: 'Fighting', attacks: [] },
    neutralTarget: { id: 'neutralTarget', name: 'Neutral Target', jpName: '弱点なしの対象', category: 'Pokemon', type: 'Colorless', stage: 'Basic', hp: 5000, maxHp: 5000, retreat: 1, weakness: 'None', attacks: [] },
    lightningAttacker: { id: 'lightningAttacker', name: 'Lightning Test', jpName: '雷テスト', category: 'Pokemon', type: 'Lightning', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Lightning Test', cost: ['Lightning'], damage: 40, text: '', genericEffect: null }] },
    metalAttacker: { id: 'metalAttacker', name: 'Metal Test', jpName: '鋼テスト', category: 'Pokemon', type: 'Metal', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Metal Test', cost: ['Metal'], damage: 40, text: '', genericEffect: null }] },
    fightingAttacker: { id: 'fightingAttacker', name: 'Fighting Test', jpName: '闘テスト', category: 'Pokemon', type: 'Fighting', stage: 'Basic', hp: 100, maxHp: 100, retreat: 1, weakness: 'None', attacks: [{ name: 'Fighting Test', cost: ['Fighting'], damage: 40, text: '', genericEffect: null }] }
  };

  for (const [id, card] of Object.entries(expected)) {
    const parsed = attacksFrom.call(parserContext, { attacks: { 1: card.gameplay } });
    assert.equal(parsed.length, 1, id + ' production attack parser count');
    assert.deepEqual(parsed[0].cost, card.energy, id + ' exact printed Energy cost');
    assert.equal(parsed[0].damage, Number(card.gameplay.damage), id + ' exact printed base damage');
    assert.equal(parsed[0].unsupportedEffect, false, id + ' effect must not be blocked as unsupported');
    if (id === 'A1-091') {
      assert.deepEqual(parsed[0].genericEffect, { bonusIfOpponentDamaged: 60 },
        'Bruxish Second Strike must parse its +60 damaged-Active condition');
    } else if (id === 'A1-093') {
      assert.deepEqual(parsed[0].genericEffect, { opponentStatuses: ['Asleep'] },
        'Frosmoth Powder Snow must parse the Active Asleep effect');
    } else if (id === 'A1-095') {
      assert.deepEqual(parsed[0].genericEffect, { discardAllEnergy: true },
        'Raichu Thunderbolt must parse discard-all-Energy');
    } else {
      assert.equal(parsed[0].genericEffect, null, id + ' must not receive an unprinted attack effect');
    }
    CARD_MAP[id].attacks = parsed.map(attack => ({ ...attack, jpName: card.attack.name }));
  }

  const canPay = new Function('CARD_MAP', 'return ({' + method('canPay') + '}).canPay;')(CARD_MAP);
  const getAttackAvailability = new Function('CARD_MAP',
    'return ({' + method('getAttackAvailability') + '}).getAttackAvailability;'
  )(CARD_MAP);
  const calcDamagePreview = new Function('CARD_MAP',
    'return ({' + method('calcDamagePreview') + '}).calcDamagePreview;'
  )(CARD_MAP);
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
  const applySpecialCondition = new Function('CARD_MAP', 'getCardDisplayName',
    'return ({' + method('applySpecialCondition') + '}).applySpecialCondition;'
  )(CARD_MAP, card => card?.jpName || card?.name || 'ポケモン');

  const logs = [];
  const ui = { toast() {}, openSelectModal() {}, renderMiniCard(id) { return '<card>' + id + '</card>'; } };
  const document = { getElementById() { return null; } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';
  const getCardDisplayAttackName = (_card, attack) => attack?.jpName || attack?.name || 'ワザ';
  const battleVfx = { triggerAttackVfx() {} };
  const sound = { attack() {}, superEffective() {}, draw() {} };
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd = html.indexOf('      runCpuTurn() {', attackStart);
  assert.ok(attackStart >= 0 && attackEnd > attackStart, 'production battle.attack method must exist');
  const attack = new Function(
    'CARD_MAP', 'ui', 'document', 'getCardDisplayName', 'getCardDisplayAttackName',
    'battleVfx', 'sound', 'TYPE_META', 'ENERGY_CODE_TO_TYPE', 'escapeHtml', 'setTimeout',
    'return ({' + html.slice(attackStart, attackEnd) + '}).attack;'
  )(
    CARD_MAP, ui, document, getCardDisplayName, getCardDisplayAttackName,
    battleVfx, sound,
    {
      Water: { code: '水' }, Lightning: { code: '雷' }, Metal: { code: '鋼' },
      Fighting: { code: '闘' }, Colorless: { code: '無' }
    },
    {}, value => String(value ?? ''), () => {}
  );

  const battle = {
    p: null, o: null, turn: 4, sessionId: 1, over: false, actionLocked: false,
    phase: 'play', currentSide: 'player', pendingSelfKO: false, isOnlineP2P: false,
    isFirstTurnFor() { return false; },
    getAttackAvailability(...args) { return getAttackAvailability.call(this, ...args); },
    hasPokemonNamed() { return false; },
    canPay(...args) { return canPay.call(this, ...args); },
    calcDamagePreview(...args) { return calcDamagePreview.call(this, ...args); },
    attackDamageAfterDefenses(...args) { return attackDamageAfterDefenses.call(this, ...args); },
    attackDamageWithActiveWeakness(...args) { return attackDamageWithActiveWeakness.call(this, ...args); },
    isAttackProtected(...args) { return isAttackProtected.call(this, ...args); },
    preventFirstAttackDamage(...args) { return preventFirstAttackDamage.call(this, ...args); },
    applySpecialCondition(...args) { return applySpecialCondition.call(this, ...args); },
    log(message) { logs.push(String(message)); },
    showDmg() {}, render() {}, resolveKnockoutBatch() {}, endTurn() {},
    checkKO() { return false; },
    attack
  };

  const costs = {
    'A1-091': ['Water', 'Colorless'],
    'A1-092': ['Colorless'],
    'A1-093': ['Water', 'Colorless'],
    'A1-094': ['Lightning'],
    'A1-095': ['Lightning', 'Lightning', 'Lightning']
  };
  const baseDamage = {
    'A1-091': 10, 'A1-092': 10, 'A1-093': 40, 'A1-094': 20, 'A1-095': 140
  };

  function setBoards(id, side, energies, defendingHp = 5000, opposingBench = []) {
    const attacker = {
      cardId: id, hp: expected[id].hp, maxHp: expected[id].hp,
      energies: [...energies], status: null, statusEffects: [], under: [], tool: null
    };
    const defender = {
      cardId: 'neutralTarget', hp: defendingHp, maxHp: 5000,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const own = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0,
      energyTypes: ['Water', 'Lightning', 'Metal', 'Fighting', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: 'Player'
    };
    const other = {
      active: defender, bench: opposingBench, hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0,
      energyTypes: ['Water', 'Lightning', 'Metal', 'Fighting', 'Colorless'],
      lastKOByOpponentAttack: null, supporterUsed: false, name: 'CPU'
    };
    battle.p = side === 'player' ? own : other;
    battle.o = side === 'player' ? other : own;
    battle.currentSide = side;
    battle.actionLocked = false;
    battle.pendingAttackChoice = null;
    battle.over = false;
    battle.phase = 'play';
    battle.turn = 4;
    return { attacker, defender, own, other };
  }

  // Exact Energy gates and base damage for every print on both player and CPU turns.
  for (const [id, card] of Object.entries(expected)) {
    for (const side of ['player', 'opp']) {
      const { attacker, defender } = setBoards(id, side, costs[id]);
      const parsed = CARD_MAP[id].attacks[0];
      assert.equal(battle.canPay({ ...attacker, energies: costs[id].slice(0, -1) }, parsed.cost), false,
        id + ' must reject one Energy short on ' + side);
      assert.equal(battle.canPay(attacker, parsed.cost), true,
        id + ' must accept the exact printed Energy on ' + side);
      battle.attack(side, 0);
      assert.equal(defender.hp, 5000 - baseDamage[id],
        id + ' player/CPU battle.attack must apply the correct base damage');
      assert.ok(logs.some(message => message.includes(card.attack.name)),
        id + ' battle log must keep the exact Japanese attack name');
      if (id === 'A1-093') {
        assert.equal(defender.status, 'Asleep', 'Powder Snow must put the opposing Active to sleep for ' + side);
      }
      if (id === 'A1-095') {
        assert.deepEqual(attacker.energies, [],
          'Raichu Thunderbolt must discard all attached Energy for ' + side);
        assert.equal(battle.canPay(attacker, parsed.cost), false,
          'Raichu cannot pay Thunderbolt again after discarding all Energy for ' + side);
      }
    }
  }

  // Bruxish Second Strike adds 60 only when the opposing Active already has damage.
  for (const side of ['player', 'opp']) {
    const { defender } = setBoards('A1-091', side, costs['A1-091'], 4900);
    battle.attack(side, 0);
    assert.equal(defender.hp, 4830,
      'Bruxish must deal 70 (10 base + 60 conditional) to a previously damaged Active for ' + side);
  }

  // Damage on the opponent's Bench alone must not activate Second Strike.
  for (const side of ['player', 'opp']) {
    const damagedBench = {
      cardId: 'neutralTarget', hp: 4900, maxHp: 5000, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    const { defender } = setBoards('A1-091', side, costs['A1-091'], 5000, [damagedBench]);
    battle.attack(side, 0);
    assert.equal(defender.hp, 4990,
      'Bruxish must not gain its bonus from damage on a Benched Pokémon for ' + side);
  }

  // Each card must use its own printed Weakness family across the Water/Lightning boundary.
  const weaknessProbes = {
    'A1-091': 'lightningAttacker',
    'A1-092': 'metalAttacker',
    'A1-093': 'metalAttacker',
    'A1-094': 'fightingAttacker',
    'A1-095': 'fightingAttacker'
  };
  for (const [id, probeId] of Object.entries(weaknessProbes)) {
    const card = expected[id];
    const defender = {
      cardId: id, hp: card.hp, maxHp: card.hp,
      energies: [], status: null, statusEffects: [], under: [], tool: null
    };
    const attacker = {
      cardId: probeId, hp: 100, maxHp: 100, energies: [],
      status: null, statusEffects: [], under: [], tool: null
    };
    battle.p = {
      active: attacker, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Metal', 'Fighting', 'Colorless']
    };
    battle.o = {
      active: defender, bench: [], hand: [], deck: [], discard: [],
      points: 0, dmgBonus: 0, energyTypes: ['Water', 'Lightning', 'Metal', 'Fighting', 'Colorless']
    };
    const preview = calcDamagePreview.call(
      battle, attacker, CARD_MAP[probeId].attacks[0], defender, 'player'
    );
    assert.deepEqual(preview, { final: 60, isWeak: true, isProtected: false },
      id + ' must apply only its verified Weakness +20');
  }

  console.log('A1-091–A1-095 exact print fields, protected HP 70→90 correction, Second Strike damage condition, Powder Snow Sleep, Thunderbolt Energy discard, Water/Lightning type boundary, exact Energy gates, player/CPU attacks and Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
