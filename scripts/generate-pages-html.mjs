import { readFile, writeFile } from 'node:fs/promises';
import { HTML_RUNTIME_PATCHES } from './pages-runtime-patches.mjs';

const EXPECTED_RUNTIME_PATCH_COUNT = 63;
const sourceHtmlPath = new URL('../index.html', import.meta.url);
const htmlPath = new URL('../index-static.html', import.meta.url);
const routesPath = new URL('../_routes.json', import.meta.url);
const redirectsPath = new URL('../_redirects', import.meta.url);

if (!Array.isArray(HTML_RUNTIME_PATCHES) ||
    HTML_RUNTIME_PATCHES.length !== EXPECTED_RUNTIME_PATCH_COUNT) {
  throw new Error(
    '[static Pages HTML] Runtime patch registry mismatch: expected ' +
    EXPECTED_RUNTIME_PATCH_COUNT + ', found ' +
    (Array.isArray(HTML_RUNTIME_PATCHES) ? HTML_RUNTIME_PATCHES.length : 'non-array') +
    '. Update the expected count and its regression test in the same change as the registry.'
  );
}

const patchNames = HTML_RUNTIME_PATCHES.map(entry => Array.isArray(entry) ? entry[0] : null);
if (patchNames.some(name => typeof name !== 'string' || !name.trim()) ||
    new Set(patchNames).size !== EXPECTED_RUNTIME_PATCH_COUNT) {
  throw new Error('[static Pages HTML] Runtime patch names must be non-empty and unique.');
}

const originalHtml = await readFile(sourceHtmlPath, 'utf8');
let html = originalHtml;
let applied = 0;

for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
  if (typeof applyPatch !== 'function') {
    throw new TypeError('[static Pages HTML] ' + name + ': patch is not callable.');
  }

  let nextHtml;
  try {
    nextHtml = applyPatch(html);
  } catch (error) {
    throw new Error(
      '[static Pages HTML] Required runtime patch failed: ' + name + ': ' +
      String(error?.message || error),
      { cause: error }
    );
  }

  if (typeof nextHtml !== 'string') {
    throw new TypeError('[static Pages HTML] ' + name + ': patch did not return HTML text.');
  }
  if (nextHtml === html) {
    throw new Error(
      '[static Pages HTML] Required runtime patch made no change: ' + name +
      '. Refusing to generate a partially patched application.'
    );
  }

  html = nextHtml;
  applied += 1;
}

if (applied !== EXPECTED_RUNTIME_PATCH_COUNT) {
  throw new Error(
    '[static Pages HTML] Incomplete runtime patch chain: ' + applied + '/' +
    EXPECTED_RUNTIME_PATCH_COUNT + ' patches applied.'
  );
}

const sourceCommit = String(process.env.PAGES_SOURCE_COMMIT || process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || 'local').trim();
if (sourceCommit !== 'local' && !/^[a-f0-9]{40}$/i.test(sourceCommit)) {
  throw new Error('[static Pages HTML] PAGES_SOURCE_COMMIT must be a full 40-character commit SHA.');
}

const runtimeMarker = '<meta name="pages-runtime-patches" content="static-v1" data-source-commit="' +
  sourceCommit.replace(/[^a-f0-9]/gi, '') + '">';
const markerPattern = /<meta name="pages-runtime-patches"[^>]*>/i;
if (markerPattern.test(html)) {
  html = html.replace(markerPattern, runtimeMarker);
} else {
  const head = /<head(?:\s[^>]*)?>/i.exec(html);
  if (!head) throw new Error('Could not find the document <head> for the static runtime marker.');
  const insertAt = head.index + head[0].length;
  html = html.slice(0, insertAt) + '\n  ' + runtimeMarker + html.slice(insertAt);
}

const routeConfig = JSON.stringify({
  version: 1,
  include: ['/api/card-data/*', '/api/support/*'],
  exclude: []
}, null, 2) + '\n';
const redirects = '/ /index-static.html 200\n/index.html /index-static.html 200\n';

// Do not touch any generated output until every required patch has passed.
await writeFile(htmlPath, html, 'utf8');
await writeFile(routesPath, routeConfig, 'utf8');
await writeFile(redirectsPath, redirects, 'utf8');

console.log('[static Pages HTML] generated ' + html.length + ' characters; applied ' +
  applied + '/' + EXPECTED_RUNTIME_PATCH_COUNT + ' required patches; source commit=' +
  sourceCommit + '; Pages Worker routes restricted to card-data and support APIs; raw index.html retained as the editable source.');
