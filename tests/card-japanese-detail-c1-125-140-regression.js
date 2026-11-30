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
    "id": "C1-125",
    "set": "C1",
    "number": 125,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-125",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-126",
    "set": "C1",
    "number": 126,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-126",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-127",
    "set": "C1",
    "number": 127,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-127",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-128",
    "set": "C1",
    "number": 128,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-128",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-129",
    "set": "C1",
    "number": 129,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-129",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-130",
    "set": "C1",
    "number": 130,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-130",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-131",
    "set": "C1",
    "number": 131,
    "nameJa": "さびれたスタンド",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "スタジアム",
    "cardEffectAvailable": true,
    "cardEffectText": "おたがいのプレイヤーは、自分の番に1回使える。コインを1回投げオモテなら、自分の山札を1枚引く。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-131",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-132",
    "set": "C1",
    "number": 132,
    "nameJa": "フシギバナ",
    "hp": 150,
    "typeJa": "草",
    "stageJa": "2進化",
    "nationalDexNumber": 3,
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
    "isEx": false,
    "abilities": [
      {
        "name": "サニーヒール",
        "effect": "自分の番に1回使える。自分のバトルポケモンのHPを30回復。"
      }
    ],
    "attacks": [
      {
        "name": "ソーラービーム",
        "damage": "90",
        "effect": "",
        "cost": {
          "草": 1,
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-132",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-133",
    "set": "C1",
    "number": 133,
    "nameJa": "タマタマ",
    "hp": 60,
    "typeJa": "草",
    "stageJa": "たね",
    "nationalDexNumber": 102,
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
        "name": "ひとやすみ",
        "damage": "",
        "effect": "このポケモンのHPを20回復。",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-133",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-134",
    "set": "C1",
    "number": 134,
    "nameJa": "シキジカ",
    "hp": 60,
    "typeJa": "草",
    "stageJa": "たね",
    "nationalDexNumber": 585,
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
        "name": "はねまわる",
        "damage": "40",
        "effect": "",
        "cost": {
          "草": 1,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-134",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-135",
    "set": "C1",
    "number": 135,
    "nameJa": "アブリボン",
    "hp": 70,
    "typeJa": "草",
    "stageJa": "1進化",
    "nationalDexNumber": 743,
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
        "name": "みつあつめ",
        "effect": "自分の番に1回使える。レンタルカードの「あまいミツ」を1枚、手札に加える。"
      }
    ],
    "attacks": [
      {
        "name": "むしのさざめき",
        "damage": "40",
        "effect": "",
        "cost": {
          "草": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-135",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-136",
    "set": "C1",
    "number": 136,
    "nameJa": "リザードン",
    "hp": 150,
    "typeJa": "炎",
    "stageJa": "2進化",
    "nationalDexNumber": 6,
    "weaknessText": "水",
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
    "isEx": false,
    "abilities": [
      {
        "name": "フレイムオーラ",
        "effect": "自分のエネルギーゾーンからこのポケモンに炎エネルギーをつけるたび、相手のバトルポケモンに30ダメージ。"
      }
    ],
    "attacks": [
      {
        "name": "ほのおのつばさ",
        "damage": "90",
        "effect": "",
        "cost": {
          "炎": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-136",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-137",
    "set": "C1",
    "number": 137,
    "nameJa": "ラビフット",
    "hp": 70,
    "typeJa": "炎",
    "stageJa": "1進化",
    "nationalDexNumber": 814,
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
    "abilities": [
      {
        "name": "ジャンピングコーチ",
        "effect": "このポケモンがいるかぎり、自分のポケモンが使うワザ「ラビットジャンプ」で投げるコインの数を、3回多くする。"
      }
    ],
    "attacks": [
      {
        "name": "ずつき",
        "damage": "30",
        "effect": "",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-137",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-138",
    "set": "C1",
    "number": 138,
    "nameJa": "ソウブレイズ",
    "hp": 120,
    "typeJa": "炎",
    "stageJa": "1進化",
    "nationalDexNumber": 937,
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
    "isEx": false,
    "abilities": [],
    "attacks": [
      {
        "name": "まきかえす",
        "damage": "70+",
        "effect": "前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、70ダメージ追加。",
        "cost": {
          "炎": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-138",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-139",
    "set": "C1",
    "number": 139,
    "nameJa": "カメックス",
    "hp": 150,
    "typeJa": "水",
    "stageJa": "2進化",
    "nationalDexNumber": 9,
    "weaknessText": "雷",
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
    "isEx": false,
    "abilities": [
      {
        "name": "アクアチャージ",
        "effect": "自分の番に1回使える。自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。"
      }
    ],
    "attacks": [
      {
        "name": "なみのり",
        "damage": "100",
        "effect": "",
        "cost": {
          "水": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-139",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-140",
    "set": "C1",
    "number": 140,
    "nameJa": "パルキア",
    "hp": 120,
    "typeJa": "水",
    "stageJa": "たね",
    "nationalDexNumber": 484,
    "weaknessText": "雷",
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
        "name": "あくうせつだん",
        "damage": "70",
        "effect": "場に出ている相手のスタジアムをトラッシュ。",
        "cost": {
          "水": 2,
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-140",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  }
];
assert.equal(expected.length, 16);
for (const item of expected) assert.deepEqual(details[item.id], item, item.id + ' full Japanese detail');
const report = audit(html);
assert.equal(report.summary.catalogPrints, 3882);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3812);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3808);
assert.equal(report.summary.missingJapaneseDetails, 74);
assert.equal(report.summary.embeddedDetailCoveragePercent, 98.09);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');
console.log('C1-125 through C1-140 Japanese card-detail regressions passed.');
