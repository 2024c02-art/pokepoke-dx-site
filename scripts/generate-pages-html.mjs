import { readFile, writeFile } from 'node:fs/promises';
import { HTML_RUNTIME_PATCHES } from './pages-runtime-patches.mjs';

const sourceHtmlPath = new URL('../index.html', import.meta.url);
const htmlPath = new URL('../index-static.html', import.meta.url);
const routesPath = new URL('../_routes.json', import.meta.url);

const originalHtml = await readFile(sourceHtmlPath, 'utf8');
let html = originalHtml;
let applied = 0;
const failures = [];

for (const [name, applyPatch] of HTML_RUNTIME_PATCHES) {
  try {
    const nextHtml = applyPatch(html);
    if (typeof nextHtml !== 'string') {
      throw new TypeError('Patch did not return HTML text.');
    }
    if (nextHtml !== html) applied += 1;
    html = nextHtml;
  } catch (error) {
    failures.push(name + ': ' + String(error?.message || error));
  }
}

if (failures.length) {
  console.warn('[static Pages HTML] Some independent patches were skipped, matching the former middleware fallback:');
  for (const failure of failures) console.warn(' - ' + failure);
}

const sourceCommit = String(process.env.PAGES_SOURCE_COMMIT || process.env.GITHUB_SHA || 'local').trim();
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
  include: ['/api/card-data/*'],
  exclude: []
}, null, 2) + '\n';

const redirectsPath = new URL('../_redirects', import.meta.url);
const redirects = '/ /index-static.html 200\n/index.html /index-static.html 200\n';

await writeFile(htmlPath, html, 'utf8');
await writeFile(routesPath, routeConfig, 'utf8');
await writeFile(redirectsPath, redirects, 'utf8');

console.log('[static Pages HTML] generated ' + html.length + ' characters; changed ' +
  applied + '/' + HTML_RUNTIME_PATCHES.length + ' patches; source commit=' +
  sourceCommit + '; Pages Worker routes restricted to card-data APIs; raw index.html retained as the editable source.');
