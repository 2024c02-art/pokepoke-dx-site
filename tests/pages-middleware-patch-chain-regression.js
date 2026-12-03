'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { buildPatchedHTML } = await import('../scripts/build-static-index.mjs');
  const routes = JSON.parse(fs.readFileSync('_routes.json', 'utf8'));
  const middleware = fs.readFileSync('functions/_middleware.js', 'utf8');
  const source = fs.readFileSync('index.source.html', 'utf8');
  const deployed = fs.readFileSync('index.html', 'utf8');

  assert.deepEqual(routes.include, ['/api/card-data/*'],
    'only the lightweight card-data API should execute Pages Functions');
  assert.doesNotMatch(routes.include.join('\n'), /(^|\n)\/(?:index\.html)?$/,
    'the static app shell must bypass the Pages Worker');
  assert.match(middleware, /return context\.next\(\)/,
    'the remaining API middleware must be a no-op pass-through');
  assert.doesNotMatch(middleware, /caches\.default|patch[A-Z]/,
    'no HTML transformations or cache buffering may run in the request Worker');
  assert.equal(buildPatchedHTML(source), deployed,
    'the static document must retain every feature from the former middleware pipeline');

  assert.match(deployed, /verified Japanese card detail field patch v1/);
  assert.match(deployed, /card verification and playability separation v1/);
  assert.match(deployed, /Moltres ex Inferno Dance runtime patch v1/);
  assert.match(deployed, /Energy Blender shared transfer v1/);
  assert.match(deployed, /Two-type Energy discard parser patch v1/);

  console.log('Pages serves the prebuilt app shell without invoking HTML patch Workers.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
