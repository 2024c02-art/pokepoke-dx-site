'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    patchJapaneseCardDetailFields,
    japaneseCardDetailFieldPatches,
    PATCH_MARKER
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {patchJapaneseAbilityDetails}=await import('../functions/japanese-ability-details.mjs');
  const japaneseAbilityPatches=require('../functions/japanese-ability-patches.json');
  const html=fs.readFileSync('index.html','utf8');
  const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const end=html.indexOf(';\n    const japaneseCardDetail',start);
  assert.ok(start>=0&&end>start,'embedded Japanese card detail JSON must exist');
  const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);

  // A1-091 Bruxish: the verified Japanese print is HP90; only its known
  // embedded legacy HP70 may be replaced. A different prior value stays blocked.
  assert.equal(raw['A1-091'].hp,70,'A1-091 legacy source value is the documented 70 HP');
  assert.equal(japaneseCardDetailFieldPatches['A1-091'].hp,90,'A1-091 verified Japanese print HP');
  assert.deepEqual(japaneseCardDetailFieldPatches['A1-091'].replaceHpFrom,[70],
    'A1-091 may replace only the specifically reviewed legacy HP70');
  assert.equal(details['A1-091'].hp,90,'A1-091 effective Japanese detail must be HP90');
  const unexpectedBruxish=JSON.parse(JSON.stringify(raw));
  unexpectedBruxish['A1-091'].hp=80;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedBruxish),
    /conflicting HP value for A1-091/,
    'A1-091 must reject an unknown prior HP rather than overwrite it');
  const patchedRuntimeHtml=patchJapaneseCardDetailFields(html);
  assert.ok(patchedRuntimeHtml.includes(
    "const canReplace = Array.isArray(patch.replaceHpFrom) &&"
  ),'the generated Pages runtime must honor the same guarded HP replacement allowlist');

  // A1-001 Bulbasaur: the Japanese print visibly carries National Pokédex No. 0001.
  assert.ok(raw['A1-001']&&raw['A1-001'].identityVerified,'A1-001 exact print identity');
  assert.equal(raw['A1-001'].nameJa,'フシギダネ');
  assert.equal(japaneseCardDetailFieldPatches['A1-001'].nationalDexNumber,1);
  assert.equal(details['A1-001'].nationalDexNumber,1,
    'A1-001 must retain the printed National Pokédex number 0001');

  // A1-185 Dragonite: the printed attack is effect-only, not 50 base damage
  // plus four random 50-damage hits. Correct only the known bad embedded record.
  const dragonitePrint=raw['A1-185'];
  const dragonitePatch=japaneseCardDetailFieldPatches['A1-185'];
  assert.ok(dragonitePrint&&dragonitePrint.identityVerified,'A1-185 exact print identity');
  assert.deepEqual(dragonitePrint.attacks,[{
    name:'りゅうせいぐん',
    damage:'50',
    effect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',
    cost:{'水':1,'無':2,'雷':1}
  }],'A1-185 is guarded against its specific incorrect embedded attack record');
  assert.deepEqual(dragonitePatch.replaceAttackListFrom,dragonitePrint.attacks,
    'A1-185 attack correction must match only the known incorrect prior record');
  assert.deepEqual(details['A1-185'].attacks,[{
    name:'りゅうせいぐん',
    damage:'',
    effect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',
    cost:{'水':1,'無':2,'雷':1}
  }],'A1-185 must be represented as an effect-only attack with no base damage');
  assert.equal(details['A1-185'].nationalDexNumber,149,'A1-185 National Pokédex number');
  assert.equal(details['A1-185'].hp,160,'A1-185 HP');
  assert.equal(details['A1-185'].typeJa,'竜','A1-185 Dragon type');
  assert.equal(details['A1-185'].stageJa,'2進化','A1-185 Stage 2');
  assert.equal(details['A1-185'].weaknessText,'—','A1-185 has no Weakness');
  assert.equal(details['A1-185'].retreatCost,3,'A1-185 Retreat Cost');
  assert.deepEqual(details['A1-185'].retreatEnergyIcons,['無','無','無'],
    'A1-185 must show three Colorless Retreat icons');
  assert.deepEqual(dragonitePatch.replaceRetreatEnergyIconsFrom,[['無']],
    'A1-185 Retreat icon correction must be guarded against the exact old one-icon record');
  const unexpectedDragonite=JSON.parse(JSON.stringify(raw));
  unexpectedDragonite['A1-185'].retreatEnergyIcons=['無','無'];
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedDragonite),/conflicting Retreat Energy icons/,
    'A1-185 must reject an unknown prior Retreat icon record');
  const unexpectedDragoniteAttack=JSON.parse(JSON.stringify(raw));
  unexpectedDragoniteAttack['A1-185'].attacks[0].damage='40';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedDragoniteAttack),/conflicting attack list/,
    'A1-185 must reject an unknown prior attack record');

  // A1-244 Dragonite alternate art is a separate print ID with the same verified
  // effect-only attack data. Correct only that print's known legacy record.
  const dragoniteAlternatePrint=raw['A1-244'];
  const dragoniteAlternatePatch=japaneseCardDetailFieldPatches['A1-244'];
  assert.ok(dragoniteAlternatePrint&&dragoniteAlternatePrint.identityVerified,'A1-244 exact print identity');
  assert.deepEqual(dragoniteAlternatePrint.attacks,[{
    name:'りゅうせいぐん',
    damage:'50',
    effect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',
    cost:{'水':1,'無':2,'雷':1}
  }],'A1-244 must guard its own incorrect legacy attack data independently of A1-185');
  assert.deepEqual(dragoniteAlternatePatch.replaceAttackListFrom,dragoniteAlternatePrint.attacks,
    'A1-244 attack correction must match only its exact prior print record');
  assert.deepEqual(details['A1-244'].attacks,[{
    name:'りゅうせいぐん',
    damage:'',
    effect:'相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',
    cost:{'水':1,'無':2,'雷':1}
  }],'A1-244 must have no printed numeric base damage');
  assert.equal(details['A1-244'].nameJa,'カイリュー');
  assert.equal(details['A1-244'].nationalDexNumber,149);
  assert.equal(details['A1-244'].hp,160);
  assert.equal(details['A1-244'].typeJa,'竜');
  assert.equal(details['A1-244'].stageJa,'2進化');
  assert.equal(details['A1-244'].weaknessText,'—');
  assert.equal(details['A1-244'].retreatCost,3);
  assert.deepEqual(details['A1-244'].retreatEnergyIcons,['無','無','無']);
  assert.deepEqual(dragoniteAlternatePatch.replaceRetreatEnergyIconsFrom,[['無']],
    'A1-244 Retreat icon correction must be guarded against its known one-icon source record');
  const unexpectedDragoniteAlternate=JSON.parse(JSON.stringify(raw));
  unexpectedDragoniteAlternate['A1-244'].retreatEnergyIcons=['無','無'];
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedDragoniteAlternate),/conflicting Retreat Energy icons/,
    'A1-244 must reject an unreviewed previous Retreat icon definition');
  const unexpectedDragoniteAlternateAttack=JSON.parse(JSON.stringify(raw));
  unexpectedDragoniteAlternateAttack['A1-244'].attacks[0].damage='40';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedDragoniteAlternateAttack),/conflicting attack list/,
    'A1-244 must reject an unreviewed previous attack definition');

  // A2-033's printed Frosty Flattening cost is Water x2 + Colorless x2.
  // The embedded Japanese record had Water x3 + Colorless x1; replace only that
  // exact known legacy value, and reject any unrelated/unknown prior definition.
  assert.deepEqual(raw['A2-033'].attacks,[{
    name:'フロストダンプ',damage:120,effect:'',cost:{'水':3,'無':1}
  }],'A2-033 legacy cost is the specific audited value being corrected');
  assert.deepEqual(japaneseCardDetailFieldPatches['A2-033'].replaceAttackListFrom,raw['A2-033'].attacks,
    'A2-033 replacement must be guarded by the exact prior Japanese attack record');
  assert.deepEqual(details['A2-033'].attacks,[{
    name:'フロストダンプ',damage:120,effect:'',cost:{'水':2,'無':2}
  }],'A2-033 must use the printed Water x2 + Colorless x2 attack cost');
  const unexpectedA2Details=JSON.parse(JSON.stringify(raw));
  unexpectedA2Details['A2-033'].attacks[0].cost={'水':2,'無':1};
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(unexpectedA2Details),/conflicting attack list/,
    'A2-033 patch must refuse any unreviewed prior attack-cost mismatch');

  const verifiedTrainerTools={
    'A3-146':['どくバリ','ポケモンのどうぐ','このカードをつけているポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンをどくにする。'],
    'A3-147':['リーフマント','ポケモンのどうぐ','このカードをつけている草ポケモンの最大HPを+30する。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedTrainerTools)){
    const card=details[id];
    assert.ok(card,id+' Trainer Tool record');
    assert.equal(card.nameJa,name,id+' Trainer Tool name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Trainer Tool effect');
  }

  const verifiedTrainerSupporters={
    'A3-148':['アセロラ','サポート','ダメージを受けている自分の「シロデスナ」または「ミミッキュ」を1匹選び、選んだポケモンが受けているダメージを40、相手のバトルポケモンに移し替える。'],
    'A3-149':['イリマ','サポート','ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。'],
    'A3-150':['カキ','サポート','このカードを使ったら、自分の番は終わる。自分の「アローラガラガラ」または「バクガメス」を1匹選ぶ。自分のエネルギーゾーンから炎エネルギーを2個出し、そのポケモンにつける。'],
    'A3-151':['グズマ','サポート','相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedTrainerSupporters)){
    const card=details[id];
    assert.ok(card,id+' Trainer Supporter record');
    assert.equal(card.nameJa,name,id+' Trainer Supporter name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }

  const verifiedTrainerSupportersB={
    'A3-152':['スイレン','サポート','このカードは、自分の場に「オニシズクモ」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。'],
    'A3-153':['マーマネ','サポート','この番、自分の「アローラゴローニャ」「クワガノン」「トゲデマル」が使うワザの、相手のバトルポケモンへのダメージを+30する。'],
    'A3-154':['マオ','サポート','自分の「マシェード」または「アマージョ」1匹のHPをすべて回復。その後、そのポケモンからエネルギーをすべてトラッシュ。'],
    'A3-155':['リーリエ','サポート','自分の2進化ポケモン1匹のHPを60回復。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedTrainerSupportersB)){
    const card=details[id];
    assert.ok(card,id+' Trainer Supporter record');
    assert.equal(card.nameJa,name,id+' Trainer Supporter name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }

  const trainerExpected={
    'A3-142':['おおきいマラサダ','グッズ','自分のバトルポケモンのHPを10回復し、特殊状態もランダムに1つ回復。'],
    'A3-143':['おさかなネット','グッズ','自分のトラッシュから水タイプのたねポケモンをランダムに1枚、手札に加える。'],
    'A3-144':['ふしぎなアメ','グッズ','自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)'],
    'A3-145':['ロトム図鑑','グッズ','自分の山札を上から1枚見て、もとにもどす。のぞむなら、自分の山札を切る。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(trainerExpected)){
    const card=details[id];
    assert.ok(card,id+' Trainer print exists');
    assert.equal(card.nameJa,name,id+' Trainer name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' effect availability flag');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese card effect');
  }

  const expected={
    'A3-017':{name:'マシェード',hp:100,retreat:2,attack:['またたくひかり','50',{'草':1,'無':1},'コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。']},
    'A3-018':{name:'アマカジ',hp:50,retreat:1,attack:['ふむ','20',{'草':1},'']},
    'A3-019':{name:'アママイコ',hp:80,retreat:1,attack:['ダブルスピン','30x',{'草':1},'コインを2回投げ、オモテの数×30ダメージ。']},
    'A3-020':{name:'アマージョ',hp:130,retreat:2,attack:['さんれんきゃく','50x',{'草':1},'コインを3回投げ、オモテの数×50ダメージ。']},
    'A3-021':{name:'コソクムシ',hp:70,retreat:3,attack:['かじる','30',{'草':1,'無':2},'']},
    'A3-022':{name:'グソクムシャ',hp:120,retreat:2,attack:['であいがしら','60+',{'草':3},'この番、このポケモンがベンチからバトル場に出ていたなら、60ダメージ追加。']},
    'A3-023':{name:'ダダリンex',hp:140,retreat:2,attack:['アンカーショット','80',{'草':2,'無':1},'次の相手の番、このワザを受けたポケモンはにげるができない。']},
    'A3-024':{name:'カプ・ブルル',hp:120,retreat:2,attack:['めりこみタックル','100',{'草':2,'無':1},'コインを1回投げウラなら、このポケモンにも20ダメージ。']}
  };
  for(const [id,record] of Object.entries(expected)){
    const card=details[id];
    assert.ok(card,id+' embedded record');
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP unchanged');
    assert.equal(card.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' one printed attack');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  const a3PsychicBatch = {
    'A3-081': {name:'スナバァ',hp:80,type:'超',stage:'たね',dex:769,weakness:'悪',retreat:2,attack:['しんどう','30',{'超':1,'無':1},'']},
    'A3-082': {name:'シロデスナ',hp:130,type:'超',stage:'1進化',dex:770,weakness:'悪',retreat:3,attack:['ホロウショット','70',{'超':1,'無':2},'']},
    'A3-083': {name:'ミミッキュ',hp:70,type:'超',stage:'たね',dex:778,weakness:'鋼',retreat:1,attack:['シャドーヒット','60',{'超':1,'無':1},'自分のポケモン1匹にも20ダメージ。']},
    'A3-084': {name:'カプ・テテフ',hp:90,type:'超',stage:'たね',dex:786,weakness:'鋼',retreat:1,attack:['エナジーアロー','',{'超':1},'相手のポケモン1匹に、そのポケモンのエネルギーの数×20ダメージ。']}
  };
  for (const [id,record] of Object.entries(a3PsychicBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.equal(details['A3-084'].attacks[0].damage,'',
    'Tapu Lele Energy Arrow is an effect-only attack with no printed numeric damage');
  const a3CosmogBatch = {
    'A3-085': {name:'コスモッグ',hp:60,type:'超',stage:'たね',dex:789,weakness:'悪',retreat:1,attack:['テレポート','',{'無':1},'このポケモンをベンチポケモンと入れ替える。']},
    'A3-086': {name:'コスモウム',hp:100,type:'超',stage:'1進化',dex:790,weakness:'悪',retreat:3,attack:['かたまる','',{'無':2},'次の相手の番、このポケモンが受けるワザのダメージを-50する。']},
    'A3-087': {name:'ルナアーラex',hp:180,type:'超',stage:'2進化',dex:792,weakness:'悪',retreat:1,attack:['ルナブラスト','100',{'超':1,'無':2},'']},
    'A3-088': {name:'ネクロズマ',hp:120,type:'超',stage:'たね',dex:800,weakness:'悪',retreat:2,attack:['プリズムレーザー','120',{'超':2,'無':2},'次の自分の番、このポケモンはワザが使えない。']}
  };
  for (const [id,record] of Object.entries(a3CosmogBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(details['A3-087'].abilities,[{
    name:'サイココネクト',
    effect:'自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'
  }],'A3-087 exact Japanese Ability data');
  assert.equal(details['A3-085'].attacks[0].damage,'','A3-085 Teleport is effect-only');
  assert.equal(details['A3-086'].attacks[0].damage,'','A3-086 Harden is effect-only');
  const a3FightingBatch = {
    'A3-089': {name:'カラカラ',hp:60,type:'闘',stage:'たね',dex:104,weakness:'草',retreat:1,attack:['たたく','30',{'無':2},'']},
    'A3-090': {name:'マクノシタ',hp:70,type:'闘',stage:'たね',dex:296,weakness:'超',retreat:2,attack:['はりて','20',{'闘':1},'']},
    'A3-091': {name:'ハリテヤマ',hp:120,type:'闘',stage:'1進化',dex:297,weakness:'超',retreat:3,attack:['おしだし','50',{'闘':1,'無':1},'相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]']},
    'A3-092': {name:'ソルロック',hp:90,type:'闘',stage:'たね',dex:338,weakness:'草',retreat:2,attack:['ソーラービーム','60',{'闘':2},'']}
  };
  for (const [id,record] of Object.entries(a3FightingBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  const a3ConkeldurrBatch = {
    'A3-093': {name:'モグリュー',hp:60,type:'闘',stage:'たね',dex:529,weakness:'草',retreat:1,attack:['ひっかく','10',{'無':1},'']},
    'A3-094': {name:'ドッコラー',hp:60,type:'闘',stage:'たね',dex:532,weakness:'超',retreat:1,attack:['どつく','20',{'闘':1},'']},
    'A3-095': {name:'ドテッコツ',hp:90,type:'闘',stage:'1進化',dex:533,weakness:'超',retreat:2,attack:['かいりき','40',{'闘':1,'無':1},'']},
    'A3-096': {name:'ローブシン',hp:150,type:'闘',stage:'2進化',dex:534,weakness:'超',retreat:3,attack:['メガトンパンチ','80',{'闘':1,'無':2},'']}
  };
  for (const [id,record] of Object.entries(a3ConkeldurrBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(details['A3-096'].abilities,[{
    name:'こんじょう',
    effect:'このポケモンが、ワザのダメージを受けてきぜつするとき、自分はコインを1回投げる。オモテなら、このポケモンはきぜつせず、残りHPが10の状態で場に残る。'
  }],'A3-096 exact Japanese Ability data');
  const a3RockruffBatch = {
    'A3-097': {name:'マケンカニ',hp:70,type:'闘',stage:'たね',dex:739,weakness:'超',retreat:2,attack:['パンチ','20',{'無':1},'']},
    'A3-098': {name:'イワンコ',hp:60,type:'闘',stage:'たね',dex:744,weakness:'草',retreat:1,attack:['しんかのきざし','',{'闘':1},'「イワンコ」から進化するカードを、自分の山札からランダムに1枚、手札に加える。']},
    'A3-099': {name:'イワンコ',hp:60,type:'闘',stage:'たね',dex:744,weakness:'草',retreat:1,attack:['たいあたり','20',{'闘':1},'']},
    'A3-100': {name:'ルガルガン',hp:100,type:'闘',stage:'1進化',dex:745,weakness:'草',retreat:1,attack:['かみくだく','80',{'闘':2,'無':1},'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。']}
  };
  for (const [id,record] of Object.entries(a3RockruffBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.equal(details['A3-098'].attacks[0].damage,'','A3-098 Signs of Evolution is an effect-only attack');
  const a3MudbrayBatch = {
    'A3-101': {name:'ルガルガン',hp:100,type:'闘',stage:'1進化',dex:745,weakness:'草',retreat:1,attack:['ブラッドファング','50+',{'闘':2},'相手のバトルポケモンの残りHPが、このポケモンの残りHPより多いなら、50ダメージ追加。']},
    'A3-102': {name:'ドロバンコ',hp:80,type:'闘',stage:'たね',dex:749,weakness:'草',retreat:2,attack:['うしろげり','30',{'闘':1,'無':1},'']},
    'A3-103': {name:'バンバドロ',hp:140,type:'闘',stage:'1進化',dex:750,weakness:'草',retreat:4,attack:['10まんばりき','140',{'闘':3,'無':1},'このポケモンにも40ダメージ。']},
    'A3-104': {name:'ナゲツケサルex',hp:130,type:'闘',stage:'たね',dex:766,weakness:'超',retreat:2,attack:['ちきゅうなげ','60',{'闘':1,'無':1},'']}
  };
  for (const [id,record] of Object.entries(a3MudbrayBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(details['A3-104'].abilities,[{
    name:'オフロードパス',
    effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'
  }],'A3-104 exact Japanese Ability data');
  const a3AlolaBatch = {
    'A3-105': {name:'メテノ',hp:80,type:'闘',stage:'たね',dex:774,weakness:'草',retreat:1,attack:['ほしおとし','',{'闘':2},'相手のポケモン1匹に40ダメージ。']},
    'A3-106': {name:'アローラコラッタ',hp:50,type:'悪',stage:'たね',dex:19,weakness:'草',retreat:1,attack:['かみつく','20',{'悪':1},'']},
    'A3-107': {name:'アローララッタ',hp:110,type:'悪',stage:'1進化',dex:20,weakness:'草',retreat:3,attack:['くいあさる','50',{'悪':2},'相手の手札からグッズをランダムに1枚トラッシュ。']},
    'A3-108': {name:'アローラニャース',hp:60,type:'悪',stage:'たね',dex:52,weakness:'草',retreat:1,attack:['ひっかく','20',{'悪':1},'']}
  };
  for (const [id,record] of Object.entries(a3AlolaBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.equal(details['A3-105'].attacks[0].damage,'','A3-105 Hoshiotoshi is an effect-only attack');
  const nextFireBatch = {
    'A3-025': {name:'ガーディ',hp:70,type:'炎',stage:'たね',dex:58,weakness:'水',retreat:2,attack:['かえん','30',{'炎':1,'無':1},'']},
    'A3-026': {name:'ウインディ',hp:130,type:'炎',stage:'1進化',dex:59,weakness:'水',retreat:3,attack:['ほのおのたてがみ','80',{'炎':2,'無':1},'']},
    'A3-027': {name:'アローラガラガラ',hp:110,type:'炎',stage:'1進化',dex:105,weakness:'水',retreat:2,attack:['もえるホネブーメラン','70x',{'炎':2,'無':1},'コインを2回投げ、オモテの数×70ダメージ。オモテが1回以上なら、相手のバトルポケモンをやけどにする。']},
    'A3-028': {name:'ヒノヤコマ',hp:80,type:'炎',stage:'1進化',dex:662,weakness:'雷',retreat:1,attack:['ひをはく','30',{'炎':1},'']}
  };
  for (const [id,record] of Object.entries(nextFireBatch)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact attack fields'
    );
  }

  const nextFireBatch2 = {
    'A3-029': {name:'ファイアロー',hp:120,type:'炎',stage:'2進化',dex:663,weakness:'雷',retreat:1,attack:['ほのおのつばさ','90',{'炎':2},'']},
    'A3-030': {name:'ニャビー',hp:60,type:'炎',stage:'たね',dex:725,weakness:'水',retreat:1,attack:['ヒートタックル','30',{'炎':1},'このポケモンにも10ダメージ。']},
    'A3-031': {name:'ニャビー',hp:60,type:'炎',stage:'たね',dex:725,weakness:'水',retreat:1,attack:['ひっかく','20',{'炎':1},'']},
    'A3-032': {name:'ニャヒート',hp:80,type:'炎',stage:'1進化',dex:726,weakness:'水',retreat:1,attack:['ヒートタックル','40',{'炎':1},'このポケモンにも10ダメージ。']}
  };
  for (const [id,record] of Object.entries(nextFireBatch2)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact attack fields'
    );
  }

  const nextFireBatch3 = {
    'A3-033': {
      name:'ガオガエンex',hp:180,type:'炎',stage:'2進化',dex:727,weakness:'水',retreat:2,
      attacks:[
        ['ほのおのキバ','30',{'炎':1},'相手のバトルポケモンをやけどにする。'],
        ['スカースマッシュ','80+',{'炎':2,'無':1},'このポケモンがダメージを受けているなら、60ダメージ追加。']
      ]
    },
    'A3-034': {
      name:'オドリドリ',hp:70,type:'炎',stage:'たね',dex:741,weakness:'水',retreat:1,
      attacks:[['メラメラ','40',{'炎':2},'おたがいのバトルポケモンからエネルギーをランダムに1個ずつトラッシュ。']]
    },
    'A3-035': {
      name:'ヤトウモリ',hp:50,type:'炎',stage:'たね',dex:757,weakness:'水',retreat:1,
      attacks:[['かじる','20',{'無':1},'']]
    },
    'A3-036': {
      name:'エンニュート',hp:90,type:'炎',stage:'1進化',dex:758,weakness:'水',retreat:1,
      attacks:[['ヒートポイズン','30',{'炎':2},'相手のバトルポケモンをどくとやけどにする。']]
    }
  };
  for (const [id,record] of Object.entries(nextFireBatch3)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(
      card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),
      record.attacks,
      id+' exact Japanese attack fields and Energy costs'
    );
  }

  const nextWaterFireBatch = {
    'A3-037': {name:'バクガメス',hp:120,type:'炎',stage:'たね',dex:776,weakness:'水',retreat:4,attacks:[['ほのおのうず','90',{'炎':2,'無':1},'このポケモンから炎エネルギーを1個トラッシュ。']]},
    'A3-038': {name:'アローラサンド',hp:60,type:'水',stage:'たね',dex:27,weakness:'鋼',retreat:1,attacks:[['ひっかく','20',{'水':1},'']]},
    'A3-039': {name:'アローラサンドパン',hp:100,type:'水',stage:'1進化',dex:28,weakness:'鋼',retreat:1,attacks:[['トゲのよろい','20',{'水':1},'次の相手の番、このポケモンがワザのダメージを受けたとき、ワザを使ったポケモンに40ダメージ。']]},
    'A3-040': {name:'アローラロコン',hp:60,type:'水',stage:'たね',dex:37,weakness:'鋼',retreat:1,attacks:[['れいきをよぶ','',{'水':1},'自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。']]}
  };
  for (const [id,record] of Object.entries(nextWaterFireBatch)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(
      card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),
      record.attacks,
      id+' exact Japanese attack fields and Energy costs'
    );
  }

  const nextWaterBatch = {
    'A3-041': {name:'アローラキュウコン',hp:110,type:'水',stage:'1進化',dex:38,weakness:'鋼',retreat:1,attack:['ふぶき','60',{'水':3},'相手のベンチポケモン全員にも20ダメージ。']},
    'A3-042': {name:'シェルダー',hp:70,type:'水',stage:'たね',dex:90,weakness:'雷',retreat:1,attack:['たいあたり','10',{'水':1},'']},
    'A3-043': {name:'パルシェン',hp:110,type:'水',stage:'1進化',dex:91,weakness:'雷',retreat:3,attack:['ガードプレス','50',{'水':2},'次の相手の番、このポケモンが受けるワザのダメージを-20する。']},
    'A3-044': {name:'ラプラス',hp:110,type:'水',stage:'たね',dex:131,weakness:'雷',retreat:2,attack:['なみのり','70',{'水':2,'無':1},'']}
  };
  for (const [id,record] of Object.entries(nextWaterBatch)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const nextPopplioBatch = {
    'A3-045': {name:'アシマリ',hp:60,type:'水',stage:'たね',dex:728,weakness:'雷',retreat:1,attack:['うたう','',{'無':1},'相手のバトルポケモンをねむりにする。']},
    'A3-046': {name:'アシマリ',hp:60,type:'水',stage:'たね',dex:728,weakness:'雷',retreat:1,attack:['みずでっぽう','20',{'水':1},'']},
    'A3-047': {name:'オシャマリ',hp:80,type:'水',stage:'1進化',dex:729,weakness:'雷',retreat:1,attack:['スプラッシュ','30',{'水':1},'']},
    'A3-048': {name:'アシレーヌ',hp:140,type:'水',stage:'2進化',dex:730,weakness:'雷',retreat:2,attack:['なみのり','60',{'水':1,'無':1},'']}
  };
  for (const [id,record] of Object.entries(nextPopplioBatch)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }
  assert.deepEqual(details['A3-048'].abilities,['ヒールメロディ'],'A3-048 original Ability remains preserved');

  assert.deepEqual(details['A3-021'].abilities,[{
    name:'にげごし',
    effect:'最初の自分の番、このポケモンのにげるためのエネルギーを、すべてなくす。'
  }],'Wimpod structured Ability');
  assert.deepEqual(japaneseCardDetailFieldPatches['A3-021'].replaceAbilityListFrom,['にげごし']);

  const badWeakness=JSON.parse(JSON.stringify(raw));
  badWeakness['A3-017'].weaknessText='雷';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value/);
  const badAbility=JSON.parse(JSON.stringify(raw));
  badAbility['A3-021'].abilities=['別の特性'];
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badAbility),/conflicting Ability list/);
  const badRetreat=JSON.parse(JSON.stringify(raw));
  badRetreat['A3-017'].retreatCost=4;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost/);

  const a3WaterCards049To052 = {
    'A3-049': {name:'ケケンカニex',hp:160,type:'水',stage:'1進化',dex:740,weakness:'鋼',retreat:3,attack:['がつがつボンバー','40',{'水':1},'次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。']},
    'A3-050': {name:'ヨワシ',hp:30,type:'水',stage:'たね',dex:746,weakness:'雷',retreat:1,attack:['なかまをよぶ','',{'水':1},'自分の山札から「ヨワシ」または「ヨワシex」をランダムに1枚、ベンチに出す。']},
    'A3-051': {name:'ヨワシex',hp:170,type:'水',stage:'たね',dex:746,weakness:'雷',retreat:3,attack:['ぎょぐんストーム','30+',{'水':3},'自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。']},
    'A3-052': {name:'シズクモ',hp:60,type:'水',stage:'たね',dex:751,weakness:'雷',retreat:1,attack:['ひっかける','30',{'水':1,'無':1},'']}
  };
  for (const [id,record] of Object.entries(a3WaterCards049To052)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3WaterCards053To056 = {
    'A3-053': {name:'オニシズクモ',hp:110,type:'水',stage:'1進化',dex:752,weakness:'雷',retreat:2,attack:['デンジャラスクロー','60+',{'水':2,'無':1},'相手のバトルポケモンがたねポケモンなら、60ダメージ追加。']},
    'A3-054': {name:'ナマコブシ',hp:60,type:'水',stage:'たね',dex:771,weakness:'雷',retreat:1,attack:['うちみず','20',{'水':1},'']},
    'A3-055': {name:'ハギギシリ',hp:80,type:'水',stage:'たね',dex:779,weakness:'雷',retreat:1,attack:['スプラッシュ','50',{'水':1,'無':1},'']},
    'A3-056': {name:'カプ・レヒレ',hp:100,type:'水',stage:'たね',dex:788,weakness:'雷',retreat:1,attack:['スパイラルドレイン','60',{'水':2,'無':1},'このポケモンのHPを20回復。']}
  };
  for (const [id,record] of Object.entries(a3WaterCards053To056)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3ElectricCards057To060 = {
    'A3-057': {name:'ピカチュウ',hp:60,type:'雷',stage:'たね',dex:25,weakness:'闘',retreat:1,attack:['しっぽでたたく','30',{'無':2},'']},
    'A3-058': {name:'アローラライチュウex',hp:140,type:'雷',stage:'1進化',dex:26,weakness:'闘',retreat:1,attack:['サイコキネシス','60+',{'無':3},'相手のバトルポケモンのエネルギーの数×30ダメージ追加。']},
    'A3-059': {name:'アローライシツブテ',hp:70,type:'雷',stage:'たね',dex:74,weakness:'闘',retreat:2,attack:['げんこつ','40',{'雷':1,'無':1},'']},
    'A3-060': {name:'アローラゴローン',hp:110,type:'雷',stage:'1進化',dex:75,weakness:'闘',retreat:3,attack:['ヘビーインパクト','60',{'雷':1,'無':2},'']}
  };
  for (const [id,record] of Object.entries(a3ElectricCards057To060)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3ElectricCards061To064 = {
    'A3-061': {name:'アローラゴローニャ',hp:160,type:'雷',stage:'2進化',dex:76,weakness:'闘',retreat:4,attack:['ちょうでんじほう','150',{'雷':2,'無':2},'このポケモンから雷エネルギーを2個トラッシュ。']},
    'A3-062': {name:'エリキテル',hp:60,type:'雷',stage:'たね',dex:694,weakness:'闘',retreat:1,attack:['けとばす','10',{'無':1},'']},
    'A3-063': {name:'エレザード',hp:90,type:'雷',stage:'1進化',dex:695,weakness:'闘',retreat:1,attack:['うしろげり','40',{'無':1},'']},
    'A3-064': {name:'デンヂムシ',hp:90,type:'雷',stage:'1進化',dex:737,weakness:'闘',retreat:2,attack:['はさむ','30',{'雷':1},'']}
  };
  for (const [id,record] of Object.entries(a3ElectricCards061To064)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3ElectricCards065To068 = {
    'A3-065': {name:'クワガノン',hp:140,type:'雷',stage:'2進化',dex:738,weakness:'闘',retreat:1,attack:['でんじしょうがい','70',{'雷':2},'次の相手の番、相手は手札からグッズを出して使えない。']},
    'A3-066': {name:'オドリドリ',hp:70,type:'雷',stage:'たね',dex:741,weakness:'闘',retreat:1,attack:['パチパチ','50',{'雷':1,'無':1},'']},
    'A3-067': {name:'トゲデマル',hp:70,type:'雷',stage:'たね',dex:777,weakness:'闘',retreat:1,attack:['エレキスマッシュ','20+',{'雷':1},'コインを1回投げオモテなら、30ダメージ追加。']},
    'A3-068': {name:'カプ・コケコ',hp:100,type:'雷',stage:'たね',dex:785,weakness:'闘',retreat:1,attack:['ボルトチェンジ','70',{'雷':3},'このポケモンをベンチの雷ポケモンと入れ替える。']}
  };
  for (const [id,record] of Object.entries(a3ElectricCards065To068)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3PsychicCards069To072 = {
    'A3-069': {name:'バリヤード',hp:80,type:'超',stage:'たね',dex:122,weakness:'悪',retreat:1,attack:['バリアプッシュ','30',{'超':1,'無':1},'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。']},
    'A3-070': {name:'ヤミラミ',hp:80,type:'超',stage:'たね',dex:302,weakness:'悪',retreat:1,attack:['おいつめる','40',{'超':1,'無':1},'次の相手の番、このワザを受けたポケモンはにげるができない。']},
    'A3-071': {name:'バネブー',hp:60,type:'超',stage:'たね',dex:325,weakness:'悪',retreat:1,attack:['サイコチャージ','',{'超':1},'自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。']},
    'A3-072': {name:'ブーピッグ',hp:110,type:'超',stage:'1進化',dex:326,weakness:'悪',retreat:1,attack:['しねんのずつき','70',{'超':1,'無':2},'']}
  };
  for (const [id,record] of Object.entries(a3PsychicCards069To072)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const a3PsychicCards073To076 = {
    'A3-073': {name:'ルナトーン',hp:90,type:'超',stage:'たね',dex:337,weakness:'悪',retreat:2,attack:['ムーンプレス','50',{'超':1,'無':1},'']},
    'A3-074': {name:'カゲボウズ',hp:60,type:'超',stage:'たね',dex:353,weakness:'悪',retreat:1,attack:['おにび','20',{'超':1},'']},
    'A3-075': {name:'ジュペッタ',hp:90,type:'超',stage:'1進化',dex:354,weakness:'悪',retreat:1,attack:['ナイトバインド','30',{'超':1},'次の相手の番、相手はエネルギーゾーンからエネルギーを出して、バトルポケモンにつけられない。']},
    'A3-076': {name:'オドリドリ',hp:70,type:'超',stage:'たね',dex:741,weakness:'悪',retreat:1,attack:['げんわくダンス','40',{'超':2},'相手のバトルポケモンをこんらんにする。']}
  };
  for (const [id,record] of Object.entries(a3PsychicCards073To076)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual([card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],record.attack,id+' exact Japanese attack fields and Energy cost');
  }

  const a3PsychicCards077To080 = {
    'A3-077': {name:'オドリドリ',hp:70,type:'超',stage:'たね',dex:741,weakness:'悪',retreat:1,attack:['うらみのまい','20+',{'超':1},'前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、60ダメージ追加。']},
    'A3-078': {name:'アブリー',hp:30,type:'超',stage:'たね',dex:742,weakness:'鋼',retreat:0,attack:['はばたく','10',{'無':1},'']},
    'A3-079': {name:'アブリボン',hp:80,type:'超',stage:'1進化',dex:743,weakness:'鋼',retreat:0,attack:['ようせいのかぜ','40',{'無':1},'']},
    'A3-080': {name:'キュワワー',hp:70,type:'超',stage:'たね',dex:764,weakness:'鋼',retreat:1,attack:['かいてんアタック','30',{'超':1,'無':1},'']}
  };
  for (const [id,record] of Object.entries(a3PsychicCards077To080)) {
    const card=details[id];
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields and Energy cost'
    );
  }

  const megaPinsir=details['B1-002'];
  assert.equal(megaPinsir.nameJa,'メガカイロスex','Mega Pinsir ex print identity');
  assert.equal(megaPinsir.hp,170,'Mega Pinsir ex HP');
  assert.equal(megaPinsir.nationalDexNumber,127,'Mega Pinsir ex Pokédex number');
  assert.equal(megaPinsir.weaknessText,'炎','Mega Pinsir ex Fire Weakness');
  assert.equal(megaPinsir.weaknessValue,'+20','Mega Pinsir ex Weakness modifier');
  assert.equal(megaPinsir.retreatCost,2,'Mega Pinsir ex Retreat Cost');
  assert.deepEqual(megaPinsir.retreatEnergyIcons,['無','無'],'Mega Pinsir ex Retreat icons');
  assert.deepEqual(
    [megaPinsir.attacks[0].name,megaPinsir.attacks[0].damage,megaPinsir.attacks[0].cost,megaPinsir.attacks[0].effect],
    ['クリティカルシザー','80+',{'草':2,'無':1},'コインを1回投げオモテなら、70ダメージ追加。'],
    'Mega Pinsir ex exact Japanese attack fields'
  );
  for (const [id,variantLabel] of [['B1-251','Mega Pinsir full-art'],['B1-272','Mega Pinsir special-art']]) {
    const pinsir=details[id];
    assert.equal(pinsir.nameJa,'メガカイロスex',id+' print identity');
    assert.equal(pinsir.hp,170,id+' HP');
    assert.equal(pinsir.typeJa,'草',id+' Grass type');
    assert.equal(pinsir.stageJa,'たね',id+' Basic stage');
    assert.equal(pinsir.nationalDexNumber,127,id+' Pokédex number');
    assert.equal(pinsir.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(pinsir.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(pinsir.retreatCost,2,id+' Retreat Cost');
    assert.deepEqual(pinsir.retreatEnergyIcons,['無','無'],id+' Retreat icons');
    assert.deepEqual(
      [pinsir.attacks[0].name,pinsir.attacks[0].damage,pinsir.attacks[0].cost,pinsir.attacks[0].effect],
      ['クリティカルシザー','80+',{'草':2,'無':1},'コインを1回投げオモテなら、70ダメージ追加。'],
      id+' exact Japanese attack fields'
    );
  }
  const megaBlastoise=details['B1a-020'];
  assert.equal(megaBlastoise.nameJa,'メガカメックスex','Mega Blastoise ex print identity');
  assert.equal(megaBlastoise.hp,230,'Mega Blastoise ex HP');
  assert.equal(megaBlastoise.nationalDexNumber,9,'Mega Blastoise ex Pokédex number');
  assert.equal(megaBlastoise.weaknessText,'雷','Mega Blastoise ex Lightning Weakness');
  assert.equal(megaBlastoise.weaknessValue,'+20','Mega Blastoise ex Weakness modifier');
  assert.equal(megaBlastoise.retreatCost,3,'Mega Blastoise ex Retreat Cost');
  assert.deepEqual(megaBlastoise.retreatEnergyIcons,['無','無','無'],'Mega Blastoise ex Retreat icons');
  assert.deepEqual(
    [megaBlastoise.attacks[0].name,megaBlastoise.attacks[0].damage,megaBlastoise.attacks[0].cost,megaBlastoise.attacks[0].effect],
    ['トリプルボンバード','130',{'水':2,'無':1},'追加で水エネルギーが3個ついているなら、相手のベンチポケモン2匹にも、それぞれ50ダメージ。'],
    'Mega Blastoise ex exact Japanese attack fields'
  );
  const megaVenusaur=details['B1a-004'];
  assert.equal(megaVenusaur.nameJa,'メガフシギバナex','Mega Venusaur ex print identity');
  assert.equal(megaVenusaur.hp,240,'Mega Venusaur ex HP');
  assert.equal(megaVenusaur.nationalDexNumber,3,'Mega Venusaur ex Pokédex number');
  assert.equal(megaVenusaur.weaknessText,'炎','Mega Venusaur ex Fire Weakness');
  assert.equal(megaVenusaur.weaknessValue,'+20','Mega Venusaur ex Weakness modifier');
  assert.equal(megaVenusaur.retreatCost,4,'Mega Venusaur ex Retreat Cost');
  assert.deepEqual(megaVenusaur.retreatEnergyIcons,['無','無','無','無'],'Mega Venusaur ex Retreat icons');
  assert.deepEqual(
    [megaVenusaur.attacks[0].name,megaVenusaur.attacks[0].damage,megaVenusaur.attacks[0].cost,megaVenusaur.attacks[0].effect],
    ['クライシスブルーム','120',{'草':2,'無':2},'相手のバトルポケモンをどくとねむりにする。'],
    'Mega Venusaur ex exact Japanese attack fields'
  );
  const megaAbsol=details['B1-151'];
  assert.equal(megaAbsol.nameJa,'メガアブソルex','Mega Absol ex print identity');
  assert.equal(megaAbsol.hp,170,'Mega Absol ex HP');
  assert.equal(megaAbsol.nationalDexNumber,359,'Mega Absol ex Pokédex number');
  assert.equal(megaAbsol.weaknessText,'草','Mega Absol ex Grass Weakness');
  assert.equal(megaAbsol.weaknessValue,'+20','Mega Absol ex Weakness modifier');
  assert.equal(megaAbsol.retreatCost,1,'Mega Absol ex Retreat Cost');
  assert.deepEqual(megaAbsol.retreatEnergyIcons,['無'],'Mega Absol ex Retreat icon');
  assert.deepEqual(
    [megaAbsol.attacks[0].name,megaAbsol.attacks[0].damage,megaAbsol.attacks[0].cost,megaAbsol.attacks[0].effect],
    ['ダークネスクロー','80',{'悪':2},'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、トラッシュ。'],
    'Mega Absol ex exact Japanese attack fields'
  );
  const megaAmpharos=details['B1-085'];
  assert.equal(megaAmpharos.nameJa,'メガデンリュウex','Mega Ampharos ex print identity');
  assert.equal(megaAmpharos.hp,210,'Mega Ampharos ex HP');
  assert.equal(megaAmpharos.nationalDexNumber,181,'Mega Ampharos ex Pokédex number');
  assert.equal(megaAmpharos.weaknessText,'闘','Mega Ampharos ex Fighting Weakness');
  assert.equal(megaAmpharos.weaknessValue,'+20','Mega Ampharos ex Weakness modifier');
  assert.equal(megaAmpharos.retreatCost,2,'Mega Ampharos ex Retreat Cost');
  assert.deepEqual(megaAmpharos.retreatEnergyIcons,['無','無'],'Mega Ampharos ex Retreat icons');
  assert.deepEqual(
    [megaAmpharos.attacks[0].name,megaAmpharos.attacks[0].damage,megaAmpharos.attacks[0].cost,megaAmpharos.attacks[0].effect],
    ['ライトニングランサー','100',{'雷':2,'無':1},'相手のベンチポケモンがランダムに3回選ばれ、選ばれたポケモン全員にも、選ばれた回数×20ダメージ。'],
    'Mega Ampharos ex exact Japanese attack fields'
  );
  const megaAltaria=details['B1-102'];
  assert.equal(megaAltaria.nameJa,'メガチルタリスex','Mega Altaria ex print identity');
  assert.equal(megaAltaria.hp,190,'Mega Altaria ex HP');
  assert.equal(megaAltaria.typeJa,'超','Mega Altaria ex Psychic type');
  assert.equal(megaAltaria.stageJa,'1進化','Mega Altaria ex evolution stage');
  assert.equal(megaAltaria.nationalDexNumber,334,'Mega Altaria ex Pokédex number');
  assert.equal(megaAltaria.weaknessText,'鋼','Mega Altaria ex Steel Weakness');
  assert.equal(megaAltaria.weaknessValue,'+20','Mega Altaria ex Weakness modifier');
  assert.equal(megaAltaria.retreatCost,1,'Mega Altaria ex Retreat Cost');
  assert.deepEqual(megaAltaria.retreatEnergyIcons,['無'],'Mega Altaria ex Retreat icon');
  assert.deepEqual(
    [megaAltaria.attacks[0].name,megaAltaria.attacks[0].damage,megaAltaria.attacks[0].cost,megaAltaria.attacks[0].effect],
    ['メガハーモニー','40+',{'超':2},'自分のベンチポケモンの数×30ダメージ追加。'],
    'Mega Altaria ex exact Japanese attack fields'
  );
  const megaLopunny=details['B1a-042'];
  assert.equal(megaLopunny.nameJa,'メガミミロップex','Mega Lopunny ex print identity');
  assert.equal(megaLopunny.hp,190,'Mega Lopunny ex HP');
  assert.equal(megaLopunny.typeJa,'闘','Mega Lopunny ex Fighting type');
  assert.equal(megaLopunny.stageJa,'1進化','Mega Lopunny ex evolution stage');
  assert.equal(megaLopunny.nationalDexNumber,428,'Mega Lopunny ex Pokédex number');
  assert.equal(megaLopunny.weaknessText,'超','Mega Lopunny ex Psychic Weakness');
  assert.equal(megaLopunny.weaknessValue,'+20','Mega Lopunny ex Weakness modifier');
  assert.equal(megaLopunny.retreatCost,1,'Mega Lopunny ex Retreat Cost');
  assert.deepEqual(megaLopunny.retreatEnergyIcons,['無'],'Mega Lopunny ex Retreat icon');
  assert.deepEqual(
    [megaLopunny.attacks[0].name,megaLopunny.attacks[0].damage,megaLopunny.attacks[0].cost,megaLopunny.attacks[0].effect],
    ['ラピッドスマッシャー','90×',{'闘':2},'コインを2回投げ、オモテの数×90ダメージ。相手のバトルポケモンをこんらんにする。'],
    'Mega Lopunny ex exact Japanese attack fields'
  );
  const megaSteelix=details['B1a-052'];
  assert.equal(megaSteelix.nameJa,'メガハガネールex','Mega Steelix ex print identity');
  assert.equal(megaSteelix.hp,220,'Mega Steelix ex HP');
  assert.equal(megaSteelix.typeJa,'鋼','Mega Steelix ex Steel type');
  assert.equal(megaSteelix.stageJa,'1進化','Mega Steelix ex evolution stage');
  assert.equal(megaSteelix.nationalDexNumber,208,'Mega Steelix ex Pokédex number');
  assert.equal(megaSteelix.weaknessText,'炎','Mega Steelix ex Fire Weakness');
  assert.equal(megaSteelix.weaknessValue,'+20','Mega Steelix ex Weakness modifier');
  assert.equal(megaSteelix.retreatCost,4,'Mega Steelix ex Retreat Cost');
  assert.deepEqual(megaSteelix.retreatEnergyIcons,['無','無','無','無'],'Mega Steelix ex Retreat icons');
  assert.deepEqual(
    [megaSteelix.attacks[0].name,megaSteelix.attacks[0].damage,megaSteelix.attacks[0].cost,megaSteelix.attacks[0].effect],
    ['アダマントローリング','120',{'鋼':2,'無':2},'次の相手の番、このポケモンが受けるワザのダメージを-20し、弱点もすべてなくす。'],
    'Mega Steelix ex exact Japanese attack fields'
  );
  for (const [id,variantLabel] of [['B1-254','Mega Blaziken rare art'],['B1-284','Mega Blaziken immersive art']]) {
    const blaziken=details[id];
    assert.equal(blaziken.nameJa,'メガバシャーモex',id+' print identity');
    assert.equal(blaziken.hp,210,id+' HP');
    assert.equal(blaziken.typeJa,'炎',id+' Fire type');
    assert.equal(blaziken.stageJa,'2進化',id+' Stage 2');
    assert.equal(blaziken.nationalDexNumber,257,id+' Pokédex number');
    assert.equal(blaziken.weaknessText,'水',id+' Water Weakness');
    assert.equal(blaziken.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(blaziken.retreatCost,1,id+' Retreat Cost');
    assert.deepEqual(blaziken.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.deepEqual(
      [blaziken.attacks[0].name,blaziken.attacks[0].damage,blaziken.attacks[0].cost,blaziken.attacks[0].effect],
      ['メガバーニング','120',{'炎':2},'このポケモンから炎エネルギーを1個トラッシュ。相手のバトルポケモンをやけどにする。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const [id,variantLabel] of [['B1-255','Mega Gyarados rare art'],['B1-285','Mega Gyarados immersive art']]) {
    const gyarados=details[id];
    assert.equal(gyarados.nameJa,'メガギャラドスex',id+' print identity');
    assert.equal(gyarados.hp,210,id+' HP');
    assert.equal(gyarados.typeJa,'水',id+' Water type');
    assert.equal(gyarados.stageJa,'1進化',id+' Stage 1');
    assert.equal(gyarados.nationalDexNumber,130,id+' Pokédex number');
    assert.equal(gyarados.weaknessText,'雷',id+' Lightning Weakness');
    assert.equal(gyarados.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(gyarados.retreatCost,3,id+' Retreat Cost');
    assert.deepEqual(gyarados.retreatEnergyIcons,['無','無','無'],id+' Retreat icons');
    assert.deepEqual(
      [gyarados.attacks[0].name,gyarados.attacks[0].damage,gyarados.attacks[0].cost,gyarados.attacks[0].effect],
      ['メガブラスター','140',{'水':3,'無':1},'相手の山札を上から3枚トラッシュ。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const [id,variantLabel] of [['B1-258','Mega Ampharos full-art'],['B1-277','Mega Ampharos special-art']]) {
    const ampharos=details[id];
    assert.equal(ampharos.nameJa,'メガデンリュウex',id+' print identity');
    assert.equal(ampharos.hp,210,id+' HP');
    assert.equal(ampharos.typeJa,'雷',id+' Lightning type');
    assert.equal(ampharos.stageJa,'2進化',id+' Stage 2');
    assert.equal(ampharos.nationalDexNumber,181,id+' Pokédex number');
    assert.equal(ampharos.weaknessText,'闘',id+' Fighting Weakness');
    assert.equal(ampharos.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(ampharos.retreatCost,2,id+' Retreat Cost');
    assert.deepEqual(ampharos.retreatEnergyIcons,['無','無'],id+' Retreat icons');
    assert.deepEqual(
      [ampharos.attacks[0].name,ampharos.attacks[0].damage,ampharos.attacks[0].cost,ampharos.attacks[0].effect],
      ['ライトニングランサー','100',{'雷':2,'無':1},'相手のベンチポケモンがランダムに3回選ばれ、選ばれたポケモン全員にも、選ばれた回数×20ダメージ。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1-259','B1-286']) {
    const altaria=details[id];
    assert.equal(altaria.nameJa,'メガチルタリスex',id+' print identity');
    assert.equal(altaria.hp,190,id+' HP');
    assert.equal(altaria.typeJa,'超',id+' Psychic type');
    assert.equal(altaria.stageJa,'1進化',id+' Stage 1');
    assert.equal(altaria.nationalDexNumber,334,id+' Pokédex number');
    assert.equal(altaria.weaknessText,'鋼',id+' Steel Weakness');
    assert.equal(altaria.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(altaria.retreatCost,1,id+' Retreat Cost');
    assert.deepEqual(altaria.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.deepEqual(
      [altaria.attacks[0].name,altaria.attacks[0].damage,altaria.attacks[0].cost,altaria.attacks[0].effect],
      ['メガハーモニー','40+',{'超':2},'自分のベンチポケモンの数×30ダメージ追加。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1-262','B1-280']) {
    const absol=details[id];
    assert.equal(absol.nameJa,'メガアブソルex',id+' print identity');
    assert.equal(absol.hp,170,id+' HP');
    assert.equal(absol.typeJa,'悪',id+' Darkness type');
    assert.equal(absol.stageJa,'たね',id+' Basic stage');
    assert.equal(absol.nationalDexNumber,359,id+' Pokédex number');
    assert.equal(absol.weaknessText,'草',id+' Grass Weakness');
    assert.equal(absol.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(absol.retreatCost,1,id+' Retreat Cost');
    assert.deepEqual(absol.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.deepEqual(
      [absol.attacks[0].name,absol.attacks[0].damage,absol.attacks[0].cost,absol.attacks[0].effect],
      ['ダークネスクロー','80',{'悪':2},'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、トラッシュ。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1a-076','B1a-083']) {
    const venusaur=details[id];
    assert.equal(venusaur.nameJa,'メガフシギバナex',id+' print identity');
    assert.equal(venusaur.hp,240,id+' HP');
    assert.equal(venusaur.typeJa,'草',id+' Grass type');
    assert.equal(venusaur.stageJa,'2進化',id+' Stage 2');
    assert.equal(venusaur.nationalDexNumber,3,id+' Pokédex number');
    assert.equal(venusaur.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(venusaur.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(venusaur.retreatCost,4,id+' Retreat Cost');
    assert.deepEqual(venusaur.retreatEnergyIcons,['無','無','無','無'],id+' Retreat icons');
    assert.deepEqual(
      [venusaur.attacks[0].name,venusaur.attacks[0].damage,venusaur.attacks[0].cost,venusaur.attacks[0].effect],
      ['クライシスブルーム','120',{'草':2,'無':2},'相手のバトルポケモンをどくとねむりにする。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1a-078','B1a-084']) {
    const blastoise=details[id];
    assert.equal(blastoise.nameJa,'メガカメックスex',id+' print identity');
    assert.equal(blastoise.hp,230,id+' HP');
    assert.equal(blastoise.typeJa,'水',id+' Water type');
    assert.equal(blastoise.stageJa,'2進化',id+' Stage 2');
    assert.equal(blastoise.nationalDexNumber,9,id+' Pokédex number');
    assert.equal(blastoise.weaknessText,'雷',id+' Lightning Weakness');
    assert.equal(blastoise.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(blastoise.retreatCost,3,id+' Retreat Cost');
    assert.deepEqual(blastoise.retreatEnergyIcons,['無','無','無'],id+' Retreat icons');
    assert.deepEqual(
      [blastoise.attacks[0].name,blastoise.attacks[0].damage,blastoise.attacks[0].cost,blastoise.attacks[0].effect],
      ['トリプルボンバード','130',{'水':2,'無':1},'追加で水エネルギーが3個ついているなら、相手のベンチポケモン2匹にも、それぞれ50ダメージ。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1a-077','B1a-087']) {
    const charizard=details[id];
    assert.equal(charizard.nameJa,'メガリザードンYex',id+' print identity');
    assert.equal(charizard.hp,220,id+' HP');
    assert.equal(charizard.typeJa,'炎',id+' Fire type');
    assert.equal(charizard.stageJa,'2進化',id+' Stage 2');
    assert.equal(charizard.nationalDexNumber,6,id+' Pokédex number');
    assert.equal(charizard.weaknessText,'水',id+' Water Weakness');
    assert.equal(charizard.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(charizard.retreatCost,2,id+' Retreat Cost');
    assert.deepEqual(charizard.retreatEnergyIcons,['無','無'],id+' Retreat icons');
    assert.deepEqual(
      [charizard.attacks[0].name,charizard.attacks[0].damage,charizard.attacks[0].cost,charizard.attacks[0].effect],
      ['グレンダイブ','250',{'炎':3,'無':1},'このポケモンにも50ダメージ。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1a-079','B1a-085']) {
    const lopunny=details[id];
    assert.equal(lopunny.nameJa,'メガミミロップex',id+' print identity');
    assert.equal(lopunny.hp,190,id+' HP');
    assert.equal(lopunny.typeJa,'闘',id+' Fighting type');
    assert.equal(lopunny.stageJa,'1進化',id+' Stage 1');
    assert.equal(lopunny.nationalDexNumber,428,id+' Pokédex number');
    assert.equal(lopunny.weaknessText,'超',id+' Psychic Weakness');
    assert.equal(lopunny.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(lopunny.retreatCost,1,id+' Retreat Cost');
    assert.deepEqual(lopunny.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.deepEqual(
      [lopunny.attacks[0].name,lopunny.attacks[0].damage,lopunny.attacks[0].cost,lopunny.attacks[0].effect],
      ['ラピッドスマッシャー','90×',{'闘':2},'コインを2回投げ、オモテの数×90ダメージ。相手のバトルポケモンをこんらんにする。'],
      id+' exact Japanese attack fields'
    );
  }
  for (const id of ['B1a-080','B1a-086']) {
    const steelix=details[id];
    assert.equal(steelix.nameJa,'メガハガネールex',id+' print identity');
    assert.equal(steelix.hp,220,id+' HP');
    assert.equal(steelix.typeJa,'鋼',id+' Steel type');
    assert.equal(steelix.stageJa,'1進化',id+' Stage 1');
    assert.equal(steelix.nationalDexNumber,208,id+' Pokédex number');
    assert.equal(steelix.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(steelix.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(steelix.retreatCost,4,id+' Retreat Cost');
    assert.deepEqual(steelix.retreatEnergyIcons,['無','無','無','無'],id+' Retreat icons');
    assert.deepEqual(
      [steelix.attacks[0].name,steelix.attacks[0].damage,steelix.attacks[0].cost,steelix.attacks[0].effect],
      ['アダマントローリング','120',{'鋼':2,'無':2},'次の相手の番、このポケモンが受けるワザのダメージを-20し、弱点もすべてなくす。'],
      id+' exact Japanese attack fields'
    );
  }
  const alolanPersian=details['A3-109'];
  assert.equal(alolanPersian.nameJa,'アローラペルシアン','A3-109 print identity');
  assert.equal(alolanPersian.hp,100,'A3-109 HP');
  assert.equal(alolanPersian.typeJa,'悪','A3-109 Dark type');
  assert.equal(alolanPersian.stageJa,'1進化','A3-109 Stage 1');
  assert.equal(alolanPersian.nationalDexNumber,53,'A3-109 Pokédex number');
  assert.equal(alolanPersian.weaknessText,'草','A3-109 Grass Weakness');
  assert.equal(alolanPersian.weaknessValue,'+20','A3-109 Weakness modifier');
  assert.equal(alolanPersian.retreatCost,1,'A3-109 Retreat Cost');
  assert.deepEqual(alolanPersian.retreatEnergyIcons,['無'],'A3-109 Retreat icon');
  assert.deepEqual(alolanPersian.abilities,[{name:'ファーコート',effect:'このポケモンが受けるワザのダメージを-20する。'}],
    'A3-109 exact Ability text');
  assert.deepEqual(
    [alolanPersian.attacks[0].name,alolanPersian.attacks[0].damage,alolanPersian.attacks[0].cost,alolanPersian.attacks[0].effect],
    ['ツメできりさく','50',{'悪':1,'無':1},''],
    'A3-109 exact attack fields'
  );
  const alolanGrimer=details['A3-110'];
  assert.equal(alolanGrimer.nameJa,'アローラベトベター','A3-110 print identity');
  assert.equal(alolanGrimer.hp,70,'A3-110 HP');
  assert.equal(alolanGrimer.typeJa,'悪','A3-110 Dark type');
  assert.equal(alolanGrimer.stageJa,'たね','A3-110 Basic stage');
  assert.equal(alolanGrimer.nationalDexNumber,88,'A3-110 Pokédex number');
  assert.equal(alolanGrimer.weaknessText,'闘','A3-110 Fighting Weakness');
  assert.equal(alolanGrimer.weaknessValue,'+20','A3-110 Weakness modifier');
  assert.equal(alolanGrimer.retreatCost,2,'A3-110 Retreat Cost');
  assert.deepEqual(alolanGrimer.retreatEnergyIcons,['無','無'],'A3-110 Retreat icons');
  assert.deepEqual(
    [alolanGrimer.attacks[0].name,alolanGrimer.attacks[0].damage,alolanGrimer.attacks[0].cost,alolanGrimer.attacks[0].effect],
    ['ヘドロなげ','30',{'悪':1,'無':1},''],
    'A3-110 exact attack fields'
  );
  const alolanMuk=details['A3-111'];
  assert.equal(alolanMuk.nameJa,'アローラベトベトンex','A3-111 print identity');
  assert.equal(alolanMuk.hp,160,'A3-111 HP');
  assert.equal(alolanMuk.typeJa,'悪','A3-111 Dark type');
  assert.equal(alolanMuk.stageJa,'1進化','A3-111 Stage 1');
  assert.equal(alolanMuk.nationalDexNumber,89,'A3-111 Pokédex number');
  assert.equal(alolanMuk.weaknessText,'闘','A3-111 Fighting Weakness');
  assert.equal(alolanMuk.weaknessValue,'+20','A3-111 Weakness modifier');
  assert.equal(alolanMuk.retreatCost,3,'A3-111 Retreat Cost');
  assert.deepEqual(alolanMuk.retreatEnergyIcons,['無','無','無'],'A3-111 Retreat icons');
  assert.deepEqual(
    [alolanMuk.attacks[0].name,alolanMuk.attacks[0].damage,alolanMuk.attacks[0].cost,alolanMuk.attacks[0].effect],
    ['ケミカルパニック','80',{'悪':2,'無':1},'どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。'],
    'A3-111 exact attack fields'
  );
  const absol=details['A3-112'];
  assert.equal(absol.nameJa,'アブソル','A3-112 print identity');
  assert.equal(absol.hp,80,'A3-112 HP');
  assert.equal(absol.typeJa,'悪','A3-112 Dark type');
  assert.equal(absol.stageJa,'たね','A3-112 Basic stage');
  assert.equal(absol.nationalDexNumber,359,'A3-112 Pokédex number');
  assert.equal(absol.weaknessText,'草','A3-112 Grass Weakness');
  assert.equal(absol.weaknessValue,'+20','A3-112 Weakness modifier');
  assert.equal(absol.retreatCost,1,'A3-112 Retreat Cost');
  assert.deepEqual(absol.retreatEnergyIcons,['無'],'A3-112 Retreat icon');
  assert.deepEqual(
    [absol.attacks[0].name,absol.attacks[0].damage,absol.attacks[0].cost,absol.attacks[0].effect],
    ['アサシンクロー','20+',{'悪':1,'無':1},'相手のバトルポケモンが特殊状態なら、60ダメージ追加。'],
    'A3-112 exact attack fields'
  );

  const trubbish=details['A3-113'];
  assert.equal(trubbish.nameJa,'ヤブクロン','A3-113 print identity');
  assert.equal(trubbish.hp,60,'A3-113 HP');
  assert.equal(trubbish.typeJa,'悪','A3-113 Dark type');
  assert.equal(trubbish.stageJa,'たね','A3-113 Basic stage');
  assert.equal(trubbish.nationalDexNumber,568,'A3-113 Pokédex number');
  assert.equal(trubbish.weaknessText,'闘','A3-113 Fighting Weakness');
  assert.equal(trubbish.weaknessValue,'+20','A3-113 Weakness modifier');
  assert.equal(trubbish.retreatCost,1,'A3-113 Retreat Cost');
  assert.deepEqual(trubbish.retreatEnergyIcons,['無'],'A3-113 Retreat icon');
  assert.deepEqual(
    [trubbish.attacks[0].name,trubbish.attacks[0].damage,trubbish.attacks[0].cost,trubbish.attacks[0].effect],
    ['はたく','20',{'悪':1},''],
    'A3-113 exact attack fields'
  );
  const garbodor=details['A3-114'];
  assert.equal(garbodor.nameJa,'ダストダス','A3-114 print identity');
  assert.equal(garbodor.hp,120,'A3-114 HP');
  assert.equal(garbodor.typeJa,'悪','A3-114 Dark type');
  assert.equal(garbodor.stageJa,'1進化','A3-114 Stage 1');
  assert.equal(garbodor.nationalDexNumber,569,'A3-114 Pokédex number');
  assert.equal(garbodor.weaknessText,'闘','A3-114 Fighting Weakness');
  assert.equal(garbodor.weaknessValue,'+20','A3-114 Weakness modifier');
  assert.equal(garbodor.retreatCost,3,'A3-114 Retreat Cost');
  assert.deepEqual(garbodor.retreatEnergyIcons,['無','無','無'],'A3-114 Retreat icons');
  assert.deepEqual(
    [garbodor.attacks[0].name,garbodor.attacks[0].damage,garbodor.attacks[0].cost,garbodor.attacks[0].effect],
    ['どくのいき','70',{'悪':2,'無':1},'相手のバトルポケモンをどくにする。'],
    'A3-114 exact attack fields'
  );
  const mareanie=details['A3-115'];
  assert.equal(mareanie.nameJa,'ヒドイデ','A3-115 print identity');
  assert.equal(mareanie.hp,70,'A3-115 HP');
  assert.equal(mareanie.typeJa,'悪','A3-115 Dark type');
  assert.equal(mareanie.stageJa,'たね','A3-115 Basic stage');
  assert.equal(mareanie.nationalDexNumber,747,'A3-115 Pokédex number');
  assert.equal(mareanie.weaknessText,'闘','A3-115 Fighting Weakness');
  assert.equal(mareanie.weaknessValue,'+20','A3-115 Weakness modifier');
  assert.equal(mareanie.retreatCost,2,'A3-115 Retreat Cost');
  assert.deepEqual(mareanie.retreatEnergyIcons,['無','無'],'A3-115 Retreat icons');
  assert.deepEqual(
    [mareanie.attacks[0].name,mareanie.attacks[0].damage,mareanie.attacks[0].cost,mareanie.attacks[0].effect],
    ['つきさす','20',{'悪':1},''],
    'A3-115 exact attack fields'
  );
  const toxapex=details['A3-116'];
  assert.equal(toxapex.nameJa,'ドヒドイデ','A3-116 print identity');
  assert.equal(toxapex.hp,110,'A3-116 HP');
  assert.equal(toxapex.typeJa,'悪','A3-116 Dark type');
  assert.equal(toxapex.stageJa,'1進化','A3-116 Stage 1');
  assert.equal(toxapex.nationalDexNumber,748,'A3-116 Pokédex number');
  assert.equal(toxapex.weaknessText,'闘','A3-116 Fighting Weakness');
  assert.equal(toxapex.weaknessValue,'+20','A3-116 Weakness modifier');
  assert.equal(toxapex.retreatCost,2,'A3-116 Retreat Cost');
  assert.deepEqual(toxapex.retreatEnergyIcons,['無','無'],'A3-116 Retreat icons');
  assert.deepEqual(
    [toxapex.attacks[0].name,toxapex.attacks[0].damage,toxapex.attacks[0].cost,toxapex.attacks[0].effect],
    ['とげキャノン','20x',{'悪':1},'コインを4回投げ、オモテの数×20ダメージ。'],
    'A3-116 exact attack fields'
  );

  const alolanDiglett=details['A3-117'];
  assert.equal(alolanDiglett.nameJa,'アローラディグダ','A3-117 print identity');
  assert.equal(alolanDiglett.hp,50,'A3-117 HP');
  assert.equal(alolanDiglett.typeJa,'鋼','A3-117 Steel type');
  assert.equal(alolanDiglett.stageJa,'たね','A3-117 Basic stage');
  assert.equal(alolanDiglett.nationalDexNumber,50,'A3-117 Pokédex number');
  assert.equal(alolanDiglett.weaknessText,'炎','A3-117 Fire Weakness');
  assert.equal(alolanDiglett.weaknessValue,'+20','A3-117 Weakness modifier');
  assert.equal(alolanDiglett.retreatCost,1,'A3-117 Retreat Cost');
  assert.deepEqual(alolanDiglett.retreatEnergyIcons,['無'],'A3-117 Retreat icon');
  assert.deepEqual(
    [alolanDiglett.attacks[0].name,alolanDiglett.attacks[0].damage,alolanDiglett.attacks[0].cost,alolanDiglett.attacks[0].effect],
    ['ずつき','20',{'鋼':1},''],
    'A3-117 exact attack fields'
  );
  const alolanDugtrio=details['A3-118'];
  assert.equal(alolanDugtrio.nameJa,'アローラダグトリオ','A3-118 print identity');
  assert.equal(alolanDugtrio.hp,90,'A3-118 HP');
  assert.equal(alolanDugtrio.typeJa,'鋼','A3-118 Steel type');
  assert.equal(alolanDugtrio.stageJa,'1進化','A3-118 Stage 1');
  assert.equal(alolanDugtrio.nationalDexNumber,51,'A3-118 Pokédex number');
  assert.equal(alolanDugtrio.weaknessText,'炎','A3-118 Fire Weakness');
  assert.equal(alolanDugtrio.weaknessValue,'+20','A3-118 Weakness modifier');
  assert.equal(alolanDugtrio.retreatCost,1,'A3-118 Retreat Cost');
  assert.deepEqual(alolanDugtrio.retreatEnergyIcons,['無'],'A3-118 Retreat icon');
  assert.deepEqual(
    [alolanDugtrio.attacks[0].name,alolanDugtrio.attacks[0].damage,alolanDugtrio.attacks[0].cost,alolanDugtrio.attacks[0].effect],
    ['アイアンヘッド','70x',{'鋼':2},'ウラが出るまでコインを投げ、オモテの数×70ダメージ。'],
    'A3-118 exact attack fields'
  );
  const excadrill=details['A3-119'];
  assert.equal(excadrill.nameJa,'ドリュウズ','A3-119 print identity');
  assert.equal(excadrill.hp,110,'A3-119 HP');
  assert.equal(excadrill.typeJa,'鋼','A3-119 Steel type');
  assert.equal(excadrill.stageJa,'1進化','A3-119 Stage 1');
  assert.equal(excadrill.nationalDexNumber,530,'A3-119 Pokédex number');
  assert.equal(excadrill.weaknessText,'炎','A3-119 Fire Weakness');
  assert.equal(excadrill.weaknessValue,'+20','A3-119 Weakness modifier');
  assert.equal(excadrill.retreatCost,3,'A3-119 Retreat Cost');
  assert.deepEqual(excadrill.retreatEnergyIcons,['無','無','無'],'A3-119 Retreat icons');
  assert.deepEqual(
    [excadrill.attacks[0].name,excadrill.attacks[0].damage,excadrill.attacks[0].cost,excadrill.attacks[0].effect],
    ['きりさく','50',{'鋼':1},''],
    'A3-119 exact attack fields'
  );
  const escavalier=details['A3-120'];
  assert.equal(escavalier.nameJa,'シュバルゴ','A3-120 print identity');
  assert.equal(escavalier.hp,110,'A3-120 HP');
  assert.equal(escavalier.typeJa,'鋼','A3-120 Steel type');
  assert.equal(escavalier.stageJa,'1進化','A3-120 Stage 1');
  assert.equal(escavalier.nationalDexNumber,589,'A3-120 Pokédex number');
  assert.equal(escavalier.weaknessText,'炎','A3-120 Fire Weakness');
  assert.equal(escavalier.weaknessValue,'+20','A3-120 Weakness modifier');
  assert.equal(escavalier.retreatCost,3,'A3-120 Retreat Cost');
  assert.deepEqual(escavalier.retreatEnergyIcons,['無','無','無'],'A3-120 Retreat icons');
  assert.deepEqual(
    [escavalier.attacks[0].name,escavalier.attacks[0].damage,escavalier.attacks[0].cost,escavalier.attacks[0].effect],
    ['ロングスピア','30',{'鋼':1},'相手のベンチポケモン1匹にも20ダメージ。'],
    'A3-120 exact attack fields'
  );

  const klefki=details['A3-121'];
  assert.equal(klefki.nameJa,'クレッフィ','A3-121 print identity');
  assert.equal(klefki.hp,70,'A3-121 HP');
  assert.equal(klefki.typeJa,'鋼','A3-121 Steel type');
  assert.equal(klefki.stageJa,'たね','A3-121 Basic stage');
  assert.equal(klefki.nationalDexNumber,707,'A3-121 Pokédex number');
  assert.equal(klefki.weaknessText,'炎','A3-121 Fire Weakness');
  assert.equal(klefki.weaknessValue,'+20','A3-121 Weakness modifier');
  assert.equal(klefki.retreatCost,1,'A3-121 Retreat Cost');
  assert.deepEqual(klefki.retreatEnergyIcons,['無'],'A3-121 Retreat icon');
  assert.deepEqual(
    [klefki.attacks[0].name,klefki.attacks[0].damage,klefki.attacks[0].cost,klefki.attacks[0].effect],
    ['アンロック','10',{'鋼':1},'自分の山札を1枚引く。'],
    'A3-121 exact attack fields'
  );
  const solgaleo=details['A3-122'];
  assert.equal(solgaleo.nameJa,'ソルガレオex','A3-122 print identity');
  assert.equal(solgaleo.hp,180,'A3-122 HP');
  assert.equal(solgaleo.typeJa,'鋼','A3-122 Steel type');
  assert.equal(solgaleo.stageJa,'2進化','A3-122 Stage 2');
  assert.equal(solgaleo.nationalDexNumber,791,'A3-122 Pokédex number');
  assert.equal(solgaleo.weaknessText,'炎','A3-122 Fire Weakness');
  assert.equal(solgaleo.weaknessValue,'+20','A3-122 Weakness modifier');
  assert.equal(solgaleo.retreatCost,2,'A3-122 Retreat Cost');
  assert.deepEqual(solgaleo.retreatEnergyIcons,['無','無'],'A3-122 Retreat icons');
  assert.deepEqual(solgaleo.abilities,[{
    name:'ライジングロード',
    effect:'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'
  }],'A3-122 exact Ability text');
  assert.deepEqual(
    [solgaleo.attacks[0].name,solgaleo.attacks[0].damage,solgaleo.attacks[0].cost,solgaleo.attacks[0].effect],
    ['ソルブレイク','120',{'鋼':2},'このポケモンにも10ダメージ。'],
    'A3-122 exact attack fields'
  );
  const magearna=details['A3-123'];
  assert.equal(magearna.nameJa,'マギアナ','A3-123 print identity');
  assert.equal(magearna.hp,90,'A3-123 HP');
  assert.equal(magearna.typeJa,'鋼','A3-123 Steel type');
  assert.equal(magearna.stageJa,'たね','A3-123 Basic stage');
  assert.equal(magearna.nationalDexNumber,801,'A3-123 Pokédex number');
  assert.equal(magearna.weaknessText,'炎','A3-123 Fire Weakness');
  assert.equal(magearna.weaknessValue,'+20','A3-123 Weakness modifier');
  assert.equal(magearna.retreatCost,1,'A3-123 Retreat Cost');
  assert.deepEqual(magearna.retreatEnergyIcons,['無'],'A3-123 Retreat icon');
  assert.deepEqual(
    [magearna.attacks[0].name,magearna.attacks[0].damage,magearna.attacks[0].cost,magearna.attacks[0].effect],
    ['シルバーカノン','40+',{'鋼':2},'相手のバトルポケモンが特性を持っているなら、40ダメージ追加。'],
    'A3-123 exact attack fields'
  );
  const drampa=details['A3-124'];
  assert.equal(drampa.nameJa,'ジジーロン','A3-124 print identity');
  assert.equal(drampa.hp,100,'A3-124 HP');
  assert.equal(drampa.typeJa,'ドラゴン','A3-124 Dragon type');
  assert.equal(drampa.stageJa,'たね','A3-124 Basic stage');
  assert.equal(drampa.nationalDexNumber,780,'A3-124 Pokédex number');
  assert.equal(drampa.weaknessText,'—','A3-124 no Weakness');
  assert.equal(drampa.retreatCost,2,'A3-124 Retreat Cost');
  assert.deepEqual(drampa.retreatEnergyIcons,['無','無'],'A3-124 Retreat icons');
  assert.deepEqual(
    [drampa.attacks[0].name,drampa.attacks[0].damage,drampa.attacks[0].cost,drampa.attacks[0].effect],
    ['ぎゃくじょう','20+',{'無':2},'自分のベンチポケモンがダメージを受けているなら、50ダメージ追加。'],
    'A3-124 exact attack fields'
  );

  const jangmoO=details['A3-125'];
  assert.equal(jangmoO.nameJa,'ジャラコ','A3-125 print identity');
  assert.equal(jangmoO.hp,60,'A3-125 HP');
  assert.equal(jangmoO.typeJa,'ドラゴン','A3-125 Dragon type');
  assert.equal(jangmoO.stageJa,'たね','A3-125 Basic stage');
  assert.equal(jangmoO.nationalDexNumber,782,'A3-125 Pokédex number');
  assert.equal(jangmoO.weaknessText,'—','A3-125 no Weakness');
  assert.equal(jangmoO.retreatCost,1,'A3-125 Retreat Cost');
  assert.deepEqual(jangmoO.retreatEnergyIcons,['無'],'A3-125 Retreat icon');
  assert.deepEqual(
    [jangmoO.attacks[0].name,jangmoO.attacks[0].damage,jangmoO.attacks[0].cost,jangmoO.attacks[0].effect],
    ['ずつき','20',{'無':1},''],
    'A3-125 exact attack fields'
  );
  const hakamoO=details['A3-126'];
  assert.equal(hakamoO.nameJa,'ジャランゴ','A3-126 print identity');
  assert.equal(hakamoO.hp,100,'A3-126 HP');
  assert.equal(hakamoO.typeJa,'ドラゴン','A3-126 Dragon type');
  assert.equal(hakamoO.stageJa,'1進化','A3-126 Stage 1');
  assert.equal(hakamoO.nationalDexNumber,783,'A3-126 Pokédex number');
  assert.equal(hakamoO.weaknessText,'—','A3-126 no Weakness');
  assert.equal(hakamoO.retreatCost,2,'A3-126 Retreat Cost');
  assert.deepEqual(hakamoO.retreatEnergyIcons,['無','無'],'A3-126 Retreat icons');
  assert.deepEqual(
    [hakamoO.attacks[0].name,hakamoO.attacks[0].damage,hakamoO.attacks[0].cost,hakamoO.attacks[0].effect],
    ['ドラゴンクロー','60',{'雷':1,'闘':1},''],
    'A3-126 exact attack fields'
  );
  const kommoO=details['A3-127'];
  assert.equal(kommoO.nameJa,'ジャラランガ','A3-127 print identity');
  assert.equal(kommoO.hp,150,'A3-127 HP');
  assert.equal(kommoO.typeJa,'ドラゴン','A3-127 Dragon type');
  assert.equal(kommoO.stageJa,'2進化','A3-127 Stage 2');
  assert.equal(kommoO.nationalDexNumber,784,'A3-127 Pokédex number');
  assert.equal(kommoO.weaknessText,'—','A3-127 no Weakness');
  assert.equal(kommoO.retreatCost,2,'A3-127 Retreat Cost');
  assert.deepEqual(kommoO.retreatEnergyIcons,['無','無'],'A3-127 Retreat icons');
  assert.deepEqual(
    [kommoO.attacks[0].name,kommoO.attacks[0].damage,kommoO.attacks[0].cost,kommoO.attacks[0].effect],
    ['スケイルノイズ','130',{'雷':1,'闘':1},'次の相手の番、このポケモンが受けるワザのダメージを+30する。'],
    'A3-127 exact attack fields'
  );
  const tauros=details['A3-128'];
  assert.equal(tauros.nameJa,'ケンタロス','A3-128 print identity');
  assert.equal(tauros.hp,100,'A3-128 HP');
  assert.equal(tauros.typeJa,'無色','A3-128 Colorless type');
  assert.equal(tauros.stageJa,'たね','A3-128 Basic stage');
  assert.equal(tauros.nationalDexNumber,128,'A3-128 Pokédex number');
  assert.equal(tauros.weaknessText,'闘','A3-128 Fighting Weakness');
  assert.equal(tauros.weaknessValue,'+20','A3-128 Weakness modifier');
  assert.equal(tauros.retreatCost,2,'A3-128 Retreat Cost');
  assert.deepEqual(tauros.retreatEnergyIcons,['無','無'],'A3-128 Retreat icons');
  assert.deepEqual(
    [tauros.attacks[0].name,tauros.attacks[0].damage,tauros.attacks[0].cost,tauros.attacks[0].effect],
    ['つきあげる','50+',{'無':3},'コインを1回投げオモテなら、50ダメージ追加。'],
    'A3-128 exact attack fields'
  );

  const skitty=details['A3-129'];
  assert.equal(skitty.nameJa,'エネコ','A3-129 print identity');
  assert.equal(skitty.hp,60,'A3-129 HP');
  assert.equal(skitty.typeJa,'無色','A3-129 Colorless type');
  assert.equal(skitty.stageJa,'たね','A3-129 Basic stage');
  assert.equal(skitty.nationalDexNumber,300,'A3-129 Pokédex number');
  assert.equal(skitty.weaknessText,'闘','A3-129 Fighting Weakness');
  assert.equal(skitty.weaknessValue,'+20','A3-129 Weakness modifier');
  assert.equal(skitty.retreatCost,1,'A3-129 Retreat Cost');
  assert.deepEqual(skitty.retreatEnergyIcons,['無'],'A3-129 Retreat icon');
  assert.deepEqual(
    [skitty.attacks[0].name,skitty.attacks[0].damage,skitty.attacks[0].cost,skitty.attacks[0].effect],
    ['たいあたり','20',{'無':1},''],
    'A3-129 exact attack fields'
  );
  const delcatty=details['A3-130'];
  assert.equal(delcatty.nameJa,'エネコロロ','A3-130 print identity');
  assert.equal(delcatty.hp,90,'A3-130 HP');
  assert.equal(delcatty.typeJa,'無色','A3-130 Colorless type');
  assert.equal(delcatty.stageJa,'1進化','A3-130 Stage 1');
  assert.equal(delcatty.nationalDexNumber,301,'A3-130 Pokédex number');
  assert.equal(delcatty.weaknessText,'闘','A3-130 Fighting Weakness');
  assert.equal(delcatty.weaknessValue,'+20','A3-130 Weakness modifier');
  assert.equal(delcatty.retreatCost,1,'A3-130 Retreat Cost');
  assert.deepEqual(delcatty.retreatEnergyIcons,['無'],'A3-130 Retreat icon');
  assert.deepEqual(
    [delcatty.attacks[0].name,delcatty.attacks[0].damage,delcatty.attacks[0].cost,delcatty.attacks[0].effect],
    ['エネアシスト','30',{'無':1},'自分のエネルギーゾーンから無色エネルギーを1個出し、ベンチポケモンにつける。'],
    'A3-130 exact Energy acceleration attack fields'
  );
  const fletchling=details['A3-131'];
  assert.equal(fletchling.nameJa,'ヤヤコマ','A3-131 print identity');
  assert.equal(fletchling.hp,50,'A3-131 HP');
  assert.equal(fletchling.typeJa,'無色','A3-131 Colorless type');
  assert.equal(fletchling.stageJa,'たね','A3-131 Basic stage');
  assert.equal(fletchling.nationalDexNumber,661,'A3-131 Pokédex number');
  assert.equal(fletchling.weaknessText,'雷','A3-131 Lightning Weakness');
  assert.equal(fletchling.weaknessValue,'+20','A3-131 Weakness modifier');
  assert.equal(fletchling.retreatCost,1,'A3-131 Retreat Cost');
  assert.deepEqual(fletchling.retreatEnergyIcons,['無'],'A3-131 Retreat icon');
  assert.deepEqual(
    [fletchling.attacks[0].name,fletchling.attacks[0].damage,fletchling.attacks[0].cost,fletchling.attacks[0].effect],
    ['はばたく','20',{'無':1},''],
    'A3-131 exact attack fields'
  );
  const hawlucha=details['A3-132'];
  assert.equal(hawlucha.nameJa,'ルチャブル','A3-132 print identity');
  assert.equal(hawlucha.hp,80,'A3-132 HP');
  assert.equal(hawlucha.typeJa,'無色','A3-132 Colorless type');
  assert.equal(hawlucha.stageJa,'たね','A3-132 Basic stage');
  assert.equal(hawlucha.nationalDexNumber,701,'A3-132 Pokédex number');
  assert.equal(hawlucha.weaknessText,'雷','A3-132 Lightning Weakness');
  assert.equal(hawlucha.weaknessValue,'+20','A3-132 Weakness modifier');
  assert.equal(hawlucha.retreatCost,1,'A3-132 Retreat Cost');
  assert.deepEqual(hawlucha.retreatEnergyIcons,['無'],'A3-132 Retreat icon');
  assert.deepEqual(
    [hawlucha.attacks[0].name,hawlucha.attacks[0].damage,hawlucha.attacks[0].cost,hawlucha.attacks[0].effect],
    ['せいぎのプレス','20+',{'無':1},'相手のバトルポケモンが悪ポケモンなら、30ダメージ追加。'],
    'A3-132 exact attack fields'
  );

  const pikipek=details['A3-133'];
  assert.equal(pikipek.nameJa,'ツツケラ','A3-133 print identity');
  assert.equal(pikipek.hp,50,'A3-133 HP');
  assert.equal(pikipek.typeJa,'無色','A3-133 Colorless type');
  assert.equal(pikipek.stageJa,'たね','A3-133 Basic stage');
  assert.equal(pikipek.nationalDexNumber,731,'A3-133 Pokédex number');
  assert.equal(pikipek.weaknessText,'雷','A3-133 Lightning Weakness');
  assert.equal(pikipek.weaknessValue,'+20','A3-133 Weakness modifier');
  assert.equal(pikipek.retreatCost,1,'A3-133 Retreat Cost');
  assert.deepEqual(pikipek.retreatEnergyIcons,['無'],'A3-133 Retreat icon');
  assert.deepEqual(
    [pikipek.attacks[0].name,pikipek.attacks[0].damage,pikipek.attacks[0].cost,pikipek.attacks[0].effect],
    ['つつく','20',{'無':1},''],
    'A3-133 exact attack fields'
  );
  const trumbeak=details['A3-134'];
  assert.equal(trumbeak.nameJa,'ケララッパ','A3-134 print identity');
  assert.equal(trumbeak.hp,80,'A3-134 HP');
  assert.equal(trumbeak.typeJa,'無色','A3-134 Colorless type');
  assert.equal(trumbeak.stageJa,'1進化','A3-134 Stage 1');
  assert.equal(trumbeak.nationalDexNumber,732,'A3-134 Pokédex number');
  assert.equal(trumbeak.weaknessText,'雷','A3-134 Lightning Weakness');
  assert.equal(trumbeak.weaknessValue,'+20','A3-134 Weakness modifier');
  assert.equal(trumbeak.retreatCost,1,'A3-134 Retreat Cost');
  assert.deepEqual(trumbeak.retreatEnergyIcons,['無'],'A3-134 Retreat icon');
  assert.deepEqual(
    [trumbeak.attacks[0].name,trumbeak.attacks[0].damage,trumbeak.attacks[0].cost,trumbeak.attacks[0].effect],
    ['かっくう','30',{'無':1},''],
    'A3-134 exact attack fields'
  );
  const toucannon=details['A3-135'];
  assert.equal(toucannon.nameJa,'ドデカバシ','A3-135 print identity');
  assert.equal(toucannon.hp,140,'A3-135 HP');
  assert.equal(toucannon.typeJa,'無色','A3-135 Colorless type');
  assert.equal(toucannon.stageJa,'2進化','A3-135 Stage 2');
  assert.equal(toucannon.nationalDexNumber,733,'A3-135 Pokédex number');
  assert.equal(toucannon.weaknessText,'雷','A3-135 Lightning Weakness');
  assert.equal(toucannon.weaknessValue,'+20','A3-135 Weakness modifier');
  assert.equal(toucannon.retreatCost,2,'A3-135 Retreat Cost');
  assert.deepEqual(toucannon.retreatEnergyIcons,['無','無'],'A3-135 Retreat icons');
  assert.deepEqual(
    [toucannon.attacks[0].name,toucannon.attacks[0].damage,toucannon.attacks[0].cost,toucannon.attacks[0].effect],
    ['ドリルくちばし','70',{'無':1},''],
    'A3-135 exact attack fields'
  );
  const yungoos=details['A3-136'];
  assert.equal(yungoos.nameJa,'ヤングース','A3-136 print identity');
  assert.equal(yungoos.hp,60,'A3-136 HP');
  assert.equal(yungoos.typeJa,'無色','A3-136 Colorless type');
  assert.equal(yungoos.stageJa,'たね','A3-136 Basic stage');
  assert.equal(yungoos.nationalDexNumber,734,'A3-136 Pokédex number');
  assert.equal(yungoos.weaknessText,'闘','A3-136 Fighting Weakness');
  assert.equal(yungoos.weaknessValue,'+20','A3-136 Weakness modifier');
  assert.equal(yungoos.retreatCost,1,'A3-136 Retreat Cost');
  assert.deepEqual(yungoos.retreatEnergyIcons,['無'],'A3-136 Retreat icon');
  assert.deepEqual(
    [yungoos.attacks[0].name,yungoos.attacks[0].damage,yungoos.attacks[0].cost,yungoos.attacks[0].effect],
    ['たいあたり','20',{'無':1},''],
    'A3-136 exact attack fields'
  );

  const gumshoos=details['A3-137'];
  assert.equal(gumshoos.nameJa,'デカグース','A3-137 print identity');
  assert.equal(gumshoos.hp,100,'A3-137 HP');
  assert.equal(gumshoos.typeJa,'無色','A3-137 Colorless type');
  assert.equal(gumshoos.stageJa,'1進化','A3-137 Stage 1');
  assert.equal(gumshoos.nationalDexNumber,735,'A3-137 Pokédex number');
  assert.equal(gumshoos.weaknessText,'闘','A3-137 Fighting Weakness');
  assert.equal(gumshoos.weaknessValue,'+20','A3-137 Weakness modifier');
  assert.equal(gumshoos.retreatCost,1,'A3-137 Retreat Cost');
  assert.deepEqual(gumshoos.retreatEnergyIcons,['無'],'A3-137 Retreat icon');
  assert.deepEqual(
    [gumshoos.attacks[0].name,gumshoos.attacks[0].damage,gumshoos.attacks[0].cost,gumshoos.attacks[0].effect],
    ['ヘッドバング','50',{'無':2},''],
    'A3-137 exact attack fields'
  );
  const stufful=details['A3-138'];
  assert.equal(stufful.nameJa,'ヌイコグマ','A3-138 print identity');
  assert.equal(stufful.hp,70,'A3-138 HP');
  assert.equal(stufful.typeJa,'無色','A3-138 Colorless type');
  assert.equal(stufful.stageJa,'たね','A3-138 Basic stage');
  assert.equal(stufful.nationalDexNumber,759,'A3-138 Pokédex number');
  assert.equal(stufful.weaknessText,'闘','A3-138 Fighting Weakness');
  assert.equal(stufful.weaknessValue,'+20','A3-138 Weakness modifier');
  assert.equal(stufful.retreatCost,2,'A3-138 Retreat Cost');
  assert.deepEqual(stufful.retreatEnergyIcons,['無','無'],'A3-138 Retreat icons');
  assert.deepEqual(
    [stufful.attacks[0].name,stufful.attacks[0].damage,stufful.attacks[0].cost,stufful.attacks[0].effect],
    ['ぶちかます','60',{'無':3},''],
    'A3-138 exact attack fields'
  );
  const bewear=details['A3-139'];
  assert.equal(bewear.nameJa,'キテルグマ','A3-139 print identity');
  assert.equal(bewear.hp,130,'A3-139 HP');
  assert.equal(bewear.typeJa,'無色','A3-139 Colorless type');
  assert.equal(bewear.stageJa,'1進化','A3-139 Stage 1');
  assert.equal(bewear.nationalDexNumber,760,'A3-139 Pokédex number');
  assert.equal(bewear.weaknessText,'闘','A3-139 Fighting Weakness');
  assert.equal(bewear.weaknessValue,'+20','A3-139 Weakness modifier');
  assert.equal(bewear.retreatCost,3,'A3-139 Retreat Cost');
  assert.deepEqual(bewear.retreatEnergyIcons,['無','無','無'],'A3-139 Retreat icons');
  assert.deepEqual(
    [bewear.attacks[0].name,bewear.attacks[0].damage,bewear.attacks[0].cost,bewear.attacks[0].effect],
    ['あばれまわる','130',{'無':4},'このポケモンをこんらんにする。'],
    'A3-139 exact attack fields'
  );
  const oranguru=details['A3-140'];
  assert.equal(oranguru.nameJa,'ヤレユータン','A3-140 print identity');
  assert.equal(oranguru.hp,100,'A3-140 HP');
  assert.equal(oranguru.typeJa,'無色','A3-140 Colorless type');
  assert.equal(oranguru.stageJa,'たね','A3-140 Basic stage');
  assert.equal(oranguru.nationalDexNumber,765,'A3-140 Pokédex number');
  assert.equal(oranguru.weaknessText,'闘','A3-140 Fighting Weakness');
  assert.equal(oranguru.weaknessValue,'+20','A3-140 Weakness modifier');
  assert.equal(oranguru.retreatCost,2,'A3-140 Retreat Cost');
  assert.deepEqual(oranguru.retreatEnergyIcons,['無','無'],'A3-140 Retreat icons');
  assert.deepEqual(
    [oranguru.attacks[0].name,oranguru.attacks[0].damage,oranguru.attacks[0].cost,oranguru.attacks[0].effect],
    ['さるのわな','40',{'無':2},'次の相手の番、このワザを受けたポケモンの、ワザを使うためのエネルギーとにげるためのエネルギーを、無色エネルギー1個ぶん多くする。'],
    'A3-140 exact attack fields'
  );

  const komala=details['A3-141'];
  assert.equal(komala.nameJa,'ネッコアラ','A3-141 print identity');
  assert.equal(komala.hp,90,'A3-141 HP');
  assert.equal(komala.typeJa,'無色','A3-141 Colorless type');
  assert.equal(komala.stageJa,'たね','A3-141 Basic stage');
  assert.equal(komala.nationalDexNumber,775,'A3-141 Pokédex number');
  assert.equal(komala.weaknessText,'闘','A3-141 Fighting Weakness');
  assert.equal(komala.weaknessValue,'+20','A3-141 Weakness modifier');
  assert.equal(komala.retreatCost,2,'A3-141 Retreat Cost');
  assert.deepEqual(komala.retreatEnergyIcons,['無','無'],'A3-141 Retreat icons');
  assert.deepEqual(komala.abilities,[{
    name:'ぜったいねむり',
    effect:'このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。'
  }],'A3-141 exact Ability text');
  assert.deepEqual(
    [komala.attacks[0].name,komala.attacks[0].damage,komala.attacks[0].cost,komala.attacks[0].effect],
    ['ころがりタックル','70',{'無':2},''],
    'A3-141 exact attack fields'
  );

  const tsareena=details['A3-158'];
  assert.equal(tsareena.nameJa,'アマージョ','A3-158 print identity');
  assert.equal(tsareena.hp,130,'A3-158 HP');
  assert.equal(tsareena.typeJa,'草','A3-158 Grass type');
  assert.equal(tsareena.stageJa,'2進化','A3-158 Stage 2');
  assert.equal(tsareena.nationalDexNumber,763,'A3-158 Pokédex number');
  assert.equal(tsareena.weaknessText,'炎','A3-158 Fire Weakness');
  assert.equal(tsareena.weaknessValue,'+20','A3-158 Weakness modifier');
  assert.equal(tsareena.retreatCost,2,'A3-158 Retreat Cost');
  assert.deepEqual(tsareena.retreatEnergyIcons,['無','無'],'A3-158 Retreat icons');
  assert.deepEqual(
    [tsareena.attacks[0].name,tsareena.attacks[0].damage,tsareena.attacks[0].cost,tsareena.attacks[0].effect],
    ['さんれんきゃく','50x',{'草':1},'コインを3回投げ、オモテの数×50ダメージ。'],
    'A3-158 exact attack fields'
  );
  const tapuBulu=details['A3-159'];
  assert.equal(tapuBulu.nameJa,'カプ・ブルル','A3-159 print identity');
  assert.equal(tapuBulu.hp,120,'A3-159 HP');
  assert.equal(tapuBulu.typeJa,'草','A3-159 Grass type');
  assert.equal(tapuBulu.stageJa,'たね','A3-159 Basic stage');
  assert.equal(tapuBulu.nationalDexNumber,787,'A3-159 Pokédex number');
  assert.equal(tapuBulu.weaknessText,'炎','A3-159 Fire Weakness');
  assert.equal(tapuBulu.weaknessValue,'+20','A3-159 Weakness modifier');
  assert.equal(tapuBulu.retreatCost,2,'A3-159 Retreat Cost');
  assert.deepEqual(tapuBulu.retreatEnergyIcons,['無','無'],'A3-159 Retreat icons');
  assert.deepEqual(
    [tapuBulu.attacks[0].name,tapuBulu.attacks[0].damage,tapuBulu.attacks[0].cost,tapuBulu.attacks[0].effect],
    ['めりこみタックル','100',{'草':2,'無':1},'コインを1回投げウラなら、このポケモンにも20ダメージ。'],
    'A3-159 exact attack fields'
  );
  const oricorio=details['A3-165'];
  assert.equal(oricorio.nameJa,'オドリドリ','A3-165 print identity');
  assert.equal(oricorio.hp,70,'A3-165 HP');
  assert.equal(oricorio.typeJa,'雷','A3-165 Lightning type');
  assert.equal(oricorio.stageJa,'たね','A3-165 Basic stage');
  assert.equal(oricorio.nationalDexNumber,741,'A3-165 Pokédex number');
  assert.equal(oricorio.weaknessText,'闘','A3-165 Fighting Weakness');
  assert.equal(oricorio.weaknessValue,'+20','A3-165 Weakness modifier');
  assert.equal(oricorio.retreatCost,1,'A3-165 Retreat Cost');
  assert.deepEqual(oricorio.retreatEnergyIcons,['無'],'A3-165 Retreat icon');
  assert.deepEqual(oricorio.abilities,[{
    name:'しんぴのまもり',
    effect:'このポケモンは、相手の「ポケモンex」からワザのダメージを受けない。'
  }],'A3-165 exact Ability text');
  assert.deepEqual(
    [oricorio.attacks[0].name,oricorio.attacks[0].damage,oricorio.attacks[0].cost,oricorio.attacks[0].effect],
    ['パチパチ','50',{'雷':1,'無':1},''],
    'A3-165 exact attack fields'
  );
  const tapuKoko=details['A3-166'];
  assert.equal(tapuKoko.nameJa,'カプ・コケコ','A3-166 print identity');
  assert.equal(tapuKoko.hp,100,'A3-166 HP');
  assert.equal(tapuKoko.typeJa,'雷','A3-166 Lightning type');
  assert.equal(tapuKoko.stageJa,'たね','A3-166 Basic stage');
  assert.equal(tapuKoko.nationalDexNumber,785,'A3-166 Pokédex number');
  assert.equal(tapuKoko.weaknessText,'闘','A3-166 Fighting Weakness');
  assert.equal(tapuKoko.weaknessValue,'+20','A3-166 Weakness modifier');
  assert.equal(tapuKoko.retreatCost,1,'A3-166 Retreat Cost');
  assert.deepEqual(tapuKoko.retreatEnergyIcons,['無'],'A3-166 Retreat icon');
  assert.deepEqual(
    [tapuKoko.attacks[0].name,tapuKoko.attacks[0].damage,tapuKoko.attacks[0].cost,tapuKoko.attacks[0].effect],
    ['ボルトチェンジ','70',{'雷':3},'このポケモンをベンチの雷ポケモンと入れ替える。'],
    'A3-166 exact attack fields'
  );

  const cutiefly=details['A3-167'];
  assert.equal(cutiefly.nameJa,'アブリー','A3-167 print identity');
  assert.equal(cutiefly.hp,30,'A3-167 HP');
  assert.equal(cutiefly.typeJa,'超','A3-167 Psychic type');
  assert.equal(cutiefly.stageJa,'たね','A3-167 Basic stage');
  assert.equal(cutiefly.nationalDexNumber,742,'A3-167 Pokédex number');
  assert.equal(cutiefly.weaknessText,'鋼','A3-167 Steel Weakness');
  assert.equal(cutiefly.weaknessValue,'+20','A3-167 Weakness modifier');
  assert.equal(cutiefly.retreatCost,0,'A3-167 Retreat Cost');
  assert.deepEqual(cutiefly.retreatEnergyIcons,[],'A3-167 zero Retreat icons');
  assert.deepEqual(
    [cutiefly.attacks[0].name,cutiefly.attacks[0].damage,cutiefly.attacks[0].cost,cutiefly.attacks[0].effect],
    ['はばたく','10',{'無':1},''],
    'A3-167 exact attack fields'
  );
  const comfey=details['A3-168'];
  assert.equal(comfey.nameJa,'キュワワー','A3-168 print identity');
  assert.equal(comfey.hp,70,'A3-168 HP');
  assert.equal(comfey.typeJa,'超','A3-168 Psychic type');
  assert.equal(comfey.stageJa,'たね','A3-168 Basic stage');
  assert.equal(comfey.nationalDexNumber,764,'A3-168 Pokédex number');
  assert.equal(comfey.weaknessText,'鋼','A3-168 Steel Weakness');
  assert.equal(comfey.weaknessValue,'+20','A3-168 Weakness modifier');
  assert.equal(comfey.retreatCost,1,'A3-168 Retreat Cost');
  assert.deepEqual(comfey.retreatEnergyIcons,['無'],'A3-168 Retreat icon');
  assert.deepEqual(comfey.abilities,[{
    name:'フラワーガード',
    effect:'このポケモンがいるかぎり、超エネルギーがついている自分のポケモン全員は、特殊状態にならず、受けている特殊状態は、すべて回復。'
  }],'A3-168 exact Ability text');
  assert.deepEqual(
    [comfey.attacks[0].name,comfey.attacks[0].damage,comfey.attacks[0].cost,comfey.attacks[0].effect],
    ['かいてんアタック','30',{'超':1,'無':1},''],
    'A3-168 exact attack fields'
  );
  const sandygast=details['A3-169'];
  assert.equal(sandygast.nameJa,'スナバァ','A3-169 print identity');
  assert.equal(sandygast.hp,80,'A3-169 HP');
  assert.equal(sandygast.typeJa,'超','A3-169 Psychic type');
  assert.equal(sandygast.stageJa,'たね','A3-169 Basic stage');
  assert.equal(sandygast.nationalDexNumber,769,'A3-169 Pokédex number');
  assert.equal(sandygast.weaknessText,'悪','A3-169 Darkness Weakness');
  assert.equal(sandygast.weaknessValue,'+20','A3-169 Weakness modifier');
  assert.equal(sandygast.retreatCost,2,'A3-169 Retreat Cost');
  assert.deepEqual(sandygast.retreatEnergyIcons,['無','無'],'A3-169 Retreat icons');
  assert.deepEqual(
    [sandygast.attacks[0].name,sandygast.attacks[0].damage,sandygast.attacks[0].cost,sandygast.attacks[0].effect],
    ['しんどう','30',{'超':1,'無':1},''],
    'A3-169 exact attack fields'
  );
  const rockruff=details['A3-172'];
  assert.equal(rockruff.nameJa,'イワンコ','A3-172 print identity');
  assert.equal(rockruff.hp,60,'A3-172 HP');
  assert.equal(rockruff.typeJa,'闘','A3-172 Fighting type');
  assert.equal(rockruff.stageJa,'たね','A3-172 Basic stage');
  assert.equal(rockruff.nationalDexNumber,744,'A3-172 Pokédex number');
  assert.equal(rockruff.weaknessText,'草','A3-172 Grass Weakness');
  assert.equal(rockruff.weaknessValue,'+20','A3-172 Weakness modifier');
  assert.equal(rockruff.retreatCost,1,'A3-172 Retreat Cost');
  assert.deepEqual(rockruff.retreatEnergyIcons,['無'],'A3-172 Retreat icon');
  assert.deepEqual(
    [rockruff.attacks.length,rockruff.attacks[0].name,rockruff.attacks[0].damage,rockruff.attacks[0].cost,rockruff.attacks[0].effect],
    [1,'しんかのきざし','',{'闘':1},'「イワンコ」から進化するカードを、自分の山札からランダムに1枚、手札に加える。'],
    'A3-172 restored effect-only attack fields'
  );

  const mudsdale173=details['A3-173'];
  assert.equal(mudsdale173.nameJa,'バンバドロ','A3-173 print identity');
  assert.equal(mudsdale173.hp,140,'A3-173 HP');
  assert.equal(mudsdale173.typeJa,'闘','A3-173 Fighting type');
  assert.equal(mudsdale173.stageJa,'1進化','A3-173 Stage 1');
  assert.equal(mudsdale173.nationalDexNumber,750,'A3-173 Pokédex number');
  assert.equal(mudsdale173.weaknessText,'草','A3-173 Grass Weakness');
  assert.equal(mudsdale173.weaknessValue,'+20','A3-173 Weakness modifier');
  assert.equal(mudsdale173.retreatCost,4,'A3-173 Retreat Cost');
  assert.deepEqual(mudsdale173.retreatEnergyIcons,['無','無','無','無'],'A3-173 Retreat icons');
  assert.deepEqual(
    [mudsdale173.attacks[0].name,mudsdale173.attacks[0].damage,mudsdale173.attacks[0].cost,mudsdale173.attacks[0].effect],
    ['10まんばりき','140',{'闘':3,'無':1},'このポケモンにも40ダメージ。'],
    'A3-173 exact attack fields'
  );
  const magearna175=details['A3-175'];
  assert.equal(magearna175.nameJa,'マギアナ','A3-175 print identity');
  assert.equal(magearna175.hp,90,'A3-175 HP');
  assert.equal(magearna175.typeJa,'鋼','A3-175 Steel type');
  assert.equal(magearna175.stageJa,'たね','A3-175 Basic stage');
  assert.equal(magearna175.nationalDexNumber,801,'A3-175 Pokédex number');
  assert.equal(magearna175.weaknessText,'炎','A3-175 Fire Weakness');
  assert.equal(magearna175.weaknessValue,'+20','A3-175 Weakness modifier');
  assert.equal(magearna175.retreatCost,1,'A3-175 Retreat Cost');
  assert.deepEqual(magearna175.retreatEnergyIcons,['無'],'A3-175 Retreat icon');
  assert.deepEqual(
    [magearna175.attacks[0].name,magearna175.attacks[0].damage,magearna175.attacks[0].cost,magearna175.attacks[0].effect],
    ['シルバーカノン','40+',{'鋼':2},'相手のバトルポケモンが特性を持っているなら、40ダメージ追加。'],
    'A3-175 exact attack fields'
  );
  const drampa176=details['A3-176'];
  assert.equal(drampa176.nameJa,'ジジーロン','A3-176 print identity');
  assert.equal(drampa176.hp,100,'A3-176 HP');
  assert.equal(drampa176.typeJa,'ドラゴン','A3-176 Dragon type');
  assert.equal(drampa176.stageJa,'たね','A3-176 Basic stage');
  assert.equal(drampa176.nationalDexNumber,780,'A3-176 Pokédex number');
  assert.equal(drampa176.weaknessText,'—','A3-176 no Weakness');
  assert.equal(drampa176.retreatCost,2,'A3-176 Retreat Cost');
  assert.deepEqual(drampa176.retreatEnergyIcons,['無','無'],'A3-176 Retreat icons');
  assert.deepEqual(
    [drampa176.attacks[0].name,drampa176.attacks[0].damage,drampa176.attacks[0].cost,drampa176.attacks[0].effect],
    ['ぎゃくじょう','20+',{'無':2},'自分のベンチポケモンがダメージを受けているなら、50ダメージ追加。'],
    'A3-176 exact attack fields'
  );
  const komala179=details['A3-179'];
  assert.equal(komala179.nameJa,'ネッコアラ','A3-179 print identity');
  assert.equal(komala179.hp,90,'A3-179 HP');
  assert.equal(komala179.typeJa,'無色','A3-179 Colorless type');
  assert.equal(komala179.stageJa,'たね','A3-179 Basic stage');
  assert.equal(komala179.nationalDexNumber,775,'A3-179 Pokédex number');
  assert.equal(komala179.weaknessText,'闘','A3-179 Fighting Weakness');
  assert.equal(komala179.weaknessValue,'+20','A3-179 Weakness modifier');
  assert.equal(komala179.retreatCost,2,'A3-179 Retreat Cost');
  assert.deepEqual(komala179.retreatEnergyIcons,['無','無'],'A3-179 Retreat icons');
  assert.deepEqual(komala179.abilities,[{
    name:'ぜったいねむり',
    effect:'このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。'
  }],'A3-179 exact Ability text');
  assert.deepEqual(
    [komala179.attacks[0].name,komala179.attacks[0].damage,komala179.attacks[0].cost,komala179.attacks[0].effect],
    ['ころがりタックル','70',{'無':2},''],
    'A3-179 exact attack fields'
  );

  const a3GuardianPokemonBatch = {
    'A3-156': {name:'アローラナッシー',hp:150,type:'草',stage:'1進化',dex:103,weakness:'炎',retreat:4,attack:['トロピカルハンマー','150',{'草':1,'無':2},'コインを1回投げウラなら、このワザは失敗。']},
    'A3-157': {name:'ネマシュ',hp:60,type:'草',stage:'たね',dex:755,weakness:'炎',retreat:1,attack:['ふむ','10',{'無':1},'']},
    'A3-160': {name:'アローラガラガラ',hp:110,type:'炎',stage:'1進化',dex:105,weakness:'水',retreat:2,attack:['もえるホネブーメラン','70x',{'炎':2,'無':1},'コインを2回投げ、オモテの数×70ダメージ。オモテが1回以上なら、相手のバトルポケモンをやけどにする。']},
    'A3-161': {name:'バクガメス',hp:120,type:'炎',stage:'たね',dex:776,weakness:'水',retreat:4,attack:['ほのおのうず','90',{'炎':2,'無':1},'このポケモンから炎エネルギーを1個トラッシュ。']}
  };
  for (const [id,record] of Object.entries(a3GuardianPokemonBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const a3GuardianWaterPsychicBatch = {
    'A3-162': {name:'アローラロコン',hp:60,type:'水',stage:'たね',dex:37,weakness:'鋼',retreat:1,attack:['れいきをよぶ','',{'水':1},'自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。']},
    'A3-163': {name:'ナマコブシ',hp:60,type:'水',stage:'たね',dex:771,weakness:'雷',retreat:1,attack:['うちみず','20',{'水':1},'']},
    'A3-164': {name:'カプ・レヒレ',hp:100,type:'水',stage:'たね',dex:788,weakness:'雷',retreat:1,attack:['スパイラルドレイン','60',{'水':2,'無':1},'このポケモンのHPを20回復。']},
    'A3-170': {name:'カプ・テテフ',hp:90,type:'超',stage:'たね',dex:786,weakness:'鋼',retreat:1,attack:['エナジーアロー','',{'超':1},'相手のポケモン1匹に、そのポケモンのエネルギーの数×20ダメージ。']}
  };
  for (const [id,record] of Object.entries(a3GuardianWaterPsychicBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,['無'],id+' Retreat icon');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(japaneseAbilityPatches['A3-163'],[{
    name:'とびだすなかみ',
    effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、ワザを使ったポケモンに50ダメージ。'
  }],'A3-163 exact Japanese Ability detail registry');

  const a3GuardianNextPrintBatch = {
    'A3-171': {name:'コスモッグ',hp:60,type:'超',stage:'たね',dex:789,weakness:'悪',retreat:1,attack:['テレポート','',{'無':1},'このポケモンをベンチポケモンと入れ替える。']},
    'A3-174': {name:'メテノ',hp:80,type:'闘',stage:'たね',dex:774,weakness:'草',retreat:1,attack:['ほしおとし','',{'闘':2},'相手のポケモン1匹に40ダメージ。']},
    'A3-177': {name:'ツツケラ',hp:50,type:'無色',stage:'たね',dex:731,weakness:'雷',retreat:1,attack:['つつく','20',{'無':1},'']},
    'A3-178': {name:'キテルグマ',hp:130,type:'無色',stage:'1進化',dex:760,weakness:'闘',retreat:3,attack:['あばれまわる','130',{'無':4},'このポケモンをこんらんにする。']}
  };
  for (const [id,record] of Object.entries(a3GuardianNextPrintBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const a3GuardianExBatch3 = {
    'A3-188': {name:'アローラベトベトンex',hp:160,type:'悪',stage:'1進化',dex:89,weakness:'闘',retreat:3,attack:['ケミカルパニック','80',{'悪':2,'無':1},'どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。']},
    'A3-189': {name:'ソルガレオex',hp:180,type:'鋼',stage:'2進化',dex:791,weakness:'炎',retreat:2,attack:['ソルブレイク','120',{'鋼':2},'このポケモンにも10ダメージ。']}
  };
  for (const [id,record] of Object.entries(a3GuardianExBatch3)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  const verifiedA3Supporters={
    'A3-190':['アセロラ','サポート','ダメージを受けている自分の「シロデスナ」または「ミミッキュ」を1匹選び、選んだポケモンが受けているダメージを40、相手のバトルポケモンに移し替える。'],
    'A3-191':['イリマ','サポート','ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedA3Supporters)){
    const card=details[id];
    assert.ok(card,id+' Trainer print exists');
    assert.equal(card.nameJa,name,id+' Trainer name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }


  const a3GuardianExBatch2 = {
    'A3-184': {name:'ヨワシex',hp:170,type:'水',stage:'たね',dex:746,weakness:'雷',retreat:3,attack:['ぎょぐんストーム','30+',{'水':3},'自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。']},
    'A3-185': {name:'アローラライチュウex',hp:140,type:'雷',stage:'1進化',dex:26,weakness:'闘',retreat:1,attack:['サイコキネシス','60+',{'無':3},'相手のバトルポケモンのエネルギーの数×30ダメージ追加。']},
    'A3-186': {name:'ルナアーラex',hp:180,type:'超',stage:'2進化',dex:792,weakness:'悪',retreat:1,attack:['ルナブラスト','100',{'超':1,'無':2},'']},
    'A3-187': {name:'ナゲツケサルex',hp:130,type:'闘',stage:'たね',dex:766,weakness:'超',retreat:2,attack:['ちきゅうなげ','60',{'闘':1,'無':1},'']}
  };
  for (const [id,record] of Object.entries(a3GuardianExBatch2)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(japaneseAbilityPatches['A3-186'],[{
    name:'サイココネクト',
    effect:'自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'
  }],'A3-186 exact Japanese Ability registry');
  assert.deepEqual(japaneseAbilityPatches['A3-187'],[{
    name:'オフロードパス',
    effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'
  }],'A3-187 exact Japanese Ability registry');


  const a3GuardianExBatch = {
    'A3-180': {
      name:'ジュナイパーex',hp:170,type:'草',stage:'2進化',dex:724,weakness:'炎',retreat:1,
      attacks:[
        ['きずをうちぬく','',{'無':2},'ダメージを受けている相手のポケモン1匹に100ダメージ。'],
        ['はっぱカッター','80',{'草':2},'']
      ]
    },
    'A3-181': {
      name:'ダダリンex',hp:140,type:'草',stage:'たね',dex:781,weakness:'炎',retreat:2,
      attacks:[['アンカーショット','80',{'草':2,'無':1},'次の相手の番、このワザを受けたポケモンはにげるができない。']]
    },
    'A3-182': {
      name:'ガオガエンex',hp:180,type:'炎',stage:'2進化',dex:727,weakness:'水',retreat:2,
      attacks:[
        ['ほのおのキバ','30',{'炎':1},'相手のバトルポケモンをやけどにする。'],
        ['スカースマッシュ','80+',{'炎':2,'無':1},'このポケモンがダメージを受けているなら、60ダメージ追加。']
      ]
    },
    'A3-183': {
      name:'ケケンカニex',hp:160,type:'水',stage:'1進化',dex:740,weakness:'鋼',retreat:3,
      attacks:[['がつがつボンバー','40',{'水':1},'次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。']]
    }
  };
  for (const [id,record] of Object.entries(a3GuardianExBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }

  const verifiedA3GuardianSupporters={
    'A3-192':['カキ','サポート','このカードを使ったら、自分の番は終わる。自分の「アローラガラガラ」または「バクガメス」を1匹選ぶ。自分のエネルギーゾーンから炎エネルギーを2個出し、そのポケモンにつける。'],
    'A3-193':['グズマ','サポート','相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。'],
    'A3-194':['スイレン','サポート','このカードは、自分の場に「オニシズクモ」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。'],
    'A3-195':['マーマネ','サポート','この番、自分の「アローラゴローニャ」「クワガノン」「トゲデマル」が使うワザの、相手のバトルポケモンへのダメージを+30する。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedA3GuardianSupporters)){
    const card=details[id];
    assert.ok(card,id+' Trainer print exists');
    assert.equal(card.nameJa,name,id+' Trainer name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }

  const a3GuardianFinishBatch = {
    'A3-198': {
      name:'ジュナイパーex',hp:170,type:'草',stage:'2進化',dex:724,weakness:'炎',retreat:1,
      attacks:[
        ['きずをうちぬく','',{'無':2},'ダメージを受けている相手のポケモン1匹に100ダメージ。'],
        ['はっぱカッター','80',{'草':2},'']
      ]
    },
    'A3-199': {
      name:'ダダリンex',hp:140,type:'草',stage:'たね',dex:781,weakness:'炎',retreat:2,
      attacks:[['アンカーショット','80',{'草':2,'無':1},'次の相手の番、このワザを受けたポケモンはにげるができない。']]
    }
  };
  for (const [id,record] of Object.entries(a3GuardianFinishBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }
  const verifiedA3SupportersFinish={
    'A3-196':['マオ','サポート','自分の「マシェード」または「アマージョ」1匹のHPをすべて回復。その後、そのポケモンからエネルギーをすべてトラッシュ。'],
    'A3-197':['リーリエ','サポート','自分の2進化ポケモン1匹のHPを60回復。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedA3SupportersFinish)){
    const card=details[id];
    assert.ok(card,id+' Trainer print exists');
    assert.equal(card.nameJa,name,id+' Trainer name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }

  const a3GuardianAlternateArtsBatch = {
    'A3-200': {
      name:'ガオガエンex',hp:180,type:'炎',stage:'2進化',dex:727,weakness:'水',retreat:2,
      attacks:[
        ['ほのおのキバ','30',{'炎':1},'相手のバトルポケモンをやけどにする。'],
        ['スカースマッシュ','80+',{'炎':2,'無':1},'このポケモンがダメージを受けているなら、60ダメージ追加。']
      ]
    },
    'A3-201': {
      name:'ケケンカニex',hp:160,type:'水',stage:'1進化',dex:740,weakness:'鋼',retreat:3,
      attacks:[['がつがつボンバー','40',{'水':1},'次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。']]
    },
    'A3-202': {
      name:'ヨワシex',hp:170,type:'水',stage:'たね',dex:746,weakness:'雷',retreat:3,
      attacks:[['ぎょぐんストーム','30+',{'水':3},'自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。']]
    },
    'A3-203': {
      name:'アローラライチュウex',hp:140,type:'雷',stage:'1進化',dex:26,weakness:'闘',retreat:1,
      attacks:[['サイコキネシス','60+',{'無':3},'相手のバトルポケモンのエネルギーの数×30ダメージ追加。']]
    }
  };
  for (const [id,record] of Object.entries(a3GuardianAlternateArtsBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }

  const a3GuardianLastAltArtBatch = {
    'A3-204': {name:'ルナアーラex',hp:180,type:'超',stage:'2進化',dex:792,weakness:'悪',retreat:1,attack:['ルナブラスト','100',{'超':1,'無':2},'']},
    'A3-205': {name:'ナゲツケサルex',hp:130,type:'闘',stage:'たね',dex:766,weakness:'超',retreat:2,attack:['ちきゅうなげ','60',{'闘':1,'無':1},'']},
    'A3-206': {name:'アローラベトベトンex',hp:160,type:'悪',stage:'1進化',dex:89,weakness:'闘',retreat:3,attack:['ケミカルパニック','80',{'悪':2,'無':1},'どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。']},
    'A3-207': {name:'ソルガレオex',hp:180,type:'鋼',stage:'2進化',dex:791,weakness:'炎',retreat:2,attack:['ソルブレイク','120',{'鋼':2},'このポケモンにも10ダメージ。']}
  };
  for (const [id,record] of Object.entries(a3GuardianLastAltArtBatch)) {
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  for(const [id,abilities] of Object.entries({
    'A3-204': [{name:'サイココネクト',effect:'自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'}],
    'A3-205': [{name:'オフロードパス',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'}],
    'A3-207': [{name:'ライジングロード',effect:'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'}]
  })){
    assert.deepEqual(japaneseAbilityPatches[id],abilities,id+' exact Japanese Ability registry');
  }

  const a3GuardianTrainerAndBulbasaurBatch = {
    'A3-210': {name:'フシギダネ',hp:70,type:'草',stage:'たね',dex:1,weakness:'炎',retreat:1,attack:['つるのムチ','40',{'草':1,'無':1},'']},
    'A3-211': {name:'フシギソウ',hp:90,type:'草',stage:'1進化',dex:2,weakness:'炎',retreat:2,attack:['はっぱカッター','60',{'草':1,'無':2},'']}
  };
  for(const [id,record] of Object.entries(a3GuardianTrainerAndBulbasaurBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  const verifiedA3Trainers208209={
    'A3-208':['グズマ','サポート','相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。'],
    'A3-209':['リーリエ','サポート','自分の2進化ポケモン1匹のHPを60回復。']
  };
  for(const [id,[name,subtype,effect]] of Object.entries(verifiedA3Trainers208209)){
    const card=details[id];
    assert.ok(card,id+' Trainer print exists');
    assert.equal(card.nameJa,name,id+' Trainer name');
    assert.equal(card.trainerTypeJa,subtype,id+' Trainer subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Trainer effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese Supporter effect');
  }

  const a3GuardianKantoBatch = {
    'A3-212': {name:'フシギバナ',hp:160,type:'草',stage:'2進化',dex:3,weakness:'炎',retreat:3,attack:['メガドレイン','80',{'草':2,'無':2},'このポケモンのHPを30回復。']},
    'A3-213': {name:'タマタマ',hp:60,type:'草',stage:'たね',dex:102,weakness:'炎',retreat:1,attack:['ころがりタックル','30',{'草':1,'無':1},'']},
    'A3-214': {name:'ナッシー',hp:130,type:'草',stage:'1進化',dex:103,weakness:'炎',retreat:3,attack:['サイコキネシス','80+',{'草':1,'無':3},'相手のバトルポケモンのエネルギーの数×20ダメージ追加。']},
    'A3-215': {name:'ゼニガメ',hp:60,type:'水',stage:'たね',dex:7,weakness:'雷',retreat:1,attack:['みずでっぽう','20',{'水':1},'']}
  };
  for(const [id,record] of Object.entries(a3GuardianKantoBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const a3GuardianWaterEvolutionBatch = {
    'A3-216': {name:'カメール',hp:80,type:'水',stage:'1進化',dex:8,weakness:'雷',retreat:1,attack:['スプラッシュ','40',{'水':1,'無':1},'']},
    'A3-217': {name:'カメックス',hp:150,type:'水',stage:'2進化',dex:9,weakness:'雷',retreat:3,attack:['ハイドロポンプ','80+',{'水':2,'無':1},'追加で水エネルギーが2個ついているなら、60ダメージ追加。']},
    'A3-218': {name:'ヒトデマン',hp:50,type:'水',stage:'たね',dex:120,weakness:'雷',retreat:1,attack:['ひらてうち','20',{'水':1},'']},
    'A3-219': {name:'スターミー',hp:90,type:'水',stage:'1進化',dex:121,weakness:'雷',retreat:0,attack:['スプラッシュ','40',{'水':1},'']}
  };
  for(const [id,record] of Object.entries(a3GuardianWaterEvolutionBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const a3GuardianGhostFightingBatch = {
    'A3-220': {name:'ゴース',hp:50,type:'超',stage:'たね',dex:92,weakness:'悪',retreat:1,attack:['おどろかす','',{'無':1},'コインを1回投げオモテなら、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。']},
    'A3-221': {name:'ゴースト',hp:80,type:'超',stage:'1進化',dex:93,weakness:'悪',retreat:1,attack:['おにび','30',{'超':1},'']},
    'A3-222': {name:'ゲンガー',hp:130,type:'超',stage:'2進化',dex:94,weakness:'悪',retreat:2,attack:['いやがらせ','50',{'超':1},'次の相手の番、相手は手札からサポートを出して使えない。']},
    'A3-223': {name:'ワンリキー',hp:70,type:'闘',stage:'たね',dex:66,weakness:'超',retreat:2,attack:['げんこつ','20',{'闘':1},'']}
  };
  for(const [id,record] of Object.entries(a3GuardianGhostFightingBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const a3GuardianColorlessGrassBatch = {
    'A3-228': {name:'プリン',hp:60,type:'無色',stage:'たね',dex:39,weakness:'闘',retreat:1,attacks:[['ころがる','20',{'無':1},'']]},
    'A3-229': {name:'プクリン',hp:100,type:'無色',stage:'1進化',dex:40,weakness:'闘',retreat:2,attacks:[['ひっぱたく','50',{'無':2},'']]},
    'A3-230': {name:'フシギバナex',hp:190,type:'草',stage:'2進化',dex:3,weakness:'炎',retreat:3,attacks:[
      ['はっぱカッター','60',{'草':1,'無':2},''],
      ['ジャイアントブルーム','100',{'草':2,'無':2},'このポケモンのHPを30回復。']
    ]},
    'A3-231': {name:'ナッシーex',hp:160,type:'草',stage:'1進化',dex:103,weakness:'炎',retreat:3,attacks:[
      ['トロピカルスイング','40+',{'草':1},'コインを1回投げオモテなら、40ダメージ追加。']
    ]}
  };
  for(const [id,record] of Object.entries(a3GuardianColorlessGrassBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }
  assert.deepEqual(japaneseAbilityPatches['A3-229'],[{
    name:'やすらぎのうた',
    effect:'自分の番に1回使える。自分のバトルポケモンのHPを20回復。'
  }],'A3-229 exact Japanese Ability registry');

  const a3GuardianExWaterPsychicFightingBatch = {
    'A3-232': {
      name:'カメックスex',hp:180,type:'水',stage:'2進化',dex:9,weakness:'雷',retreat:3,
      attacks:[
        ['なみのり','40',{'水':1,'無':1},''],
        ['ハイドロバズーカ','100+',{'水':2,'無':1},'追加で水エネルギーが2個ついているなら、60ダメージ追加。']
      ]
    },
    'A3-233': {name:'スターミーex',hp:130,type:'水',stage:'1進化',dex:121,weakness:'雷',retreat:0,attacks:[['ハイドロスプラッシュ','90',{'水':2},'']]},
    'A3-234': {name:'ゲンガーex',hp:170,type:'超',stage:'2進化',dex:94,weakness:'悪',retreat:2,attacks:[['ホロウショット','100',{'超':3},'']]},
    'A3-235': {name:'カイリキーex',hp:180,type:'闘',stage:'2進化',dex:68,weakness:'超',retreat:3,attacks:[['メガトンパンチ','120',{'闘':3},'']]}
  };
  for(const [id,record] of Object.entries(a3GuardianExWaterPsychicFightingBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }
  assert.deepEqual(japaneseAbilityPatches['A3-234'],[{
    name:'かげのじゅばく',
    effect:'このポケモンがバトル場にいるかぎり、相手は手札からサポートを出して使えない。'
  }],'A3-234 exact Japanese Ability registry');

  const a3GuardianExFinalBatch = {
    'A3-236': {name:'ガラガラex',hp:140,type:'闘',stage:'1進化',dex:105,weakness:'草',retreat:1,attack:['ホネブーメラン','80x',{'闘':2},'コインを2回投げ、オモテの数×80ダメージ。']},
    'A3-237': {name:'プクリンex',hp:140,type:'無色',stage:'1進化',dex:40,weakness:'闘',retreat:2,attack:['スリーピーソング','80',{'無':3},'相手のバトルポケモンをねむりにする。']},
    'A3-238': {name:'ルナアーラex',hp:180,type:'超',stage:'2進化',dex:792,weakness:'悪',retreat:1,attack:['ルナブラスト','100',{'超':1,'無':2},'']},
    'A3-239': {name:'ソルガレオex',hp:180,type:'鋼',stage:'2進化',dex:791,weakness:'炎',retreat:2,attack:['ソルブレイク','120',{'鋼':2},'このポケモンにも10ダメージ。']}
  };
  for(const [id,record] of Object.entries(a3GuardianExFinalBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(japaneseAbilityPatches['A3-238'],[{
    name:'サイココネクト',
    effect:'自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'
  }],'A3-238 exact Japanese Ability registry');
  assert.deepEqual(japaneseAbilityPatches['A3-239'],[{
    name:'ライジングロード',
    effect:'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'
  }],'A3-239 exact Japanese Ability registry');

  const a3GuardianFightingEvolutionBatch = {
    'A3-224': {name:'ゴーリキー',hp:100,type:'闘',stage:'1進化',dex:67,weakness:'超',retreat:2,attacks:[['かいりき','50',{'闘':2},'']]},
    'A3-225': {name:'カイリキー',hp:150,type:'闘',stage:'2進化',dex:68,weakness:'超',retreat:2,attacks:[['パワープレス','70+',{'闘':2},'追加で闘エネルギーが2個ついているなら、50ダメージ追加。']]},
    'A3-226': {name:'カラカラ',hp:60,type:'闘',stage:'たね',dex:104,weakness:'草',retreat:1,attacks:[['なきごえ','',{'無':1},'次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。']]},
    'A3-227': {name:'ガラガラ',hp:100,type:'闘',stage:'1進化',dex:105,weakness:'草',retreat:1,attacks:[['ホネなぐり','40',{'闘':1},'']]}
  };
  for(const [id,record] of Object.entries(a3GuardianFightingEvolutionBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.attacks.length,id+' attack count');
    assert.deepEqual(card.attacks.map(attack=>[attack.name,attack.damage,attack.cost,attack.effect]),record.attacks,id+' exact Japanese attack fields');
  }

  const a3bDragonNoWeakness = {
    'A3B-051': {name:'ミニリュウ',dex:147},
    'A3B-052': {name:'ハクリュー',dex:148},
    'A3B-053': {name:'カイリューex',dex:149},
    'A3B-054': {name:'ジジーロン',dex:780},
    'A3B-082': {name:'カイリューex',dex:149},
    'A3B-090': {name:'カイリューex',dex:149}
  };
  for(const [id,record] of Object.entries(a3bDragonNoWeakness)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.typeJa,'ドラゴン',id+' Dragon type');
    assert.equal(card.weaknessText,'—',id+' explicitly has no Weakness');
    assert.equal(card.weaknessValue,null,id+' no Weakness modifier is printed');
  }

  const a4FirstGrassEvolutionBatch = {
    'A4-001': {name:'ナゾノクサ',hp:50,type:'草',stage:'たね',dex:43,weakness:'炎',retreat:1,attack:['どくのこな','10',{'草':1},'相手のバトルポケモンをどくにする。']},
    'A4-002': {name:'クサイハナ',hp:80,type:'草',stage:'1進化',dex:44,weakness:'炎',retreat:1,attack:['リーフステップ','40',{'草':2},'']},
    'A4-003': {name:'キレイハナ',hp:130,type:'草',stage:'2進化',dex:182,weakness:'炎',retreat:1,attack:['はなびらのまい','60x',{'草':2},'コインを3回投げ、オモテの数×60ダメージ。このポケモンをこんらんにする。']},
    'A4-004': {name:'モンジャラ',hp:80,type:'草',stage:'たね',dex:114,weakness:'炎',retreat:2,attack:['ねむりごな','20',{'草':1,'無':1},'相手のバトルポケモンをねむりにする。']}
  };
  for(const [id,record] of Object.entries(a4FirstGrassEvolutionBatch)){
    const card=details[id];
    assert.ok(card,id+' embedded print record');
    assert.equal(card.nameJa,record.name,id+' Japanese print identity');
    assert.equal(card.hp,record.hp,id+' HP');
    assert.equal(card.typeJa,record.type,id+' type');
    assert.equal(card.stageJa,record.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,record.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,record.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }

  const tangrowth=details['A4-005'];
  assert.equal(tangrowth.nameJa,'モジャンボ','A4-005 print identity');
  assert.equal(tangrowth.hp,130,'A4-005 HP');
  assert.equal(tangrowth.typeJa,'草','A4-005 Grass type');
  assert.equal(tangrowth.stageJa,'1進化','A4-005 Stage 1');
  assert.equal(tangrowth.nationalDexNumber,465,'A4-005 Pokédex number');
  assert.equal(tangrowth.weaknessText,'炎','A4-005 Fire Weakness');
  assert.equal(tangrowth.weaknessValue,'+20','A4-005 Weakness modifier');
  assert.equal(tangrowth.retreatCost,4,'A4-005 Retreat Cost');
  assert.deepEqual(tangrowth.retreatEnergyIcons,['無','無','無','無'],'A4-005 Retreat icons');
  assert.deepEqual(
    [tangrowth.attacks[0].name,tangrowth.attacks[0].damage,tangrowth.attacks[0].cost,tangrowth.attacks[0].effect],
    ['くさむすび','10+',{'草':2,'無':1},'相手のバトルポケモンのにげるためのエネルギーの数×40ダメージ追加。'],
    'A4-005 exact Japanese attack fields'
  );
  const scyther=details['A4-006'];
  assert.equal(scyther.nameJa,'ストライク','A4-006 print identity');
  assert.equal(scyther.hp,70,'A4-006 HP');
  assert.equal(scyther.typeJa,'草','A4-006 Grass type');
  assert.equal(scyther.stageJa,'たね','A4-006 Basic stage');
  assert.equal(scyther.nationalDexNumber,123,'A4-006 Pokédex number');
  assert.equal(scyther.weaknessText,'炎','A4-006 Fire Weakness');
  assert.equal(scyther.weaknessValue,'+20','A4-006 Weakness modifier');
  assert.equal(scyther.retreatCost,1,'A4-006 Retreat Cost');
  assert.deepEqual(scyther.retreatEnergyIcons,['無'],'A4-006 Retreat icon');
  assert.deepEqual(
    [scyther.attacks[0].name,scyther.attacks[0].damage,scyther.attacks[0].cost,scyther.attacks[0].effect],
    ['きりさく','20',{'無':1},''],
    'A4-006 exact Japanese attack fields'
  );
  const pinsir=details['A4-007'];
  assert.equal(pinsir.nameJa,'カイロス','A4-007 print identity');
  assert.equal(pinsir.hp,90,'A4-007 HP');
  assert.equal(pinsir.typeJa,'草','A4-007 Grass type');
  assert.equal(pinsir.stageJa,'たね','A4-007 Basic stage');
  assert.equal(pinsir.nationalDexNumber,127,'A4-007 Pokédex number');
  assert.equal(pinsir.weaknessText,'炎','A4-007 Fire Weakness');
  assert.equal(pinsir.weaknessValue,'+20','A4-007 Weakness modifier');
  assert.equal(pinsir.retreatCost,2,'A4-007 Retreat Cost');
  assert.deepEqual(pinsir.retreatEnergyIcons,['無','無'],'A4-007 Retreat icons');
  assert.deepEqual(
    [pinsir.attacks[0].name,pinsir.attacks[0].damage,pinsir.attacks[0].cost,pinsir.attacks[0].effect],
    ['ハサミギロチン','70',{'草':2,'無':1},''],
    'A4-007 exact Japanese attack fields'
  );
  const chikorita=details['A4-008'];
  assert.equal(chikorita.nameJa,'チコリータ','A4-008 print identity');
  assert.equal(chikorita.hp,60,'A4-008 HP');
  assert.equal(chikorita.typeJa,'草','A4-008 Grass type');
  assert.equal(chikorita.stageJa,'たね','A4-008 Basic stage');
  assert.equal(chikorita.nationalDexNumber,152,'A4-008 Pokédex number');
  assert.equal(chikorita.weaknessText,'炎','A4-008 Fire Weakness');
  assert.equal(chikorita.weaknessValue,'+20','A4-008 Weakness modifier');
  assert.equal(chikorita.retreatCost,1,'A4-008 Retreat Cost');
  assert.deepEqual(chikorita.retreatEnergyIcons,['無'],'A4-008 Retreat icon');
  assert.deepEqual(
    [chikorita.attacks[0].name,chikorita.attacks[0].damage,chikorita.attacks[0].cost,chikorita.attacks[0].effect],
    ['はっぱカッター','20',{'草':1},''],
    'A4-008 exact Japanese attack fields'
  );

  const bayleef=details['A4-009'];
  assert.equal(bayleef.nameJa,'ベイリーフ','A4-009 print identity');
  assert.equal(bayleef.hp,90,'A4-009 HP');
  assert.equal(bayleef.typeJa,'草','A4-009 Grass type');
  assert.equal(bayleef.stageJa,'1進化','A4-009 Stage 1');
  assert.equal(bayleef.nationalDexNumber,153,'A4-009 Pokédex number');
  assert.equal(bayleef.weaknessText,'炎','A4-009 Fire Weakness');
  assert.equal(bayleef.weaknessValue,'+20','A4-009 Weakness modifier');
  assert.equal(bayleef.retreatCost,2,'A4-009 Retreat Cost');
  assert.deepEqual(bayleef.retreatEnergyIcons,['無','無'],'A4-009 Retreat icons');
  assert.deepEqual(
    [bayleef.attacks[0].name,bayleef.attacks[0].damage,bayleef.attacks[0].cost,bayleef.attacks[0].effect],
    ['つるのムチ','40',{'草':1,'無':1},''],
    'A4-009 exact Japanese attack fields'
  );
  const meganium=details['A4-010'];
  assert.equal(meganium.nameJa,'メガニウム','A4-010 print identity');
  assert.equal(meganium.hp,150,'A4-010 HP');
  assert.equal(meganium.typeJa,'草','A4-010 Grass type');
  assert.equal(meganium.stageJa,'2進化','A4-010 Stage 2');
  assert.equal(meganium.nationalDexNumber,154,'A4-010 Pokédex number');
  assert.equal(meganium.weaknessText,'炎','A4-010 Fire Weakness');
  assert.equal(meganium.weaknessValue,'+20','A4-010 Weakness modifier');
  assert.equal(meganium.retreatCost,3,'A4-010 Retreat Cost');
  assert.deepEqual(meganium.retreatEnergyIcons,['無','無','無'],'A4-010 Retreat icons');
  assert.deepEqual(
    [meganium.attacks[0].name,meganium.attacks[0].damage,meganium.attacks[0].cost,meganium.attacks[0].effect],
    ['ブルームシャイン','80',{'草':2,'無':1},'自分のポケモン全員のHPを20回復。'],
    'A4-010 exact Japanese healing attack fields'
  );
  const ledyba=details['A4-011'];
  assert.equal(ledyba.nameJa,'レディバ','A4-011 print identity');
  assert.equal(ledyba.hp,60,'A4-011 HP');
  assert.equal(ledyba.typeJa,'草','A4-011 Grass type');
  assert.equal(ledyba.stageJa,'たね','A4-011 Basic stage');
  assert.equal(ledyba.nationalDexNumber,165,'A4-011 Pokédex number');
  assert.equal(ledyba.weaknessText,'炎','A4-011 Fire Weakness');
  assert.equal(ledyba.weaknessValue,'+20','A4-011 Weakness modifier');
  assert.equal(ledyba.retreatCost,1,'A4-011 Retreat Cost');
  assert.deepEqual(ledyba.retreatEnergyIcons,['無'],'A4-011 Retreat icon');
  assert.deepEqual(
    [ledyba.attacks[0].name,ledyba.attacks[0].damage,ledyba.attacks[0].cost,ledyba.attacks[0].effect],
    ['むしくい','20',{'草':1},''],
    'A4-011 exact Japanese attack fields'
  );
  const ledian=details['A4-012'];
  assert.equal(ledian.nameJa,'レディアン','A4-012 print identity');
  assert.equal(ledian.hp,80,'A4-012 HP');
  assert.equal(ledian.typeJa,'草','A4-012 Grass type');
  assert.equal(ledian.stageJa,'1進化','A4-012 Stage 1');
  assert.equal(ledian.nationalDexNumber,166,'A4-012 Pokédex number');
  assert.equal(ledian.weaknessText,'炎','A4-012 Fire Weakness');
  assert.equal(ledian.weaknessValue,'+20','A4-012 Weakness modifier');
  assert.equal(ledian.retreatCost,1,'A4-012 Retreat Cost');
  assert.deepEqual(ledian.retreatEnergyIcons,['無'],'A4-012 Retreat icon');
  assert.deepEqual(
    [ledian.attacks[0].name,ledian.attacks[0].damage,ledian.attacks[0].cost,ledian.attacks[0].effect],
    ['パンチ','50',{'草':1},''],
    'A4-012 exact Japanese attack fields'
  );

  const hoppip=details['A4-013'];
  assert.equal(hoppip.nameJa,'ハネッコ','A4-013 print identity');
  assert.equal(hoppip.hp,50,'A4-013 HP');
  assert.equal(hoppip.typeJa,'草','A4-013 Grass type');
  assert.equal(hoppip.stageJa,'たね','A4-013 Basic stage');
  assert.equal(hoppip.nationalDexNumber,187,'A4-013 Pokédex number');
  assert.equal(hoppip.weaknessText,'炎','A4-013 Fire Weakness');
  assert.equal(hoppip.weaknessValue,'+20','A4-013 Weakness modifier');
  assert.equal(hoppip.retreatCost,1,'A4-013 Retreat Cost');
  assert.deepEqual(hoppip.retreatEnergyIcons,['無'],'A4-013 Retreat icon');
  assert.deepEqual(
    [hoppip.attacks[0].name,hoppip.attacks[0].damage,hoppip.attacks[0].cost,hoppip.attacks[0].effect],
    ['たいあたり','20',{'草':1},''],
    'A4-013 exact Japanese attack fields'
  );
  const skiploom=details['A4-014'];
  assert.equal(skiploom.nameJa,'ポポッコ','A4-014 print identity');
  assert.equal(skiploom.hp,70,'A4-014 HP');
  assert.equal(skiploom.typeJa,'草','A4-014 Grass type');
  assert.equal(skiploom.stageJa,'1進化','A4-014 Stage 1');
  assert.equal(skiploom.nationalDexNumber,188,'A4-014 Pokédex number');
  assert.equal(skiploom.weaknessText,'炎','A4-014 Fire Weakness');
  assert.equal(skiploom.weaknessValue,'+20','A4-014 Weakness modifier');
  assert.equal(skiploom.retreatCost,1,'A4-014 Retreat Cost');
  assert.deepEqual(skiploom.retreatEnergyIcons,['無'],'A4-014 Retreat icon');
  assert.deepEqual(
    [skiploom.attacks[0].name,skiploom.attacks[0].damage,skiploom.attacks[0].cost,skiploom.attacks[0].effect],
    ['タネばくだん','40',{'草':1},''],
    'A4-014 exact Japanese attack fields'
  );
  const jumpluff=details['A4-015'];
  assert.equal(jumpluff.nameJa,'ワタッコ','A4-015 print identity');
  assert.equal(jumpluff.hp,120,'A4-015 HP');
  assert.equal(jumpluff.typeJa,'草','A4-015 Grass type');
  assert.equal(jumpluff.stageJa,'2進化','A4-015 Stage 2');
  assert.equal(jumpluff.nationalDexNumber,189,'A4-015 Pokédex number');
  assert.equal(jumpluff.weaknessText,'炎','A4-015 Fire Weakness');
  assert.equal(jumpluff.weaknessValue,'+20','A4-015 Weakness modifier');
  assert.equal(jumpluff.retreatCost,1,'A4-015 Retreat Cost');
  assert.deepEqual(jumpluff.retreatEnergyIcons,['無'],'A4-015 Retreat icon');
  assert.deepEqual(
    [jumpluff.attacks[0].name,jumpluff.attacks[0].damage,jumpluff.attacks[0].cost,jumpluff.attacks[0].effect],
    ['かいてんアタック','60',{'草':1},''],
    'A4-015 exact Japanese attack fields'
  );
  assert.deepEqual(japaneseAbilityPatches['A4-015'],[{
    name:'コットンフライト',
    effect:'このポケモンがいるかぎり、自分のバトルポケモンのにげるためのエネルギーを、すべてなくす。'
  }],'A4-015 exact Japanese Ability registry');
  const sunkern=details['A4-016'];
  assert.equal(sunkern.nameJa,'ヒマナッツ','A4-016 print identity');
  assert.equal(sunkern.hp,40,'A4-016 HP');
  assert.equal(sunkern.typeJa,'草','A4-016 Grass type');
  assert.equal(sunkern.stageJa,'たね','A4-016 Basic stage');
  assert.equal(sunkern.nationalDexNumber,191,'A4-016 Pokédex number');
  assert.equal(sunkern.weaknessText,'炎','A4-016 Fire Weakness');
  assert.equal(sunkern.weaknessValue,'+20','A4-016 Weakness modifier');
  assert.equal(sunkern.retreatCost,1,'A4-016 Retreat Cost');
  assert.deepEqual(sunkern.retreatEnergyIcons,['無'],'A4-016 Retreat icon');
  assert.deepEqual(
    [sunkern.attacks[0].name,sunkern.attacks[0].damage,sunkern.attacks[0].cost,sunkern.attacks[0].effect],
    ['ちょっとすいとる','20',{'草':1},'このポケモンのHPを10回復。'],
    'A4-016 exact Japanese self-healing attack fields'
  );

  const sunflora=details['A4-017'];
  assert.equal(sunflora.nameJa,'キマワリ','A4-017 print identity');
  assert.equal(sunflora.hp,90,'A4-017 HP');
  assert.equal(sunflora.typeJa,'草','A4-017 Grass type');
  assert.equal(sunflora.stageJa,'1進化','A4-017 Stage 1');
  assert.equal(sunflora.nationalDexNumber,192,'A4-017 Pokédex number');
  assert.equal(sunflora.weaknessText,'炎','A4-017 Fire Weakness');
  assert.equal(sunflora.weaknessValue,'+20','A4-017 Weakness modifier');
  assert.equal(sunflora.retreatCost,1,'A4-017 Retreat Cost');
  assert.deepEqual(sunflora.retreatEnergyIcons,['無'],'A4-017 Retreat icon');
  assert.deepEqual(
    [sunflora.attacks[0].name,sunflora.attacks[0].damage,sunflora.attacks[0].cost,sunflora.attacks[0].effect],
    ['ソーラービーム','70',{'草':2},''],
    'A4-017 exact Japanese attack fields'
  );
  const yanma=details['A4-018'];
  assert.equal(yanma.nameJa,'ヤンヤンマ','A4-018 print identity');
  assert.equal(yanma.hp,60,'A4-018 HP');
  assert.equal(yanma.typeJa,'草','A4-018 Grass type');
  assert.equal(yanma.stageJa,'たね','A4-018 Basic stage');
  assert.equal(yanma.nationalDexNumber,193,'A4-018 Pokédex number');
  assert.equal(yanma.weaknessText,'雷','A4-018 Lightning Weakness');
  assert.equal(yanma.weaknessValue,'+20','A4-018 Weakness modifier');
  assert.equal(yanma.retreatCost,1,'A4-018 Retreat Cost');
  assert.deepEqual(yanma.retreatEnergyIcons,['無'],'A4-018 Retreat icon');
  assert.deepEqual(
    [yanma.attacks[0].name,yanma.attacks[0].damage,yanma.attacks[0].cost,yanma.attacks[0].effect],
    ['とんぼがえり','20',{'無':2},'このポケモンをベンチポケモンと入れ替える。'],
    'A4-018 exact switch-to-Bench attack fields'
  );
  const yanmega=details['A4-019'];
  assert.equal(yanmega.nameJa,'メガヤンマ','A4-019 print identity');
  assert.equal(yanmega.hp,90,'A4-019 HP');
  assert.equal(yanmega.typeJa,'草','A4-019 Grass type');
  assert.equal(yanmega.stageJa,'1進化','A4-019 Stage 1');
  assert.equal(yanmega.nationalDexNumber,469,'A4-019 Pokédex number');
  assert.equal(yanmega.weaknessText,'雷','A4-019 Lightning Weakness');
  assert.equal(yanmega.weaknessValue,'+20','A4-019 Weakness modifier');
  assert.equal(yanmega.retreatCost,1,'A4-019 Retreat Cost');
  assert.deepEqual(yanmega.retreatEnergyIcons,['無'],'A4-019 Retreat icon');
  assert.deepEqual(
    [yanmega.attacks[0].name,yanmega.attacks[0].damage,yanmega.attacks[0].cost,yanmega.attacks[0].effect],
    ['むしのさざめき','60',{'無':2},''],
    'A4-019 exact Japanese attack fields'
  );
  const pineco=details['A4-020'];
  assert.equal(pineco.nameJa,'クヌギダマ','A4-020 print identity');
  assert.equal(pineco.hp,60,'A4-020 HP');
  assert.equal(pineco.typeJa,'草','A4-020 Grass type');
  assert.equal(pineco.stageJa,'たね','A4-020 Basic stage');
  assert.equal(pineco.nationalDexNumber,204,'A4-020 Pokédex number');
  assert.equal(pineco.weaknessText,'炎','A4-020 Fire Weakness');
  assert.equal(pineco.weaknessValue,'+20','A4-020 Weakness modifier');
  assert.equal(pineco.retreatCost,1,'A4-020 Retreat Cost');
  assert.deepEqual(pineco.retreatEnergyIcons,['無'],'A4-020 Retreat icon');
  assert.deepEqual(
    [pineco.attacks[0].name,pineco.attacks[0].damage,pineco.attacks[0].cost,pineco.attacks[0].effect],
    ['ぶつかる','30',{'無':2},''],
    'A4-020 exact Japanese attack fields'
  );

  const shuckle=details['A4-021'];
  assert.equal(shuckle.nameJa,'ツボツボex','A4-021 print identity');
  assert.equal(shuckle.hp,120,'A4-021 HP');
  assert.equal(shuckle.typeJa,'草','A4-021 Grass type');
  assert.equal(shuckle.stageJa,'たね','A4-021 Basic stage');
  assert.equal(shuckle.nationalDexNumber,213,'A4-021 Pokédex number');
  assert.equal(shuckle.weaknessText,'炎','A4-021 Fire Weakness');
  assert.equal(shuckle.weaknessValue,'+20','A4-021 Weakness modifier');
  assert.equal(shuckle.retreatCost,1,'A4-021 Retreat Cost');
  assert.deepEqual(shuckle.retreatEnergyIcons,['無'],'A4-021 Retreat icon');
  assert.deepEqual(
    [shuckle.attacks[0].name,shuckle.attacks[0].damage,shuckle.attacks[0].cost,shuckle.attacks[0].effect],
    ['トリプルビンタ','20×',{'草':1},'コインを3回投げ、オモテの数×20ダメージ。'],
    'A4-021 exact Japanese attack fields'
  );
  assert.deepEqual(japaneseAbilityPatches['A4-021'],[{
    name:'かたいこうら',
    effect:'このポケモンが受けるワザのダメージを-20する。'
  }],'A4-021 exact Japanese Ability registry');
  const heracross=details['A4-022'];
  assert.equal(heracross.nameJa,'ヘラクロス','A4-022 print identity');
  assert.equal(heracross.hp,90,'A4-022 HP');
  assert.equal(heracross.typeJa,'草','A4-022 Grass type');
  assert.equal(heracross.stageJa,'たね','A4-022 Basic stage');
  assert.equal(heracross.nationalDexNumber,214,'A4-022 Pokédex number');
  assert.equal(heracross.weaknessText,'炎','A4-022 Fire Weakness');
  assert.equal(heracross.weaknessValue,'+20','A4-022 Weakness modifier');
  assert.equal(heracross.retreatCost,2,'A4-022 Retreat Cost');
  assert.deepEqual(heracross.retreatEnergyIcons,['無','無'],'A4-022 Retreat icons');
  assert.deepEqual(
    [heracross.attacks[0].name,heracross.attacks[0].damage,heracross.attacks[0].cost,heracross.attacks[0].effect],
    ['いってんづき','40+',{'草':2},'このポケモンがダメージを受けていないなら、40ダメージ追加。'],
    'A4-022 exact Japanese attack fields'
  );
  const cherubi=details['A4-023'];
  assert.equal(cherubi.nameJa,'チェリンボ','A4-023 print identity');
  assert.equal(cherubi.hp,50,'A4-023 HP');
  assert.equal(cherubi.typeJa,'草','A4-023 Grass type');
  assert.equal(cherubi.stageJa,'たね','A4-023 Basic stage');
  assert.equal(cherubi.nationalDexNumber,420,'A4-023 Pokédex number');
  assert.equal(cherubi.weaknessText,'炎','A4-023 Fire Weakness');
  assert.equal(cherubi.weaknessValue,'+20','A4-023 Weakness modifier');
  assert.equal(cherubi.retreatCost,1,'A4-023 Retreat Cost');
  assert.deepEqual(cherubi.retreatEnergyIcons,['無'],'A4-023 Retreat icon');
  assert.deepEqual(
    [cherubi.attacks[0].name,cherubi.attacks[0].damage,cherubi.attacks[0].cost,cherubi.attacks[0].effect],
    ['スイーツリレー','10+',{'草':1},'前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。'],
    'A4-023 exact Japanese attack fields'
  );
  assert.deepEqual(japaneseAbilityPatches['A4-023'],[{
    name:'はりきりフルーツ',
    effect:'このポケモンに「ポケモンのどうぐ」がついているなら、このポケモンがワザを使うためのエネルギーを、草エネルギー1個ぶん少なくする。'
  }],'A4-023 exact Japanese Ability registry');
  const cherrim=details['A4-024'];
  assert.equal(cherrim.nameJa,'チェリム','A4-024 print identity');
  assert.equal(cherrim.hp,80,'A4-024 HP');
  assert.equal(cherrim.typeJa,'草','A4-024 Grass type');
  assert.equal(cherrim.stageJa,'1進化','A4-024 Stage 1');
  assert.equal(cherrim.nationalDexNumber,421,'A4-024 Pokédex number');
  assert.equal(cherrim.weaknessText,'炎','A4-024 Fire Weakness');
  assert.equal(cherrim.weaknessValue,'+20','A4-024 Weakness modifier');
  assert.equal(cherrim.retreatCost,1,'A4-024 Retreat Cost');
  assert.deepEqual(cherrim.retreatEnergyIcons,['無'],'A4-024 Retreat icon');
  assert.deepEqual(
    [cherrim.attacks[0].name,cherrim.attacks[0].damage,cherrim.attacks[0].cost,cherrim.attacks[0].effect],
    ['タネばくだん','40',{'無':1},''],
    'A4-024 exact Japanese attack fields'
  );

  const vulpix=details['A4-025'];
  assert.equal(vulpix.nameJa,'ロコン','A4-025 print identity');
  assert.equal(vulpix.hp,60,'A4-025 HP');
  assert.equal(vulpix.typeJa,'炎','A4-025 Fire type');
  assert.equal(vulpix.stageJa,'たね','A4-025 Basic stage');
  assert.equal(vulpix.nationalDexNumber,37,'A4-025 Pokédex number');
  assert.equal(vulpix.weaknessText,'水','A4-025 Water Weakness');
  assert.equal(vulpix.weaknessValue,'+20','A4-025 Weakness modifier');
  assert.equal(vulpix.retreatCost,1,'A4-025 Retreat Cost');
  assert.deepEqual(vulpix.retreatEnergyIcons,['無'],'A4-025 Retreat icon');
  assert.deepEqual(
    [vulpix.attacks[0].name,vulpix.attacks[0].damage,vulpix.attacks[0].cost,vulpix.attacks[0].effect],
    ['ひだね','30',{'炎':1,'無':1},''],
    'A4-025 exact Japanese attack fields'
  );
  const ninetales=details['A4-026'];
  assert.equal(ninetales.nameJa,'キュウコン','A4-026 print identity');
  assert.equal(ninetales.hp,100,'A4-026 HP');
  assert.equal(ninetales.typeJa,'炎','A4-026 Fire type');
  assert.equal(ninetales.stageJa,'1進化','A4-026 Stage 1');
  assert.equal(ninetales.nationalDexNumber,38,'A4-026 Pokédex number');
  assert.equal(ninetales.weaknessText,'水','A4-026 Water Weakness');
  assert.equal(ninetales.weaknessValue,'+20','A4-026 Weakness modifier');
  assert.equal(ninetales.retreatCost,1,'A4-026 Retreat Cost');
  assert.deepEqual(ninetales.retreatEnergyIcons,['無'],'A4-026 Retreat icon');
  assert.deepEqual(
    [ninetales.attacks[0].name,ninetales.attacks[0].damage,ninetales.attacks[0].cost,ninetales.attacks[0].effect],
    ['しゃくねつのいぶき','120',{'炎':2,'無':1},'次の自分の番、このポケモンはワザが使えない。'],
    'A4-026 exact Japanese attack lock fields'
  );
  const cyndaquil=details['A4-027'];
  assert.equal(cyndaquil.nameJa,'ヒノアラシ','A4-027 print identity');
  assert.equal(cyndaquil.hp,60,'A4-027 HP');
  assert.equal(cyndaquil.typeJa,'炎','A4-027 Fire type');
  assert.equal(cyndaquil.stageJa,'たね','A4-027 Basic stage');
  assert.equal(cyndaquil.nationalDexNumber,155,'A4-027 Pokédex number');
  assert.equal(cyndaquil.weaknessText,'水','A4-027 Water Weakness');
  assert.equal(cyndaquil.weaknessValue,'+20','A4-027 Weakness modifier');
  assert.equal(cyndaquil.retreatCost,1,'A4-027 Retreat Cost');
  assert.deepEqual(cyndaquil.retreatEnergyIcons,['無'],'A4-027 Retreat icon');
  assert.deepEqual(
    [cyndaquil.attacks[0].name,cyndaquil.attacks[0].damage,cyndaquil.attacks[0].cost,cyndaquil.attacks[0].effect],
    ['ほのお','20',{'炎':1},''],
    'A4-027 exact Japanese attack fields'
  );
  const quilava=details['A4-028'];
  assert.equal(quilava.nameJa,'マグマラシ','A4-028 print identity');
  assert.equal(quilava.hp,80,'A4-028 HP');
  assert.equal(quilava.typeJa,'炎','A4-028 Fire type');
  assert.equal(quilava.stageJa,'1進化','A4-028 Stage 1');
  assert.equal(quilava.nationalDexNumber,156,'A4-028 Pokédex number');
  assert.equal(quilava.weaknessText,'水','A4-028 Water Weakness');
  assert.equal(quilava.weaknessValue,'+20','A4-028 Weakness modifier');
  assert.equal(quilava.retreatCost,1,'A4-028 Retreat Cost');
  assert.deepEqual(quilava.retreatEnergyIcons,['無'],'A4-028 Retreat icon');
  assert.deepEqual(
    [quilava.attacks[0].name,quilava.attacks[0].damage,quilava.attacks[0].cost,quilava.attacks[0].effect],
    ['かえん','30',{'炎':1},''],
    'A4-028 exact Japanese attack fields'
  );

  const typhlosion=details['A4-029'];
  assert.equal(typhlosion.nameJa,'バクフーン','A4-029 print identity');
  assert.equal(typhlosion.hp,140,'A4-029 HP');
  assert.equal(typhlosion.typeJa,'炎','A4-029 Fire type');
  assert.equal(typhlosion.stageJa,'2進化','A4-029 Stage 2');
  assert.equal(typhlosion.nationalDexNumber,157,'A4-029 Pokédex number');
  assert.equal(typhlosion.weaknessText,'水','A4-029 Water Weakness');
  assert.equal(typhlosion.weaknessValue,'+20','A4-029 Weakness modifier');
  assert.equal(typhlosion.retreatCost,2,'A4-029 Retreat Cost');
  assert.deepEqual(typhlosion.retreatEnergyIcons,['無','無'],'A4-029 Retreat icons');
  assert.deepEqual(
    [typhlosion.attacks[0].name,typhlosion.attacks[0].damage,typhlosion.attacks[0].cost,typhlosion.attacks[0].effect],
    ['マグマパンチ','60',{'炎':2},''],
    'A4-029 exact Japanese attack fields'
  );
  const slugma=details['A4-030'];
  assert.equal(slugma.nameJa,'マグマッグ','A4-030 print identity');
  assert.equal(slugma.hp,70,'A4-030 HP');
  assert.equal(slugma.typeJa,'炎','A4-030 Fire type');
  assert.equal(slugma.stageJa,'たね','A4-030 Basic stage');
  assert.equal(slugma.nationalDexNumber,218,'A4-030 Pokédex number');
  assert.equal(slugma.weaknessText,'水','A4-030 Water Weakness');
  assert.equal(slugma.weaknessValue,'+20','A4-030 Weakness modifier');
  assert.equal(slugma.retreatCost,2,'A4-030 Retreat Cost');
  assert.deepEqual(slugma.retreatEnergyIcons,['無','無'],'A4-030 Retreat icons');
  assert.deepEqual(
    [slugma.attacks[0].name,slugma.attacks[0].damage,slugma.attacks[0].cost,slugma.attacks[0].effect],
    ['ふむ','30',{'炎':1,'無':1},''],
    'A4-030 exact Japanese attack fields'
  );
  const magcargo=details['A4-031'];
  assert.equal(magcargo.nameJa,'マグカルゴ','A4-031 print identity');
  assert.equal(magcargo.hp,120,'A4-031 HP');
  assert.equal(magcargo.typeJa,'炎','A4-031 Fire type');
  assert.equal(magcargo.stageJa,'1進化','A4-031 Stage 1');
  assert.equal(magcargo.nationalDexNumber,219,'A4-031 Pokédex number');
  assert.equal(magcargo.weaknessText,'水','A4-031 Water Weakness');
  assert.equal(magcargo.weaknessValue,'+20','A4-031 Weakness modifier');
  assert.equal(magcargo.retreatCost,3,'A4-031 Retreat Cost');
  assert.deepEqual(magcargo.retreatEnergyIcons,['無','無','無'],'A4-031 Retreat icons');
  assert.deepEqual(
    [magcargo.attacks[0].name,magcargo.attacks[0].damage,magcargo.attacks[0].cost,magcargo.attacks[0].effect],
    ['ぶちまけファイヤー','',{'炎':1,'無':1},'このポケモン以外の、おたがいのポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。'],
    'A4-031 exact effect-only attack fields'
  );
  const magby=details['A4-032'];
  assert.equal(magby.nameJa,'ブビィ','A4-032 print identity');
  assert.equal(magby.hp,30,'A4-032 HP');
  assert.equal(magby.typeJa,'炎','A4-032 Fire type');
  assert.equal(magby.stageJa,'たね','A4-032 Basic stage');
  assert.equal(magby.nationalDexNumber,240,'A4-032 Pokédex number');
  assert.equal(magby.weaknessText,'—','A4-032 has no Weakness');
  assert.equal(magby.retreatCost,0,'A4-032 zero Retreat Cost');
  assert.deepEqual(magby.retreatEnergyIcons,[],'A4-032 no Retreat Energy icons');
  assert.deepEqual(
    [magby.attacks[0].name,magby.attacks[0].damage,magby.attacks[0].cost,magby.attacks[0].effect],
    ['ぽかぽかトス','',{},'自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチのたねポケモンにつける。'],
    'A4-032 exact zero-cost Energy-acceleration attack'
  );

  const entei=details['A4-033'];
  assert.equal(entei.nameJa,'エンテイ','A4-033 print identity');
  assert.equal(entei.hp,110,'A4-033 HP');
  assert.equal(entei.typeJa,'炎','A4-033 Fire type');
  assert.equal(entei.stageJa,'たね','A4-033 Basic stage');
  assert.equal(entei.nationalDexNumber,244,'A4-033 Pokédex number');
  assert.equal(entei.weaknessText,'水','A4-033 Water Weakness');
  assert.equal(entei.weaknessValue,'+20','A4-033 Weakness modifier');
  assert.equal(entei.retreatCost,2,'A4-033 Retreat Cost');
  assert.deepEqual(entei.retreatEnergyIcons,['無','無'],'A4-033 Retreat icons');
  assert.deepEqual(
    [entei.attacks[0].name,entei.attacks[0].damage,entei.attacks[0].cost,entei.attacks[0].effect],
    ['ストロングフレア','110',{'炎':1,'無':3},'コインを1回投げウラなら、このポケモンからエネルギーをランダムに2個トラッシュ。'],
    'A4-033 exact Japanese attack fields'
  );
  const hoOh=details['A4-034'];
  assert.equal(hoOh.nameJa,'ホウオウex','A4-034 print identity');
  assert.equal(hoOh.hp,150,'A4-034 HP');
  assert.equal(hoOh.typeJa,'炎','A4-034 Fire type');
  assert.equal(hoOh.stageJa,'たね','A4-034 Basic stage');
  assert.equal(hoOh.nationalDexNumber,250,'A4-034 Pokédex number');
  assert.equal(hoOh.weaknessText,'雷','A4-034 Lightning Weakness');
  assert.equal(hoOh.weaknessValue,'+20','A4-034 Weakness modifier');
  assert.equal(hoOh.retreatCost,2,'A4-034 Retreat Cost');
  assert.deepEqual(hoOh.retreatEnergyIcons,['無','無'],'A4-034 Retreat icons');
  assert.deepEqual(
    [hoOh.attacks[0].name,hoOh.attacks[0].damage,hoOh.attacks[0].cost,hoOh.attacks[0].effect],
    ['フェニックスターボ','80',{'無':3},'自分のエネルギーゾーンから炎と水と雷エネルギーを1個ずつ出し、ベンチのたねポケモンに好きなようにつける。'],
    'A4-034 exact Japanese Energy Zone acceleration attack'
  );
  const darumaka=details['A4-035'];
  assert.equal(darumaka.nameJa,'ダルマッカ','A4-035 print identity');
  assert.equal(darumaka.hp,70,'A4-035 HP');
  assert.equal(darumaka.typeJa,'炎','A4-035 Fire type');
  assert.equal(darumaka.stageJa,'たね','A4-035 Basic stage');
  assert.equal(darumaka.nationalDexNumber,554,'A4-035 Pokédex number');
  assert.equal(darumaka.weaknessText,'水','A4-035 Water Weakness');
  assert.equal(darumaka.weaknessValue,'+20','A4-035 Weakness modifier');
  assert.equal(darumaka.retreatCost,1,'A4-035 Retreat Cost');
  assert.deepEqual(darumaka.retreatEnergyIcons,['無'],'A4-035 Retreat icon');
  assert.deepEqual(
    [darumaka.attacks[0].name,darumaka.attacks[0].damage,darumaka.attacks[0].cost,darumaka.attacks[0].effect],
    ['はねまわる','30',{'炎':1,'無':1},''],
    'A4-035 exact Japanese attack fields'
  );
  const darmanitan=details['A4-036'];
  assert.equal(darmanitan.nameJa,'ヒヒダルマ','A4-036 print identity');
  assert.equal(darmanitan.hp,120,'A4-036 HP');
  assert.equal(darmanitan.typeJa,'炎','A4-036 Fire type');
  assert.equal(darmanitan.stageJa,'1進化','A4-036 Stage 1');
  assert.equal(darmanitan.nationalDexNumber,555,'A4-036 Pokédex number');
  assert.equal(darmanitan.weaknessText,'水','A4-036 Water Weakness');
  assert.equal(darmanitan.weaknessValue,'+20','A4-036 Weakness modifier');
  assert.equal(darmanitan.retreatCost,2,'A4-036 Retreat Cost');
  assert.deepEqual(darmanitan.retreatEnergyIcons,['無','無'],'A4-036 Retreat icons');
  assert.deepEqual(
    [darmanitan.attacks[0].name,darmanitan.attacks[0].damage,darmanitan.attacks[0].cost,darmanitan.attacks[0].effect],
    ['ヒートブラスト','70',{'炎':1,'無':2},''],
    'A4-036 exact Japanese attack fields'
  );

  const heatmor=details['A4-037'];
  assert.equal(heatmor.nameJa,'クイタラン','A4-037 print identity');
  assert.equal(heatmor.hp,90,'A4-037 HP');
  assert.equal(heatmor.typeJa,'炎','A4-037 Fire type');
  assert.equal(heatmor.stageJa,'たね','A4-037 Basic stage');
  assert.equal(heatmor.nationalDexNumber,631,'A4-037 Pokédex number');
  assert.equal(heatmor.weaknessText,'水','A4-037 Water Weakness');
  assert.equal(heatmor.weaknessValue,'+20','A4-037 Weakness modifier');
  assert.equal(heatmor.retreatCost,2,'A4-037 Retreat Cost');
  assert.deepEqual(heatmor.retreatEnergyIcons,['無','無'],'A4-037 Retreat icons');
  assert.deepEqual([heatmor.attacks[0].name,heatmor.attacks[0].damage,heatmor.attacks[0].cost,heatmor.attacks[0].effect],
    ['あぶりやき','30+',{'炎':2},'相手のバトルポケモンがやけどなら、60ダメージ追加。'],'A4-037 attack fields');
  const poliwag=details['A4-038'];
  assert.equal(poliwag.nameJa,'ニョロモ','A4-038 print identity');
  assert.equal(poliwag.hp,60,'A4-038 HP');
  assert.equal(poliwag.typeJa,'水','A4-038 Water type');
  assert.equal(poliwag.stageJa,'たね','A4-038 Basic stage');
  assert.equal(poliwag.nationalDexNumber,60,'A4-038 Pokédex number');
  assert.equal(poliwag.weaknessText,'雷','A4-038 Lightning Weakness');
  assert.equal(poliwag.weaknessValue,'+20','A4-038 Weakness modifier');
  assert.equal(poliwag.retreatCost,1,'A4-038 Retreat Cost');
  assert.deepEqual(poliwag.retreatEnergyIcons,['無'],'A4-038 Retreat icon');
  assert.deepEqual([poliwag.attacks[0].name,poliwag.attacks[0].damage,poliwag.attacks[0].cost,poliwag.attacks[0].effect],
    ['みずでっぽう','20',{'水':1},''],'A4-038 attack fields');
  const poliwhirl=details['A4-039'];
  assert.equal(poliwhirl.nameJa,'ニョロゾ','A4-039 print identity');
  assert.equal(poliwhirl.hp,90,'A4-039 HP');
  assert.equal(poliwhirl.typeJa,'水','A4-039 Water type');
  assert.equal(poliwhirl.stageJa,'1進化','A4-039 Stage 1');
  assert.equal(poliwhirl.nationalDexNumber,61,'A4-039 Pokédex number');
  assert.equal(poliwhirl.weaknessText,'雷','A4-039 Lightning Weakness');
  assert.equal(poliwhirl.weaknessValue,'+20','A4-039 Weakness modifier');
  assert.equal(poliwhirl.retreatCost,1,'A4-039 Retreat Cost');
  assert.deepEqual(poliwhirl.retreatEnergyIcons,['無'],'A4-039 Retreat icon');
  assert.deepEqual([poliwhirl.attacks[0].name,poliwhirl.attacks[0].damage,poliwhirl.attacks[0].cost,poliwhirl.attacks[0].effect],
    ['スプラッシュ','30',{'水':1},''],'A4-039 attack fields');
  const politoed=details['A4-040'];
  assert.equal(politoed.nameJa,'ニョロトノ','A4-040 print identity');
  assert.equal(politoed.hp,140,'A4-040 HP');
  assert.equal(politoed.typeJa,'水','A4-040 Water type');
  assert.equal(politoed.stageJa,'2進化','A4-040 Stage 2');
  assert.equal(politoed.nationalDexNumber,186,'A4-040 Pokédex number');
  assert.equal(politoed.weaknessText,'雷','A4-040 Lightning Weakness');
  assert.equal(politoed.weaknessValue,'+20','A4-040 Weakness modifier');
  assert.equal(politoed.retreatCost,1,'A4-040 Retreat Cost');
  assert.deepEqual(politoed.retreatEnergyIcons,['無'],'A4-040 Retreat icon');
  assert.deepEqual([politoed.attacks[0].name,politoed.attacks[0].damage,politoed.attacks[0].cost,politoed.attacks[0].effect],
    ['ハイパーボイス','60',{'水':1,'無':1},''],'A4-040 attack fields');

  const horsea=details['A4-041'];
  assert.equal(horsea.nameJa,'タッツー','A4-041 print identity');
  assert.equal(horsea.hp,50,'A4-041 HP');
  assert.equal(horsea.typeJa,'水','A4-041 Water type');
  assert.equal(horsea.stageJa,'たね','A4-041 Basic stage');
  assert.equal(horsea.nationalDexNumber,116,'A4-041 Pokédex number');
  assert.equal(horsea.weaknessText,'雷','A4-041 Lightning Weakness');
  assert.equal(horsea.weaknessValue,'+20','A4-041 Weakness modifier');
  assert.equal(horsea.retreatCost,1,'A4-041 Retreat Cost');
  assert.deepEqual(horsea.retreatEnergyIcons,['無'],'A4-041 Retreat icon');
  assert.deepEqual([horsea.attacks[0].name,horsea.attacks[0].damage,horsea.attacks[0].cost,horsea.attacks[0].effect],
    ['ひっかける','30',{'水':1},''],'A4-041 exact Japanese attack fields');

  const seadra=details['A4-042'];
  assert.equal(seadra.nameJa,'シードラ','A4-042 print identity');
  assert.equal(seadra.hp,80,'A4-042 HP');
  assert.equal(seadra.typeJa,'水','A4-042 Water type');
  assert.equal(seadra.stageJa,'1進化','A4-042 Stage 1');
  assert.equal(seadra.nationalDexNumber,117,'A4-042 Pokédex number');
  assert.equal(seadra.weaknessText,'雷','A4-042 Lightning Weakness');
  assert.equal(seadra.weaknessValue,'+20','A4-042 Weakness modifier');
  assert.equal(seadra.retreatCost,1,'A4-042 Retreat Cost');
  assert.deepEqual(seadra.retreatEnergyIcons,['無'],'A4-042 Retreat icon');
  assert.deepEqual([seadra.attacks[0].name,seadra.attacks[0].damage,seadra.attacks[0].cost,seadra.attacks[0].effect],
    ['ひれカッター','50',{'水':2},''],'A4-042 exact Japanese attack fields');

  const kingdra=details['A4-043'];
  assert.equal(kingdra.nameJa,'キングドラex','A4-043 print identity');
  assert.equal(kingdra.hp,170,'A4-043 HP');
  assert.equal(kingdra.typeJa,'水','A4-043 Water type');
  assert.equal(kingdra.stageJa,'2進化','A4-043 Stage 2');
  assert.equal(kingdra.nationalDexNumber,230,'A4-043 Pokédex number');
  assert.equal(kingdra.weaknessText,'雷','A4-043 Lightning Weakness');
  assert.equal(kingdra.weaknessValue,'+20','A4-043 Weakness modifier');
  assert.equal(kingdra.retreatCost,1,'A4-043 Retreat Cost');
  assert.deepEqual(kingdra.retreatEnergyIcons,['無'],'A4-043 Retreat icon');
  assert.deepEqual([kingdra.attacks[0].name,kingdra.attacks[0].damage,kingdra.attacks[0].cost,kingdra.attacks[0].effect],
    ['ストームジェイル','90',{'水':2},'次の相手の番、このワザを受けたポケモンはにげるができない。'],
    'A4-043 exact Japanese attack fields');

  const magikarp=details['A4-044'];
  assert.equal(magikarp.nameJa,'コイキング','A4-044 print identity');
  assert.equal(magikarp.hp,30,'A4-044 HP');
  assert.equal(magikarp.typeJa,'水','A4-044 Water type');
  assert.equal(magikarp.stageJa,'たね','A4-044 Basic stage');
  assert.equal(magikarp.nationalDexNumber,129,'A4-044 Pokédex number');
  assert.equal(magikarp.weaknessText,'雷','A4-044 Lightning Weakness');
  assert.equal(magikarp.weaknessValue,'+20','A4-044 Weakness modifier');
  assert.equal(magikarp.retreatCost,1,'A4-044 Retreat Cost');
  assert.deepEqual(magikarp.retreatEnergyIcons,['無'],'A4-044 Retreat icon');
  assert.deepEqual([magikarp.attacks[0].name,magikarp.attacks[0].damage,magikarp.attacks[0].cost,magikarp.attacks[0].effect],
    ['はねてかわす','10',{'水':1},'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。'],
    'A4-044 exact Japanese attack fields');

  const a4Gyarados=details['A4-045'];
  assert.equal(a4Gyarados.nameJa,'ギャラドス','A4-045 print identity');
  assert.equal(a4Gyarados.hp,130,'A4-045 HP');
  assert.equal(a4Gyarados.typeJa,'水','A4-045 Water type');
  assert.equal(a4Gyarados.stageJa,'1進化','A4-045 Stage 1');
  assert.equal(a4Gyarados.nationalDexNumber,130,'A4-045 Pokédex number');
  assert.equal(a4Gyarados.weaknessText,'雷','A4-045 Lightning Weakness');
  assert.equal(a4Gyarados.weaknessValue,'+20','A4-045 Weakness modifier');
  assert.equal(a4Gyarados.retreatCost,3,'A4-045 Retreat Cost');
  assert.deepEqual(a4Gyarados.retreatEnergyIcons,['無','無','無'],'A4-045 Retreat icons');
  assert.deepEqual([a4Gyarados.attacks[0].name,a4Gyarados.attacks[0].damage,a4Gyarados.attacks[0].cost,a4Gyarados.attacks[0].effect],
    ['あばれスイング','20+',{'水':2},'自分のベンチの水ポケモンを好きなだけトラッシュし、トラッシュしたベンチポケモンの数×40ダメージ追加。'],
    'A4-045 exact Japanese attack and bench-discard effect');

  const a4Totodile=details['A4-046'];
  assert.equal(a4Totodile.nameJa,'ワニノコ','A4-046 print identity');
  assert.equal(a4Totodile.hp,60,'A4-046 HP');
  assert.equal(a4Totodile.typeJa,'水','A4-046 Water type');
  assert.equal(a4Totodile.stageJa,'たね','A4-046 Basic stage');
  assert.equal(a4Totodile.nationalDexNumber,158,'A4-046 Pokédex number');
  assert.equal(a4Totodile.weaknessText,'雷','A4-046 Lightning Weakness');
  assert.equal(a4Totodile.weaknessValue,'+20','A4-046 Weakness modifier');
  assert.equal(a4Totodile.retreatCost,1,'A4-046 Retreat Cost');
  assert.deepEqual(a4Totodile.retreatEnergyIcons,['無'],'A4-046 Retreat icon');
  assert.deepEqual([a4Totodile.attacks[0].name,a4Totodile.attacks[0].damage,a4Totodile.attacks[0].cost,a4Totodile.attacks[0].effect],
    ['スプラッシュ','20',{'水':1},''],'A4-046 exact Japanese attack fields');

  const a4Croconaw=details['A4-047'];
  assert.equal(a4Croconaw.nameJa,'アリゲイツ','A4-047 print identity');
  assert.equal(a4Croconaw.hp,90,'A4-047 HP');
  assert.equal(a4Croconaw.typeJa,'水','A4-047 Water type');
  assert.equal(a4Croconaw.stageJa,'1進化','A4-047 Stage 1');
  assert.equal(a4Croconaw.nationalDexNumber,159,'A4-047 Pokédex number');
  assert.equal(a4Croconaw.weaknessText,'雷','A4-047 Lightning Weakness');
  assert.equal(a4Croconaw.weaknessValue,'+20','A4-047 Weakness modifier');
  assert.equal(a4Croconaw.retreatCost,2,'A4-047 Retreat Cost');
  assert.deepEqual(a4Croconaw.retreatEnergyIcons,['無','無'],'A4-047 Retreat icons');
  assert.deepEqual([a4Croconaw.attacks[0].name,a4Croconaw.attacks[0].damage,a4Croconaw.attacks[0].cost,a4Croconaw.attacks[0].effect],
    ['かみつく','40',{'水':1,'無':1},''],'A4-047 exact Japanese attack fields');

  const a4Feraligatr=details['A4-048'];
  assert.equal(a4Feraligatr.nameJa,'オーダイル','A4-048 print identity');
  assert.equal(a4Feraligatr.hp,150,'A4-048 HP');
  assert.equal(a4Feraligatr.typeJa,'水','A4-048 Water type');
  assert.equal(a4Feraligatr.stageJa,'2進化','A4-048 Stage 2');
  assert.equal(a4Feraligatr.nationalDexNumber,160,'A4-048 Pokédex number');
  assert.equal(a4Feraligatr.weaknessText,'雷','A4-048 Lightning Weakness');
  assert.equal(a4Feraligatr.weaknessValue,'+20','A4-048 Weakness modifier');
  assert.equal(a4Feraligatr.retreatCost,3,'A4-048 Retreat Cost');
  assert.deepEqual(a4Feraligatr.retreatEnergyIcons,['無','無','無'],'A4-048 Retreat icons');
  assert.deepEqual([a4Feraligatr.attacks[0].name,a4Feraligatr.attacks[0].damage,a4Feraligatr.attacks[0].cost,a4Feraligatr.attacks[0].effect],
    ['はかいのうず','90',{'水':2,'無':1},'相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。'],
    'A4-048 exact Japanese attack and random Energy discard effect');

  const a4Marill=details['A4-049'];
  assert.equal(a4Marill.nameJa,'マリル','A4-049 print identity');
  assert.equal(a4Marill.hp,60,'A4-049 HP');
  assert.equal(a4Marill.typeJa,'水','A4-049 Water type');
  assert.equal(a4Marill.stageJa,'たね','A4-049 Basic stage');
  assert.equal(a4Marill.nationalDexNumber,183,'A4-049 Pokédex number');
  assert.equal(a4Marill.weaknessText,'雷','A4-049 Lightning Weakness');
  assert.equal(a4Marill.weaknessValue,'+20','A4-049 Weakness modifier');
  assert.equal(a4Marill.retreatCost,1,'A4-049 Retreat Cost');
  assert.deepEqual(a4Marill.retreatEnergyIcons,['無'],'A4-049 Retreat icon');
  assert.deepEqual([a4Marill.attacks[0].name,a4Marill.attacks[0].damage,a4Marill.attacks[0].cost,a4Marill.attacks[0].effect],
    ['たいあたり','10',{'無':1},''],'A4-049 exact Japanese attack fields');

  const a4Azumarill=details['A4-050'];
  assert.equal(a4Azumarill.nameJa,'マリルリ','A4-050 print identity');
  assert.equal(a4Azumarill.hp,110,'A4-050 HP');
  assert.equal(a4Azumarill.typeJa,'水','A4-050 Water type');
  assert.equal(a4Azumarill.stageJa,'1進化','A4-050 Stage 1');
  assert.equal(a4Azumarill.nationalDexNumber,184,'A4-050 Pokédex number');
  assert.equal(a4Azumarill.weaknessText,'雷','A4-050 Lightning Weakness');
  assert.equal(a4Azumarill.weaknessValue,'+20','A4-050 Weakness modifier');
  assert.equal(a4Azumarill.retreatCost,2,'A4-050 Retreat Cost');
  assert.deepEqual(a4Azumarill.retreatEnergyIcons,['無','無'],'A4-050 Retreat icons');
  assert.deepEqual([a4Azumarill.attacks[0].name,a4Azumarill.attacks[0].damage,a4Azumarill.attacks[0].cost,a4Azumarill.attacks[0].effect],
    ['しっぽでたたく','60',{'水':1,'無':2},''],'A4-050 exact Japanese attack fields');

  const a4Wooper=details['A4-051'];
  assert.equal(a4Wooper.nameJa,'ウパー','A4-051 print identity');
  assert.equal(a4Wooper.hp,70,'A4-051 HP');
  assert.equal(a4Wooper.typeJa,'水','A4-051 Water type');
  assert.equal(a4Wooper.stageJa,'たね','A4-051 Basic stage');
  assert.equal(a4Wooper.nationalDexNumber,194,'A4-051 Pokédex number');
  assert.equal(a4Wooper.weaknessText,'雷','A4-051 Lightning Weakness');
  assert.equal(a4Wooper.weaknessValue,'+20','A4-051 Weakness modifier');
  assert.equal(a4Wooper.retreatCost,1,'A4-051 Retreat Cost');
  assert.deepEqual(a4Wooper.retreatEnergyIcons,['無'],'A4-051 Retreat icon');
  assert.deepEqual([a4Wooper.attacks[0].name,a4Wooper.attacks[0].damage,a4Wooper.attacks[0].cost,a4Wooper.attacks[0].effect],
    ['みずかけ','30',{'水':1,'無':1},''],'A4-051 exact Japanese attack fields');

  const a4Quagsire=details['A4-052'];
  assert.equal(a4Quagsire.nameJa,'ヌオー','A4-052 print identity');
  assert.equal(a4Quagsire.hp,130,'A4-052 HP');
  assert.equal(a4Quagsire.typeJa,'水','A4-052 Water type');
  assert.equal(a4Quagsire.stageJa,'1進化','A4-052 Stage 1');
  assert.equal(a4Quagsire.nationalDexNumber,195,'A4-052 Pokédex number');
  assert.equal(a4Quagsire.weaknessText,'雷','A4-052 Lightning Weakness');
  assert.equal(a4Quagsire.weaknessValue,'+20','A4-052 Weakness modifier');
  assert.equal(a4Quagsire.retreatCost,3,'A4-052 Retreat Cost');
  assert.deepEqual(a4Quagsire.retreatEnergyIcons,['無','無','無'],'A4-052 Retreat icons');
  assert.deepEqual([a4Quagsire.attacks[0].name,a4Quagsire.attacks[0].damage,a4Quagsire.attacks[0].cost,a4Quagsire.attacks[0].effect],
    ['なみのり','80',{'水':2,'無':1},''],'A4-052 exact Japanese attack fields');

  const a4Qwilfish=details['A4-053'];
  assert.equal(a4Qwilfish.nameJa,'ハリーセン','A4-053 print identity');
  assert.equal(a4Qwilfish.hp,80,'A4-053 HP');
  assert.equal(a4Qwilfish.typeJa,'水','A4-053 Water type');
  assert.equal(a4Qwilfish.stageJa,'たね','A4-053 Basic stage');
  assert.equal(a4Qwilfish.nationalDexNumber,211,'A4-053 Pokédex number');
  assert.equal(a4Qwilfish.weaknessText,'雷','A4-053 Lightning Weakness');
  assert.equal(a4Qwilfish.weaknessValue,'+20','A4-053 Weakness modifier');
  assert.equal(a4Qwilfish.retreatCost,2,'A4-053 Retreat Cost');
  assert.deepEqual(a4Qwilfish.retreatEnergyIcons,['無','無'],'A4-053 Retreat icons');
  assert.deepEqual([a4Qwilfish.attacks[0].name,a4Qwilfish.attacks[0].damage,a4Qwilfish.attacks[0].cost,a4Qwilfish.attacks[0].effect],
    ['どくばり','20',{'水':1},'相手のバトルポケモンをどくにする。'],'A4-053 exact Japanese attack fields');

  const a4Corsola=details['A4-054'];
  assert.equal(a4Corsola.nameJa,'サニーゴ','A4-054 print identity');
  assert.equal(a4Corsola.hp,80,'A4-054 HP');
  assert.equal(a4Corsola.typeJa,'水','A4-054 Water type');
  assert.equal(a4Corsola.stageJa,'たね','A4-054 Basic stage');
  assert.equal(a4Corsola.nationalDexNumber,222,'A4-054 Pokédex number');
  assert.equal(a4Corsola.weaknessText,'雷','A4-054 Lightning Weakness');
  assert.equal(a4Corsola.weaknessValue,'+20','A4-054 Weakness modifier');
  assert.equal(a4Corsola.retreatCost,1,'A4-054 Retreat Cost');
  assert.deepEqual(a4Corsola.retreatEnergyIcons,['無'],'A4-054 Retreat icon');
  assert.deepEqual([a4Corsola.attacks[0].name,a4Corsola.attacks[0].damage,a4Corsola.attacks[0].cost,a4Corsola.attacks[0].effect],
    ['ともだちをさがす','',{'無':1},'自分の山札からポケモンをランダムに1枚、手札に加える。'],
    'A4-054 exact effect-only attack fields');

  const a4Remoraid=details['A4-055'];
  assert.equal(a4Remoraid.nameJa,'テッポウオ','A4-055 print identity');
  assert.equal(a4Remoraid.hp,60,'A4-055 HP');
  assert.equal(a4Remoraid.typeJa,'水','A4-055 Water type');
  assert.equal(a4Remoraid.stageJa,'たね','A4-055 Basic stage');
  assert.equal(a4Remoraid.nationalDexNumber,223,'A4-055 Pokédex number');
  assert.equal(a4Remoraid.weaknessText,'雷','A4-055 Lightning Weakness');
  assert.equal(a4Remoraid.weaknessValue,'+20','A4-055 Weakness modifier');
  assert.equal(a4Remoraid.retreatCost,1,'A4-055 Retreat Cost');
  assert.deepEqual(a4Remoraid.retreatEnergyIcons,['無'],'A4-055 Retreat icon');
  assert.deepEqual([a4Remoraid.attacks[0].name,a4Remoraid.attacks[0].damage,a4Remoraid.attacks[0].cost,a4Remoraid.attacks[0].effect],
    ['みずでっぽう','20',{'水':1},''],'A4-055 exact Japanese attack fields');

  const a4Octillery=details['A4-056'];
  assert.equal(a4Octillery.nameJa,'オクタン','A4-056 print identity');
  assert.equal(a4Octillery.hp,100,'A4-056 HP');
  assert.equal(a4Octillery.typeJa,'水','A4-056 Water type');
  assert.equal(a4Octillery.stageJa,'1進化','A4-056 Stage 1');
  assert.equal(a4Octillery.nationalDexNumber,224,'A4-056 Pokédex number');
  assert.equal(a4Octillery.weaknessText,'雷','A4-056 Lightning Weakness');
  assert.equal(a4Octillery.weaknessValue,'+20','A4-056 Weakness modifier');
  assert.equal(a4Octillery.retreatCost,2,'A4-056 Retreat Cost');
  assert.deepEqual(a4Octillery.retreatEnergyIcons,['無','無'],'A4-056 Retreat icons');
  assert.deepEqual([a4Octillery.attacks[0].name,a4Octillery.attacks[0].damage,a4Octillery.attacks[0].cost,a4Octillery.attacks[0].effect],
    ['オクタンほう','50',{'水':2},'このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。この効果は、このワザを受けたポケモンがバトル場をはなれるまで続き、重ならない。'],
    'A4-056 exact Japanese attack and Active-leave coin-failure text');

  const a4Delibird=details['A4-057'];
  assert.equal(a4Delibird.nameJa,'デリバード','A4-057 print identity');
  assert.equal(a4Delibird.hp,70,'A4-057 HP');
  assert.equal(a4Delibird.typeJa,'水','A4-057 Water type');
  assert.equal(a4Delibird.stageJa,'たね','A4-057 Basic stage');
  assert.equal(a4Delibird.nationalDexNumber,225,'A4-057 Pokédex number');
  assert.equal(a4Delibird.weaknessText,'鋼','A4-057 Steel Weakness');
  assert.equal(a4Delibird.weaknessValue,'+20','A4-057 Weakness modifier');
  assert.equal(a4Delibird.retreatCost,1,'A4-057 Retreat Cost');
  assert.deepEqual(a4Delibird.retreatEnergyIcons,['無'],'A4-057 Retreat icon');
  assert.deepEqual([a4Delibird.attacks[0].name,a4Delibird.attacks[0].damage,a4Delibird.attacks[0].cost,a4Delibird.attacks[0].effect],
    ['ずっこけドロー','10',{'水':1},'自分の山札を1枚引く。'],'A4-057 exact Japanese attack fields');

  const a4Mantine=details['A4-058'];
  assert.equal(a4Mantine.nameJa,'マンタイン','A4-058 print identity');
  assert.equal(a4Mantine.hp,100,'A4-058 HP');
  assert.equal(a4Mantine.typeJa,'水','A4-058 Water type');
  assert.equal(a4Mantine.stageJa,'たね','A4-058 Basic stage');
  assert.equal(a4Mantine.nationalDexNumber,226,'A4-058 Pokédex number');
  assert.equal(a4Mantine.weaknessText,'雷','A4-058 Lightning Weakness');
  assert.equal(a4Mantine.weaknessValue,'+20','A4-058 Weakness modifier');
  assert.equal(a4Mantine.retreatCost,2,'A4-058 Retreat Cost');
  assert.deepEqual(a4Mantine.retreatEnergyIcons,['無','無'],'A4-058 Retreat icons');
  assert.deepEqual([a4Mantine.attacks[0].name,a4Mantine.attacks[0].damage,a4Mantine.attacks[0].cost,a4Mantine.attacks[0].effect],
    ['ダイビング','80',{'水':3,'無':1},'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。'],
    'A4-058 exact Japanese attack and prevention effect');

  const a4Suicune=details['A4-059'];
  assert.equal(a4Suicune.nameJa,'スイクン','A4-059 print identity');
  assert.equal(a4Suicune.hp,100,'A4-059 HP');
  assert.equal(a4Suicune.typeJa,'水','A4-059 Water type');
  assert.equal(a4Suicune.stageJa,'たね','A4-059 Basic stage');
  assert.equal(a4Suicune.nationalDexNumber,245,'A4-059 Pokédex number');
  assert.equal(a4Suicune.weaknessText,'雷','A4-059 Lightning Weakness');
  assert.equal(a4Suicune.weaknessValue,'+20','A4-059 Weakness modifier');
  assert.equal(a4Suicune.retreatCost,1,'A4-059 Retreat Cost');
  assert.deepEqual(a4Suicune.retreatEnergyIcons,['無'],'A4-059 Retreat icon');
  assert.deepEqual([a4Suicune.attacks[0].name,a4Suicune.attacks[0].damage,a4Suicune.attacks[0].cost,a4Suicune.attacks[0].effect],
    ['キュアストリーム','70',{'水':1,'無':2},'次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。'],
    'A4-059 exact Japanese attack and damage reduction effect');

  const a4Corphish=details['A4-060'];
  assert.equal(a4Corphish.nameJa,'ヘイガニ','A4-060 print identity');
  assert.equal(a4Corphish.hp,60,'A4-060 HP');
  assert.equal(a4Corphish.typeJa,'水','A4-060 Water type');
  assert.equal(a4Corphish.stageJa,'たね','A4-060 Basic stage');
  assert.equal(a4Corphish.nationalDexNumber,341,'A4-060 Pokédex number');
  assert.equal(a4Corphish.weaknessText,'雷','A4-060 Lightning Weakness');
  assert.equal(a4Corphish.weaknessValue,'+20','A4-060 Weakness modifier');
  assert.equal(a4Corphish.retreatCost,1,'A4-060 Retreat Cost');
  assert.deepEqual(a4Corphish.retreatEnergyIcons,['無'],'A4-060 Retreat icon');
  assert.deepEqual([a4Corphish.attacks[0].name,a4Corphish.attacks[0].damage,a4Corphish.attacks[0].cost,a4Corphish.attacks[0].effect],
    ['はさむ','30',{'水':1,'無':1},''],'A4-060 exact Japanese attack fields');

  const a4Crawdaunt=details['A4-061'];
  assert.equal(a4Crawdaunt.nameJa,'シザリガー');
  assert.equal(a4Crawdaunt.hp,100);
  assert.equal(a4Crawdaunt.typeJa,'水');
  assert.equal(a4Crawdaunt.stageJa,'1進化');
  assert.equal(a4Crawdaunt.nationalDexNumber,342);
  assert.equal(a4Crawdaunt.weaknessText,'雷');
  assert.equal(a4Crawdaunt.weaknessValue,'+20');
  assert.equal(a4Crawdaunt.retreatCost,2);
  assert.deepEqual(a4Crawdaunt.retreatEnergyIcons,['無','無']);
  assert.deepEqual([a4Crawdaunt.attacks[0].name,a4Crawdaunt.attacks[0].damage,a4Crawdaunt.attacks[0].cost,a4Crawdaunt.attacks[0].effect],
    ['クラブハンマー','70',{'水':2,'無':1},'']);

  const a4Ducklett=details['A4-062'];
  assert.equal(a4Ducklett.nameJa,'コアルヒー');
  assert.equal(a4Ducklett.hp,60);
  assert.equal(a4Ducklett.typeJa,'水');
  assert.equal(a4Ducklett.stageJa,'たね');
  assert.equal(a4Ducklett.nationalDexNumber,580);
  assert.equal(a4Ducklett.weaknessText,'雷');
  assert.equal(a4Ducklett.weaknessValue,'+20');
  assert.equal(a4Ducklett.retreatCost,1);
  assert.deepEqual(a4Ducklett.retreatEnergyIcons,['無']);
  assert.deepEqual([a4Ducklett.attacks[0].name,a4Ducklett.attacks[0].damage,a4Ducklett.attacks[0].cost,a4Ducklett.attacks[0].effect],
    ['みずかけ','10',{'無':1},'']);

  const a4Swanna=details['A4-063'];
  assert.equal(a4Swanna.nameJa,'スワンナ');
  assert.equal(a4Swanna.hp,80);
  assert.equal(a4Swanna.typeJa,'水');
  assert.equal(a4Swanna.stageJa,'1進化');
  assert.equal(a4Swanna.nationalDexNumber,581);
  assert.equal(a4Swanna.weaknessText,'雷');
  assert.equal(a4Swanna.weaknessValue,'+20');
  assert.equal(a4Swanna.retreatCost,0);
  assert.deepEqual(a4Swanna.retreatEnergyIcons,[]);
  assert.deepEqual([a4Swanna.attacks[0].name,a4Swanna.attacks[0].damage,a4Swanna.attacks[0].cost,a4Swanna.attacks[0].effect],
    ['フェザーサイクロン','60',{'無':2},'このポケモンからエネルギーをすべて、ベンチポケモン1匹につけ替える。']);

  const a4Chinchou=details['A4-064'];
  assert.equal(a4Chinchou.nameJa,'チョンチー');
  assert.equal(a4Chinchou.hp,70);
  assert.equal(a4Chinchou.typeJa,'雷');
  assert.equal(a4Chinchou.stageJa,'たね');
  assert.equal(a4Chinchou.nationalDexNumber,170);
  assert.equal(a4Chinchou.weaknessText,'闘');
  assert.equal(a4Chinchou.weaknessValue,'+20');
  assert.equal(a4Chinchou.retreatCost,1);
  assert.deepEqual(a4Chinchou.retreatEnergyIcons,['無']);
  assert.deepEqual([a4Chinchou.attacks[0].name,a4Chinchou.attacks[0].damage,a4Chinchou.attacks[0].cost,a4Chinchou.attacks[0].effect],
    ['ピッカリだま','10',{'雷':1},'']);

  const a4Lanturn=details['A4-065'];
  assert.equal(a4Lanturn.nameJa,'ランターンex');
  assert.equal(a4Lanturn.hp,150);
  assert.equal(a4Lanturn.typeJa,'雷');
  assert.equal(a4Lanturn.stageJa,'1進化');
  assert.equal(a4Lanturn.nationalDexNumber,171);
  assert.equal(a4Lanturn.weaknessText,'闘');
  assert.equal(a4Lanturn.weaknessValue,'+20');
  assert.equal(a4Lanturn.retreatCost,2);
  assert.deepEqual(a4Lanturn.retreatEnergyIcons,['無','無']);
  assert.deepEqual([a4Lanturn.attacks[0].name,a4Lanturn.attacks[0].damage,a4Lanturn.attacks[0].cost,a4Lanturn.attacks[0].effect],
    ['シグナルフラッシュ','80',{'雷':1,'無':2},'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。ウラなら、相手のバトルポケモンをこんらんにする。']);

  const a4Pichu=details['A4-066'];
  assert.equal(a4Pichu.nameJa,'ピチュー');
  assert.equal(a4Pichu.hp,30);
  assert.equal(a4Pichu.typeJa,'雷');
  assert.equal(a4Pichu.stageJa,'たね');
  assert.equal(a4Pichu.nationalDexNumber,172);
  assert.equal(a4Pichu.weaknessText,'—');
  assert.equal(a4Pichu.retreatCost,0);
  assert.deepEqual(a4Pichu.retreatEnergyIcons,[]);
  assert.deepEqual([a4Pichu.attacks[0].name,a4Pichu.attacks[0].damage,a4Pichu.attacks[0].cost,a4Pichu.attacks[0].effect],
    ['ぱちぱちトス','',{},'自分のエネルギーゾーンから雷エネルギーを1個出し、ベンチのたねポケモンにつける。']);

  const a4Mareep=details['A4-067'];
  assert.equal(a4Mareep.nameJa,'メリープ');
  assert.equal(a4Mareep.hp,60);
  assert.equal(a4Mareep.typeJa,'雷');
  assert.equal(a4Mareep.stageJa,'たね');
  assert.equal(a4Mareep.nationalDexNumber,179);
  assert.equal(a4Mareep.weaknessText,'闘');
  assert.equal(a4Mareep.weaknessValue,'+20');
  assert.equal(a4Mareep.retreatCost,1);
  assert.deepEqual(a4Mareep.retreatEnergyIcons,['無']);
  assert.deepEqual([a4Mareep.attacks[0].name,a4Mareep.attacks[0].damage,a4Mareep.attacks[0].cost,a4Mareep.attacks[0].effect],
    ['バチバチ','20',{'雷':1},'']);

  const a4Flaaffy=details['A4-068'];
  assert.equal(a4Flaaffy.nameJa,'モココ');
  assert.equal(a4Flaaffy.hp,90);
  assert.equal(a4Flaaffy.typeJa,'雷');
  assert.equal(a4Flaaffy.stageJa,'1進化');
  assert.equal(a4Flaaffy.nationalDexNumber,180);
  assert.equal(a4Flaaffy.weaknessText,'闘');
  assert.equal(a4Flaaffy.weaknessValue,'+20');
  assert.equal(a4Flaaffy.retreatCost,2);
  assert.deepEqual(a4Flaaffy.retreatEnergyIcons,['無','無']);
  assert.deepEqual([a4Flaaffy.attacks[0].name,a4Flaaffy.attacks[0].damage,a4Flaaffy.attacks[0].cost,a4Flaaffy.attacks[0].effect],
    ['エレキック','50',{'雷':2},'']);

  const verifiedIonoAlternatePrints={
    'B2a-089':['ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。'],
    'B2a-106':['ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。'],
    'A4b-340':['ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。'],
    'A4b-341':['ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。']
  };
  for(const [id,[name,effect]] of Object.entries(verifiedIonoAlternatePrints)){
    const card=details[id];
    assert.ok(card,id+' Iono alternate print exists');
    assert.equal(card.nameJa,name,id+' exact Japanese name');
    assert.equal(card.trainerTypeJa,'サポート',id+' Supporter subtype');
    assert.equal(card.cardEffectAvailable,true,id+' Japanese effect availability');
    assert.equal(card.cardEffectText,effect,id+' exact Japanese printed effect');
  }

  const megaBlaziken=details['B1-036'];
  assert.equal(megaBlaziken.hp,210,'Mega Blaziken ex HP');
  assert.equal(megaBlaziken.nationalDexNumber,257,'Mega Blaziken ex Pokédex number');
  assert.equal(megaBlaziken.weaknessText,'水','Mega Blaziken ex Water Weakness');
  assert.equal(megaBlaziken.weaknessValue,'+20','Mega Blaziken ex Weakness modifier');
  assert.equal(megaBlaziken.retreatCost,1,'Mega Blaziken ex Retreat Cost');
  assert.deepEqual(megaBlaziken.retreatEnergyIcons,['無'],'Mega Blaziken ex Retreat icon');
  assert.deepEqual(
    [megaBlaziken.attacks[0].name,megaBlaziken.attacks[0].damage,megaBlaziken.attacks[0].cost,megaBlaziken.attacks[0].effect],
    ['メガバーニング','120',{'炎':2},'このポケモンから炎エネルギーを1個トラッシュ。相手のバトルポケモンをやけどにする。'],
    'Mega Blaziken ex exact Japanese attack fields'
  );
  const charizardY=details['B1a-014'];
  assert.equal(charizardY.hp,220,'Mega Charizard Y ex HP');
  assert.equal(charizardY.nationalDexNumber,6,'Mega Charizard Y ex Pokédex number');
  assert.equal(charizardY.weaknessText,'水','Mega Charizard Y ex Water Weakness');
  assert.equal(charizardY.retreatCost,2,'Mega Charizard Y ex Retreat Cost');
  assert.deepEqual(charizardY.attacks[0].cost,{'炎':3,'無':1},'Mega Charizard Y ex Energy cost');
  assert.deepEqual([charizardY.attacks[0].name,charizardY.attacks[0].damage,charizardY.attacks[0].effect],
    ['グレンダイブ','250','このポケモンにも50ダメージ。'],'Mega Charizard Y ex attack data');

  const gyarados=details['B1-052'];
  assert.equal(gyarados.hp,210,'Mega Gyarados ex HP');
  assert.equal(gyarados.nationalDexNumber,130,'Mega Gyarados ex Pokédex number');
  assert.equal(gyarados.weaknessText,'雷','Mega Gyarados ex Lightning Weakness');
  assert.equal(gyarados.retreatCost,3,'Mega Gyarados ex Retreat Cost');
  assert.deepEqual(gyarados.attacks[0].cost,{'水':3,'無':1},'Mega Gyarados ex Energy cost');
  assert.deepEqual([gyarados.attacks[0].name,gyarados.attacks[0].damage,gyarados.attacks[0].effect],
    ['メガブラスター','140','相手の山札を上から3枚トラッシュ。'],'Mega Gyarados ex attack data');

    const {applyJapaneseBattleCardPatches,japaneseBattleCardPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const seed=[
    {id:'c_mega_blaziken_ex',name:'メガバシャーモex',stage:'Basic',hp:200,retreat:1,weakness:'Water',attacks:[{name:'ブレイズキック',cost:['Fire','Fire'],damage:140,text:''}]},
    {id:'c_mega_charizard_y',name:'メガリザードンYex',stage:'Stage2',hp:220,retreat:1,weakness:'Water',attacks:[{name:'クリムゾンダイブ',cost:['Fire','Fire','Colorless'],damage:210,text:'このポケモンにも30ダメージ。'}]},
    {id:'c_mega_gyarados_ex',name:'メガギャラドスex',stage:'Basic',hp:210,retreat:3,weakness:'Lightning',attacks:[{name:'メガハイドロテール',cost:['Water','Water','Water','Colorless'],damage:180,text:''}]}
  ];
  applyJapaneseBattleCardPatches(seed);
  assert.deepEqual(
    [seed[0].stage,seed[0].hp,seed[0].attacks[0].name,seed[0].attacks[0].cost,seed[0].attacks[0].damage,seed[0].attacks[0].genericEffect],
    ['Stage2',210,'メガバーニング',['Fire','Fire'],120,{discardEnergy:1,energyType:'Fire',opponentStatuses:['Burned']}],
    'Mega Blaziken ex battle data'
  );
  assert.deepEqual(
    [seed[1].stage,seed[1].hp,seed[1].retreat,seed[1].attacks[0].name,seed[1].attacks[0].cost,seed[1].attacks[0].damage,seed[1].attacks[0].genericEffect],
    ['Stage2',220,2,'グレンダイブ',['Fire','Fire','Fire','Colorless'],250,{selfDamage:50}],
    'Mega Charizard Y ex battle data'
  );
  assert.deepEqual(
    [seed[2].stage,seed[2].hp,seed[2].retreat,seed[2].attacks[0].name,seed[2].attacks[0].cost,seed[2].attacks[0].damage,seed[2].attacks[0].genericEffect],
    ['Stage1',210,3,'メガブラスター',['Water','Water','Water','Colorless'],140,{discardTopOpponentDeck:3}],
    'Mega Gyarados ex battle data'
  );
  assert.equal(japaneseBattleCardPatches['c_mega_blaziken_ex'].attacks[0].damage,120);
  assert.equal(japaneseBattleCardPatches['c_mega_charizard_y'].attacks[0].damage,250);
  assert.equal(japaneseBattleCardPatches['c_mega_gyarados_ex'].attacks[0].damage,140);
  const wrongBattleIdentity=[{id:'c_mega_blaziken_ex',name:'別のカード',stage:'Basic',hp:200,attacks:[]}];
  assert.throws(()=>applyJapaneseBattleCardPatches(wrongBattleIdentity),/identity mismatch/);

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER));
  assert.ok(patched.includes('const japaneseBattleCardPatches ='));
  assert.ok(patched.includes('メガバーニング'));
  assert.ok(patched.includes('cardEffectText'),'runtime patch includes Trainer printed-effect fields');
  assert.ok(patched.includes('おさかなネット'),'runtime patch includes A3 Trainer data');
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'middleware patch idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1);
  console.log('Verified Japanese A3-017 through A3-048, Mega Pinsir ex, and Mega Ampharos ex, and Mega Absol ex, and Mega Venusaur ex, and Mega Blastoise ex detail patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
