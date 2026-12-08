'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    RAM_BERRY_ID,
    SITRUS_BERRY_ID,
    resolveRaidBossBerryItems,
    patchMatsumotoRaidBerryItems
  } = await import('../functions/matsumoto-raid-berry-items.mjs');
  const {
    patchMatsumotoHitotoshiiCard
  } = await import('../functions/matsumoto-hitotoshii-card.mjs');
  const {
    patchMatsumotoRaidLobby
  } = await import('../functions/matsumoto-raid-lobby.mjs');
  const {
    patchMatsumotoRaidSoloBattle
  } = await import('../functions/matsumoto-raid-solo-battle.mjs');
  const {
    patchMatsumotoRaidCoopBattle
  } = await import('../functions/matsumoto-raid-coop-battle.mjs');

  assert.equal(RAM_BERRY_ID, 'A2-149');
  assert.equal(SITRUS_BERRY_ID, 'B1-218');

  const healthy = {
    hp: 500, maxHp: 500, status: null, statusEffects: [],
    raidItems: [RAM_BERRY_ID, SITRUS_BERRY_ID]
  };
  const healthyResult = resolveRaidBossBerryItems(healthy);
  assert.deepEqual(healthyResult.triggered, [],
    'neither berry should be consumed while the boss is healthy and has no Special Conditions');
  assert.deepEqual(healthy.raidItems, [RAM_BERRY_ID, SITRUS_BERRY_ID],
    'both berries must remain equipped until their respective triggers happen');

  const ramOnly = {
    hp: 400, maxHp: 500, status: 'Asleep', statusEffects: ['Poisoned', 'Burned'],
    raidItems: [RAM_BERRY_ID, SITRUS_BERRY_ID]
  };
  const ramResult = resolveRaidBossBerryItems(ramOnly);
  assert.deepEqual(ramResult.triggered, [RAM_BERRY_ID],
    'Lum Berry should trigger on Special Conditions without consuming Oran Berry above half HP');
  assert.equal(ramOnly.status, null);
  assert.deepEqual(ramOnly.statusEffects, []);
  assert.deepEqual(ramOnly.raidItems, [SITRUS_BERRY_ID]);

  const sitrusOnly = {
    hp: 250, maxHp: 500, status: null, statusEffects: [],
    raidItems: [RAM_BERRY_ID, SITRUS_BERRY_ID]
  };
  const sitrusResult = resolveRaidBossBerryItems(sitrusOnly);
  assert.deepEqual(sitrusResult.triggered, [SITRUS_BERRY_ID],
    'Oran Berry should trigger at exactly half of maximum HP');
  assert.equal(sitrusOnly.hp, 280, 'Oran Berry must heal exactly 30 HP');
  assert.deepEqual(sitrusOnly.raidItems, [RAM_BERRY_ID]);

  const both = {
    hp: 250, maxHp: 500, status: 'Poisoned', statusEffects: ['Burned', 'Confused'],
    raidItems: [RAM_BERRY_ID, SITRUS_BERRY_ID]
  };
  const bothResult = resolveRaidBossBerryItems(both);
  assert.deepEqual(bothResult.triggered, [RAM_BERRY_ID, SITRUS_BERRY_ID],
    'both berries must resolve independently during the same end-of-turn checkup');
  assert.equal(both.hp, 280);
  assert.equal(both.status, null);
  assert.deepEqual(both.statusEffects, []);
  assert.deepEqual(both.raidItems, [],
    'each berry must be discarded after its effect resolves');
  const repeat = resolveRaidBossBerryItems(both);
  assert.deepEqual(repeat.triggered, [],
    'consumed berries must never trigger again');

  const belowHalf = {
    hp: 251, maxHp: 500, status: null, statusEffects: [],
    raidItems: [SITRUS_BERRY_ID]
  };
  resolveRaidBossBerryItems(belowHalf);
  assert.equal(belowHalf.hp, 251,
    'Oran Berry must not trigger when remaining HP is above half');

  const scalableBoss = {
    hp: 500, maxHp: 1000, status: null, statusEffects: [],
    raidItems: [SITRUS_BERRY_ID]
  };
  resolveRaidBossBerryItems(scalableBoss);
  assert.equal(scalableBoss.hp, 530,
    'Oran Berry threshold must use the actual scaled maximum HP in four-player co-op');

  let html = fs.readFileSync('index.html', 'utf8');
  html = patchMatsumotoHitotoshiiCard(html);
  html = patchMatsumotoRaidLobby(html);
  html = patchMatsumotoRaidSoloBattle(html);
  html = patchMatsumotoRaidCoopBattle(html);
  const patched = patchMatsumotoRaidBerryItems(html);

  assert.match(patched, /Matsumoto Raid dual berry equipment patch v1/);
  assert.match(patched, /this\.o\.active\.raidItems = \['A2-149', 'B1-218'\]/,
    'solo and co-op raid initialization must attach both berries before the first turn');
  assert.match(patched, /id="raid-boss-berries"/,
    'the opponent field must visibly show the berries equipped to Matsumoto');
  assert.match(patched, /berryNames\.join\('・'\)/,
    'the visible boss equipment label must match the currently equipped berry state');
  assert.match(patched, /if \(this\.raidConfig && this\.o\.active\?\.cardId === 'custom_matsumoto_hitotoshii' && !Array\.isArray\(this\.o\.active\.raidItems\)\)/,
    'the initial raid draw must restore both berries if the raid boss instance has lost its raid item array');
  assert.match(patched, /raidBerryLabel\.classList\.toggle\('hidden', berryNames\.length === 0\)/,
    'the visible label must disappear only after both berries have been consumed');

  assert.match(patched, /ラムのみの効果！松本等しいの特殊状態をすべて回復！/,
    "Lum Berry must clear all Special Conditions at the end of either player turn");
  assert.match(patched, /currentHp<=maxHp\/2/,
    'Oran Berry must use half the scaled maximum HP as its trigger threshold');
  assert.match(patched, /Math\.min\(maxHp,currentHp\+30\)/,
    'Oran Berry must restore 30 HP without exceeding maximum HP');
  assert.match(patched, /source\.raidItems/,
    'the shared co-op boss snapshot must validate and preserve both equipped berries');
  assert.match(patched, /'A2-149':'ラムのみ', 'B1-218':'オボンのみ'/,
    'both equipped berries must be visible on the Matsumoto boss card');
  assert.equal(patchMatsumotoRaidBerryItems(patched), patched,
    'the berry runtime patch must be idempotent');

  console.log('Matsumoto Raid dual berry equipment regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
