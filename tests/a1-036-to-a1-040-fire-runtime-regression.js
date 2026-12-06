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
    'A1-036': {
      nameJa: 'リザードンex', dex: 6, hp: 180, type: '炎', stage: '2進化',
      weakness: '水', retreat: 2, icons: ['無', '無'], isEx: true,
      energy: ['Fire', 'Fire', 'Colorless', 'Colorless'], baseDamage: 60,
      attacks: [
        { name: 'きりさく', damage: '60', effect: '', cost: { '炎': 1, '無': 2 } },
        { name: 'ぐれんのあらし', damage: '200', effect: 'このポケモンから炎エネルギーを2個トラッシュ。', cost: { '炎': 2, '無': 2 } }
      ],
      gameplay: [
        { cost: 'RCC', name: 'Slash', damage: 60, effect: null },
        { cost: 'RRCC', name: 'Crimson Storm', damage: 200, effect: 'Discard 2 [R] Energy from this Pokémon.' }
      ],
      energy: ['Fire', 'Fire', 'Colorless', 'Colorless']
    },
    'A1-037': {
      nameJa: 'ロコン', dex: 37, hp: 50, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      energy: ['Colorless'], baseDamage: 0,
      attacks: [
        { name: 'しっぽをふる', damage: '', effect: 'コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。', cost: { '無': 1 } }
      ],
      gameplay: [
        { cost: 'C', name: 'Tail Whip', damage: null, effect: "Flip a coin. If heads, the Defending Pokémon can't attack during your opponent's next turn." }
      ],
      energy: ['Colorless']
    },
    'A1-038': {
      nameJa: 'キュウコン', dex: 38, hp: 90, type: '炎', stage: '1進化',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      energy: ['Fire', 'Fire'], baseDamage: 90,
      attacks: [
        { name: 'かえんほうしゃ', damage: '90', effect: 'このポケモンから炎エネルギーを1個トラッシュ。', cost: { '炎': 2 } }
      ],
      gameplay: [
        { cost: 'RR', name: 'Flamethrower', damage: 90, effect: 'Discard a [R] Energy from this Pokémon.' }
      ],
      energy: ['Fire', 'Fire']
    },
    'A1-039': {
      nameJa: 'ガーディ', dex: 58, hp: 70, type: '炎', stage: 'たね',
      weakness: '水', retreat: 1, icons: ['無'], isEx: false,
      energy: ['Colorless', 'Colorless'], baseDamage: 20,
      attacks: [
        { name: 'かみつく', damage: '20', effect: '', cost: { '無': 2 } }
      ],
      gameplay: [
        { cost: 'CC', name: 'Bite', damage: 20, effect: null }
      ],
      energy: ['Colorless', 'Colorless']
    },
    'A1-040': {
      nameJa: 'ウインディ', dex: 59, hp: 130, type: '炎', stage: '1進化',
      weakness: '水', retreat: 2, icons: ['無', '無'], isEx: false,
      energy: ['Fire', 'Fire', 'Colorless'], baseDamage: 100,
      attacks: [
        { name: 'ヒートタックル', damage: '100', effect: 'このポケモンにも20ダメージ。', cost: { '炎': 2, '無': 1 } }
      ],
      gameplay: [
        { cost: 'RRC', name: 'Heat Tackle', damage: 100, effect: 'This Pokémon also does 20 damage to itself.' }
      ],
      energy: ['Fire', 'Fire', 'Colorless']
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
    assert.equal(raw.nationalDexNumber, null, id + ' legacy National Pokédex number absent');
    assert.equal(japaneseCardDetailFieldPatches[id].nationalDexNumber, card.dex,
      id + ' must carry the official National Pokédex number');
    assert.equal(japaneseCardDetailFieldPatches[id].weaknessValue, '+20',
      id + ' Weakness modifier must be +20');
    assert.deepEqual(raw.abilities, [], id + ' has no Ability');
    if (id === 'A1-037') {
      assert.deepEqual(raw.attacks, japaneseCardDetailFieldPatches[id].replaceAttackListFrom,
        id + ' must match the exact legacy effect-only record before guarded correction');
    } else {
      assert.deepEqual(raw.attacks, card.attacks, id + ' exact Japanese attacks');
    }
    assert.deepEqual(raw.retreatEnergyIcons, ['無'],
      id + ' embedded retreat icons are the exact old one-icon value');
  }

  for (const id of ['A1-036', 'A1-040']) {
    assert.deepEqual(japaneseCardDetailFieldPatches[id].replaceRetreatEnergyIconsFrom, [['無']],
      id + ' Retreat correction must be guarded by the known old one-icon value');
    const unexpected = JSON.parse(JSON.stringify(rawDetails));
    unexpected[id].retreatEnergyIcons = ['無', '無', '無'];
    assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpected),
      /conflicting Retreat Energy icons/,
      id + ' must reject unreviewed Retreat icon counts');
  }
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-037'].replaceAttackListFrom, rawDetails['A1-037'].attacks,
    'Vulpix effect-only correction must be guarded by its exact previous damage=0 record');
  const unexpectedVulpix = JSON.parse(JSON.stringify(rawDetails));
  unexpectedVulpix['A1-037'].attacks[0].damage = '10';
  assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpectedVulpix), /conflicting attack list/,
    'Vulpix must reject an unreviewed previous attack definition');

  applyJapaneseCardDetailFieldPatches(details);
  for (const [id, card] of Object.entries(expected)) {
    assert.equal(details[id].nationalDexNumber, card.dex, id + ' corrected National Pokédex number');
    assert.equal(details[id].weaknessValue, '+20', id + ' corrected Weakness modifier');
    assert.deepEqual(details[id].retreatEnergyIcons, card.icons, id + ' corrected Retreat icons');
    assert.deepEqual(details[id].attacks, card.attacks, id + ' corrected Japanese attacks');
  }
  assert.equal(details['A1-037'].attacks[0].damage, '',
    'Vulpix effect-only attack must not show numeric 0 damage');
  assert.equal(details['A1-036'].nameJa, 'リザードンex');

  const CARD_MAP = {
    'A1-036': { id: 'A1-036', name: 'Charizard ex', jpName: 'リザードンex', category: 'Pokemon', type: 'Fire', stage: 'Stage2', hp: 180, retreat: 2, weakness: 'Water', isEx: true, attacks: [] },
    'A1-037': { id: 'A1-037', name: 'Vulpix', jpName: 'ロコン', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 50, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-038': { id: 'A1-038', name: 'Ninetales', jpName: 'キュウコン', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 90, retreat: 1, weakness: 'Water', evolvesFrom: 'Vulpix', attacks: [] },
    'A1-039': { id: 'A1-039', name: 'Growlithe', jpName: 'ガーディ', category: 'Pokemon', type: 'Fire', stage: 'Basic', hp: 70, retreat: 1, weakness: 'Water', attacks: [] },
    'A1-040': { id: 'A1-040', name: 'Arcanine', jpName: 'ウインディ', category: 'Pokemon', type: 'Fire', stage: 'Stage1', hp: 130, retreat: 2, weakness: 'Water', evolvesFrom: 'Growlithe', attacks: [] },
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
      attacks: Object.fromEntries(card.gameplay.map((attack, index) => [index + 1, attack]))
    });
    assert.equal(parsed.length, card.gameplay.length, id + ' production parser attack count');
    parsed.forEach((attack, index) => {
      const source = card.gameplay[index];
      assert.deepEqual(attack.cost, parseCost.call(parserContext, source.cost), id + ' attack ' + (index + 1) + ' Energy cost');
      assert.equal(attack.damage, Number(source.damage) || 0, id + ' attack ' + (index + 1) + ' printed damage');
      assert.equal(attack.unsupportedEffect, false, id + ' attack ' + (index + 1) + ' must not be blocked as unsupported');
      const expectedEffect = id === 'A1-036' && index === 1
        ? { discardEnergy: 2, energyType: 'Fire' }
        : id === 'A1-037'
          ? { defendingCannotAttackNextTurnIfHeads: true }
          : id === 'A1-038'
            ? { discardEnergy: 1, energyType: 'Fire' }
            : id === 'A1-040'
              ? { selfDamage: 20 }
              : null;
      assert.deepEqual(attack.genericEffect, expectedEffect, id + ' production generic effect ' + (index + 1));
      CARD_MAP[id].attacks.push({ ...attack, jpName: card.attacks[index].name });
    });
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

  function setBoards(id, side = 'player', energyOverride = null) {
    const card = expected[id];
    const attacker = {
      cardId: id, hp: card.hp, maxHp: card.hp,
      energies: energyOverride ? [...energyOverride] : [...card.energy],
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

  // Exact Energy gate + the production player and CPU attack resolvers for each print.
  const originalRandom = Math.random;
  try {
    for (const id of Object.keys(expected)) {
      for (const side of ['player', 'opp']) {
        const { attacker, defender } = setBoards(id, side);
        const attackData = CARD_MAP[id].attacks[0];
        const shortEnergy = [...attacker.energies];
        const missingType = attackData.cost[0];
        const missingIndex = shortEnergy.indexOf(missingType);
        assert.ok(missingIndex >= 0, id + ' test setup must attach the first required Energy type');
        shortEnergy.splice(missingIndex, 1);
        assert.equal(battle.canPay({ ...attacker, energies: shortEnergy }, attackData.cost), false,
          id + ' must reject a missing required Energy type even when extra Energy is attached');
        assert.equal(battle.canPay(attacker, attackData.cost), true,
          id + ' must accept the exact printed Energy cost');

        if (id === 'A1-036') {
          battle.attack(side, 0);
          assert.equal(defender.hp, 5000 - 60,
            id + ' Slash must deal 60 through production battle.attack');
          const second = setBoards(id, side);
          battle.attack(side, 1);
          assert.equal(second.defender.hp, 5000 - 200,
            id + ' Crimson Storm must deal 200 through production battle.attack');
          assert.deepEqual(second.attacker.energies, ['Colorless', 'Colorless'],
            id + ' Crimson Storm must discard exactly two Fire Energy and preserve both Colorless Energy');
        } else if (id === 'A1-037') {
          Math.random = () => 0.01;
          battle.attack(side, 0);
          assert.equal(defender.hp, 5000, id + ' Tail Whip is an effect-only attack and deals no damage');
          assert.equal(defender.attackBlockedUntilTurn, battle.turn + 1,
            id + ' heads must prevent the opposing Active from attacking during its next turn');
          const attackStartHp = attacker.hp;
          const nextTurn = battle.turn + 1;
          battle.turn = nextTurn;
          battle.currentSide = side === 'player' ? 'opp' : 'player';
          battle.attack(side === 'player' ? 'opp' : 'player', 0);
          assert.equal(attacker.hp, attackStartHp,
            id + ' the affected Pokémon must be unable to attack on the blocked next turn');

          const tails = setBoards(id, side);
          Math.random = () => 0.99;
          battle.attack(side, 0);
          assert.equal(tails.defender.attackBlockedUntilTurn || 0, 0,
            id + ' tails must not apply the attack lock');
        } else {
          battle.attack(side, 0);
          assert.equal(defender.hp, 5000 - card.baseDamage,
            id + ' must apply printed damage through production battle.attack');
        }

        if (id === 'A1-036') {
          // The second attack was already checked with its four-Energy payment and two-Fire discard.
          assert.deepEqual(attacker.energies, expected[id].energy);
        } else if (id === 'A1-038') {
          assert.deepEqual(attacker.energies, ['Fire'],
            id + ' Flamethrower must discard exactly one Fire Energy');
        } else if (id === 'A1-040') {
          assert.equal(attacker.hp, 110,
            id + ' Heat Tackle must inflict 20 recoil after dealing 100 damage');
        } else if (id === 'A1-037') {
          assert.deepEqual(attacker.energies, ['Colorless'], id + ' must not discard Energy');
        } else {
          assert.deepEqual(attacker.energies, expected[id].energy, id + ' must not discard Energy');
        }
      }
    }
  } finally {
    Math.random = originalRandom;
  }

  // Fire into Water Weakness: +20 for all five A1 prints.
  for (const id of Object.keys(expected)) {
    const defender = { cardId: id, hp: expected[id].hp, maxHp: expected[id].hp, energies: [], status: null, statusEffects: [], under: [], tool: null };
    const attacker = { cardId: 'waterAttacker', hp: 100, maxHp: 100, energies: ['Water'], status: null, statusEffects: [], under: [], tool: null };
    battle.p = { active: attacker, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    battle.o = { active: defender, bench: [], hand: [], deck: [], discard: [], points: 0, dmgBonus: 0, energyTypes: ['Fire', 'Water'] };
    assert.deepEqual(
      calcDamagePreview.call(battle, attacker, CARD_MAP.waterAttacker.attacks[0], defender, 'player'),
      { final: 60, isWeak: true, isProtected: false },
      id + ' exact Japanese Water Weakness must add 20 in the production damage calculator'
    );
  }

  // Pokémon-ex scoring is assessed by the same production Knock Out batch resolver.
  {
    const resolveStart = html.indexOf('\n      resolveKnockoutBatch(');
    const resolveEnd = html.indexOf('\n      checkKO(', resolveStart);
    assert.ok(resolveStart >= 0 && resolveEnd > resolveStart, 'production resolveKnockoutBatch must exist');
    const resolveSource = html.slice(resolveStart + 7, resolveEnd);
    const resolveKnockoutBatch = new Function('CARD_MAP', 'getCardDisplayName',
      'return ({' + resolveSource + '}).resolveKnockoutBatch;'
    )(CARD_MAP, getCardDisplayName);
    const exPokemon = { cardId: 'A1-036', hp: 0, maxHp: 180, under: [], energies: [], tool: null };
    const backup = { cardId: 'defender', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
    const cpuAttacker = { cardId: 'defender', hp: 100, maxHp: 100, under: [], energies: [], tool: null };
    const koContext = {
      over: false, turn: 4, mode: 'cpu', isOnlineP2P: false,
      resolvingAttackSide: 'opp', resolvingKnockoutBatch: true,
      pendingSelfKO: false, pendingPromotionNext: null, pendingCpuPromotionAfterPlayer: false,
      promotionModalOpen: false, actionLocked: false, pendingRemotePassTurn: false,
      p: { active: exPokemon, bench: [backup], discard: [], points: 0, name: 'Player' },
      o: { active: cpuAttacker, bench: [], discard: [], points: 0, name: 'CPU' },
      log() {}, render() {}, showDmg() {},
      openPromotionSelector() { this.promotionOpened = true; },
      endMatch(winner, reason) { this.over = true; this.winner = winner; this.reason = reason; },
      startTurn() {}, syncToPeer() {}
    };
    const runKO = resolveKnockoutBatch.call(koContext, {
      attackingSide: 'opp', attackingInst: cpuAttacker, defendingInst: exPokemon, afterAttack: true
    });
    assert.equal(runKO, false, 'the KO resolver must return false while the human player must promote');
    assert.equal(koContext.o.points, 2,
      'Knocking Out A1-036 Charizard ex must award exactly two points');
    assert.ok(koContext.p.discard.includes('A1-036'), 'A1-036 must be moved to discard');
    assert.equal(koContext.p.active, null, 'Knocked Out ex Active must be removed');
    assert.equal(koContext.pendingSelfKO, true, 'the player must be prompted to promote a new Active');
  }

  console.log('A1-036–A1-040 exact-print data, two-point ex KO, Vulpix coin attack lock, exact Energy payments, Fire Energy discards, Arcanine recoil, player/CPU battles, and Weakness regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
