'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { buildPatchedHTML } = await import('../scripts/build-static-index.mjs');
  const source = fs.readFileSync('index.source.html', 'utf8');
  const generated = buildPatchedHTML(source);
  const deployed = fs.readFileSync('index.html', 'utf8');

  assert.equal(generated, deployed,
    'the checked-in static app shell must exactly match the complete ordered patch pipeline');
  assert.match(deployed, /card verification and playability separation v1/);
  assert.match(deployed, /card\.dataVerificationStatus === 'not-verified'/);
  assert.match(deployed, /loadSet\(sourceSet,true,false\)/);
  assert.match(deployed, /battle attack availability lazy gameplay patch v1/);
  assert.match(deployed, /battle attack state unification patch v2/);
  assert.match(deployed, /Octillery persistent Active attack-failure patch v1/);

  const gateStart = deployed.indexOf('function canUnlockSupplementalPokemon(');
  const gateEnd = deployed.indexOf('\n    // Reuse an already-implemented Trainer effect', gateStart);
  assert.ok(gateStart >= 0 && gateEnd > gateStart,
    'the supplemental Pokémon playability gate must exist');
  const gate = deployed.slice(gateStart, gateEnd);
  assert.doesNotMatch(gate, /dataVerified/,
    'Japanese verification status must not gate battle playability');
  assert.match(gate, /dataVerificationConflicts/,
    'genuine print-data conflicts must still block automatic unlocking');

  console.log('Static Pages HTML exactly matches all ordered runtime patches.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
