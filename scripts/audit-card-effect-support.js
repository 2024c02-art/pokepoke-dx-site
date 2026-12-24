#!/usr/bin/env node
'use strict';

// Audit every gameplay shard against the parser shipped in index.html.
// Results are review candidates, not proof of unsupported cards: card-specific
// handlers may already implement some effects outside the generic parsers.

const fs = require('node:fs');
const path = require('node:path');

const BASE = 'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5';
const CONCURRENCY = 3;
const ENERGY_MAP = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic',
  F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless'
};
const FULL_ENERGY_MAP = {
  grass: 'Grass', fire: 'Fire', water: 'Water', lightning: 'Lightning',
  psychic: 'Psychic', fighting: 'Fighting', darkness: 'Darkness',
  metal: 'Metal', colorless: 'Colorless', dragon: 'Dragon'
};
const TYPE_MAP = {
  Grass: 'Grass', Fire: 'Fire', Water: 'Water', Lightning: 'Lightning',
  Psychic: 'Psychic', Fighting: 'Fighting', Darkness: 'Darkness',
  Metal: 'Metal', Colorless: 'Colorless', Dragon: 'Dragon'
};
const STAGE_MAP = { Basic: 'Basic', 'Stage 1': 'Stage1', 'Stage 2': 'Stage2' };

function extractMethod(source, methodName) {
  const start = source.indexOf('\n      ' + methodName + '(');
  if (start < 0) throw new Error('Could not find parser method: ' + methodName);
  const end = source.indexOf('\n      },', start);
  if (end < 0) throw new Error('Could not find end of parser method: ' + methodName);
  return source.slice(start + 7, end + 8);
}

function loadParsers(html) {
  const start = html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  if (start < 0) throw new Error('CARD_DATA_SUPPLEMENT not found in index.html');
  const end = html.indexOf('\n    };', start);
  if (end < 0) throw new Error('CARD_DATA_SUPPLEMENT end not found');
  const objectSource = html.slice(start, end);
  const parseGenericEffect = new Function('return ({' +
    extractMethod(objectSource, 'parseGenericEffect') + '}).parseGenericEffect;')();
  const parseGenericAbility = new Function('return ({' +
    extractMethod(objectSource, 'parseGenericAbility') + '}).parseGenericAbility;')();
  const parseCost = new Function('return ({' +
    extractMethod(objectSource, 'parseCost') + '}).parseCost;')();
  const attacksFrom = new Function('return ({' +
    extractMethod(objectSource, 'attacksFrom') + '}).attacksFrom;')();

  const context = {
    energyMap: ENERGY_MAP,
    typeMap: TYPE_MAP,
    energyEffectType(value) {
      const raw = String(value || '').trim();
      return ENERGY_MAP[raw.toUpperCase()] || FULL_ENERGY_MAP[raw.toLowerCase()] || null;
    },
    parseGenericEffect,
    parseGenericAbility,
    parseCost
  };
  return {
    attack: text => parseGenericEffect.call(context, text),
    ability: text => parseGenericAbility.call(context, text),
    abilityData: card => {
      if (!card?.ability?.exists) return null;
      const text = String(card.ability.effect || '');
      const genericEffect = parseGenericAbility.call(context, text);
      return {
        name: String(card.ability.name || 'Ability'),
        text,
        genericEffect,
        passive: !!genericEffect?.passive,
        unsupported: !genericEffect
      };
    },
    attacks: card => attacksFrom.call(context, card)
  };
}

function getSetCodes(html) {
  const start = html.indexOf('const PACKS = [');
  const end = html.indexOf('\n    ];', start);
  if (start < 0 || end < 0) throw new Error('PACKS array not found');
  const block = html.slice(start, end);
  return Array.from(new Set(
    [...block.matchAll(/\bcode\s*:\s*'([a-z0-9]+)'/gi)].map(match => match[1].toLowerCase())
      .concat(['pa', 'pb', 'pc'])
  )).sort();
}

async function fetchShard(code) {
  const url = BASE + '/' + encodeURIComponent(code) + '/' + encodeURIComponent(code) + '.gameplay.min.json';
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + code);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Unexpected JSON shape for ' + code);
      return data;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 500));
    }
  }
  throw lastError;
}

