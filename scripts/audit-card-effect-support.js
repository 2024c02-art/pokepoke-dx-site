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
  // The public app applies these exact patches at the Cloudflare middleware.
  // Audit the deployed parser, not the unpatched source HTML, to avoid
  // re-counting effects that are already enabled at runtime.
  const [weaknessPatch, teamRocketPatch, activeEvolutionPatch, targetedHealPatch, ignoreActivePatch, randomEnergyPatch, dunsparceDiscardPatch, randomTargetPatch, randomOpponentDamagePatch, revealHandPatch, discardToolsPatch, energyBlenderPatch, celesteelaPatch, bombirdierPatch, passionateVoicePatch, offroadPatch, moltresPatch, teamAttackBonusPatch, cardVerificationPatch, octilleryPatch, timeRecallPatch, victoryStarPatch, klefkiPatch, copyAttackPatch, basicAbilitySuppressionPatch, twoTypeEnergyDiscardPatch, coinEnergyAttachmentPatch, moltresThreeCoinPatch] = await Promise.all([
    import('../functions/weakness-preview.mjs'),
    import('../functions/team-rocket-bonus.mjs'),
    import('../functions/random-active-evolution.mjs'),
    import('../functions/targeted-attack-heal.mjs'),
    import('../functions/ignore-active-defending-effects.mjs'),
    import('../functions/random-energy-attachment.mjs'),
    import('../functions/dunsparce-evolution-energy-discard.mjs'),
    import('../functions/random-both-pokemon.mjs'),
    import('../functions/random-opponent-pokemon-damage.mjs'),
    import('../functions/reveal-opponent-hand.mjs'),
    import('../functions/discard-opponent-tools.mjs'),
    import('../functions/energy-blender.mjs'),
    import('../functions/celesteela-ultra-thrusters.mjs'),
    import('../functions/bombirdier-retreat-reduction.mjs'),
    import('../functions/passionate-voice.mjs'),
    import('../functions/passimian-offroad-pass.mjs'),
    import('../functions/moltres-inferno-dance.mjs'),
    import('../functions/next-turn-team-attack-bonus.mjs'),
    import('../functions/card-verification-playability.mjs'),
    import('../functions/octillery-attack-failure.mjs'),
    import('../functions/time-recall.mjs'),
    import('../functions/victory-star.mjs'),
    import('../functions/klefki-dismantling-keys.mjs'),
    import('../functions/copy-opponent-active-attack.mjs'),
    import('../functions/basic-pokemon-ability-suppression.mjs'),
    import('../functions/two-type-energy-discard.mjs'),
    import('../functions/coin-energy-attachment.mjs'),
    import('../functions/moltres-three-coin-energy-distribution.mjs')
  ]);
  const htmlWithExistingPatches = octilleryPatch.patchOctilleryAttackFailure(cardVerificationPatch.patchCardVerificationPlayability(
    teamAttackBonusPatch.patchNextTurnTeamAttackBonus(moltresPatch.patchMoltresInfernoDance(offroadPatch.patchPassimianOffroadPass(passionateVoicePatch.patchPassionateVoice(bombirdierPatch.patchActiveDarknessRetreatReduction(celesteelaPatch.patchCelesteelaUltraThrusters(energyBlenderPatch.patchEnergyBlender(
      discardToolsPatch.patchDiscardOpponentTools(
      revealHandPatch.patchRevealOpponentHand(
        randomTargetPatch.patchRandomBothPokemon(
          dunsparceDiscardPatch.patchDunsparceEvolutionEnergyDiscard(
            randomEnergyPatch.patchRandomEnergyAttachment(
              ignoreActivePatch.patchIgnoreActiveDefendingEffects(
              targetedHealPatch.patchTargetedAttackHeal(
              activeEvolutionPatch.patchRandomActiveEvolution(
              teamRocketPatch.patchTeamRocketBonus(
              weaknessPatch.patchWeaknessPreview(sourceHtml)
                )
                  )
                )
              )
            )
          )
        )
      )
      )
    )))))))));
  const htmlWithTimeRecall = timeRecallPatch.patchTimeRecallAttacks(htmlWithExistingPatches);
  const htmlWithVictoryStar = victoryStarPatch.patchVictoryStarReroll(htmlWithTimeRecall);
  const htmlWithKlefki = klefkiPatch.patchKlefkiDismantlingKeys(htmlWithVictoryStar);
  const htmlWithAttackCopy = copyAttackPatch.patchCopyOpponentActiveAttack(htmlWithKlefki);
  const htmlWithAbilitySuppression = basicAbilitySuppressionPatch.patchBasicPokemonAbilitySuppression(htmlWithAttackCopy);
  const htmlWithTypedDiscard = twoTypeEnergyDiscardPatch.patchTwoTypeEnergyDiscard(htmlWithAbilitySuppression);
  const htmlWithCoinEnergy = coinEnergyAttachmentPatch.patchCoinEnergyAttachment(htmlWithTypedDiscard);
  const htmlWithMoltresDistribution = moltresThreeCoinPatch.patchMoltresThreeCoinEnergyDistribution(htmlWithCoinEnergy);
  const htmlWithOpponentRandomDamage = randomOpponentDamagePatch.patchRandomOpponentPokemonDamage(htmlWithMoltresDistribution);
  const parsers = loadParsers(htmlWithOpponentRandomDamage);
  const canUnlock = loadPlayabilityGate(htmlWithOpponentRandomDamage);
  const codes = getSetCodes(htmlWithOpponentRandomDamage);
  const report = {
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
