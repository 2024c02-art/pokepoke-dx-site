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
    "id": "C1-113",
    "set": "C1",
    "number": 113,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-113",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-114",
    "set": "C1",
    "number": 114,
    "nameJa": "ビーダル",
    "hp": 120,
    "typeJa": "無色",
    "stageJa": "1進化",
    "nationalDexNumber": 400,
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
        "name": "かいりき",
        "damage": "80",
        "effect": "",
        "cost": {
          "無": 3
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-114",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-115",
    "set": "C1",
    "number": 115,
    "nameJa": "ミミロル",
    "hp": 50,
    "typeJa": "無色",
    "stageJa": "たね",
    "nationalDexNumber": 427,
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
        "name": "ラビットジャンプ",
        "damage": "20x",
        "effect": "コインを2回投げ、オモテの数×20ダメージ。",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-115",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-116",
    "set": "C1",
    "number": 116,
    "nameJa": "ミミロップ",
    "hp": 100,
    "typeJa": "無色",
    "stageJa": "1進化",
    "nationalDexNumber": 428,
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
        "name": "ラビットジャンプ",
        "damage": "40x",
        "effect": "コインを2回投げ、オモテの数×40ダメージ。",
        "cost": {
          "無": 1
        }
      }
    ],
    "detailAvailable": true,
    "identityVerified": true,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-116",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-117",
    "set": "C1",
    "number": 117,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-117",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-118",
    "set": "C1",
    "number": 118,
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
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-118",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-119",
    "set": "C1",
    "number": 119,
    "nameJa": "あまいミツ",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "グッズ",
    "cardEffectAvailable": true,
    "cardEffectText": "自分のポケモンを1匹選ぶ。ウラが出るまでコインを投げ、オモテの数×20ダメージぶん、そのポケモンのHPを回復。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-119",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-120",
    "set": "C1",
    "number": 120,
    "nameJa": "いいきずぐすり",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "グッズ",
    "cardEffectAvailable": true,
    "cardEffectText": "エネルギーがついている自分のポケモン1匹のHPを40回復。その後、そのポケモンからエネルギーをランダムに1個トラッシュ。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-120",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-121",
    "set": "C1",
    "number": 121,
    "nameJa": "ゴールドスプレー",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "グッズ",
    "cardEffectAvailable": true,
    "cardEffectText": "相手のバトル場の2進化ポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-121",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-122",
    "set": "C1",
    "number": 122,
    "nameJa": "なんでもなおし",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "グッズ",
    "cardEffectAvailable": true,
    "cardEffectText": "自分のバトルポケモンの特殊状態を、すべて回復。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-122",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-123",
    "set": "C1",
    "number": 123,
    "nameJa": "しんかのきせき",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "ポケモンのどうぐ",
    "cardEffectAvailable": true,
    "cardEffectText": "このカードをつけているたねポケモンが、相手のポケモンから受けるワザのダメージを-20する。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-123",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  },
  {
    "id": "C1-124",
    "set": "C1",
    "number": 124,
    "nameJa": "でんきだま",
    "hp": null,
    "typeJa": null,
    "stageJa": null,
    "nationalDexNumber": null,
    "weaknessText": null,
    "weaknessValue": null,
    "trainerTypeJa": "ポケモンのどうぐ",
    "cardEffectAvailable": true,
    "cardEffectText": "このカードをつけている「ピカチュウex」が使うワザの、相手のバトルポケモンへのダメージを+30する。",
    "retreatCost": null,
    "retreatEnergyIcons": [],
    "abilities": [],
    "attacks": [],
    "detailAvailable": true,
    "identityVerified": true,
    "isEx": false,
    "sourceUrl": "https://www.pokemontcgpocket.app/ja/card/C1-124",
    "source": "pokemontcgpocket.app (community database; not official)",
    "secondarySourceUrl": "https://www.pokemontcgpocket.app/ja/set/dual-fusion"
  }
];
for (const item of expected) assert.deepEqual(details[item.id], item, item.id + ' full Japanese detail');
const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3796);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3792);
assert.equal(report.summary.missingJapaneseDetails, 90);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.68);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');
console.log('C1-113 through C1-124 Japanese card-detail regressions passed.');