function auditCard(card, parsers) {
  const results = [];
  const id = String(card.id || '');
  const common = { set: String(card.set_code || id.split('-')[0] || ''), id, name: String(card.name || '') };

  if (card.ability && card.ability.exists) {
    const text = String(card.ability.effect || '').trim();
    if (text && !parsers.ability(text)) results.push(Object.assign({}, common, { kind: 'ability', text }));
  }

  for (const attack of Object.values(card.attacks || {})) {
    if (!attack || !attack.name) continue;
    const text = String(attack.effect || '').trim();
    const damage = String(attack.damage === undefined ? '' : attack.damage);
    const parsed = parsers.attack(text);
    const nextTurnTeamBonusPrint = ['b2-022', 'b4a-063'].includes(id.toLowerCase()) &&
      /attacks used by your Pokémon do \+20 damage to your opponent's Active Pokémon/i.test(text);
    if (nextTurnTeamBonusPrint) continue;
    // These two exact Moltres ex prints use the card-specific three-coin
    // runtime resolver covered by battle-moltres-inferno-dance-regression.js.
    const moltresHandledPrint = ['a1-047', 'a4b-067'].includes(id.toLowerCase()) &&
      String(attack.name || '').toLowerCase() === 'inferno dance';
    if (moltresHandledPrint) continue;
    if ((text && !parsed) || (!/^\d+$/.test(damage) && !parsed)) {
      results.push(Object.assign({}, common, {
        kind: 'attack', attack: String(attack.name),
        text: text || ('damage=' + damage)
      }));
    }
  }
  return results;
}

function loadPlayabilityGate(html) {
  const start = html.indexOf('function canUnlockSupplementalPokemon(');
  const end = html.indexOf('\n    // Reuse an already-implemented Trainer effect', start);
  if (start < 0 || end <= start) throw new Error('Could not extract the runtime playability gate.');
  return new Function(html.slice(start, end) + '; return canUnlockSupplementalPokemon;')();
}


