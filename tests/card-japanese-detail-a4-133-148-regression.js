'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {applyJapaneseCardDetailFieldPatches,japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {applyJapaneseAbilityPatches}=await import('../functions/japanese-ability-details.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const end=html.indexOf(';' + String.fromCharCode(10) + '    const japaneseCardDetail',start);
  assert.ok(start>=0&&end>start,'embedded Japanese card details exist');
  const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);

  const expected={
    "A4-133":{name:"ガルーラ",hp:100,type:"無色",stage:"たね",dex:115,weakness:"闘",retreat:3,cost:{"無":1},attack:"ふりおろす",damage:"20+",effect:"相手のバトルポケモンが進化ポケモンなら、40ダメージ追加。"},
    "A4-134":{name:"イーブイ",hp:60,type:"無色",stage:"たね",dex:133,weakness:"闘",retreat:1,cost:{"無":1},attack:"ともだちをさがす",damage:"",effect:"自分の山札からポケモンをランダムに1枚、手札に加える。"},
    "A4-135":{name:"ポリゴン",hp:60,type:"無色",stage:"たね",dex:137,weakness:"闘",retreat:1,cost:{"無":1},attack:"ぶつかる",damage:"20",effect:""},
    "A4-136":{name:"ポリゴン2",hp:80,type:"無色",stage:"1進化",dex:233,weakness:"闘",retreat:2,cost:{"無":2},attack:"かいてんアタック",damage:"40",effect:"",abilityName:"バグしんか",abilityEffect:"自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンから進化するカードを、自分の山札からランダムに1枚、このポケモンにのせて進化させる。"},
    "A4-137":{name:"ポリゴンZ",hp:130,type:"無色",stage:"2進化",dex:474,weakness:"闘",retreat:1,cost:{"無":2},attack:"スロービーム",damage:"70",effect:"次の相手の番、このワザを受けたポケモンの、ワザを使うためのエネルギーを、無色エネルギー1個ぶん多くする。"},
    "A4-138":{name:"オタチ",hp:60,type:"無色",stage:"たね",dex:161,weakness:"闘",retreat:1,cost:{"無":1},attack:"ひっかく",damage:"20",effect:""},
    "A4-139":{name:"オオタチ",hp:90,type:"無色",stage:"1進化",dex:162,weakness:"闘",retreat:1,cost:{"無":1},attack:"テールスマッシュ",damage:"80",effect:"コインを1回投げウラなら、このワザは失敗。"},
    "A4-140":{name:"ホーホー",hp:50,type:"無色",stage:"たね",dex:163,weakness:"雷",retreat:1,cost:{"無":2},attack:"つばさでうつ",damage:"30",effect:"",abilityName:"ふみん",abilityEffect:"このポケモンはねむりにならない。"},
    "A4-141":{name:"ヨルノズク",hp:100,type:"無色",stage:"1進化",dex:164,weakness:"雷",retreat:1,cost:{"無":3},attack:"そらをとぶ",damage:"90",effect:"コインを1回投げウラなら、このワザは失敗。オモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。"},
    "A4-142":{name:"エイパム",hp:50,type:"無色",stage:"たね",dex:190,weakness:"闘",retreat:1,cost:{"無":1},attack:"さるまね",damage:"",effect:"自分の手札が、相手の手札と同じ枚数になるように、山札を引く。"},
    "A4-143":{name:"エテボース",hp:100,type:"無色",stage:"1進化",dex:424,weakness:"闘",retreat:1,cost:{"無":2},attack:"しっぽパンチ",damage:"40",effect:""},
    "A4-144":{name:"ノコッチ",hp:50,type:"無色",stage:"たね",dex:206,weakness:"闘",retreat:1,cost:{"無":1},attack:"スネークフラッシュ",damage:"20",effect:"コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。"},
    "A4-145":{name:"ヒメグマ",hp:60,type:"無色",stage:"たね",dex:216,weakness:"闘",retreat:1,cost:{"無":1},attack:"みつをなめる",damage:"",effect:"このポケモンのHPを20回復。"},
    "A4-146":{name:"リングマ",hp:120,type:"無色",stage:"1進化",dex:217,weakness:"闘",retreat:3,cost:{"無":3},attack:"ふりまわす",damage:"60+",effect:"コインを2回投げ、オモテの数×20ダメージ追加。"},
    "A4-147":{name:"オドシシ",hp:80,type:"無色",stage:"たね",dex:234,weakness:"闘",retreat:1,cost:{"無":2},attack:"きょうかホーン",damage:"20+",effect:"このポケモンに「ポケモンのどうぐ」がついているなら、50ダメージ追加。"},
    "A4-148":{name:"ドーブル",hp:70,type:"無色",stage:"たね",dex:235,weakness:"闘",retreat:1,cost:{"無":2},attack:"ぬりたくる",damage:"50",effect:"相手のバトルポケモンについているエネルギーをランダムに1個、草・炎・水・雷・超・闘・悪・鋼の中からランダムなタイプに変える。"}
  };
  assert.equal(Object.keys(expected).length,16,'batch size is exactly 16');
  for(const [id,spec] of Object.entries(expected)){
    const source=raw[id];
    const card=details[id];
    assert.ok(source&&source.identityVerified===true,id+' exact print identity');
    assert.ok(source.sourceUrl&&source.sourceUrl.endsWith('/'+id),id+' source references the exact print');
    assert.ok(card,id+' detail record exists');
    assert.equal(card.nameJa,spec.name,id+' Japanese name');
    assert.equal(card.hp,spec.hp,id+' HP');
    assert.equal(card.typeJa,spec.type,id+' type');
    assert.equal(card.stageJa,spec.stage,id+' evolution stage');
    assert.equal(card.nationalDexNumber,spec.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,spec.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,spec.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array(spec.retreat).fill('無'),id+' Retreat Energy icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.equal(card.attacks[0].name,spec.attack,id+' attack name');
    assert.deepEqual(card.attacks[0].cost,spec.cost,id+' attack Energy cost');
    assert.equal(String(card.attacks[0].damage??''),spec.damage,id+' damage');
    assert.equal(card.attacks[0].effect,spec.effect,id+' full Japanese attack effect');
    if(spec.abilityName)assert.deepEqual(card.abilities,[{name:spec.abilityName,effect:spec.abilityEffect}],id+' exact Ability');
    else assert.deepEqual(card.abilities,[],id+' no Ability');
    assert.ok(japaneseCardDetailFieldPatches[id],id+' field patch is registered');
  }
  const wrongWeakness=JSON.parse(JSON.stringify(raw));
  wrongWeakness['A4-140'].weaknessText='闘';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(wrongWeakness),/conflicting Weakness value for A4-140/,
    'the exceptional Lightning Weakness must reject a mismatched existing value');
  const wrongRetreat=JSON.parse(JSON.stringify(raw));
  wrongRetreat['A4-133'].retreatCost=1;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(wrongRetreat),/conflicting Retreat Cost for A4-133/,
    'the three-icon Retreat Cost must reject an unknown existing value');
  const wrongAttack=JSON.parse(JSON.stringify(raw));
  wrongAttack['A4-148'].attacks[0].damage='40';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(wrongAttack),/conflicting damage value for A4-148/,
    'attack correction must reject an unexpected printed damage value');
  const twice=JSON.parse(JSON.stringify(details));
  applyJapaneseCardDetailFieldPatches(twice);
  applyJapaneseAbilityPatches(twice);
  assert.deepEqual(twice,details,'the verified field patches must be idempotent');
  console.log('A4-133 to A4-148 Japanese print-data regression passed (16 prints).');
})().catch(error=>{console.error(error);process.exitCode=1;});
