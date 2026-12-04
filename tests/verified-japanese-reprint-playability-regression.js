'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const {
    applyJapaneseCardDetailFieldPatches,
    patchJapaneseCardDetailFields
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCardVerificationPlayability(patchJapaneseCardDetailFields(source));
  const detailStart=source.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailObjectStart=source.indexOf('{',detailStart);
  let detailDepth=0,detailQuote='',detailEscaped=false,detailObjectEnd=-1;
  for(let i=detailObjectStart;i<source.length;i++){
    const ch=source[i];
    if(detailQuote){
      if(detailEscaped)detailEscaped=false;
      else if(ch==='\\')detailEscaped=true;
      else if(ch===detailQuote)detailQuote='';
      continue;
    }
    if(ch==='"'||ch==="'"){detailQuote=ch;continue;}
    if(ch==='{')detailDepth++;
    else if(ch==='}'&&--detailDepth===0){detailObjectEnd=i;break;}
  }
  assert.ok(detailStart>=0&&detailObjectEnd>detailObjectStart,'raw Japanese card detail JSON exists');
  const verifiedJapaneseDetails=JSON.parse(source.slice(detailObjectStart,detailObjectEnd+1));
  applyJapaneseCardDetailFieldPatches(verifiedJapaneseDetails);

  const fingerprintStart=html.indexOf('function getJapanesePrintGameplayFingerprint(');
  const newline=String.fromCharCode(10);
  const fingerprintEnd=html.indexOf(newline+'function inheritPlayablePokemonReprint',fingerprintStart);
  assert.ok(fingerprintStart>=0&&fingerprintEnd>fingerprintStart,
    'verified Japanese print fingerprint helper must be installed');
  const fingerprint=new Function(html.slice(fingerprintStart,fingerprintEnd)+';return getJapanesePrintGameplayFingerprint;')();

  const inheritStart=fingerprintEnd+1;
  const inheritEnd=html.indexOf(newline+'function canUnlockSupplementalPokemon',inheritStart);
  assert.ok(inheritEnd>inheritStart,'playable reprint inheritance helper must be installed');
  const inherit=new Function('getJapanesePrintGameplayFingerprint',html.slice(inheritStart,inheritEnd)+';return inheritPlayablePokemonReprint;')(fingerprint);

  const gateStart=html.indexOf('function canUnlockSupplementalPokemon(');
  const gateEnd=html.indexOf(newline+'    // Reuse an already-implemented Trainer effect',gateStart);
  assert.ok(gateStart>=0&&gateEnd>gateStart,'patched battle-playability gate must be installed');
  const canUnlock=new Function(html.slice(gateStart,gateEnd)+';return canUnlockSupplementalPokemon;')();

  const extractRecord=id=>{
    const record=verifiedJapaneseDetails[id];
    assert.ok(record,id+' Japanese detail must be embedded and independently patched');
    return record;
  };

  const first=extractRecord('A1-185');
  const alternate=extractRecord('A1-244');
  assert.equal(first.attacks[0].damage,'','A1-185 is effect-only after its exact-print correction');
  assert.equal(alternate.attacks[0].damage,'','A1-244 is effect-only after its exact-print correction');
  assert.deepEqual(first.retreatEnergyIcons,['無','無','無']);
  assert.deepEqual(alternate.retreatEnergyIcons,['無','無','無']);
  assert.equal(first.nationalDexNumber,149);
  assert.equal(alternate.nationalDexNumber,149);
  assert.equal(first.nameJa,'カイリュー');
  assert.equal(alternate.nameJa,'カイリュー');
  assert.equal(first.identityVerified,true);
  assert.equal(alternate.identityVerified,true);
  assert.ok(fingerprint(first),'A1-185 has complete identity-verified gameplay details');
  assert.equal(fingerprint(first),fingerprint(alternate),
    'A1-185 and A1-244 must match on every gameplay field, attack, Ability, cost, and effect');

  const different=JSON.parse(JSON.stringify(alternate));
  different.attacks[0].effect='別の効果';
  assert.notEqual(fingerprint(first),fingerprint(different),
    'a different Japanese attack effect must prevent reprint inheritance');
  assert.equal(fingerprint({...alternate,identityVerified:false}),'',
    'unverified Japanese identity must never establish a reprint match');
  const missingWeakness = JSON.parse(JSON.stringify(alternate));
  delete missingWeakness.weaknessText;
  assert.equal(fingerprint(missingWeakness),'',
    'an absent Weakness field must never establish a reprint match');

  // Exercise the actual patched parser and playability gate with the upstream
  // Genetic Apex A1-185 gameplay record, rather than a hand-built parsed attack.
  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const supplementEnd=html.indexOf('\n    };',supplementStart);
  assert.ok(supplementStart>=0&&supplementEnd>supplementStart,
    'supplemental gameplay object must exist');
  const supplementSource=html.slice(supplementStart,supplementEnd);
  const extractMethod=name=>{
    const start=supplementSource.indexOf('\n      '+name+'(');
    const end=supplementSource.indexOf('\n      },',start);
    assert.ok(start>=0&&end>start,'supplemental '+name+' method exists');
    return supplementSource.slice(start+7,end+8);
  };
  const parserMethods=new Function('return ({'+[
    extractMethod('parseCost'),
    extractMethod('parseGenericEffect'),
    extractMethod('attacksFrom')
  ].join(',\n')+'});')();
  const parserContext={
    energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
    energyEffectType(code){const key=String(code||'').trim().toUpperCase();return this.energyMap[key]||({GRASS:'Grass',FIRE:'Fire',WATER:'Water',LIGHTNING:'Lightning',PSYCHIC:'Psychic',FIGHTING:'Fighting',DARKNESS:'Darkness',METAL:'Metal',COLORLESS:'Colorless',DRAGON:'Dragon'})[key]||null;}
  };
  parserContext.parseCost=parserMethods.parseCost;
  parserContext.parseGenericEffect=parserMethods.parseGenericEffect;
  const sourceDragonite={
    id:'a1-185',name:'Dragonite',type:'Pokémon',subtype:'Dragon',stage:'Stage 2',
    evolves_from:'Dragonair',health:160,retreat:3,weakness:'none',
    ability:{exists:false,name:null,effect:null},
    attacks:{1:{cost:'WLCC',name:'Draco Meteor',damage:null,
      effect:"1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it."}},
    points:1,ex:false,mega:false,deckBuilderNr:185
  };
  const parsedDragoniteAttacks=parserMethods.attacksFrom.call(parserContext,sourceDragonite);
  assert.equal(parsedDragoniteAttacks.length,1);
  assert.deepEqual(parsedDragoniteAttacks[0].cost,['Water','Lightning','Colorless','Colorless']);
  assert.equal(parsedDragoniteAttacks[0].costComplete,true,
    'A1-185 Water/Lightning/Colorless/Colorless cost must be fully parsed');
  assert.deepEqual(parsedDragoniteAttacks[0].genericEffect,{
    randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4,
    randomOpponentPokemonDamageBenchOnly:false
  });
  assert.equal(parsedDragoniteAttacks[0].unsupportedEffect,false,
    'A1-185 Draco Meteor random-hit effect must be supported');
  const dragoniteGameplay={
    name:'Dragonite',type:'Pokemon',category:'Pokemon',stage:'Stage2',
    evolvesFrom:'Dragonair',hp:160,weakness:'None',retreat:3,
    attacks:parsedDragoniteAttacks,ability:null,text:'',deckBuilderNr:185,
    points:1,ex:false,mega:false,gameplayFieldsComplete:true,
    source:'PocketDecks Pokémon TCG Pocket Cards v5'
  };
  const primaryCard={dataVerificationConflicts:[]};
  assert.equal(canUnlock(primaryCard,'Pokemon',dragoniteGameplay,
    parsedDragoniteAttacks,null,'',null),true,
    'verified A1-185 Japanese print must pass the actual patched battle-playability gate');

  const peer={
    id:'catalog_A1_185',catalogKey:'A1-185',category:'Pokemon',collectionOnly:false,
    deckBuilderNr:185,stage:'Stage2',evolvesFrom:'Dragonair',type:'Dragon',hp:160,
    weakness:'None',retreat:3,isEx:false,pointValue:1,mega:false,
    dataVerificationStatus:'incomplete',dataVerified:false,japaneseEffectDataVerified:false,
    dataSourceLabel:'community gameplay data',
    dataVerificationMissingFields:[],dataVerificationConflicts:[],dataVerificationIssues:[],
    dataVerificationCoverage:['Japanese effect text incomplete'],
    attacks:parsedDragoniteAttacks.map(attack=>({...attack,jpName:'りゅうせいぐん'})),
    ability:null,text:'',jpDetail:first,detailStatus:'available'
  };
  const card={
    id:'catalog_A1_244',catalogKey:'A1-244',category:'Pokemon',collectionOnly:true,
    rarity:'AR',jpDetail:alternate
  };
  assert.equal(inherit(card,peer),true,
    'an exact verified alternate print must inherit the known playable gameplay record');
  assert.equal(card.collectionOnly,false,'the alternate print must be released for deck registration');
  assert.equal(card.deckBuilderNr,185,'the official gameplay identity must be retained');
  assert.equal(card.id,'catalog_A1_244','the alternate print ID must remain distinct');
  assert.equal(card.catalogKey,'A1-244','the alternate catalogue key must remain distinct');
  assert.equal(card.rarity,'AR','the alternate print rarity must be preserved');
  assert.deepEqual(card.attacks[0].cost,peer.attacks[0].cost);
  assert.notEqual(card.attacks,peer.attacks,'gameplay attacks must be copied, not aliased');
  assert.equal(card.gameplayReusedFromPrint,'A1-185');
  assert.deepEqual(card.dataVerificationCoverage,peer.dataVerificationCoverage,
    'incomplete verification must remain separate from battle playability');
  assert.equal(canUnlock(card,'Pokemon',dragoniteGameplay,card.attacks,null,'',null),true,
    'A1-244 must pass the same production playability gate after exact Japanese reprint verification');
  assert.equal(card.attacks[0].damageLabel,'',
    'A1-244 reused Draco Meteor must not restore the incorrect base 50 damage');

  const mismatchedCard={id:'catalog_A1_244',catalogKey:'A1-244',category:'Pokemon',
    collectionOnly:true,rarity:'AR',jpDetail:different};
  assert.equal(inherit(mismatchedCard,peer),false,
    'different card text must never inherit another card gameplay');
  assert.equal(mismatchedCard.collectionOnly,true);
  assert.ok(html.includes('const printFingerprint=getJapanesePrintGameplayFingerprint(printDetail);'),
    'the lazy gameplay loader must fingerprint exact Japanese print data');
  assert.ok(html.includes('if(playablePeer&&card) inheritPlayablePokemonReprint(card,playablePeer);'),
    'the lazy gameplay loader must reuse a confirmed playable peer when no direct gameplay record exists');

  console.log('Verified A1 Dragonite alternate print gameplay reuse and mismatch-safety regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