function auditTrainerEffectPrints(html, testSource) {
  const match = html.match(/const trainerEffectIds=\{([^}]+)\};/);
  if (!match) throw new Error('Exact-print Trainer effect ID registry was not found in the patched production HTML.');
  const effectIds = Object.fromEntries(
    [...match[1].matchAll(/['"]([A-Za-z0-9-]+)['"]\s*:\s*['"]([^'"]+)['"]/g)]
      .map(entry => [entry[1].toUpperCase(), entry[2]])
  );
  const handlers = {
    t_a4_mars: ['receiveRemoteEffect', 'drawCards', "effectId==='t_a4_mars'"],
    t_a4_leaf: ['resolveA4TrainerSupporter', 'retreatDiscount', 'getEffectiveRetreatCost'],
    t_a4_hikari: ['beginA4Hikari', 'resolveA4Hikari'],
    t_a4_elemental_switch: ['beginA4ElementalSwitch', 'resolveA4ElementalSwitch'],
    t_a4_squirtle_sprinkler: ['resolveA4SquirtleSprinkler'],
    t_a4_steel_apron: ['playPokemonTool', 'attackDamageAfterDefenses', 'applySpecialCondition'],
    t_a4_dark_pendant: ['resolveA4DarkPendant'],
    t_a4_rescue_scarf: ['resolveKnockoutBatch', 'a4_rescue_scarf'],
    t_a4_itsuki: ['resolveA4TrainerSupporter', 'rollCoin'],
    t_a4_kotone: ['resolveA4TrainerSupporter', 'resolveA4Kotone'],
    t_a4_silver: ['resolveA4TrainerSupporter', 'resolveA4SilverChoice', 'a4_silver_reveal'],
    t_a4_fisherman: ['resolveA4TrainerSupporter', 'resolveA4Fisherman'],
    t_a4_mikan: ['resolveA4TrainerSupporter', 'resolveA4Mikan'],
    t_a4_mountain_man: ['resolveA4TrainerSupporter', 'beginA4MountainMan', 'finishA4MountainMan'],
    t_a4a_water_boat: ['playPokemonTool', 'getEffectiveRetreatCost'],
    t_a4a_memory_light: ['getAvailableAttacks', 'getAttackAvailability', 'Time Recall previous-evolution attack patch v1'],
    t_a4a_akane: ['resolveA4aTrainerSupporter', 'resolveA4aAkane', 'isA4aMiltank'],
    t_a4a_traveling_merchant: ['resolveA4aTrainerSupporter', 'resolveA4aTravelingMerchant'],
    t_a4a_morty: ['resolveA4aTrainerSupporter', 'beginA4aMorty', 'openA4aMortyOrder', 'finishA4aMortyOrder', 'sameA4aCardMultiset', 'a4a_morty_request', 'a4a_morty_reveal', 'a4a_morty_order'],
    t_sabrina: ['execTrainer', 'resolveSabrina', 'chooseOwnActiveIndex', 'openSabrinaChoice', 'chooseSabrina', 'beginRemoteChoiceWait'],
    t_iono: ['execTrainer', 'receiveRemoteEffect', 'REMOTE_EFFECT'],
    t_kai: ['execTrainer', "effectId === 't_kai'", "inst.energies.includes('Water')"],
    t_giant_cape: ['playPokemonTool', 'normalizeRemotePokemon'],
    t_rare_candy: ['isRareCandyCard', 'getRareCandyOptions', 'resolveRareCandy']
  };
  const alternatePairs = {
    'A4-196': 'A4-156', 'A4-197': 'A4-157', 'A4-198': 'A4-158',
    'A4-199': 'A4-159', 'A4-200': 'A4-160', 'A4-201': 'A4-161',
    'A4A-083': 'A4A-069', 'A4A-084': 'A4A-070', 'A4A-085': 'A4A-071',
    'A4B-310': 'A4-151', 'A4B-311': 'A4B-310', 'A4B-332': 'A4-157', 'A4B-333': 'A4B-332', 'A4B-336': 'A4-158', 'A4B-337': 'A4B-336', 'A4B-338': 'A1-225', 'A4B-339': 'A4B-338', 'A4B-340': 'A2B-069', 'A4B-341': 'A4B-340', 'A4B-330': 'A2A-072', 'A4B-331': 'A4B-330', 'A4B-342': 'A2-154', 'A4B-343': 'A4B-342', 'A4B-344': 'A2-155', 'A4B-345': 'A4B-344', 'A4B-346': 'A1A-068', 'A4B-347': 'A4B-346', 'A4B-320': 'A2-147', 'A4B-321': 'A4B-320', 'A4B-314': 'A3-144', 'A4B-315': 'A4B-314', 'A4B-379': 'A4B-314'
  };
  const exactPrintIds = [
    'A4-151','A4-152','A4-153','A4-154','A4-155','A4-156','A4-157','A4-158',
    'A4-159','A4-160','A4-161','A4-196','A4-197','A4-198','A4-199','A4-200','A4-201',
    'A4A-067','A4A-068','A4A-069','A4A-070','A4A-071','A4A-083','A4A-084','A4A-085',
    'A4B-310','A4B-311','A4B-332','A4B-333','A4B-336','A4B-337','A4B-338','A4B-339','A4B-340','A4B-341','A4B-330','A4B-331','A4B-342','A4B-343','A4B-344','A4B-345','A4B-346','A4B-347','A4B-320','A4B-321','A4B-314','A4B-315','A4B-379'
  ];
  return exactPrintIds.map(printId => {
    const effectId = effectIds[printId] || null;
    const requiredHandlers = effectId ? (handlers[effectId] || []) : [];
    const missingHandlers = requiredHandlers.filter(handler => !html.includes(handler));
    const testPrintId = printId.startsWith('A4A-') ? printId.replace(/^A4A-/, 'A4a-') :
      printId.startsWith('A4B-') ? printId.replace(/^A4B-/, 'A4b-') : printId;
    const exactDispatchTest = testSource.includes('const exactPrintDispatchCases=[') &&
      testSource.includes("['" + testPrintId + "','" + String(effectId || '') + "',");
    const a4aRuntime = String(effectId || '').startsWith('t_a4a_');
    const runtimeMarkerReady = a4aRuntime
      ? html.includes('A4A Trainer effects runtime v1') && html.includes('A4 Trainer effects runtime v1')
      : String(effectId || '') === 't_rare_candy'
        ? html.includes('Rare Candy cross-set preload patch v1')
        : String(effectId || '') === 't_kai' || String(effectId || '') === 't_iono' || String(effectId || '') === 't_giant_cape' || String(effectId || '') === 't_a4_mars'
          ? html.includes('Ilima Kai Iono and Giant Cape runtime v1')
          : html.includes('A4 Trainer effects runtime v1');
    const runtimeReady = !!effectId && requiredHandlers.length > 0 &&
      missingHandlers.length === 0 && runtimeMarkerReady && exactDispatchTest;
    return {
      id: printId,
      effectId,
      alternateOf: alternatePairs[printId] || null,
      requiredHandlers,
      missingHandlers,
      exactDispatchTest,
      runtimeReady
    };
  });
}

function emptyPlayabilitySummary() {
  return {
    pokemonPrints: 0,
    completeGameplayFields: 0,
    printsWithAtLeastOneAttack: 0,
    printsWithAllAttackCostsParsed: 0,
    printsWithAllAttackEffectsSupported: 0,
    printsWithSupportedAbilities: 0,
    eligibleIgnoringJapaneseConflicts: 0,
    blockedByFirstGate: {},
    issueCounts: {
      incompleteGameplayFields: 0,
      noAttacks: 0,
      incompleteAttackCosts: 0,
      unsupportedAttackEffects: 0,
      missingAttackDamageOrEffect: 0,
      unsupportedAbilities: 0,
      unhandledCardText: 0,
      secondarySubtype: 0
    },
    blockedExamples: []
  };
}

function auditPlayability(card, parsers, canUnlock) {
  if (String(card.type || '') !== 'Pokémon') return null;

  const attacks = parsers.attacks(card);
  const ability = parsers.abilityData(card);
  const rawWeakness = String(card.weakness || '').trim();
  const stage = STAGE_MAP[card.stage] || null;
  const type = TYPE_MAP[card.subtype] || null;
  const gameplayFieldsComplete = !!type && !!stage && Number(card.health) > 0 &&
    !!rawWeakness && card.retreat != null && card.retreat !== '';
  const normalizedWeakness = !rawWeakness || rawWeakness.toLowerCase() === 'none'
    ? 'None' : (TYPE_MAP[rawWeakness] || rawWeakness);
  const text = String(card.card_text || '');
  const subtype2 = String(card.subtype_2 || '');
  const enDetail = {
    name: String(card.name || ''),
    type: 'Pokemon',
    category: 'Pokemon',
    stage,
    evolvesFrom: String(card.evolves_from || ''),
    hp: Number(card.health) || null,
    weakness: normalizedWeakness,
    retreat: card.retreat == null || card.retreat === '' ? null : Number(card.retreat),
    attacks,
    ability,
    text,
    deckBuilderNr: card.deckBuilderNr,
    points: card.points,
    ex: !!card.ex,
    mega: !!card.mega,
    gameplayFieldsComplete,
    source: 'PocketDecks Pokémon TCG Pocket Cards v5'
  };

  // This is explicitly an upper-bound audit: Japanese print conflicts are
  // excluded here so localization gaps cannot masquerade as gameplay gaps.
  const syntheticCard = { dataVerificationConflicts: [] };
  const eligible = canUnlock(syntheticCard, 'Pokemon', enDetail, attacks, ability, text, subtype2);

  const attackCostsComplete = attacks.length > 0 &&
    attacks.every(attack => attack?.costComplete === true);
  const attackEffectsSupported = attacks.length > 0 &&
    attacks.every(attack => attack && String(attack.name || '').trim() &&
      !attack.unsupportedEffect &&
      (String(attack.damageLabel ?? '').trim() || attack.genericEffect));
  const abilitySupported = !ability ||
    (!!String(ability.name || '').trim() && !!String(ability.text || '').trim() && !!ability.genericEffect);
  const reasons = [];
  if (!gameplayFieldsComplete) reasons.push('incompleteGameplayFields');
  if (!attacks.length) reasons.push('noAttacks');
  if (attacks.some(attack => attack?.costComplete !== true)) reasons.push('incompleteAttackCosts');
  if (attacks.some(attack => !attack || attack.unsupportedEffect)) reasons.push('unsupportedAttackEffects');
  if (attacks.some(attack => !String(attack?.damageLabel ?? '').trim() && !attack?.genericEffect)) reasons.push('missingAttackDamageOrEffect');
  if (!abilitySupported) reasons.push('unsupportedAbilities');
  if (text.trim()) reasons.push('unhandledCardText');
  if (subtype2.trim()) reasons.push('secondarySubtype');

  let firstBlock = 'eligible';
  if (!gameplayFieldsComplete) firstBlock = 'incompleteGameplayFields';
  else if (!attacks.length) firstBlock = 'noAttacks';
  else if (!attacks.every(attack => attack && String(attack.name || '').trim() &&
      attack.costComplete === true && !attack.unsupportedEffect &&
      (String(attack.damageLabel ?? '').trim() || attack.genericEffect))) firstBlock = 'attackDataOrEffect';
  else if (!abilitySupported) firstBlock = 'unsupportedAbilities';
  else if (text.trim()) firstBlock = 'unhandledCardText';
  else if (subtype2.trim()) firstBlock = 'secondarySubtype';

  return {
    id: String(card.id || ''),
    name: String(card.name || ''),
    eligible,
    gameplayFieldsComplete,
    attackCount: attacks.length,
    attackCostsComplete,
    attackEffectsSupported,
    abilitySupported,
    firstBlock,
    reasons
  };
}

function mergePlayabilitySummary(target, source) {
  for (const key of [
    'pokemonPrints', 'completeGameplayFields', 'printsWithAtLeastOneAttack',
    'printsWithAllAttackCostsParsed', 'printsWithAllAttackEffectsSupported',
    'printsWithSupportedAbilities', 'eligibleIgnoringJapaneseConflicts'
  ]) target[key] += source[key];
  for (const [key, value] of Object.entries(source.blockedByFirstGate))
    target.blockedByFirstGate[key] = (target.blockedByFirstGate[key] || 0) + value;
  for (const [key, value] of Object.entries(source.issueCounts))
    target.issueCounts[key] += value;
  for (const example of source.blockedExamples) {
    if (target.blockedExamples.length < 80) target.blockedExamples.push(example);
  }
}

function summarizePlayability(cards, parsers, canUnlock) {
  const summary = emptyPlayabilitySummary();
  for (const card of cards) {
    const audit = auditPlayability(card, parsers, canUnlock);
    if (!audit) continue;
    summary.pokemonPrints++;
    if (audit.gameplayFieldsComplete) summary.completeGameplayFields++;
    if (audit.attackCount) summary.printsWithAtLeastOneAttack++;
    if (audit.attackCostsComplete) summary.printsWithAllAttackCostsParsed++;
    if (audit.attackEffectsSupported) summary.printsWithAllAttackEffectsSupported++;
    if (audit.abilitySupported) summary.printsWithSupportedAbilities++;
    if (audit.eligible) summary.eligibleIgnoringJapaneseConflicts++;
    summary.blockedByFirstGate[audit.firstBlock] =
      (summary.blockedByFirstGate[audit.firstBlock] || 0) + 1;
    for (const reason of audit.reasons) summary.issueCounts[reason]++;
    if (!audit.eligible && summary.blockedExamples.length < 80) {
      summary.blockedExamples.push({
        id: audit.id, name: audit.name, firstBlock: audit.firstBlock,
        reasons: audit.reasons
      });
    }
  }
  return summary;
}

async function main() {
  const sourceHtml = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  // Audit exactly the ordered runtime patches used to generate the deployed static Pages shell.
  // This prevents the audit from classifying a supported print as unsupported simply because
  // its card-specific production patch was missing from a second, hand-maintained patch list.
  const { HTML_RUNTIME_PATCHES } = await import('./pages-runtime-patches.mjs');
  let html = sourceHtml;
  const skippedRuntimePatches = [];
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    try {
      const patched = applyPatch(html);
      if (typeof patched !== 'string') throw new TypeError('Patch did not return HTML text.');
      html = patched;
    } catch (error) {
      skippedRuntimePatches.push(name + ': ' + String(error?.message || error));
    }
  }
  if (skippedRuntimePatches.length) {
    console.warn('Runtime patches skipped by the public Pages generator: ' + skippedRuntimePatches.join(' | '));
  }
  const parsers = loadParsers(html);
  const canUnlock = loadPlayabilityGate(html);
  const codes = getSetCodes(html);
  const trainerEffectPrints = auditTrainerEffectPrints(html, fs.readFileSync(path.resolve(__dirname, '..', 'tests/a4-trainer-effects-runtime-regression.js'), 'utf8'));
  const report = {
    trainerEffectPrints,
    source: BASE,
    generatedAt: new Date().toISOString(),
    sets: [],
    candidates: [],
    playabilityCards: [],
    playability: emptyPlayabilitySummary()
  };

  for (let offset = 0; offset < codes.length; offset += CONCURRENCY) {
    const batch = codes.slice(offset, offset + CONCURRENCY);
    const results = await Promise.all(batch.map(async code => {
      try {
        const cards = await fetchShard(code);
        return {
          code,
          cardCount: cards.length,
          candidates: cards.flatMap(card => auditCard(card, parsers)),
          playabilityCards: cards.map(card => {
            const audit = auditPlayability(card, parsers, canUnlock);
            return audit ? {
              ...audit,
              parserCandidates: auditCard(card, parsers)
            } : null;
          }).filter(Boolean),
          playability: summarizePlayability(cards, parsers, canUnlock)
        };
      } catch (error) {
        return { code, error: String(error), cardCount: 0, candidates: [] };
      }
    }));
    for (const result of results) {
      report.sets.push({ code: result.code, cardCount: result.cardCount, error: result.error || null });
      report.candidates.push.apply(report.candidates, result.candidates);
      report.playabilityCards.push.apply(report.playabilityCards, result.playabilityCards || []);
      mergePlayabilitySummary(report.playability, result.playability || emptyPlayabilitySummary());
      console.log(result.code + ': ' + result.cardCount + ' cards, ' + result.candidates.length +
        ' parser candidates' + (result.error ? ' (' + result.error + ')' : ''));
    }
  }

  const failedSets = report.sets.filter(set => set.error);
  const attackCount = report.candidates.filter(candidate => candidate.kind === 'attack').length;
  const abilityCount = report.candidates.filter(candidate => candidate.kind === 'ability').length;
  const uniqueCards = new Set(report.candidates.map(candidate => candidate.id));
  console.log('\nAudit summary');
  console.log('Sets: ' + (report.sets.length - failedSets.length) + '/' + report.sets.length + ' loaded');
  console.log('Cards: ' + report.sets.reduce((sum, set) => sum + set.cardCount, 0));
  console.log('Unparsed attack-effect candidates: ' + attackCount);
  console.log('Unparsed Ability candidates: ' + abilityCount);
  console.log('Unique candidate card IDs: ' + uniqueCards.size);
  console.log('Pokemon print records: ' + report.playability.pokemonPrints);
  console.log('A4 Trainer exact-print runtime mappings ready: ' + trainerEffectPrints.filter(item => item.runtimeReady).length + '/' + trainerEffectPrints.length);
  console.log('Complete gameplay fields: ' + report.playability.completeGameplayFields);
  console.log('Eligible ignoring Japanese print conflicts (upper bound): ' + report.playability.eligibleIgnoringJapaneseConflicts);
  console.log('First blocking gate: ' + JSON.stringify(report.playability.blockedByFirstGate));
  console.log('Overlapping gameplay gaps: ' + JSON.stringify(report.playability.issueCounts));
  console.log('Note: playability count is an upper bound before print-specific Japanese conflicts; effect candidates need card-specific checks before being classified as unsupported.');

  const jsonArg = process.argv.indexOf('--json');
  if (jsonArg >= 0 && process.argv[jsonArg + 1]) {
    const outputPath = path.resolve(process.cwd(), process.argv[jsonArg + 1]);
    fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');
    console.log('Full candidate report written to ' + outputPath);
  } else if (process.argv.includes('--all')) {
    for (const candidate of report.candidates) console.log(JSON.stringify(candidate));
  }

  if (failedSets.length) process.exitCode = 2;
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
