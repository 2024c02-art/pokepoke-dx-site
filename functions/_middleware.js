import { patchWeaknessPreview } from './weakness-preview.mjs';
import { patchTeamRocketBonus } from './team-rocket-bonus.mjs';
import { patchRandomActiveEvolution } from './random-active-evolution.mjs';
import { patchTargetedAttackHeal } from './targeted-attack-heal.mjs';
import { patchIgnoreActiveDefendingEffects } from './ignore-active-defending-effects.mjs';
import { patchRandomEnergyAttachment } from './random-energy-attachment.mjs';
import { patchDunsparceEvolutionEnergyDiscard } from './dunsparce-evolution-energy-discard.mjs';
import { patchRandomBothPokemon } from './random-both-pokemon.mjs';
import { patchRevealOpponentHand } from './reveal-opponent-hand.mjs';
import { patchDiscardOpponentTools } from './discard-opponent-tools.mjs';
import { patchJapaneseAbilityDetails } from './japanese-ability-details.mjs';
import { patchJapaneseCardDetailFields } from './japanese-card-detail-field-patches.mjs';
import { patchCheckupAbilityKnockout } from './checkup-ability-ko.mjs';
import { patchEnergyBlender } from './energy-blender.mjs';
import { patchMoltresInfernoDance } from './moltres-inferno-dance.mjs';
import { patchNextTurnTeamAttackBonus } from './next-turn-team-attack-bonus.mjs';
import { patchPackDataProxyRuntime } from './pack-data-proxy-runtime.mjs';
import { patchPackCatalogueRuntime } from './pack-catalogue-runtime.mjs';
import { patchCardCatalogueSetKeyNormalization } from './card-catalogue-set-key-normalization.mjs';
import { patchCelesteelaUltraThrusters } from './celesteela-ultra-thrusters.mjs';
import { patchActiveDarknessRetreatReduction } from './bombirdier-retreat-reduction.mjs';
import { patchPassionateVoice } from './passionate-voice.mjs';
import { patchPassimianOffroadPass } from './passimian-offroad-pass.mjs';
import { patchPackOpenCancellation } from './pack-open-cancellation.mjs';
import { patchSupplementalCardDataParserBinding } from './supplemental-card-data-binding.mjs';
import { patchRareCandyCrossSetPreload } from './rare-candy-cross-set-preload.mjs';
import { patchGiratinaExCardData } from './giratina-ex-card-data.mjs';
import { patchCardVerificationPlayability } from './card-verification-playability.mjs';
import { patchIlimaKaiIonoTrainers } from './ilima-kai-iono-trainers.mjs';
import { patchBattleAttackAvailability } from './battle-attack-availability.mjs';
import { patchBattleAttackState } from './battle-attack-state.mjs';
import { patchOctilleryAttackFailure } from './octillery-attack-failure.mjs';
import { patchTimeRecallAttacks } from './time-recall.mjs';
import { patchVictoryStarReroll } from './victory-star.mjs';
import { patchKlefkiDismantlingKeys } from './klefki-dismantling-keys.mjs';
import { patchCopyOpponentActiveAttack } from './copy-opponent-active-attack.mjs';
import { patchBasicPokemonAbilitySuppression } from './basic-pokemon-ability-suppression.mjs';
import { patchTwoTypeEnergyDiscard } from './two-type-energy-discard.mjs';
import { patchCoinEnergyAttachment } from './coin-energy-attachment.mjs';

const PATCHED_HTML_CACHE_TTL_SECONDS = 31536000;
const PATCHED_HTML_CACHE_PATH = '/__pages_runtime_html_cache__/';

function createPatchedHTMLCacheKey(requestURL, deploymentSha) {
  const keyURL = new URL(requestURL);
  keyURL.pathname = PATCHED_HTML_CACHE_PATH + encodeURIComponent(deploymentSha || 'local');
  keyURL.search = '';
  keyURL.hash = '';
  return new Request(keyURL.toString(), { method: 'GET' });
}

function responseFromPatchedHTMLCache(cached) {
  const headers = new Headers(cached.headers);
  headers.set('cache-control', 'no-store');
  headers.set('x-pages-html-patch-cache', 'HIT');
  return new Response(cached.body, {
    status: cached.status,
    statusText: cached.statusText,
    headers
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if ((url.pathname !== '/' && url.pathname !== '/index.html') ||
      (context.request.method !== 'GET' && context.request.method !== 'HEAD')) {
    return context.next();
  }
  if (context.request.method === 'HEAD') {
    return context.next();
  }

  let htmlCache = null;
  let htmlCacheKey = null;
  let cacheStatus = 'BYPASS';
  const deploymentSha = String(context.env?.CF_PAGES_COMMIT_SHA || 'local');
  try {
    htmlCache = caches.default;
    htmlCacheKey = createPatchedHTMLCacheKey(context.request.url, deploymentSha);
    const cached = await htmlCache.match(htmlCacheKey);
    if (cached) return responseFromPatchedHTMLCache(cached);
    cacheStatus = 'MISS';
  } catch (error) {
    cacheStatus = 'ERROR';
    console.error('[pages-patch] HTML cache lookup failed:', error);
  }

  const response = await context.next();
  if (!response.ok || !(response.headers.get('content-type') || '').includes('text/html')) {
    return response;
  }

  const originalHtml = await response.text();
  let html = originalHtml;
  let patched = false;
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
    ['supplemental card data parser method binding', patchSupplementalCardDataParserBinding],
    ['Rare Candy cross-set gameplay preload', patchRareCandyCrossSetPreload],
    ['Giratina ex A2b-035 exact card gameplay data', patchGiratinaExCardData],
    ['card verification/playability separation', patchCardVerificationPlayability],
    ['Ilima, Kai, Iono and Giant Cape Trainer effects', patchIlimaKaiIonoTrainers],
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

  // A failure in one independent patch must not skip later runtime patches.
  for (const [name, applyPatch] of htmlPatches) {
    try {
      const nextHtml = applyPatch(html);
      if (typeof nextHtml !== 'string') throw new TypeError('Patch did not return HTML text.');
      if (nextHtml !== html) patched = true;
      html = nextHtml;
    } catch (error) {
      console.error('[pages-patch] '+name+' patch was not applied:', error);
    }
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  if (patched) {
    headers.set('cache-control', 'no-store');
    headers.set('x-pages-html-patch-cache', cacheStatus);
    headers.set('x-pages-runtime-commit', deploymentSha);
    if (htmlCache && htmlCacheKey) {
      try {
        const cacheHeaders = new Headers(headers);
        cacheHeaders.set('cache-control', 'public, max-age=' + PATCHED_HTML_CACHE_TTL_SECONDS);
        const cacheResponse = new Response(html, {
          status: response.status,
          statusText: response.statusText,
          headers: cacheHeaders
        });
        context.waitUntil(htmlCache.put(htmlCacheKey, cacheResponse).catch(error => {
          console.error('[pages-patch] HTML cache write failed:', error);
        }));
      } catch (error) {
        console.error('[pages-patch] HTML cache write could not be queued:', error);
      }
    }
  }

  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
