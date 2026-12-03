'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCardVerificationPlayability(source);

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

  const extractRecord=id=>{
    const marker='"'+id+'": {';
    const start=html.indexOf(marker);
    assert.ok(start>=0,id+' Japanese detail must be embedded');
    const objectStart=start+marker.indexOf('{');
    let depth=0,inString=false,escaped=false;
    for(let i=objectStart;i<html.length;i++){
      const ch=html[i];
      if(inString){
        if(escaped)escaped=false;
        else if(ch===String.fromCharCode(92))escaped=true;
        else if(ch==='"')inString=false;
        continue;
      }
      if(ch==='"'){inString=true;continue;}
      if(ch==='{')depth++;
      else if(ch==='}'&&--depth===0)return JSON.parse(html.slice(objectStart,i+1));
    }
    throw new Error('Unclosed Japanese detail record '+id);
  };

  const first=extractRecord('A1-185');
  const alternate=extractRecord('A1-244');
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
  assert.equal(fingerprint({...alternate,weaknessText:undefined}),'',
    'an absent Weakness field must never establish a reprint match');

  const peer={
    id:'catalog_A1_185',catalogKey:'A1-185',category:'Pokemon',collectionOnly:false,
    deckBuilderNr:185,stage:'Stage2',evolvesFrom:'Dragonair',type:'Dragon',hp:160,
    weakness:'None',retreat:3,isEx:false,pointValue:1,mega:false,
    dataVerificationStatus:'incomplete',dataVerified:false,japaneseEffectDataVerified:false,
    dataSourceLabel:'community gameplay data',
    dataVerificationMissingFields:[],dataVerificationConflicts:[],dataVerificationIssues:[],
    dataVerificationCoverage:['Japanese effect text incomplete'],
    attacks:[{
      name:'Draco Meteor',jpName:'りゅうせいぐん',
      cost:['Water','Lightning','Colorless','Colorless'],costComplete:true,
      damage:0,damageLabel:'',
      text:"1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.",
      genericEffect:{randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4,randomOpponentPokemonDamageBenchOnly:false},
      unsupportedEffect:false
    }],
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
