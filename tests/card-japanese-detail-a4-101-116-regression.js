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
 applyJapaneseCardDetailFieldPatches(details);
 applyJapaneseAbilityPatches(details);
 const expected={
  "A4-101": {
    "name": "バルキー",
    "hp": 30,
    "type": "闘",
    "stage": "たね",
    "dex": 236,
    "weakness": "—",
    "modifier": null,
    "retreat": 0,
    "cost": {},
    "attack": "ばしばしナックル",
    "damage": "20",
    "effect": ""
  },
  "A4-102": {
    "name": "カポエラー",
    "hp": 80,
    "type": "闘",
    "stage": "たね",
    "dex": 237,
    "weakness": "超",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 1
    },
    "attack": "つきぬけスピン",
    "damage": "20",
    "effect": "相手のベンチポケモン1匹にも20ダメージ。"
  },
  "A4-103": {
    "name": "ヨーギラス",
    "hp": 60,
    "type": "闘",
    "stage": "たね",
    "dex": 246,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "たいあたり",
    "damage": "10",
    "effect": ""
  },
  "A4-104": {
    "name": "サナギラス",
    "hp": 80,
    "type": "闘",
    "stage": "1進化",
    "dex": 247,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "無": 2
    },
    "attack": "ガードプレス",
    "damage": "20",
    "effect": "次の相手の番、このポケモンが受けるワザのダメージを-30する。"
  },
  "A4-105": {
    "name": "カメテテ",
    "hp": 80,
    "type": "闘",
    "stage": "たね",
    "dex": 688,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 1,
      "無": 1
    },
    "attack": "ダブルチョップ",
    "damage": "30×",
    "effect": "コインを2回投げ、オモテの数×30ダメージ。"
  },
  "A4-106": {
    "name": "ガメノデス",
    "hp": 120,
    "type": "闘",
    "stage": "1進化",
    "dex": 689,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 1,
      "無": 2
    },
    "attack": "ばくれつチョップ",
    "damage": "70",
    "effect": ""
  },
  "A4-107": {
    "name": "ズバット",
    "hp": 50,
    "type": "悪",
    "stage": "たね",
    "dex": 41,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "どくのキバ",
    "damage": "10",
    "effect": "相手のバトルポケモンをどくにする。"
  },
  "A4-108": {
    "name": "ゴルバット",
    "hp": 70,
    "type": "悪",
    "stage": "1進化",
    "dex": 42,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "どくのキバ",
    "damage": "20",
    "effect": "相手のバトルポケモンをどくにする。"
  },
  "A4-109": {
    "name": "クロバットex",
    "hp": 170,
    "type": "悪",
    "stage": "2進化",
    "dex": 169,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "ベノムスラッシュ",
    "damage": "70",
    "effect": "相手のバトルポケモンをどくにする。"
  },
  "A4-110": {
    "name": "イトマル",
    "hp": 60,
    "type": "悪",
    "stage": "たね",
    "dex": 167,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "つきさす",
    "damage": "20",
    "effect": ""
  },
  "A4-111": {
    "name": "アリアドス",
    "hp": 80,
    "type": "悪",
    "stage": "1進化",
    "dex": 168,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "しばりつける",
    "damage": "40",
    "effect": "次の相手の番、このワザを受けたポケモンはにげるができない。"
  },
  "A4-112": {
    "name": "ブラッキーex",
    "hp": 140,
    "type": "悪",
    "stage": "1進化",
    "dex": 197,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "悪": 2
    },
    "attack": "やみのキバ",
    "damage": "80",
    "effect": "",
    "abilityName": "ダークチェイス",
    "abilityEffect": "このポケモンがバトル場にいるなら、自分の番に1回使える。相手のベンチのダメージを受けているポケモンを1匹選び、バトルポケモンと入れ替える。"
  },
  "A4-113": {
    "name": "ヤミカラス",
    "hp": 60,
    "type": "悪",
    "stage": "たね",
    "dex": 198,
    "weakness": "雷",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "おどろかす",
    "damage": "",
    "effect": "コインを1回投げオモテなら、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。"
  },
  "A4-114": {
    "name": "ドンカラス",
    "hp": 120,
    "type": "悪",
    "stage": "1進化",
    "dex": 430,
    "weakness": "雷",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "悪": 1,
      "無": 1
    },
    "attack": "ダークカッター",
    "damage": "60",
    "effect": ""
  },
  "A4-115": {
    "name": "ニューラ",
    "hp": 60,
    "type": "悪",
    "stage": "たね",
    "dex": 215,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "悪": 1
    },
    "attack": "ひっかく",
    "damage": "20",
    "effect": ""
  },
  "A4-116": {
    "name": "マニューラ",
    "hp": 80,
    "type": "悪",
    "stage": "1進化",
    "dex": 461,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 0,
    "cost": {
      "悪": 1
    },
    "attack": "きりさく",
    "damage": "50",
    "effect": ""
  }
};
 for(const [id,spec] of Object.entries(expected)){
  assert.ok(raw[id]&&raw[id].identityVerified===true,id+' exact print identity');
  const card=details[id];
  assert.equal(card.nameJa,spec.name,id+' Japanese name');
  assert.equal(card.hp,spec.hp,id+' HP');
  assert.equal(card.typeJa,spec.type,id+' type');
  assert.equal(card.stageJa,spec.stage,id+' evolution stage');
  assert.equal(card.nationalDexNumber,spec.dex,id+' National Pokédex number');
  assert.equal(card.weaknessText,spec.weakness,id+' Weakness or explicit absence');
  assert.equal(card.weaknessValue??null,spec.modifier,id+' Weakness modifier');
  assert.equal(card.retreatCost,spec.retreat,id+' Retreat Cost');
  assert.deepEqual(card.retreatEnergyIcons,Array(spec.retreat).fill('無'),id+' Retreat icons');
  assert.equal(card.attacks.length,1,id+' attack count');
  assert.equal(card.attacks[0].name,spec.attack,id+' attack name');
  assert.deepEqual(card.attacks[0].cost,spec.cost,id+' complete attack Energy cost');
  assert.equal(String(card.attacks[0].damage??''),spec.damage,id+' printed damage notation');
  assert.equal(card.attacks[0].effect,spec.effect,id+' printed Japanese effect');
  if(spec.abilityName) assert.deepEqual(card.abilities,[{name:spec.abilityName,effect:spec.abilityEffect}],id+' Ability text');
  else assert.deepEqual(card.abilities,[],id+' has no Ability');
  assert.ok(japaneseCardDetailFieldPatches[id],id+' guarded patch');
 }
 const badWeakness=JSON.parse(JSON.stringify(raw)); badWeakness['A4-102'].weaknessText='草';
 assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value for A4-102/i);
 const badRetreat=JSON.parse(JSON.stringify(raw)); badRetreat['A4-116'].retreatCost=2;
 assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost for A4-116/i);
 console.log('A4-101 to A4-116 Japanese print-data regression passed (16 prints).');
})().catch(e=>{console.error(e);process.exitCode=1;});
