'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const { convertHourglassToPackPoints, patchHourglassPointConversion } = await import('../functions/hourglass-point-conversion.mjs');
  const validSets = ['a1', 'a1a', 'b1'];

  const account = { hourglass: 24, packPoints: 19, packPointsByExpansion: { b1: 7 } };
  const result = convertHourglassToPackPoints(account, 'A1', 2, validSets);
  assert.deepEqual(result, { setCode: 'a1', units: 2, hourglassSpent: 2, pointsGained: 2, hourglassRemaining: 22, pointsBalance: 2 });
  assert.equal(account.hourglass, 22, 'conversion must spend only the requested hourglass');
  assert.equal(account.packPointsByExpansion.a1, 2, 'converted points must be credited to the selected expansion');
  assert.equal(account.packPointsByExpansion.b1, 7, 'points for other expansions must remain untouched');
  assert.equal(account.packPoints, 19, 'legacy universal points must remain untouched');

  const single = { hourglass: 1, packPointsByExpansion: {} };
  const singleResult = convertHourglassToPackPoints(single, 'a1', 1, validSets);
  assert.deepEqual(singleResult, { setCode: 'a1', units: 1, hourglassSpent: 1, pointsGained: 1, hourglassRemaining: 0, pointsBalance: 1 }, 'one hourglass must produce exactly one point');

  const insufficient = { hourglass: 0, packPoints: 3, packPointsByExpansion: { a1: 4 } };
  assert.throws(() => convertHourglassToPackPoints(insufficient, 'a1', 1, validSets), /砂時計が足りません/);
  assert.deepEqual(insufficient, { hourglass: 0, packPoints: 3, packPointsByExpansion: { a1: 4 } }, 'failed conversion must not mutate account state');
  for (const invalidUnits of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    const state = { hourglass: 100, packPointsByExpansion: {} };
    assert.throws(() => convertHourglassToPackPoints(state, 'a1', invalidUnits, validSets));
    assert.equal(state.hourglass, 100);
    assert.deepEqual(state.packPointsByExpansion, {});
  }
  const invalidSet = { hourglass: 100, packPointsByExpansion: {} };
  assert.throws(() => convertHourglassToPackPoints(invalidSet, 'unknown', 1, validSets), /交換先/);
  assert.equal(invalidSet.hourglass, 100);
  const capped = { hourglass: 5, packPointsByExpansion: { a1: 9999996 } };
  assert.throws(() => convertHourglassToPackPoints(capped, 'a1', 5, validSets), /上限/);
  assert.equal(capped.hourglass, 5, 'point-cap failure must not consume hourglass');

  const html = fs.readFileSync('index.html', 'utf8');
  const patched = patchHourglassPointConversion(html);
  const inlineScripts = [...patched.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
    .filter(match => !/\\bsrc\\s*=/.test(match[1]) && match[2].trim());
  assert.equal(inlineScripts.length, 1, 'the app source must contain exactly one inline application script');
  assert.doesNotThrow(() => new vm.Script(inlineScripts[0][2], { filename: 'patched-hourglass-app.js' }),
    'the complete patched app script must parse before deployment');
  assert.equal(patchHourglassPointConversion(patched), patched, 'the patch must be idempotent');
  assert.match(patched, /hourglass-point-conversion-panel/, 'the conversion panel must be inserted into the deck screen');
  assert.match(patched, /window\.hourglassPointConverter\.init\(\)/, 'the converter must initialize after account data loads');
  assert.match(patched, /1個 → パックポイント1P/, 'the UI must clearly show the conversion rate');
  assert.doesNotMatch(patched, /砂時計12個|パックポイント5P/, 'the old conversion rate must not remain in the UI');
  assert.match(patched, /packPointsByExpansion/, 'conversion must use expansion-specific point balances');
  assert.match(patched, /exchangeMax/, 'the UI must provide a maximum conversion action');
  assert.match(patched, /this\.viewMode !== 'dex'/, 'the conversion panel must be limited to the collection and exchange view');
  console.log('Hourglass-to-pack-points conversion regressions passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
