'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchPackCatalogueRuntime}=await import('../functions/pack-catalogue-runtime.mjs');
  const original=fs.readFileSync('index.html','utf8');
  const patched=patchPackCatalogueRuntime(original);
  assert.equal(patchPackCatalogueRuntime(patched),patched,'catalogue runtime patch must be idempotent');

  const openStart=patched.indexOf('      openPackCards(packId, showAll = false');
  const closeStart=patched.indexOf('\n      closePackCards()',openStart);
  assert.ok(openStart>=0&&closeStart>openStart,'pack catalogue method must exist');
  const source=patched.slice(openStart,closeStart);
  assert.match(source,/collectionLoaded\.has\(code\)/,'catalogue data gating must use collection availability');
  assert.doesNotMatch(source,/gameplayLoaded/,'catalogue must not depend on gameplay shards');
  assert.match(source,/loadSet\(sourceSet,true,false\)/,'single-pack catalogue must load collection data only');
  assert.match(source,/if\(modal\)modal\.classList\.remove\('hidden'\)/,'loading modal must become visible immediately');
  assert.match(source,/this\.catalogLoadRequest!==requestToken/,'stale asynchronous results must be ignored');

  const allCollectionStart=patched.indexOf('async loadAllCollection()');
  const allCollectionEnd=patched.indexOf('\n      }',allCollectionStart);
  assert.ok(allCollectionStart>=0&&allCollectionEnd>allCollectionStart,'all-collection loader must exist');
  assert.match(patched.slice(allCollectionStart,allCollectionEnd),/loadSet\(code,true,false\)/,
    'show-all catalogue must load only collection shards');

  const closeMethod=patched.slice(closeStart,patched.indexOf('\n      },',closeStart)+8);
  assert.match(closeMethod,/catalogLoadRequest=/,'closing the catalogue must invalidate pending load callbacks');

  const modal={hidden:true,classList:{
    remove(){this.owner.hidden=false;},
    add(){this.owner.hidden=true;},
    owner:null
  }};
  modal.classList.owner=modal;
  const title={textContent:''},count={textContent:''},grid={innerHTML:''};
  const document={getElementById(id){return ({
    'modal-pack-cards':modal,'pack-cards-title':title,
    'pack-cards-count':count,'game-pack-cards-grid':grid
  })[id]||null;}};
  let loadArgs=null,rejectLoad=null;
  const pendingLoad=new Promise((_,reject)=>{rejectLoad=reject;});
  const supplement={
    sourceCodes:['a1'],collectionLoaded:new Set(),
    loadSet(...args){loadArgs=args;return pendingLoad;},
    loadAllCollection(){return pendingLoad;}
  };
  const method=new Function('PACKS','PACK_CATALOG_DATA','CARD_DATA_SUPPLEMENT','document','ui',
    'return ({'+source+'}).openPackCards;'
  )([{id:'a1_mewtwo',code:'A1',name:'最強の遺伝子 ミュウツー'}],
    {a1_mewtwo:{sourceSet:'A1'}},supplement,document,{toast(){}});
  const context={catalogLoadRequest:0,openPackCards:method,closePackCards(){
    this.catalogLoadRequest++;
    modal.classList.add('hidden');
  }};
  method.call(context,'a1_mewtwo');
  assert.deepEqual(loadArgs,['a1',true,false],'single pack catalogue should request collection-only data');
  assert.equal(modal.hidden,false,'catalogue modal must be visible while loading');
  assert.match(grid.innerHTML,/収録カード一覧を読み込み中/,'a visible loading message must be rendered');
  assert.match(count.textContent,/読み込み中/,'catalogue count should communicate the loading state');

  const htmlBeforeClose=grid.innerHTML;
  context.closePackCards();
  rejectLoad(new Error('simulated delayed response'));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(modal.hidden,true,'closing the catalogue must keep the modal closed');
  assert.equal(grid.innerHTML,htmlBeforeClose,'a stale failed request must not overwrite the closed catalogue state');

  console.log('Pack catalogue loading UI, collection-only loading, and close cancellation regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
