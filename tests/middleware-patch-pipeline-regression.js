'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const modules = await Promise.all([
    import('../functions/weakness-preview.mjs'),
    import('../functions/team-rocket-bonus.mjs'),
    import('../functions/random-active-evolution.mjs'),
    import('../functions/targeted-attack-heal.mjs'),
    import('../functions/ignore-active-defending-effects.mjs'),
    import('../functions/random-energy-attachment.mjs'),
    import('../functions/dunsparce-evolution-energy-discard.mjs'),
    import('../functions/random-both-pokemon.mjs'),
    import('../functions/reveal-opponent-hand.mjs'),
    import('../functions/discard-opponent-tools.mjs'),
    import('../functions/japanese-ability-details.mjs'),
    import('../functions/japanese-card-detail-field-patches.mjs'),
    import('../functions/checkup-ability-ko.mjs'),
    import('../functions/energy-blender.mjs'),
    import('../functions/moltres-inferno-dance.mjs'),
    import('../functions/next-turn-team-attack-bonus.mjs'),
    import('../functions/pack-data-proxy-runtime.mjs'),
    import('../functions/celesteela-ultra-thrusters.mjs'),
    import('../functions/bombirdier-retreat-reduction.mjs'),
    import('../functions/passionate-voice.mjs'),
    import('../functions/passimian-offroad-pass.mjs'),
    import('../functions/pack-open-cancellation.mjs'),
    import('../functions/card-verification-playability.mjs'),
    import('../functions/pack-catalogue-runtime.mjs'),
    import('../functions/battle-attack-availability.mjs'),
    import('../functions/battle-attack-state.mjs'),
    import('../functions/octillery-attack-failure.mjs'),
    import('../functions/matsumoto-hitotoshii-card.mjs')
  ]);

  const patches = [
    ['weakness preview', modules[0].patchWeaknessPreview],
    ['Team Rocket bonus', modules[1].patchTeamRocketBonus],
    ['random Active evolution', modules[2].patchRandomActiveEvolution],
    ['targeted attack healing', modules[3].patchTargetedAttackHeal],
    ['Active defending effects', modules[4].patchIgnoreActiveDefendingEffects],
    ['random Energy attachment', modules[5].patchRandomEnergyAttachment],
    ['Dunsparce evolution discard', modules[6].patchDunsparceEvolutionEnergyDiscard],
    ['random damage to both boards', modules[7].patchRandomBothPokemon],
    ['opponent hand reveal', modules[8].patchRevealOpponentHand],
    ['opponent Tool discard', modules[9].patchDiscardOpponentTools],
    ['Japanese Ability details', modules[10].patchJapaneseAbilityDetails],
    ['Japanese card detail fields', modules[11].patchJapaneseCardDetailFields],
    ['Checkup Ability Knock Out', modules[12].patchCheckupAbilityKnockout],
    ['Energy Blender', modules[13].patchEnergyBlender],
    ['Moltres ex Inferno Dance', modules[14].patchMoltresInfernoDance],
    ['next-turn team attack bonus', modules[15].patchNextTurnTeamAttackBonus],
    ['Celesteela Ultra Thrusters', modules[17].patchCelesteelaUltraThrusters],
    ['Bombirdier Retreat reduction', modules[18].patchActiveDarknessRetreatReduction],
    ['Skeledirge Passionate Voice', modules[19].patchPassionateVoice],
    ['Passimian Off-Road Pass', modules[20].patchPassimianOffroadPass],
    ['pack card-data loader', modules[16].patchPackDataProxyRuntime],
    ['pack catalogue runtime', modules[23].patchPackCatalogueRuntime],
    ['pack opening request cancellation', modules[21].patchPackOpenCancellation],
    ['card verification/playability separation', modules[22].patchCardVerificationPlayability],
    ['battle attack availability', modules[24].patchBattleAttackAvailability],
    ['battle attack state unification', modules[25].patchBattleAttackState],
    ['Octillery persistent Active attack-failure effect', modules[26].patchOctilleryAttackFailure],
    ['private Matsumoto Hitoshii special card', modules[27].patchMatsumotoHitotoshiiCard]
  ];

  let html = fs.readFileSync('index.html', 'utf8');
  const failures = [];
  for (const [name, applyPatch] of patches) {
    try {
      const next = applyPatch(html);
      assert.equal(typeof next, 'string', name + ' must return HTML text');
      html = next;
    } catch (error) {
      failures.push(name + ': ' + String(error?.message || error));
    }
  }

  assert.deepEqual(failures, [],
    'Every Cloudflare middleware patch must apply in the exact production order');

  assert.match(html, /card verification and playability separation v1/,
    'the card verification fix must be present after the full middleware patch chain');
  assert.match(html, /card\.dataVerificationStatus === 'not-verified'/,
    'unverified Japanese details must have a separate display state');
  assert.match(html, /loadSet\(sourceSet,true,false\)/,
    'pack opening must request collection data without depending on gameplay loading');

  const gateStart = html.indexOf('function canUnlockSupplementalPokemon(');
  const gateEnd = html.indexOf('\n    // Reuse an already-implemented Trainer effect', gateStart);
  assert.ok(gateStart >= 0 && gateEnd > gateStart,
    'the supplemental Pokémon playability gate must exist');
  const gate = html.slice(gateStart, gateEnd);
  assert.doesNotMatch(gate, /dataVerified/,
    'Japanese verification status must not gate battle playability');
  assert.match(gate, /dataVerificationConflicts/,
    'genuine print-data conflicts must still block automatic unlocking');

  assert.ok(html.includes('battle attack availability lazy gameplay patch v1'),
    'the production patch chain must include battle deck gameplay preloading');
  assert.ok(html.includes('Octillery persistent Active attack-failure patch v1'),
    'the production patch chain must include Octillery\'s persistent Active attack-failure effect');
  assert.ok(html.includes('battle attack state unification patch v2'),
    'the production patch chain must include unified attack availability');
  assert.ok(html.includes('getAttackAvailability(side, availabilityInst, availabilityAttack'),
    'the final production HTML must guard attack execution with the shared availability check');


  assert.ok(html.includes('custom_matsumoto_hitotoshii'), 'the private special card must be included in the card catalogue');
  assert.ok(html.includes('5554dd98ba57c48ac9b8ee353a8e8644e84d45736b914119aaff975b1a387a79'),
    'only the SHA-256 digest of the private redemption code may be embedded');
  assert.ok(html.includes("customImageUrl: '/images/matsumoto-hitotoshii.jpg'"),
    'Matsumoto must reference the supplied image');
  assert.ok(html.includes("typeof card.customImageUrl === 'string'"),
    'card image loader must prioritize the supplied private artwork');
  assert.ok(fs.existsSync('images/matsumoto-hitotoshii.jpg'),
    'the static Matsumoto artwork file must be present');

  assert.ok(html.includes("name: '良かったこの距離で', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless'], damage: 0"),
    'Yokatta Kono Kyori de must require exactly six Colorless Energy');
  assert.ok(html.includes("name: 'お祭り男', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless']"),
    'the O-matsuri Otoko attack must require exactly seven Colorless Energy');

  assert.ok(html.includes('randomOpponentPokemonDamageCount: 8'),
    'the first attack must select opponent Pokémon eight times');
  assert.ok(html.includes('randomOpponentBenchDamageChance: 0.25'),
    'the second attack must use an independent 25-percent roll for each opposing Bench Pokémon');
  assert.ok(html.includes("const maxHitCount = attackingInst.cardId === 'custom_matsumoto_hitotoshii' ? 8 : 4"),
    'the existing random-damage runtime must allow eight hits only for the special card');
  assert.ok(html.includes('victoryTargetIncrease = clean.victoryTargetIncrease'),
    'the +5 victory threshold must survive online board synchronization');
  assert.ok(html.includes('getVictoryTarget(\'player\')'),
    'the increased victory target must be used by the win condition');
  assert.ok(html.includes('Math.random() < 0.5'), 'the Active-entry ability must activate at exactly 50 percent');
  assert.ok(html.includes('matsumotoRetreatLocked'),
    'a successful 50-percent trigger must prevent retreat');
  assert.ok(html.includes('reflectMatsumotoDamage'),
    'damage reflection must be integrated into attack damage resolution');
  const twicePatched = modules[27].patchMatsumotoHitotoshiiCard(html);
  assert.equal(twicePatched, html, 'Matsumoto patch must be idempotent');

  console.log('All Cloudflare runtime patches apply together in production order.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
