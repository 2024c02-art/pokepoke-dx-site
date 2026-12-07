'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchPackOpeningCinematic } = await import('../functions/pack-opening-cinematic.mjs');
  const source = fs.readFileSync('index.html', 'utf8');
  const patched = patchPackOpeningCinematic(source);

  assert.equal(
    patchPackOpeningCinematic(patched),
    patched,
    'the cinematic patch must be idempotent'
  );

  assert.ok(patched.includes('id="pack-reveal-stage"'), 'the reveal stage must be added');
  assert.ok(patched.includes('pack-reveal-bulk-grid'), 'the 10-pack reveal grid must be added');
  assert.ok(patched.includes('.pack-reveal-single-stage:not(.hidden)'), 'the single-card reveal must respect the hidden state');
  assert.ok(patched.includes('.pack-reveal-bulk-grid:not(.hidden) { display: grid !important;'), 'the bulk grid must force a real non-overlapping grid layout');
  assert.ok(patched.includes('#pack-opening-results-grid { display: grid !important;'), 'the results list must have an explicit responsive grid layout');
  assert.ok(patched.includes('min-width: 0 !important;'), 'card tiles must be allowed to shrink inside grid tracks');
  assert.ok(patched.includes('pack-ripping'), 'the single-pack tear animation must be added');
  assert.ok(!patched.includes('#swipe-pack-box { transform-style: preserve-3d; animation:'), 'the interactive pack must not continuously move while waiting for a click');
  assert.ok(patched.includes('}, 1320);'), '10-pack opening should leave time for the pack animation');
  assert.ok(patched.includes('#pack-ten-stage .anim-pack-pop'), 'the 10-pack animation must target the actual stage ID');
  assert.ok(patched.includes('sound.draw();'), 'each revealed card must play the card-draw sound');
  assert.ok(patched.includes('if (isRare) sound.rarePull();'), 'the rare-pull fanfare must play on rare card reveals');

  const revealStart = patched.indexOf('      showReveal(list, meta = {}) {');
  const sortStart = patched.indexOf('\n      sortResults(', revealStart);
  assert.ok(revealStart >= 0 && sortStart > revealStart, 'reveal methods must be inserted into packSystem');
  const revealMethods = patched.slice(revealStart, sortStart);
  assert.match(revealMethods, /this\.revealMode = Number\(meta\.count\) >= 10 \? 'bulk' : 'single'/);
  assert.match(revealMethods, /ui\.renderMiniCard\(item\.card\.id, \{ isNew: item\.isNew \}\)/);
  assert.match(revealMethods, /this\.finishReveal\(\)/);

  const oldResultFlow = [
    "document.getElementById('pack-results').classList.remove('hidden');",
    'this.renderPulled(pulled);'
  ].join('\n');
  const executeStart = patched.indexOf('      executeOpen(packId, count) {');
  const executeEnd = patched.indexOf('\n      showReveal(', executeStart);
  assert.ok(executeStart >= 0 && executeEnd > executeStart, 'the pack execution method must remain patchable');
  assert.ok(!patched.slice(executeStart, executeEnd).includes('sound.rarePull();'),
    'the old unconditional rare-pull fanfare must be removed from pack execution');
  assert.ok(!patched.includes(oldResultFlow), 'the old immediate-results transition must be removed');
  assert.ok(patched.includes('this.showReveal(pulled, { count, pointsEarned, srCnt });'),
    'the existing successful pull result must transition into the cinematic reveal');

  const resetHidden = "['pack-swipe-stage', 'pack-ten-stage', 'pack-reveal-stage', 'pack-results']";
  assert.ok(patched.includes(resetHidden), 'resetStage must hide the added reveal screen');

  console.log('All pack opening cinematic regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
