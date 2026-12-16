'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { HTML_RUNTIME_PATCHES } = await import('../scripts/pages-runtime-patches.mjs');

  assert.equal(HTML_RUNTIME_PATCHES.length, 69,
    'the production runtime registry must contain all 69 registered patches');
  assert.equal(new Set(HTML_RUNTIME_PATCHES.map(([name]) => name)).size, HTML_RUNTIME_PATCHES.length,
    'every registered runtime patch must have a unique name');
  let html = fs.readFileSync('index.html', 'utf8');
  const failures = [];
  for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
    try {
      const next = applyPatch(html);
      assert.equal(typeof next, 'string', name + ' must return HTML text');
      assert.notEqual(next, html, name + ' must apply a change to the production HTML');
      html = next;
    } catch (error) {
      failures.push(name + ': ' + String(error?.message || error));
    }
  }

  assert.deepEqual(failures, [],
    'All 69 registered Pages runtime patches must apply in the exact production order');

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
  assert.ok(html.includes('Matsumoto Raid teammate board visibility patch v1'),
    'the production patch chain must include teammate-board visibility in co-op raids');
  assert.ok(html.includes('hourglass to shared pack-points conversion runtime v2'),
    'the production runtime patch chain must include hourglass-to-pack-points conversion');
  assert.ok(html.includes('card point exchange price parity and shared points v2'),
    'the production runtime patch chain must use one shared display and deduction price helper');
  assert.ok(html.includes('deck refresh gameplay preload patch v1'),
    'the production runtime patch chain must auto-load saved deck gameplay after refresh');
  assert.ok(html.includes('account-data-protection'),
    'the production runtime patch chain must include all-profile backup and storage-failure protection');
  assert.ok(html.includes('交換 ${getCardPointExchangeCost(c)}P'),
    'the production card catalogue must display the canonical point-exchange price');
  assert.ok(html.includes('Octillery persistent Active attack-failure patch v1'),
    'the production patch chain must include Octillery\'s persistent Active attack-failure effect');
  assert.ok(html.includes('battle attack state unification patch v2'),
    'the production patch chain must include unified attack availability');
  assert.ok(html.includes('getAttackAvailability(side, availabilityInst, availabilityAttack'),
    'the final production HTML must guard attack execution with the shared availability check');


  assert.ok(html.includes('custom_matsumoto_hitotoshii'), 'the private Matsumoto card must be included in the card catalogue');
  assert.ok(html.includes('custom_miyagawa_daikou'), 'the private Miyagawa card must be included in the card catalogue');
  assert.ok(html.includes('7169f06389159586e3d7ad2650265eb99a1a102eda231314240dff6b3a086f30'), 'only the SHA-256 digest of the Miyagawa redemption code may be embedded');
  assert.ok(html.includes('5554dd98ba57c48ac9b8ee353a8e8644e84d45736b914119aaff975b1a387a79'),
    'only the SHA-256 digest of the private redemption code may be embedded');
  assert.ok(html.includes("customImageUrl: '/images/matsumoto-hitotoshii.jpg'"),
    'Matsumoto must reference the supplied image');
  assert.ok(html.includes("typeof card.customImageUrl === 'string'"),
    'card image loader must prioritize the supplied private artwork');
  assert.ok(fs.existsSync('images/matsumoto-hitotoshii.jpg'),
    'the static Matsumoto artwork file must be present');
  const craftCardStart = html.indexOf('      craftCard(id) {');
  const craftCardEnd = html.indexOf('\n      },', craftCardStart);
  assert.ok(craftCardStart >= 0 && craftCardEnd > craftCardStart,
    'the point-exchange action must remain available for ordinary cards');
  const craftCardMethod = html.slice(craftCardStart, craftCardEnd);
  const privateCardGuard = craftCardMethod.indexOf("if (['custom_matsumoto_hitotoshii', 'custom_miyagawa_daikou'].includes(c.id))");
  const pointDeduction = craftCardMethod.indexOf('const balance = Number.isSafeInteger(accountMgr.data.packPoints)');
  assert.ok(privateCardGuard >= 0 && pointDeduction > privateCardGuard,
    'Matsumoto and Miyagawa must be rejected before any pack points are deducted');
  assert.match(craftCardMethod, /パックポイントでは交換できません/,
    'the direct exchange path must explain why the private card cannot be redeemed');
  const privateCardPatchSource = fs.readFileSync('functions/matsumoto-hitotoshii-card.mjs', 'utf8');
  assert.ok(privateCardPatchSource.includes("'custom_miyagawa_daikou'].includes(c.id) ? 'disabled aria-disabled="),
    'the Miyagawa exchange button must be disabled in the card catalogue template');
  assert.match(html, /コード入力限定/,
    'the disabled exchange control must explain that Matsumoto is code-only');

  assert.ok(html.includes("Matsumoto Raid dual berry equipment patch v1"),
    'the complete production runtime chain must include both raid berries');
  assert.ok(html.includes("this.o.active.raidItems = ['A2-149', 'B1-218']"),
    'every solo or co-op Matsumoto boss must start with Lum Berry and Oran Berry equipped');
  assert.ok(html.includes('source.raidItems'),
    'co-op shared boss synchronization must preserve the two raid-only berry attachments');
  assert.ok(html.includes('currentHp<=maxHp/2'),
    'Oran Berry must only trigger at or below half of the scaled boss HP');
  assert.ok(html.includes('this.clearSpecialConditions(inst)'),
    'Lum Berry must clear all Special Conditions on the raid boss');
  assert.ok(html.includes("inst.raidItems.filter(id=>id!==\"B1-218\")"),
    'the raid berries must be discarded after their individual effects resolve');


  assert.ok(html.includes("name: '良かったこの距離で', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless'], damage: 0"),
    'Yokatta Kono Kyori de must require exactly six Colorless Energy');
  assert.ok(html.includes("name: 'お祭り男', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless']"),
    'the O-matsuri Otoko attack must require exactly seven Colorless Energy');

  assert.ok(html.includes('randomOpponentPokemonDamageCount: 8'),
    'the first attack must select opponent Pokémon eight times');
  assert.ok(html.includes('attackActivationChance: 0.7'),
    'the O-matsuri Otoko attack itself must have a 70-percent activation chance');
  assert.ok(html.includes('randomOpponentBenchDamageChance: 0.25'),
    'each opposing Bench Pokémon must retain its independent 25-percent extra-damage roll');
  assert.ok(html.includes('70%の確率でワザが発動する。発動した場合、相手のバトルポケモンに999ダメージ。さらに、相手のベンチポケモンそれぞれについて25%の確率で100ダメージ。'),
    'the O-matsuri Otoko card text must distinguish 70-percent attack activation from 25-percent Bench damage');
  assert.ok(html.includes("const maxHitCount = attackingInst.cardId === 'custom_matsumoto_hitotoshii' ? 8 : 4"),
    'the existing random-damage runtime must allow eight hits only for the special card');
  assert.ok(html.includes('victoryTargetIncrease = clean.victoryTargetIncrease'),
    'the +3 victory threshold must survive online board synchronization');
  assert.ok(html.includes('getVictoryTarget(\'player\')'),
    'the increased victory target must be used by the win condition');
  const matsumotoEntryStart = html.indexOf('      matsumotoCheckActiveEntry(side) {');
  const matsumotoEntryEnd = html.indexOf('\n      },', matsumotoEntryStart);
  assert.ok(matsumotoEntryStart >= 0 && matsumotoEntryEnd > matsumotoEntryStart,
    'the Matsumoto Active-entry ability must be present as a complete battle method');
  const matsumotoEntryMethod = html.slice(matsumotoEntryStart, matsumotoEntryEnd);
  assert.ok(matsumotoEntryMethod.includes('board.victoryTargetIncrease = 3;'),
    'the Active-entry ability must increase the victory requirement by exactly three points');
  assert.ok(matsumotoEntryMethod.includes('return true;') && !matsumotoEntryMethod.includes('Math.random()'),
    'the Active-entry ability must trigger deterministically without a probability roll');
  assert.ok(matsumotoEntryMethod.includes('確定発動') && !matsumotoEntryMethod.includes('不発'),
    'the Active-entry ability must always report its guaranteed activation');
  assert.ok(html.includes("Math.min(3, Number(board?.victoryTargetIncrease) || 0)"),
    'the victory-target calculation must cap this card\'s increase at three');
  assert.ok(html.includes('![0, 3].includes(victoryTargetIncrease)'),
    'online synchronization must accept the new three-point increase');
  assert.ok(html.includes('points > 6'),
    'online synchronization must reject point totals above the new six-point victory limit');
  assert.ok(html.includes('このポケモンをバトル場に出したとき、必ず発動する。このポケモンはにげられず、自分が勝利するために必要なポイント数が3増える。'),
    'the card text must describe the guaranteed trigger and +3 victory requirement');
  assert.ok(html.includes('matsumotoRetreatLocked'),
    'the guaranteed trigger must prevent retreat');
  assert.ok(html.includes('reflectMatsumotoDamage'),
    'damage reflection must be integrated into attack damage resolution');
  const matsumotoActivationStart = html.indexOf('      resolveAttackActivationChance(side, attack, choice = null) {');
  const matsumotoActivationEnd = html.indexOf('\n      },', matsumotoActivationStart);
  assert.ok(matsumotoActivationStart >= 0 && matsumotoActivationEnd > matsumotoActivationStart,
    'the attack activation chance resolver must be present as a complete battle method');
  const matsumotoActivationMethodSource = html.slice(matsumotoActivationStart, matsumotoActivationEnd + '\n      }'.length);
  const matsumotoActivationMethod = new Function('return ({' + matsumotoActivationMethodSource + '\n});')();
  const originalRandom = Math.random;
  try {
    let endTurnCount = 0;
    const startedSides = [];
    const activationLogs = [];
    const activationBattle = {
      turn: 7,
      log: message => activationLogs.push(message),
      endTurn: () => { endTurnCount++; },
      startTurn: side => { startedSides.push(side); }
    };
    Math.random = () => 0.699;
    const success = matsumotoActivationMethod.resolveAttackActivationChance.call(
      activationBattle, 'player', { name: 'お祭り男', genericEffect: { attackActivationChance: 0.7 } }, null);
    assert.equal(success.activated, true, 'a roll below 0.7 must activate O-matsuri Otoko');
    assert.equal(success.choice.attackActivationResolved, true, 'a successful roll must be recorded to prevent rerolls');
    assert.equal(endTurnCount, 0, 'a successful activation must not end the turn before attack effects resolve');
    let retryRandomCalls = 0;
    Math.random = () => { retryRandomCalls++; return 0.99; };
    const retry = matsumotoActivationMethod.resolveAttackActivationChance.call(
      activationBattle, 'player', { name: 'お祭り男', genericEffect: { attackActivationChance: 0.7 } }, success.choice);
    assert.equal(retry.activated, true, 'a resumed attack choice must retain its original successful activation');
    assert.equal(retryRandomCalls, 0, 'resuming an attack after target selection must not roll its activation chance again');
    Math.random = () => 0.7;
    const failure = matsumotoActivationMethod.resolveAttackActivationChance.call(
      activationBattle, 'player', { name: 'お祭り男', genericEffect: { attackActivationChance: 0.7 } }, null);
    assert.equal(failure.activated, false, 'a roll of exactly 0.7 must fail the 70-percent activation check');
    assert.equal(endTurnCount, 1, 'a failed player attack activation must end the player turn');
    Math.random = () => 0.99;
    matsumotoActivationMethod.resolveAttackActivationChance.call(
      activationBattle, 'opp', { name: 'お祭り男', genericEffect: { attackActivationChance: 0.7 } }, null);
    assert.equal(activationBattle.turn, 8, 'a failed CPU attack activation must advance the turn once');
    assert.deepEqual(startedSides, ['player'], 'a failed CPU attack activation must pass play to the player');
    const noChance = matsumotoActivationMethod.resolveAttackActivationChance.call(
      activationBattle, 'player', { name: '通常ワザ', genericEffect: {} }, null);
    assert.equal(noChance.activated, true, 'attacks without an activation chance must resolve normally');
  } finally {
    Math.random = originalRandom;
  }
  const attackRuntimeStart = html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const activationCallAt = html.indexOf('const activationResult = this.resolveAttackActivationChance(side, atk, choice);', attackRuntimeStart);
  const damageResolutionAt = html.indexOf('const prev = this.calcDamagePreview(s.active, atk, opp.active, side);', attackRuntimeStart);
  assert.ok(activationCallAt > attackRuntimeStart && damageResolutionAt > activationCallAt,
    'the attack-wide 70-percent roll must happen before the Active or Bench damage is applied');
  assert.ok(html.includes('if (!activationResult.activated) return;'),
    'a failed attack-wide activation roll must stop all attack effects');
  assert.ok(html.includes('コインを1回投げ、オモテなら受けたダメージの2倍を与えたポケモンに返す（発動確率30%）。ウラなら何も起こらない。'),
    'the card text must explain the 30-percent coin-gated reflection');
  const matsumotoReflectionStart = html.indexOf('      reflectMatsumotoDamage(side, target, attacker, amount) {');
  const matsumotoReflectionEnd = html.indexOf('\n      },', matsumotoReflectionStart);
  assert.ok(matsumotoReflectionStart >= 0 && matsumotoReflectionEnd > matsumotoReflectionStart,
    'the Matsumoto reflection method must be present as a complete battle method');
  const matsumotoReflectionMethod = html.slice(matsumotoReflectionStart, matsumotoReflectionEnd);
  assert.ok(matsumotoReflectionMethod.includes('const activated = Math.random() < 0.3;'),
    'the 古田敦也じゃねえよ ability must roll a separate 30-percent chance');
  assert.ok(matsumotoReflectionMethod.includes('this.playCoinTossSequence('),
    'the reflection roll must display the shared 3D coin-toss animation');
  assert.ok(matsumotoReflectionMethod.includes('if (!activated) {') && matsumotoReflectionMethod.includes('return 0;'),
    'a tails result must not return damage');
  assert.ok(matsumotoReflectionMethod.includes('const reflected = receivedDamage * 2;'),
    'a heads result must return exactly twice the damage received');
  assert.ok(html.includes('async playCoinTossSequence(title, sub, results, resultMessages = null)'),
    'the shared coin-toss animation must support ability-specific result labels');
  assert.ok(html.includes('const resultMessage = Array.isArray(resultMessages) ? resultMessages[i] : null;'),
    'Matsumoto coin results must not display Misty-only Energy text');
  assert.ok(html.includes("(i + 1) + '回目：オモテ！水エネルギー+1！'"),
    'Misty coin toss must retain its existing water Energy result label');
  const matsumotoPatch = HTML_RUNTIME_PATCHES.find(([name]) => name === 'private Matsumoto Hitoshii special card')?.[1];
  assert.equal(typeof matsumotoPatch, 'function', 'the private Matsumoto patch must be registered');
  const twicePatched = matsumotoPatch(html);
  assert.equal(twicePatched, html, 'Matsumoto patch must be idempotent');

  console.log('All Cloudflare runtime patches apply together in production order.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
