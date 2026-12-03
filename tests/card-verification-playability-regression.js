'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCardVerificationPlayability(source);
  assert.notEqual(html,source,'the runtime verification patch must apply');
  assert.equal(patchCardVerificationPlayability(html),html,'the runtime verification patch must be idempotent');
  assert.match(html,/dataVerificationMissingFields/);
  assert.match(html,/dataVerificationConflicts/);
  assert.match(html,/dataVerificationStatus/);
  assert.match(html,/costComplete/);
  assert.doesNotMatch(html,/card\?\.dataVerified!==true/);
  assert.doesNotMatch(html,/playablePeer\.dataVerificationIssues/);

  const start=html.indexOf('function applySupplementalCardData(');
  const end=html.indexOf('\n    // Only unlock supplemental Pokémon',start);
  assert.ok(start>=0&&end>start,'patched verification helper must exist');
  const hasJapaneseText=value=>/[\u3040-\u30ff\u3400-\u9fff]/.test(String(value||''));
  const applyMethod=new Function('hasJapaneseText',html.slice(start,end)+';return applySupplementalCardData;')(hasJapaneseText);
  const unlockStart=html.indexOf('function canUnlockSupplementalPokemon(');
  const unlockEnd=html.indexOf('\n    // Reuse an already-implemented Trainer effect',unlockStart);
  assert.ok(unlockStart>=0&&unlockEnd>unlockStart,'patched playability gate must exist');
  const canUnlock=new Function(html.slice(unlockStart,unlockEnd)+';return canUnlockSupplementalPokemon;')();

  const baseEn={
    name:'Test Pokémon',category:'Pokemon',type:'Fire',stage:'Basic',evolvesFrom:'',
    hp:70,weakness:'Fire',retreat:1,gameplayFieldsComplete:true
  };
  const baseJp={
    nameJa:'テストポケモン',hp:70,typeJa:'炎',stageJa:'たね',retreatCost:1,weaknessText:'炎',
    abilities:[],attacks:[{name:'たいあたり',damage:'30',effect:'',cost:{無:1}}],cardEffectAvailable:true
  };
  const makeAttack=(overrides={})=>({
    name:'Tackle',cost:['Colorless'],costComplete:true,damage:30,damageLabel:'30',
    text:'',genericEffect:null,unsupportedEffect:false,...overrides
  });
  const apply=(card,en=baseEn,jp=baseJp,attacks=[makeAttack()],ability=null,text='')=>
    applyMethod.apply({parseGenericAbility:()=>({supportedTestAbility:true})},[card,en,jp,attacks,ability,text]);

  // Complete print-level match is verified and playable.
  let card={};
  apply(card);
  assert.equal(card.dataVerificationStatus,'verified');
  assert.equal(card.dataVerified,true);
  assert.deepEqual(card.dataVerificationConflicts,[]);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'',null),true);

  // Missing Japanese attack name/detail is not a gameplay contradiction.
  card={};
  apply(card,baseEn,{...baseJp,attacks:[{name:'',damage:'30',effect:'',cost:{無:1}}]});
  assert.equal(card.dataVerified,false);
  assert.equal(card.dataVerificationStatus,'incomplete');
  assert.ok(card.dataVerificationMissingFields.includes('ワザ名1'));
  assert.deepEqual(card.dataVerificationConflicts,[]);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'',null),true,
    'a supported attack remains playable when only its Japanese label is incomplete');

  // No Japanese detail reference means not verified, not automatically unplayable.
  card={};
  apply(card,baseEn,null);
  assert.equal(card.dataVerificationStatus,'not-verified');
  assert.equal(card.dataVerified,false);
  assert.deepEqual(card.dataVerificationConflicts,[]);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'',null),true,
    'complete source gameplay data can be playable without a Japanese verification record');

  // Explicit no-Weakness is accepted as a complete gameplay field.
  const noWeakness={...baseEn,weakness:'None'};
  card={};
  apply(card,noWeakness,{...baseJp,weaknessText:null});
  assert.equal(card.dataVerificationConflicts.length,0);
  assert.equal(canUnlock(card,'Pokemon',noWeakness,[makeAttack()],null,'',null),true);

  card={};
  apply(card,noWeakness,{...baseJp,weaknessText:'—'});
  assert.deepEqual(card.dataVerificationConflicts,[],
    'the Japanese no-Weakness dash must agree with the gameplay source None value');
  assert.equal(card.dataVerificationStatus,'verified');

  // A1 Dragonite's Japanese random-hit wording omits the singular target count
  // that the English source explicitly states. That "1" is a target count, not
  // an extra damage/coin count, and must not block an otherwise supported print.
  const dragoniteEn={
    name:'Dragonite',category:'Pokemon',type:'Dragon',stage:'Stage2',evolvesFrom:'Dragonair',
    hp:160,weakness:'None',retreat:3,gameplayFieldsComplete:true
  };
  const dragoniteEffect='相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。';
  const dragoniteEnglishEffect="1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.";
  const dragoniteJp={
    nameJa:'カイリュー',hp:160,typeJa:'竜',stageJa:'2進化',weaknessText:null,retreatCost:3,
    abilities:[],cardEffectAvailable:false,
    attacks:[{name:'りゅうせいぐん',damage:'50',effect:dragoniteEffect,cost:{水:1,無:2,雷:1}}]
  };
  const dragoniteAttack={
    name:'Draco Meteor',cost:['Water','Colorless','Colorless','Lightning'],costComplete:true,
    damage:50,damageLabel:'50',text:dragoniteEnglishEffect,
    genericEffect:{randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4},
    unsupportedEffect:false
  };
  for(const printId of ['A1-185','A1-244']){
    card={printId};
    apply(card,dragoniteEn,dragoniteJp,[dragoniteAttack]);
    assert.deepEqual(card.dataVerificationConflicts,[],
      printId+' must not treat the English singular target count as an extra Japanese effect number');
    assert.equal(canUnlock(card,'Pokemon',dragoniteEn,[dragoniteAttack],null,'',null),true,
      printId+' must remain playable when its four-hit random attack is fully supported');
  }

  // A real print-data conflict still prevents unlocking.
  card={};
  apply(card,baseEn,{...baseJp,hp:80});
  assert.equal(card.dataVerificationStatus,'mismatch');
  assert.ok(card.dataVerificationConflicts.includes('HP'));
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'',null),false);

  // The Japanese flag alone must not turn a missing attack list into an attack-count contradiction.
  card={};
  apply(card,baseEn,{...baseJp,attacks:[],cardEffectAvailable:true});
  assert.equal(card.dataVerificationConflicts.length,0);
  assert.equal(card.dataVerificationStatus,'incomplete');
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'',null),true);

  // Missing Japanese Ability text is incomplete localization, not a gameplay mismatch.
  const sourceAbility={name:'Test Ability',text:'Once during your turn, draw 1 card.',genericEffect:{drawCards:1}};
  card={};
  apply(card,baseEn,{...baseJp,cardEffectAvailable:true,abilities:[{name:'テスト特性',effect:''}]},
    [makeAttack()],sourceAbility);
  assert.ok(card.dataVerificationMissingFields.includes('特性効果文'));
  assert.deepEqual(card.dataVerificationConflicts,[]);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],sourceAbility,'',null),true);

  // Actual unsupported gameplay remains blocked.
  card={};
  apply(card);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack({unsupportedEffect:true})],null,'',null),false);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack({costComplete:false})],null,'',null),false);
  assert.equal(canUnlock(card,'Pokemon',{...baseEn,gameplayFieldsComplete:false},[makeAttack()],null,'',null),false);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],{name:'Unparsed',text:'Unknown ability',genericEffect:null},'',null),false);
  assert.equal(canUnlock(card,'Trainer',baseEn,[makeAttack()],null,'',null),false);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'unhandled card text',null),false);
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack()],null,'','special-subtype'),false);

  // Verification of another print must never be copied from a playable reprint peer.
  const loaderStart=html.indexOf('      async loadSet(setCode, wantCollection=false) {');
  const loaderEnd=html.indexOf('\n      async loadAllGameplay()',loaderStart);
  assert.ok(loaderStart>=0&&loaderEnd>loaderStart);
  const loader=html.slice(loaderStart,loaderEnd);
  assert.match(loader,/Verification belongs to this exact print/);
  assert.doesNotMatch(loader,/playablePeer\.dataVerificationIssues/);
  assert.doesNotMatch(loader,/!!playablePeer\.dataVerified/);

  // Modal status is three-state; untouched cards must not receive a false "unverified" warning.
  assert.match(html,/card\.dataVerificationStatus === 'not-verified'/);
  assert.doesNotMatch(html,/card\.dataVerified === true \?[\s\S]{0,120}カード情報は未照合です/);
  assert.match(html,/dataVerificationCoverage\?\.length \?/);

  // One failed set must not prevent later gameplay shards from loading.
  const gameplayLoaderStart=html.indexOf('async loadAllGameplay(){');
  const gameplayLoaderEnd=html.indexOf('\n      async loadAllCollection()',gameplayLoaderStart);
  assert.ok(gameplayLoaderStart>=0&&gameplayLoaderEnd>gameplayLoaderStart,
    'patched gameplay batch loader must exist');
  const gameplayLoaderSource=html.slice(gameplayLoaderStart,gameplayLoaderEnd);
  const loadAllGameplay=new Function('return ({'+gameplayLoaderSource+'}).loadAllGameplay;')();
  const attemptedSets=[];
  const mockSupplement={
    sourceCodes:['a1','a2','a3','a4','a5'],
    gameplayLoaded:new Set(),
    async loadSet(code){
      attemptedSets.push(code);
      if(code==='a2')throw new Error('temporary shard failure');
      this.gameplayLoaded.add(code);
    }
  };
  const loadResult=await loadAllGameplay.call(mockSupplement);
  assert.deepEqual(attemptedSets,['a1','a2','a3','a4','a5'],
    'all expansion sets must be attempted even after one fetch fails');
  assert.deepEqual(loadResult.failures.map(failure=>failure.code),['a2']);
  assert.ok(mockSupplement.gameplayLoaded.has('a5'),
    'sets after a failed shard must still be loaded');
  assert.equal(mockSupplement.gameplayLoaded.has('a2'),false,
    'failed shards remain eligible for retry on a later load');
  assert.match(html,/result\?\.failures\?\.length/,
    'partial gameplay loading must be reported instead of showing a full-success notice');

  console.log('All card verification/playability separation regression checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
