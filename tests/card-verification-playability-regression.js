'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const {japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {japaneseAbilityPatches}=await import('../functions/japanese-ability-patches.mjs');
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

  // Exact Japanese print registration must cover both the regular and two-star prints.
  const trainerPrintAliases={
    'A2b-069':'t_iono','A2b-088':'t_iono',
    'B2a-089':'t_iono','B2a-106':'t_iono',
    'A4b-340':'t_iono','A4b-341':'t_iono',
    'A2a-072':'t_kai','A2a-087':'t_kai',
    'A3-149':'t_ilima','A3-191':'t_ilima'
  };
  for(const [printId,effectId] of Object.entries(trainerPrintAliases)){
    assert.match(html,new RegExp("['\\\"]"+printId+"['\\\"]\\s*:\\s*['\\\"]"+effectId+"['\\\"]"),
      printId+' must resolve to the exact implemented Trainer effect');
  }

  // Inflected English shuffle wording (Iono) must compare to the exact Japanese effect.
  const verifiedTrainerEffects=[
    {prints:['A2b-069','A2b-088'],name:'ナンジャモ',jp:'おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれ戻した枚数ぶん、山札を引く。',en:'Each player shuffles the cards in their hand into their deck, then draws that many cards.'},
    {prints:['B2a-089','B2a-106','A4b-340','A4b-341'],name:'ナンジャモ',jp:'おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。',en:'Each player shuffles the cards in their hand into their deck, then draws that many cards.'},
    {prints:['A2a-072','A2a-087'],name:'カイ',jp:'水エネルギーがついている自分のポケモン全員のHPを40回復する。',en:'Heal 40 damage from each of your Pokémon that has any Water Energy attached.'},
    {prints:['A3-149','A3-191'],name:'イリマ',jp:'ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。',en:'Put 1 of your Colorless Pokémon that has damage on it into your hand.'}
  ];
  for(const entry of verifiedTrainerEffects){
    for(const printId of entry.prints){
      const trainerCard={printId};
      const trainerEn={...baseEn,name:entry.name,category:'Trainer',type:'Trainer',gameplayFieldsComplete:false};
      const trainerJp={...baseJp,nameJa:entry.name,typeJa:null,stageJa:null,trainerTypeJa:'サポート',cardEffectAvailable:true,
        cardEffectText:entry.jp,attacks:[],abilities:[]};
      apply(trainerCard,trainerEn,trainerJp,[],null,entry.en);
      assert.equal(trainerCard.dataVerificationStatus,'verified',
        printId+' exact Japanese Trainer effect must match its source text: '+trainerCard.dataVerificationIssues.join('、'));
      assert.deepEqual(trainerCard.dataVerificationConflicts,[],printId+' must have no Trainer effect conflicts');
      assert.equal(trainerCard.japaneseEffectDataVerified,true,printId+' Japanese Trainer effect must be verified');
    }
  }

  // A4-031 Magcargo: exact Japanese print fields, effect semantics, and gameplay data must agree.
  const detailStart=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd=html.indexOf(';\n    const japaneseCardDetail',detailStart);
  assert.ok(detailStart>=0&&detailEnd>detailStart,'Japanese print detail cache must exist');
  const japaneseDetails=JSON.parse(html.slice(html.indexOf('{',detailStart),detailEnd));
  const magcargoDetail={...japaneseDetails['A4-031']};
  const magcargoPatch=japaneseCardDetailFieldPatches['A4-031'];
  assert.ok(magcargoDetail.identityVerified,'A4-031 identity must be verified against its exact print');
  assert.equal(magcargoDetail.nameJa,'マグカルゴ');
  assert.equal(magcargoDetail.hp,120);
  assert.equal(magcargoDetail.typeJa,'炎');
  assert.equal(magcargoDetail.stageJa,'1進化');
  assert.equal(magcargoPatch.nationalDexNumber,219);
  assert.equal(magcargoPatch.weaknessText,'水');
  assert.equal(magcargoPatch.weaknessValue,'+20');
  assert.equal(magcargoPatch.retreatCost,3);
  assert.deepEqual(magcargoPatch.attackList,[{
    name:'ぶちまけファイヤー',cost:{'炎':1,'無':1},damage:'',
    effect:'このポケモン以外の、おたがいのポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。'
  }]);
  Object.assign(magcargoDetail,{
    weaknessText:magcargoPatch.weaknessText,
    weaknessValue:magcargoPatch.weaknessValue,
    retreatCost:magcargoPatch.retreatCost,
    attacks:magcargoPatch.attackList.map(attack=>({...attack,cost:{...attack.cost}}))
  });
  const magcargoEn={...baseEn,name:'Magcargo',type:'Fire',stage:'Stage1',evolvesFrom:'Slugma',
    hp:120,weakness:'Water',retreat:3,gameplayFieldsComplete:true};
  const magcargoAttack=makeAttack({
    name:'Spurt Fire',cost:['Fire','Colorless'],costComplete:true,damage:0,damageLabel:'',
    text:"1 other Pokémon (either yours or your opponent's) is chosen at random 3 times. For each time a Pokémon was chosen, do 50 damage to it.",
    genericEffect:{randomBothPokemonDamage:50,randomBothPokemonDamageCount:3},unsupportedEffect:false
  });
  const magcargoCard={printId:'A4-031'};
  apply(magcargoCard,magcargoEn,magcargoDetail,[magcargoAttack],null,'');
  assert.equal(magcargoCard.dataVerificationStatus,'verified',
    'A4-031 must match its Japanese print without treating the English target article as an effect amount: '+magcargoCard.dataVerificationIssues.join('、'));
  assert.deepEqual(magcargoCard.dataVerificationConflicts,[]);
  assert.deepEqual(magcargoCard.dataVerificationMissingFields,[]);
  assert.deepEqual(magcargoCard.dataVerificationCoverage,[]);
  assert.equal(canUnlock(magcargoCard,'Pokemon',magcargoEn,[magcargoAttack],null,'',null),true,
    'A4-031 must remain playable when its three-hit random damage effect is supported');

  // C1-088 Zoroark: the exact Japanese print and opponent-attack-copy gameplay text must agree.
  const zoroarkDetail={...japaneseDetails['C1-088']};
  assert.ok(zoroarkDetail.identityVerified,'C1-088 identity must be verified against its exact print');
  assert.equal(zoroarkDetail.nameJa,'ゾロアーク');
  assert.equal(zoroarkDetail.hp,100);
  assert.equal(zoroarkDetail.typeJa,'悪');
  assert.equal(zoroarkDetail.stageJa,'1進化');
  assert.equal(zoroarkDetail.weaknessText,'草');
  assert.equal(zoroarkDetail.retreatCost,1);
  assert.deepEqual(zoroarkDetail.attacks,[{
    name:'イカサマ',damage:null,
    effect:'相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',
    cost:{'無':2}
  }]);
  const zoroarkEn={...baseEn,name:'Zoroark',type:'Darkness',stage:'Stage1',evolvesFrom:'Zorua',
    hp:100,weakness:'Grass',retreat:1,gameplayFieldsComplete:true};
  const zoroarkAttack=makeAttack({
    name:'Foul Play',cost:['Colorless','Colorless'],costComplete:true,damage:0,damageLabel:'',
    text:"Choose 1 of your opponent's Active Pokémon's attacks and use it as this attack.",
    genericEffect:{copyOpponentActiveAttack:true},unsupportedEffect:false
  });
  const zoroarkCard={printId:'C1-088'};
  apply(zoroarkCard,zoroarkEn,zoroarkDetail,[zoroarkAttack],null,'');
  assert.equal(zoroarkCard.dataVerificationStatus,'verified',
    'C1-088 must match the Japanese print exactly: '+zoroarkCard.dataVerificationIssues.join('、'));
  assert.deepEqual(zoroarkCard.dataVerificationConflicts,[]);
  assert.deepEqual(zoroarkCard.dataVerificationMissingFields,[]);
  assert.deepEqual(zoroarkCard.dataVerificationCoverage,[]);
  assert.equal(canUnlock(zoroarkCard,'Pokemon',zoroarkEn,[zoroarkAttack],null,'',null),true,
    'C1-088 must remain playable when Foul Play uses the supported opponent-attack-copy resolver');

  // A4-050 Azumarill: exact Japanese Ability detail and English runtime effect must agree.
  const azumarillDetail={
    ...japaneseDetails['A4-050'],
    ...japaneseCardDetailFieldPatches['A4-050'],
    abilities:japaneseAbilityPatches['A4-050'].map(ability=>({...ability}))
  };
  assert.ok(azumarillDetail.identityVerified,'A4-050 identity must be verified against its exact print');
  assert.equal(azumarillDetail.nameJa,'マリルリ');
  assert.equal(azumarillDetail.hp,110);
  assert.equal(azumarillDetail.typeJa,'水');
  assert.equal(azumarillDetail.stageJa,'1進化');
  assert.equal(azumarillDetail.nationalDexNumber,184);
  assert.equal(azumarillDetail.weaknessText,'雷');
  assert.equal(azumarillDetail.weaknessValue,'+20');
  assert.equal(azumarillDetail.retreatCost,2);
  assert.deepEqual(azumarillDetail.attacks,[{
    name:'しっぽでたたく',cost:{'水':1,'無':2},damage:'60',effect:''
  }]);
  assert.deepEqual(azumarillDetail.abilities,[{
    name:'あついしぼう',
    effect:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-30する。'
  }]);

  const abilityParserStart=html.indexOf('      parseGenericAbility(text) {');
  const abilityParserEnd=html.indexOf('\n      },',abilityParserStart);
  assert.ok(abilityParserStart>=0&&abilityParserEnd>abilityParserStart,'production generic Ability parser must exist');
  const abilityParserSource=html.slice(abilityParserStart+6,abilityParserEnd+8);
  const azumarillEnergyMap={R:'Fire',W:'Water',C:'Colorless'};
  const parseGenericAbility=new Function('energyMap','return ({'+abilityParserSource+'}).parseGenericAbility;')(azumarillEnergyMap);
  const azumarillAbilityText='This Pokémon takes −30 damage from attacks from [R] or [W] Pokémon.';
  const azumarillGenericEffect=parseGenericAbility.call({energyMap:azumarillEnergyMap},azumarillAbilityText);
  assert.deepEqual(azumarillGenericEffect,{
    passive:true,passiveDamageReduction:30,passiveDamageReductionTypes:['Fire','Water']
  },'A4-050 Ability must parse its exact damage amount and both source Pokémon types');

  const azumarillEn={
    ...baseEn,name:'Azumarill',type:'Water',stage:'Stage1',evolvesFrom:'Marill',
    hp:110,weakness:'Lightning',retreat:2,gameplayFieldsComplete:true
  };
  const azumarillAttack=makeAttack({
    name:'Tail Smack',cost:['Water','Colorless','Colorless'],costComplete:true,
    damage:60,damageLabel:'60',text:'',genericEffect:null,unsupportedEffect:false
  });
  const azumarillAbility={
    name:'Thick Fat',text:azumarillAbilityText,genericEffect:azumarillGenericEffect
  };
  const azumarillCard={printId:'A4-050'};
  apply(azumarillCard,azumarillEn,azumarillDetail,[azumarillAttack],azumarillAbility,'');
  assert.equal(azumarillCard.dataVerificationStatus,'verified',
    'A4-050 must verify fully when its Japanese Ability text has been patched: '+azumarillCard.dataVerificationIssues.join('、'));
  assert.deepEqual(azumarillCard.dataVerificationMissingFields,[]);
  assert.deepEqual(azumarillCard.dataVerificationConflicts,[]);
  assert.deepEqual(azumarillCard.dataVerificationCoverage,[]);
  assert.equal(canUnlock(azumarillCard,'Pokemon',azumarillEn,[azumarillAttack],azumarillAbility,'',null),true,
    'A4-050 must be eligible for the battle deck when its Thick Fat Ability is supported');

  // A2-032 Piloswine and A2-033 Mamoswine use the same typed reduction with different printed values.
  const thickFatPrints=[
    {
      id:'A2-032',nameJa:'イノムー',englishName:'Piloswine',dex:221,hp:110,stage:'1進化',
      stageEnglish:'Stage1',evolvesFrom:'Swinub',weaknessJa:'鋼',weaknessEnglish:'Metal',retreat:3,
      attackJa:'ぶちかます',attackEn:'Hammer In',attackCost:['Water','Water','Colorless'],damage:60,reduction:20
    },
    {
      id:'A2-033',nameJa:'マンムー',englishName:'Mamoswine',dex:473,hp:160,stage:'2進化',
      stageEnglish:'Stage2',evolvesFrom:'Piloswine',weaknessJa:'鋼',weaknessEnglish:'Metal',retreat:4,
      attackJa:'フロストダンプ',attackEn:'Frosty Flattening',attackCost:['Water','Water','Colorless','Colorless'],damage:120,reduction:30
    }
  ];
  for(const entry of thickFatPrints){
    const detail={...japaneseDetails[entry.id]};
    const exactPrintFieldPatch=japaneseCardDetailFieldPatches[entry.id];
    if(Array.isArray(exactPrintFieldPatch?.attackList)){
      detail.attacks=exactPrintFieldPatch.attackList.map(attack=>({
        ...attack,cost:attack.cost?{...attack.cost}:attack.cost
      }));
    }
    assert.ok(detail.identityVerified,entry.id+' exact print identity must be verified');
    assert.equal(detail.nameJa,entry.nameJa,entry.id+' Japanese card name');
    assert.equal(detail.nationalDexNumber,entry.dex,entry.id+' National Pokédex number');
    assert.equal(detail.hp,entry.hp,entry.id+' HP');
    assert.equal(detail.typeJa,'水',entry.id+' Water type');
    assert.equal(detail.stageJa,entry.stage,entry.id+' evolution stage');
    assert.equal(detail.weaknessText,entry.weaknessJa,entry.id+' Steel Weakness');
    assert.equal(detail.weaknessValue,'+20',entry.id+' Weakness value');
    assert.equal(detail.retreatCost,entry.retreat,entry.id+' Retreat Cost');
    assert.deepEqual(detail.abilities,[{
      name:'あついしぼう',
      effect:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-'+entry.reduction+'する。'
    }],entry.id+' exact Japanese Thick Fat text');
    assert.deepEqual(detail.attacks,[{
      name:entry.attackJa,
      damage:entry.damage,
      effect:'',
      cost:entry.attackCost.reduce((cost,type)=>{const symbol=type==='Water'?'水':'無';cost[symbol]=(cost[symbol]||0)+1;return cost;},{})
    }],entry.id+' exact Japanese attack name, cost, and damage');

    const sourceText='This Pokémon takes −'+entry.reduction+' damage from attacks from [R] or [W] Pokémon.';
    const genericEffect=parseGenericAbility.call({energyMap:azumarillEnergyMap},sourceText);
    assert.deepEqual(genericEffect,{
      passive:true,passiveDamageReduction:entry.reduction,passiveDamageReductionTypes:['Fire','Water']
    },entry.id+' Ability amount and both source types must parse');
    const sourceAbility={name:'Thick Fat',text:sourceText,genericEffect};
    const sourceCard={
      name:entry.englishName,category:'Pokemon',type:'Water',stage:entry.stageEnglish,
      evolvesFrom:entry.evolvesFrom,hp:entry.hp,weakness:entry.weaknessEnglish,retreat:entry.retreat,
      ex:false,points:1,gameplayFieldsComplete:true
    };
    const sourceAttack=makeAttack({
      name:entry.attackEn,cost:[...entry.attackCost],costComplete:true,
      damage:entry.damage,damageLabel:String(entry.damage),text:'',genericEffect:null,unsupportedEffect:false
    });
    const card={printId:entry.id};
    apply(card,sourceCard,detail,[sourceAttack],sourceAbility,'');
    assert.equal(card.dataVerificationStatus,'verified',
      entry.id+' must match the complete Japanese printed Ability and attack: '+card.dataVerificationIssues.join('、'));
    assert.deepEqual(card.dataVerificationMissingFields,[],entry.id+' required fields');
    assert.deepEqual(card.dataVerificationConflicts,[],entry.id+' must have no exact-print conflicts');
    assert.deepEqual(card.dataVerificationCoverage,[],entry.id+' must not show an effect-not-stored warning');
    assert.equal(canUnlock(card,'Pokemon',sourceCard,[sourceAttack],sourceAbility,'',null),true,
      entry.id+' must be eligible for the battle deck with the supported Thick Fat effect');
  }

  // Verify all source-backed Dragonite attack texts against the actual parser.
  const parserStart=html.indexOf('      parseGenericEffect(text) {');
  const parserEnd=html.indexOf('\n      parseGenericAbility(',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic attack effect parser must exist');
  const parserMethodSource=html.slice(parserStart,parserEnd).trim();
  const parseGenericEffect=new Function('return ({'+parserMethodSource+'}).parseGenericEffect;')();
  const energyTypeMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parseDragoniteEffect=effect=>parseGenericEffect.call({
    energyEffectType:code=>energyTypeMap[String(code||'').trim().toUpperCase()]||null
  },effect);
  // Rampardos (A2-089): the Japanese "きぜつしたなら" condition must agree
  // with the supported English KO-by-this-attack recoil effect.
  const rampardosEffectEn="If your opponent's Pokémon is Knocked Out by damage from this attack, this Pokémon also does 50 damage to itself.";
  const rampardosGenericEffect=parseDragoniteEffect(rampardosEffectEn);
  assert.deepEqual(rampardosGenericEffect,{selfDamageIfOpponentActiveKnockedOutByDamage:50},
    'Rampardos Head Smash must parse its 50 damage recoil only when this attack KOs');
  const rampardosDetail={...japaneseDetails['A2-089']};
  assert.equal(rampardosDetail.nameJa,'ラムパルド');
  assert.equal(rampardosDetail.hp,150);
  assert.equal(rampardosDetail.typeJa,'闘');
  assert.equal(rampardosDetail.stageJa,'2進化');
  assert.deepEqual(rampardosDetail.attacks,[{
    name:'もろはのずつき',damage:130,effect:'このワザのダメージで、相手のポケモンがきぜつしたなら、このポケモンにも50ダメージ。',cost:{闘:1}
  }]);
  const rampardosEn={
    name:'Rampardos',category:'Pokemon',type:'Fighting',stage:'Stage2',evolvesFrom:'Cranidos',
    hp:150,weakness:'Grass',retreat:2,gameplayFieldsComplete:true
  };
  const rampardosAttack=makeAttack({
    name:'Head Smash',cost:['Fighting'],costComplete:true,damage:130,damageLabel:'130',
    text:rampardosEffectEn,genericEffect:rampardosGenericEffect,unsupportedEffect:false
  });
  const rampardosCard={printId:'A2-089'};
  apply(rampardosCard,rampardosEn,rampardosDetail,[rampardosAttack],null,'');
  assert.deepEqual(rampardosCard.dataVerificationConflicts,[],
    'Rampardos Japanese conditional KO text must not be reported as a gameplay conflict: '+rampardosCard.dataVerificationIssues.join('、'));
  assert.equal(canUnlock(rampardosCard,'Pokemon',rampardosEn,[rampardosAttack],null,'',null),true,
    'Rampardos must become playable after the A2 gameplay shard is loaded because its attack effect is supported');
  const dragoniteEffectCases=[
    {prints:['A1-185','A1-244'],name:'Draco Meteor',effect:"1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.",expected:{randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4,randomOpponentPokemonDamageBenchOnly:false},cost:['Water','Lightning','Colorless','Colorless'],damageLabel:'50'},
    {prints:['A3b-053','A4b-271'],name:'Giga Impact',effect:"During your next turn, this Pokémon can't attack.",expected:{selfCannotAttackNextTurn:true},cost:['Water','Lightning','Colorless'],damageLabel:'180'},
    {prints:['B2b-053'],name:'Dragon Wave',effect:'Discard a [W] and a [L] Energy from this Pokémon.',expected:{discardEnergyTypes:['Water','Lightning']},cost:['Water','Lightning','Colorless'],damageLabel:'150'},
    {prints:['B4-118'],name:'Hyper Beam',effect:"Discard a random Energy from your opponent's Active Pokémon.",expected:{discardOpponentRandomEnergy:1},cost:['Water','Lightning','Colorless'],damageLabel:'110'},
    {prints:['C1-100','C1-162','C1-180','C1-211','P-C-013'],name:'Draconic Meteor',effect:"1 of your opponent's Pokémon is chosen at random. Do 250 damage to it.",expected:{randomOpponentPokemonDamage:250,randomOpponentPokemonDamageCount:1},cost:['Water','Lightning','Colorless','Colorless','Colorless'],damageLabel:''}
  ];
  for(const entry of dragoniteEffectCases){
    const genericEffect=parseDragoniteEffect(entry.effect);
    assert.deepEqual(genericEffect,entry.expected,entry.prints.join('/')+' must parse its sourced Dragonite effect');
    for(const printId of entry.prints){
      const attack=makeAttack({name:entry.name,cost:entry.cost,costComplete:true,damageLabel:entry.damageLabel,genericEffect,unsupportedEffect:false});
      assert.equal(canUnlock({dataVerificationConflicts:[]},'Pokemon',baseEn,[attack],null,'',null),true,
        printId+' must be deck-eligible when its sourced effect is implemented');
    }
  }

  // Confirm the existing runtime handler removes both specified Energy types.
  const discardStart=html.indexOf('      discardSpecificEnergyTypes(inst, energyTypes, sourceName) {');
  const discardEnd=html.indexOf('\n      attack(side',discardStart);
  assert.ok(discardStart>=0&&discardEnd>discardStart,'typed Energy discard runtime handler must exist');
  const discardMethodSource=html.slice(discardStart,discardEnd).trim();
  const discardSpecificEnergyTypes=new Function('TYPE_META','return ({'+discardMethodSource+'}).discardSpecificEnergyTypes;')({
    Water:{code:'水'},Lightning:{code:'雷'},Fire:{code:'炎'}
  });
  const mockEnergyBearer={energies:['Water','Lightning','Fire']};
  const discardLog=[];
  assert.deepEqual(discardSpecificEnergyTypes.call({log:message=>discardLog.push(message)},
    mockEnergyBearer,parseDragoniteEffect('Discard a [W] and a [L] Energy from this Pokémon.').discardEnergyTypes,'カイリュー'),
    ['Water','Lightning']);
  assert.deepEqual(mockEnergyBearer.energies,['Fire']);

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
    // The source dataset encodes this attack's damage in its effect text, leaving the fixed-damage field empty.
    damage:0,damageLabel:'',text:dragoniteEnglishEffect,
    genericEffect:{randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4},
    unsupportedEffect:false
  };
  for(const printId of ['A1-185','A1-244']){
    card={printId};
    apply(card,dragoniteEn,dragoniteJp,[dragoniteAttack]);
    assert.deepEqual(card.dataVerificationConflicts,[],
      printId+' must not treat the English singular target count as an extra Japanese effect number');
    assert.equal(card.dataVerificationStatus,'verified',
      printId+' must not be marked incomplete because it has no separate Ability or card-level effect text');
    assert.ok(!card.dataVerificationCoverage.some(item=>item.includes('日本語効果文は参照データに未登録')),
      printId+' must not show a missing-effect warning when its Japanese attack effect is fully recorded and it has no Ability');
    assert.equal(canUnlock(card,'Pokemon',dragoniteEn,[dragoniteAttack],null,'',null),true,
      printId+' must remain playable when its four-hit random attack is fully supported');
  }

  // A populated fixed-damage field must still be checked against the Japanese print.
  card={};
  apply(card,baseEn,baseJp,[makeAttack({damage:20,damageLabel:'20'})]);
  assert.ok(card.dataVerificationConflicts.includes('ワザダメージ1'));
  assert.equal(canUnlock(card,'Pokemon',baseEn,[makeAttack({damage:20,damageLabel:'20'})],null,'',null),false);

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

  // Opening a collection-only Pokémon first loads its gameplay shard instead of
  // immediately presenting the collection-only state as a permanent unsupported effect.
  const modalStart=html.indexOf("      openCardModal(card, actionsHtml = '', dmgPreviewList = null, fieldStatusHtml = '') {");
  const modalEnd=html.indexOf("\n      closeCardModal()",modalStart);
  assert.ok(modalStart>=0&&modalEnd>modalStart,'patched card detail modal must exist');
  const modalMethod=html.slice(modalStart,modalEnd);
  assert.match(modalMethod,/CARD_DATA_SUPPLEMENT\.loadSet\(setCode,false,true\)/,
    'card detail must load the selected print gameplay data before showing an unsupported status');
  assert.match(modalMethod,/card\._gameplayLookupPending/,
    'repeated card clicks must not start duplicate gameplay loads for one print');
  assert.match(modalMethod,/ui\.openCardModal\(refreshedCard,actionsHtml,dmgPreviewList,fieldStatusHtml\)/,
    'the selected card detail must reopen with the refreshed gameplay data');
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
