'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {
  applyJapaneseCardDetailFieldPatches,
  japaneseCardDetailFieldPatches
}=require('../functions/japanese-card-detail-field-patches.mjs');

const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end=html.indexOf(';\n    const japaneseCardDetail',start);
assert.ok(start>=0&&end>start,'embedded Japanese card details exist');
const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
const details=JSON.parse(JSON.stringify(raw));
applyJapaneseCardDetailFieldPatches(details);

const expected={
  'A4-151':{
    name:'エレメンタルつけかえ',type:'グッズ',
    effect:'自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。'
  },
  'A4-152':{
    name:'ゼニガメじょうろ',type:'グッズ',
    effect:'相手のバトルポケモンから{R}エネルギーを1個トラッシュ。'
  },
  'A4-153':{
    name:'鋼鉄のまえかけ',type:'ポケモンのどうぐ',
    effect:'このカードをつけている{M}ポケモンが、相手のポケモンから受けるワザのダメージを-10し、特殊状態にならず、受けている特殊状態は、すべて回復。'
  },
  'A4-154':{
    name:'ダークペンダント',type:'ポケモンのどうぐ',
    effect:'このカードをつけている{D}ポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。'
  },
  'A4-155':{
    name:'レスキュースカーフ',type:'ポケモンのどうぐ',
    effect:'このカードをつけているポケモンが、相手のポケモンからワザのダメージを受けてきぜつしたとき、トラッシュせず、手札にもどす。'
  },
  'A4-156':{
    name:'イツキ',type:'サポート',
    effect:'この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。'
  },
  'A4-157':{
    name:'コトネ',type:'サポート',
    effect:'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。'
  },
  'A4-158':{
    name:'シルバー',type:'サポート',
    effect:'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。'
  },
  'A4-159':{
    name:'釣り人',type:'サポート',
    effect:'コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。'
  },
  'A4-160':{
    name:'ミカン',type:'サポート',
    effect:'次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。'
  },
  'A4-161':{
    name:'やまおとこ',type:'サポート',
    effect:'自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。'
  },
  'A4-196':{
    name:'イツキ',type:'サポート',
    effect:'この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。'
  },
  'A4-197':{
    name:'コトネ',type:'サポート',
    effect:'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。'
  },
  'A4-198':{
    name:'シルバー',type:'サポート',
    effect:'相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。'
  },
  'A4-199':{
    name:'釣り人',type:'サポート',
    effect:'コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。'
  },
  'A4-200':{
    name:'ミカン',type:'サポート',
    effect:'次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。'
  },
  'A4-201':{
    name:'やまおとこ',type:'サポート',
    effect:'自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。'
  }
};

assert.equal(Object.keys(expected).length,17,'this audit covers exactly 17 Trainer prints');
for(const [id,spec] of Object.entries(expected)){
  const source=raw[id];
  const card=details[id];
  assert.ok(source,id+' exact catalogue print record exists');
  assert.equal(source.id,id,id+' embedded print ID');
  assert.equal(source.identityVerified,true,id+' print identity marker is present');
  assert.equal(source.nameJa,spec.name,id+' Japanese card name');
  assert.equal(source.trainerTypeJa,spec.type,id+' Trainer subtype');
  assert.equal(source.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id,id+' print-specific detail reference');
  assert.ok(source.secondarySourceUrl,id+' independent Japanese reference exists');
  assert.equal(card.cardEffectAvailable,true,id+' card effect is marked present');
  assert.equal(card.cardEffectText,spec.effect,id+' complete Japanese card-face effect text');
  assert.ok(japaneseCardDetailFieldPatches[id],id+' exact-print patch is registered');
}

const reprintPairs=[
  ['A4-156','A4-196'],
  ['A4-157','A4-197'],
  ['A4-158','A4-198'],
  ['A4-159','A4-199'],
  ['A4-160','A4-200'],
  ['A4-161','A4-201']
];
for(const [baseId,alternateId] of reprintPairs){
  assert.equal(details[baseId].nameJa,details[alternateId].nameJa,
    alternateId+' must retain its own print ID but matching card name');
  assert.equal(details[baseId].trainerTypeJa,details[alternateId].trainerTypeJa,
    alternateId+' Trainer subtype must match its corresponding print');
  assert.equal(details[baseId].cardEffectText,details[alternateId].cardEffectText,
    alternateId+' effect text must independently match the paired print');
  assert.notEqual(baseId,alternateId,'alternate artwork must remain a separate catalogue print');
}

const twice=JSON.parse(JSON.stringify(details));
applyJapaneseCardDetailFieldPatches(twice);
assert.deepEqual(twice,details,'the 17 print-scoped effect-text patches must be idempotent');

const conflicting=JSON.parse(JSON.stringify(raw));
conflicting['A4-154'].cardEffectText='相手の手札をすべてトラッシュする。';
assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflicting),/conflicting Trainer effect text for A4-154/,
  'a conflicting existing effect must fail closed instead of being overwritten');

console.log('A4 Trainer Japanese detail regression passed for 17 exact print IDs; strict gameplay certification remains a separate gate.');
