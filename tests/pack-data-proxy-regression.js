'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const proxy=await import('../functions/card-data-proxy.mjs');
  const {patchPackDataProxyRuntime}=await import('../functions/pack-data-proxy-runtime.mjs');
  const routes=JSON.parse(fs.readFileSync('_routes.json','utf8'));
  const html=patchPackDataProxyRuntime(fs.readFileSync('index.html','utf8'));
  const start=html.indexOf('      async fetchShard(setCode, kind) {');
  const end=html.indexOf('\n      async loadSet(',start);
  assert.ok(start>=0&&end>start,'CARD_DATA_SUPPLEMENT.fetchShard exists');
  const fetchShardSource=html.slice(start,end);
  assert.match(fetchShardSource,/\/api\/card-data\/'\+encodeURIComponent\(code\)\+'/,
    'the browser must load data through the same-origin Pages proxy');
  assert.match(fetchShardSource,/https:\/\/cdn\.jsdelivr\.net\/gh\/PocketDecks\/pokemon-tcg-pocket-cards@main\/data\/v5\//,
    'the browser must fall back to jsDelivr if the Pages API is unavailable');
  assert.ok(fetchShardSource.indexOf("'/api/card-data/'") < fetchShardSource.indexOf('https://cdn.jsdelivr.net'),
    'same-origin Pages API must be tried before public CDNs');
  assert.ok(routes.include.includes('/api/card-data/*'),
    'Cloudflare Pages _routes.json must execute the data proxy route');

  const originalFetch=global.fetch;
  try{
    let calls=[];
    const payload=[{id:'a1-001',name:'Bulbasaur'}];
    global.fetch=async(url)=>{
      calls.push(String(url));
      if(calls.length===1)return new Response('temporarily unavailable',{status:503});
      return new Response(JSON.stringify(payload),{status:200,headers:{'content-type':'application/json'}});
    };
    const response=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/collection'),
      params:{code:'a1',kind:'collection'}
    });
    assert.equal(response.status,200,'jsDelivr fallback must recover from a raw GitHub error');
    assert.deepEqual(await response.json(),payload);
    assert.equal(calls.length,2,'the proxy should try the fallback CDN after the primary fails');
    assert.match(calls[0],/raw\.githubusercontent\.com\/PocketDecks\/pokemon-tcg-pocket-cards\/main\/data\/v5\/a1\/a1\.collection\.min\.json/);
    assert.match(calls[1],/cdn\.jsdelivr\.net\/gh\/PocketDecks\/pokemon-tcg-pocket-cards@main\/data\/v5\/a1\/a1\.collection\.min\.json/);
    assert.match(response.headers.get('cache-control'),/s-maxage=3600/);

    calls=[];
    global.fetch=async(url)=>{
      calls.push(String(url));
      return new Response(JSON.stringify([{id:'a1-001'}]),{status:200});
    };
    const gameplay=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/gameplay'),
      params:{code:'A1',kind:'gameplay'}
    });
    assert.equal(gameplay.status,200,'the primary upstream must work for gameplay data');
    assert.equal((await gameplay.json())[0].id,'a1-001');
    assert.equal(calls.length,1,'successful primary loads must not call the fallback');

    calls=[];
    const invalid=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/../../secrets/gameplay'),
      params:{code:'../../secrets',kind:'gameplay'}
    });
    assert.equal(invalid.status,404,'unknown set codes must be rejected');
    assert.equal(calls.length,0,'invalid routes must never reach upstreams');

    const invalidKind=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/other'),
      params:{code:'a1',kind:'other'}
    });
    assert.equal(invalidKind.status,404,'only gameplay and collection shards are permitted');

    const wrongMethod=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/gameplay',{method:'POST'}),
      params:{code:'a1',kind:'gameplay'}
    });
    assert.equal(wrongMethod.status,405,'the proxy must be read-only');

    calls=[];
    global.fetch=async(url)=>{calls.push(String(url));return new Response('upstream down',{status:502});};
    const unavailable=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/gameplay'),
      params:{code:'a1',kind:'gameplay'}
    });
    assert.equal(unavailable.status,502,'both upstream failures must return a server-side data error');
    const errorBody=await unavailable.json();
    assert.equal(errorBody.error,'card_data_upstream_unavailable');
    assert.equal(calls.length,2,'both allowed sources should be attempted');

    calls=[];
    global.fetch=async(url)=>{
      calls.push(String(url));
      return new Response(JSON.stringify(calls.length===1?[]:[{id:'a1-001'}]),{status:200});
    };
    const recoveredAfterEmpty=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/collection'),
      params:{code:'a1',kind:'collection'}
    });
    assert.equal(recoveredAfterEmpty.status,200,'an empty primary shard must fall back to the independent CDN');
    assert.deepEqual(await recoveredAfterEmpty.json(),[{id:'a1-001'}]);
    assert.equal(calls.length,2,'an empty primary response must trigger the CDN fallback');

    calls=[];
    global.fetch=async(url)=>{calls.push(String(url));return new Response('<html>bad gateway</html>',{status:200});};
    const invalidJson=await proxy.onRequest({
      request:new Request('https://example.pages.dev/api/card-data/a1/collection'),
      params:{code:'a1',kind:'collection'}
    });
    assert.equal(invalidJson.status,502,'HTTP 200 HTML must not be mistaken for valid card data');
    assert.equal(calls.length,2,'invalid JSON from the primary source must trigger fallback');
  }finally{
    global.fetch=originalFetch;
  }
  console.log('All pack data proxy and same-origin loading regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
