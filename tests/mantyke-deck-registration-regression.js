'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {applyJapaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const source=fs.readFileSync('index.html','utf8');

  const detailStart=source.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd=source.indexOf(';\n    const japaneseCardDetail',detailStart);
  assert.ok(detailStart>=0&&detailEnd>detailStart,'embedded Japanese print details exist');
  const rawDetails=JSON.parse(source.slice(source.indexOf('{',detailStart),detailEnd));
  const details=JSON.parse(JSON.stringify(rawDetails));
  applyJapaneseCardDetailFieldPatches(details);

  let html=source;
  for(const [name,apply] of HTML_RUNTIME_PATCHES){
    const next=apply(html);
    assert.equal(typeof next,'string',name+' returns HTML');
    assert.notEqual(next,html,name+' applies in production order');
    html=next;
  }

  function method(src,name,signature){
    const start=src.indexOf(signature||('\n      '+name+'('));
    const end=src.indexOf('\n      },',start);
    assert.ok(start>=0&&end>start,'production method exists: '+name);
    return src.slice(start+7,end+8);
  }

  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'production supplemental card parser exists');
  const supplement=html.slice(supplementStart,supplementEnd);
  const parser=new Function('return ({'+[
    method(supplement,'parseCost'),
    method(supplement,'parseGenericEffect'),
    method(supplement,'attacksFrom')
  ].join(',\n')+'});')();
  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const typeMap={Grass:'Grass',Fire:'Fire',Water:'Water',Lightning:'Lightning',Psychic:'Psychic',Fighting:'Fighting',Darkness:'Darkness',Metal:'Metal',Colorless:'Colorless',Dragon:'Dragon'};
  const parserContext={
    energyMap,typeMap,
    energyEffectType(value){
      const raw=String(value||'').trim();
      return energyMap[raw.toUpperCase()]||typeMap[raw]||null;
    },
    parseCost:parser.parseCost,
    parseGenericEffect:parser.parseGenericEffect,
    attacksFrom:parser.attacksFrom,
    parseGenericAbility(){return null;}
  };

  const applyStart=html.indexOf('function applySupplementalCardData(');
  const applyEnd=html.indexOf('\n    // Only unlock supplemental Pokémon',applyStart);
  assert.ok(applyStart>=0&&applyEnd>applyStart,'production Japanese/gameplay comparison function exists');
  const hasJapaneseText=value=>/[ぁ-んァ-ン一-龯]/.test(String(value||''));
  const applySupplementalCardData=new Function('hasJapaneseText',
    html.slice(applyStart,applyEnd)+';return applySupplementalCardData;'
  )(hasJapaneseText);

  const gateStart=html.indexOf('function canUnlockSupplementalPokemon(');
  const gateEnd=html.indexOf('\n    // Reuse an already-implemented Trainer effect',gateStart);
  assert.ok(gateStart>=0&&gateEnd>gateStart,'production battle eligibility gate exists');
  const canUnlock=new Function(html.slice(gateStart,gateEnd)+';return canUnlockSupplementalPokemon;')();

  // This is the exact gameplay row used by A4a-023 and referenced by the two
  // alternate-print records A4a-105 and B2-210 in their collection data.
  const sourceCard={
    id:'a4a-023',name:'Mantyke',set_code:'a4a',type:'Pokémon',subtype:'Water',stage:'Basic',
    health:30,retreat:0,weakness:'none',
    ability:{exists:false,name:null,effect:null},
    attacks:{1:{
      cost:'0',name:'Splashy Toss',damage:null,
      effect:'Take a [W] Energy from your Energy Zone and attach it to 1 of your Benched Basic Pokémon.'
    }},
    points:1,ex:false,mega:false,deckBuilderNr:1042
  };
  const attacks=parserContext.attacksFrom.call(parserContext,sourceCard);
  assert.equal(attacks.length,1);
  assert.equal(attacks[0].costComplete,true,'the explicit zero-cost code is complete');
  assert.deepEqual(attacks[0].cost,[],'the attack costs no Energy');
  assert.equal(attacks[0].damageLabel,'','there is no printed base damage');
  assert.equal(attacks[0].unsupportedEffect,false,'the simulator parser recognizes the effect');
  assert.deepEqual(attacks[0].genericEffect,{
    attachEnergyFromZone:1,
    attachEnergyType:'Water',
    attachEnergyTarget:'bench',
    attachEnergyPokemonStage:'Basic',
    attachEnergyPokemonType:null
  },'production parser resolves Energy Zone Water attachment to a Benched Basic');

  const enDetail={
    name:'Mantyke',type:'Water',category:'Pokemon',stage:'Basic',evolvesFrom:'',
    hp:30,weakness:'None',retreat:0,attacks,ability:null,text:'',
    deckBuilderNr:1042,points:1,ex:false,mega:false,
    gameplayFieldsComplete:true,source:'PocketDecks Pokémon TCG Pocket Cards v5'
  };
  const printIds=[
    {id:'A4A-023',key:'A4a-023'},
    {id:'A4A-105',key:'A4a-105'},
    {id:'B2-210',key:'B2-210'}
  ];
  const registered=[];
  const unlockedDeckNumbers=new Set();

  for(const print of printIds){
    const jpDetail=details[print.key];
    assert.ok(rawDetails[print.key]?.identityVerified,print.id+' exact Japanese print identity');
    assert.ok(jpDetail,print.id+' Japanese detail record exists');
    const card={
      id:'catalog_'+print.id.replace(/-/g,'_'),
      category:'Pokemon',collectionOnly:true,
      sourceSet:print.key.startsWith('B2')?'B2':'A4a',
      catalogKey:print.id,jpDetail
    };

    applySupplementalCardData.call(parserContext,card,enDetail,jpDetail,attacks,null,'');
    assert.deepEqual(card.dataVerificationConflicts,[],print.id+' Japanese/English gameplay semantics agree');
    assert.deepEqual(card.dataVerificationMissingFields,[],print.id+' required gameplay fields are complete');
    assert.equal(card.dataVerificationStatus,'verified',print.id+' passes exact-print data verification');

    const playable=canUnlock(card,'Pokemon',enDetail,attacks,null,'',null);
    const gameNumber=String(sourceCard.deckBuilderNr);
    const playablePeer=registered.find(peer=>
      !peer.collectionOnly&&peer.category==='Pokemon'&&String(peer.deckBuilderNr)===gameNumber
    );
    if(playablePeer){
      card.attacks=playablePeer.attacks.map(attack=>({...attack,cost:[...attack.cost]}));
      card.collectionOnly=false;
    }else if(playable&&!unlockedDeckNumbers.has(gameNumber)){
      card.collectionOnly=false;
      unlockedDeckNumbers.add(gameNumber);
    }
    card.deckBuilderNr=sourceCard.deckBuilderNr;
    registered.push(card);

    assert.equal(card.collectionOnly,false,print.id+' is available to the Deck Builder');
    assert.equal(card.attacks[0].unsupportedEffect,false,print.id+' has a supported attack in the simulator');
    assert.deepEqual(card.attacks[0].cost,[],print.id+' retains the zero-Energy attack cost');
  }

  // A card that explicitly says the opponent's Bench is a different target.
  // The implicit-own-Bench allowance must not erase a real side mismatch.
  const wrongTarget={...details['A4a-023'],attacks:details['A4a-023'].attacks.map(attack=>({
    ...attack,effect:attack.effect.replace('ベンチのたねポケモン','相手のベンチのたねポケモン')
  }))};
  const mismatchCard={category:'Pokemon',collectionOnly:true};
  applySupplementalCardData.call(parserContext,mismatchCard,enDetail,wrongTarget,attacks,null,'');
  assert.ok(mismatchCard.dataVerificationConflicts.some(value=>value.includes('対象プレイヤー')),
    'an explicit opponent-Bench target must still be rejected as a mismatch');
  assert.equal(canUnlock(mismatchCard,'Pokemon',enDetail,attacks,null,'',null),false,
    'a genuine target-side mismatch must remain collection-only');

  // Exercise the actual production Deck Builder Add action, not just the
  // playability predicate. Each print is tested in its own deck with ownership.
  const deckBuilderHtml=patchCardVerificationPlayability(source);
  const addStart=deckBuilderHtml.indexOf('      async addCard(id) {');
  const addEnd=deckBuilderHtml.indexOf('\\n      removeCard(id)',addStart);
  assert.ok(addStart>=0&&addEnd>addStart,'production deckBuilder.addCard method exists');
  const addCard=new Function(
    'CARD_MAP','CARD_DATA_SUPPLEMENT','ui','countDeckCardIdentity','accountMgr','sound',
    'return ({'+deckBuilderHtml.slice(addStart,addEnd)+'\\n}).addCard;'
  )(
    Object.fromEntries(registered.map(card=>[card.id,card])),
    {gameplayLoaded:new Set(['a4a','b2'])},
    {toast:message=>notices.push(String(message))},
    (deck,card)=>deck.filter(id=>registered.find(item=>item.id===id)?.deckBuilderNr===card.deckBuilderNr).length,
    {data:{collection:Object.fromEntries(registered.map(card=>[card.id,1]))}},
    {draw(){draws++;}}
  );
  let draws=0;
  const notices=[];
  for(const print of registered){
    const deck={tempDeck:[],render(){this.renderCount=(this.renderCount||0)+1;}};
    await addCard.call(deck,print.id);
    assert.deepEqual(deck.tempDeck,[print.id],print.catalogKey+' actual Add action inserts the card');
    assert.ok(!notices.some(message=>message.includes('対戦用データ未登録')),
      print.catalogKey+' must not show the unsupported-card warning');
  }
  assert.equal(draws,3,'the real Add action confirms all three supported prints');

  console.log('Mantyke A4A-023, A4A-105 and B2-210 now pass production verification and deck-registration gates.');
})().catch(error=>{console.error(error);process.exitCode=1;});
