'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchMatsumotoHitotoshiiCard } = await import('../functions/matsumoto-hitotoshii-card.mjs');
  const { patchMatsumotoRaidLobby } = await import('../functions/matsumoto-raid-lobby.mjs');
  const { patchMatsumotoRaidSoloBattle } = await import('../functions/matsumoto-raid-solo-battle.mjs');
  const { patchMatsumotoRaidCoopBattle } = await import('../functions/matsumoto-raid-coop-battle.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const withMatsumotoCard = patchMatsumotoHitotoshiiCard(source);
  const withLobby = patchMatsumotoRaidLobby(withMatsumotoCard);
  const patched = patchMatsumotoRaidSoloBattle(withLobby);

  assert.notEqual(patched, withLobby, 'solo raid patch must modify the lobby and battle runtime');
  assert.match(patched, /レイド戦（ソロ）/, 'the solo battle badge must use the generic raid mode name');
  assert.match(patched, /選択したレイドボスに挑戦できます。/, 'solo readiness text must refer to the selected boss, not Matsumoto specifically');
  assert.match(patched, /レイドボスを倒した！レイド成功！/, 'solo success text must be boss-neutral');
  assert.doesNotMatch(patched, /松本レイド戦（ソロ）|松本等しいに挑戦できます。|松本等しいを倒した！レイド成功！/, 'solo UI must not retain Matsumoto-specific mode copy');
  assert.match(patched, /matsumotoRaid\.startSoloBattle\(\)/, 'solo start button must call the solo battle launcher');
  assert.match(patched, /ソロレイドを開始/, 'solo start control must be labeled clearly');
  assert.match(patched, /startButton\.disabled = self\?\.ready !== true/, 'solo combat must require the player to mark ready');
  assert.match(patched, /協力レイド戦闘（準備中）/, 'coop combat must remain disabled until the multiplayer engine is ready');
  assert.match(patched, /raidBossHP: bossHp/, 'the solo launcher must pass the computed boss HP to the battle engine');
  assert.match(patched, /Math\.floor\(Number\(bossCard\.hp\)\)/, 'solo boss HP must use 1x the normal card HP after the global doubling change');
  assert.match(patched, /playerCustomDeck: deck\.cards/, 'solo battle must use the deck selected in the raid room');
  assert.match(patched, /playerEnergyTypes: deck\.energies/, 'solo battle must use the selected deck energy configuration');
  assert.match(patched, /custom_matsumoto_hitotoshii/, 'solo raid must use the existing Matsumoto card');
  assert.match(patched, /this\.o\.active\.maxHp = this\.raidConfig\.bossHp/, 'the Matsumoto instance max HP must be set to the raid HP');
  assert.match(patched, /this\.o\.nextEnergy = 'Colorless'/, 'Matsumoto must use the normal Colorless energy system');
  assert.match(patched, /cpuDifficulty: "expert"/, 'Matsumoto must use automatic expert CPU action selection');
  assert.match(patched, /this\.raidConfig && side === 'opp'/, 'the boss must not lose by deck-out because its raid deck is intentionally empty');
  assert.match(patched, /if\(!this\.raidConfig\) recipient\.points=/, 'normal points must not be awarded in a raid');
  assert.match(patched, /this\.raidConfig \? Number\(opponentNoPokemon\)/, 'the raid victory condition must be boss knockout rather than points');
  assert.match(patched, /this\.raidConfig \? Number\(playerNoPokemon\)/, 'the raid loss condition must be player field elimination');
  assert.match(patched, /accountMgr\.data\.hourglass = currentHourglass \+ this\.raidRewardAmount/, 'the raid reward must be added to the player hourglass balance');
  assert.match(patched, /Math\.min\(10000, Math\.max\(0, maxHourglass - currentHourglass\)\)/, 'raid clear reward must be 10,000 hourglasses within the existing account limit');
  assert.match(patched, /if \(win && !this\.raidRewardApplied\)/, 'the raid reward must be protected against duplicate grant calls');
  assert.match(patched, /パック砂時計\+/, 'the result screen must identify the Pack Hourglass reward');
  assert.match(patched, /classList\.toggle\('hidden', !!this\.raidConfig\)/, 'normal three-point UI must be hidden during raids');
  assert.match(patched, /Matsumoto Raid solo battle patch v1/, 'the solo patch marker must be present');
  assert.equal(patchMatsumotoRaidSoloBattle(patched), patched, 'solo raid patch must be idempotent');
  const withCoopRuntime = patchMatsumotoRaidCoopBattle(patched);
  assert.match(withCoopRuntime, /if \(matsumotoRaid\.mode === "solo"\)/,
    'the final co-op render wrapper must preserve a dedicated solo mode branch');
  assert.match(withCoopRuntime, /button\.onclick = \(\) => matsumotoRaid\.startSoloBattle\(\)/,
    'the solo branch must always reset the start-button handler to the solo launcher');
  assert.match(withCoopRuntime, /button\.onclick = \(\) => this\.startHostBattle\(\)/,
    'only co-op host mode may bind the co-op battle launcher');
  assert.match(withCoopRuntime, /協力レイドは2〜4人が参加し/,
    'the co-op lobby must explain its participant requirement rather than claim the engine is unimplemented');
  assert.equal(patchMatsumotoRaidCoopBattle(withCoopRuntime), withCoopRuntime,
    'co-op patch must remain idempotent after the solo integration patch');


  console.log('Matsumoto Raid solo battle regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
