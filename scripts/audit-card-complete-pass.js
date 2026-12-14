#!/usr/bin/env node
'use strict';

// Join the Japanese print-detail audit, gameplay parser/playability audit,
// and explicitly reviewed per-print regression evidence. A field-complete
// record, parser result, or test-file ID reference is never enough by itself.

const fs = require('node:fs');
const path = require('node:path');
const PRINT_ID_RE = /\b(?:A\d[A-Z]?|B\d[A-Z]?|C\d|P[A-Z]|P-[A-Z])-\d{3}\b/gi;

function normalizeId(value) {
  return String(value || '').trim().toUpperCase();
}
function readJson(filePath, label) {
  if (!filePath) throw new Error('Missing path for ' + label + '.');
  const resolved = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolved)) throw new Error(label + ' report not found: ' + resolved);
  return JSON.parse(fs.readFileSync(resolved, 'utf8'));
}
function scanTestFiles(testFiles) {
  const references = new Map();
  for (const test of testFiles) {
    const matches = new Set((test.content.match(PRINT_ID_RE) || []).map(normalizeId));
    for (const id of matches) {
      if (!references.has(id)) references.set(id, []);
      references.get(id).push(test.path);
    }
  }
  for (const [id, paths] of references) references.set(id, [...new Set(paths)].sort());
  return references;
}
function validateManifestEntry(entry, id, testByPath, fieldReady, gameplayReady) {
  if (!entry || entry.reviewed !== true) return { valid: false, reason: 'no-reviewed-manifest-entry' };
  if (normalizeId(entry.printId) !== id) return { valid: false, reason: 'manifest-print-id-mismatch' };
  if (typeof entry.reviewedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(entry.reviewedAt)) {
    return { valid: false, reason: 'missing-review-date' };
  }
  if (entry.exactPrintVerified !== true || !fieldReady) {
    return { valid: false, reason: 'exact-print-verification-not-confirmed' };
  }
  if (entry.gameplayImplemented !== true || !gameplayReady) {
    return { valid: false, reason: 'gameplay-implementation-not-confirmed' };
  }
  if (entry.battleRegressionCovered !== true) {
    return { valid: false, reason: 'battle-regression-not-confirmed' };
  }
  if (!Array.isArray(entry.coveredEffects) || entry.coveredEffects.length === 0 ||
      entry.coveredEffects.some(effect => typeof effect !== 'string' || !effect.trim())) {
    return { valid: false, reason: 'covered-effects-not-listed' };
  }
  if (!Array.isArray(entry.testFiles) || entry.testFiles.length === 0) {
    return { valid: false, reason: 'test-files-not-listed' };
  }
  const verifiedTestFiles = [];
  for (const file of entry.testFiles) {
    const test = testByPath.get(file);
    if (!test) return { valid: false, reason: 'referenced-test-file-not-found:' + file };
    const escapedId = id.replace(/-/g, '\\-');
    const idPattern = new RegExp('\\b' + escapedId + '\\b', 'i');
    if (!idPattern.test(test.content)) {
      return { valid: false, reason: 'test-file-does-not-reference-print:' + file };
    }
    verifiedTestFiles.push(file);
  }
  return { valid: true, reason: null, verifiedTestFiles, coveredEffects: entry.coveredEffects };
}


