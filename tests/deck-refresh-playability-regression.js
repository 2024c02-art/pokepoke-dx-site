'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const {
    getDeckGameplaySourceCodes,
    ensureDeckGameplayLoaded,
    patchDeckRefreshPlayability,
    PATCH_MARKER
  } = await import('../functions/deck-refresh-playability.mjs');

  const { patchMatsumotoHitotoshiiCard } = await import('../functions/matsumoto-hitotoshii-card.mjs');
  const { patchMatsumotoRaidLobby } = await import('../functions/matsumoto-raid-lobby.mjs');
  const { patchMatsumotoRaidSoloBattle } = await import('../functions/matsumoto-raid-solo-battle.mjs');
  const { patchMatsumotoRaidCoopBattle } = await import('../functions/matsumoto-raid-coop-battle.mjs');

  const sourceCodes = ['a1', 'a2', 'b2b', 'pa', 'pc'];
  const cardMap = {
    catalog_a1_001: { id: 'catalog_a1_001', collectionOnly: true, catalogKey: 'A1-001' },
    catalog_b2b_021: { id: 'catalog_b2b_021', collectionOnly: true, catalogKey: 'B2b-021' },
    catalog_pa_003: { id: 'catalog_pa_003', collectionOnly: true, catalogKey: 'PA-003' },
    c_charizard: { id: 'c_charizard', collectionOnly: false, category: 'Pokemon' }
  };
  const deck = [
    'catalog_a1_001',
    'catalog_a1_001',
    'catalog_b2b_021',
    'catalog_pa_003',
    'c_charizard',
    'custom_matsumoto_hitotoshii'
  ];

  assert.deepEqual(
    getDeckGameplaySourceCodes(deck, cardMap, sourceCodes, new Set()),
    ['a1', 'b2b', 'pa'],
    'only the distinct unready card sets in the active deck should be scheduled'
  );
  assert.deepEqual(
    getDeckGameplaySourceCodes(deck, cardMap, sourceCodes, new Set(['a1'])),
    ['b2b', 'pa'],
    'already-loaded gameplay sets should not be fetched again'
  );
  assert.deepEqual(
    getDeckGameplaySourceCodes(['c_charizard', 'custom_matsumoto_hitotoshii'], cardMap, sourceCodes),
    [],
    'ready built-in and private custom cards must not trigger supplemental downloads'
  );
  assert.deepEqual(
    getDeckGameplaySourceCodes(['catalog_pc_004'], {}, sourceCodes),
    ['pc'],
    'a saved catalogue card ID must still resolve its source set if its card object is not registered yet'
  );

  const loadCalls = [];
  const loadingNotices = [];
  const gameplayLoaded = new Set();
  const supplement = {
    sourceCodes,
    gameplayLoaded,
    async loadSet(code, includeCollection) {
      assert.equal(includeCollection, false, 'battle validation must fetch gameplay only, not collection rarity data');
      loadCalls.push(code);
      // Simulate the real loader upgrading catalogue placeholders after the shard resolves.
      for (const card of Object.values(cardMap)) {
        if (String(card.catalogKey || '').toLowerCase().startsWith(code + '-')) card.collectionOnly = false;
      }
      gameplayLoaded.add(code);
    }
  };
  const loaded = await ensureDeckGameplayLoaded(deck, cardMap, supplement, codes => loadingNotices.push(codes));
  assert.deepEqual(loaded, ['a1', 'b2b', 'pa']);
  assert.deepEqual(loadCalls, ['a1', 'b2b', 'pa'], 'each required set should load once');
  assert.deepEqual(loadingNotices, [['a1', 'b2b', 'pa']]);
  assert.deepEqual(
    getDeckGameplaySourceCodes(deck, cardMap, sourceCodes, gameplayLoaded),
    [],
    'the next battle attempt must not reload successful gameplay shards'
  );

  await assert.rejects(
    ensureDeckGameplayLoaded(['catalog_a2_001'], {}, {
      sourceCodes,
      gameplayLoaded: new Set(),
      async loadSet() { throw new Error('network unavailable'); }
    }),
    /network unavailable/,
    'failed gameplay downloads must block battle validation rather than silently use incomplete cards'
  );

  const source = fs.readFileSync('index.html', 'utf8');
  // The deck preload patch runs last in production, after the raid runtime is assembled.
  const withRaidCard = patchMatsumotoHitotoshiiCard(source);
  const withRaidLobby = patchMatsumotoRaidLobby(withRaidCard);
  const withSoloRaid = patchMatsumotoRaidSoloBattle(withRaidLobby);
  const raidReadySource = patchMatsumotoRaidCoopBattle(withSoloRaid);
  const patched = patchDeckRefreshPlayability(raidReadySource);
  assert.notEqual(patched, source, 'the deck refresh patch must modify the production application');
  assert.equal(patchDeckRefreshPlayability(patched), patched, 'the patch must be idempotent');
  assert.ok(patched.includes(PATCH_MARKER), 'the runtime patch marker must be present');
  assert.match(patched, /async ensure20Deck\(\)/,
    'active deck validation must wait asynchronously for lazy card gameplay data');
  assert.match(patched, /await ensureDeckGameplayLoaded\(deck\.cards, CARD_MAP, CARD_DATA_SUPPLEMENT/,
    'battle validation must load only the saved active deck card sets before checking playability');
  assert.equal(
    (patched.match(/if \(!await this\.ensure20Deck\(\)\) return;/g) || []).length,
    4,
    'ranked, friend-host, friend-join, and CPU entry points must all await the same deck readiness gate'
  );
  assert.doesNotMatch(
    patched,
    /if \(!this\.ensure20Deck\(\)\) return;/,
    'no battle entry point may call the async readiness gate without awaiting it'
  );

  assert.match(patched, /async ensureLocalDeckReady\(\)/,
    'raid deck preparation must preload any unloaded card sets before validating local ownership');
  assert.match(patched, /async createSoloRoom\(\)/,
    'solo raid room creation must wait for active deck gameplay data');
  assert.match(patched, /async createRoom\(\)/,
    'co-op raid hosting must wait for active deck gameplay data');
  assert.match(patched, /async joinRoom\(\)/,
    'co-op raid joining must wait for active deck gameplay data');
  assert.match(patched, /async startSoloBattle\(\)/,
    'solo raid battle start must re-check deck readiness asynchronously');
  assert.match(patched, /async startHostBattle\(\)/,
    'co-op raid battle start must re-check deck readiness asynchronously');
  const scripts = [...patched.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const inlineScripts = scripts.filter(([, attributes, body]) => !/\bsrc\s*=/.test(attributes) && body.trim());
  assert.equal(inlineScripts.length, 1, 'the application should retain one inline runtime script');
  assert.doesNotThrow(
    () => new vm.Script(inlineScripts[0][2], { filename: 'deck-refresh-playability-inline-script.js' }),
    'the patched production JavaScript must remain syntactically valid'
  );

  console.log('Deck refresh playability regressions passed: load active deck gameplay shards before validation.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
