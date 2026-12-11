'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

(async () => {
  const {
    calculateMiyagawaWasshoiDamage,
    shouldMiyagawaAkannBlock,
    specialConditionCoinSucceeded,
    miyagawaIgnoresSpecialCondition,
    patchMiyagawaRaidBoss
  } = await import('../functions/miyagawa-raid-boss.mjs');
  const { HTML_RUNTIME_PATCHES } = await import('../scripts/pages-runtime-patches.mjs');

  assert.equal(calculateMiyagawaWasshoiDamage(50, 0), 50,
    'the first Wasshoi use must deal 50 damage');
  assert.equal(calculateMiyagawaWasshoiDamage(50, 1), 100,
    'the second Wasshoi use must double to 100 damage');
  assert.equal(calculateMiyagawaWasshoiDamage(50, 2), 200,
    'the third Wasshoi use must stack again to 200 damage');
  assert.equal(calculateMiyagawaWasshoiDamage(50, 3), 400,
    'Wasshoi damage doubling must continue to stack');
  assert.throws(() => calculateMiyagawaWasshoiDamage(-1, 0), /non-negative/,
    'negative base damage must be rejected');
  assert.throws(() => calculateMiyagawaWasshoiDamage(50, 1.5), /integer/,
    'fractional use counts must be rejected');

  assert.equal(shouldMiyagawaAkannBlock([false, false]), true,
    'Akann must block attacks only when both coin tosses are tails');
  assert.equal(shouldMiyagawaAkannBlock([true, false]), false,
    'one heads result must prevent the attack lock');
  assert.equal(shouldMiyagawaAkannBlock([false, true]), false,
    'a heads result on the second toss must prevent the attack lock');
  assert.equal(shouldMiyagawaAkannBlock([true, true]), false,
    'two heads results must prevent the attack lock');
  assert.throws(() => shouldMiyagawaAkannBlock([false]), /exactly two/,
    'Akann must require exactly two coin results');
  assert.equal(specialConditionCoinSucceeded(true), true);
  assert.equal(specialConditionCoinSucceeded(false), false);

  for (const condition of ['Poisoned', 'Burned', 'Asleep', 'Paralyzed', 'Confused']) {
    assert.equal(miyagawaIgnoresSpecialCondition(condition), true,
      condition + ' must be ignored by Miyagawa VTR Ability');
  }
  assert.equal(miyagawaIgnoresSpecialCondition('Healthy'), false,
    'non-special-condition values must not be classified as Special Conditions');

  const source = fs.readFileSync('index.html', 'utf8');
  let html = source;
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    const next = applyPatch(html);
    assert.equal(typeof next, 'string', name + ' must return HTML text');
    assert.notEqual(next, html, name + ' must apply its registered runtime patch');
    html = next;
  }

  assert.equal(HTML_RUNTIME_PATCHES.length, 62,
    'the production runtime registry must contain all 62 required patches');
  assert.match(html, /custom_miyagawa_daikou/,
    'the custom Miyagawa boss card must be registered in the card catalogue');
  assert.match(html, /customOnly: true/,
    'the Miyagawa card must remain excluded from normal booster acquisition');
  assert.ok(fs.existsSync('images/miyagawa-daikou.webp'),
    'the attached Miyagawa artwork must be present in the production assets');
  assert.ok(html.includes('"customImageUrl":"/images/miyagawa-daikou.webp"'),
    'the Pokédex card catalogue must reference the attached Miyagawa artwork');
  assert.ok(html.includes("customImageUrl: '/images/miyagawa-daikou.webp'"),
    'the raid runtime boss card must reference the same Miyagawa artwork');
  assert.match(html, /pack: null/,
    'the Miyagawa card must not be assigned to a normal booster pack');
  assert.ok(html.includes("'7169f06389159586e3d7ad2650265eb99a1a102eda231314240dff6b3a086f30': { key: 'DX_MIYAGAWA_DAIKOU', type: 'card', cardId: 'custom_miyagawa_daikou', amount: 1, name: '宮川大好' }"),
    'the Miyagawa-only secret code must grant exactly one Miyagawa card');
  assert.ok(html.includes("DX_MIYAGAWA_DAIKOU"),
    'Miyagawa code redemption must have a per-account one-time reward key');
  assert.ok(html.includes("ui.toast('特別カード「' + rewardDefinition.name + '」を獲得しました！')"),
    'the redemption confirmation must name the card that was granted');
  assert.ok(html.includes("if (['custom_matsumoto_hitotoshii', 'custom_miyagawa_daikou'].includes(c.id))"),
    'both private cards must be excluded from pack-point crafting and marked code-only in the catalogue');
  assert.match(html, /name: '宮川大好'/,
    'the raid boss card must display its requested name');
  assert.match(html, /hp: 300/,
    'the raid boss card must have 300 base HP');
  assert.match(html, /name: 'わっしょーい'/,
    'the Miyagawa card must contain Wasshoi');
  assert.match(html, /name: '兄さん…'/,
    'the Miyagawa card must contain Niisan');
  assert.match(html, /name: 'あかーん／ということでVTRいきましょか'/,
    'the Miyagawa card must contain the Akann Ability');
  assert.match(html, /ということでVTRいきましょか/,
    'the Miyagawa card must display the VTR special-effect immunity Ability');
  assert.match(html, /ignoreAllSpecialEffects/,
    'the existing VTR Ability must continue to suppress special effects');
  assert.match(html, /name: 'ということで次のVTRいきましょか…'/,
    'the Miyagawa card must include the new separately named VTR Ability');
  assert.match(html, /preventSpecialConditions: true/,
    'the new VTR Ability must enable explicit Special Condition immunity');
  assert.match(html, /ownEffect\.ignoreAllSpecialEffects \|\| ownEffect\.preventSpecialConditions/,
    'the Special Condition resolver must enforce the explicit immunity flag');
  assert.match(html, /どく・やけど・ねむり・マヒ・こんらんのすべての特殊状態を無視し、受けない/,
    'the new Ability text must list all five Special Conditions');
  assert.match(html, /ということで次のVTRいきましょか…/,
    'the runtime must log the new VTR Ability when a condition is blocked');
  assert.match(html, /opponentActiveSpecialEffectsIgnored/,
    'the attack resolver must suppress effects aimed at Miyagawa while preserving normal attack damage');
  assert.match(html, /ignoreAllSpecialEffects===true/,
    'attack and Ability resolution must respect Miyagawa special-effect immunity');
  assert.match(html, /ワザのダメージは通常どおり受ける/,
    'the Ability text must make clear that ordinary attack damage still applies');
  assert.match(html, /let RAID_CARD_ID = "custom_matsumoto_hitotoshii"/,
    'the raid boss selection must support changing the shared boss ID');
  assert.match(html, /raidBossCardId: this\.state\.bossCardId \|\| RAID_CARD_ID/,
    'the co-op battle must pass the selected boss ID into each client battle');
  assert.match(html, /state\.bossCardId = RAID_CARD_ID/,
    'the selected boss ID must be synchronized from the host');
  assert.match(html, /this\.raidConfig\.bossCardId/,
    'the solo raid battle must instantiate the selected boss card');
  assert.match(html, /miyagawaWasshoiUses/,
    'Wasshoi use count must persist on the boss instance for stacking');
  assert.match(html, /miyagawaNextDamageReduction/,
    'Niisan must store a one-hit damage reduction on the boss');
  assert.match(html, /miyagawaAkannUntilTurn/,
    'Akann must be represented as a visible temporary special condition');
  assert.match(html, /applyMiyagawaAkann/,
    'the Miyagawa Ability must resolve during solo and co-op boss turns');
  assert.match(html, /const heads = Math\.random\(\) < 0\.5/,
    'all recognized Special Conditions must use a 50-percent application toss');
  assert.match(html, /playCoinTossSequence/,
    'coin toss results must use the animated coin sequence');
  assert.match(html, /ねむり回復判定/,
    'Asleep recovery must show the coin animation');
  assert.match(html, /やけど回復判定/,
    'Burned recovery must show the coin animation');
  assert.match(html, /こんらん判定/,
    'Confused attack checks must show the coin animation');
  assert.equal(patchMiyagawaRaidBoss(html), html,
    'the Miyagawa raid patch must be idempotent after the production chain');

  const scriptStart = html.indexOf('<script>') + '<script>'.length;
  const scriptEnd = html.lastIndexOf('</script>');
  assert.ok(scriptStart >= '<script>'.length && scriptEnd > scriptStart,
    'the final app script must remain present');
  assert.doesNotThrow(() => new vm.Script(html.slice(scriptStart, scriptEnd)),
    'the final ordered Pages app script must remain syntactically valid');

  console.log('Miyagawa Daikou raid boss and special-condition coin regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
