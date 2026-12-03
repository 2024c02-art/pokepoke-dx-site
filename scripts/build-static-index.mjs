import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { patchWeaknessPreview } from '../functions/weakness-preview.mjs';
import { patchTeamRocketBonus } from '../functions/team-rocket-bonus.mjs';
import { patchRandomActiveEvolution } from '../functions/random-active-evolution.mjs';
import { patchTargetedAttackHeal } from '../functions/targeted-attack-heal.mjs';
import { patchIgnoreActiveDefendingEffects } from '../functions/ignore-active-defending-effects.mjs';
import { patchRandomEnergyAttachment } from '../functions/random-energy-attachment.mjs';
import { patchDunsparceEvolutionEnergyDiscard } from '../functions/dunsparce-evolution-energy-discard.mjs';
import { patchRandomBothPokemon } from '../functions/random-both-pokemon.mjs';
import { patchRevealOpponentHand } from '../functions/reveal-opponent-hand.mjs';
import { patchDiscardOpponentTools } from '../functions/discard-opponent-tools.mjs';
import { patchJapaneseAbilityDetails } from '../functions/japanese-ability-details.mjs';
import { patchJapaneseCardDetailFields } from '../functions/japanese-card-detail-field-patches.mjs';
import { patchCheckupAbilityKnockout } from '../functions/checkup-ability-ko.mjs';
import { patchEnergyBlender } from '../functions/energy-blender.mjs';
import { patchMoltresInfernoDance } from '../functions/moltres-inferno-dance.mjs';
import { patchNextTurnTeamAttackBonus } from '../functions/next-turn-team-attack-bonus.mjs';
import { patchPackDataProxyRuntime } from '../functions/pack-data-proxy-runtime.mjs';
import { patchPackCatalogueRuntime } from '../functions/pack-catalogue-runtime.mjs';
import { patchCardCatalogueSetKeyNormalization } from '../functions/card-catalogue-set-key-normalization.mjs';
import { patchCelesteelaUltraThrusters } from '../functions/celesteela-ultra-thrusters.mjs';
import { patchActiveDarknessRetreatReduction } from '../functions/bombirdier-retreat-reduction.mjs';
import { patchPassionateVoice } from '../functions/passionate-voice.mjs';
import { patchPassimianOffroadPass } from '../functions/passimian-offroad-pass.mjs';
import { patchPackOpenCancellation } from '../functions/pack-open-cancellation.mjs';
import { patchCardVerificationPlayability } from '../functions/card-verification-playability.mjs';
import { patchBattleAttackAvailability } from '../functions/battle-attack-availability.mjs';
import { patchBattleAttackState } from '../functions/battle-attack-state.mjs';
import { patchOctilleryAttackFailure } from '../functions/octillery-attack-failure.mjs';
import { patchTimeRecallAttacks } from '../functions/time-recall.mjs';
import { patchVictoryStarReroll } from '../functions/victory-star.mjs';
import { patchKlefkiDismantlingKeys } from '../functions/klefki-dismantling-keys.mjs';
import { patchCopyOpponentActiveAttack } from '../functions/copy-opponent-active-attack.mjs';
import { patchBasicPokemonAbilitySuppression } from '../functions/basic-pokemon-ability-suppression.mjs';
import { patchTwoTypeEnergyDiscard } from '../functions/two-type-energy-discard.mjs';
import { patchCoinEnergyAttachment } from '../functions/coin-energy-attachment.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const htmlPatches = [
  ['weakness preview', patchWeaknessPreview],
  ['Team Rocket bonus', patchTeamRocketBonus],
  ['random Active evolution', patchRandomActiveEvolution],
  ['targeted attack healing', patchTargetedAttackHeal],
  ['Active defending effects', patchIgnoreActiveDefendingEffects],
  ['random Energy attachment', patchRandomEnergyAttachment],
  ['Dunsparce evolution discard', patchDunsparceEvolutionEnergyDiscard],
  ['random damage to both boards', patchRandomBothPokemon],
  ['opponent hand reveal', patchRevealOpponentHand],
  ['opponent Tool discard', patchDiscardOpponentTools],
  ['Japanese Ability details', patchJapaneseAbilityDetails],
  ['Japanese card detail fields', patchJapaneseCardDetailFields],
  ['Checkup Ability Knock Out', patchCheckupAbilityKnockout],
  ['Energy Blender', patchEnergyBlender],
  ['Moltres ex Inferno Dance', patchMoltresInfernoDance],
  ['next-turn team attack bonus', patchNextTurnTeamAttackBonus],
  ['Celesteela Ultra Thrusters', patchCelesteelaUltraThrusters],
  ['Bombirdier Retreat reduction', patchActiveDarknessRetreatReduction],
  ['Skeledirge Passionate Voice', patchPassionateVoice],
  ['Passimian Off-Road Pass', patchPassimianOffroadPass],
  ['pack card-data loader', patchPackDataProxyRuntime],
  ['pack catalogue runtime', patchPackCatalogueRuntime],
  ['card catalogue set-key normalization', patchCardCatalogueSetKeyNormalization],
  ['pack opening request cancellation', patchPackOpenCancellation],
  ['card verification/playability separation', patchCardVerificationPlayability],
  ['battle attack availability', patchBattleAttackAvailability],
  ['battle attack state unification', patchBattleAttackState],
  ['Octillery persistent Active attack-failure effect', patchOctilleryAttackFailure],
  ['Time Recall previous-evolution attacks', patchTimeRecallAttacks],
  ['Victory Star coin reroll', patchVictoryStarReroll],
  ['Klefki Dismantling Keys', patchKlefkiDismantlingKeys],
  ['Genome Hacking / Foul Play attack copy', patchCopyOpponentActiveAttack],
  ['Alolan Muk Basic Pokémon Ability suppression', patchBasicPokemonAbilitySuppression],
  ['two-type Energy discard', patchTwoTypeEnergyDiscard],
  ['coin-gated Energy Zone attachment', patchCoinEnergyAttachment]
];

export function buildPatchedHTML(source, { onPatchError = null } = {}) {
  if (typeof source !== 'string' || !source.length) {
    throw new TypeError('The original HTML source must be a non-empty string.');
  }
  let html = source;
  for (const [name, applyPatch] of htmlPatches) {
    try {
      const nextHtml = applyPatch(html);
      if (typeof nextHtml !== 'string') {
        throw new TypeError(name + ' patch did not return HTML text.');
      }
      html = nextHtml;
    } catch (error) {
      // Match the production middleware's long-standing isolation behavior:
      // one incompatible optional patch must not prevent later patches applying.
      if (typeof onPatchError === 'function') onPatchError(name, error);
    }
  }
  return html;
}

export function buildStaticIndex({ write = false } = {}) {
  const sourcePath = path.join(repoRoot, 'index.source.html');
  const outputPath = path.join(repoRoot, 'index.html');
  const source = fs.readFileSync(sourcePath, 'utf8');
  const patchErrors = [];
  const html = buildPatchedHTML(source, {
    onPatchError: (name, error) => patchErrors.push({ name, message: String(error?.message || error) })
  });
  for (const failure of patchErrors) {
    console.warn('[static-pages-build] ' + failure.name + ' patch skipped: ' + failure.message);
  }
  if (write) fs.writeFileSync(outputPath, html, 'utf8');
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = buildStaticIndex({ write: true });
  console.log('Built static Pages HTML: ' + html.length.toLocaleString('en-US') + ' characters.');
}
