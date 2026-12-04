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
  assert.match(source,/raw\.githubusercontent\.com\/PocketDecks\/pokemon-tcg-pocket-cards\/main\/data\/v5\//,
    'the browser must retain raw GitHub as a final independent fallback');
  assert.ok(source.indexOf('https://cdn.jsdelivr.net') < source.indexOf('https://raw.githubusercontent.com'),
    'the browser must try jsDelivr before the raw GitHub fallback');
  assert.match(source,/Array\.isArray\(data\)/,
    'the fetched response must be validated as an array before marking the set loaded');

  const loadSetStart=patched.indexOf('      async loadSet(setCode, wantCollection=false, loadGameplay=true) {');
  const openPackStart=patched.indexOf('      executeOpen(packId, count) {');
  const afterOpenPack=patched.indexOf('\n      sortResults(',openPackStart);
  assert.ok(loadSetStart>=0&&openPackStart>loadSetStart&&afterOpenPack>openPackStart,
    'the loader and pack execution method must be present');
  const loadSetSource=patched.slice(loadSetStart,openPackStart);
  const executeOpenSource=patched.slice(openPackStart,afterOpenPack);
  assert.ok(loadSetSource.includes("(!loadGameplay || this.gameplayLoaded.has(code))?Promise.resolve(null):this.fetchShard(code,'gameplay')"),
    'collection-only loading must not depend on the gameplay shard');
  assert.ok(loadSetSource.includes("const taskKey=`\${code}:\${wantCollection?'both':'gameplay'}:\${loadGameplay?'with-gameplay':'collection-only'}`;"),
    'collection-only and full loads must not share a pending task');
  assert.match(executeOpenSource,/CARD_DATA_SUPPLEMENT\.loadSet\(sourceSet,true,false\)/,
    'booster opening must request collection data without requiring gameplay data');

  const loadSetEnd=patched.indexOf('\n      async loadAllGameplay(',loadSetStart);
  assert.ok(loadSetEnd>loadSetStart,'loadSet method should end before loadAllGameplay');
  const loadSetMethod=patched.slice(loadSetStart,loadSetEnd);
  const loadSetForTest=new Function('CARDS','PACK_CATALOG_PRINTS','CARD_PRINT_MAP','CARD_CATALOG_STATS',
    'return ({'+loadSetMethod+'}).loadSet;'
  )([],{}, {}, {});
  const collectionRequests=[];
  const collectionOnlyLoader={
    gameplayLoaded:new Set(),collectionLoaded:new Set(),pending:new Map(),
    async fetchShard(_code,kind){collectionRequests.push(kind);return [];}
  };
  await loadSetForTest.call(collectionOnlyLoader,'a1',true,false);
  assert.deepEqual(collectionRequests,['collection'],
    'opening a pack should load only its collection/rarity shard');
  assert.equal(collectionOnlyLoader.collectionLoaded.has('a1'),true);
  assert.equal(collectionOnlyLoader.gameplayLoaded.has('a1'),false,
    'a collection-only pack load must not mark gameplay data as loaded');

  const fullRequests=[];
  const fullLoader={
    gameplayLoaded:new Set(),collectionLoaded:new Set(),pending:new Map(),
    async fetchShard(_code,kind){fullRequests.push(kind);return [];}
  };
  await loadSetForTest.call(fullLoader,'a1',true);
  assert.deepEqual(fullRequests,['gameplay','collection'],
    'the full catalogue/detail path should continue loading both shards');
  const packCardsStart=patched.indexOf('openPackCards(packId, showAll = false');
  const packCardsEnd=patched.indexOf('\n      closePackCards()',packCardsStart);
  assert.ok(packCardsStart>=0&&packCardsEnd>packCardsStart,'pack catalogue view method must be present');
  const packCardsSource=patched.slice(packCardsStart,packCardsEnd);
  assert.ok(packCardsSource.includes("const missingCodes=neededCodes.filter(code=>!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)||!CARD_DATA_SUPPLEMENT.collectionLoaded.has(code));"),
    'the catalogue must wait for both collection and gameplay shards before presenting battle eligibility');
  assert.ok(packCardsSource.includes("CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true)"),
    'a single-pack catalogue view must load gameplay and collection data');
  assert.ok(!packCardsSource.includes("CARD_DATA_SUPPLEMENT.loadSet(sourceSet,true,false)"),
    'collection-only loading must be reserved for opening a pack, not catalog inspection');
  const loadAllCollectionStart=patched.indexOf('async loadAllCollection()');
  const loadAllCollectionEnd=patched.indexOf('\n    };',loadAllCollectionStart);
  assert.ok(loadAllCollectionStart>=0&&loadAllCollectionEnd>loadAllCollectionStart,
    'loadAllCollection method should be present');
  const loadAllCollectionSource=patched.slice(loadAllCollectionStart,loadAllCollectionEnd);
  assert.ok(loadAllCollectionSource.includes('loadSet(code,true)'),
    'the all-pack catalogue should load both gameplay and collection shards');

  const executeOpenFunction=new Function('PACKS','PACK_CATALOG_DATA','CARD_DATA_SUPPLEMENT','accountMgr','ui','console',
    'return ({'+executeOpenSource+'}).executeOpen;'
  );
  let rejectCollectionLoad;
  const failingLoader={
    collectionLoaded:new Set(),
    loadArgs:null,
    loadSet(...args){this.loadArgs=args;return new Promise((_,reject)=>{rejectCollectionLoad=reject;});}
  };
  const openAccount={data:{hourglass:200,packPoints:9,packPointsByExpansion:{a1:25},collection:{existing:2}}};
  const openUi={message:null,toast(message){this.message=message;}};
  const executeOpen=executeOpenFunction(
    [{id:'a1_mewtwo',code:'A1'}],
    {a1_mewtwo:{sourceSet:'A1'}},
    failingLoader,
    openAccount,
    openUi,
    {warn(){}}
  );
  const openContext={executingOpen:false,resetStage(){this.resetStageCalled=true;}};
  executeOpen.call(openContext,'a1_mewtwo',1);
  assert.deepEqual(failingLoader.loadArgs,['a1',true,false],
    'the Mewtwo pack must request only A1 collection data, not the gameplay shard');
  assert.equal(openContext.executingOpen,true,'the open action should remain locked while collection data is loading');
  rejectCollectionLoad(new Error('temporary upstream outage'));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(openContext.executingOpen,false,'a failed data load must release the opening lock');
  assert.equal(openContext.resetStageCalled,true,'a failed data load must return to the pack-selection stage');
  assert.equal(openAccount.data.hourglass,200,'a failed collection load must not spend hourglasses');
  assert.equal(openAccount.data.packPointsByExpansion.a1,25,'a failed collection load must not award pack points');
  assert.deepEqual(openAccount.data.collection,{existing:2},'a failed collection load must not change ownership');
  assert.match(openUi.message,/カードデータサーバーから取得できず/,
    'a failed collection load must show a retry-oriented server error message');

  const fetchShard=new Function('return ({'+source+'}).fetchShard;')();
  const originalFetch=global.fetch;
  try{
    let requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache,credentials:options?.credentials});
      if(requests.length===1){
        return new Response(JSON.stringify({error:'card_data_upstream_unavailable'}),{
          status:502,headers:{'content-type':'application/json'}
        });
      }
      return new Response(JSON.stringify([{id:'a1-001'}]),{
        status:200,headers:{'content-type':'application/json'}
      });
    };
    const recovered=await fetchShard.call({},'A1','collection');
    assert.deepEqual(recovered,[{id:'a1-001'}],
      'a transient server error must recover through one cache-bypassing retry');
    assert.equal(requests.length,2,'a transient failure should trigger exactly one retry');
    assert.equal(requests[0].url,'/api/card-data/a1/collection');
    assert.equal(requests[0].cache,'force-cache');
    assert.equal(requests[1].cache,'no-store');
    assert.equal(requests[1].credentials,'same-origin');

    requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache});
      if(requests.length<=2){
        return new Response(JSON.stringify({error:'invalid_card_data_path'}),{
          status:404,headers:{'content-type':'application/json'}
        });
      }
      return new Response(JSON.stringify([{id:'a1-001'}]),{
        status:200,headers:{'content-type':'application/json'}
      });
    };
    const recoveredAfterStructured404=await fetchShard.call({},'a1','gameplay');
    assert.deepEqual(recoveredAfterStructured404,[{id:'a1-001'}],
      'a structured Pages 404 must not prevent fallback to the independent jsDelivr mirror');
    assert.equal(requests.length,3,'the loader must try Pages cache, Pages no-store, then jsDelivr');
    assert.equal(requests[2].url,'https://cdn.jsdelivr.net/gh/PocketDecks/pokemon-tcg-pocket-cards@main/data/v5/a1/a1.gameplay.min.json');

    requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache});
      if(requests.length<=2)return new Response('[]',{status:200,headers:{'content-type':'application/json'}});
      return new Response(JSON.stringify([{id:'a1-001'}]),{status:200,headers:{'content-type':'application/json'}});
    };
    const recoveredAfterEmpty=await fetchShard.call({},'a1','collection');
    assert.deepEqual(recoveredAfterEmpty,[{id:'a1-001'}],
      'empty Pages shards must not be marked loaded when the independent CDN has data');
    assert.equal(requests.length,3,'an empty Pages response must fall through to the CDN');
    assert.equal(requests[2].url,'https://cdn.jsdelivr.net/gh/PocketDecks/pokemon-tcg-pocket-cards@main/data/v5/a1/a1.collection.min.json');

    requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache});
      if(requests.length<=3)return new Response(JSON.stringify({error:'upstream_unavailable'}),{
        status:503,headers:{'content-type':'application/json'}
      });
      return new Response(JSON.stringify([{id:'a1-001'}]),{status:200,headers:{'content-type':'application/json'}});
    };
    const recoveredAfterCdnFailure=await fetchShard.call({},'a1','gameplay');
    assert.deepEqual(recoveredAfterCdnFailure,[{id:'a1-001'}],
      'the browser must recover from Pages and jsDelivr failures through raw GitHub');
    assert.equal(requests.length,4,'the final raw GitHub fallback should be tried after both Pages requests and jsDelivr');
    assert.equal(requests[3].url,'https://raw.githubusercontent.com/PocketDecks/pokemon-tcg-pocket-cards/main/data/v5/a1/a1.gameplay.min.json');

    requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache});
      return new Response(JSON.stringify({error:'upstream_unavailable'}),{
        status:503,headers:{'content-type':'application/json'}
      });
    };
    await assert.rejects(fetchShard.call({},'a1','gameplay'),/カードデータ取得失敗 a1\/gameplay/);
    assert.equal(requests.length,4,'all allowed sources must be exhausted before failing');

    requests=[];
    global.fetch=async(url,options)=>{
      requests.push({url:String(url),cache:options?.cache});
      if(requests.length===1)throw new TypeError('temporary network failure');
      return new Response(JSON.stringify([{id:'a1-001'}]),{status:200});
    };
    const recoveredNetwork=await fetchShard.call({},'a1','gameplay');
    assert.equal(recoveredNetwork.length,1,'a network exception must also receive one retry');
    assert.equal(requests.length,2);
    assert.equal(requests[1].cache,'no-store');
  }finally{
    global.fetch=originalFetch;
  }
  const registry=fs.readFileSync('scripts/pages-runtime-patches.mjs','utf8');
  const generator=fs.readFileSync('scripts/generate-pages-html.mjs','utf8');
  assert.ok(registry.includes('patchPackDataProxyRuntime'),
    'the static runtime registry must retain the card-data loader patch');
  assert.ok(generator.includes('for (const [name, applyPatch] of HTML_RUNTIME_PATCHES)') &&
            generator.includes('catch (error)'),
    'a separate runtime patch failure must not prevent the card-data loader patch');
  assert.match(patched,/カードデータサーバーから取得できず、開封できませんでした/,
    'the failure message must identify the card-data server rather than blame user connectivity');
  assert.doesNotMatch(patched,/カードデータを読み込めず、開封できませんでした。通信を確認してください/,
    'the obsolete network-blame message must be removed');
  console.log('All pack data runtime patch regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
