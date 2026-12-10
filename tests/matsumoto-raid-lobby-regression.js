'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchMatsumotoRaidLobby } = await import('../functions/matsumoto-raid-lobby.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchMatsumotoRaidLobby(source);

  assert.notEqual(patched, source, 'the raid lobby patch must modify the source HTML');
  assert.match(patched, /レイド戦/, 'the home screen must expose the generic Raid entry');
  assert.doesNotMatch(patched, /松本レイド戦/, 'the raid mode must no longer be named after Matsumoto');
  assert.match(patched, /data-tab="raid"/, 'the battle lobby must expose a Matsumoto Raid tab');
  assert.match(patched, /id="lobby-panel-raid"/, 'the Matsumoto Raid panel must be inserted');
  assert.match(patched, /id="raid-join-code"/, 'the room join code input must be present');
  assert.match(patched, /id="raid-deck-select"/, 'the saved-deck selector must be present');
  assert.match(patched, /<option value="30">30秒<\/option>/, '30-second action time must be available');
  assert.match(patched, /<option value="60" selected>60秒<\/option>/, '60-second action time must be the default');
  assert.match(patched, /<option value="90">90秒<\/option>/, '90-second action time must be available');
  assert.match(patched, /<option value="120">120秒<\/option>/, '120-second action time must be available');
  assert.match(patched, /<option value="180">180秒<\/option>/, '180-second action time must be available');
  assert.match(patched, /<option value="0">制限時間なし<\/option>/, 'unlimited action time must be available');
  assert.match(patched, /id="raid-chat-messages"/, 'the room chat panel must be present');
  assert.match(patched, /最大4人/, 'the UI must state the four-player limit');
  assert.match(patched, /レイド戦闘（準備中）/, 'raid combat must remain explicitly disabled until the battle engine is connected');
  assert.match(patched, /disabled class="w-full py-3 rounded-xl bg-slate-300/, 'the raid start control must not launch an unimplemented combat mode');

  const runtimeStart = patched.indexOf('const matsumotoRaid = {');
  const runtimeEnd = patched.indexOf('\n\n    const ui = {', runtimeStart);
  assert.ok(runtimeStart >= 0 && runtimeEnd > runtimeStart, 'the runtime controller must be injected exactly before the UI controller');
  const runtime = patched.slice(runtimeStart, runtimeEnd);
  assert.match(runtime, /pokepokedx-p20-raid-/, 'raid rooms must use a distinct PeerJS namespace');
  assert.match(runtime, /this\.players\.length >= 4/, 'the host must reject a fifth player');
  assert.match(runtime, /onlineLobby\.validatePeerDeck/, 'incoming decks must use existing deck validation');
  assert.match(runtime, /RAID_READY/, 'ready-state updates must be synchronized');
  assert.match(runtime, /RAID_CHAT/, 'room chat messages must be synchronized');
  assert.match(runtime, /slice\(0, 200\)/, 'chat messages must be length-limited');
  assert.match(patched, /Matsumoto Raid lobby runtime patch v1/, 'the patch marker must be present for idempotent application');

  assert.equal(patchMatsumotoRaidLobby(patched), patched, 'applying the raid patch twice must be idempotent');

  console.log('Matsumoto Raid lobby regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
