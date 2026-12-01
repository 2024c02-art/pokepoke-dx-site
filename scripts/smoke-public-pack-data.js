'use strict';

// Smoke-test the deployed Cloudflare Pages card-data route after the main
// regression workflow succeeds. This checks the real Mewtwo pack collection
// payload, not just the upstream GitHub shard or an in-memory proxy mock.

const BASE_URL = String(process.env.PUBLIC_PAGES_URL || 'https://pokepoke-dx-site.pages.dev')
  .replace(new RegExp('/+$'), '');
const MAX_ATTEMPTS = 15;
const RETRY_DELAY_MS = 5000;
const REQUEST_TIMEOUT_MS = 8000;

const checks = [
  {
    kind: 'collection',
    validate(cards) {
      const mewtwoCards = cards.filter(card =>
        card && card.set_code === 'a1' && card.pack === 'Mewtwo' &&
        typeof card.id === 'string'
      );
      if (mewtwoCards.length < 50) {
        throw new Error('A1 collection returned only ' + mewtwoCards.length +
          ' Mewtwo-pack cards; expected the full pack catalogue.');
      }
      if (!mewtwoCards.some(card => card.id === 'a1-001')) {
        throw new Error('A1 Mewtwo pack is missing the known a1-001 collection record.');
      }
      return mewtwoCards.length;
    }
  },
  {
    kind: 'gameplay',
    validate(cards) {
      if (!cards.some(card => card && card.id === 'a1-001')) {
        throw new Error('A1 gameplay shard is missing the known a1-001 card record.');
      }
      return cards.length;
    }
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkShard(check) {
  const url = BASE_URL + '/api/card-data/a1/' + check.kind;
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ' ' + (await response.text()).slice(0, 240));
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error('Unexpected content-type: ' + (contentType || '(missing)'));
      }
      const cards = await response.json();
      if (!Array.isArray(cards) || cards.length === 0) {
        throw new Error('Response was not a non-empty card array.');
      }
      const count = check.validate(cards);
      console.log('[Pages smoke] ' + check.kind + ': OK (' + cards.length +
        ' records; Mewtwo pack cards=' + (check.kind === 'collection' ? count : 'n/a') + ')');
      return;
    } catch (error) {
      lastError = error;
      console.log('[Pages smoke] ' + check.kind + ' attempt ' + attempt + '/' +
        MAX_ATTEMPTS + ' failed: ' + String(error?.message || error));
      if (attempt < MAX_ATTEMPTS) await sleep(RETRY_DELAY_MS);
    }
  }

  throw new Error('Deployed Pages API check failed for ' + check.kind + ': ' +
    String(lastError?.message || lastError));
}

async function checkPublicAppShell() {
  const requiredMarkers = [
    'CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false)',
    'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/',
    'カードデータを読み込めず、開封できませんでした：'
  ];
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(BASE_URL + '/', {
        method: 'GET',
        cache: 'no-store',
        headers: { accept: 'text/html' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!response.ok) {
        const body = (await response.text()).slice(0, 600).replace(/[\r\n\t]+/g, ' ');
        const server = response.headers.get('server') || '(unknown server)';
        const ray = response.headers.get('cf-ray') || '(no cf-ray)';
        throw new Error('HTTP ' + response.status + '; server=' + server + '; cf-ray=' + ray + '; body=' + body);
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('text/html')) {
        throw new Error('Unexpected content-type: ' + (contentType || '(missing)'));
      }
      const html = await response.text();
      const missingMarkers = requiredMarkers.filter(marker => !html.includes(marker));
      if (missingMarkers.length) {
        console.log('[Pages smoke] app shell diagnostics: HTML chars=' + html.length +
          '; marker hits=' + requiredMarkers.map(marker => (html.includes(marker) ? 'yes' : 'no')).join(',') +
          '; opening=' + html.slice(0, 180).replace(/[\r\n\t]+/g, ' '));
        throw new Error('Missing runtime marker: ' + missingMarkers[0]);
      }
      console.log('[Pages smoke] app shell: OK (collection-only opening and final data fallback are deployed)');
      return;
    } catch (error) {
      lastError = error;
      console.log('[Pages smoke] app shell attempt ' + attempt + '/' + MAX_ATTEMPTS +
        ' failed: ' + String(error?.message || error));
      if (attempt < MAX_ATTEMPTS) await sleep(RETRY_DELAY_MS);
    }
  }

  throw new Error('Public app shell did not reach the expected deployment: ' +
    String(lastError?.message || lastError));
}

(async () => {
  console.log('[Pages smoke] Checking deployed URL: ' + BASE_URL);
  // Check both shards concurrently so the deployment retry window stays bounded.
  await Promise.all(checks.map(checkShard));
  await checkPublicAppShell();
  console.log('[Pages smoke] Mewtwo pack collection, A1 gameplay API, and public app shell are healthy.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
