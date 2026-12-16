'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');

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
    ['random opponent Pokémon damage',(await import('../functions/random-opponent-pokemon-damage.mjs')).patchRandomOpponentPokemonDamage],
    ['opponent hand reveal',(await import('../functions/reveal-opponent-hand.mjs')).patchRevealOpponentHand],
    ['opponent Tool discard',(await import('../functions/discard-opponent-tools.mjs')).patchDiscardOpponentTools],
    ['Japanese Ability details',(await import('../functions/japanese-ability-details.mjs')).patchJapaneseAbilityDetails],
    ['Japanese card detail fields',(await import('../functions/japanese-card-detail-field-patches.mjs')).patchJapaneseCardDetailFields],
    ['Checkup Ability Knock Out',(await import('../functions/checkup-ability-ko.mjs')).patchCheckupAbilityKnockout],
    ['Energy Blender',(await import('../functions/energy-blender.mjs')).patchEnergyBlender],
    ['Moltres ex Inferno Dance',(await import('../functions/moltres-inferno-dance.mjs')).patchMoltresInfernoDance],
    ['coin-gated Energy attachment',(await import('../functions/coin-energy-attachment.mjs')).patchCoinEnergyAttachment],
    ['Moltres ex three-coin Bench Energy distribution',(await import('../functions/moltres-three-coin-energy-distribution.mjs')).patchMoltresThreeCoinEnergyDistribution],
    ['next-turn team attack bonus',(await import('../functions/next-turn-team-attack-bonus.mjs')).patchNextTurnTeamAttackBonus],
    ['pack card-data loader',(await import('../functions/pack-data-proxy-runtime.mjs')).patchPackDataProxyRuntime],
    ['pack catalogue runtime',(await import('../functions/pack-catalogue-runtime.mjs')).patchPackCatalogueRuntime],
    ['pack opening cancellation',(await import('../functions/pack-open-cancellation.mjs')).patchPackOpenCancellation],
    ['supplemental card data parser method binding',(await import('../functions/supplemental-card-data-binding.mjs')).patchSupplementalCardDataParserBinding],
    ['Giratina ex A2b-035 exact card gameplay data',(await import('../functions/giratina-ex-card-data.mjs')).patchGiratinaExCardData],
    ['card verification/playability separation',(await import('../functions/card-verification-playability.mjs')).patchCardVerificationPlayability],
    ['Octillery persistent Active attack-failure effect',(await import('../functions/octillery-attack-failure.mjs')).patchOctilleryAttackFailure],
    ['Matsumoto Raid co-op battle',(await import('../functions/matsumoto-raid-coop-battle.mjs')).patchMatsumotoRaidCoopBattle],
    ['Matsumoto Raid teammate board visibility',(await import('../functions/matsumoto-raid-team-board.mjs')).patchMatsumotoRaidTeamBoard],
    ['hourglass to pack-points conversion',(await import('../functions/hourglass-point-conversion.mjs')).patchHourglassPointConversion],
    ['all-profile backup and storage protection',(await import('../functions/account-data-protection.mjs')).patchAccountDataProtection]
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

  assert.match(html,/Dragonite all-opponent-Pokémon random damage parser v1/,
    'the Pages patch chain must parse random damage that can target the opponent Active or Bench');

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
  assert.ok(middleware.includes('return context.next();'),
    'the Pages middleware must pass through without rewriting the multi-megabyte app shell');
  assert.ok(!middleware.includes('response.text()') && !middleware.includes('caches.default') && !middleware.includes('htmlPatches'),
    'the Pages middleware must not buffer or transform the full app shell at request time');

  const registry=fs.readFileSync('scripts/pages-runtime-patches.mjs','utf8');
  assert.ok(registry.includes('patchBattleAttackAvailability'),
    'the static patch registry must retain the battle runtime fix');
  assert.ok(registry.includes('patchPackDataProxyRuntime'),
    'the static patch registry must retain the pack data loader');
  assert.ok(registry.includes('patchPackCardIndex'),
    'the static patch registry must use the cached pack-to-card index');
  assert.ok(registry.includes('patchDeckBuilderFilterCache'),
    'the static patch registry must cache deck-builder card filtering');
  assert.ok(registry.includes('patchDeckRefreshPlayability'),
    'the static patch registry must preload saved deck gameplay before battle validation');
  assert.ok(registry.includes('patchCardPointExchangePricing'),
    'the static patch registry must unify card exchange display and charged prices');
  assert.ok(registry.includes('patchTimeRecallAttacks'),
    'the static patch registry must retain the Time Recall patch module');
  assert.ok(registry.includes('patchAttackEffectInitializationOrder'),
    'the static patch registry must include the generic attack effect initialization fix');
  assert.ok(registry.includes('patchMatsumotoRaidLobby'),
    'the static patch registry must include the Matsumoto Raid lobby foundation');
  assert.ok(registry.includes('patchMatsumotoHitotoshiiCard'),
    'the static patch registry must include the private Matsumoto Hitoshii special card');
  assert.ok(registry.includes('patchMatsumotoRaidCoopBattle'),
    'the static patch registry must include the co-op Matsumoto raid battle runtime');
  assert.ok(registry.includes('patchBattleOpeningTurnCoinToss'),
    'the static patch registry must include fair CPU and raid opening coin toss');
  assert.ok(registry.includes('patchMatsumotoRaidBerryItems'),
    'the static patch registry must include both raid berries for solo and co-op battles');
  assert.ok(registry.includes('patchMatsumotoRaidHostDisconnect'),
    'the static patch registry must include the 60-second host disconnect recovery runtime');
  assert.ok(registry.includes('patchMatsumotoRaidTeamBoard'),
    'the static patch registry must include live teammate-board visibility for co-op raids');
  assert.ok(registry.includes('patchHourglassPointConversion'),
    'the static patch registry must include hourglass-to-pack-points conversion');
  assert.ok(registry.includes('patchMatsumotoRaidParticipantDisconnect'),
    'the static patch registry must include the 60-second participant reconnect and elimination runtime');
  assert.ok(registry.includes('patchAttackTargetChoicePrompt'),
    'the static patch registry must preserve attack target selection when attack status is guarded');
  assert.ok(registry.includes('patchBenchDamageFormula'),
    'the static patch registry must retain the exclusive Bench damage formula correction');
  assert.equal(registry.split('\n').filter(line=>line.trimStart().startsWith("['")).length,69,
    'the static patch registry must retain all 69 runtime patches');

  const generator=fs.readFileSync('scripts/generate-pages-html.mjs','utf8');
  assert.ok(generator.includes('HTML_RUNTIME_PATCHES'),
    'the Pages build must apply the same ordered runtime patch registry');
  assert.ok(generator.includes('index-static.html'),
    'the Pages build must write a separate deployable static app shell');

  const sourceHtml=fs.readFileSync('index.html','utf8');
  assert.ok(!sourceHtml.includes('<meta name="pages-runtime-patches"'),
    'the editable app source must remain unpatched for reliable regression tests');
  const deployedHtml=fs.readFileSync('index-static.html','utf8');
  assert.ok(deployedHtml.includes('<meta name="pages-runtime-patches" content="static-v1"'),
    'the generated deployable app shell must carry its static runtime marker');

  const routeConfig=JSON.parse(fs.readFileSync('_routes.json','utf8'));
  assert.deepEqual(routeConfig.include,['/api/card-data/*','/api/support/*'],
    'card-data and support API requests should execute the Pages Worker');

  const redirects=fs.readFileSync('_redirects','utf8').split('\n');
  assert.ok(redirects.includes('/ /index-static.html 200'),
    'the site root must rewrite to the static app shell');
  assert.ok(redirects.includes('/index.html /index-static.html 200'),
    'direct index.html requests must rewrite to the static app shell');

  // Mirror the exact deploy-time registry and require every runtime patch to apply.
  const { HTML_RUNTIME_PATCHES } = await import('../scripts/pages-runtime-patches.mjs');
  let fullyPatchedHtml = sourceHtml;
  const skippedRuntimePatches = [];
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    try {
      fullyPatchedHtml = applyPatch(fullyPatchedHtml);
    } catch (error) {
      skippedRuntimePatches.push(name + ': ' + String(error?.message || error));
    }
  }
  assert.deepEqual(skippedRuntimePatches, [],
    'all runtime patches must apply in the exact deployed Pages order');

  const appScriptStart = fullyPatchedHtml.indexOf('<script>') + '<script>'.length;
  const appScriptEnd = fullyPatchedHtml.lastIndexOf('</script>');
  assert.ok(appScriptStart >= '<script>'.length && appScriptEnd > appScriptStart,
    'the fully patched app must contain its inline application script');
  assert.doesNotThrow(
    () => new vm.Script(fullyPatchedHtml.slice(appScriptStart, appScriptEnd), { filename: 'fully-patched-pages-app.js' }),
    'the exact production runtime patch chain must generate syntactically valid application JavaScript'
  );
  assert.equal(HTML_RUNTIME_PATCHES.length, 69,
    'the regression suite must exercise all 69 deployed runtime patches');
  assert.ok(fullyPatchedHtml.includes('deck refresh gameplay preload patch v1'),
    'the deployed runtime must preload active deck card sets before checking playability');
  assert.ok(fullyPatchedHtml.includes('Time Recall previous-evolution attack patch v1'),
    'the full registry must include working previous-evolution attack selection');
  assert.ok(fullyPatchedHtml.includes('CPU and raid opening coin toss patch v1'),
    'the deployed runtime must contain the fair CPU and raid opening coin toss');
  assert.ok(fullyPatchedHtml.includes('attack target choice prompt preservation patch v1'),
    'the full registry must preserve player target prompts after attack-status guards');
  assert.ok(fullyPatchedHtml.includes('Moltres ex three-coin Bench Energy distribution patch v1'),
    'the full registry must include working Moltres three-coin Bench Energy allocation');
  console.log('Static Pages app-shell delivery and ordered runtime patch regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
