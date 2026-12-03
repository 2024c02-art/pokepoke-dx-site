'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchCardVerificationPlayability}=require('../functions/card-verification-playability.mjs');

(async()=>{
  const source=fs.readFileSync('index.html','utf8');
  const patched=patchCardVerificationPlayability(source);
  const start=patched.indexOf('      async addCard(id) {');
  const end=patched.indexOf('\n      removeCard(id)',start);
  assert.ok(start>=0&&end>start,
    'deckBuilder.addCard must asynchronously resolve selected-card gameplay data');
  const methodSource=patched.slice(start,end);
  const originalCard={
    id:'catalog_A1_185',category:'Pokemon',setCode:'A1',
    deckBuilderNr:185,collectionOnly:true
  };
  const cards={[originalCard.id]:originalCard};
  const messages=[];
  const calls=[];
  const supplement={
    gameplayLoaded:new Set(),
    async loadSet(code,wantCollection){
      calls.push({code,wantCollection});
      await Promise.resolve();
      originalCard.collectionOnly=false;
      originalCard.attacks=[{name:'りゅうせいぐん'}];
      this.gameplayLoaded.add(code);
    }
  };
  const addCard=new Function(
    'CARD_MAP','CARD_DATA_SUPPLEMENT','ui','countDeckCardIdentity','accountMgr','sound',
    'return ({'+methodSource+'\n}).addCard;'
  )(
    cards,supplement,{toast:value=>messages.push(value)},
    (deck,card)=>deck.filter(id=>cards[id]?.deckBuilderNr===card.deckBuilderNr).length,
    {data:{collection:{[originalCard.id]:1}}},
    {draw(){}}
  );
  const deck={
    tempDeck:[],
    render(){this.renderCount=(this.renderCount||0)+1;}
  };

  // The key race: the card is still collection-only when the user presses Add.
  await addCard.call(deck,originalCard.id);
  assert.deepEqual(calls,[{code:'a1',wantCollection:false}],
    'the selected A1 gameplay shard must be loaded on demand');
  assert.equal(originalCard.collectionOnly,false);
  assert.deepEqual(deck.tempDeck,[originalCard.id],
    'the card must be inserted after its gameplay handler is loaded');
  assert.ok(!messages.some(message=>String(message).includes('未登録')),
    'a supported card must not receive the unsupported warning while its shard is loading');

  // Owned cards remain visible in the real builder while their gameplay shard is pending.
  const renderStart=patched.indexOf("      render() {\\n        const collectionPanel = document.getElementById('collection-progress-panel');");
  const renderEnd=patched.indexOf("\\n    };\\n\\n    /* ==================== 11. 豪華Canvas VFXエンジン ==================== */",renderStart);
  assert.ok(renderStart>=0&&renderEnd>renderStart,
    'deckBuilder.render must include the pending-gameplay visibility rule');
  const renderSource=patched.slice(renderStart,renderEnd);
  assert.match(renderSource,/gameplayPending=!!setCode&&!CARD_DATA_SUPPLEMENT\\.gameplayLoaded\\.has\\(setCode\\)/);
  assert.match(renderSource,/availableInBuild=!c\\.collectionOnly\\|\\|\\(owned&&gameplayPending\\)/);


  // A card that remains unsupported after its set has loaded must still be blocked.
  const unsupported={id:'catalog_A2_999',category:'Pokemon',setCode:'A2',
    deckBuilderNr:999,collectionOnly:true};
  cards[unsupported.id]=unsupported;
  supplement.gameplayLoaded.add('a2');
  const before=deck.tempDeck.length;
  await addCard.call(deck,unsupported.id);
  assert.equal(deck.tempDeck.length,before,
    'truly unsupported cards must remain blocked after their set is loaded');
  assert.ok(messages.some(message=>String(message).includes('未登録')),
    'a truly unsupported card must receive the unsupported warning');

  console.log('Deck builder now waits for a selected card gameplay shard before applying the unsupported-card gate.');
})().catch(error=>{console.error(error);process.exitCode=1;});
