'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

(async () => {
  const {
    HTML_RUNTIME_PATCHES
  } = await import('../scripts/pages-runtime-patches.mjs');
  const {
    resolveMantykeSplashyTossAttack,
    MARKER
  } = await import('../functions/mantyke-splashy-toss-runtime.mjs');

  const effect = {
    attachEnergyFromZone: 1,
    attachEnergyType: 'Water',
    attachEnergyTarget: 'bench',
    attachEnergyPokemonStage: 'Basic',
    attachEnergyPokemonType: null
  };
  const sourceAttack = {
    name: 'Splashy Toss',
    jpName: 'ざぶざぶトス',
    cost: [],
    damage: 0,
    damageLabel: '',
    text: 'Take a [W] Energy from your Energy Zone and attach it to 1 of your Benched Basic Pokémon.',
    genericEffect: null,
    unsupportedEffect: true
  };

  const prints = [
    { catalogKey: 'A4a-023' },
    { catalogKey: 'A4a-105' },
    { id: 'catalog_B2_210' }
  ];
  for (const card of prints) {
    const resolved = resolveMantykeSplashyTossAttack(card, sourceAttack, 0);
    assert.notEqual(resolved, sourceAttack, 'the exact Mantyke print must receive attack-time normalization');
    assert.deepEqual(resolved.genericEffect, effect, 'the three Mantyke prints must resolve the Water-to-Benched-Basic effect');
    assert.equal(resolved.damage, 0, 'Splashy Toss must remain a no-damage attack');
    assert.equal(resolved.damageLabel, '', 'Splashy Toss must not gain a damage label');
    assert.equal(resolved.unsupportedEffect, false, 'Splashy Toss must not be treated as unsupported');
    assert.equal(resolved.mantykeSplashyTossRuntime, true, 'Splashy Toss must carry its exact-print runtime dispatch tag');
    assert.deepEqual(resolved.cost, [], 'Splashy Toss must remain zero-cost');
  }

  assert.equal(
    resolveMantykeSplashyTossAttack({ catalogKey: 'A4a-024' }, sourceAttack, 0),
    sourceAttack,
    'another print in the same set must not receive the Mantyke effect'
  );
  assert.equal(
    resolveMantykeSplashyTossAttack(prints[0], { ...sourceAttack, name: '別のワザ', jpName: '' }, 0).genericEffect,
    null,
    'a different attack name must not receive the Mantyke effect'
  );
  assert.equal(
    resolveMantykeSplashyTossAttack(prints[0], sourceAttack, 1),
    sourceAttack,
    'the fallback must not affect a different attack slot'
  );

  let html = fs.readFileSync('index.html', 'utf8');
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    const next = applyPatch(html);
    assert.equal(typeof next, 'string', name + ' must return HTML text');
    assert.notEqual(next, html, name + ' must apply in production order');
    html = next;
  }

  assert.ok(html.includes(MARKER), 'the deployed production HTML must contain the Mantyke runtime patch');
  const attackStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const helperDeclarationAt = html.indexOf(
    'const resolveMantykeSplashyTossAttack = function resolveMantykeSplashyTossAttack',
    attackStart
  );
  const normalizeAt = html.indexOf(
    'let atk = resolveMantykeSplashyTossAttack(attC, declaredAtk, atkIdx);',
    attackStart
  );
  const targetSelectionAt = html.indexOf('const pickKind =', attackStart);
  const energyResolverAt = html.indexOf('if(ge.attachEnergyFromZone>0&&this.shouldApplyCoinEnergyAttachment(ge,coinHeads)){', attackStart);
  assert.ok(helperDeclarationAt > attackStart && helperDeclarationAt < normalizeAt,
    'the fallback helper must be scoped inside attack() so isolated production attack tests can run it');
  assert.ok(normalizeAt > attackStart && targetSelectionAt > normalizeAt,
    'the actual production attack() path must normalize Mantyke before selecting a Bench target');
  assert.ok(energyResolverAt > targetSelectionAt,
    'the production attack() path must reach the shared Energy Zone resolver after target selection');
  assert.ok(html.includes("atk.mantykeSplashyTossRuntime===true&&!Object.prototype.hasOwnProperty.call(choice||{},'bench')"),
    'the production attack dispatcher must explicitly enter Mantyke Bench target selection before resolving damage');
  assert.ok(html.includes("CARD_MAP[item.inst.cardId]?.stage==='Basic'"),
    'the direct Mantyke target picker must exclude evolved Pokémon');
  assert.ok(html.includes("ui.openSelectModal('ざぶざぶトス：エネルギーをつけるベンチのたねポケモンを選択'"),
    'the production dispatcher must open the Mantyke target modal');
  assert.ok(html.includes("choice={...(choice||{}),bench:eligibleMantykeTargets[0].index}"),
    'the CPU path must choose an eligible Basic Bench target before Energy resolution');
  assert.ok(html.includes("s.energyTypes.filter(type=>ge.attachEnergyRandomType"),
    'the shared Energy Zone resolver must check the available Energy type before attaching');

  const scriptStart = html.indexOf('<script>') + '<script>'.length;
  const scriptEnd = html.lastIndexOf('</script>');
  assert.ok(scriptStart >= '<script>'.length && scriptEnd > scriptStart,
    'the complete patched application must contain the inline script');
  assert.doesNotThrow(
    () => new vm.Script(html.slice(scriptStart, scriptEnd), { filename: 'mantyke-patched-app.js' }),
    'the Mantyke runtime patch must preserve valid production JavaScript'
  );

  console.log('Mantyke attack-time fallback and production target/effect dispatch regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
