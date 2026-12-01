'use strict';

const fs = require('node:fs');
const { performance } = require('node:perf_hooks');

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
    import('../functions/celesteela-ultra-thrusters.mjs'),
    import('../functions/bombirdier-retreat-reduction.mjs'),
    import('../functions/passionate-voice.mjs'),
    import('../functions/passimian-offroad-pass.mjs'),
    import('../functions/pack-data-proxy-runtime.mjs'),
    import('../functions/pack-open-cancellation.mjs'),
    import('../functions/card-verification-playability.mjs')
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
    ['Celesteela Ultra Thrusters', modules[16].patchCelesteelaUltraThrusters],
    ['Bombirdier Retreat reduction', modules[17].patchActiveDarknessRetreatReduction],
    ['Skeledirge Passionate Voice', modules[18].patchPassionateVoice],
    ['Passimian Off-Road Pass', modules[19].patchPassimianOffroadPass],
    ['pack card-data loader', modules[20].patchPackDataProxyRuntime],
    ['pack opening request cancellation', modules[21].patchPackOpenCancellation],
    ['card verification/playability separation', modules[22].patchCardVerificationPlayability]
  ];

  let html = fs.readFileSync('index.html', 'utf8');
  console.log('[middleware cost] input chars=' + html.length +
    '; heap=' + Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MiB');
  const totalStart = performance.now();
  const measurements = [];
  for (const [name, apply] of patches) {
    const beforeHeap = process.memoryUsage().heapUsed;
    const started = performance.now();
    const next = apply(html);
    const elapsed = performance.now() - started;
    assertString(next, name);
    html = next;
    measurements.push({ name, ms: Number(elapsed.toFixed(2)),
      heapDeltaMiB: Number(((process.memoryUsage().heapUsed - beforeHeap) / 1024 / 1024).toFixed(2)) });
    console.log('[middleware cost] ' + name + ': ' + elapsed.toFixed(2) +
      ' ms; heap delta ' + measurements[measurements.length - 1].heapDeltaMiB +
      ' MiB; heap now ' + Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MiB');
  }
  console.log('[middleware cost] total=' + (performance.now() - totalStart).toFixed(2) +
    ' ms; final chars=' + html.length +
    '; heap=' + Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MiB');
  const heaviest = [...measurements].sort((a, b) => b.ms - a.ms).slice(0, 5);
  console.log('[middleware cost] slowest=' + JSON.stringify(heaviest));
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

function assertString(value, label) {
  if (typeof value !== 'string') throw new TypeError(label + ' returned a non-string');
}
