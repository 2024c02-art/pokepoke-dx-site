'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const {applyJapaneseCardDetailFieldPatches,japaneseCardDetailFieldPatches}=await import('../functions/japanese-card-detail-field-patches.mjs');
 const {applyJapaneseAbilityPatches}=await import('../functions/japanese-ability-details.mjs');
 const html=fs.readFileSync('index.html','utf8');
 const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
 const end=html.indexOf(';' + String.fromCharCode(10) + '    const japaneseCardDetail',start);
 assert.ok(start>=0&&end>start,'embedded Japanese card detail object exists');
 const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
 const details=JSON.parse(JSON.stringify(raw));
 applyJapaneseCardDetailFieldPatches(details);applyJapaneseAbilityPatches(details);
 const expected={
  "A4-117": {
    "name": "デルビル",
    "hp": 60,
    "type": "悪",
    "stage": "たね",
    "dex": 228,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 2
    },
    "attack": "かみつく",
    "damage": "40",
    "effect": ""
  },
  "A4-118": {
    "name": "ヘルガー",
    "hp": 110,
    "type": "悪",
    "stage": "1進化",
    "dex": 229,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "悪": 3
    },
    "attack": "スナッチダイブ",
    "damage": "70",
    "effect": "相手の手札からランダムに1枚トラッシュ。"
  },
  "A4-119": {
    "name": "バンギラス",
    "hp": 160,
    "type": "悪",
    "stage": "2進化",
    "dex": 248,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 4,
    "cost": {
      "悪": 3,
      "無": 1
    },
    "attack": "バスターテール",
    "damage": "130",
    "effect": "",
    "abilityName": "ぶんどりエナジー",
    "abilityEffect": "自分の番に1回使える。自分のポケモン全員から悪エネルギーをすべて、このポケモンにつけ替える。"
  },
  "A4-120": {
    "name": "アブソル",
    "hp": 80,
    "type": "悪",
    "stage": "たね",
    "dex": 359,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "とびこえる",
    "damage": "30",
    "effect": "相手のベンチポケモン1匹に30ダメージ。"
  },
  "A4-121": {
    "name": "フォレトス",
    "hp": 130,
    "type": "鋼",
    "stage": "1進化",
    "dex": 205,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "鋼": 2,
      "無": 1
    },
    "attack": "シェルクラッシュ",
    "damage": "80",
    "effect": ""
  },
  "A4-122": {
    "name": "ハガネール",
    "hp": 150,
    "type": "鋼",
    "stage": "1進化",
    "dex": 208,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 4,
    "cost": {
      "鋼": 1,
      "無": 3
    },
    "attack": "ヘビーインパクト",
    "damage": "110",
    "effect": ""
  },
  "A4-123": {
    "name": "ハッサム",
    "hp": 100,
    "type": "鋼",
    "stage": "1進化",
    "dex": 212,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "鋼": 2
    },
    "attack": "しっぷうづき",
    "damage": "50+",
    "effect": "この番、このポケモンがベンチからバトル場に出ていたなら、50ダメージ追加。"
  },
  "A4-124": {
    "name": "エアームドex",
    "hp": 140,
    "type": "鋼",
    "stage": "たね",
    "dex": 227,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "鋼": 2
    },
    "attack": "はがねのつばさ",
    "damage": "70",
    "effect": "次の相手の番、このポケモンが受けるワザのダメージを-20する。"
  },
  "A4-125": {
    "name": "クチート",
    "hp": 70,
    "type": "鋼",
    "stage": "たね",
    "dex": 303,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "鋼": 1
    },
    "attack": "かみつく",
    "damage": "30",
    "effect": ""
  },
  "A4-126": {
    "name": "ギアル",
    "hp": 60,
    "type": "鋼",
    "stage": "たね",
    "dex": 599,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "鋼": 1
    },
    "attack": "はさむ",
    "damage": "20",
    "effect": ""
  },
  "A4-127": {
    "name": "ギギアル",
    "hp": 80,
    "type": "鋼",
    "stage": "1進化",
    "dex": 600,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "鋼": 1,
      "無": 1
    },
    "attack": "ギアカッター",
    "damage": "40",
    "effect": ""
  },
  "A4-128": {
    "name": "ギギギアル",
    "hp": 150,
    "type": "鋼",
    "stage": "2進化",
    "dex": 601,
    "weakness": "炎",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "鋼": 2,
      "無": 1
    },
    "attack": "ギアスピナー",
    "damage": "70",
    "effect": "次の自分の番、このポケモンの「ギアスピナー」のダメージを+70する。"
  },
  "A4-129": {
    "name": "オニスズメ",
    "hp": 70,
    "type": "無色",
    "stage": "たね",
    "dex": 21,
    "weakness": "雷",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "かっくう",
    "damage": "10",
    "effect": ""
  },
  "A4-130": {
    "name": "オニドリル",
    "hp": 90,
    "type": "無色",
    "stage": "1進化",
    "dex": 22,
    "weakness": "雷",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "むしをついばむ",
    "damage": "30+",
    "effect": "相手のバトルポケモンが草ポケモンなら、40ダメージ追加。"
  },
  "A4-131": {
    "name": "ラッキー",
    "hp": 100,
    "type": "無色",
    "stage": "たね",
    "dex": 113,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "無": 2
    },
    "attack": "まるまる",
    "damage": "",
    "effect": "コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージを受けない。"
  },
  "A4-132": {
    "name": "ハピナス",
    "hp": 150,
    "type": "無色",
    "stage": "1進化",
    "dex": 242,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 4,
    "cost": {
      "無": 3
    },
    "attack": "エナジーブロー",
    "damage": "20+",
    "effect": "このポケモンのエネルギーの数×20ダメージ追加。"
  }
};
 for(const [id,spec] of Object.entries(expected)){
  assert.ok(raw[id]&&raw[id].identityVerified===true,id+' exact print identity');
  const card=details[id];
  assert.equal(card.nameJa,spec.name,id+' Japanese name');
  assert.equal(card.hp,spec.hp,id+' HP');assert.equal(card.typeJa,spec.type,id+' type');
  assert.equal(card.stageJa,spec.stage,id+' evolution stage');
  assert.equal(card.nationalDexNumber,spec.dex,id+' National Pokédex number');
  assert.equal(card.weaknessText,spec.weakness,id+' Weakness type');
  assert.equal(card.weaknessValue??null,spec.modifier,id+' Weakness modifier');
  assert.equal(card.retreatCost,spec.retreat,id+' Retreat Cost');
  assert.deepEqual(card.retreatEnergyIcons,Array(spec.retreat).fill('無'),id+' Retreat icons');
  assert.equal(card.attacks.length,1,id+' attack count');
  assert.equal(card.attacks[0].name,spec.attack,id+' attack name');
  assert.deepEqual(card.attacks[0].cost,spec.cost,id+' attack Energy cost');
  assert.equal(String(card.attacks[0].damage??''),spec.damage,id+' damage notation');
  assert.equal(card.attacks[0].effect,spec.effect,id+' complete Japanese attack effect');
  if(spec.abilityName)assert.deepEqual(card.abilities,[{name:spec.abilityName,effect:spec.abilityEffect}],id+' Ability text');
  else assert.deepEqual(card.abilities,[],id+' has no Ability');
  assert.ok(japaneseCardDetailFieldPatches[id],id+' field patch is registered');
 }
 const badWeakness=JSON.parse(JSON.stringify(raw));badWeakness['A4-117'].weaknessText='闘';
 assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value for A4-117/i);
 const badRetreat=JSON.parse(JSON.stringify(raw));badRetreat['A4-131'].retreatCost=1;
 assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost for A4-131/i);
 console.log('A4-117 to A4-132 Japanese print-data regression passed (16 prints).');
})().catch(e=>{console.error(e);process.exitCode=1;});