function hasPrintReference(content, id) {
  const escapedId = normalizeId(id).replace(/-/g, '\\-');
  return new RegExp('\\b' + escapedId + '\\b', 'i').test(String(content || ''));
}
function hasDirectGameplayEvidence(id, gameplayById, candidatesById) {
  const gameplay = gameplayById.get(normalizeId(id));
  const parserCandidates = candidatesById.get(normalizeId(id)) || gameplay?.parserCandidates || [];
  return !!gameplay && gameplay.eligible === true && parserCandidates.length === 0;
}
function resolveGameplayEvidence(entry, id, context, cardKind) {
  if (!entry) return { ready: false, source: null, inheritedFrom: null, reason: null };
  if (!entry.gameplayInheritedFromPrint) {
    if (cardKind === 'trainer') {
      const trainerRuntime = context.trainerEffectById.get(normalizeId(id));
      const direct = !!trainerRuntime && trainerRuntime.runtimeReady === true &&
        entry.trainerEffectId === trainerRuntime.effectId;
      return {
        ready: direct,
        source: direct ? 'direct-trainer-runtime-audit' : null,
        inheritedFrom: null,
        reason: direct ? null : 'trainer-runtime-mapping-or-exact-effect-id-not-confirmed'
      };
    }
    const direct = hasDirectGameplayEvidence(id, context.gameplayById, context.candidatesById);
    return {
      ready: direct,
      source: direct ? 'direct-gameplay-audit' : null,
      inheritedFrom: null,
      reason: direct ? null : 'direct-gameplay-audit-not-eligible'
    };
  }

  const peerId = normalizeId(entry.gameplayInheritedFromPrint);
  if (!peerId || peerId === normalizeId(id) || !context.catalogueIds.has(peerId)) {
    return { ready: false, source: null, inheritedFrom: null, reason: 'invalid-gameplay-inheritance-peer' };
  }
  const peerEntry = context.manifestEntries.get(peerId);
  if (!peerEntry || peerEntry.gameplayInheritedFromPrint) {
    return { ready: false, source: null, inheritedFrom: peerId, reason: 'inheritance-peer-must-have-direct-evidence' };
  }
  const peerFieldReady = context.pokemonIds.has(peerId) &&
    context.completePokemonIds.has(peerId) &&
    !context.missingDetails.has(peerId) &&
    !context.incompletePokemon.has(peerId);
  const peerGameplayReady = hasDirectGameplayEvidence(
    peerId, context.gameplayById, context.candidatesById
  );
  const peerValidation = validateManifestEntry(
    peerEntry, peerId, context.testByPath, peerFieldReady, peerGameplayReady
  );
  if (!peerValidation.valid) {
    return {
      ready: false, source: null, inheritedFrom: peerId,
      reason: 'inheritance-peer-not-fully-reviewed:' + peerValidation.reason
    };
  }

  const childTests = (entry.testFiles || [])
    .map(file => context.testByPath.get(file))
    .filter(Boolean);
  const hasFingerprintRegression = childTests.some(test =>
    hasPrintReference(test.content, id) &&
    hasPrintReference(test.content, peerId) &&
    /\bgetJapanesePrintGameplayFingerprint\b/.test(test.content) &&
    /\binheritPlayablePokemonReprint\b/.test(test.content)
  );
  if (!hasFingerprintRegression) {
    return {
      ready: false, source: null, inheritedFrom: peerId,
      reason: 'missing-exact-reprint-fingerprint-regression'
    };
  }
  const hasPrintSpecificRuntimeRegression = childTests.some(test =>
    hasPrintReference(test.content, id) &&
    /\.attack\(\s*['"](?:player|opp)['"]\s*,\s*\d+\s*\)/i.test(test.content)
  );
  if (!hasPrintSpecificRuntimeRegression) {
    return {
      ready: false, source: null, inheritedFrom: peerId,
      reason: 'missing-print-specific-runtime-attack-regression'
    };
  }
  return {
    ready: true,
    source: 'verified-reprint-inheritance',
    inheritedFrom: peerId,
    reason: null
  };
}

function buildReport(japanese, effects, testFiles, coverageManifest, commitSha = null) {
  if (!Array.isArray(japanese.cataloguePrintIds) ||
      !Array.isArray(japanese.pokemonPrintIds) ||
      !Array.isArray(japanese.completePokemonDetailIds) ||
      !Array.isArray(japanese.trainerPrintIds) ||
      !Array.isArray(japanese.completeTrainerEffectTextIds)) {
    throw new Error('Japanese detail audit is missing per-print ID sets.');
  }
  if (!Array.isArray(effects.playabilityCards)) {
    throw new Error('Gameplay audit is missing per-print playabilityCards; rerun the updated effect audit.');
  }
  const catalogueIds = [...new Set(japanese.cataloguePrintIds.map(normalizeId).filter(Boolean))].sort();
  const pokemonIds = new Set(japanese.pokemonPrintIds.map(normalizeId));
  const completePokemonIds = new Set(japanese.completePokemonDetailIds.map(normalizeId));
  const trainerIds = new Set(japanese.trainerPrintIds.map(normalizeId));
  const completeTrainerIds = new Set(japanese.completeTrainerEffectTextIds.map(normalizeId));
  const missingDetails = new Set((japanese.missingJapaneseDetails || []).map(item => normalizeId(item.id)));
  const incompletePokemon = new Map((japanese.incompletePokemonDetails || [])
    .map(item => [normalizeId(item.id), item]));
  const trainerGaps = new Map((japanese.trainerEffectTextGaps || [])
    .map(item => [normalizeId(item.id), item]));
  const gameplayById = new Map(effects.playabilityCards.map(item => [normalizeId(item.id), item]));
  const trainerEffectById = new Map((effects.trainerEffectPrints || []).map(item => [normalizeId(item.id), item]));
  const candidatesById = new Map();
  for (const candidate of effects.candidates || []) {
    const id = normalizeId(candidate.id);
    if (!id) continue;
    if (!candidatesById.has(id)) candidatesById.set(id, []);
    candidatesById.get(id).push(candidate);
  }
  const testReferences = scanTestFiles(testFiles);
  const testByPath = new Map(testFiles.map(test => [test.path, test]));
  const manifestEntries = new Map((coverageManifest.entries || [])
    .map(entry => [normalizeId(entry.printId), entry]));
  const catalogueIdSet = new Set(catalogueIds);

  const cards = catalogueIds.map(id => {
    let cardKind = 'unclassified';
    let fieldGaps = [];
    let fieldReady = false;
    if (missingDetails.has(id)) {
      cardKind = 'missing-japanese-print-detail';
      fieldGaps = ['Japanese print detail record'];
    } else if (pokemonIds.has(id) || gameplayById.has(id)) {
      cardKind = 'pokemon';
      const incomplete = incompletePokemon.get(id);
      fieldReady = completePokemonIds.has(id) && !incomplete;
      fieldGaps = incomplete ? incomplete.missingFields.slice() :
        fieldReady ? [] : ['Japanese Pokémon detail completeness not established'];
    } else if (trainerIds.has(id)) {
      cardKind = 'trainer';
      const gap = trainerGaps.get(id);
      fieldGaps = gap ? ['Japanese Trainer effect text'] : [];
      fieldReady = completeTrainerIds.has(id) && !gap;
    }

    const gameplay = gameplayById.get(id) || null;
    const parserCandidates = candidatesById.get(id) || gameplay?.parserCandidates || [];
    const manifestEntry = manifestEntries.get(id);
    const trainerRuntime = trainerEffectById.get(id) || null;
    const gameplayEvidence = resolveGameplayEvidence(manifestEntry, id, {
      catalogueIds: catalogueIdSet,
      pokemonIds,
      completePokemonIds,
      missingDetails,
      incompletePokemon,
      gameplayById,
      trainerEffectById,
      candidatesById,
      manifestEntries,
      testByPath
    }, cardKind);
    const gameplayReady = gameplayEvidence.ready;
    const refs = testReferences.get(id) || [];
    let manifest = validateManifestEntry(
      manifestEntry, id, testByPath, fieldReady, gameplayReady
    );
    if (manifest.valid && cardKind === 'trainer' && manifestEntry.trainerEffectId !== trainerRuntime?.effectId) {
      manifest = { valid: false, reason: 'trainer-effect-id-does-not-match-production-runtime-map' };
    }

    const exactPrintStatus = manifest.valid ? 'pass' :
      fieldReady ? 'fields-complete-but-exact-print-not-reviewed' :
      fieldGaps.length ? 'missing-required-fields' : 'not-classified-or-not-audited';

    let gameplayStatus = 'not-in-gameplay-audit';
    if (cardKind === 'trainer') {
      if (!trainerRuntime) gameplayStatus = 'not-in-trainer-runtime-audit';
      else if (!trainerRuntime.runtimeReady) gameplayStatus = 'trainer-runtime-mapping-or-regression-incomplete';
      else if (!gameplayEvidence.ready) gameplayStatus = 'trainer-runtime-ready-needs-reviewed-manifest';
      else gameplayStatus = 'trainer-runtime-reviewed-needs-exact-print-manifest';
    } else if (gameplay) {
      if (!gameplay.eligible) gameplayStatus = 'blocked-by-gameplay-audit';
      else if (parserCandidates.length) gameplayStatus = 'parser-candidate-needs-runtime-review';
      else gameplayStatus = 'upper-bound-eligible-needs-runtime-confirmation';
    } else if (manifestEntry?.gameplayInheritedFromPrint) {
      gameplayStatus = 'reprint-inheritance-not-confirmed';
    }
    const battleStatus = manifest.valid ? 'pass' :
      refs.length ? 'test-file-reference-only-not-proof' : 'no-explicit-test-file-reference';
    const completePass = manifest.valid && exactPrintStatus === 'pass';
    if (completePass) gameplayStatus = 'pass';

    return {
      id,
      kind: cardKind,
      exactPrintData: { status: exactPrintStatus, fieldGaps },
      gameplay: {
        status: manifest.valid ? 'pass' : gameplayStatus,
        eligibleUpperBound: gameplay?.eligible === true,
        trainerRuntimeReady: cardKind === 'trainer' && trainerRuntime?.runtimeReady === true,
        trainerEffectId: trainerRuntime?.effectId || null,
        implementationSource: manifest.valid ? gameplayEvidence.source : null,
        inheritedFromPrint: manifest.valid ? gameplayEvidence.inheritedFrom : null,
        parserCandidateCount: parserCandidates.length,
        blockingReasons: gameplay?.reasons || (gameplayEvidence.reason ? [gameplayEvidence.reason] : [])
      },
      battleRegression: {
        status: manifest.valid ? 'pass' : battleStatus,
        testFileReferences: refs,
        reviewedTestFiles: manifest.verifiedTestFiles || [],
        coveredEffects: manifest.coveredEffects || []
      },
      completePass
    };
  });

  const completePassIds = cards.filter(card => card.completePass).map(card => card.id);
  const countBy = predicate => cards.filter(predicate).length;
  const summary = {
    cataloguePrints: cards.length,
    strictCompletePasses: completePassIds.length,
    strictCompletePassPercent: Number((completePassIds.length / Math.max(1, cards.length) * 100).toFixed(2)),
    exactPrintFieldCompleteCandidates: countBy(card =>
      ['pokemon', 'trainer'].includes(card.kind) &&
      card.exactPrintData.status === 'fields-complete-but-exact-print-not-reviewed'),
    exactPrintMissingOrUnclassified: countBy(card =>
      card.exactPrintData.status !== 'pass' &&
      card.exactPrintData.status !== 'fields-complete-but-exact-print-not-reviewed'),
    gameplayUpperBoundEligible: countBy(card => card.gameplay.eligibleUpperBound),
    trainerRuntimeReadyPrints: countBy(card => card.gameplay.trainerRuntimeReady),
    trainerRuntimePrintRecords: trainerEffectById.size,
    gameplayVerifiedByReprintInheritance: countBy(card => card.gameplay.implementationSource === 'verified-reprint-inheritance'),
    gameplayNotConfirmedOrBlocked: countBy(card => card.gameplay.status !== 'pass'),
    cardsWithTestFileIdReferences: countBy(card => card.battleRegression.testFileReferences.length > 0),
    battleRegressionNotExplicitlyReviewed: countBy(card => card.battleRegression.status !== 'pass'),
    unclassifiedPrints: countBy(card => card.kind === 'unclassified'),
    auditCoverage: {
      pokemonPrintsInGameplayAudit: effects.playability?.pokemonPrints || 0,
      perPrintGameplayRecords: effects.playabilityCards.length,
      effectParserCandidates: (effects.candidates || []).length,
      testFilesScanned: testFiles.length,
      reviewedManifestEntries: manifestEntries.size
    },
    note: 'A test-file ID reference is only a discovery hint. Strict pass requires a reviewed exact-print, gameplay, and battle-regression entry in the coverage manifest, plus matching audit prerequisites.'
  };
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    auditCommit: commitSha,
    summary,
    completePassIds,
    cards
  };
}

function parseArg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}
if (require.main === module) {
  try {
    const japanese = readJson(parseArg('--japanese'), 'Japanese detail');
    const effects = readJson(parseArg('--effects'), 'Gameplay effect');
    const manifestPath = path.resolve(__dirname, '..', 'docs/card-battle-regression-coverage.json');
    const coverageManifest = fs.existsSync(manifestPath)
      ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      : { schemaVersion: 1, entries: [] };
    const testsDir = path.resolve(__dirname, '..', 'tests');
    const testFiles = fs.readdirSync(testsDir)
      .filter(file => file.endsWith('.js')).sort()
      .map(file => ({
        path: 'tests/' + file,
        content: fs.readFileSync(path.join(testsDir, file), 'utf8')
      }));
    const report = buildReport(japanese, effects, testFiles, coverageManifest, process.env.GITHUB_SHA || null);
    console.log('Catalogue prints: ' + report.summary.cataloguePrints);
    console.log('Strict complete passes: ' + report.summary.strictCompletePasses);
    console.log('Field-complete candidates awaiting exact-print review: ' + report.summary.exactPrintFieldCompleteCandidates);
    console.log('Gameplay upper-bound eligible (not yet strict-pass): ' + report.summary.gameplayUpperBoundEligible);
    console.log('Prints with test-file ID references (not proof of coverage): ' + report.summary.cardsWithTestFileIdReferences);
    console.log('Unclassified prints: ' + report.summary.unclassifiedPrints);
    const outputPath = parseArg('--json');
    if (outputPath) {
      const resolved = path.resolve(process.cwd(), outputPath);
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
      fs.writeFileSync(resolved, JSON.stringify(report, null, 2) + '\n');
      console.log('Strict card completion report written to ' + resolved);
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
module.exports = { buildReport };
