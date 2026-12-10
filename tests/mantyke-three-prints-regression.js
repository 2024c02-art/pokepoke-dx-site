'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const {applyJapaneseCardDetailFieldPatches,japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {audit}=require('../scripts/audit-japanese-card-detail-coverage.js');
  const {HTML_RUNTIME_PATCHES}=await import('../scripts/pages-runtime-patches.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const start=source.indexOf('const JAPANESE_CARD_DETAILS = ');
  const end=source.indexOf(';\n    const japaneseCardDetail',start);
  assert.ok(start>=0&&end>start,'embedded Japanese card detail JSON exists');
  const raw=JSON.parse(source.slice(source.indexOf('{',start),end));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);
  const ids=['A4A-023','A4A-105','B2-210'];
  const keys=['A4a-023','A4a-105','B2-210'];
  const effect='自分のエネルギーゾーンから水エネルギーを1個出し、ベンチのたねポケモンにつける。';
  for(let i=0;i<ids.length;i++){
    const id=ids[i],key=keys[i],card=details[key];
    assert.ok(raw[key]?.identityVerified,id+' exact print identity');
    assert.equal(card.nameJa,'タマンタ',id+' Japanese name');
    assert.equal(card.nationalDexNumber,458,id+' Pokédex number');
    assert.equal(card.hp,30,id+' HP');
    assert.equal(card.typeJa,'水',id+' type');
    assert.equal(card.stageJa,'たね',id+' stage');
    assert.equal(card.weaknessText,'—',id+' Weakness');
    assert.equal(card.retreatCost,0,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,[],id+' Retreat icons');
    assert.deepEqual(card.abilities,[],id+' Ability list');
    assert.deepEqual(card.attacks,[{name:'ざぶざぶトス',damage:'',effect,cost:{}}],id+' attack');
  }
  const report=audit(source,japaneseCardDetailFieldPatches);
  const incomplete=new Set(report.incompletePokemonDetails.map(x=>x.id));
  for(const id of ids)assert.equal(incomplete.has(id),false,id+' Japanese fields complete');
  let html=source;
  for(const [name,apply] of HTML_RUNTIME_PATCHES){
    const next=apply(html);
    assert.equal(typeof next,'string',name+' returns HTML');
    assert.notEqual(next,html,name+' applies');
    html=next;
  }
  const fStart=html.indexOf('function getJapanesePrintGameplayFingerprint(');
  const fEnd=html.indexOf('\nfunction inheritPlayablePokemonReprint',fStart);
  assert.ok(fStart>=0&&fEnd>fStart,'production fingerprint helper installed');
  const fingerprint=new Function(html.slice(fStart,fEnd)+';return getJapanesePrintGameplayFingerprint;')();
  const iStart=fEnd+1;
  const iEnd=html.indexOf('\nfunction canUnlockSupplementalPokemon',iStart);
  assert.ok(iEnd>iStart,'production inheritance helper installed');
  const inherit=new Function('getJapanesePrintGameplayFingerprint',html.slice(iStart,iEnd)+';return inheritPlayablePokemonReprint;')(fingerprint);
  const base=details['A4a-023'];
  const baseFingerprint=fingerprint(base);
  assert.ok(baseFingerprint,'A4A-023 complete fingerprint');
  assert.match(baseFingerprint,/"cost":\[\]/,'explicit empty cost is a zero-Energy cost');
  const missing=JSON.parse(JSON.stringify(base));delete missing.attacks[0].cost;
  assert.equal(fingerprint(missing),'','missing cost is not zero cost');
  const modified=JSON.parse(JSON.stringify(details['A4a-105']));
  modified.attacks[0].effect='別の効果';
  assert.notEqual(fingerprint(modified),baseFingerprint,'effect mismatch blocks inheritance');
  const peer={
    id:'catalog_A4A_023',catalogKey:'A4A-023',category:'Pokemon',collectionOnly:false,
    deckBuilderNr:1042,stage:'Basic',evolvesFrom:'',type:'Water',hp:30,weakness:'None',
    retreat:0,isEx:false,pointValue:1,mega:false,
    dataVerificationStatus:'verified',dataVerified:true,japaneseEffectDataVerified:true,
    dataSourceLabel:'Mantyke A4A-023 gameplay',
    dataVerificationMissingFields:[],dataVerificationConflicts:[],dataVerificationIssues:[],dataVerificationCoverage:[],
    attacks:[{name:'Splashy Toss',cost:[],costComplete:true,damage:0,damageLabel:'',
      text:'Take a [W] Energy from your Energy Zone and attach it to 1 of your Benched Basic Pokémon.',
      genericEffect:{attachEnergyFromZone:1,attachEnergyType:'Water',attachEnergyTarget:'bench',
        attachEnergyPokemonStage:'Basic',attachEnergyPokemonType:null},unsupportedEffect:false}],
    ability:null,text:'',jpDetail:base,detailStatus:'available'
  };
  for(const [id,key] of [['A4A-105','A4a-105'],['B2-210','B2-210']]){
    const child={id:'catalog_'+id.replace(/-/g,'_'),catalogKey:id,category:'Pokemon',
      collectionOnly:true,rarity:'alternate',jpDetail:details[key]};
    const oldId=child.id,oldKey=child.catalogKey;
    assert.equal(fingerprint(child.jpDetail),baseFingerprint,id+' exact fingerprint matches');
    assert.equal(inherit(child,peer),true,id+' inherits after fingerprint match');
    assert.equal(child.id,oldId,id+' internal ID is retained');
    assert.equal(child.catalogKey,oldKey,id+' print ID is retained');
    assert.equal(child.collectionOnly,false,id+' is playable');
    assert.equal(child.gameplayReusedFromPrint,'A4A-023',id+' reuses only the base print');
    assert.deepEqual(child.attacks[0].cost,[],id+' keeps zero Energy cost');
  }
  console.log('Mantyke Japanese detail and alternate-print fingerprint regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
