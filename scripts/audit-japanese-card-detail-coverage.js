#!/usr/bin/env node
'use strict';

// Report the exact print-level gap between the embedded Japanese detail cache
// and the pack catalogue. This is a local snapshot audit; it does not claim
// that a missing embedded record is unavailable from every external source.

const fs = require('node:fs');
const path = require('node:path');
const JAPANESE_ABILITY_PATCHES = require('../functions/japanese-ability-patches.json');

function audit(html, fieldPatches = {}) {
  const packsStart = html.indexOf('const PACK_CATALOG_DATA = {');
  const packsEnd = html.indexOf('\n};', packsStart);
  if (packsStart < 0 || packsEnd < 0) throw new Error('PACK_CATALOG_DATA not found');
  const packsSource = html.slice(packsStart, packsEnd);
  const definitions = [...packsSource.matchAll(/^  ([a-z0-9_]+):\s*\{/gm)];
  if (!definitions.length) throw new Error('No pack catalogue definitions found');

  const prints = new Map();
  for (let i = 0; i < definitions.length; i++) {
    const start = definitions[i].index;
    const end = i + 1 < definitions.length ? definitions[i + 1].index : packsSource.length;
    const definition = packsSource.slice(start, end);
    const packKey = definitions[i][1];
    const setCode = definition.match(/sourceSet:\s*'([^']+)'/)?.[1]?.toUpperCase();
    const list = definition.match(/list:\s*`([\s\S]*?)`/)?.[1];
    if (!setCode || list == null) throw new Error('Incomplete pack catalogue entry: ' + packKey);

    for (const line of list.split(/\r?\n/)) {
      const match = line.trim().match(/^(\d+):(.+)$/);
      if (!match) continue;
      const collectorNumber = String(Number(match[1])).padStart(3, '0');
      const id = setCode + '-' + collectorNumber;
      const record = prints.get(id) || {
        id, setCode, collectorNumber, catalogNames: [], packCatalogKeys: []
      };
      if (!record.catalogNames.includes(match[2])) record.catalogNames.push(match[2]);
      if (!record.packCatalogKeys.includes(packKey)) record.packCatalogKeys.push(packKey);
      prints.set(id, record);
    }
  }

  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
  if (detailStart < 0 || detailEnd < 0) throw new Error('JAPANESE_CARD_DETAILS block not found');
  const jsonStart = html.indexOf('{', detailStart);
  const details = JSON.parse(html.slice(jsonStart, detailEnd));
  // Audit the effective detail data after the same verified patches used by the Pages middleware.
  for (const [id, abilities] of Object.entries(JAPANESE_ABILITY_PATCHES)) {
    if (details[id]) details[id].abilities = abilities;
  }
  // Keep the audit aligned with the exact print-scoped Pages middleware field patches.
  for (const [id, patch] of Object.entries(fieldPatches)) {
    const card = details[id];
    if (!card) throw new Error('Japanese card detail not found for field patch: ' + id);
    if (Object.prototype.hasOwnProperty.call(patch, 'trainerTypeJa')) {
      if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
        throw new Error('Japanese card detail audit found conflicting Trainer subtype for ' + id);
      }
      card.trainerTypeJa = patch.trainerTypeJa;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectAvailable')) {
      if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
        throw new Error('Japanese card detail audit found conflicting Trainer effect-availability flag for ' + id);
      }
      card.cardEffectAvailable = patch.cardEffectAvailable;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectText')) {
      if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
        throw new Error('Japanese card detail audit found conflicting Trainer effect text for ' + id);
      }
      card.cardEffectText = patch.cardEffectText;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'trainerTypeJa')) {
      if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
        throw new Error('Japanese card detail audit found conflicting Trainer subtype for ' + id);
      }
      card.trainerTypeJa = patch.trainerTypeJa;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectAvailable')) {
      if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
        throw new Error('Japanese card detail audit found conflicting Trainer effect-availability flag for ' + id);
      }
      card.cardEffectAvailable = patch.cardEffectAvailable;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectText')) {
      if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
        throw new Error('Japanese card detail audit found conflicting Trainer effect text for ' + id);
      }
      card.cardEffectText = patch.cardEffectText;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'weaknessText')) {
      const canReplace = (patch.replaceWeaknessText || []).includes(card.weaknessText);
      if (card.weaknessText != null && card.weaknessText !== patch.weaknessText && !canReplace) {
        throw new Error('Japanese card detail audit found conflicting Weakness for ' + id);
      }
      card.weaknessText = patch.weaknessText;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'weaknessValue')) {
      if (card.weaknessValue != null && card.weaknessValue !== patch.weaknessValue) {
        throw new Error('Japanese card detail audit found conflicting Weakness value for ' + id);
      }
      card.weaknessValue = patch.weaknessValue;
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'abilityList')) {
      const current = Array.isArray(card.abilities) ? card.abilities : [];
      const currentJson = JSON.stringify(current);
      const replacementJson = JSON.stringify(patch.abilityList);
      const previousJson = JSON.stringify(patch.replaceAbilityListFrom || []);
      if (currentJson !== previousJson && currentJson !== replacementJson) {
        throw new Error('Japanese card detail audit found conflicting Ability list for ' + id);
      }
      card.abilities = patch.abilityList.map(ability => ({ ...ability }));
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'attackList')) {
      const current = Array.isArray(card.attacks) ? card.attacks : [];
      const currentJson = JSON.stringify(current);
      const replacementJson = JSON.stringify(patch.attackList);
      const previousJson = JSON.stringify(patch.replaceAttackListFrom || []);
      if (currentJson !== previousJson && currentJson !== replacementJson) {
        throw new Error('Japanese card detail audit found conflicting attack list for ' + id);
      }
      card.attacks = patch.attackList.map(attack => ({
        ...attack,
        cost: attack.cost ? { ...attack.cost } : attack.cost
      }));
    }
    for (const attackPatch of patch.attacks || []) {
      const matches = (Array.isArray(card.attacks) ? card.attacks : [])
        .filter(attack => attack && attack.name === attackPatch.name);
      if (matches.length !== 1) throw new Error('Japanese card detail audit expected one attack for ' + id + ': ' + attackPatch.name);
      const attack = matches[0];
      if (attack.cost && Object.keys(attack.cost).length &&
          JSON.stringify(Object.fromEntries(Object.entries(attack.cost).sort())) !==
          JSON.stringify(Object.fromEntries(Object.entries(attackPatch.cost).sort()))) {
        throw new Error('Japanese card detail audit found conflicting Energy cost for ' + id + ': ' + attackPatch.name);
      }
      attack.cost = { ...attackPatch.cost };
      if (attackPatch.damage !== undefined) {
        if (attack.damage != null && String(attack.damage) !== String(attackPatch.damage)) {
          throw new Error('Japanese card detail audit found conflicting damage for ' + id + ': ' + attackPatch.name);
        }
        attack.damage = attackPatch.damage;
      }
      if (Object.prototype.hasOwnProperty.call(attackPatch, 'effect')) {
        if (Object.prototype.hasOwnProperty.call(attack, 'effect') &&
            attack.effect != null && attack.effect !== attackPatch.effect) {
          throw new Error('Japanese card detail audit found conflicting effect text for ' + id + ': ' + attackPatch.name);
        }
        attack.effect = attackPatch.effect;
      }
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'retreatCost')) {
      const canReplace = Array.isArray(patch.replaceRetreatCostFrom) &&
        patch.replaceRetreatCostFrom.some(previous => Number(previous) === Number(card.retreatCost));
      if (card.retreatCost != null && Number(card.retreatCost) !== Number(patch.retreatCost) && !canReplace) {
        throw new Error('Japanese card detail audit found conflicting Retreat Cost for ' + id);
      }
      card.retreatCost = Number(patch.retreatCost);
    }
  }
  const detailIds = Object.keys(details).map(id => id.toUpperCase());
  const duplicateNormalizedDetailIds = [...new Set(detailIds.filter((id, index) => detailIds.indexOf(id) !== index))].sort();
  const catalogIds = new Set(prints.keys());
  const detailIdSet = new Set(detailIds);
  const matchedIds = [...detailIdSet].filter(id => catalogIds.has(id));
  const missingJapaneseDetails = [...prints.values()]
    .filter(record => !detailIdSet.has(record.id))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(record => ({
      ...record,
      japaneseReferenceUrl: 'https://www.pokemontcgpocket.app/ja/card/' + encodeURIComponent(record.id)
    }));

  // Record presence and detail completeness are different checks. A print can
  // match by ID while its attack cost/effect, Ability, weakness, or retreat data
  // is still absent. Keep the exact incomplete IDs for follow-up batches.
  const detailById = new Map(Object.entries(details).map(([id, record]) => [id.toUpperCase(), record]));
  const catalogDetails = matchedIds
    .map(id => {
      const record = detailById.get(id);
      return record ? Object.assign({ id }, record, { id: String(record.id || id).toUpperCase() }) : null;
    })
    .filter(Boolean);
  const pokemonDetails = catalogDetails.filter(record => !!record.typeJa);
  const trainerDetails = catalogDetails.filter(record => !!record.trainerTypeJa);
  const attackEntries = pokemonDetails.flatMap(record => Array.isArray(record.attacks) ? record.attacks : []);
  const abilityEntries = pokemonDetails.flatMap(record => Array.isArray(record.abilities) ? record.abilities : []);
  const hasEnergyCost = attack => Object.prototype.hasOwnProperty.call(attack, 'cost') &&
    !!attack.cost && typeof attack.cost === 'object' && !Array.isArray(attack.cost);
  const hasNonDamageEffect = attack => typeof attack.effect === 'string' && !!attack.effect.trim();
  const attackHasCompleteFields = attack =>
    !!attack.name && (attack.damage != null || hasNonDamageEffect(attack)) && hasEnergyCost(attack) &&
    Object.prototype.hasOwnProperty.call(attack, 'effect');
  const abilityHasCompleteFields = ability =>
    !!ability && typeof ability === 'object' && !!ability.name &&
    Object.prototype.hasOwnProperty.call(ability, 'effect') && ability.effect != null;

  function getPokemonMissingFields(record) {
    const missing = [];
    const attacks = Array.isArray(record.attacks) ? record.attacks : [];
    const abilities = Array.isArray(record.abilities) ? record.abilities : [];
    if (record.hp == null) missing.push('HP');
    if (!record.typeJa) missing.push('type');
    if (!record.stageJa) missing.push('stage');
    if (record.weaknessText == null) missing.push('weakness');
    if (record.retreatCost == null) missing.push('retreatCost');
    if (!attacks.length) {
      missing.push('attacks');
    } else {
      if (attacks.some(attack => !attack.name)) missing.push('attackName');
      if (attacks.some(attack => attack.damage == null && !hasNonDamageEffect(attack))) missing.push('attackDamage');
      if (attacks.some(attack => !hasEnergyCost(attack))) missing.push('attackEnergyCost');
      if (attacks.some(attack => !Object.prototype.hasOwnProperty.call(attack, 'effect'))) {
        missing.push('attackEffectText');
      }
    }
    if (abilities.some(ability => !abilityHasCompleteFields(ability))) missing.push('abilityDetails');
    return missing;
  }

  const incompletePokemonDetails = pokemonDetails
    .map(record => ({ record, missingFields: getPokemonMissingFields(record) }))
    .filter(item => item.missingFields.length)
    .map(item => ({
      id: String(item.record.id || '').toUpperCase(),
      nameJa: item.record.nameJa || '',
      missingFields: item.missingFields,
      sourceUrl: item.record.sourceUrl || null
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const trainerEffectTextGaps = trainerDetails
    .filter(record => !String(record.cardEffectText || '').trim())
    .map(record => ({
      id: String(record.id || '').toUpperCase(),
      nameJa: record.nameJa || '',
      trainerTypeJa: record.trainerTypeJa || '',
      sourceUrl: record.sourceUrl || null
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const completePokemonDetailRecords = pokemonDetails.length - incompletePokemonDetails.length;
  const pokemonMissingAttackRecords = pokemonDetails.filter(record =>
    !Array.isArray(record.attacks) || !record.attacks.length
  ).length;
  const pokemonMissingWeaknessRecords = pokemonDetails.filter(record => record.weaknessText == null).length;
  const pokemonMissingRetreatRecords = pokemonDetails.filter(record => record.retreatCost == null).length;
  const attackEntriesMissingEnergyCost = attackEntries.filter(attack => !hasEnergyCost(attack)).length;
  const attackEntriesMissingEffectTextField = attackEntries.filter(attack =>
    !Object.prototype.hasOwnProperty.call(attack, 'effect')
  ).length;
  const attackEntriesMissingDamage = attackEntries.filter(attack => attack.damage == null && !hasNonDamageEffect(attack)).length;
  const abilityEntriesMissingFields = abilityEntries.filter(ability => !abilityHasCompleteFields(ability)).length;

  const summary = {
    packCatalogDefinitions: definitions.length,
    uniqueExpansionSetCodes: new Set([...prints.values()].map(record => record.setCode)).size,
    catalogPrints: prints.size,
    embeddedJapaneseDetailRecords: detailIds.length,
    catalogPrintsWithEmbeddedJapaneseDetails: matchedIds.length,
    missingJapaneseDetails: missingJapaneseDetails.length,
    embeddedDetailCoveragePercent: Number((matchedIds.length / Math.max(1, prints.size) * 100).toFixed(2)),
    detailRecordsOutsideCurrentPackCatalogue: detailIds.filter(id => !catalogIds.has(id)).length,
    duplicateNormalizedDetailIds: duplicateNormalizedDetailIds.length,
    pokemonPrintRecords: pokemonDetails.length,
    completePokemonDetailRecords,
    incompletePokemonDetailRecords: incompletePokemonDetails.length,
    pokemonMissingAttackRecords,
    pokemonMissingWeaknessRecords,
    pokemonMissingRetreatRecords,
    attackEntries: attackEntries.length,
    attackEntriesMissingEnergyCost,
    attackEntriesMissingEffectTextField,
    attackEntriesMissingDamage,
    abilityEntries: abilityEntries.length,
    abilityEntriesMissingFields,
    trainerPrintRecords: trainerDetails.length,
    trainerEffectTextCompleteRecords: trainerDetails.length - trainerEffectTextGaps.length,
    trainerEffectTextGapRecords: trainerEffectTextGaps.length,
    scope: 'Print-level record presence and field-level detail completeness are reported separately; external gameplay/collection data is audited separately.'
  };

  const incompletePokemonIds = new Set(incompletePokemonDetails.map(record => record.id));
  const trainerEffectGapIds = new Set(trainerEffectTextGaps.map(record => record.id));
  return {
    summary,
    cataloguePrintIds: [...catalogIds].sort(),
    pokemonPrintIds: pokemonDetails.map(record => String(record.id || '').toUpperCase()).sort(),
    completePokemonDetailIds: pokemonDetails
      .map(record => String(record.id || '').toUpperCase())
      .filter(id => !incompletePokemonIds.has(id))
      .sort(),
    trainerPrintIds: trainerDetails.map(record => String(record.id || '').toUpperCase()).sort(),
    completeTrainerEffectTextIds: trainerDetails
      .map(record => String(record.id || '').toUpperCase())
      .filter(id => !trainerEffectGapIds.has(id))
      .sort(),
    missingJapaneseDetails,
    incompletePokemonDetails,
    trainerEffectTextGaps,
    duplicateNormalizedDetailIds
  };
}

if (require.main === module) {
  (async () => {
    const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
    const { japaneseCardDetailFieldPatches } =
      await import('../functions/japanese-card-detail-field-patches.mjs');
    const report = audit(html, japaneseCardDetailFieldPatches);
    for (const [key, value] of Object.entries(report.summary)) console.log(key + ': ' + value);
    const jsonArg = process.argv.indexOf('--json');
    if (jsonArg >= 0 && process.argv[jsonArg + 1]) {
      const outputPath = path.resolve(process.cwd(), process.argv[jsonArg + 1]);
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');
      console.log('Missing print-level detail list written to ' + outputPath);
    }
  })().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { audit };
