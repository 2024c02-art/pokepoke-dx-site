'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    normalizeRaidPlayerBoardSnapshot,
    patchMatsumotoRaidTeamBoard
  } = await import('../functions/matsumoto-raid-team-board.mjs');
  const cardMap = {
    pkmn1: { category: 'Pokemon', name: 'ヒトカゲ' },
    pkmn2: { category: 'Pokemon', name: 'リザード' },
    tool1: { category: 'Trainer', subType: 'Tool', name: '大きなマント' },
    supporter1: { category: 'Trainer', subType: 'Supporter', name: '博士の研究' }
  };
  const normalized = normalizeRaidPlayerBoardSnapshot({
    active: {
      cardId: 'pkmn1', hp: 40, maxHp: 60, energies: ['Fire', 'Colorless'],
      tool: 'tool1', status: 'Asleep', statusEffects: ['Poisoned', 'Burned'],
      under: ['pkmn2', 'supporter1']
    },
    bench: [
      { cardId: 'pkmn2', hp: 60, maxHp: 90, energies: ['Water'], tool: null },
      { cardId: 'unknown', hp: 10, maxHp: 60, energies: [] }
    ],
    privateHand: ['supporter1'],
    deck: ['pkmn2']
  }, cardMap);
  assert.deepEqual(normalized, {
    active: {
      cardId: 'pkmn1', hp: 40, maxHp: 60, energies: ['Fire', 'Colorless'],
      tool: 'tool1', status: 'Asleep', statusEffects: ['Poisoned', 'Burned'], under: ['pkmn2']
    },
    bench: [
      { cardId: 'pkmn2', hp: 60, maxHp: 90, energies: ['Water'], tool: null, status: null, statusEffects: [], under: [] }
    ]
  }, 'the shared board snapshot must contain only public Pokémon, HP, Energy, Tool and Special Condition data');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: { cardId: 'supporter1', hp: 10, maxHp: 10, energies: [] }, bench: [] }, cardMap).active, null,
    'Trainer cards must not be accepted as Pokémon on the public board');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: { cardId: 'pkmn1', hp: 61, maxHp: 60, energies: [] }, bench: [] }, cardMap).active, null,
    'invalid HP must not be broadcast');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: { cardId: 'pkmn1', hp: 20, maxHp: 60, energies: ['SecretEnergy'] }, bench: [] }, cardMap).active, null,
    'unknown Energy values must be rejected');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: { cardId: 'pkmn1', hp: 20, maxHp: 60, energies: [], tool: 'supporter1' }, bench: [] }, cardMap).active, null,
    'Supporter cards must not be accepted as attached Tools');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: null, bench: [] }, cardMap).active, null,
    'an empty board must be valid before a player sets up');
  assert.equal(normalizeRaidPlayerBoardSnapshot({ active: { cardId: 'pkmn1', hp: 20, maxHp: 60, energies: [] }, bench: [null, null, null, null] }, cardMap).bench.length, 0,
    'the board snapshot must never expose more than three Bench Pokémon');

  const source = fs.readFileSync('index.html', 'utf8');
  const { patchMatsumotoRaidCoopBattle } = await import('../functions/matsumoto-raid-coop-battle.mjs');
  const raidHtml = patchMatsumotoRaidCoopBattle(source);
  const patched = patchMatsumotoRaidTeamBoard(raidHtml);
  assert.notEqual(patched, raidHtml, 'the teammate board patch must modify the co-op raid HTML');
  assert.equal(patchMatsumotoRaidTeamBoard(patched), patched, 'the teammate board patch must be idempotent');
  assert.match(patched, /id="raid-coop-team-board-panel"/, 'the co-op toolbar must expose a teammate-board panel');
  assert.match(patched, /matsumotoRaidCoop\.toggleTeamBoard/, 'the teammate-board panel must be user-toggleable');
  assert.match(patched, /id="raid-coop-team-board"/, 'the teammate-board cards must have a stable render target');
  assert.match(patched, /RAID_COOP_FIELD_UPDATE/, 'players must publish live public-board snapshots to the host');
  assert.match(patched, /matsumotoRaidCoop\.publishLocalTeamField\(\)/, 'the raid battle render must detect field changes and send snapshots');
  assert.match(patched, /renderTeamPokemon/, 'the board display must render Active and Bench Pokémon details');
  assert.match(patched, /field\.bench\.forEach/, 'the board display must include Bench Pokémon');
  assert.match(patched, /ui\.renderMiniCard\(cardId/, 'teammate board cards must use the existing card renderer');
  assert.match(patched, /player\.field = field/, 'the host must store each teammate board snapshot in shared raid state');
  assert.match(patched, /state\.players = state\.players\.map/, 'each client must sanitize teammate snapshots before rendering');
  const serializerStart = patched.indexOf('matsumotoRaidCoop.serializeLocalTeamField');
  const serializerEnd = patched.indexOf('matsumotoRaidCoop.publishLocalTeamField', serializerStart);
  assert.ok(serializerStart >= 0 && serializerEnd > serializerStart, 'the public board serializer must be present');
  assert.doesNotMatch(patched.slice(serializerStart, serializerEnd), /hand|deck/i,
    'private hand and deck contents must never be added to public board snapshots');

  console.log('Matsumoto Raid teammate board visibility regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});