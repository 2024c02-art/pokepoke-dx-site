'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    calculateRaidBossHp,
    createRaidCoopState,
    shuffleRaidPlayerIds,
    completeRaidCoopFieldSetup,
    advanceRaidCoopTurn,
    advanceRaidCoopRound,
    activateRaidLocalBattleState,
    transferRaidHostState,
    patchMatsumotoRaidCoopBattle
  } = await import('../functions/matsumoto-raid-coop-battle.mjs');

  assert.equal(calculateRaidBossHp(500, 2), 1000, 'two players use 2x the normal 500 HP after the global doubling change');
  assert.equal(calculateRaidBossHp(500, 3), 1500, 'three players use 3x HP after the global doubling change');
  assert.equal(calculateRaidBossHp(500, 4), 2000, 'four players use 4x HP after the global doubling change');
  assert.throws(() => calculateRaidBossHp(500, 1), /2 to 4 players/,
    'the co-op HP calculator must reject solo mode');
  assert.equal(calculateRaidBossHp(501, 3), 1503,
    'integer base HP must scale exactly by the doubled three-player multiplier');
  assert.throws(() => calculateRaidBossHp(500.5, 3), /positive integer/,
    'the HP calculator must reject a fractional base-card HP value');

  const players = [
    { id: 'p3', name: 'Player 3', joinedAt: 30 },
    { id: 'p1', name: 'Player 1', joinedAt: 10 },
    { id: 'p2', name: 'Player 2', joinedAt: 20 },
    { id: 'p4', name: 'Player 4', joinedAt: 40 }
  ];
  let state = createRaidCoopState(players, 1000, 60);
  assert.deepEqual(state.order, ['p1', 'p2', 'p3', 'p4'],
    'initial order must follow the room join order');
  assert.equal(state.phase, 'field-setup');
  assert.equal(createRaidCoopState(players, 1000, 60, 0.25).firstTurnSide, 'players',
    'a coin result below 0.5 gives the player team the first turn');
  assert.equal(createRaidCoopState(players, 1000, 60, 0.5).firstTurnSide, 'boss',
    'a coin result at the 0.5 boundary gives the boss the first turn');
  assert.equal(createRaidCoopState(players, 1000, 60, 0.999).firstTurnSide, 'boss',
    'a coin result above 0.5 gives the boss the first turn');
  assert.throws(() => createRaidCoopState(players, 1000, 60, 1), /Opening turn random value/,
    'the shared opening coin result must be in the valid half-open random range');
  assert.equal(state.bossHp, 1000);
  assert.equal(state.actionTime, 60);

  assert.deepEqual(shuffleRaidPlayerIds(['p1', 'p2', 'p3'], () => 0), ['p2', 'p3', 'p1'],
    'the automatic order must use a genuine shuffle rather than room join order');
  assert.throws(() => shuffleRaidPlayerIds(['p1', 'p1'], () => 0), /non-empty and unique/,
    'the shuffle must reject duplicate player IDs');

  const waitingSetup = createRaidCoopState(players.slice(0, 3), 500, 60, 0.25);
  waitingSetup.players[0].fieldReady = true;
  waitingSetup.players[1].fieldReady = true;
  assert.equal(completeRaidCoopFieldSetup(waitingSetup, () => 0), null,
    'the battle must not unlock until every living player has confirmed initial placement');
  waitingSetup.players[2].fieldReady = true;
  const completedSetup = completeRaidCoopFieldSetup(waitingSetup, () => 0);
  assert.equal(completedSetup.phase, 'player',
    'once every player is ready, the first player turn must start automatically without a manual order confirmation');
  assert.deepEqual(completedSetup.order, ['p2', 'p3', 'p1']);
  assert.equal(completedSetup.currentPlayerId, completedSetup.order[0]);
  assert.equal(completedSetup.turnIndex, 0);

  const bossFirstSetup = createRaidCoopState(players.slice(0, 3), 500, 60, 0.75);
  bossFirstSetup.players.forEach(player => { player.fieldReady = true; });
  const completedBossFirstSetup = completeRaidCoopFieldSetup(bossFirstSetup, () => 0);
  assert.equal(completedBossFirstSetup.phase, 'boss',
    'the opening coin toss must still allow the boss to act first after field setup');
  assert.equal(completedBossFirstSetup.order.length, 3);

  state.phase = 'player';
  state.currentPlayerId = 'p1';
  state.turnIndex = 0;
  state = advanceRaidCoopTurn(state);
  assert.equal(state.phase, 'player');
  assert.equal(state.currentPlayerId, 'p2',
    'the next player must receive the next action in the confirmed order');

  state.players.find(player => player.id === 'p2').alive = false;
  state = advanceRaidCoopTurn(state);
  assert.equal(state.phase, 'player');
  assert.equal(state.currentPlayerId, 'p3',
    'an eliminated current player must not cause the order to restart at its first entry');

  state.currentPlayerId = 'p4';
  state = advanceRaidCoopTurn(state);
  assert.equal(state.phase, 'boss',
    'the boss must act once after every living player has acted');

  state = advanceRaidCoopRound(state);
  assert.equal(state.round, 2);
  assert.equal(state.phase, 'player',
    'the next round must begin automatically after the boss acts');
  assert.deepEqual([...state.order].sort(), ['p1', 'p3', 'p4'],
    'the next round order must include all and only living players');
  assert.equal(state.currentPlayerId, state.order[0]);
  assert.equal(state.turnIndex, 0);
  assert.equal(new Set(state.order).size, 3,
    'the random next-round order must contain each living player exactly once');

  const hostBattleAfterSetup = {
    phase: 'setup', setupStarted: false, localSetupReady: false, currentSide: 'player'
  };
  assert.equal(activateRaidLocalBattleState(hostBattleAfterSetup, {
    phase: 'order'
  }), true, 'all-player field readiness must release each local battle from setup');
  assert.deepEqual(hostBattleAfterSetup, {
    phase: 'play', setupStarted: true, localSetupReady: true, currentSide: 'raid-wait'
  }, 'the local battle must enter play and wait for the automatically selected first player');
  assert.equal(activateRaidLocalBattleState(hostBattleAfterSetup, {
    phase: 'order'
  }), false, 'duplicate shared-state updates must not restart the local setup transition');

  const stillSettingUp = { phase: 'setup', setupStarted: false, localSetupReady: false, currentSide: 'player' };
  assert.equal(activateRaidLocalBattleState(stillSettingUp, {
    phase: 'field-setup'
  }), false, 'a client must remain in setup until all living players report field readiness');
  assert.equal(stillSettingUp.phase, 'setup',
    'a premature or incomplete readiness packet must not unlock the battle');

  const hostTurnState = createRaidCoopState(players.slice(0, 3), 500, 60);
  hostTurnState.phase = 'player';
  hostTurnState.order = ['p1', 'p2', 'p3'];
  hostTurnState.turnIndex = 0;
  hostTurnState.currentPlayerId = 'p1';
  const afterHostVoluntaryExit = transferRaidHostState(hostTurnState, 'p1', 'voluntary', 0);
  assert.equal(afterHostVoluntaryExit.currentPlayerId, 'p2',
    'when the outgoing host owns the current turn, the next living player must receive it');
  assert.equal(afterHostVoluntaryExit.players.find(player => player.id === 'p1').alive, false);
  assert.equal(afterHostVoluntaryExit.players.find(player => player.id === 'p1').withdrawn, true,
    'a voluntarily leaving host must be ineligible for the clear reward');

  const bossTargetState = createRaidCoopState(players.slice(0, 3), 500, 60);
  bossTargetState.phase = 'boss';
  bossTargetState.order = ['p1', 'p2', 'p3'];
  bossTargetState.bossTargetId = 'p1';
  const afterHostTargetExit = transferRaidHostState(bossTargetState, 'p1', 'voluntary', 0.5);
  assert.equal(afterHostTargetExit.bossTargetId, 'p3',
    'if the departing host was selected for the boss action, a living player must be selected instead');

  const initialBossFirstState = createRaidCoopState(players.slice(0, 3), 500, 60, 0.75);
  initialBossFirstState.players.forEach(player => { player.fieldReady = true; });
  const migratedBossFirstState = transferRaidHostState(initialBossFirstState, 'p1', 'disconnect', 0.99);
  assert.equal(migratedBossFirstState.firstTurnSide, 'boss');
  assert.equal(migratedBossFirstState.phase, 'boss',
    'a host disconnect during completed field setup must preserve the shared boss-first coin result');
  assert.ok(['p2', 'p3'].includes(migratedBossFirstState.bossTargetId),
    'the boss-first opening action must target a remaining living player after host migration');

    const disconnectedHostState = transferRaidHostState(hostTurnState, 'p1', 'disconnect', 0);
  assert.equal(disconnectedHostState.players.find(player => player.id === 'p1').withdrawn, false,
    'a disconnected host must not be treated as a voluntary withdrawal for reward eligibility');

  const finalHostState = createRaidCoopState([{ id: 'only', joinedAt: 1 }, { id: 'already-out', joinedAt: 2 }], 250, 60);
  finalHostState.players.find(player => player.id === 'already-out').alive = false;
  finalHostState.phase = 'player';
  finalHostState.order = ['only', 'already-out'];
  finalHostState.currentPlayerId = 'only';
  const afterLastHostExit = transferRaidHostState(finalHostState, 'only', 'voluntary', 0);
  assert.equal(afterLastHostExit.phase, 'finished');
  assert.equal(afterLastHostExit.result, 'lose',
    'a raid must fail when the departing host is the last living player');

  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchMatsumotoRaidCoopBattle(source);
  assert.notEqual(patched, source, 'the co-op battle patch must modify the source HTML');
  assert.match(patched, /レイド協力戦/, 'the co-op toolbar must use a generic raid title');
  assert.match(patched, /レイド戦（協力）/, 'the co-op battle badge must use the generic raid mode name');
  assert.match(patched, /選択したレイドボスに挑戦できます。/, 'co-op readiness copy must refer to the selected boss');
  assert.match(patched, /レイドボスを倒した！協力レイド成功！/, 'co-op success copy must be boss-neutral');
  assert.doesNotMatch(patched, /松本レイド協力戦|松本レイド戦（協力）|松本等しいに挑戦できます。|松本等しいを倒した！協力レイド成功！/, 'co-op UI must not use Matsumoto as the raid mode name');
  assert.match(patched, /id="raid-coop-toolbar"/,
    'the battle screen must contain the co-op status and order toolbar');
  assert.match(patched, /ランダム行動順/,
    'the co-op toolbar must show that the action order is randomized automatically');
  assert.doesNotMatch(patched, /raid-coop-order-confirm/,
    'the co-op toolbar must no longer require manual order confirmation');
  assert.match(patched, /const RAID_CARD_ID = "custom_matsumoto_hitotoshii"/,
    'the browser runtime must declare the raid boss card ID used by co-op state sync');
  assert.match(patched, /const VALID_ACTION_TIMES = \[0,30,60,90,120,180\]/,
    'the browser runtime must include the allowed per-player timer values');
  assert.match(patched, /function calculateRaidBossHp\(baseHp, playerCount\)/,
    'the browser runtime must include the doubled shared boss HP calculator');
  assert.match(patched, /function createRaidCoopState\(players, bossHp, actionTime = 60, openingRoll = Math\.random\(\)\)/,
    'the browser runtime must include the co-op shared state initializer');
  assert.match(patched, /function shuffleRaidPlayerIds\(playerIds, random = Math\.random\)/,
    'the static browser payload must include the player-order shuffle helper');
  assert.match(patched, /function completeRaidCoopFieldSetup\(state, random = Math\.random\)/,
    'the static browser payload must include the all-ready setup transition helper');
  assert.match(patched, /function beginRaidCoopPlayerRound\(state, random = Math\.random\)/,
    'the static browser payload must include the random first-player transition helper');
  assert.match(patched, /function advanceRaidCoopRound\(state, random = Math\.random\)/,
    'the browser runtime must include a randomized automatic co-op round transition helper');
  assert.match(patched, /function activateRaidLocalBattleState\(battleState, raidState\)/,
    'the browser runtime must include the local setup-to-play transition helper');
  assert.match(patched, /firstTurnSide: Number\(openingRoll\) < 0\.5 \? 'players' : 'boss'/,
    'the host must store one shared 50/50 opening-side result');
  assert.match(patched, /playOpeningTurnCoinToss\(this\.state\.firstTurnSide === "players"/,
    'every co-op participant must see the same opening coin-toss result');
  assert.match(patched, /battle\.isFirstTurnPlayer = this\.state\.firstTurnSide === "players"/,
    'the first-turn energy rule must match the shared coin result');
  assert.match(patched, /this\.state\?\.phase === "boss"\) \{ this\.startBossTurn\(\); return; \}/,
    'a boss-first coin result must start with the raid boss action after all field-ready messages arrive');
  assert.match(patched, /activateRaidLocalBattleState\(battle, this\.state\)/,
    'each client must switch its local battle to play when the host publishes completed field setup');
  assert.match(patched, /completeRaidCoopFieldSetup\(this\.state\)/,
    'the host must automatically enter the first player/boss turn when all initial placements are confirmed');
  assert.match(patched, /sendFieldReadyAttempt\(\)/,
    'guests must retry the initial-placement notification until the host echoes the ready state');
  assert.match(patched, /fieldReadyAcknowledged/,
    'the setup UI must distinguish a local click from a host-confirmed setup notification');
  assert.match(patched, /RAID_COOP_FIELD_READY/,
    'the host must receive per-player initial-placement completion packets');
  assert.match(patched, /shuffleRaidPlayerIds\(alive\.map\(player => player\.id\), random\)/,
    'each new round must randomize the living players rather than preserve room order');
  assert.match(patched, /updateWaitBanner\(\)/,
    'the battle banner must refresh when the shared raid phase changes');
  assert.match(patched, /バトル場にたねポケモンを置き「バトル開始！」を押してください。/,
    'a player who has not completed setup must see the required setup action');
  assert.match(patched, /初期配置待ち：/,
    'a ready player must see the names of participants whose initial setup is still pending');
  assert.match(patched, /初期配置の送信確認が取れませんでした。/,
    'a guest whose ready packet is not acknowledged must be allowed to retry instead of waiting forever');
  assert.match(patched, /button\.disabled = false/,
    'a failed setup acknowledgement must re-enable the local setup button');

  assert.doesNotMatch(patched, /onclick=.*matsumotoRaidCoop\.moveOrder/,
    'the co-op UI must not offer manual action-order changes');
  assert.match(patched, /RAID_COOP_PLAYER_DONE/,
    'player-turn completion must be sent to the host coordinator');
  assert.match(patched, /RAID_COOP_BOSS_DONE/,
    'the selected boss-target client must report boss-turn completion');
  assert.match(patched, /RAID_COOP_STATE/,
    'the shared Matsumoto state must be synchronized to all clients');
  assert.match(patched, /startActionTimer\(\)/,
    'each active player must receive an individual action timer');
  assert.match(patched, /Math\.random\(\) \* alive\.length/,
    'the boss target must be selected randomly from living players');
  assert.match(patched, /RAID_COOP_HOST_MIGRATE/,
    'voluntary host migration must be sent to every connected room member');
  assert.match(patched, /transferHostOnVoluntaryExit/,
    'the host leave action must transfer authority instead of closing the room');
  assert.match(patched, /openTransferredHostPeer/,
    'the new host must reopen the existing room PeerJS identifier');
  assert.match(patched, /reconnectTransferredGuest/,
    'other clients must reconnect through the unchanged invite code');
  assert.match(patched, /matsumotoRaid\.migrationPeer/,
    'the migrated host server peer must be cleaned up with the room');
  assert.match(patched, /matsumoto-raid-coop/,
    'the Pages app shell must carry the co-op runtime marker');
  assert.equal(patchMatsumotoRaidCoopBattle(patched), patched,
    'the co-op battle patch must be idempotent');

  console.log('Matsumoto Raid co-op battle regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
