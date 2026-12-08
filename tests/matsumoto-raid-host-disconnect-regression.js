'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    selectRaidHostSuccessor,
    patchMatsumotoRaidHostDisconnect
  } = await import('../functions/matsumoto-raid-host-disconnect.mjs');

  const state = {
    hostId: 'host',
    players: [
      { id: 'host', joinedAt: 1, alive: true, withdrawn: false },
      { id: 'guest-b', joinedAt: 20, alive: true, withdrawn: false },
      { id: 'guest-a', joinedAt: 10, alive: true, withdrawn: false },
      { id: 'guest-out', joinedAt: 5, alive: false, withdrawn: false },
      { id: 'guest-left', joinedAt: 2, alive: true, withdrawn: true }
    ]
  };
  const roster = [
    { id: 'host', connected: false },
    { id: 'guest-b', connected: true },
    { id: 'guest-a', connected: true },
    { id: 'guest-out', connected: true },
    { id: 'guest-left', connected: true }
  ];
  assert.equal(selectRaidHostSuccessor(state, 'host', roster).id, 'guest-a',
    'the earliest joined living participant must become the successor');
  assert.equal(selectRaidHostSuccessor(state, 'host', [
    ...roster,
    { id: 'guest-a', connected: false }
  ].filter((item, index, list) => list.findIndex(other => other.id === item.id) === index)).id, 'guest-b',
    'a known disconnected participant must not be selected over a connected successor');
  assert.equal(selectRaidHostSuccessor({
    players: [{ id: 'host', alive: true, joinedAt: 1 }]
  }, 'host'), null, 'a raid without another living player has no successor');

  let html = fs.readFileSync('index.html', 'utf8');
  const modules = [
    ['../functions/matsumoto-hitotoshii-card.mjs', 'patchMatsumotoHitotoshiiCard'],
    ['../functions/matsumoto-raid-lobby.mjs', 'patchMatsumotoRaidLobby'],
    ['../functions/matsumoto-raid-solo-battle.mjs', 'patchMatsumotoRaidSoloBattle'],
    ['../functions/matsumoto-raid-coop-battle.mjs', 'patchMatsumotoRaidCoopBattle'],
    ['../functions/matsumoto-raid-berry-items.mjs', 'patchMatsumotoRaidBerryItems']
  ];
  for (const [modulePath, exportName] of modules) {
    const imported = await import(modulePath);
    html = imported[exportName](html);
  }
  const patched = patchMatsumotoRaidHostDisconnect(html);

  assert.match(patched, /Matsumoto Raid 60-second host recovery patch v1/);
  assert.match(patched, /Date\.now\(\) \+ 60000/,
    'host recovery must use the agreed 60-second window');
  assert.match(patched, /transferRaidHostState\(copy, oldHostId, "disconnect", Math\.random\(\)\)/,
    'the current host must be marked disconnected, not voluntarily withdrawn');
  assert.match(patched, /RAID_COOP_HOST_PAUSE/,
    'a reachable host must notify all guests and pause the raid when its signalling connection drops');
  assert.match(patched, /RAID_COOP_HOST_RESUME/,
    'the original host must resume the same shared state if it reconnects within 60 seconds');
  assert.match(patched, /selectRaidHostSuccessor\(this\.state, oldHostId, matsumotoRaid\.players\)/,
    'the next host must be selected from living participants in join order');
  assert.match(patched, /this\.receiveHostMigration\(message\)/,
    'the elected successor must take over the existing invite-code room');
  assert.match(patched, /matsumotoRaidCoop\.onHostTransportLost\("guest-connection"\)/,
    'a guest must start the recovery window when its host connection closes');
  assert.match(patched, /advanceRaidCoopTurn\.toString\(\)/,
    'the production HTML must contain the host-handoff turn-advance helper');
  assert.match(patched, /transferRaidHostState\.toString\(\)/,
    'the production HTML must contain the state-transfer helper used by host migration');
  assert.equal(patchMatsumotoRaidHostDisconnect(patched), patched,
    'the host-recovery patch must be idempotent');

  console.log('Matsumoto Raid host-disconnect recovery regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
