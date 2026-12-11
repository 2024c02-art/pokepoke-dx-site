'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    decideOpeningPlayerFirst,
    patchBattleOpeningTurnCoinToss
  } = await import('../functions/battle-opening-turn-coin-toss.mjs');

  assert.equal(decideOpeningPlayerFirst(0), true,
    'the lower half of the random range selects the player');
  assert.equal(decideOpeningPlayerFirst(0.499999999), true,
    'values immediately below 0.5 select the player');
  assert.equal(decideOpeningPlayerFirst(0.5), false,
    'the exact 0.5 boundary selects the opponent');
  assert.equal(decideOpeningPlayerFirst(0.999999999), false,
    'the upper half of the random range selects the opponent');
  for (const invalid of [-0.001, 1, Infinity, NaN]) {
    assert.throws(() => decideOpeningPlayerFirst(invalid), /Opening turn random value/,
      'invalid random values must not bias the opening side');
  }

  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchBattleOpeningTurnCoinToss(source);
  assert.notEqual(patched, source,
    'the coin toss patch must install the CPU and raid opening flow');
  assert.match(patched, /async function playOpeningTurnCoinToss\(playerFirst, opponentName\)/,
    'the production UI must contain the opening coin toss animation');
  assert.match(patched, /anim-coin-spin/,
    'the coin result must use the existing animated coin disc');
  assert.match(patched, /先攻・後攻決定/,
    'the coin animation must explain that it decides the opening turn');
  assert.match(patched, /あなたが先攻/,
    'the result animation must identify when the player goes first');
  assert.match(patched, /が先攻/,
    'the result animation must identify when CPU or the raid boss goes first');
  assert.match(patched, /this\.mode === 'cpu' \|\| \(this\.mode === 'raid' && !this\.raidConfig\?\.cooperative\)/,
    'local CPU and solo raid matches must use the coin toss');
  assert.match(patched, /!this\.isOnlineP2P/,
    'online friend and ranked battles must retain their host-authoritative first-turn decision');
  assert.match(patched, /this\.isFirstTurnPlayer = decideOpeningPlayerFirst\(Math\.random\(\)\)/,
    'the actual opening side must be selected by a 50/50 random result');
  assert.match(patched, /else if \(this\.isOnlineP2P\)/,
    'an online guest must continue waiting for the host-owned first turn');
  assert.match(patched, /this\.startTurn\('opp'\)/,
    'a local CPU or solo raid opponent-first result must really start the opponent turn');
  assert.match(patched, /battle-opening-coin-toss/,
    'the generated Pages runtime must carry its opening coin-toss marker');
  assert.equal(patchBattleOpeningTurnCoinToss(patched), patched,
    'the opening coin-toss patch must be idempotent');

  const methodStart = patched.indexOf('\n      beginBattleAfterSetup() {');
  const methodEnd = patched.indexOf('\n      },', methodStart);
  assert.ok(methodStart >= 0 && methodEnd > methodStart,
    'the production battle-start method must be present for the integration checks');
  const productionStartMethod = new Function(
    'playOpeningTurnCoinToss', 'decideOpeningPlayerFirst', 'Math', 'sound',
    'return ({' + patched.slice(methodStart + 7, methodEnd + 8) + '}).beginBattleAfterSetup;'
  );
  async function simulateLocalStart(mode, randomValue, raidConfig = null) {
    let shownResult = null;
    const startedTurns = [];
    const instance = {
      setupStarted: false, localSetupReady: true, remoteSetupReady: true,
      isOnlineP2P: false, mode, raidConfig, openingFirstTurnDecided: false,
      openingCoinTossPending: false, isFirstTurnPlayer: true,
      sessionId: 4, phase: 'setup', o: { name: mode === 'raid' ? 'レイドボス' : 'CPU' },
      startTurn(side) { startedTurns.push(side); },
      showCutin() {}, log() {}, render() {},
      beginBattleAfterSetup: null
    };
    const begin = productionStartMethod(
      (playerFirst, opponentName) => {
        shownResult = { playerFirst, opponentName };
        return Promise.resolve();
      },
      decideOpeningPlayerFirst,
      { random: () => randomValue },
      { rarePull() {} }
    );
    instance.beginBattleAfterSetup = begin;
    begin.call(instance);
    assert.equal(startedTurns.length, 0,
      'the local match must wait for the coin toss animation before starting a turn');
    assert.equal(instance.setupStarted, false);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(instance.setupStarted, true,
      'the match must begin after the opening coin toss animation finishes');
    assert.deepEqual(startedTurns, [randomValue < 0.5 ? 'player' : 'opp'],
      'the player or opponent first turn must follow the coin result');
    assert.equal(shownResult.playerFirst, randomValue < 0.5);
    assert.equal(instance.openingFirstTurnDecided, true);
  }

  await simulateLocalStart('cpu', 0.25);
  await simulateLocalStart('cpu', 0.75);
  await simulateLocalStart('raid', 0.25, { cooperative: false });
  await simulateLocalStart('raid', 0.75, { cooperative: false });

  console.log('CPU and solo raid opening turn coin toss regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
