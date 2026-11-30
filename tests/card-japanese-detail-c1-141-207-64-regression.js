'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

const html = fs.readFileSync('index.html', 'utf8');
const marker = 'const JAPANESE_CARD_DETAILS = ';
const objectStart = html.indexOf('{', html.indexOf(marker));
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) {
    if (escaped) escaped = false;
    else if (ch === String.fromCharCode(92)) escaped = true;
    else if (ch === quote) quote = '';
    continue;
  }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++;
  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const expected = [
  {
    "id": "C1-141",
    "set": "C1",
    "number": 141,
    "nameJa": "ゲコガシラ",
    "hp": 70,
    "typeJa": "水",
    "stageJa": "1進化",
    "nationalDexNumber": 657,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": true,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [
      {
        "name": "でたとこぶんしん",
        "effect": "自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札から「ゲコガシラ」をランダムに1枚、ベンチに出す。"
      }
    ],
    "attacks": [
      {
        "name": "スプラッシュ",
        "damage": "30",
        "effect": "",
        "cost": {
          "水": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-141",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-142",
    "set": "C1",
    "number": 142,
    "nameJa": "パーモット",
    "hp": 120,
    "typeJa": "雷",
    "stageJa": "2進化",
    "nationalDexNumber": 923,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": true,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [
      {
        "name": "でんきづくり",
        "effect": "自分の番に1回使える。自分のエネルギーゾーンから雷エネルギーを1個出し、バトル場の雷ポケモンにつける。"
      }
    ],
    "attacks": [
      {
        "name": "マッハボルト",
        "damage": "50",
        "effect": "",
        "cost": {
          "雷": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-142",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-143",
    "set": "C1",
    "number": 143,
    "nameJa": "ミミッキュ",
    "hp": 70,
    "typeJa": "超",
    "stageJa": "たね",
    "nationalDexNumber": 778,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ドレスアップ",
        "damage": "20+",
        "effect": "このポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。",
        "cost": {
          "超": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-143",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-144",
    "set": "C1",
    "number": 144,
    "nameJa": "コスモウム",
    "hp": 100,
    "typeJa": "超",
    "stageJa": "1進化",
    "nationalDexNumber": 790,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ぶつかる",
        "damage": "30",
        "effect": "",
        "cost": {
          "無": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-144",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-145",
    "set": "C1",
    "number": 145,
    "nameJa": "ヨーギラス",
    "hp": 50,
    "typeJa": "闘",
    "stageJa": "たね",
    "nationalDexNumber": 246,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "かみつく",
        "damage": "20",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-145",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-146",
    "set": "C1",
    "number": 146,
    "nameJa": "サナギラス",
    "hp": 100,
    "typeJa": "闘",
    "stageJa": "1進化",
    "nationalDexNumber": 247,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ためる",
        "damage": null,
        "effect": "自分のエネルギーゾーンから闘エネルギーを2個出し、このポケモンにつける。",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-146",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-147",
    "set": "C1",
    "number": 147,
    "nameJa": "パルデアドオー",
    "hp": 130,
    "typeJa": "闘",
    "stageJa": "1進化",
    "nationalDexNumber": 980,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "じしん",
        "damage": "130",
        "effect": "自分のベンチポケモン全員にも20ダメージ。",
        "cost": {
          "闘": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-147",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-148",
    "set": "C1",
    "number": 148,
    "nameJa": "ゲンガー",
    "hp": 130,
    "typeJa": "悪",
    "stageJa": "2進化",
    "nationalDexNumber": 94,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ゆうやみどく",
        "damage": "50",
        "effect": "相手のバトルポケモンをどくとねむりにする。",
        "cost": {
          "悪": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-148",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-149",
    "set": "C1",
    "number": 149,
    "nameJa": "ディアルガ",
    "hp": 120,
    "typeJa": "鋼",
    "stageJa": "たね",
    "nationalDexNumber": 483,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ときのほうこう",
        "damage": "70",
        "effect": "相手の山札を上から1枚トラッシュ。",
        "cost": {
          "鋼": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-149",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-150",
    "set": "C1",
    "number": 150,
    "nameJa": "メルメタル",
    "hp": 120,
    "typeJa": "鋼",
    "stageJa": "1進化",
    "nationalDexNumber": 809,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": true,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [
      {
        "name": "メタルスクラム",
        "effect": "このポケモンがいるかぎり、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。この特性は重ならない。"
      }
    ],
    "attacks": [
      {
        "name": "がちんこ",
        "damage": "70",
        "effect": "",
        "cost": {
          "鋼": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-150",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-151",
    "set": "C1",
    "number": 151,
    "nameJa": "ビッパ",
    "hp": 60,
    "typeJa": "無色",
    "stageJa": "たね",
    "nationalDexNumber": 399,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "かじる",
        "damage": "20",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-151",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-153",
    "set": "C1",
    "number": 153,
    "nameJa": "アローラナッシーex",
    "hp": 180,
    "typeJa": "草",
    "stageJa": "1進化",
    "nationalDexNumber": 103,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "くびながハンマー",
        "damage": "100",
        "effect": "相手のベンチポケモンがランダムに1回選ばれ、選ばれたポケモンにも、50ダメージ。",
        "cost": {
          "草": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-153",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-154",
    "set": "C1",
    "number": 154,
    "nameJa": "ホゲータex",
    "hp": 130,
    "typeJa": "炎",
    "stageJa": "たね",
    "nationalDexNumber": 909,
    "weaknessText": "水",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "かみつく",
        "damage": "30",
        "effect": "",
        "cost": {
          "炎": 1
        }
      },
      {
        "name": "げきおこファイヤー",
        "damage": "50+",
        "effect": "このポケモンがダメージを受けているなら、70ダメージ追加。",
        "cost": {
          "無": 1,
          "炎": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-154",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-155",
    "set": "C1",
    "number": 155,
    "nameJa": "メガゲッコウガex",
    "hp": 200,
    "typeJa": "水・悪",
    "stageJa": "2進化",
    "nationalDexNumber": 658,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 0,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [
      {
        "name": "スプラッシュダーク",
        "damage": "100",
        "effect": "次の相手の番、このワザを受けたポケモンはにげるができない。",
        "cost": {
          "水": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-155",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-156",
    "set": "C1",
    "number": 156,
    "nameJa": "ピカチュウex",
    "hp": 120,
    "typeJa": "雷",
    "stageJa": "たね",
    "nationalDexNumber": 25,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ピカパンチ",
        "damage": "30",
        "effect": "",
        "cost": {
          "雷": 1
        }
      },
      {
        "name": "いなずまテール",
        "damage": "130",
        "effect": "このポケモンから雷エネルギーを2個トラッシュ。",
        "cost": {
          "雷": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-156",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-157",
    "set": "C1",
    "number": 157,
    "nameJa": "メガミュウツーXex",
    "hp": 180,
    "typeJa": "超・闘",
    "stageJa": "たね",
    "nationalDexNumber": 150,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "デュアルインパクト",
        "damage": "100+",
        "effect": "場にスタジアムが出ているなら、40ダメージ追加。",
        "cost": {
          "超": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-157",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-158",
    "set": "C1",
    "number": 158,
    "nameJa": "ミュウex",
    "hp": 130,
    "typeJa": "超",
    "stageJa": "たね",
    "nationalDexNumber": 151,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ひみつのみちびき",
        "damage": null,
        "effect": "コインを3回投げ、オモテの数ぶんの超エネルギーを自分のエネルギーゾーンから出し、ベンチの超ポケモンに好きなようにつける。",
        "cost": {
          "超": 1
        }
      },
      {
        "name": "サイコバーン",
        "damage": "60",
        "effect": "",
        "cost": {
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-158",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-159",
    "set": "C1",
    "number": 159,
    "nameJa": "ルガルガンex",
    "hp": 150,
    "typeJa": "闘",
    "stageJa": "1進化",
    "nationalDexNumber": 745,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": true,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [
      {
        "name": "ストライクバック",
        "effect": "このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。"
      }
    ],
    "attacks": [
      {
        "name": "スラッシュクロー",
        "damage": "70",
        "effect": "",
        "cost": {
          "闘": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-159",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-160",
    "set": "C1",
    "number": 160,
    "nameJa": "メガバンギラスex",
    "hp": 240,
    "typeJa": "悪",
    "stageJa": "2進化",
    "nationalDexNumber": 248,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ランページクラッシュ",
        "damage": "180",
        "effect": "自分の山札を上から2枚トラッシュ。",
        "cost": {
          "悪": 2,
          "無": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-160",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-161",
    "set": "C1",
    "number": 161,
    "nameJa": "メガエアームドex",
    "hp": 170,
    "typeJa": "鋼",
    "stageJa": "たね",
    "nationalDexNumber": 227,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "シュレッダークロー",
        "damage": "90+",
        "effect": "ウラが出るまでコインを投げ、オモテの数×50ダメージ追加。",
        "cost": {
          "鋼": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-161",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-162",
    "set": "C1",
    "number": 162,
    "nameJa": "メガカイリューex",
    "hp": 240,
    "typeJa": "ドラゴン",
    "stageJa": "2進化",
    "nationalDexNumber": 149,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ドラゴニックメテオ",
        "damage": null,
        "effect": "相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。",
        "cost": {
          "水": 1,
          "雷": 1,
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-162",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-163",
    "set": "C1",
    "number": 163,
    "nameJa": "ギラティナex",
    "hp": 150,
    "typeJa": "ドラゴン",
    "stageJa": "たね",
    "nationalDexNumber": 487,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "きりさく",
        "damage": "50",
        "effect": "",
        "cost": {
          "無": 2
        }
      },
      {
        "name": "ドラゴンインパクト",
        "damage": "140",
        "effect": "このポケモンからエネルギーをランダムに2個トラッシュ。",
        "cost": {
          "草": 1,
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-163",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-164",
    "set": "C1",
    "number": 164,
    "nameJa": "キテルグマex",
    "hp": 160,
    "typeJa": "無色",
    "stageJa": "1進化",
    "nationalDexNumber": 760,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "isEx": true,
    "abilities": [],
    "attacks": [
      {
        "name": "ひっさつラリアット",
        "damage": "100+",
        "effect": "コインを2回投げ、すべてオモテなら、100ダメージ追加。",
        "cost": {
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-164",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-165",
    "set": "C1",
    "number": 165,
    "nameJa": "カンナ",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "この番、自分の「ジュゴン」「パルシェン」「ラプラス」が使うワザの、相手のポケモン全員へのダメージを+30する。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-165",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-166",
    "set": "C1",
    "number": 166,
    "nameJa": "グリーンの挑発",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "このカードは、自分の場に「フシギバナ」または「リザードン」または「カメックス」または「ピジョット」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-166",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-167",
    "set": "C1",
    "number": 167,
    "nameJa": "セレナの選択",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "自分の山札を上から3枚見て、その中からカードを1枚選び、手札に加える。残りのカードは山札にもどす。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-167",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-168",
    "set": "C1",
    "number": 168,
    "nameJa": "チリ",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "自分のエネルギーゾーンから闘エネルギーを2個出し、「ナマズン」または「パルデアドオー」1匹につける。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-168",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-169",
    "set": "C1",
    "number": 169,
    "nameJa": "フレンドリィショップのお兄さん",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "自分の山札から「いいきずぐすり」「ゴールドスプレー」「なんでもなおし」をランダムに2枚、手札に加える。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-169",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-170",
    "set": "C1",
    "number": 170,
    "nameJa": "ホープトレーナー",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "サポート",
    "cardEffectAvailable": true,
    "cardEffectText": "このカードは、自分の場のポケモンのタイプが3種類以上のときにしか使えない。自分のバトルポケモンを、ベンチポケモンと入れ替える。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-170",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-171",
    "set": "C1",
    "number": 171,
    "nameJa": "アローラナッシーex",
    "hp": 180,
    "typeJa": "草",
    "stageJa": "1進化",
    "nationalDexNumber": 103,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "くびながハンマー",
        "damage": "100",
        "effect": "相手のベンチポケモンがランダムに1回選ばれ、選ばれたポケモンにも、50ダメージ。",
        "cost": {
          "草": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-171",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-172",
    "set": "C1",
    "number": 172,
    "nameJa": "ホゲータex",
    "hp": 130,
    "typeJa": "炎",
    "stageJa": "たね",
    "nationalDexNumber": 909,
    "weaknessText": "水",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "かみつく",
        "damage": "30",
        "effect": "",
        "cost": {
          "炎": 1
        }
      },
      {
        "name": "げきおこファイヤー",
        "damage": "50+",
        "effect": "このポケモンがダメージを受けているなら、70ダメージ追加。",
        "cost": {
          "無": 1,
          "炎": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-172",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-173",
    "set": "C1",
    "number": 173,
    "nameJa": "メガゲッコウガex",
    "hp": 200,
    "typeJa": "水・悪",
    "stageJa": "2進化",
    "nationalDexNumber": 658,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 0,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [
      {
        "name": "スプラッシュダーク",
        "damage": "100",
        "effect": "次の相手の番、このワザを受けたポケモンはにげるができない。",
        "cost": {
          "水": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-173",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-174",
    "set": "C1",
    "number": 174,
    "nameJa": "ピカチュウex",
    "hp": 120,
    "typeJa": "雷",
    "stageJa": "たね",
    "nationalDexNumber": 25,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ピカパンチ",
        "damage": "30",
        "effect": "",
        "cost": {
          "雷": 1
        }
      },
      {
        "name": "いなずまテール",
        "damage": "130",
        "effect": "このポケモンから雷エネルギーを2個トラッシュ。",
        "cost": {
          "雷": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-174",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-175",
    "set": "C1",
    "number": 175,
    "nameJa": "メガミュウツーXex",
    "hp": 180,
    "typeJa": "超・闘",
    "stageJa": "たね",
    "nationalDexNumber": 150,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "デュアルインパクト",
        "damage": "100+",
        "effect": "場にスタジアムが出ているなら、40ダメージ追加。",
        "cost": {
          "超": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-175",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-176",
    "set": "C1",
    "number": 176,
    "nameJa": "ミュウex",
    "hp": 130,
    "typeJa": "超",
    "stageJa": "たね",
    "nationalDexNumber": 151,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ひみつのみちびき",
        "damage": null,
        "effect": "コインを3回投げ、オモテの数ぶんの超エネルギーを自分のエネルギーゾーンから出し、ベンチの超ポケモンに好きなようにつける。",
        "cost": {
          "超": 1
        }
      },
      {
        "name": "サイコバーン",
        "damage": "60",
        "effect": "",
        "cost": {
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-176",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-177",
    "set": "C1",
    "number": 177,
    "nameJa": "ルガルガンex",
    "hp": 150,
    "typeJa": "闘",
    "stageJa": "1進化",
    "nationalDexNumber": 745,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": true,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [
      {
        "name": "ストライクバック",
        "effect": "このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。"
      }
    ],
    "attacks": [
      {
        "name": "スラッシュクロー",
        "damage": "70",
        "effect": "",
        "cost": {
          "闘": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-177",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-178",
    "set": "C1",
    "number": 178,
    "nameJa": "メガバンギラスex",
    "hp": 240,
    "typeJa": "悪",
    "stageJa": "2進化",
    "nationalDexNumber": 248,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ランページクラッシュ",
        "damage": "180",
        "effect": "自分の山札を上から2枚トラッシュ。",
        "cost": {
          "悪": 2,
          "無": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-178",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-179",
    "set": "C1",
    "number": 179,
    "nameJa": "メガエアームドex",
    "hp": 170,
    "typeJa": "鋼",
    "stageJa": "たね",
    "nationalDexNumber": 227,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "シュレッダークロー",
        "damage": "90+",
        "effect": "ウラが出るまでコインを投げ、オモテの数×50ダメージ追加。",
        "cost": {
          "鋼": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-179",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-180",
    "set": "C1",
    "number": 180,
    "nameJa": "メガカイリューex",
    "hp": 240,
    "typeJa": "ドラゴン",
    "stageJa": "2進化",
    "nationalDexNumber": 149,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 4,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ドラゴニックメテオ",
        "damage": null,
        "effect": "相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。",
        "cost": {
          "水": 1,
          "雷": 1,
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-180",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-181",
    "set": "C1",
    "number": 181,
    "nameJa": "ギラティナex",
    "hp": 150,
    "typeJa": "ドラゴン",
    "stageJa": "たね",
    "nationalDexNumber": 487,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "きりさく",
        "damage": "50",
        "effect": "",
        "cost": {
          "無": 2
        }
      },
      {
        "name": "ドラゴンインパクト",
        "damage": "140",
        "effect": "このポケモンからエネルギーをランダムに2個トラッシュ。",
        "cost": {
          "草": 1,
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-181",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-182",
    "set": "C1",
    "number": 182,
    "nameJa": "キテルグマex",
    "hp": 160,
    "typeJa": "無色",
    "stageJa": "1進化",
    "nationalDexNumber": 760,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "isEx": true,
    "abilities": [],
    "attacks": [
      {
        "name": "ひっさつラリアット",
        "damage": "100+",
        "effect": "コインを2回投げ、すべてオモテなら、100ダメージ追加。",
        "cost": {
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-182",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-184",
    "set": "C1",
    "number": 184,
    "nameJa": "プリン",
    "hp": 50,
    "typeJa": "超",
    "stageJa": "たね",
    "nationalDexNumber": 39,
    "weaknessText": "鋼",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "じゅくすいソング",
        "damage": "30",
        "effect": "相手のバトルポケモンをねむりにする。このねむりで投げるコインは2回になり、すべてオモテが出ないと回復しない。",
        "cost": {
          "超": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-184",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-186",
    "set": "C1",
    "number": 186,
    "nameJa": "ブラッキー",
    "hp": 90,
    "typeJa": "悪",
    "stageJa": "1進化",
    "nationalDexNumber": 197,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ムーンレイド",
        "damage": "30+",
        "effect": "相手のバトルポケモンがたねポケモンなら、50ダメージ追加。",
        "cost": {
          "悪": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-186",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-187",
    "set": "C1",
    "number": 187,
    "nameJa": "セレビィ",
    "hp": 70,
    "typeJa": "草",
    "stageJa": "たね",
    "nationalDexNumber": 251,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [
      {
        "name": "タイムリコール",
        "effect": "このポケモンがいるかぎり、自分の進化しているポケモン全員は、進化前に持っていたワザをすべて使える。[ワザを使うためのエネルギーは必要。]"
      }
    ],
    "attacks": [
      {
        "name": "ひらてうち",
        "damage": "30",
        "effect": "",
        "cost": {
          "無": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-187",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-188",
    "set": "C1",
    "number": 188,
    "nameJa": "キモリ",
    "hp": 60,
    "typeJa": "草",
    "stageJa": "たね",
    "nationalDexNumber": 252,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "はたく",
        "damage": "20",
        "effect": "",
        "cost": {
          "草": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-188",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-189",
    "set": "C1",
    "number": 189,
    "nameJa": "ジュプトル",
    "hp": 80,
    "typeJa": "草",
    "stageJa": "1進化",
    "nationalDexNumber": 253,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "スナイプエッジ",
        "damage": null,
        "effect": "相手のベンチポケモン1匹に50ダメージ。",
        "cost": {
          "草": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-189",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-190",
    "set": "C1",
    "number": 190,
    "nameJa": "ヒノアラシ",
    "hp": 60,
    "typeJa": "炎",
    "stageJa": "たね",
    "nationalDexNumber": 155,
    "weaknessText": "水",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "こがす",
        "damage": null,
        "effect": "相手のバトルポケモンをやけどにする。",
        "cost": {
          "炎": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-190",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-191",
    "set": "C1",
    "number": 191,
    "nameJa": "マグマラシ",
    "hp": 80,
    "typeJa": "炎",
    "stageJa": "1進化",
    "nationalDexNumber": 156,
    "weaknessText": "水",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "ねっぷう",
        "damage": "30",
        "effect": "相手のバトルポケモンをやけどにする。",
        "cost": {
          "炎": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-191",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-192",
    "set": "C1",
    "number": 192,
    "nameJa": "パウワウ",
    "hp": 70,
    "typeJa": "水",
    "stageJa": "たね",
    "nationalDexNumber": 86,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "たきのぼり",
        "damage": "40",
        "effect": "",
        "cost": {
          "水": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-192",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-193",
    "set": "C1",
    "number": 193,
    "nameJa": "ジュゴン",
    "hp": 120,
    "typeJa": "水",
    "stageJa": "1進化",
    "nationalDexNumber": 87,
    "weaknessText": "鋼",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "デュアルブリザード",
        "damage": null,
        "effect": "このポケモンから水エネルギーを2個トラッシュし、相手のポケモン2匹に60ダメージ。",
        "cost": {
          "水": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-193",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-194",
    "set": "C1",
    "number": 194,
    "nameJa": "パチリス",
    "hp": 70,
    "typeJa": "雷",
    "stageJa": "たね",
    "nationalDexNumber": 417,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "パチッとくずす",
        "damage": "30+",
        "effect": "自分の山札を上から1枚トラッシュし、そのカードがグッズなら、20ダメージ追加。",
        "cost": {
          "雷": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-194",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-195",
    "set": "C1",
    "number": 195,
    "nameJa": "ケーシィ",
    "hp": 50,
    "typeJa": "超",
    "stageJa": "たね",
    "nationalDexNumber": 63,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ビーム",
        "damage": "30",
        "effect": "",
        "cost": {
          "超": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-195",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-196",
    "set": "C1",
    "number": 196,
    "nameJa": "ユンゲラー",
    "hp": 80,
    "typeJa": "超",
    "stageJa": "1進化",
    "nationalDexNumber": 64,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ねんどうだん",
        "damage": "50",
        "effect": "",
        "cost": {
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-196",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-197",
    "set": "C1",
    "number": 197,
    "nameJa": "フーディン",
    "hp": 130,
    "typeJa": "超",
    "stageJa": "2進化",
    "nationalDexNumber": 65,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "マインドジャック",
        "damage": "50+",
        "effect": "相手のベンチポケモンの数×30ダメージ追加。",
        "cost": {
          "超": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-197",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-198",
    "set": "C1",
    "number": 198,
    "nameJa": "ルナアーラ",
    "hp": 150,
    "typeJa": "超",
    "stageJa": "2進化",
    "nationalDexNumber": 792,
    "weaknessText": "悪",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "がちりんのつばさ",
        "damage": "110",
        "effect": "このポケモンからエネルギーをすべて、ベンチポケモンに好きなようにつけ替える。",
        "cost": {
          "超": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-198",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-199",
    "set": "C1",
    "number": 199,
    "nameJa": "サイホーン",
    "hp": 80,
    "typeJa": "闘",
    "stageJa": "たね",
    "nationalDexNumber": 111,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "つきたおし",
        "damage": "20",
        "effect": "",
        "cost": {
          "闘": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-199",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-200",
    "set": "C1",
    "number": 200,
    "nameJa": "サイドン",
    "hp": 110,
    "typeJa": "闘",
    "stageJa": "1進化",
    "nationalDexNumber": 112,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "メガホーン",
        "damage": "100",
        "effect": "コインを1回投げウラなら、このワザは失敗。",
        "cost": {
          "闘": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-200",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-201",
    "set": "C1",
    "number": 201,
    "nameJa": "モルペコ",
    "hp": 70,
    "typeJa": "悪",
    "stageJa": "たね",
    "nationalDexNumber": 877,
    "weaknessText": "草",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "エネしゃりん",
        "damage": "50",
        "effect": "このポケモンから悪エネルギーを2個、ベンチポケモン1匹につけ替える。",
        "cost": {
          "悪": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-201",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-202",
    "set": "C1",
    "number": 202,
    "nameJa": "ソルガレオ",
    "hp": 160,
    "typeJa": "鋼",
    "stageJa": "2進化",
    "nationalDexNumber": 791,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 3,
    "retreatEnergyIcons": [
      "無",
      "無",
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "にちりんのツメ",
        "damage": "90+",
        "effect": "自分がすでにとったポイントの数×30ダメージ追加。",
        "cost": {
          "鋼": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-202",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-203",
    "set": "C1",
    "number": 203,
    "nameJa": "オニスズメ",
    "hp": 60,
    "typeJa": "無色",
    "stageJa": "たね",
    "nationalDexNumber": 21,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "はばたく",
        "damage": "20",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-203",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-204",
    "set": "C1",
    "number": 204,
    "nameJa": "オニドリル",
    "hp": 90,
    "typeJa": "無色",
    "stageJa": "1進化",
    "nationalDexNumber": 22,
    "weaknessText": "雷",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "abilities": [],
    "attacks": [
      {
        "name": "ドリルくちばし",
        "damage": "50",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-204",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-205",
    "set": "C1",
    "number": 205,
    "nameJa": "ヒスイゾロア",
    "hp": 60,
    "typeJa": "無色",
    "stageJa": "たね",
    "nationalDexNumber": 570,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "はしゃぐ",
        "damage": null,
        "effect": "このポケモンをベンチポケモンと入れ替える。",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-205",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-206",
    "set": "C1",
    "number": 206,
    "nameJa": "ヌイコグマ",
    "hp": 70,
    "typeJa": "無色",
    "stageJa": "たね",
    "nationalDexNumber": 759,
    "weaknessText": "闘",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 2,
    "retreatEnergyIcons": [
      "無",
      "無"
    ],
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "たたく",
        "damage": "20",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-206",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-207",
    "set": "C1",
    "number": 207,
    "nameJa": "メガジュカインex",
    "hp": 210,
    "typeJa": "草",
    "stageJa": "2進化",
    "nationalDexNumber": 254,
    "weaknessText": "炎",
    "weaknessValue": "+20",
    "trainerTypeJa": null,
    "cardEffectAvailable": false,
    "cardEffectText": "",
    "retreatCost": 1,
    "retreatEnergyIcons": [
      "無"
    ],
    "isEx": true,
    "abilities": [],
    "attacks": [
      {
        "name": "デッドリーテール",
        "damage": "130",
        "effect": "このポケモンから草エネルギーを1個トラッシュ。相手のバトルポケモンをどくにする。",
        "cost": {
          "草": 2
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-207",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  }
];
assert.equal(expected.length, 64);
for (const item of expected) assert.deepEqual(details[item.id], item, item.id + ' full Japanese print detail');
const report = audit(html);
assert.equal(report.summary.catalogPrints, 3882);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3876);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3872);
assert.equal(report.summary.missingJapaneseDetails, 10);
assert.equal(report.summary.embeddedDetailCoveragePercent, 99.74);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');
console.log('C1-141 to C1-207 64-print Japanese detail regressions passed.');
