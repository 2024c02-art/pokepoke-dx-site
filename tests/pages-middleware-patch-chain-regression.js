'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const patches=[
    ['weakness preview',(await import('../functions/weakness-preview.mjs')).patchWeaknessPreview],
    ['Team Rocket bonus',(await import('../functions/team-rocket-bonus.mjs')).patchTeamRocketBonus],
    ['random Active evolution',(await import('../functions/random-active-evolution.mjs')).patchRandomActiveEvolution],
    ['targeted attack healing',(await import('../functions/targeted-attack-heal.mjs')).patchTargetedAttackHeal],
    ['Active defending effects',(await import('../functions/ignore-active-defending-effects.mjs')).patchIgnoreActiveDefendingEffects],
    ['random Energy attachment',(await import('../functions/random-energy-attachment.mjs')).patchRandomEnergyAttachment],
    ['Dunsparce evolution discard',(await import('../functions/dunsparce-evolution-energy-discard.mjs')).patchDunsparceEvolutionEnergyDiscard],
    ['random damage to both boards',(await import('../functions/random-both-pokemon.mjs')).patchRandomBothPokemon],
    ['opponent hand reveal',(await import('../functions/reveal-opponent-hand.mjs')).patchRevealOpponentHand],
    ['opponent Tool discard',(await import('../functions/discard-opponent-tools.mjs')).patchDiscardOpponentTools],
    ['Japanese Ability details',(await import('../functions/japanese-ability-details.mjs')).patchJapaneseAbilityDetails],
    ['Japanese card detail fields',(await import('../functions/japanese-card-detail-field-patches.mjs')).patchJapaneseCardDetailFields],
    ['Checkup Ability Knock Out',(await import('../functions/checkup-ability-ko.mjs')).patchCheckupAbilityKnockout],
    ['Energy Blender',(await import('../functions/energy-blender.mjs')).patchEnergyBlender],
    ['Moltres ex Inferno Dance',(await import('../functions/moltres-inferno-dance.mjs')).patchMoltresInfernoDance],
    ['next-turn team attack bonus',(await import('../functions/next-turn-team-attack-bonus.mjs')).patchNextTurnTeamAttackBonus],
    ['pack card-data loader',(await import('../functions/pack-data-proxy-runtime.mjs')).patchPackDataProxyRuntime],
    ['pack catalogue runtime',(await import('../functions/pack-catalogue-runtime.mjs')).patchPackCatalogueRuntime],
    ['pack opening cancellation',(await import('../functions/pack-open-cancellation.mjs')).patchPackOpenCancellation],
    ['supplemental card data parser method binding',(await import('../functions/supplemental-card-data-binding.mjs')).patchSupplementalCardDataParserBinding],
    ['Giratina ex A2b-035 exact card gameplay data',(await import('../functions/giratina-ex-card-data.mjs')).patchGiratinaExCardData],
    ['card verification/playability separation',(await import('../functions/card-verification-playability.mjs')).patchCardVerificationPlayability],
    ['Octillery persistent Active attack-failure effect',(await import('../functions/octillery-attack-failure.mjs')).patchOctilleryAttackFailure]
  ];

  let html=fs.readFileSync('index.html','utf8');
  for(const [name,apply] of patches){
    try{html=apply(html);}
    catch(error){throw new Error('Production Pages middleware patch failed at '+name+': '+error.message);}
  }

  const start=html.indexOf('      async fetchShard(setCode, kind) {');
  const end=html.indexOf('\n      async loadSet(',start);
  assert.ok(start>=0&&end>start,'the final production HTML must still contain fetchShard');
  const source=html.slice(start,end);
  assert.match(source,/\/api\/card-data\/'\+encodeURIComponent\(code\)\+'\/'\+encodeURIComponent\(kind\)/,
    'the complete middleware chain must leave the pack loader on the same-origin Pages API');
  const cdnFallback=source.indexOf('https://cdn.jsdelivr.net/gh/PocketDecks/pokemon-tcg-pocket-cards@main/data/v5/');
  const rawFallback=source.indexOf('https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/');
  assert.ok(cdnFallback>=0,'the complete middleware chain must retain jsDelivr as the first independent fallback');
  assert.ok(rawFallback>cdnFallback,'raw GitHub must be the final fallback after jsDelivr, not an earlier primary request');
  assert.match(source,/\{url:pagesUrl,cache:'force-cache'\}[\s\S]*\{url:pagesUrl,cache:'no-store'\}/,
    'the browser must retry the same-origin Pages API before using external mirrors');

  assert.match(html,/verified Japanese card detail field patch v1/,
    'the Pages patch chain must apply verified explicit no-Weakness corrections');

  assert.match(html,/Octillery persistent Active attack-failure patch v1/,
    'the Pages runtime patch chain must preserve Octillery\'s Active-only attack-failure duration');

  const cardDataStart=html.indexOf('function applySupplementalCardData(');
  const cardDataEnd=html.indexOf('\n    // Supplemental card data:',cardDataStart);
  assert.ok(cardDataStart>=0&&cardDataEnd>cardDataStart,'the supplemental card data merger must remain present');
  const cardDataMerger=html.slice(cardDataStart,cardDataEnd);
  assert.match(cardDataMerger,/CARD_DATA_SUPPLEMENT\.parseGenericAbility\(/,
    'the standalone supplemental-card merger must call the parser through its owning object');
  assert.doesNotMatch(cardDataMerger,/this\.parseGenericAbility\(/,
    'the standalone supplemental-card merger must not dereference an unbound this');
  assert.match(html,/Giratina ex A2b-035 gameplay fallback patch v1/,
    'the Pages patch chain must use Giratina ex A2b-035 gameplay data');
  assert.match(html,/自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。/,'the Giratina fallback must include its exact Japanese Ability text');
  assert.match(html,/genericEffect: \{ selfDamage: 20 \}/,
    'the Giratina fallback must preserve Chaotic Impact self-damage');

  assert.match(html,/card verification and playability separation v1/,
    'the production Pages patch chain must separate print verification from gameplay eligibility');
  assert.match(html,/card.dataVerificationConflicts.length/,
    'the production Pages patch chain must continue blocking true print-data contradictions');

  assert.match(html,/next-turn team attack bonus runtime patch v1/,
    'the production Pages patch chain must apply the next-turn whole-team attack bonus');
  assert.match(html,/nextTurnTeamAttackDamageBonusUntilTurn=this.turn\+2/,
    'the production Pages patch chain must expire the bonus after the next own turn');

  assert.match(html,/Moltres ex Inferno Dance runtime patch v1/,
    'the production Pages patch chain must apply the three-coin Moltres ex Ability resolver');
  assert.match(html,/const coinFlips = \[Math\.random\(\) < 0\.5, Math\.random\(\) < 0\.5, Math\.random\(\) < 0\.5\]/,
    'the production Pages patch chain must preserve all three Inferno Dance coin flips');

  assert.match(html,/Energy Blender shared transfer v1/,
    'the complete Pages patch chain must include the Energy Blender battle resolver');
  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('\n      },',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'the production attack method must remain available');
  const attackSource=html.slice(attackStart,attackEnd);
  assert.match(attackSource,/moveEnergyAnyAmount&&!choice\?\.energyBlenderResolved/,
    'the Pages patch chain must prompt for Energy Blender choices before resolving an attack');
  assert.match(attackSource,/applyEnergyBlenderMoves\(side,choice\.energyBlenderMoves\|\|\[\]\)/,
    'the Pages patch chain must apply selected Energy transfers during attack resolution');

  const middleware=fs.readFileSync('functions/_middleware.js','utf8');
  assert.match(middleware,/for \(const \[name, applyPatch\] of htmlPatches\)/,
    'the production middleware must apply patches independently');
  assert.match(middleware,/caches\.default/,
    'the production middleware must reuse the patched HTML through the Pages Cache API');
  assert.match(middleware,/CF_PAGES_COMMIT_SHA/,
    'the patched HTML cache key must change with every Pages deployment commit');
  assert.match(middleware,/PATCHED_HTML_CACHE_TTL_SECONDS = 31536000/,
    'the immutable deployment-SHA cache must survive long enough to avoid recurring expensive HTML patch runs');
  assert.match(middleware,/context\.waitUntil\(htmlCache\.put\(htmlCacheKey, cacheResponse\)/,
    'cache writes must not delay the visitor response');
  assert.match(middleware,/x-pages-html-patch-cache/,
    'the runtime must expose whether the patched HTML was served from cache');
  console.log('All ordered Pages middleware patch-chain regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
