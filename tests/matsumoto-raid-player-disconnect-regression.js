'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    expireRaidParticipantState,
    patchMatsumotoRaidParticipantDisconnect
  } = await import('../functions/matsumoto-raid-player-disconnect.mjs');

  const base = {
    version: 1, phase: 'player', round: 3, bossHp: 700, bossMaxHp: 1000,
    order: ['p1', 'p2', 'p3'], turnIndex: 1, currentPlayerId: 'p2', bossTargetId: null,
    players: [
      { id: 'p1', joinedAt: 1, alive: true, connected: true, fieldReady: true, withdrawn: false },
      { id: 'p2', joinedAt: 2, alive: true, connected: false, fieldReady: true, withdrawn: false },
      { id: 'p3', joinedAt: 3, alive: true, connected: true, fieldReady: true, withdrawn: false }
    ]
  };
  const afterCurrentPlayerExpires = expireRaidParticipantState(base, 'p2');
  assert.equal(afterCurrentPlayerExpires.players.find(player => player.id === 'p2').alive, false);
  assert.equal(afterCurrentPlayerExpires.players.find(player => player.id === 'p2').withdrawn, false,
    'a player lost to a connection timeout remains eligible for the clear reward');
  assert.equal(afterCurrentPlayerExpires.phase, 'player');
  assert.equal(afterCurrentPlayerExpires.currentPlayerId, 'p2',
    'the current turn is left unchanged because the remaining-raid disconnect policy is unresolved');

  const lastPlayerExpires = expireRaidParticipantState({
    ...base, order: ['p3'], currentPlayerId: 'p3', turnIndex: 0,
    players: [{ id: 'p3', joinedAt: 3, alive: true, connected: false, fieldReady: true }]
  }, 'p3');
  assert.equal(lastPlayerExpires.phase, 'finished');
  assert.equal(lastPlayerExpires.result, 'lose',
    'the raid fails only when the final living participant is eliminated');

  const bossTargetExpires = expireRaidParticipantState({
    ...base, phase: 'boss', currentPlayerId: null, bossTargetId: 'p2',
    players: base.players.map(player => ({ ...player, connected: player.id !== 'p2' }))
  }, 'p2', 0.9);
  assert.equal(bossTargetExpires.phase, 'boss');
  assert.equal(bossTargetExpires.bossTargetId, 'p2',
    'the boss target is left unchanged because the remaining-raid disconnect policy is unresolved');

  const setupExpires = expireRaidParticipantState({
    ...base, phase: 'field-setup', currentPlayerId: null, turnIndex: -1,
    players: base.players.map(player => ({ ...player, fieldReady: player.id !== 'p3' }))
  }, 'p3');
  assert.equal(setupExpires.phase, 'field-setup',
    'the remaining-raid phase is not advanced automatically when a non-host participant expires');

  let html = fs.readFileSync('index.html', 'utf8');
  const modules = [
    ['../functions/matsumoto-hitotoshii-card.mjs', 'patchMatsumotoHitotoshiiCard'],
    ['../functions/matsumoto-raid-lobby.mjs', 'patchMatsumotoRaidLobby'],
    ['../functions/matsumoto-raid-solo-battle.mjs', 'patchMatsumotoRaidSoloBattle'],
    ['../functions/matsumoto-raid-coop-battle.mjs', 'patchMatsumotoRaidCoopBattle'],
    ['../functions/matsumoto-raid-berry-items.mjs', 'patchMatsumotoRaidBerryItems'],
    ['../functions/matsumoto-raid-host-disconnect.mjs', 'patchMatsumotoRaidHostDisconnect']
  ];
  for (const [modulePath, exportName] of modules) {
    const imported = await import(modulePath);
    html = imported[exportName](html);
  }
  const patched = patchMatsumotoRaidParticipantDisconnect(html);
  assert.match(patched, /Matsumoto Raid participant 60-second reconnect patch v1/);
  assert.match(patched, /if \(attempt >= 120\)/,
    'guest reconnection attempts must continue across the full 60-second grace period');
  assert.match(patched, /handleParticipantTransportLost/);
  assert.match(patched, /expireParticipantTransportLoss/);
  assert.match(patched, /restoreParticipantTransport/);
  assert.match(patched, /peer\.reconnect\(\)/,
    'a participant whose own signalling connection drops must reconnect its PeerJS client');
  assert.match(patched, /pauseForLocalPeerLoss/,
    'a participant-side transport loss must pause only that participant while reconnecting');
  assert.match(patched, /resumeAfterLocalPeerRestored/,
    'a participant who reconnects within 60 seconds must resume their preserved turn state');
  assert.match(patched, /localPeerExpired/,
    'a participant reconnecting after the 60-second grace period must remain a spectator');
  assert.match(patched, /RAID_COOP_ELIMINATED/,
    'a participant who reconnects after expiry must synchronize their elimination with the host');
  assert.match(patched, /matsumotoRaid\.conn\?\.open && deck/,
    'an existing data connection must be reused when the PeerJS signalling socket reconnects');
  assert.match(patched, /60-second reconnect patch v1/);
  assert.equal(patchMatsumotoRaidParticipantDisconnect(patched), patched,
    'the participant disconnect patch must be idempotent');

  console.log('Matsumoto Raid participant disconnect recovery regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});