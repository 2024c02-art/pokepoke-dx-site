'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCardCatalogueSetKeyNormalization,PATCH_MARKER}=await import('../functions/card-catalogue-set-key-normalization.mjs');
  const {patchCardVerificationPlayability}=await import('../functions/card-verification-playability.mjs');
  const source=fs.readFileSync('index.html','utf8');

  const normalized=patchCardCatalogueSetKeyNormalization(source);
  assert.notEqual(normalized,source,'catalogue set-code normalization patch must apply');
  assert.ok(normalized.includes(PATCH_MARKER),'normalization marker must be present');
  assert.equal(patchCardCatalogueSetKeyNormalization(normalized),normalized,'normalization patch must be idempotent');

  const patched=patchCardVerificationPlayability(normalized);
  const canonicalStart=patched.indexOf('           const canonicalSet = raw => {');
  const canonicalEnd=patched.indexOf('\n           };',canonicalStart);
  assert.ok(canonicalStart>=0&&canonicalEnd>canonicalStart,'catalogue set-key helper must exist');
  const canonicalSource=patched.slice(canonicalStart,canonicalEnd+13);
  const canonicalFactory=new Function('code',canonicalSource+'; return canonicalSet;');
  const canonicalSet=canonicalFactory('a3b');
  assert.equal(canonicalSet('a3b'),'A3B');
  assert.equal(canonicalSet('A1a'),'A1A');
  assert.equal(canonicalSet('a4b'),'A4B');
  assert.equal(canonicalSet('b4b'),'B4B');
  assert.equal(canonicalSet('pa'),'PA');
  assert.match(patched,/"A3B-051": \{/,'the normalized key must resolve to the registered Dratini print');
  assert.match(patched,/"A3B-052": \{/,'the normalized key must resolve to the registered Dragonair print');
  assert.doesNotMatch(patched,/"A3b-051": \{/,'mixed-case set keys must not create a second Dratini catalogue record');
  assert.doesNotMatch(patched,/"A3b-052": \{/,'mixed-case set keys must not create a second Dragonair catalogue record');

  // A blank source Weakness is valid only when this exact Japanese print is verified
  // and explicitly records no Weakness; an unverified blank must remain incomplete.
  assert.match(patched,/\(\!\!rawWeakness\|\|verifiedNoWeakness\)/,
    'verified no-Weakness prints must satisfy the gameplay completeness gate');
  const weaknessGate=patched.match(/const verifiedNoWeakness=!!\(([^;]+)\); const normalizedWeakness=/);
  assert.ok(weaknessGate,'exact-print no-Weakness verification expression must be installed');
  const isVerifiedNoWeakness=new Function('japanesePrintDetail','return !!('+weaknessGate[1]+');');
  const extractRecord=(source,id)=>{
    const marker='"'+id+'": {';
    const start=source.indexOf(marker);
    assert.ok(start>=0,id+' Japanese detail must be embedded');
    const objectStart=start+marker.indexOf('{');
    let depth=0,inString=false,escaped=false;
    for(let i=objectStart;i<source.length;i++){
      const ch=source[i];
      if(inString){
        if(escaped) escaped=false;
        else if(ch==='\\') escaped=true;
        else if(ch==='"') inString=false;
        continue;
      }
      if(ch==='"'){inString=true;continue;}
      if(ch==='{') depth++;
      else if(ch==='}'&&--depth===0) return JSON.parse(source.slice(objectStart,i+1));
    }
    throw new Error('Unclosed Japanese detail record '+id);
  };
  for(const id of ['A1-185','A1-244']){
    const detail=extractRecord(patched,id);
    assert.equal(detail.nameJa,'カイリュー',id+' must identify the exact Dragonite print');
    assert.equal(detail.identityVerified,true,id+' must be verified against the exact Japanese print');
    assert.equal(detail.weaknessText,null,id+' must explicitly have no printed Weakness');
    assert.equal(isVerifiedNoWeakness(detail),true,id+' must accept its verified no-Weakness field');
  }
  assert.equal(isVerifiedNoWeakness({identityVerified:false,weaknessText:null}),false,
    'an unverified blank Weakness must not be treated as confirmed no-Weakness');
  assert.equal(isVerifiedNoWeakness({identityVerified:true}),false,
    'a missing Weakness field must not be treated as explicit no-Weakness');

  const hasJapaneseText=value=>/[\u3040-\u30ff\u3400-\u9fff]/.test(String(value||''));
  const applyStart=patched.indexOf('function applySupplementalCardData(');
  const applyEnd=patched.indexOf('\n    // Only unlock supplemental Pokémon',applyStart);
  assert.ok(applyStart>=0&&applyEnd>applyStart,'patched Japanese verification helper must exist');
  const applySupplementalCardData=new Function('hasJapaneseText',patched.slice(applyStart,applyEnd)+'; return applySupplementalCardData;')(hasJapaneseText);

  const gateStart=patched.indexOf('function canUnlockSupplementalPokemon(');
  const gateEnd=patched.indexOf('\n    // Reuse an already-implemented Trainer effect',gateStart);
  assert.ok(gateStart>=0&&gateEnd>gateStart,'patched Pokémon playability gate must exist');
  const canUnlockSupplementalPokemon=new Function(patched.slice(gateStart,gateEnd)+'; return canUnlockSupplementalPokemon;')();

  const parserStart=patched.indexOf('      parseGenericEffect(text) {');
  const parserEnd=patched.indexOf('\n      parseGenericAbility(',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic attack effect parser must exist');
  const parseGenericEffect=new Function('return ({'+patched.slice(parserStart,parserEnd).trim()+'}).parseGenericEffect;')();

  const typeMap={Grass:'Grass',Fire:'Fire',Water:'Water',Lightning:'Lightning',Psychic:'Psychic',Fighting:'Fighting',Darkness:'Darkness',Metal:'Metal',Colorless:'Colorless',Dragon:'Dragon'};
  const stageMap={Basic:'Basic','Stage 1':'Stage1','Stage 2':'Stage2'};
  const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
  const parserContext={
    energyMap,
    energyEffectType:value=>energyMap[String(value||'').trim().toUpperCase()]||null,
    parseGenericEffect,
    parseCost(code){return String(code||'').split('').map(symbol=>this.energyMap[symbol]).filter(Boolean);}
  };
  const attacksStart=patched.indexOf('      attacksFrom(game) {');
  const attacksEnd=patched.indexOf('\n      async fetchShard(',attacksStart);
  assert.ok(attacksStart>=0&&attacksEnd>attacksStart,'patched supplemental attack parser must exist');
  const attacksFrom=new Function('return ({'+patched.slice(attacksStart,attacksEnd).trim()+'}).attacksFrom;')();

  const cases=[
    {
      id:'A1-185',name:'Dragonite',nameJa:'カイリュー',stage:'Stage 2',stageJa:'2進化',hp:160,retreat:3,
      attackName:'Draco Meteor',attackNameJa:'りゅうせいぐん',cost:'WLCC',
      japaneseCost:{'水':1,'雷':1,'無':2},damage:null,
      effect:"1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.",
      japaneseEffect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。'
    },
    {
      id:'A1-244',name:'Dragonite',nameJa:'カイリュー',stage:'Stage 2',stageJa:'2進化',hp:160,retreat:3,
      attackName:'Draco Meteor',attackNameJa:'りゅうせいぐん',cost:'WLCC',
      japaneseCost:{'水':1,'雷':1,'無':2},damage:null,
      effect:"1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it.",
      japaneseEffect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。'
    },
    {
      id:'A3B-051',name:'Dratini',nameJa:'ミニリュウ',stage:'Basic',stageJa:'たね',hp:60,retreat:1,
      attackName:'Beat',attackNameJa:'たたく',cost:'C',japaneseCost:{'無':1},damage:20,effect:null,japaneseEffect:''
    },
    {
      id:'A3B-052',name:'Dragonair',nameJa:'ハクリュー',stage:'Stage 1',stageJa:'1進化',hp:90,retreat:1,evolvesFrom:'Dratini',
      attackName:'Waterfall',attackNameJa:'たきのぼり',cost:'WL',japaneseCost:{'水':1,'雷':1},damage:60,effect:null,japaneseEffect:''
    },
    {
      id:'A3B-053',name:'Dragonite ex',nameJa:'カイリューex',stage:'Stage 2',stageJa:'2進化',hp:180,retreat:2,evolvesFrom:'Dragonair',ex:true,
      attackName:'Giga Impact',attackNameJa:'ギガインパクト',cost:'WLC',japaneseCost:{'水':1,'雷':1,'無':1},damage:180,
      effect:"During your next turn, this Pokémon can't attack.",japaneseEffect:'次の自分の番、このポケモンはワザが使えない。'
    }
  ];

  for(const item of cases){
    const game={
      id:item.id.toLowerCase(),name:item.name,type:'Pokémon',subtype:'Dragon',stage:item.stage,
      evolves_from:item.evolvesFrom||'',health:item.hp,retreat:item.retreat,weakness:'none',
      ability:{exists:false,name:null,effect:null},
      attacks:{1:{name:item.attackName,cost:item.cost,damage:item.damage,effect:item.effect||null}},
      points:item.ex?2:1,ex:!!item.ex,mega:false,deckBuilderNr:1
    };
    const attacks=attacksFrom.call(parserContext,game);
    assert.equal(attacks.length,1,item.id+' must expose exactly one attack');
    assert.equal(attacks[0].costComplete,true,item.id+' must parse its complete Energy cost');
    assert.equal(attacks[0].unsupportedEffect,false,item.id+' must not be blocked as an unsupported attack effect');

    const stage=stageMap[game.stage]||null;
    const rawWeakness=String(game.weakness||'').trim();
    const gameplayFieldsComplete=!!typeMap[game.subtype]&&!!stage&&Number(game.health)>0&&!!rawWeakness&&game.retreat!=null&&game.retreat!=='';
    const enDetail={
      name:item.name,category:'Pokemon',type:typeMap[game.subtype],stage,
      evolvesFrom:item.evolvesFrom||'',hp:item.hp,weakness:'None',retreat:item.retreat,
      attacks,ability:null,text:'',points:item.ex?2:1,ex:!!item.ex,mega:false,gameplayFieldsComplete
    };
    const japaneseDetail={
      nameJa:item.nameJa,hp:item.hp,typeJa:'ドラゴン',stageJa:item.stageJa,weaknessText:null,
      retreatCost:item.retreat,cardEffectAvailable:false,cardEffectText:'',abilities:[],
      attacks:[{name:item.attackNameJa,damage:String(item.damage),effect:item.japaneseEffect,cost:item.japaneseCost}]
    };
    const card={printId:item.id};
    applySupplementalCardData.call({parseGenericAbility:()=>null},card,enDetail,japaneseDetail,attacks,null,'');
    assert.deepEqual(card.dataVerificationConflicts,[],item.id+' Japanese print fields and gameplay data must agree');
    assert.equal(canUnlockSupplementalPokemon(card,'Pokemon',enDetail,attacks,null,'',''),true,
      item.id+' must be deck-playable once its sourced attack data is loaded');
  }

  assert.deepEqual(parserContext.parseGenericEffect.call(parserContext,
    "1 of your opponent's Pokémon is chosen at random 4 times. For each time a Pokémon was chosen, do 50 damage to it."),
    {randomOpponentPokemonDamage:50,randomOpponentPokemonDamageCount:4,randomOpponentPokemonDamageBenchOnly:false},
    'normal Dragonite Draco Meteor must parse as four random 50-damage hits');
  assert.deepEqual(parserContext.parseGenericEffect.call(parserContext,"During your next turn, this Pokémon can't attack."),
    {selfCannotAttackNextTurn:true},
    'Dragonite ex Giga Impact must use the implemented next-turn attack lock');

  console.log('A3B Dratini / Dragonair / Dragonite ex catalogue keys, Japanese data matching, parsed Energy costs, and deck-playability regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
