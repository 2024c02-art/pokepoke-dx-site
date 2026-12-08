'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    calculateRaidBossHp,
    createRaidCoopState,
    advanceRaidCoopTurn,
    advanceRaidCoopRound,
    patchMatsumotoRaidCoopBattle
  } = await import('../functions/matsumoto-raid-coop-battle.mjs');

  assert.equal(calculateRaidBossHp(500, 2), 500, 'two players use the normal 500 HP');
  assert.equal(calculateRaidBossHp(500, 3), 750, 'three players use 1.5x HP');
  assert.equal(calculateRaidBossHp(500, 4), 1000, 'four players use 2x HP');
  assert.throws(() => calculateRaidBossHp(500, 1), /2 to 4 players/,
    'the co-op HP calculator must reject solo mode');
  assert.throws(() => calculateRaidBossHp(501, 3), /integer/,
    'the HP calculator must not silently round an unsupported fractional HP');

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
  assert.equal(state.bossHp, 1000);
  assert.equal(state.actionTime, 60);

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
  assert.equal(state.phase, 'order');
  assert.deepEqual(state.order, ['p1', 'p3', 'p4'],
    'the next round order must omit eliminated players');

  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchMatsumotoRaidCoopBattle(source);
  assert.notEqual(patched, source, 'the co-op battle patch must modify the source HTML');
  assert.match(patched, /id="raid-coop-toolbar"/,
    'the battle screen must contain the co-op status and order toolbar');
  assert.match(patched, /matsumotoRaidCoop\.confirmTurnOrder/,
    'the room creator must be able to confirm the action order');
  assert.match(patched, /matsumotoRaidCoop\.moveOrder/,
    'the room creator must be able to change the action order');
  assert.match(patched, /RAID_COOP_PLAYER_DONE/,
    'player-turn completion must be sent to the host coordinator');
  assert.match(patched, /RAID_COOP_BOSS_DONE/,
    'the selected boss-target client must report boss-turn completion');
  assert.match(patched, /RAID_COOP_BOSS_STATE/,
    'the shared Matsumoto state must be synchronized to all clients');
  assert.match(patched, /startActionTimer\(\)/,
    'each active player must receive an individual action timer');
  assert.match(patched, /Math\.random\(\) \* alive\.length/,
    'the boss target must be selected randomly from living players');
  assert.match(patched, /matsumoto-raid-coop/,
    'the Pages app shell must carry the co-op runtime marker');
  assert.equal(patchMatsumotoRaidCoopBattle(patched), patched,
    'the co-op battle patch must be idempotent');

  console.log('Matsumoto Raid co-op battle regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
