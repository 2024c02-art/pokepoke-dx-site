'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const { convertHourglassToPackPoints, patchHourglassPointConversion } = await import('../functions/hourglass-point-conversion.mjs');

  const account = { hourglass: 24, packPoints: 19 };
  const result = convertHourglassToPackPoints(account, 2);
  assert.deepEqual(result, { units: 2, hourglassSpent: 2, pointsGained: 2, hourglassRemaining: 22, pointsBalance: 21 });
  assert.equal(account.hourglass, 22);
  assert.equal(account.packPoints, 21, 'converted points must be credited to the shared balance');

  const withoutBalance = { hourglass: 1 };
  assert.deepEqual(convertHourglassToPackPoints(withoutBalance, 1),
    { units: 1, hourglassSpent: 1, pointsGained: 1, hourglassRemaining: 0, pointsBalance: 1 },
    'a profile without a previous point property must start from zero');

  const insufficient = { hourglass: 0, packPoints: 3 };
  assert.throws(() => convertHourglassToPackPoints(insufficient, 1), /砂時計が足りません/);
  assert.deepEqual(insufficient, { hourglass: 0, packPoints: 3 }, 'failed conversion must not mutate account state');

  for (const invalidUnits of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    const state = { hourglass: 100, packPoints: 5 };
    assert.throws(() => convertHourglassToPackPoints(state, invalidUnits));
    assert.deepEqual(state, { hourglass: 100, packPoints: 5 });
  }

  const invalidAccount = { hourglass: 3, packPoints: -1 };
  assert.throws(() => convertHourglassToPackPoints(invalidAccount, 1), /ポイント/);
  assert.deepEqual(invalidAccount, { hourglass: 3, packPoints: -1 });

  const capped = { hourglass: 5, packPoints: Number.MAX_SAFE_INTEGER };
  assert.throws(() => convertHourglassToPackPoints(capped, 1), /上限/);
  assert.equal(capped.hourglass, 5, 'point-cap failure must not consume hourglass');

  const html = fs.readFileSync('index.html', 'utf8');
  const patched = patchHourglassPointConversion(html);
  const scriptStart = patched.indexOf('<script>') + '<script>'.length;
  const scriptEnd = patched.lastIndexOf('</script>');
  assert.ok(scriptStart >= '<script>'.length && scriptEnd > scriptStart, 'the inline app script must exist');
  assert.doesNotThrow(() => new vm.Script(patched.slice(scriptStart, scriptEnd), { filename: 'patched-hourglass-app.js' }),
    'the patched app script must parse');
  assert.equal(patchHourglassPointConversion(patched), patched, 'the converter patch must be idempotent');
  assert.match(patched, /hourglass-point-conversion-panel/);
  assert.match(patched, /全パック共通/, 'the conversion panel must state that points are shared across all packs');
  assert.match(patched, /共通ポイント残高/, 'the conversion panel must show the shared point balance');
  assert.doesNotMatch(patched, /hourglass-point-expansion|拡張パック別ポイント|交換先の拡張パック/,
    'the conversion UI must not ask the user to select a pack');
  assert.ok(convertHourglassToPackPoints.toString().includes('accountData.packPoints = currentPoints + units'),
    'the conversion helper must write to the shared account balance');
  assert.ok(patched.includes('const result = convertBalances(accountMgr.data, units);'),
    'the runtime UI must call the shared-balance conversion helper');
  assert.match(patched, /function exchangeMax()/, 'the UI must provide a maximum conversion action');
  assert.match(patched, /this.viewMode !== 'dex'/, 'the panel must remain limited to the collection and exchange view');
  console.log('Shared hourglass-to-pack-points conversion regressions passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
