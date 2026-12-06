'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const {
    applyJapaneseAbilityPatches,
    japaneseAbilityPatches
  } = await import('../functions/japanese-ability-details.mjs');

  const html = fs.readFileSync('index.html', 'utf8');
  function method(name) {
    const start = html.indexOf('\n      ' + name + '(');
    assert.ok(start >= 0, 'missing production method: ' + name);
    const end = html.indexOf('\n      },', start);
    assert.ok(end > start, 'could not isolate production method: ' + name);
    return html.slice(start + 7, end + 8);
  }

  // Inspect the exact Japanese print record before applying the reviewed corrections.
  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart = html.indexOf('{', detailStart);
  const detailEnd = html.indexOf(';\n    const japaneseCardDetail', objectStart);
  assert.ok(objectStart >= 0 && detailEnd > objectStart, 'embedded Japanese card detail data must exist');
  const rawDetails = JSON.parse(html.slice(objectStart, detailEnd));
  const raw = rawDetails['A1-007'];
  assert.ok(raw && raw.identityVerified === true, 'A1-007 exact Japanese print identity must be verified');
  assert.equal(raw.nameJa, 'バタフリー');
  assert.equal(raw.hp, 120, 'printed HP');
  assert.equal(raw.typeJa, '草', 'printed Grass type');
  assert.equal(raw.stageJa, '2進化', 'printed Stage 2');
  assert.equal(raw.weaknessText, '炎', 'printed Fire Weakness');
  assert.equal(raw.retreatCost, 1, 'printed Retreat Cost');
  assert.equal(raw.retreatEnergyIcons.length, 1, 'one printed Colorless Retreat icon');
  assert.deepEqual(raw.attacks, [{
    name: 'かぜおこし',
    damage: '60',
    effect: '',
    cost: { '草': 1, '無': 2 }
  }], 'exact Japanese attack name, damage, effect text, and Grass + Colorless x2 cost');

  // The Japanese field patch fills only the two known absent printed fields.
  assert.equal(raw.nationalDexNumber, null, 'known legacy National Pokédex field is empty');
  assert.equal(japaneseCardDetailFieldPatches['A1-007'].nationalDexNumber, 12);
  assert.equal(japaneseCardDetailFieldPatches['A1-007'].weaknessValue, '+20');
  const details = JSON.parse(JSON.stringify(rawDetails));
  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);
  assert.equal(details['A1-007'].nationalDexNumber, 12, 'printed National Pokédex No.0012');
  assert.equal(details['A1-007'].weaknessValue, '+20', 'printed Weakness modifier');
  assert.deepEqual(details['A1-007'].abilities, [{
    name: 'パウダーヒール',
    effect: '自分の番に1回使える。自分のポケモン全員のHPを20回復。'
  }], 'exact Japanese Ability name and effect');

  const unexpectedDex = JSON.parse(JSON.stringify(rawDetails));
  unexpectedDex['A1-007'].nationalDexNumber = 11;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(unexpectedDex),
    /conflicting National Pokédex number/,
    'A1-007 must reject an unreviewed prior National Pokédex value');

  // Parse the English gameplay source through the production Ability parser.
  const parseGenericAbility = new Function(
    'return ({' + method('parseGenericAbility') + '}).parseGenericAbility;'
  )();
  const parserContext = {
    energyMap: { G: 'Grass', C: 'Colorless' },
    energyEffectType(value) {
      return ({ G: 'Grass', C: 'Colorless' })[String(value || '').toUpperCase()] || null;
    }
  };
  const gameplayText = 'Once during your turn, you may heal 20 damage from each of your Pokémon.';
  const genericEffect = parseGenericAbility.call(parserContext, gameplayText);
  assert.deepEqual(genericEffect, {
    action: 'healEachOwn',
    amount: 20,
    targetPokemonType: null
  }, 'production parser must represent Powder Heal as a 20 HP heal for every own Pokémon');

  const CARD_MAP = {
    'A1-007': {
      id: 'A1-007',
      name: 'Butterfree',
      jpName: 'バタフリー',
      category: 'Pokemon',
      type: 'Grass',
      stage: 'Stage2',
      hp: 120,
      weakness: 'Fire',
      retreat: 1,
      ability: {
        name: 'パウダーヒール',
        passive: false,
        genericEffect
      }
    },
    grassTarget: { id: 'grassTarget', name: 'Grass target', jpName: '草ポケモン', category: 'Pokemon', type: 'Grass', hp: 70 },
    waterTarget: { id: 'waterTarget', name: 'Water target', jpName: '水ポケモン', category: 'Pokemon', type: 'Water', hp: 100 },
    fireTarget: { id: 'fireTarget', name: 'Fire target', jpName: '炎ポケモン', category: 'Pokemon', type: 'Fire', hp: 90 },
    opponentTarget: { id: 'opponentTarget', name: 'Opponent target', jpName: '相手ポケモン', category: 'Pokemon', type: 'Colorless', hp: 100 }
  };

  const uiMessages = [];
  const ui = {
    toast(message) { uiMessages.push(String(message)); },
    openSelectModal() {},
    renderMiniCard() { return ''; }
  };
  const soundCalls = [];
  const visualCalls = [];
  const sound = { energy() { soundCalls.push('energy'); } };
  const battleVfx = { triggerBurst(side) { visualCalls.push(side); } };
  const getCardDisplayName = card => card?.jpName || card?.name || 'ポケモン';

  const resolveGenericAbility = new Function(
    'CARD_MAP', 'ui', 'sound', 'battleVfx', 'TYPE_META', 'getCardDisplayName', 'escapeHtml',
    'return ({' + method('resolveGenericAbility') + '}).resolveGenericAbility;'
  )(
    CARD_MAP, ui, sound, battleVfx, {}, getCardDisplayName, value => String(value)
  );
  const useAbility = new Function(
    'CARD_MAP', 'ui', 'sound', 'battleVfx', 'TYPE_META', 'getCardDisplayName', 'escapeHtml',
    'return ({' + method('useAbility') + '}).useAbility;'
  )(
    CARD_MAP, ui, sound, battleVfx, {}, getCardDisplayName, value => String(value)
  );

  function pokemon(cardId, hp, maxHp) {
    return {
      cardId,
      hp,
      maxHp,
      energies: [],
      status: null,
      statusEffects: [],
      abilityUsed: false
    };
  }

  function makeBattle(currentSide) {
    return {
      p: null,
      o: null,
      currentSide,
      phase: 'play',
      turn: 5,
      actionLocked: false,
      over: false,
      isOnlineP2P: false,
      logs: [],
      renderCount: 0,
      syncCount: 0,
      resolveGenericAbility(...args) { return resolveGenericAbility.apply(this, args); },
      useAbility(...args) { return useAbility.apply(this, args); },
      log(message) { this.logs.push(String(message)); },
      render() { this.renderCount++; },
      syncToPeer() { this.syncCount++; }
    };
  }

  // Player use: heal the Active Pokémon and every damaged Bench Pokémon, across all types.
  {
    const battle = makeBattle('player');
    const butterfree = pokemon('A1-007', 110, 120);
    battle.p = {
      active: butterfree,
      bench: [
        pokemon('grassTarget', 30, 70),
        pokemon('waterTarget', 90, 100),
        pokemon('fireTarget', 90, 90)
      ],
      hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };
    battle.o = {
      active: pokemon('opponentTarget', 20, 100),
      bench: [pokemon('opponentTarget', 5, 100)],
      hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };

    battle.useAbility('player', 'active', 0);
    assert.equal(battle.p.active.hp, 120, 'the Butterfree itself is included and healing is capped at max HP');
    assert.equal(battle.p.bench[0].hp, 50, 'damaged Grass Pokémon heals 20');
    assert.equal(battle.p.bench[1].hp, 100, 'damaged Water Pokémon heals 20');
    assert.equal(battle.p.bench[2].hp, 90, 'a Pokémon at full HP remains unchanged');
    assert.equal(battle.o.active.hp, 20, 'the opponent Active Pokémon must not be healed');
    assert.equal(battle.o.bench[0].hp, 5, 'the opponent Bench must not be healed');
    assert.equal(butterfree.abilityUsed, true, 'the Ability is spent after successful use');
    assert.deepEqual(battle.logs, ['パウダーヒール！対象の自分のポケモン全員のHPを20回復！']);
    assert.equal(battle.renderCount, 1);
    assert.deepEqual(soundCalls, ['energy']);
    assert.deepEqual(visualCalls, ['player']);

    // Normal Ability entry point blocks a second use during the same turn.
    battle.p.bench[0].hp = 40;
    battle.useAbility('player', 'active', 0);
    assert.equal(battle.p.bench[0].hp, 40, 'the same Butterfree cannot use Powder Heal twice in one turn');
    assert.equal(battle.renderCount, 1, 'a blocked second use does not resolve or render again');
  }

  // CPU use from the Bench: the same production useAbility and resolution path heals its side only.
  {
    const battle = makeBattle('opp');
    const opponentButterfree = pokemon('A1-007', 80, 120);
    battle.p = {
      active: pokemon('opponentTarget', 10, 100),
      bench: [pokemon('grassTarget', 20, 70)],
      hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };
    battle.o = {
      active: pokemon('A1-007', 60, 120),
      bench: [
        pokemon('waterTarget', 10, 100),
        pokemon('fireTarget', 80, 90)
      ],
      hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };
    // Use a separate Bench Butterfree instance to confirm the Ability is not Active-only.
    battle.o.bench.push(opponentButterfree);
    battle.useAbility('opp', 'bench', 2);
    assert.equal(opponentButterfree.hp, 100, 'Bench Butterfree heals itself by 20');
    assert.equal(battle.o.active.hp, 80, 'CPU Active Pokémon receives 20 healing');
    assert.equal(battle.o.bench[0].hp, 30, 'CPU damaged Bench Pokémon receives 20 healing');
    assert.equal(battle.o.bench[1].hp, 90, 'CPU healing is capped at max HP');
    assert.equal(battle.p.active.hp, 10, 'CPU Ability must not heal the player Active Pokémon');
    assert.equal(battle.p.bench[0].hp, 20, 'CPU Ability must not heal the player Bench');
    assert.equal(opponentButterfree.abilityUsed, true);
    assert.equal(battle.renderCount, 1);
    assert.deepEqual(visualCalls, ['player', 'opp']);
  }

  // With no damaged Pokémon, the Ability is not consumed and can be used later.
  {
    const battle = makeBattle('player');
    const butterfree = pokemon('A1-007', 120, 120);
    battle.p = {
      active: butterfree,
      bench: [pokemon('grassTarget', 70, 70)],
      hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };
    battle.o = {
      active: pokemon('opponentTarget', 100, 100),
      bench: [], hand: [], deck: [], discard: [], energyTypes: [], points: 0
    };
    battle.useAbility('player', 'active', 0);
    assert.equal(butterfree.abilityUsed, false, 'a no-op use must not consume the Ability');
    assert.equal(battle.renderCount, 0, 'a no-op use does not render');
    assert.ok(uiMessages.some(message => message.includes('HPを回復できる自分のポケモンがいません')));
  }

  console.log('A1-007 Butterfree exact-print, Japanese Ability, player/CPU all-own-Pokémon healing, max-HP cap, once-per-turn, and no-op regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
