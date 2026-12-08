'use strict';

const BASE_URL = String(process.env.PAGES_BASE_URL || process.env.PUBLIC_PAGES_URL ||
  'https://pokepoke-dx-site.pages.dev').replace(/\/+$/, '');
const EXPECTED_COMMIT = String(process.env.PAGES_EXPECTED_COMMIT || '').trim();
const MAX_WAIT_MS = Number(process.env.PAGES_DEPLOY_WAIT_MS || 10 * 60 * 1000);
const POLL_INTERVAL_MS = 5000;
const REQUEST_TIMEOUT_MS = 12000;

if (!/^[a-f0-9]{40}$/i.test(EXPECTED_COMMIT)) {
  throw new Error('PAGES_EXPECTED_COMMIT must be a full 40-character commit SHA.');
}
if (!Number.isFinite(MAX_WAIT_MS) || MAX_WAIT_MS < POLL_INTERVAL_MS) {
  throw new Error('PAGES_DEPLOY_WAIT_MS must be a valid duration of at least 5000 milliseconds.');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function readRuntimeMarker(html) {
  const tag = html.match(/<meta\s+name=["']pages-runtime-patches["'][^>]*>/i)?.[0] || '';
  const version = tag.match(/\bcontent=["']([^"']+)["']/i)?.[1] || null;
  const commit = tag.match(/\bdata-source-commit=["']([a-f0-9]{40})["']/i)?.[1] || null;
  return { version, commit };
}

(async () => {
  const deadline = Date.now() + MAX_WAIT_MS;
  let last = null;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(BASE_URL + '/', {
        method: 'GET',
        cache: 'no-store',
        headers: {
          accept: 'text/html',
          'cache-control': 'no-cache',
          pragma: 'no-cache'
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      const html = await response.text();
      const marker = readRuntimeMarker(html);
      last = { status: response.status, ...marker };

      if (response.ok && marker.version === 'static-v1' &&
          marker.commit === EXPECTED_COMMIT) {
        console.log('[Cloudflare Pages deployment gate] exact source commit is live: ' +
          JSON.stringify({ url: BASE_URL, ...last }));
        return;
      }
    } catch (error) {
      last = { error: String(error?.message || error) };
    }

    console.log('[Cloudflare Pages deployment gate] waiting for ' + EXPECTED_COMMIT +
      '; last response=' + JSON.stringify(last));
    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error('Cloudflare Pages did not serve the expected generated commit within ' +
    Math.round(MAX_WAIT_MS / 60000) + ' minutes. ' +
    JSON.stringify({ expected: EXPECTED_COMMIT, last, url: BASE_URL }));
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
