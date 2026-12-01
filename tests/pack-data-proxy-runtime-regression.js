'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchPackDataProxyRuntime}=await import('../functions/pack-data-proxy-runtime.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const patched=patchPackDataProxyRuntime(html);
  assert.equal(patchPackDataProxyRuntime(patched),patched,
    'the pack-loader middleware patch must be idempotent');
  const start=patched.indexOf('      async fetchShard(setCode, kind) {');
  const end=patched.indexOf('\n      async loadSet(',start);
  assert.ok(start>=0&&end>start,'fetchShard exists after runtime patch');
  const source=patched.slice(start,end);
  assert.match(source,/\/api\/card-data\/'\+encodeURIComponent\(code\)\+'\/'\+encodeURIComponent\(kind\)/,
    'card shards must be loaded from same-origin Pages API');
  assert.doesNotMatch(source,/raw\.githubusercontent\.com/,
    'browser must not fetch GitHub raw URLs directly');
  assert.match(source,/Array\.isArray\(data\)/,
    'the fetched response must be validated as an array before marking the set loaded');
  const middleware=fs.readFileSync('functions/_middleware.js','utf8');
  assert.match(middleware,/for \(const \[name, applyPatch\] of htmlPatches\)/,
    'a separate runtime patch failure must not prevent the card-data loader patch');
  assert.match(patched,/カードデータサーバーから取得できず、開封できませんでした/,
    'the failure message must identify the card-data server rather than blame user connectivity');
  assert.doesNotMatch(patched,/カードデータを読み込めず、開封できませんでした。通信を確認してください/,
    'the obsolete network-blame message must be removed');
  console.log('All pack data runtime patch regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
