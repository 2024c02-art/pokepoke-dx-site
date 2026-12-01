'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchPackDataProxyRuntime}=await import('../functions/pack-data-proxy-runtime.mjs');
  const {patchPackOpenCancellation}=await import('../functions/pack-open-cancellation.mjs');
  const base=fs.readFileSync('index.html','utf8');
  const withLoader=patchPackDataProxyRuntime(base);
  const patched=patchPackOpenCancellation(withLoader);
  assert.equal(patchPackOpenCancellation(patched),patched,'the request-cancellation patch must be idempotent');

  function method(source,name,signature,endMarker){
    const start=source.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method '+name);
    const end=source.indexOf(endMarker||'\n      },',start);
    assert.ok(end>start,'could not find end for '+name);
    return source.slice(start,end+8);
  }
  const openStart=patched.indexOf('      executeOpen(packId, count, requestToken = null) {');
  const openEnd=patched.indexOf('\n      sortResults(',openStart);
  assert.ok(openStart>=0&&openEnd>openStart,'could not locate executeOpen method boundaries');
  const openSource=patched.slice(openStart,openEnd);
  const resetSource=method(patched,'resetStage','\n      resetStage() {','\n      }\n    };');
  assert.match(openSource,/activeRequestToken!==this\.openingRequestToken/,
    'a late load result must verify that its request is still current');
  assert.match(resetSource,/this\.openingRequestToken=\(Number\(this\.openingRequestToken\)\|\|0\)\+1/,
    'reset/cancel must invalidate the outstanding request token');
  assert.match(openSource,/カードデータを読み込めず、開封できませんでした：['"]?\+String\(err\?\.message\|\|err\)/,
    'the UI must show the underlying card-data failure instead of hiding the cause');

  const nodeNames=['pack-stage','pack-swipe-stage','pack-ten-stage','pack-results','pack-result-summary'];
  const nodes=Object.fromEntries(nodeNames.map(name=>[name,{
    textContent:'',
    classList:{add(){},remove(){}}
  }]));
  const document={getElementById(id){return nodes[id]||null;}};
  const requests={};
  const collectionLoaded=new Set();
  const loader={
    collectionLoaded,
    loadSet(setCode){
      return new Promise((resolve,reject)=>{requests[setCode]={resolve,reject};});
    }
  };
  const PACKS=[
    {id:'pack-a',code:'A1'},
    {id:'pack-b',code:'B1'}
  ];
  const PACK_CATALOG_DATA={
    'pack-a':{sourceSet:'a1'},
    'pack-b':{sourceSet:'b1'}
  };
  const CARDS=[
    {id:'card-a',packIds:['pack-a'],rarity:'C',catalogRarity:'C'},
    {id:'card-b',packIds:['pack-b'],rarity:'C',catalogRarity:'C'}
  ];
  const PACK_SLOT_RATES={
    rareA1:[],rareA1Mewtwo:[],rareA2:[],deluxeRare:[],deluxe3:[],bonus:[],
    standard4:[],standard5:[],shiny4:[],shiny5:[]
  };
  const accountMgr={
    data:{hourglass:200,packPoints:0,packPointsByExpansion:{},collection:{}},
    saveCurrent(){}
  };
  const ui={messages:[],toast(message){this.messages.push(message);}};
  const sound={rarePull(){}};
  const consoleStub={warn(){},error(){}};
  const pickWeightedPackCard=theme=>theme[0];
  const executeOpen=new Function(
    'PACKS','PACK_CATALOG_DATA','CARD_DATA_SUPPLEMENT','accountMgr','ui','console',
    'CARDS','PACK_SLOT_RATES','pickWeightedPackCard','sound','document',
    'return ({'+openSource+'}).executeOpen;'
  )(PACKS,PACK_CATALOG_DATA,loader,accountMgr,ui,consoleStub,CARDS,PACK_SLOT_RATES,pickWeightedPackCard,sound,document);
  const resetStage=new Function('document','clearTimeout','return ({'+resetSource+'}).resetStage;')(document,()=>{});
  const context={
    openingTimer:null,opening:false,executingOpen:false,openingRequestToken:0,
    executeOpen,
    renderPulled(cards){this.rendered=cards.map(item=>item.card.id);}
  };

  const originalRandom=Math.random;
  try{
    Math.random=()=>0.5;
    // First opening waits for A1 collection data.
    context.executeOpen('pack-a',1);
    const staleToken=context.openingRequestToken;
    assert.equal(context.executingOpen,true);
    assert.ok(requests.a1);

    // The user cancels while A1 is still loading, then selects another pack.
    resetStage.call(context);
    assert.notEqual(context.openingRequestToken,staleToken);
    assert.equal(context.executingOpen,false);
    context.executeOpen('pack-b',1);
    const currentToken=context.openingRequestToken;
    assert.notEqual(currentToken,staleToken);
    assert.equal(context.executingOpen,true);
    assert.ok(requests.b1);

    // A1 resolves late. It must not unlock or open over the newer B1 request.
    collectionLoaded.add('a1');
    requests.a1.resolve();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(context.openingRequestToken,currentToken);
    assert.equal(context.executingOpen,true,'the stale A1 callback must not clear the active B1 loading lock');
    assert.equal(accountMgr.data.hourglass,200,'a cancelled request must not spend hourglasses');
    assert.deepEqual(context.rendered,undefined,'the cancelled pack must not render results');

    // The currently selected B1 request resolves and performs exactly one opening.
    collectionLoaded.add('b1');
    requests.b1.resolve();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(context.executingOpen,false);
    assert.equal(accountMgr.data.hourglass,188);
    assert.equal(accountMgr.data.packPointsByExpansion.b1,5);
    assert.equal(accountMgr.data.collection['card-b'],5);
    assert.equal(accountMgr.data.collection['card-a'],undefined);
    assert.equal(context.lastPulled.length,5);
    assert.deepEqual(context.rendered,['card-b','card-b','card-b','card-b','card-b']);
    assert.equal(ui.messages.length,0,'a stale request must not show a failure toast');
  }finally{
    Math.random=originalRandom;
  }
  console.log('All pack open cancellation regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
