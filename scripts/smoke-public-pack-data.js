'use strict';

// Smoke-test the deployed Cloudflare Pages card-data route after the main
// regression workflow succeeds. This checks the real Mewtwo pack collection
// payload, not just the upstream GitHub shard or an in-memory proxy mock.

const BASE_URL = String(process.env.PUBLIC_PAGES_URL || 'https://pokepoke-dx-site.pages.dev')
  .replace(new RegExp('/+$'), '');
const MAX_ATTEMPTS = 15;
const COLLECTION_SET_CODES = [
  'a1','a1a','a2','a2a','a2b','a3','a3a','a3b','a4','a4a','a4b',
  'b1','b1a','b2','b2a','b2b','b3','b3a','b3b','b4','b4a','b4b',
  'c1','pa','pb','pc'
];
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
      const sharedCards = cards.filter(card =>
        card && card.set_code === 'a1' && card.pack === 'Shared(Genetic Apex)' &&
        typeof card.id === 'string'
      );
      const packPool = [...mewtwoCards, ...sharedCards];
      if (mewtwoCards.length !== 79 || sharedCards.length !== 47 || packPool.length !== 126) {
        throw new Error('A1 Mewtwo pool mismatch: ' + mewtwoCards.length +
          ' exclusive + ' + sharedCards.length + ' shared = ' + packPool.length +
          '; the current pack catalogue expects 79 + 47 = 126.');
      }
      if (!mewtwoCards.some(card => card.id === 'a1-001')) {
        throw new Error('A1 Mewtwo pack is missing the known a1-001 collection record.');
      }
      return { total: packPool.length, exclusive: mewtwoCards.length, shared: sharedCards.length };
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
      const detail = check.kind === 'collection'
        ? ' records; Mewtwo pool=' + count.total + ' (' + count.exclusive + ' exclusive + ' + count.shared + ' shared)'
        : ' records';
      console.log('[Pages smoke] ' + check.kind + ': OK (' + cards.length + detail + ')');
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

async function checkCollectionSet(code) {
  const url = BASE_URL + '/api/card-data/' + code + '/collection';
  let lastError = null;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ' ' + (await response.text()).slice(0, 180));
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error('Unexpected content-type: ' + (contentType || '(missing)'));
      }
      const cards = await response.json();
      if (!Array.isArray(cards) || cards.length === 0) {
        throw new Error('Response was not a non-empty card array.');
      }
      const setCards = cards.filter(card => card && card.set_code === code && typeof card.id === 'string');
      if (setCards.length === 0) {
        throw new Error('No print records matched set_code=' + code + '.');
      }
      console.log('[Pages smoke] collection ' + code + ': OK (' + setCards.length + ' set records)');
      return setCards.length;
    } catch (error) {
      lastError = error;
      console.log('[Pages smoke] collection ' + code + ' attempt ' + attempt + '/4 failed: ' +
        String(error?.message || error));
      if (attempt < 4) await sleep(1500);
    }
  }

  throw new Error('Deployed collection API check failed for ' + code + ': ' +
    String(lastError?.message || lastError));
}

async function checkAllCollectionSets() {
  let cursor = 0;
  const failures = [];
  const worker = async () => {
    while (cursor < COLLECTION_SET_CODES.length) {
      const code = COLLECTION_SET_CODES[cursor++];
      try {
        await checkCollectionSet(code);
      } catch (error) {
        failures.push(String(error?.message || error));
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, () => worker()));
  if (failures.length) {
    throw new Error('One or more public collection shards failed: ' + failures.join(' | '));
  }
  console.log('[Pages smoke] all ' + COLLECTION_SET_CODES.length + ' collection set APIs are healthy.');
}

async function checkGameplaySet(code) {
  const url = BASE_URL + '/api/card-data/' + code + '/gameplay';
  let lastError = null;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ' ' + (await response.text()).slice(0, 180));
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error('Unexpected content-type: ' + (contentType || '(missing)'));
      }
      const cards = await response.json();
      if (!Array.isArray(cards) || cards.length === 0) {
        throw new Error('Response was not a non-empty card array.');
      }
      const setCards = cards.filter(card => card && card.set_code === code && typeof card.id === 'string');
      if (setCards.length === 0) {
        throw new Error('No gameplay records matched set_code=' + code + '.');
      }
      console.log('[Pages smoke] gameplay ' + code + ': OK (' + setCards.length + ' set records)');
      return setCards.length;
    } catch (error) {
      lastError = error;
      console.log('[Pages smoke] gameplay ' + code + ' attempt ' + attempt + '/4 failed: ' +
        String(error?.message || error));
      if (attempt < 4) await sleep(1500);
    }
  }

  throw new Error('Deployed gameplay API check failed for ' + code + ': ' +
    String(lastError?.message || lastError));
}

async function checkAllGameplaySets() {
  let cursor = 0;
  const failures = [];
  const worker = async () => {
    while (cursor < COLLECTION_SET_CODES.length) {
      const code = COLLECTION_SET_CODES[cursor++];
      try {
        await checkGameplaySet(code);
      } catch (error) {
        failures.push(String(error?.message || error));
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, () => worker()));
  if (failures.length) {
    throw new Error('One or more public gameplay shards failed: ' + failures.join(' | '));
  }
  console.log('[Pages smoke] all ' + COLLECTION_SET_CODES.length + ' gameplay set APIs are healthy.');
}

async function checkPublicAppShell() {
  const requiredMarkers = [
    'CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false)',
    'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/'
  ];
  const expectedOpenError = 'カードデータサーバーから取得できず、開封できませんでした。時間をおいて再度お試しください';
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
      const errorIndex = html.indexOf('開封できませんでした');
      const errorSnippet = errorIndex >= 0
        ? html.slice(Math.max(0, errorIndex - 100), Math.min(html.length, errorIndex + 180)).replace(/[\\r\\n\\t]+/g, ' ')
        : '(no pack-open error string found)';
      const errorMessagePresent = html.includes(expectedOpenError);
      console.log('[Pages smoke] app shell cache=' +
        (response.headers.get('x-pages-html-patch-cache') || 'header-missing') +
        '; expected error message=' + (errorMessagePresent ? 'yes' : 'no') +
        '; nearby text=' + errorSnippet);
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
  await checkAllCollectionSets();
  await checkAllGameplaySets();
  await checkPublicAppShell();
  console.log('[Pages smoke] Mewtwo pack data, all 26 collection and gameplay sets, and public app shell are healthy.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
