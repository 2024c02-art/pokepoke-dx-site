'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const smokeWorkflow = fs.readFileSync('.github/workflows/pages-smoke.yml', 'utf8');

assert.match(smokeWorkflow, /data-source-commit="\[0-9a-f\]\{40\}"/,
  'the Pages smoke workflow must read the marker embedded in the generated static HTML');
assert.match(smokeWorkflow, /id: expected-runtime[\s\S]*source_commit=.*index-static\.html[\s\S]*GITHUB_OUTPUT/,
  'the expected runtime source must come from the checked-out generated artifact');
assert.equal(
  (smokeWorkflow.match(/PAGES_EXPECTED_COMMIT: \$\{\{ steps\.expected-runtime\.outputs\.source_commit \}\}/g) || []).length,
  3,
  'pack opening and both Rare Candy browser tests must use the same expected runtime marker'
);
assert.doesNotMatch(smokeWorkflow, /PAGES_EXPECTED_COMMIT: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/,
  'test-only commits must not be mistaken for the runtime source commit embedded in index-static.html');
assert.match(smokeWorkflow, /group: cloudflare-pages-smoke-\$\{\{ github\.event\.workflow_run\.id \}\}/,
  'separate deployment smoke runs must not share a cancellation group');
assert.match(smokeWorkflow, /cancel-in-progress: false/,
  'a newer deployment smoke run must not cancel an older in-flight verification');
assert.doesNotMatch(
  smokeWorkflow,
  /- name: Use Rare Candy on [^\n]+\n        if: always\(\)/,
  'Rare Candy browser checks must not run after the primary deployment check has failed'
);

const regressionWorkflow = fs.readFileSync('.github/workflows/regression.yml', 'utf8');
assert.match(regressionWorkflow, /Verify all required runtime patches and generate the static shell[\s\S]*node scripts\/generate-pages-html\.mjs/,
  'the required regression job must run the production static generator and fail on an incomplete patch chain');

console.log('Pages smoke workflow regression passed: artifact marker, non-cancelling runs, strict smoke ordering, and runtime patch generation gate.');
