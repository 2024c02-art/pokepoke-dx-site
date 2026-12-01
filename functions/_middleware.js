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
import { patchPackDataProxyRuntime } from './pack-data-proxy-runtime.mjs';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname !== '/' && url.pathname !== '/index.html') {
    return context.next();
  }

  const response = await context.next();
  if (!response.ok || !(response.headers.get('content-type') || '').includes('text/html')) {
    return response;
  }

  const originalHtml = await response.text();
  let html = originalHtml;
  let patched = false;
  try {
    html = patchWeaknessPreview(originalHtml);
    html = patchTeamRocketBonus(html);
    html = patchRandomActiveEvolution(html);
    html = patchTargetedAttackHeal(html);
    html = patchIgnoreActiveDefendingEffects(html);
    html = patchRandomEnergyAttachment(html);
    html = patchDunsparceEvolutionEnergyDiscard(html);
    html = patchRandomBothPokemon(html);
    html = patchRevealOpponentHand(html);
    html = patchDiscardOpponentTools(html);
    html = patchJapaneseAbilityDetails(html);
    html = patchPackDataProxyRuntime(html);
    patched = true;
  } catch (error) {
    // Fail open: never take the whole game offline if a future source edit
    // changes an exact patch anchor. The regression suite detects this drift.
    console.error('[battle-patch] A gameplay patch was not applied:', error);
  }

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  if (patched) headers.set('cache-control', 'no-store');

  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
