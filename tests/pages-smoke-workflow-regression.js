'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const smokeWorkflow = fs.readFileSync('.github/workflows/pages-smoke.yml', 'utf8');
const buildWorkflow = fs.readFileSync('.github/workflows/pages-static-html.yml', 'utf8');
const generator = fs.readFileSync('scripts/generate-pages-html.mjs', 'utf8');
const deploymentWait = fs.readFileSync('scripts/wait-for-pages-deployment.js', 'utf8');
const setupGuide = fs.readFileSync('docs/cloudflare-pages-build-setup.md', 'utf8');

assert.match(smokeWorkflow, /workflows:\s*\["Validate Cloudflare Pages build"\]/,
  'the public smoke suite must run after the Pages build-validation workflow on main');
assert.match(smokeWorkflow, /PAGES_EXPECTED_COMMIT: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/,
  'the smoke workflow must validate the exact source revision that triggered the deployment');
assert.equal(
  (smokeWorkflow.match(/PAGES_EXPECTED_COMMIT: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/g) || []).length,
  4,
  'the deployment wait and all three live browser/API checks must use the same source commit'
);
assert.match(smokeWorkflow, /node scripts\/wait-for-pages-deployment\.js/,
  'live smoke checks must wait for Cloudflare Pages to serve the exact generated commit');
assert.match(smokeWorkflow, /group: cloudflare-pages-smoke-\$\{\{ github\.event\.workflow_run\.id \}\}/,
  'separate deployment smoke runs must not share a cancellation group');
assert.match(smokeWorkflow, /cancel-in-progress: false/,
  'a newer deployment smoke run must not cancel an older in-flight verification');
assert.doesNotMatch(
  smokeWorkflow,
  /- name: Use Rare Candy on [^\n]+\n        if: always\(\)/,
  'Rare Candy browser checks must not run after the primary deployment check has failed'
);

assert.match(buildWorkflow, /permissions:\s*\n\s+contents:\s*read/,
  'the Pages generator workflow must be read-only under the protected-main ruleset');
assert.doesNotMatch(buildWorkflow, /contents:\s*write|git push origin HEAD:main/,
  'the Pages generator workflow must never push generated artifacts directly to main');
assert.match(buildWorkflow, /node scripts\/generate-pages-html\.mjs/,
  'the Pages generator workflow must validate the full production generation path');

assert.match(generator,
  /process\.env\.PAGES_SOURCE_COMMIT\s*\|\|\s*process\.env\.CF_PAGES_COMMIT_SHA/,
  'the Cloudflare build must stamp generated HTML with CF_PAGES_COMMIT_SHA');
assert.match(deploymentWait, /PAGES_EXPECTED_COMMIT/,
  'the deployment wait gate must require a specific commit');
assert.match(deploymentWait, /marker\.commit === EXPECTED_COMMIT/,
  'the deployment wait gate must not accept a stale or unrelated deployment');

assert.match(setupGuide, /node scripts\/generate-pages-html\.mjs/,
  'the Cloudflare dashboard setup guide must provide the exact build command');
assert.match(setupGuide, /Build output directory/,
  'the Cloudflare dashboard setup guide must preserve the existing root output directory guidance');

const regressionWorkflow = fs.readFileSync('.github/workflows/regression.yml', 'utf8');
assert.match(regressionWorkflow, /Verify all required runtime patches and generate the static shell[\s\S]*node scripts\/generate-pages-html\.mjs/,
  'the required regression job must run the production static generator and fail on an incomplete patch chain');

console.log('Pages build/smoke workflow regression passed: protected main, Cloudflare commit marker, deployment wait gate, and browser smoke ordering.');
