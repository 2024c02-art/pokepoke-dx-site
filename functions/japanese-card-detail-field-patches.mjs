const PATCH_MARKER = '/* verified Japanese card detail field patch v1 */';
const CARD_LOOKUP_ANCHOR = '    const japaneseCardDetail =';
function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

const japaneseCardDetailFieldPatches = {
  "A1-001": {
    nameJa: "フシギダネ",
    nationalDexNumber: 1,
    weaknessValue: "+20"
  },
  // The exact A1-002 Japanese face shows No.0002 and two Retreat icons.
  // Guard the previous one-icon embedded value before correcting the display data.
  "A1-002": {
    nameJa: "フシギソウ",
    nationalDexNumber: 2,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-003's exact Japanese card face shows No.0003 and three Retreat icons.
  // Guard the previous one-icon embedded value before correcting the display data.
  "A1-003": {
    nameJa: "フシギバナ",
    nationalDexNumber: 3,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  // A1-004 is the separately assessed ex print of Venusaur (National Dex No.0003).
  "A1-004": {
    nameJa: "フシギバナex",
    nationalDexNumber: 3,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  // These five A1 Grass prints were checked against their Japanese card faces.
  // A1-005 is an effect-only attack; the embedded "0" was not printed damage.
  "A1-005": {
    nameJa: "キャタピー",
    nationalDexNumber: 10,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "ともだちをさがす",
      damage: "0",
      effect: "自分の山札から草ポケモンをランダムに1枚、手札に加える。",
      cost: { "無": 1 }
    }],
    attackList: [{
      name: "ともだちをさがす",
      damage: "",
      effect: "自分の山札から草ポケモンをランダムに1枚、手札に加える。",
      cost: { "無": 1 }
    }]
  },
  // The A1-006 card face prints two Retreat Energy icons, not the old one-icon cache value.
  // A1-007 is verified against the exact Japanese Butterfree print: No.0012 and Fire Weakness +20.
  "A1-007": {
    nameJa: "バタフリー",
    nationalDexNumber: 12,
    weaknessValue: "+20"
  },
  "A1-006": {
    nameJa: "トランセル",
    nationalDexNumber: 11,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-008": {
    nameJa: "ビードル",
    nationalDexNumber: 13,
    weaknessValue: "+20"
  },
  // The A1-009 card face prints two Retreat Energy icons, not the old one-icon cache value.
  "A1-009": {
    nameJa: "コクーン",
    nationalDexNumber: 14,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-010": {
    nameJa: "スピアー",
    nationalDexNumber: 15,
    weaknessValue: "+20"
  },
  // A1-011 through A1-015 are checked against the exact Japanese A1 print pages.
  "A1-011": {
    nameJa: "ナゾノクサ",
    nationalDexNumber: 43,
    weaknessValue: "+20"
  },
  "A1-012": {
    nameJa: "クサイハナ",
    nationalDexNumber: 44,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-013": {
    nameJa: "ラフレシア",
    nationalDexNumber: 45,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-014": {
    nameJa: "パラス",
    nationalDexNumber: 46,
    weaknessValue: "+20"
  },
  "A1-015": {
    nameJa: "パラセクト",
    nationalDexNumber: 47,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-016 through A1-020 are checked against the exact Japanese A1 print pages.
  "A1-016": {
    nameJa: "コンパン",
    nationalDexNumber: 48,
    weaknessValue: "+20"
  },
  "A1-017": {
    nameJa: "モルフォン",
    nationalDexNumber: 49,
    weaknessValue: "+20"
  },
  "A1-018": {
    nameJa: "マダツボミ",
    nationalDexNumber: 69,
    weaknessValue: "+20"
  },
  "A1-019": {
    nameJa: "ウツドン",
    nationalDexNumber: 70,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-020": {
    nameJa: "ウツボット",
    nationalDexNumber: 71,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-021 through A1-025 are checked against the exact Japanese A1 print pages.
  "A1-021": {
    nameJa: "タマタマ",
    nationalDexNumber: 102,
    weaknessValue: "+20"
  },
  "A1-022": {
    nameJa: "ナッシー",
    nationalDexNumber: 103,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-023": {
    nameJa: "ナッシーex",
    nationalDexNumber: 103,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-024": {
    nameJa: "モンジャラ",
    nationalDexNumber: 114,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-025": {
    nameJa: "ストライク",
    nationalDexNumber: 123,
    weaknessValue: "+20"
  },
  // A1-026 through A1-030 are checked against the exact Japanese A1 print pages.
  "A1-026": {
    nameJa: "カイロス",
    nationalDexNumber: 127,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-027": {
    nameJa: "モンメン",
    nationalDexNumber: 546,
    weaknessValue: "+20"
  },
  "A1-028": {
    nameJa: "エルフーン",
    nationalDexNumber: 547,
    weaknessValue: "+20"
  },
  "A1-029": {
    nameJa: "チュリネ",
    nationalDexNumber: 548,
    weaknessValue: "+20"
  },
  "A1-030": {
    nameJa: "ドレディア",
    nationalDexNumber: 549,
    weaknessValue: "+20"
  },
  // A1-051 through A1-055 were checked against their Japanese card faces,
  // independent Japanese print records, and the official National Pokédex.
  "A1-051": {
    nameJa: "ヤクデ",
    nationalDexNumber: 850,
    weaknessValue: "+20"
  },
  "A1-052": {
    nameJa: "マルヤクデ",
    nationalDexNumber: 851,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-053": {
    nameJa: "ゼニガメ",
    nationalDexNumber: 7,
    weaknessValue: "+20"
  },
  "A1-054": {
    nameJa: "カメール",
    nationalDexNumber: 8,
    weaknessValue: "+20"
  },
  "A1-055": {
    nameJa: "カメックス",
    nationalDexNumber: 9,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  // A1-056 through A1-060 Water prints checked against Japanese card faces and the National Pokédex.
  "A1-056": {
    nameJa: "カメックスex",
    nationalDexNumber: 9,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-057": {
    nameJa: "コダック",
    nationalDexNumber: 54,
    weaknessValue: "+20"
  },
  "A1-058": {
    nameJa: "ゴルダック",
    nationalDexNumber: 55,
    weaknessValue: "+20"
  },
  "A1-059": {
    nameJa: "ニョロモ",
    nationalDexNumber: 60,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: " ひれカッター",
      damage: "10",
      effect: "",
      cost: { "無": 1 }
    }],
    attackList: [{
      name: "ひれカッター",
      damage: "10",
      effect: "",
      cost: { "無": 1 }
    }]
  },
  "A1-060": {
    nameJa: "ニョロゾ",
    nationalDexNumber: 61,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-061 through A1-065 are checked against their exact Japanese print faces,
  // including National Pokédex numbers, Weakness modifiers, and printed Retreat icons.
  "A1-061": {
    nameJa: "ニョロボン",
    nationalDexNumber: 62,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-062": {
    nameJa: "メノクラゲ",
    nationalDexNumber: 72,
    weaknessValue: "+20"
  },
  "A1-063": {
    nameJa: "ドククラゲ",
    nationalDexNumber: 73,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-064": {
    nameJa: "パウワウ",
    nationalDexNumber: 86,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-065": {
    nameJa: "ジュゴン",
    nationalDexNumber: 87,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  // A1-066 through A1-070 Water prints checked against exact Japanese card faces,
  // independent Japanese print records, and official National Pokédex species numbers.
  "A1-066": {
    nameJa: "シェルダー",
    nationalDexNumber: 90,
    weaknessValue: "+20"
  },
  "A1-067": {
    nameJa: "パルシェン",
    nationalDexNumber: 91,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-068": {
    nameJa: "クラブ",
    nationalDexNumber: 98,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-069": {
    nameJa: "キングラー",
    nationalDexNumber: 99,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"]
  },
  "A1-070": {
    nameJa: "タッツー",
    nationalDexNumber: 116,
    weaknessValue: "+20"
  },
  // A1-071 through A1-075 Water prints checked against exact Japanese card faces,
  // independent Japanese print records, and National Pokédex species numbers.
  "A1-071": {
    nameJa: "シードラ",
    nationalDexNumber: 117,
    weaknessValue: "+20"
  },
  "A1-072": {
    nameJa: "トサキント",
    nationalDexNumber: 118,
    weaknessValue: "+20"
  },
  "A1-073": {
    nameJa: "アズマオウ",
    nationalDexNumber: 119,
    weaknessValue: "+20"
  },
  "A1-074": {
    nameJa: "ヒトデマン",
    nationalDexNumber: 120,
    weaknessValue: "+20"
  },
  "A1-075": {
    nameJa: "スターミー",
    nationalDexNumber: 121,
    weaknessValue: "+20"
  },
  // A1-076 through A1-080 Water prints checked against Japanese card faces,
  // independent Japanese card records, and the official National Pokédex.
  // The A1-076 Japanese attack label was mistranscribed as スプラッシュ;
  // the exact Japanese print reads ハイドロスプラッシュ.
  "A1-076": {
    nameJa: "スターミーex",
    nationalDexNumber: 121,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "スプラッシュ",
      damage: "90",
      effect: "",
      cost: { "水": 2 }
    }],
    attackList: [{
      name: "ハイドロスプラッシュ",
      damage: "90",
      effect: "",
      cost: { "水": 2 }
    }]
  },
  "A1-077": {
    nameJa: "コイキング",
    nationalDexNumber: 129,
    weaknessValue: "+20"
  },
  "A1-078": {
    nameJa: "ギャラドス",
    nationalDexNumber: 130,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無", "無"]
  },
  "A1-079": {
    nameJa: "ラプラス",
    nationalDexNumber: 131,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-080": {
    nameJa: "シャワーズ",
    nationalDexNumber: 134,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-081 through A1-085 Water prints checked against exact Japanese print records
  // and independent Japanese card faces. Correct only the erroneous A1-081 attack name.
  "A1-081": {
    nameJa: "オムナイト",
    nationalDexNumber: 138,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "バブルドレイン",
      damage: "40",
      effect: "",
      cost: { "水": 1 }
    }],
    attackList: [{
      name: "みずでっぽう",
      damage: "40",
      effect: "",
      cost: { "水": 1 }
    }]
  },
  "A1-082": {
    nameJa: "オムスター",
    nationalDexNumber: 139,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-083": {
    nameJa: "フリーザー",
    nationalDexNumber: 144,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "れいとうビーム",
      damage: "60",
      effect: "コインを1回投げ表なら、相手のバトルポケモンをマヒにする。",
      cost: { "水": 2, "無": 1 }
    }],
    attackList: [{
      name: "れいとうビーム",
      damage: "60",
      effect: "コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。",
      cost: { "水": 2, "無": 1 }
    }]
  },
  "A1-084": {
    nameJa: "フリーザーex",
    nationalDexNumber: 144,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"],
    replaceAttackListFrom: [
      {
        name: "アイスウイング",
        damage: "40",
        effect: "",
        cost: { "水": 1, "無": 1 }
      },
      {
        name: "ふぶき",
        damage: "80",
        effect: "相手のベンチポケモンにも全員に10ダメージ。",
        cost: { "水": 3 }
      }
    ],
    attackList: [
      {
        name: "アイスウイング",
        damage: "40",
        effect: "",
        cost: { "水": 1, "無": 1 }
      },
      {
        name: "ふぶき",
        damage: "80",
        effect: "相手のベンチポケモン全員にも10ダメージ。",
        cost: { "水": 3 }
      }
    ]
  },
  "A1-085": {
    nameJa: "コアルヒー",
    nationalDexNumber: 580,
    weaknessValue: "+20"
  },
  // A1-086 through A1-090 Water prints checked against Japanese card pages,
  // the printed attack text, and National Pokédex species numbers.
  "A1-086": {
    nameJa: "スワンナ",
    nationalDexNumber: 581,
    weaknessValue: "+20"
  },
  "A1-087": {
    nameJa: "ケロマツ",
    nationalDexNumber: 656,
    weaknessValue: "+20"
  },
  "A1-088": {
    nameJa: "ゲコガシラ",
    nationalDexNumber: 657,
    weaknessValue: "+20"
  },
  "A1-089": {
    nameJa: "ゲッコウガ",
    nationalDexNumber: 658,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "かすみぎり",
      damage: "70",
      effect: "",
      cost: { "水": 1, "無": 1 }
    }],
    attackList: [{
      name: "かすみぎり",
      damage: "60",
      effect: "",
      cost: { "水": 1, "無": 1 }
    }]
  },
  "A1-090": {
    nameJa: "ナマコブシ",
    nationalDexNumber: 771,
    weaknessValue: "+20"
  },
  // A1-091 through A1-095 bridge the Water and Lightning sections.
  // A1-091's embedded HP 70 conflicts with the verified Japanese print HP 90;
  // replace it only when the exact prior value (70) is still present.
  "A1-091": {
    nameJa: "ハギギシリ",
    nationalDexNumber: 779,
    weaknessValue: "+20",
    hp: 90,
    replaceHpFrom: [70]
  },
  "A1-092": {
    nameJa: "ユキハミ",
    nationalDexNumber: 872,
    weaknessValue: "+20"
  },
  "A1-093": {
    nameJa: "モスノウ",
    nationalDexNumber: 873,
    weaknessValue: "+20"
  },
  "A1-094": {
    nameJa: "ピカチュウ",
    nationalDexNumber: 25,
    weaknessValue: "+20"
  },
  "A1-095": {
    nameJa: "ライチュウ",
    nationalDexNumber: 26,
    weaknessValue: "+20"
  },
  // A1-096 through A1-100 Lightning prints checked against Japanese card faces,
  // the exact attack/Ability text, independent Japanese references, and National Pokédex.
  "A1-096": {
    nameJa: "ピカチュウex",
    nationalDexNumber: 25,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "エレキサークル",
      damage: "30",
      effect: "自分のベンチの雷ポケモンの数×30ダメージ。",
      cost: { "雷": 2 }
    }],
    attackList: [{
      name: "エレキサークル",
      damage: "30×",
      effect: "自分のベンチの雷ポケモンの数×30ダメージ。",
      cost: { "雷": 2 }
    }]
  },
  "A1-097": {
    nameJa: "コイル",
    nationalDexNumber: 81,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "ビッカリだま",
      damage: "20",
      effect: "",
      cost: { "雷": 1 }
    }],
    attackList: [{
      name: "ピッカリだま",
      damage: "20",
      effect: "",
      cost: { "雷": 1 }
    }]
  },
  "A1-098": {
    nameJa: "レアコイル",
    nationalDexNumber: 82,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-099": {
    nameJa: "ビリリダマ",
    nationalDexNumber: 100,
    weaknessValue: "+20"
  },
  "A1-100": {
    nameJa: "マルマイン",
    nationalDexNumber: 101,
    weaknessValue: "+20"
  },
  // A1-101 is verified against the exact Japanese Electabuzz print: No.0125 and Fighting Weakness +20.
  "A1-101": {
    nameJa: "エレブー",
    nationalDexNumber: 125,
    weaknessValue: "+20"
  },
  // A1-102 is verified against the exact Japanese Jolteon print: No.0135 and Fighting Weakness +20.
  "A1-102": {
    nameJa: "サンダース",
    nationalDexNumber: 135,
    weaknessValue: "+20"
  },
  // A1-103 is verified against the exact Japanese Zapdos print: No.0145 and Lightning Weakness +20.
  "A1-103": {
    nameJa: "サンダー",
    nationalDexNumber: 145,
    weaknessValue: "+20"
  },
  "A4-037": {
    nameJa: "クイタラン",
    nationalDexNumber: 631,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "あぶりやき",
      cost: { "炎": 2 },
      damage: "30+",
      effect: "相手のバトルポケモンがやけどなら、60ダメージ追加。"
    }]
  },
  "A4-038": {
    nameJa: "ニョロモ",
    nationalDexNumber: 60,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "みずでっぽう",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-039": {
    nameJa: "ニョロゾ",
    nationalDexNumber: 61,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-040": {
    nameJa: "ニョロトノ",
    nationalDexNumber: 186,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ハイパーボイス",
      cost: { "水": 1, "無": 1 },
      damage: "60",
      effect: ""
    }]
  },

  "A4-045": {
    nameJa: "ギャラドス",
    nationalDexNumber: 130,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "あばれスイング",
      cost: { "水": 2 },
      damage: "20+",
      effect: "自分のベンチの水ポケモンを好きなだけトラッシュし、トラッシュしたベンチポケモンの数×40ダメージ追加。"
    }]
  },
  "A4-046": {
    nameJa: "ワニノコ",
    nationalDexNumber: 158,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-047": {
    nameJa: "アリゲイツ",
    nationalDexNumber: 159,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "かみつく",
      cost: { "水": 1, "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A4-048": {
    nameJa: "オーダイル",
    nationalDexNumber: 160,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "はかいのうず",
      cost: { "水": 2, "無": 1 },
      damage: "90",
      effect: "相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。"
    }]
  },

  "A4-049": {
    nameJa: "マリル",
    nationalDexNumber: 183,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A4-050": {
    nameJa: "マリルリ",
    nationalDexNumber: 184,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "しっぽでたたく",
      cost: { "水": 1, "無": 2 },
      damage: "60",
      effect: ""
    }]
  },
  "A4-051": {
    nameJa: "ウパー",
    nationalDexNumber: 194,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "みずかけ",
      cost: { "水": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-052": {
    nameJa: "ヌオー",
    nationalDexNumber: 195,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "なみのり",
      cost: { "水": 2, "無": 1 },
      damage: "80",
      effect: ""
    }]
  },

  "A4-053": {
    nameJa: "ハリーセン",
    nationalDexNumber: 211,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "どくばり",
      cost: { "水": 1 },
      damage: "20",
      effect: "相手のバトルポケモンをどくにする。"
    }]
  },
  "A4-054": {
    nameJa: "サニーゴ",
    nationalDexNumber: 222,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ともだちをさがす",
      cost: { "無": 1 },
      damage: "",
      effect: "自分の山札からポケモンをランダムに1枚、手札に加える。"
    }]
  },
  "A4-055": {
    nameJa: "テッポウオ",
    nationalDexNumber: 223,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "みずでっぽう",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-056": {
    nameJa: "オクタン",
    nationalDexNumber: 224,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "オクタンほう",
      cost: { "水": 2 },
      damage: "50",
      effect: "このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。この効果は、このワザを受けたポケモンがバトル場をはなれるまで続き、重ならない。"
    }]
  },

  "A4-057": {
    nameJa: "デリバード",
    nationalDexNumber: 225,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ずっこけドロー",
      cost: { "水": 1 },
      damage: "10",
      effect: "自分の山札を1枚引く。"
    }]
  },
  "A4-058": {
    nameJa: "マンタイン",
    nationalDexNumber: 226,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ダイビング",
      cost: { "水": 3, "無": 1 },
      damage: "80",
      effect: "コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。"
    }]
  },
  "A4-059": {
    nameJa: "スイクン",
    nationalDexNumber: 245,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "キュアストリーム",
      cost: { "水": 1, "無": 2 },
      damage: "70",
      effect: "次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。"
    }]
  },
  "A4-060": {
    nameJa: "ヘイガニ",
    nationalDexNumber: 341,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はさむ",
      cost: { "水": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "A4-061": {
    nameJa: "シザリガー",
    nationalDexNumber: 342,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "クラブハンマー", cost: { "水": 2, "無": 1 }, damage: "70", effect: "" }]
  },
  "A4-062": {
    nameJa: "コアルヒー",
    nationalDexNumber: 580,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "みずかけ", cost: { "無": 1 }, damage: "10", effect: "" }]
  },
  "A4-063": {
    nameJa: "スワンナ",
    nationalDexNumber: 581,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "フェザーサイクロン",
      cost: { "無": 2 },
      damage: "60",
      effect: "このポケモンからエネルギーをすべて、ベンチポケモン1匹につけ替える。"
    }]
  },
  "A4-064": {
    nameJa: "チョンチー",
    nationalDexNumber: 170,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "ピッカリだま", cost: { "雷": 1 }, damage: "10", effect: "" }]
  },

  "A4-065": {
    nameJa: "ランターンex",
    nationalDexNumber: 171,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "シグナルフラッシュ",
      cost: { "雷": 1, "無": 2 },
      damage: "80",
      effect: "コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。ウラなら、相手のバトルポケモンをこんらんにする。"
    }]
  },
  "A4-066": {
    nameJa: "ピチュー",
    nationalDexNumber: 172,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ぱちぱちトス",
      cost: {},
      damage: "",
      effect: "自分のエネルギーゾーンから雷エネルギーを1個出し、ベンチのたねポケモンにつける。"
    }]
  },
  "A4-067": {
    nameJa: "メリープ",
    nationalDexNumber: 179,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "バチバチ", cost: { "雷": 1 }, damage: "20", effect: "" }]
  },
  "A4-068": {
    nameJa: "モココ",
    nationalDexNumber: 180,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "エレキック", cost: { "雷": 2 }, damage: "50", effect: "" }]
  },

  // A4-069 to A4-084: Japanese print-face audit batch, 2026-12-06.
  "A4-069": {
    nameJa: "デンリュウ",
    nationalDexNumber: 181,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "かみなりパンチ",
      cost: { "雷": 2 },
      damage: "80+",
      effect: "コインを1回投げオモテなら、40ダメージ追加。ウラなら、このポケモンにも20ダメージ。"
    }]
  },
  "A4-070": {
    nameJa: "エレキッド",
    nationalDexNumber: 239,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ぴりぴりショット",
      cost: { "無": 1 },
      damage: "",
      effect: "相手のベンチポケモン1匹に20ダメージ。"
    }]
  },
  "A4-071": {
    nameJa: "ライコウ",
    nationalDexNumber: 243,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かみなり",
      cost: { "雷": 1, "無": 1 },
      damage: "70",
      effect: "このポケモンにも20ダメージ。"
    }]
  },
  "A4-072": {
    nameJa: "エモンガ",
    nationalDexNumber: 587,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "らくらい",
      cost: { "雷": 1 },
      damage: "40",
      effect: "自分のベンチポケモン1匹にも10ダメージ。"
    }]
  },
  "A4-073": {
    nameJa: "ヤドン",
    nationalDexNumber: 79,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ねむる",
      cost: { "無": 1 },
      damage: "",
      effect: "このポケモンをねむりにする。このポケモンのHPを30回復。"
    }]
  },
  "A4-074": {
    nameJa: "ヤドキング",
    nationalDexNumber: 199,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "サイコキネシス",
      cost: { "超": 1, "無": 1 },
      damage: "10+",
      effect: "相手のバトルポケモンのエネルギーの数×30ダメージ追加。"
    }]
  },
  "A4-075": {
    nameJa: "ムチュール",
    nationalDexNumber: 238,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "ぞわぞわウェーブ",
      cost: { "無": 1 },
      damage: "20×",
      effect: "相手のバトルポケモンのエネルギーの数×20ダメージ。"
    }]
  },
  "A4-076": {
    nameJa: "ルージュラ",
    nationalDexNumber: 124,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "メロメロアタック",
      cost: { "超": 1, "無": 1 },
      damage: "30",
      effect: "コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。"
    }]
  },
  "A4-077": {
    nameJa: "ピィ",
    nationalDexNumber: 173,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    replaceAttackListFrom: [],
    attackList: [{
      name: "きらきらコール",
      cost: { "無": 1 },
      damage: "",
      effect: "自分の山札からポケモンをランダムに1枚、手札に加える。"
    }]
  },
  "A4-078": {
    nameJa: "トゲピー",
    nationalDexNumber: 175,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "あまえる",
      cost: { "無": 1 },
      damage: "",
      effect: "次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。"
    }]
  },
  "A4-079": {
    nameJa: "トゲチック",
    nationalDexNumber: 176,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スピードひこう",
      cost: { "無": 2 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-080": {
    nameJa: "トゲキッス",
    nationalDexNumber: 468,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "マジカルショット",
      cost: { "超": 1, "無": 2 },
      damage: "70",
      effect: ""
    }]
  },
  "A4-081": {
    nameJa: "ネイティ",
    nationalDexNumber: 177,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "つつく",
      cost: { "超": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-082": {
    nameJa: "ネイティオ",
    nationalDexNumber: 178,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ライフダウン",
      cost: { "超": 2 },
      damage: "",
      effect: "コインを1回投げオモテなら、相手のバトルポケモンの残りHPを10にする。"
    }]
  },
  "A4-083": {
    nameJa: "エーフィex",
    nationalDexNumber: 196,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ちょうねんりき",
      cost: { "超": 2 },
      damage: "80",
      effect: ""
    }]
  },
  "A4-084": {
    nameJa: "アンノーン",
    nationalDexNumber: 201,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "めざめるパワー",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },

  // A4-085 through A4-100 checked against matching Japanese card-face and independent card references.
  "A4-085": {
    nameJa: "アンノーン",
    nationalDexNumber: 201,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "めざめるパワー", cost: { "無": 1 }, damage: "20", effect: "" }]
  },
  "A4-086": {
    nameJa: "ソーナンス",
    nationalDexNumber: 202,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "つよめにかえす",
      cost: { "超": 1, "無": 1 },
      damage: "30+",
      effect: "前の相手の番、このポケモンがバトル場でワザのダメージを受けていたなら、50ダメージ追加。"
    }]
  },
  "A4-087": {
    nameJa: "キリンリキ",
    nationalDexNumber: 203,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "サイケこうせん",
      cost: { "超": 1, "無": 2 },
      damage: "50",
      effect: "相手のバトルポケモンをこんらんにする。"
    }]
  },
  "A4-088": {
    nameJa: "ブルー",
    nationalDexNumber: 209,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "ぶつかる", cost: { "超": 1 }, damage: "20", effect: "" }]
  },
  "A4-089": {
    nameJa: "グランブル",
    nationalDexNumber: 210,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ワイルドタックル",
      cost: { "超": 2, "無": 1 },
      damage: "100",
      effect: "このポケモンにも20ダメージ。"
    }]
  },
  "A4-090": {
    nameJa: "ムンナ",
    nationalDexNumber: 517,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "サイコショット", cost: { "超": 1 }, damage: "20", effect: "" }]
  },
  "A4-091": {
    nameJa: "ムシャーナ",
    nationalDexNumber: 518,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ゆめみのまい",
      cost: { "超": 1, "無": 1 },
      damage: "60",
      effect: "おたがいのバトルポケモンをねむりにする。"
    }]
  },
  "A4-092": {
    nameJa: "イワーク",
    nationalDexNumber: 95,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "ずつき", cost: { "無": 3 }, damage: "50", effect: "" }]
  },
  "A4-093": {
    nameJa: "ウソッキー",
    nationalDexNumber: 185,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "いわおとし", cost: { "闘": 2 }, damage: "50", effect: "" }]
  },
  "A4-094": {
    nameJa: "グライガー",
    nationalDexNumber: 207,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "かっくう", cost: { "無": 1 }, damage: "10", effect: "" }]
  },
  "A4-095": {
    nameJa: "グライオン",
    nationalDexNumber: 472,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "するどいキバ", cost: { "無": 2 }, damage: "60", effect: "" }]
  },
  "A4-096": {
    nameJa: "ウリムー",
    nationalDexNumber: 220,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "どろかけ", cost: { "闘": 1, "無": 1 }, damage: "30", effect: "" }]
  },
  "A4-097": {
    nameJa: "イノムー",
    nationalDexNumber: 221,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "とびだしヘッド", cost: { "闘": 2, "無": 1 }, damage: "70", effect: "" }]
  },
  "A4-098": {
    nameJa: "マンムー",
    nationalDexNumber: 473,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "じしん",
      cost: { "闘": 3, "無": 1 },
      damage: "160",
      effect: "自分のベンチポケモン全員にも20ダメージ。"
    }]
  },
  "A4-099": {
    nameJa: "ゴマゾウ",
    nationalDexNumber: 231,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "とつげき",
      cost: { "闘": 1 },
      damage: "30",
      effect: "このポケモンにも10ダメージ。"
    }]
  },
  "A4-100": {
    nameJa: "ドンファンex",
    nationalDexNumber: 232,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ギガントプレス",
      cost: { "闘": 1 },
      damage: "50+",
      effect: "追加で闘エネルギーが2個ついているなら、60ダメージ追加。"
    }]
  },

  // A4-101 through A4-116 checked against matching Japanese print faces and independent card references.
  "A4-101": { nameJa:"バルキー", nationalDexNumber:236, weaknessText:"—", retreatCost:0, retreatEnergyIcons:[], attacks:[{name:"ばしばしナックル",cost:{},damage:"20",effect:""}] },
  "A4-102": { nameJa:"カポエラー", nationalDexNumber:237, weaknessText:"超", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"つきぬけスピン",cost:{"闘":1},damage:"20",effect:"相手のベンチポケモン1匹にも20ダメージ。"}] },
  "A4-103": { nameJa:"ヨーギラス", nationalDexNumber:246, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"たいあたり",cost:{"無":1},damage:"10",effect:""}] },
  "A4-104": { nameJa:"サナギラス", nationalDexNumber:247, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"ガードプレス",cost:{"無":2},damage:"20",effect:"次の相手の番、このポケモンが受けるワザのダメージを-30する。"}] },
  "A4-105": { nameJa:"カメテテ", nationalDexNumber:688, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"ダブルチョップ",cost:{"闘":1,"無":1},damage:"30×",effect:"コインを2回投げ、オモテの数×30ダメージ。"}] },
  "A4-106": { nameJa:"ガメノデス", nationalDexNumber:689, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"ばくれつチョップ",cost:{"闘":1,"無":2},damage:"70",effect:""}] },
  "A4-107": { nameJa:"ズバット", nationalDexNumber:41, weaknessText:"闘", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"どくのキバ",cost:{"悪":1},damage:"10",effect:"相手のバトルポケモンをどくにする。"}] },
  "A4-108": { nameJa:"ゴルバット", nationalDexNumber:42, weaknessText:"闘", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"どくのキバ",cost:{"悪":1},damage:"20",effect:"相手のバトルポケモンをどくにする。"}] },
  "A4-109": { nameJa:"クロバットex", nationalDexNumber:169, weaknessText:"闘", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"ベノムスラッシュ",cost:{"悪":1},damage:"70",effect:"相手のバトルポケモンをどくにする。"}] },
  "A4-110": { nameJa:"イトマル", nationalDexNumber:167, weaknessText:"闘", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"つきさす",cost:{"悪":1},damage:"20",effect:""}] },
  "A4-111": { nameJa:"アリアドス", nationalDexNumber:168, weaknessText:"闘", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"しばりつける",cost:{"悪":1},damage:"40",effect:"次の相手の番、このワザを受けたポケモンはにげるができない。"}] },
  "A4-112": { nameJa:"ブラッキーex", nationalDexNumber:197, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"やみのキバ",cost:{"悪":2},damage:"80",effect:""}] },
  "A4-113": { nameJa:"ヤミカラス", nationalDexNumber:198, weaknessText:"雷", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], replaceAttackListFrom:[], attackList:[{name:"おどろかす",cost:{"悪":1},damage:"",effect:"コインを1回投げオモテなら、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。"}] },
  "A4-114": { nameJa:"ドンカラス", nationalDexNumber:430, weaknessText:"雷", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:2, retreatEnergyIcons:["無","無"], attacks:[{name:"ダークカッター",cost:{"悪":1,"無":1},damage:"60",effect:""}] },
  "A4-115": { nameJa:"ニューラ", nationalDexNumber:215, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:1, retreatEnergyIcons:["無"], attacks:[{name:"ひっかく",cost:{"悪":1},damage:"20",effect:""}] },
  "A4-116": { nameJa:"マニューラ", nationalDexNumber:461, weaknessText:"草", weaknessValue:"+20", replaceWeaknessText:["+20"], retreatCost:0, retreatEnergyIcons:[], attacks:[{name:"きりさく",cost:{"悪":1},damage:"50",effect:""}] },

  // A4-117 through A4-132 checked against exact Japanese print faces and independent card references.
  "A4-117": {
    nameJa: "デルビル",
    nationalDexNumber: 228,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "かみつく", cost: {"悪":2}, damage: "40", effect: "" }]
  },
  "A4-118": {
    nameJa: "ヘルガー",
    nationalDexNumber: 229,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無","無"],
    attacks: [{ name: "スナッチダイブ", cost: {"悪":3}, damage: "70", effect: "相手の手札からランダムに1枚トラッシュ。" }]
  },
  "A4-119": {
    nameJa: "バンギラス",
    nationalDexNumber: 248,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無","無","無","無"],
    attacks: [{ name: "バスターテール", cost: {"悪":3,"無":1}, damage: "130", effect: "" }]
  },
  "A4-120": {
    nameJa: "アブソル",
    nationalDexNumber: 359,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{ name: "とびこえる", cost: {"悪":1}, damage: "30", effect: "相手のベンチポケモン1匹に30ダメージ。" }]
  },
  "A4-121": {
    nameJa: "フォレトス",
    nationalDexNumber: 205,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無","無","無"],
    attacks: [{ name: "シェルクラッシュ", cost: {"鋼":2,"無":1}, damage: "80", effect: "" }]
  },
  "A4-122": {
    nameJa: "ハガネール",
    nationalDexNumber: 208,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無","無","無","無"],
    attacks: [{ name: "ヘビーインパクト", cost: {"鋼":1,"無":3}, damage: "110", effect: "" }]
  },
  "A4-123": {
    nameJa: "ハッサム",
    nationalDexNumber: 212,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "しっぷうづき", cost: {"鋼":2}, damage: "50+", effect: "この番、このポケモンがベンチからバトル場に出ていたなら、50ダメージ追加。" }]
  },
  "A4-124": {
    nameJa: "エアームドex",
    nationalDexNumber: 227,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無","無"],
    attacks: [{ name: "はがねのつばさ", cost: {"鋼":2}, damage: "70", effect: "次の相手の番、このポケモンが受けるワザのダメージを-20する。" }]
  },
  "A4-125": {
    nameJa: "クチート",
    nationalDexNumber: 303,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "かみつく", cost: {"鋼":1}, damage: "30", effect: "" }]
  },
  "A4-126": {
    nameJa: "ギアル",
    nationalDexNumber: 599,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "はさむ", cost: {"鋼":1}, damage: "20", effect: "" }]
  },
  "A4-127": {
    nameJa: "ギギアル",
    nationalDexNumber: 600,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無","無"],
    attacks: [{ name: "ギアカッター", cost: {"鋼":1,"無":1}, damage: "40", effect: "" }]
  },
  "A4-128": {
    nameJa: "ギギギアル",
    nationalDexNumber: 601,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無","無","無"],
    attacks: [{ name: "ギアスピナー", cost: {"鋼":2,"無":1}, damage: "70", effect: "次の自分の番、このポケモンの「ギアスピナー」のダメージを+70する。" }]
  },
  "A4-129": {
    nameJa: "オニスズメ",
    nationalDexNumber: 21,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "かっくう", cost: {"無":1}, damage: "10", effect: "" }]
  },
  "A4-130": {
    nameJa: "オニドリル",
    nationalDexNumber: 22,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "むしをついばむ", cost: {"無":1}, damage: "30+", effect: "相手のバトルポケモンが草ポケモンなら、40ダメージ追加。" }]
  },
  "A4-131": {
    nameJa: "ラッキー",
    nationalDexNumber: 113,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無","無"],
    replaceAttackListFrom: [],
    attackList: [{ name: "まるまる", cost: {"無":2}, damage: "", effect: "コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージを受けない。" }]
  },
  "A4-132": {
    nameJa: "ハピナス",
    nationalDexNumber: 242,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無","無","無","無"],
    attacks: [{ name: "エナジーブロー", cost: {"無":3}, damage: "20+", effect: "このポケモンのエネルギーの数×20ダメージ追加。" }]
  },

  "A4-041": {
    nameJa: "タッツー",
    nationalDexNumber: 116,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかける",
      cost: { "水": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-042": {
    nameJa: "シードラ",
    nationalDexNumber: 117,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひれカッター",
      cost: { "水": 2 },
      damage: "50",
      effect: ""
    }]
  },
  "A4-043": {
    nameJa: "キングドラex",
    nationalDexNumber: 230,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ストームジェイル",
      cost: { "水": 2 },
      damage: "90",
      effect: "次の相手の番、このワザを受けたポケモンはにげるができない。"
    }]
  },
  "A4-044": {
    nameJa: "コイキング",
    nationalDexNumber: 129,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はねてかわす",
      cost: { "水": 1 },
      damage: "10",
      effect: "コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。"
    }]
  },

  "A4-033": {
    nameJa: "エンテイ",
    nationalDexNumber: 244,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ストロングフレア",
      cost: { "炎": 1, "無": 3 },
      damage: "110",
      effect: "コインを1回投げウラなら、このポケモンからエネルギーをランダムに2個トラッシュ。"
    }]
  },
  "A4-034": {
    nameJa: "ホウオウex",
    nationalDexNumber: 250,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "フェニックスターボ",
      cost: { "無": 3 },
      damage: "80",
      effect: "自分のエネルギーゾーンから炎と水と雷エネルギーを1個ずつ出し、ベンチのたねポケモンに好きなようにつける。"
    }]
  },
  "A4-035": {
    nameJa: "ダルマッカ",
    nationalDexNumber: 554,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はねまわる",
      cost: { "炎": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-036": {
    nameJa: "ヒヒダルマ",
    nationalDexNumber: 555,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ヒートブラスト",
      cost: { "炎": 1, "無": 2 },
      damage: "70",
      effect: ""
    }]
  },

  "A4-029": {
    nameJa: "バクフーン",
    nationalDexNumber: 157,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "マグマパンチ",
      cost: { "炎": 2 },
      damage: "60",
      effect: ""
    }]
  },
  "A4-030": {
    nameJa: "マグマッグ",
    nationalDexNumber: 218,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ふむ",
      cost: { "炎": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-031": {
    nameJa: "マグカルゴ",
    nationalDexNumber: 219,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ぶちまけファイヤー",
      cost: { "炎": 1, "無": 1 },
      damage: "",
      effect: "このポケモン以外の、おたがいのポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。"
    }]
  },
  "A4-032": {
    nameJa: "ブビィ",
    nationalDexNumber: 240,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ぽかぽかトス",
      cost: {},
      damage: "",
      effect: "自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチのたねポケモンにつける。"
    }]
  },

  "A4-025": {
    nameJa: "ロコン",
    nationalDexNumber: 37,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひだね",
      cost: { "炎": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A4-026": {
    nameJa: "キュウコン",
    nationalDexNumber: 38,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "しゃくねつのいぶき",
      cost: { "炎": 2, "無": 1 },
      damage: "120",
      effect: "次の自分の番、このポケモンはワザが使えない。"
    }]
  },
  "A4-027": {
    nameJa: "ヒノアラシ",
    nationalDexNumber: 155,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ほのお",
      cost: { "炎": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-028": {
    nameJa: "マグマラシ",
    nationalDexNumber: 156,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かえん",
      cost: { "炎": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "A4-021": {
    nameJa: "ツボツボex",
    nationalDexNumber: 213,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "トリプルビンタ",
      cost: { "草": 1 },
      damage: "20×",
      effect: "コインを3回投げ、オモテの数×20ダメージ。"
    }]
  },
  "A4-022": {
    nameJa: "ヘラクロス",
    nationalDexNumber: 214,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "いってんづき",
      cost: { "草": 2 },
      damage: "40+",
      effect: "このポケモンがダメージを受けていないなら、40ダメージ追加。"
    }]
  },
  "A4-023": {
    nameJa: "チェリンボ",
    nationalDexNumber: 420,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スイーツリレー",
      cost: { "草": 1 },
      damage: "10+",
      effect: "前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。"
    }]
  },
  "A4-024": {
    nameJa: "チェリム",
    nationalDexNumber: 421,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "タネばくだん",
      cost: { "無": 1 },
      damage: "40",
      effect: ""
    }]
  },

  "A4-017": {
    nameJa: "キマワリ",
    nationalDexNumber: 192,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ソーラービーム",
      cost: { "草": 2 },
      damage: "70",
      effect: ""
    }]
  },
  "A4-018": {
    nameJa: "ヤンヤンマ",
    nationalDexNumber: 193,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "とんぼがえり",
      cost: { "無": 2 },
      damage: "20",
      effect: "このポケモンをベンチポケモンと入れ替える。"
    }]
  },
  "A4-019": {
    nameJa: "メガヤンマ",
    nationalDexNumber: 469,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "むしのさざめき",
      cost: { "無": 2 },
      damage: "60",
      effect: ""
    }]
  },
  "A4-020": {
    nameJa: "クヌギダマ",
    nationalDexNumber: 204,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ぶつかる",
      cost: { "無": 2 },
      damage: "30",
      effect: ""
    }]
  },

  "A4-013": {
    nameJa: "ハネッコ",
    nationalDexNumber: 187,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "草": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-014": {
    nameJa: "ポポッコ",
    nationalDexNumber: 188,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "タネばくだん",
      cost: { "草": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A4-015": {
    nameJa: "ワタッコ",
    nationalDexNumber: 189,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かいてんアタック",
      cost: { "草": 1 },
      damage: "60",
      effect: ""
    }]
  },
  "A4-016": {
    nameJa: "ヒマナッツ",
    nationalDexNumber: 191,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ちょっとすいとる",
      cost: { "草": 1 },
      damage: "20",
      effect: "このポケモンのHPを10回復。"
    }]
  },

  "A4-009": {
    nameJa: "ベイリーフ",
    nationalDexNumber: 153,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "つるのムチ",
      cost: { "草": 1, "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A4-010": {
    nameJa: "メガニウム",
    nationalDexNumber: 154,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ブルームシャイン",
      cost: { "草": 2, "無": 1 },
      damage: "80",
      effect: "自分のポケモン全員のHPを20回復。"
    }]
  },
  "A4-011": {
    nameJa: "レディバ",
    nationalDexNumber: 165,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "むしくい",
      cost: { "草": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-012": {
    nameJa: "レディアン",
    nationalDexNumber: 166,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "パンチ",
      cost: { "草": 1 },
      damage: "50",
      effect: ""
    }]
  },

  "A4-005": {
    nameJa: "モジャンボ",
    nationalDexNumber: 465,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "くさむすび",
      cost: { "草": 2, "無": 1 },
      damage: "10+",
      effect: "相手のバトルポケモンのにげるためのエネルギーの数×40ダメージ追加。"
    }]
  },
  "A4-006": {
    nameJa: "ストライク",
    nationalDexNumber: 123,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "きりさく",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A4-007": {
    nameJa: "カイロス",
    nationalDexNumber: 127,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ハサミギロチン",
      cost: { "草": 2, "無": 1 },
      damage: "70",
      effect: ""
    }]
  },
  "A4-008": {
    nameJa: "チコリータ",
    nationalDexNumber: 152,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はっぱカッター",
      cost: { "草": 1 },
      damage: "20",
      effect: ""
    }]
  },

  "A3B-082": {
    nameJa: "カイリューex",
    weaknessText: "—"
  },
  "A3B-090": {
    nameJa: "カイリューex",
    weaknessText: "—"
  },
  "A3-152": {
    nameJa: "スイレン",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "このカードは、自分の場に「オニシズクモ」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。"
  },
  "A3-153": {
    nameJa: "マーマネ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "この番、自分の「アローラゴローニャ」「クワガノン」「トゲデマル」が使うワザの、相手のバトルポケモンへのダメージを+30する。"
  },
  "A3-154": {
    nameJa: "マオ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分の「マシェード」または「アマージョ」1匹のHPをすべて回復。その後、そのポケモンからエネルギーをすべてトラッシュ。"
  },
  "A3-155": {
    nameJa: "リーリエ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分の2進化ポケモン1匹のHPを60回復。"
  },
  "A3-173": {
    nameJa: "バンバドロ",
    nationalDexNumber: 750,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "10まんばりき",
      cost: { "闘": 3, "無": 1 },
      damage: "140",
      effect: "このポケモンにも40ダメージ。"
    }]
  },
  "A3-175": {
    nameJa: "マギアナ",
    nationalDexNumber: 801,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "シルバーカノン",
      cost: { "鋼": 2 },
      damage: "40+",
      effect: "相手のバトルポケモンが特性を持っているなら、40ダメージ追加。"
    }]
  },
  "A3-176": {
    nameJa: "ジジーロン",
    nationalDexNumber: 780,
    weaknessText: "—",
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ぎゃくじょう",
      cost: { "無": 2 },
      damage: "20+",
      effect: "自分のベンチポケモンがダメージを受けているなら、50ダメージ追加。"
    }]
  },
  "A3-188": {
    nameJa: "アローラベトベトンex",
    nationalDexNumber: 89,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ケミカルパニック",
      cost: { "悪": 2, "無": 1 },
      damage: "80",
      effect: "どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。"
    }]
  },
  "A3-189": {
    nameJa: "ソルガレオex",
    nationalDexNumber: 791,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ソルブレイク",
      cost: { "鋼": 2 },
      damage: "120",
      effect: "このポケモンにも10ダメージ。"
    }]
  },
  "A4-001": {
    nameJa: "ナゾノクサ",
    nationalDexNumber: 43,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "どくのこな",
      cost: { "草": 1 },
      damage: "10",
      effect: "相手のバトルポケモンをどくにする。"
    }]
  },
  "A4-002": {
    nameJa: "クサイハナ",
    nationalDexNumber: 44,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "リーフステップ",
      cost: { "草": 2 },
      damage: "40",
      effect: ""
    }]
  },
  "A4-003": {
    nameJa: "キレイハナ",
    nationalDexNumber: 182,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [{ name: "はなびらのまい", damage: "60×" }],
    attackList: [{
      name: "はなびらのまい",
      cost: { "草": 2 },
      damage: "60x",
      effect: "コインを3回投げ、オモテの数×60ダメージ。このポケモンをこんらんにする。"
    }]
  },
  "A4-004": {
    nameJa: "モンジャラ",
    nationalDexNumber: 114,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ねむりごな",
      cost: { "草": 1, "無": 1 },
      damage: "20",
      effect: "相手のバトルポケモンをねむりにする。"
    }]
  },

  "A3B-051": {
    nameJa: "ミニリュウ",
    weaknessText: "—"
  },
  "A3B-052": {
    nameJa: "ハクリュー",
    weaknessText: "—"
  },
  "A3B-053": {
    nameJa: "カイリューex",
    weaknessText: "—"
  },
  "A3B-054": {
    nameJa: "ジジーロン",
    weaknessText: "—"
  },

  "A3-236": {
    nameJa: "ガラガラex",
    nationalDexNumber: 105,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ホネブーメラン",
      cost: { "闘": 2 },
      damage: "80x",
      effect: "コインを2回投げ、オモテの数×80ダメージ。"
    }]
  },
  "A3-237": {
    nameJa: "プクリンex",
    nationalDexNumber: 40,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "スリーピーソング",
      cost: { "無": 3 },
      damage: "80",
      effect: "相手のバトルポケモンをねむりにする。"
    }]
  },
  "A3-238": {
    nameJa: "ルナアーラex",
    nationalDexNumber: 792,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ルナブラスト",
      cost: { "超": 1, "無": 2 },
      damage: "100",
      effect: ""
    }]
  },
  "A3-239": {
    nameJa: "ソルガレオex",
    nationalDexNumber: 791,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ソルブレイク",
      cost: { "鋼": 2 },
      damage: "120",
      effect: "このポケモンにも10ダメージ。"
    }]
  },

  "A3-232": {
    nameJa: "カメックスex",
    nationalDexNumber: 9,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [
      {
        name: "なみのり",
        cost: { "水": 1, "無": 1 },
        damage: "40",
        effect: ""
      },
      {
        name: "ハイドロバズーカ",
        cost: { "水": 2, "無": 1 },
        damage: "100+",
        effect: "追加で水エネルギーが2個ついているなら、60ダメージ追加。"
      }
    ]
  },
  "A3-233": {
    nameJa: "スターミーex",
    nationalDexNumber: 121,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "ハイドロスプラッシュ",
      cost: { "水": 2 },
      damage: "90",
      effect: ""
    }]
  },
  "A3-234": {
    nameJa: "ゲンガーex",
    nationalDexNumber: 94,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ホロウショット",
      cost: { "超": 3 },
      damage: "100",
      effect: ""
    }]
  },
  "A3-235": {
    nameJa: "カイリキーex",
    nationalDexNumber: 68,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "メガトンパンチ",
      cost: { "闘": 3 },
      damage: "120",
      effect: ""
    }]
  },

  "A3-224": {
    nameJa: "ゴーリキー",
    nationalDexNumber: 67,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "かいりき",
      cost: { "闘": 2 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-225": {
    nameJa: "カイリキー",
    nationalDexNumber: 68,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "パワープレス",
      cost: { "闘": 2 },
      damage: "70+",
      effect: "追加で闘エネルギーが2個ついているなら、50ダメージ追加。"
    }]
  },
  "A3-226": {
    nameJa: "カラカラ",
    nationalDexNumber: 104,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "なきごえ",
      cost: { "無": 1 },
      damage: "",
      effect: "次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。"
    }]
  },
  "A3-227": {
    nameJa: "ガラガラ",
    nationalDexNumber: 105,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ホネなぐり",
      cost: { "闘": 1 },
      damage: "40",
      effect: ""
    }]
  },

  "A3-228": {
    nameJa: "プリン",
    nationalDexNumber: 39,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ころがる",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-229": {
    nameJa: "プクリン",
    nationalDexNumber: 40,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ひっぱたく",
      cost: { "無": 2 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-230": {
    nameJa: "フシギバナex",
    nationalDexNumber: 3,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [
      {
        name: "はっぱカッター",
        cost: { "草": 1, "無": 2 },
        damage: "60",
        effect: ""
      },
      {
        name: "ジャイアントブルーム",
        cost: { "草": 2, "無": 2 },
        damage: "100",
        effect: "このポケモンのHPを30回復。"
      }
    ]
  },
  "A3-231": {
    nameJa: "ナッシーex",
    nationalDexNumber: 103,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "トロピカルスイング",
      cost: { "草": 1 },
      damage: "40+",
      effect: "コインを1回投げオモテなら、40ダメージ追加。"
    }]
  },

  "A3-220": {
    nameJa: "ゴース",
    nationalDexNumber: 92,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "おどろかす",
      cost: { "無": 1 },
      damage: "",
      effect: "コインを1回投げオモテなら、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。"
    }]
  },
  "A3-221": {
    nameJa: "ゴースト",
    nationalDexNumber: 93,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "おにび",
      cost: { "超": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-222": {
    nameJa: "ゲンガー",
    nationalDexNumber: 94,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "いやがらせ",
      cost: { "超": 1 },
      damage: "50",
      effect: "次の相手の番、相手は手札からサポートを出して使えない。"
    }]
  },
  "A3-223": {
    nameJa: "ワンリキー",
    nationalDexNumber: 66,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "げんこつ",
      cost: { "闘": 1 },
      damage: "20",
      effect: ""
    }]
  },

  "A3-216": {
    nameJa: "カメール",
    nationalDexNumber: 8,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1, "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A3-217": {
    nameJa: "カメックス",
    nationalDexNumber: 9,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ハイドロポンプ",
      cost: { "水": 2, "無": 1 },
      damage: "80+",
      effect: "追加で水エネルギーが2個ついているなら、60ダメージ追加。"
    }]
  },
  "A3-218": {
    nameJa: "ヒトデマン",
    nationalDexNumber: 120,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひらてうち",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-219": {
    nameJa: "スターミー",
    nationalDexNumber: 121,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1 },
      damage: "40",
      effect: ""
    }]
  },

  "A3-212": {
    nameJa: "フシギバナ",
    nationalDexNumber: 3,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "メガドレイン",
      cost: { "草": 2, "無": 2 },
      damage: "80",
      effect: "このポケモンのHPを30回復。"
    }]
  },
  "A3-213": {
    nameJa: "タマタマ",
    nationalDexNumber: 102,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ころがりタックル",
      cost: { "草": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-214": {
    nameJa: "ナッシー",
    nationalDexNumber: 103,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "サイコキネシス",
      cost: { "草": 1, "無": 3 },
      damage: "80+",
      effect: "相手のバトルポケモンのエネルギーの数×20ダメージ追加。"
    }]
  },
  "A3-215": {
    nameJa: "ゼニガメ",
    nationalDexNumber: 7,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "みずでっぽう",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },

  "A3-208": {
    nameJa: "グズマ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。"
  },
  "A3-209": {
    nameJa: "リーリエ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分の2進化ポケモン1匹のHPを60回復。"
  },
  "A3-210": {
    nameJa: "フシギダネ",
    nationalDexNumber: 1,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "つるのムチ",
      cost: { "草": 1, "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A3-211": {
    nameJa: "フシギソウ",
    nationalDexNumber: 2,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "はっぱカッター",
      cost: { "草": 1, "無": 2 },
      damage: "60",
      effect: ""
    }]
  },

  "A3-204": {
    nameJa: "ルナアーラex",
    nationalDexNumber: 792,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ルナブラスト",
      cost: { "超": 1, "無": 2 },
      damage: "100",
      effect: ""
    }]
  },
  "A3-205": {
    nameJa: "ナゲツケサルex",
    nationalDexNumber: 766,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ちきゅうなげ",
      cost: { "闘": 1, "無": 1 },
      damage: "60",
      effect: ""
    }]
  },
  "A3-206": {
    nameJa: "アローラベトベトンex",
    nationalDexNumber: 89,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ケミカルパニック",
      cost: { "悪": 2, "無": 1 },
      damage: "80",
      effect: "どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。"
    }]
  },
  "A3-207": {
    nameJa: "ソルガレオex",
    nationalDexNumber: 791,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ソルブレイク",
      cost: { "鋼": 2 },
      damage: "120",
      effect: "このポケモンにも10ダメージ。"
    }]
  },

  "A3-200": {
    nameJa: "ガオガエンex",
    nationalDexNumber: 727,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [
      {
        name: "ほのおのキバ",
        cost: { "炎": 1 },
        damage: "30",
        effect: "相手のバトルポケモンをやけどにする。"
      },
      {
        name: "スカースマッシュ",
        cost: { "炎": 2, "無": 1 },
        damage: "80+",
        effect: "このポケモンがダメージを受けているなら、60ダメージ追加。"
      }
    ]
  },
  "A3-201": {
    nameJa: "ケケンカニex",
    nationalDexNumber: 740,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "がつがつボンバー",
      cost: { "水": 1 },
      damage: "40",
      effect: "次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。"
    }]
  },
  "A3-202": {
    nameJa: "ヨワシex",
    nationalDexNumber: 746,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ぎょぐんストーム",
      cost: { "水": 3 },
      damage: "30+",
      effect: "自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。"
    }]
  },
  "A3-203": {
    nameJa: "アローラライチュウex",
    nationalDexNumber: 26,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "サイコキネシス",
      cost: { "無": 3 },
      damage: "60+",
      effect: "相手のバトルポケモンのエネルギーの数×30ダメージ追加。"
    }]
  },

  "A3-196": {
    nameJa: "マオ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分の「マシェード」または「アマージョ」1匹のHPをすべて回復。その後、そのポケモンからエネルギーをすべてトラッシュ。"
  },
  "A3-197": {
    nameJa: "リーリエ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分の2進化ポケモン1匹のHPを60回復。"
  },
  "A3-198": {
    nameJa: "ジュナイパーex",
    nationalDexNumber: 724,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [{ name: "きずをうちぬく", damage: "80" }],
    attackList: [
      {
        name: "きずをうちぬく",
        cost: { "無": 2 },
        damage: "",
        effect: "ダメージを受けている相手のポケモン1匹に100ダメージ。"
      },
      {
        name: "はっぱカッター",
        cost: { "草": 2 },
        damage: "80",
        effect: ""
      }
    ]
  },
  "A3-199": {
    nameJa: "ダダリンex",
    nationalDexNumber: 781,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "アンカーショット",
      cost: { "草": 2, "無": 1 },
      damage: "80",
      effect: "次の相手の番、このワザを受けたポケモンはにげるができない。"
    }]
  },

  "A3-192": {
    nameJa: "カキ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "このカードを使ったら、自分の番は終わる。自分の「アローラガラガラ」または「バクガメス」を1匹選ぶ。自分のエネルギーゾーンから炎エネルギーを2個出し、そのポケモンにつける。"
  },
  "A3-193": {
    nameJa: "グズマ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。"
  },
  "A3-194": {
    nameJa: "スイレン",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "このカードは、自分の場に「オニシズクモ」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。"
  },
  "A3-195": {
    nameJa: "マーマネ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "この番、自分の「アローラゴローニャ」「クワガノン」「トゲデマル」が使うワザの、相手のバトルポケモンへのダメージを+30する。"
  },

  "A3-190": {
    nameJa: "アセロラ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分の「シロデスナ」または「ミミッキュ」を1匹選び、選んだポケモンが受けているダメージを40、相手のバトルポケモンに移し替える。"
  },
  "A3-191": {
    nameJa: "イリマ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。"
  },

  "A3-184": {
    nameJa: "ヨワシex",
    nationalDexNumber: 746,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ぎょぐんストーム",
      cost: { "水": 3 },
      damage: "30+",
      effect: "自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。"
    }]
  },
  "A3-185": {
    nameJa: "アローラライチュウex",
    nationalDexNumber: 26,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "サイコキネシス",
      cost: { "無": 3 },
      damage: "60+",
      effect: "相手のバトルポケモンのエネルギーの数×30ダメージ追加。"
    }]
  },
  "A3-186": {
    nameJa: "ルナアーラex",
    nationalDexNumber: 792,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ルナブラスト",
      cost: { "超": 1, "無": 2 },
      damage: "100",
      effect: ""
    }]
  },
  "A3-187": {
    nameJa: "ナゲツケサルex",
    nationalDexNumber: 766,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ちきゅうなげ",
      cost: { "闘": 1, "無": 1 },
      damage: "60",
      effect: ""
    }]
  },

  "A3-180": {
    nameJa: "ジュナイパーex",
    nationalDexNumber: 724,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [{ name: "きずをうちぬく", damage: "80" }],
    attackList: [
      {
        name: "きずをうちぬく",
        cost: { "無": 2 },
        damage: "",
        effect: "ダメージを受けている相手のポケモン1匹に100ダメージ。"
      },
      {
        name: "はっぱカッター",
        cost: { "草": 2 },
        damage: "80",
        effect: ""
      }
    ]
  },
  "A3-181": {
    nameJa: "ダダリンex",
    nationalDexNumber: 781,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "アンカーショット",
      cost: { "草": 2, "無": 1 },
      damage: "80",
      effect: "次の相手の番、このワザを受けたポケモンはにげるができない。"
    }]
  },
  "A3-182": {
    nameJa: "ガオガエンex",
    nationalDexNumber: 727,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [
      {
        name: "ほのおのキバ",
        cost: { "炎": 1 },
        damage: "30",
        effect: "相手のバトルポケモンをやけどにする。"
      },
      {
        name: "スカースマッシュ",
        cost: { "炎": 2, "無": 1 },
        damage: "80+",
        effect: "このポケモンがダメージを受けているなら、60ダメージ追加。"
      }
    ]
  },
  "A3-183": {
    nameJa: "ケケンカニex",
    nationalDexNumber: 740,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "がつがつボンバー",
      cost: { "水": 1 },
      damage: "40",
      effect: "次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。"
    }]
  },

  "A3-179": {
    nameJa: "ネッコアラ",
    nationalDexNumber: 775,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    abilityList: [{
      name: "ぜったいねむり",
      effect: "このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。"
    }],
    replaceAbilityListFrom: ["ぜったいねむり"],
    attacks: [{
      name: "ころがりタックル",
      cost: { "無": 2 },
      damage: "70",
      effect: ""
    }]
  },

  "A3-171": {
    nameJa: "コスモッグ",
    nationalDexNumber: 789,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "テレポート",
      cost: { "無": 1 },
      damage: "",
      effect: "このポケモンをベンチポケモンと入れ替える。"
    }]
  },
  "A3-174": {
    nameJa: "メテノ",
    nationalDexNumber: 774,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ほしおとし",
      cost: { "闘": 2 },
      damage: "",
      effect: "相手のポケモン1匹に40ダメージ。"
    }]
  },
  "A3-177": {
    nameJa: "ツツケラ",
    nationalDexNumber: 731,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "つつく",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-178": {
    nameJa: "キテルグマ",
    nationalDexNumber: 760,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "あばれまわる",
      cost: { "無": 4 },
      damage: "130",
      effect: "このポケモンをこんらんにする。"
    }]
  },

  "A3-162": {
    nameJa: "アローラロコン",
    nationalDexNumber: 37,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "れいきをよぶ",
      cost: { "水": 1 },
      damage: "",
      effect: "自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。"
    }]
  },
  "A3-163": {
    nameJa: "ナマコブシ",
    nationalDexNumber: 771,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "うちみず",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-164": {
    nameJa: "カプ・レヒレ",
    nationalDexNumber: 788,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スパイラルドレイン",
      cost: { "水": 2, "無": 1 },
      damage: "60",
      effect: "このポケモンのHPを20回復。"
    }]
  },
  "A3-170": {
    nameJa: "カプ・テテフ",
    nationalDexNumber: 786,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "エナジーアロー",
      cost: { "超": 1 },
      damage: "",
      effect: "相手のポケモン1匹に、そのポケモンのエネルギーの数×20ダメージ。"
    }]
  },

  "A3-156": {
    nameJa: "アローラナッシー",
    nationalDexNumber: 103,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "トロピカルハンマー",
      cost: { "草": 1, "無": 2 },
      damage: "150",
      effect: "コインを1回投げウラなら、このワザは失敗。"
    }]
  },
  "A3-157": {
    nameJa: "ネマシュ",
    nationalDexNumber: 755,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ふむ",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-160": {
    nameJa: "アローラガラガラ",
    nationalDexNumber: 105,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "もえるホネブーメラン",
      cost: { "炎": 2, "無": 1 },
      damage: "70x",
      effect: "コインを2回投げ、オモテの数×70ダメージ。オモテが1回以上なら、相手のバトルポケモンをやけどにする。"
    }]
  },
  "A3-161": {
    nameJa: "バクガメス",
    nationalDexNumber: 776,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "ほのおのうず",
      cost: { "炎": 2, "無": 1 },
      damage: "90",
      effect: "このポケモンから炎エネルギーを1個トラッシュ。"
    }]
  },

  "A3-148": {
    nameJa: "アセロラ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分の「シロデスナ」または「ミミッキュ」を1匹選び、選んだポケモンが受けているダメージを40、相手のバトルポケモンに移し替える。"
  },
  "A3-149": {
    nameJa: "イリマ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分の無色ポケモンを1匹選び、手札にもどす。"
  },
  "A3-150": {
    nameJa: "カキ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "このカードを使ったら、自分の番は終わる。自分の「アローラガラガラ」または「バクガメス」を1匹選ぶ。自分のエネルギーゾーンから炎エネルギーを2個出し、そのポケモンにつける。"
  },
  "A3-151": {
    nameJa: "グズマ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手のポケモン全員から「ポケモンのどうぐ」をすべてトラッシュ。"
  },
  "B2a-089": {
    nameJa: "ナンジャモ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。"
  },
  "B2a-106": {
    nameJa: "ナンジャモ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。"
  },
  "A4b-340": {
    nameJa: "ナンジャモ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。"
  },
  "A4b-341": {
    nameJa: "ナンジャモ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。"
  },
  "A4b-332": {
    nameJa: "コトネ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。"
  },
  "A4b-333": {
    nameJa: "コトネ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。"
  },
  "A4b-336": {
    nameJa: "シルバー",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。"
  },
  "A4b-337": {
    nameJa: "シルバー",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。"
  },
  "A4b-338": {
    nameJa: "ナツメ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]"
  },
  "A4b-339": {
    nameJa: "ナツメ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]"
  },
  "A4b-310": {
    nameJa: "エレメンタルつけかえ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。"
  },
  "A4b-311": {
    nameJa: "エレメンタルつけかえ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。"
  },
  "A4b-314": {
    nameJa: "ふしぎなアメ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)"
  },
  "A4b-315": {
    nameJa: "ふしぎなアメ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)"
  },
  "A4b-320": {
    nameJa: "大きなマント",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけているポケモンの最大HPを+20する。"
  },
  "A4b-321": {
    nameJa: "大きなマント",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけているポケモンの最大HPを+20する。"
  },
  "A4b-330": {
    nameJa: "カイ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "水エネルギーがついている自分のポケモン全員のHPを40回復。"
  },
  "A4b-331": {
    nameJa: "カイ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "水エネルギーがついている自分のポケモン全員のHPを40回復。"
  },
  "A4b-342": {
    nameJa: "ヒカリ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分のベンチポケモンからエネルギーを1個選び、バトルポケモンにつけ替える。"
  },
  "A4b-343": {
    nameJa: "ヒカリ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "自分のベンチポケモンからエネルギーを1個選び、バトルポケモンにつけ替える。"
  },
  "A4b-344": {
    nameJa: "マーズ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手の手札をすべて山札にもどす。相手は相手自身の勝つために必要な残りポイントの数ぶん、山札を引く。"
  },
  "A4b-345": {
    nameJa: "マーズ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "相手の手札をすべて山札にもどす。相手は相手自身の勝つために必要な残りポイントの数ぶん、山札を引く。"
  },
  "A4b-346": {
    nameJa: "リーフ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。"
  },
  "A4b-347": {
    nameJa: "リーフ",
    trainerTypeJa: "サポート",
    cardEffectAvailable: true,
    cardEffectText: "この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。"
  },
  "A4b-379": {
    nameJa: "ふしぎなアメ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)"
  },
  "A3-146": {
    nameJa: "どくバリ",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけているポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンをどくにする。"
  },
  "A3-147": {
    nameJa: "リーフマント",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけている草ポケモンの最大HPを+30する。"
  },
  "A3-167": {
    nameJa: "アブリー",
    nationalDexNumber: 742,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "はばたく",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-168": {
    nameJa: "キュワワー",
    nationalDexNumber: 764,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    abilityList: [{
      name: "フラワーガード",
      effect: "このポケモンがいるかぎり、超エネルギーがついている自分のポケモン全員は、特殊状態にならず、受けている特殊状態は、すべて回復。"
    }],
    replaceAbilityListFrom: ["フラワーガード"],
    attacks: [{
      name: "かいてんアタック",
      cost: { "超": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-169": {
    nameJa: "スナバァ",
    nationalDexNumber: 769,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "しんどう",
      cost: { "超": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-172": {
    nameJa: "イワンコ",
    nationalDexNumber: 744,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "しんかのきざし",
      cost: { "闘": 1 },
      damage: "",
      effect: "「イワンコ」から進化するカードを、自分の山札からランダムに1枚、手札に加える。"
    }]
  },

  "A3-142": {
    nameJa: "おおきいマラサダ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分のバトルポケモンのHPを10回復し、特殊状態もランダムに1つ回復。"
  },
  "A3-143": {
    nameJa: "おさかなネット",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分のトラッシュから水タイプのたねポケモンをランダムに1枚、手札に加える。"
  },
  "A3-144": {
    nameJa: "ふしぎなアメ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)"
  },
  "A3-145": {
    nameJa: "ロトム図鑑",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分の山札を上から1枚見て、もとにもどす。のぞむなら、自分の山札を切る。"
  },
  "A3-158": {
    nameJa: "アマージョ",
    nationalDexNumber: 763,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "さんれんきゃく",
      cost: { "草": 1 },
      damage: "50x",
      effect: "コインを3回投げ、オモテの数×50ダメージ。"
    }]
  },
  "A3-159": {
    nameJa: "カプ・ブルル",
    nationalDexNumber: 787,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "めりこみタックル",
      cost: { "草": 2, "無": 1 },
      damage: "100",
      effect: "コインを1回投げウラなら、このポケモンにも20ダメージ。"
    }]
  },
  "A3-165": {
    nameJa: "オドリドリ",
    nationalDexNumber: 741,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    abilityList: [{
      name: "しんぴのまもり",
      effect: "このポケモンは、相手の「ポケモンex」からワザのダメージを受けない。"
    }],
    replaceAbilityListFrom: ["しんぴのまもり"],
    attacks: [{
      name: "パチパチ",
      cost: { "雷": 1, "無": 1 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-166": {
    nameJa: "カプ・コケコ",
    nationalDexNumber: 785,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ボルトチェンジ",
      cost: { "雷": 3 },
      damage: "70",
      effect: "このポケモンをベンチの雷ポケモンと入れ替える。"
    }]
  },

  "A3-141": {
    nameJa: "ネッコアラ",
    nationalDexNumber: 775,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    abilityList: [{
      name: "ぜったいねむり",
      effect: "このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。"
    }],
    replaceAbilityListFrom: ["ぜったいねむり"],
    attacks: [{
      name: "ころがりタックル",
      cost: { "無": 2 },
      damage: "70",
      effect: ""
    }]
  },

  "A3-137": {
    nameJa: "デカグース",
    nationalDexNumber: 735,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ヘッドバング",
      cost: { "無": 2 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-138": {
    nameJa: "ヌイコグマ",
    nationalDexNumber: 759,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ぶちかます",
      cost: { "無": 3 },
      damage: "60",
      effect: ""
    }]
  },
  "A3-139": {
    nameJa: "キテルグマ",
    nationalDexNumber: 760,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "あばれまわる",
      cost: { "無": 4 },
      damage: "130",
      effect: "このポケモンをこんらんにする。"
    }]
  },
  "A3-140": {
    nameJa: "ヤレユータン",
    nationalDexNumber: 765,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "さるのわな",
      cost: { "無": 2 },
      damage: "40",
      effect: "次の相手の番、このワザを受けたポケモンの、ワザを使うためのエネルギーとにげるためのエネルギーを、無色エネルギー1個ぶん多くする。"
    }]
  },

  "A3-133": {
    nameJa: "ツツケラ",
    nationalDexNumber: 731,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "つつく",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-134": {
    nameJa: "ケララッパ",
    nationalDexNumber: 732,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かっくう",
      cost: { "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-135": {
    nameJa: "ドデカバシ",
    nationalDexNumber: 733,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ドリルくちばし",
      cost: { "無": 1 },
      damage: "70",
      effect: ""
    }]
  },
  "A3-136": {
    nameJa: "ヤングース",
    nationalDexNumber: 734,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },

  "A3-129": {
    nameJa: "エネコ",
    nationalDexNumber: 300,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-130": {
    nameJa: "エネコロロ",
    nationalDexNumber: 301,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "エネアシスト",
      cost: { "無": 1 },
      damage: "30",
      effect: "自分のエネルギーゾーンから無色エネルギーを1個出し、ベンチポケモンにつける。"
    }]
  },
  "A3-131": {
    nameJa: "ヤヤコマ",
    nationalDexNumber: 661,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はばたく",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-132": {
    nameJa: "ルチャブル",
    nationalDexNumber: 701,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "せいぎのプレス",
      cost: { "無": 1 },
      damage: "20+",
      effect: "相手のバトルポケモンが悪ポケモンなら、30ダメージ追加。"
    }]
  },

  "A3-125": {
    nameJa: "ジャラコ",
    nationalDexNumber: 782,
    weaknessText: "—",
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ずつき",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-126": {
    nameJa: "ジャランゴ",
    nationalDexNumber: 783,
    weaknessText: "—",
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ドラゴンクロー",
      cost: { "雷": 1, "闘": 1 },
      damage: "60",
      effect: ""
    }]
  },
  "A3-127": {
    nameJa: "ジャラランガ",
    nationalDexNumber: 784,
    weaknessText: "—",
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "スケイルノイズ",
      cost: { "雷": 1, "闘": 1 },
      damage: "130",
      effect: "次の相手の番、このポケモンが受けるワザのダメージを+30する。"
    }]
  },
  "A3-128": {
    nameJa: "ケンタロス",
    nationalDexNumber: 128,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "つきあげる",
      cost: { "無": 3 },
      damage: "50+",
      effect: "コインを1回投げオモテなら、50ダメージ追加。"
    }]
  },

  "A3-121": {
    nameJa: "クレッフィ",
    nationalDexNumber: 707,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "アンロック",
      cost: { "鋼": 1 },
      damage: "10",
      effect: "自分の山札を1枚引く。"
    }]
  },
  "A3-122": {
    nameJa: "ソルガレオex",
    nationalDexNumber: 791,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    abilityList: [{
      name: "ライジングロード",
      effect: "このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。"
    }],
    replaceAbilityListFrom: ["ライジングロード"],
    attacks: [{
      name: "ソルブレイク",
      cost: { "鋼": 2 },
      damage: "120",
      effect: "このポケモンにも10ダメージ。"
    }]
  },
  "A3-123": {
    nameJa: "マギアナ",
    nationalDexNumber: 801,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "シルバーカノン",
      cost: { "鋼": 2 },
      damage: "40+",
      effect: "相手のバトルポケモンが特性を持っているなら、40ダメージ追加。"
    }]
  },
  "A3-124": {
    nameJa: "ジジーロン",
    nationalDexNumber: 780,
    weaknessText: "—",
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ぎゃくじょう",
      cost: { "無": 2 },
      damage: "20+",
      effect: "自分のベンチポケモンがダメージを受けているなら、50ダメージ追加。"
    }]
  },

  "A3-117": {
    nameJa: "アローラディグダ",
    nationalDexNumber: 50,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ずつき",
      cost: { "鋼": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-118": {
    nameJa: "アローラダグトリオ",
    nationalDexNumber: 51,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "アイアンヘッド",
      cost: { "鋼": 2 },
      damage: "70x",
      effect: "ウラが出るまでコインを投げ、オモテの数×70ダメージ。"
    }]
  },
  "A3-119": {
    nameJa: "ドリュウズ",
    nationalDexNumber: 530,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "きりさく",
      cost: { "鋼": 1 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-120": {
    nameJa: "シュバルゴ",
    nationalDexNumber: 589,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ロングスピア",
      cost: { "鋼": 1 },
      damage: "30",
      effect: "相手のベンチポケモン1匹にも20ダメージ。"
    }]
  },

  "A3-113": {
    nameJa: "ヤブクロン",
    nationalDexNumber: 568,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "はたく",
      cost: { "悪": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-114": {
    nameJa: "ダストダス",
    nationalDexNumber: 569,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "どくのいき",
      cost: { "悪": 2, "無": 1 },
      damage: "70",
      effect: "相手のバトルポケモンをどくにする。"
    }]
  },
  "A3-115": {
    nameJa: "ヒドイデ",
    nationalDexNumber: 747,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "つきさす",
      cost: { "悪": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-116": {
    nameJa: "ドヒドイデ",
    nationalDexNumber: 748,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "とげキャノン",
      cost: { "悪": 1 },
      damage: "20x",
      effect: "コインを4回投げ、オモテの数×20ダメージ。"
    }]
  },

  "A3-109": {
    nameJa: "アローラペルシアン",
    nationalDexNumber: 53,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    abilityList: [{
      name: "ファーコート",
      effect: "このポケモンが受けるワザのダメージを-20する。"
    }],
    replaceAbilityListFrom: ["ファーコート"],
    attacks: [{
      name: "ツメできりさく",
      cost: { "悪": 1, "無": 1 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-110": {
    nameJa: "アローラベトベター",
    nationalDexNumber: 88,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ヘドロなげ",
      cost: { "悪": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-111": {
    nameJa: "アローラベトベトンex",
    nationalDexNumber: 89,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ケミカルパニック",
      cost: { "悪": 2, "無": 1 },
      damage: "80",
      effect: "どく・やけど・ねむり・マヒ・こんらんの中からランダムに1つが選ばれ、相手のバトルポケモンをその特殊状態にする。すでに受けている特殊状態は、選ばれない。"
    }]
  },
  "A3-112": {
    nameJa: "アブソル",
    nationalDexNumber: 359,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "アサシンクロー",
      cost: { "悪": 1, "無": 1 },
      damage: "20+",
      effect: "相手のバトルポケモンが特殊状態なら、60ダメージ追加。"
    }]
  },

  "A3-105": {
    nameJa: "メテノ",
    nationalDexNumber: 774,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "ほしおとし",
      damage: "",
      cost: { "闘": 2 },
      effect: "相手のポケモン1匹に40ダメージ。"
    }]
  },
  "A3-106": {
    nameJa: "アローラコラッタ",
    nationalDexNumber: 19,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かみつく",
      cost: { "悪": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-107": {
    nameJa: "アローララッタ",
    nationalDexNumber: 20,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "くいあさる",
      cost: { "悪": 2 },
      damage: "50",
      effect: "相手の手札からグッズをランダムに1枚トラッシュ。"
    }]
  },
  "A3-108": {
    nameJa: "アローラニャース",
    nationalDexNumber: 52,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかく",
      cost: { "悪": 1 },
      damage: "20",
      effect: ""
    }]
  },

  "A3-101": {
    nameJa: "ルガルガン",
    nationalDexNumber: 745,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ブラッドファング",
      cost: { "闘": 2 },
      damage: "50+",
      effect: "相手のバトルポケモンの残りHPが、このポケモンの残りHPより多いなら、50ダメージ追加。"
    }]
  },
  "A3-102": {
    nameJa: "ドロバンコ",
    nationalDexNumber: 749,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "うしろげり",
      cost: { "闘": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-103": {
    nameJa: "バンバドロ",
    nationalDexNumber: 750,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "10まんばりき",
      cost: { "闘": 3, "無": 1 },
      damage: "140",
      effect: "このポケモンにも40ダメージ。"
    }]
  },
  "A3-104": {
    nameJa: "ナゲツケサルex",
    nationalDexNumber: 766,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    replaceAbilityListFrom: ["オフロードパス"],
    abilityList: [{
      name: "オフロードパス",
      effect: "このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。"
    }],
    attacks: [{
      name: "ちきゅうなげ",
      cost: { "闘": 1, "無": 1 },
      damage: "60",
      effect: ""
    }]
  },

  "A3-097": {
    nameJa: "マケンカニ",
    nationalDexNumber: 739,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "パンチ",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-098": {
    nameJa: "イワンコ",
    nationalDexNumber: 744,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "しんかのきざし",
      damage: "",
      cost: { "闘": 1 },
      effect: "「イワンコ」から進化するカードを、自分の山札からランダムに1枚、手札に加える。"
    }]
  },
  "A3-099": {
    nameJa: "イワンコ",
    nationalDexNumber: 744,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "闘": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-100": {
    nameJa: "ルガルガン",
    nationalDexNumber: 745,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かみくだく",
      cost: { "闘": 2, "無": 1 },
      damage: "80",
      effect: "コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。"
    }]
  },
  "A3-093": {
    nameJa: "モグリュー",
    nationalDexNumber: 529,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかく",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-094": {
    nameJa: "ドッコラー",
    nationalDexNumber: 532,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "どつく",
      cost: { "闘": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-095": {
    nameJa: "ドテッコツ",
    nationalDexNumber: 533,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "かいりき",
      cost: { "闘": 1, "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A3-096": {
    nameJa: "ローブシン",
    nationalDexNumber: 534,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    replaceAbilityListFrom: ["こんじょう"],
    abilityList: [{
      name: "こんじょう",
      effect: "このポケモンが、ワザのダメージを受けてきぜつするとき、自分はコインを1回投げる。オモテなら、このポケモンはきぜつせず、残りHPが10の状態で場に残る。"
    }],
    attacks: [{
      name: "メガトンパンチ",
      cost: { "闘": 1, "無": 2 },
      damage: "80",
      effect: ""
    }]
  },
  "A3-089": {
    nameJa: "カラカラ",
    nationalDexNumber: 104,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たたく",
      cost: { "無": 2 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-090": {
    nameJa: "マクノシタ",
    nationalDexNumber: 296,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "はりて",
      cost: { "闘": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-091": {
    nameJa: "ハリテヤマ",
    nationalDexNumber: 297,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "おしだし",
      cost: { "闘": 1, "無": 1 },
      damage: "50",
      effect: "相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]"
    }]
  },
  "A3-092": {
    nameJa: "ソルロック",
    nationalDexNumber: 338,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ソーラービーム",
      cost: { "闘": 2 },
      damage: "60",
      effect: ""
    }]
  },
  "A3-085": {
    nameJa: "コスモッグ",
    nationalDexNumber: 789,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "テレポート",
      damage: "",
      cost: { "無": 1 },
      effect: "このポケモンをベンチポケモンと入れ替える。"
    }]
  },
  "A3-086": {
    nameJa: "コスモウム",
    nationalDexNumber: 790,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "かたまる",
      damage: "",
      cost: { "無": 2 },
      effect: "次の相手の番、このポケモンが受けるワザのダメージを-50する。"
    }]
  },
  "A3-087": {
    nameJa: "ルナアーラex",
    nationalDexNumber: 792,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAbilityListFrom: ["サイココネクト"],
    abilityList: [{
      name: "サイココネクト",
      effect: "自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。"
    }],
    attacks: [{
      name: "ルナブラスト",
      cost: { "超": 1, "無": 2 },
      damage: "100",
      effect: ""
    }]
  },
  "A3-088": {
    nameJa: "ネクロズマ",
    nationalDexNumber: 800,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "プリズムレーザー",
      cost: { "超": 2, "無": 2 },
      damage: "120",
      effect: "次の自分の番、このポケモンはワザが使えない。"
    }]
  },

  "A3-081": {
    nameJa: "スナバァ",
    nationalDexNumber: 769,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "しんどう", cost: { "超": 1, "無": 1 }, damage: "30", effect: "" }]
  },
  "A3-082": {
    nameJa: "シロデスナ",
    nationalDexNumber: 770,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "ホロウショット", cost: { "超": 1, "無": 2 }, damage: "70", effect: "" }]
  },
  "A3-083": {
    nameJa: "ミミッキュ",
    nationalDexNumber: 778,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "シャドーヒット", cost: { "超": 1, "無": 1 }, damage: "60", effect: "自分のポケモン1匹にも20ダメージ。" }]
  },
  "A3-084": {
    nameJa: "カプ・テテフ",
    nationalDexNumber: 786,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "エナジーアロー",
      cost: { "超": 1 },
      damage: "",
      effect: "相手のポケモン1匹に、そのポケモンのエネルギーの数×20ダメージ。"
    }]
  },
  "A3-077": {
    nameJa: "オドリドリ",
    nationalDexNumber: 741,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "うらみのまい",
      cost: { "超": 1 },
      damage: "20+",
      effect: "前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、60ダメージ追加。"
    }]
  },
  "A3-078": {
    nameJa: "アブリー",
    nationalDexNumber: 742,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "はばたく",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-079": {
    nameJa: "アブリボン",
    nationalDexNumber: 743,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 0,
    retreatEnergyIcons: [],
    attacks: [{
      name: "ようせいのかぜ",
      cost: { "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A3-080": {
    nameJa: "キュワワー",
    nationalDexNumber: 764,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かいてんアタック",
      cost: { "超": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "A3-073": {
    nameJa: "ルナトーン",
    nationalDexNumber: 337,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "ムーンプレス", cost: { "超": 1, "無": 1 }, damage: "50", effect: "" }]
  },
  "A3-074": {
    nameJa: "カゲボウズ",
    nationalDexNumber: 353,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "おにび", cost: { "超": 1 }, damage: "20", effect: "" }]
  },
  "A3-075": {
    nameJa: "ジュペッタ",
    nationalDexNumber: 354,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ナイトバインド",
      cost: { "超": 1 },
      damage: "30",
      effect: "次の相手の番、相手はエネルギーゾーンからエネルギーを出して、バトルポケモンにつけられない。"
    }]
  },
  "A3-076": {
    nameJa: "オドリドリ",
    nationalDexNumber: 741,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "げんわくダンス",
      cost: { "超": 2 },
      damage: "40",
      effect: "相手のバトルポケモンをこんらんにする。"
    }]
  },

  "A3-069": {
    nameJa: "バリヤード",
    nationalDexNumber: 122,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "バリアプッシュ",
      cost: { "超": 1, "無": 1 },
      damage: "30",
      effect: "コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。"
    }]
  },
  "A3-070": {
    nameJa: "ヤミラミ",
    nationalDexNumber: 302,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "おいつめる",
      cost: { "超": 1, "無": 1 },
      damage: "40",
      effect: "次の相手の番、このワザを受けたポケモンはにげるができない。"
    }]
  },
  "A3-071": {
    nameJa: "バネブー",
    nationalDexNumber: 325,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "サイコチャージ",
      damage: "",
      cost: { "超": 1 },
      effect: "自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。"
    }]
  },
  "A3-072": {
    nameJa: "ブーピッグ",
    nationalDexNumber: 326,
    weaknessText: "悪",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "しねんのずつき",
      cost: { "超": 1, "無": 2 },
      damage: "70",
      effect: ""
    }]
  },

  "A3-065": {
    nameJa: "クワガノン",
    nationalDexNumber: 738,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "でんじしょうがい",
      cost: { "雷": 2 },
      damage: "70",
      effect: "次の相手の番、相手は手札からグッズを出して使えない。"
    }]
  },
  "A3-066": {
    nameJa: "オドリドリ",
    nationalDexNumber: 741,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "パチパチ",
      cost: { "雷": 1, "無": 1 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-067": {
    nameJa: "トゲデマル",
    nationalDexNumber: 777,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "エレキスマッシュ",
      cost: { "雷": 1 },
      damage: "20+",
      effect: "コインを1回投げオモテなら、30ダメージ追加。"
    }]
  },
  "A3-068": {
    nameJa: "カプ・コケコ",
    nationalDexNumber: 785,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ボルトチェンジ",
      cost: { "雷": 3 },
      damage: "70",
      effect: "このポケモンをベンチの雷ポケモンと入れ替える。"
    }]
  },

  "A3-061": {
    nameJa: "アローラゴローニャ",
    nationalDexNumber: 76,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "ちょうでんじほう",
      cost: { "雷": 2, "無": 2 },
      damage: "150",
      effect: "このポケモンから雷エネルギーを2個トラッシュ。"
    }]
  },
  "A3-062": {
    nameJa: "エリキテル",
    nationalDexNumber: 694,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "けとばす",
      cost: { "無": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-063": {
    nameJa: "エレザード",
    nationalDexNumber: 695,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "うしろげり",
      cost: { "無": 1 },
      damage: "40",
      effect: ""
    }]
  },
  "A3-064": {
    nameJa: "デンヂムシ",
    nationalDexNumber: 737,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "はさむ",
      cost: { "雷": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "A3-057": {
    nameJa: "ピカチュウ",
    nationalDexNumber: 25,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{ name: "しっぽでたたく", cost: { "無": 2 }, damage: "30", effect: "" }]
  },
  "A3-058": {
    nameJa: "アローラライチュウex",
    nationalDexNumber: 26,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "サイコキネシス",
      cost: { "無": 3 },
      damage: "60+",
      effect: "相手のバトルポケモンのエネルギーの数×30ダメージ追加。"
    }]
  },
  "A3-059": {
    nameJa: "アローライシツブテ",
    nationalDexNumber: 74,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "げんこつ", cost: { "雷": 1, "無": 1 }, damage: "40", effect: "" }]
  },
  "A3-060": {
    nameJa: "アローラゴローン",
    nationalDexNumber: 75,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "ヘビーインパクト", cost: { "雷": 1, "無": 2 }, damage: "60", effect: "" }]
  },

  "A3-053": {
    nameJa: "オニシズクモ",
    nationalDexNumber: 752,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "デンジャラスクロー",
      cost: { "水": 2, "無": 1 },
      damage: "60+",
      effect: "相手のバトルポケモンがたねポケモンなら、60ダメージ追加。"
    }]
  },
  "A3-054": {
    nameJa: "ナマコブシ",
    nationalDexNumber: 771,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "うちみず",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-055": {
    nameJa: "ハギギシリ",
    nationalDexNumber: 779,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1, "無": 1 },
      damage: "50",
      effect: ""
    }]
  },
  "A3-056": {
    nameJa: "カプ・レヒレ",
    nationalDexNumber: 788,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スパイラルドレイン",
      cost: { "水": 2, "無": 1 },
      damage: "60",
      effect: "このポケモンのHPを20回復。"
    }]
  },

  "A3-049": {
    nameJa: "ケケンカニex",
    nationalDexNumber: 740,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "がつがつボンバー",
      cost: { "水": 1 },
      damage: "40",
      effect: "次の自分の番、このポケモンの「がつがつボンバー」のダメージを+40する。"
    }]
  },
  "A3-050": {
    nameJa: "ヨワシ",
    nationalDexNumber: 746,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "なかまをよぶ",
      damage: "",
      cost: { "水": 1 },
      effect: "自分の山札から「ヨワシ」または「ヨワシex」をランダムに1枚、ベンチに出す。"
    }]
  },
  "A3-051": {
    nameJa: "ヨワシex",
    nationalDexNumber: 746,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ぎょぐんストーム",
      cost: { "水": 3 },
      damage: "30+",
      effect: "自分のベンチの「ヨワシ」と「ヨワシex」の数×40ダメージ追加。"
    }]
  },
  "A3-052": {
    nameJa: "シズクモ",
    nationalDexNumber: 751,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかける",
      cost: { "水": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "B1a-080": {
    nameJa: "メガハガネールex",
    nationalDexNumber: 208,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "アダマントローリング",
      cost: { "鋼": 2, "無": 2 },
      damage: "120",
      effect: "次の相手の番、このポケモンが受けるワザのダメージを-20し、弱点もすべてなくす。"
    }]
  },
  "B1a-086": {
    nameJa: "メガハガネールex",
    nationalDexNumber: 208,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "アダマントローリング",
      cost: { "鋼": 2, "無": 2 },
      damage: "120",
      effect: "次の相手の番、このポケモンが受けるワザのダメージを-20し、弱点もすべてなくす。"
    }]
  },
  "B1a-079": {
    nameJa: "メガミミロップex",
    nationalDexNumber: 428,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ラピッドスマッシャー",
      cost: { "闘": 2 },
      damage: "90×",
      effect: "コインを2回投げ、オモテの数×90ダメージ。相手のバトルポケモンをこんらんにする。"
    }]
  },
  "B1a-085": {
    nameJa: "メガミミロップex",
    nationalDexNumber: 428,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ラピッドスマッシャー",
      cost: { "闘": 2 },
      damage: "90×",
      effect: "コインを2回投げ、オモテの数×90ダメージ。相手のバトルポケモンをこんらんにする。"
    }]
  },
  "B1a-077": {
    nameJa: "メガリザードンYex",
    nationalDexNumber: 6,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "グレンダイブ",
      cost: { "炎": 3, "無": 1 },
      damage: "250",
      effect: "このポケモンにも50ダメージ。"
    }]
  },
  "B1a-087": {
    nameJa: "メガリザードンYex",
    nationalDexNumber: 6,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "グレンダイブ",
      cost: { "炎": 3, "無": 1 },
      damage: "250",
      effect: "このポケモンにも50ダメージ。"
    }]
  },
  "B1a-078": {
    nameJa: "メガカメックスex",
    nationalDexNumber: 9,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "トリプルボンバード",
      cost: { "水": 2, "無": 1 },
      damage: "130",
      effect: "追加で水エネルギーが3個ついているなら、相手のベンチポケモン2匹にも、それぞれ50ダメージ。"
    }]
  },
  "B1a-084": {
    nameJa: "メガカメックスex",
    nationalDexNumber: 9,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "トリプルボンバード",
      cost: { "水": 2, "無": 1 },
      damage: "130",
      effect: "追加で水エネルギーが3個ついているなら、相手のベンチポケモン2匹にも、それぞれ50ダメージ。"
    }]
  },
  "B1a-076": {
    nameJa: "メガフシギバナex",
    nationalDexNumber: 3,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "クライシスブルーム",
      cost: { "草": 2, "無": 2 },
      damage: "120",
      effect: "相手のバトルポケモンをどくとねむりにする。"
    }]
  },
  "B1a-083": {
    nameJa: "メガフシギバナex",
    nationalDexNumber: 3,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "クライシスブルーム",
      cost: { "草": 2, "無": 2 },
      damage: "120",
      effect: "相手のバトルポケモンをどくとねむりにする。"
    }]
  },
  "B1-262": {
    nameJa: "メガアブソルex",
    nationalDexNumber: 359,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ダークネスクロー",
      cost: { "悪": 2 },
      damage: "80",
      effect: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、トラッシュ。"
    }]
  },
  "B1-280": {
    nameJa: "メガアブソルex",
    nationalDexNumber: 359,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ダークネスクロー",
      cost: { "悪": 2 },
      damage: "80",
      effect: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、トラッシュ。"
    }]
  },
  "B1-259": {
    nameJa: "メガチルタリスex",
    nationalDexNumber: 334,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガハーモニー",
      cost: { "超": 2 },
      damage: "40+",
      effect: "自分のベンチポケモンの数×30ダメージ追加。"
    }]
  },
  "B1-286": {
    nameJa: "メガチルタリスex",
    nationalDexNumber: 334,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガハーモニー",
      cost: { "超": 2 },
      damage: "40+",
      effect: "自分のベンチポケモンの数×30ダメージ追加。"
    }]
  },
  "B1-258": {
    nameJa: "メガデンリュウex",
    nationalDexNumber: 181,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ライトニングランサー",
      cost: { "雷": 2, "無": 1 },
      damage: "100",
      effect: "相手のベンチポケモンがランダムに3回選ばれ、選ばれたポケモン全員にも、選ばれた回数×20ダメージ。"
    }]
  },
  "B1-277": {
    nameJa: "メガデンリュウex",
    nationalDexNumber: 181,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ライトニングランサー",
      cost: { "雷": 2, "無": 1 },
      damage: "100",
      effect: "相手のベンチポケモンがランダムに3回選ばれ、選ばれたポケモン全員にも、選ばれた回数×20ダメージ。"
    }]
  },
  "B1-255": {
    nameJa: "メガギャラドスex",
    nationalDexNumber: 130,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "メガブラスター",
      cost: { "水": 3, "無": 1 },
      damage: "140",
      effect: "相手の山札を上から3枚トラッシュ。"
    }]
  },
  "B1-285": {
    nameJa: "メガギャラドスex",
    nationalDexNumber: 130,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "メガブラスター",
      cost: { "水": 3, "無": 1 },
      damage: "140",
      effect: "相手の山札を上から3枚トラッシュ。"
    }]
  },
  "B1-254": {
    nameJa: "メガバシャーモex",
    nationalDexNumber: 257,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガバーニング",
      cost: { "炎": 2 },
      damage: "120",
      effect: "このポケモンから炎エネルギーを1個トラッシュ。相手のバトルポケモンをやけどにする。"
    }]
  },
  "B1-284": {
    nameJa: "メガバシャーモex",
    nationalDexNumber: 257,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガバーニング",
      cost: { "炎": 2 },
      damage: "120",
      effect: "このポケモンから炎エネルギーを1個トラッシュ。相手のバトルポケモンをやけどにする。"
    }]
  },
  "B1a-052": {
    nameJa: "メガハガネールex",
    nationalDexNumber: 208,
    weaknessText: "炎",
    weaknessValue: "+20",
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "アダマントローリング",
      cost: { "鋼": 2, "無": 2 },
      damage: "120",
      effect: "次の相手の番、このポケモンが受けるワザのダメージを-20し、弱点もすべてなくす。"
    }]
  },

  "B1a-042": {
    nameJa: "メガミミロップex",
    nationalDexNumber: 428,
    weaknessText: "超",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ラピッドスマッシャー",
      cost: { "闘": 2 },
      damage: "90×",
      effect: "コインを2回投げ、オモテの数×90ダメージ。相手のバトルポケモンをこんらんにする。"
    }]
  },

  "B1-102": {
    nameJa: "メガチルタリスex",
    nationalDexNumber: 334,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガハーモニー",
      cost: { "超": 2 },
      damage: "40+",
      effect: "自分のベンチポケモンの数×30ダメージ追加。"
    }]
  },

  "B1a-020": {
    nameJa: "メガカメックスex",
    hp: 230,
    nationalDexNumber: 9,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "トリプルボンバード",
      cost: { "水": 2, "無": 1 },
      damage: "130",
      effect: "追加で水エネルギーが3個ついているなら、相手のベンチポケモン2匹にも、それぞれ50ダメージ。"
    }]
  },

  "B1a-004": {
    nameJa: "メガフシギバナex",
    hp: 240,
    nationalDexNumber: 3,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "クライシスブルーム",
      cost: { "草": 2, "無": 2 },
      damage: "120",
      effect: "相手のバトルポケモンをどくとねむりにする。"
    }]
  },

  "B1-151": {
    nameJa: "メガアブソルex",
    hp: 170,
    nationalDexNumber: 359,
    weaknessText: "草",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ダークネスクロー",
      cost: { "悪": 2 },
      damage: "80",
      effect: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、トラッシュ。"
    }]
  },

  "B1-085": {
    nameJa: "メガデンリュウex",
    hp: 210,
    nationalDexNumber: 181,
    weaknessText: "闘",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "ライトニングランサー",
      cost: { "雷": 2, "無": 1 },
      damage: "100",
      effect: "相手のベンチポケモンがランダムに3回選ばれ、選ばれたポケモン全員にも、選ばれた回数×20ダメージ。"
    }]
  },


  "B1-251": {
    nameJa: "メガカイロスex",
    nationalDexNumber: 127,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "クリティカルシザー",
      cost: { "草": 2, "無": 1 },
      damage: "80+",
      effect: "コインを1回投げオモテなら、70ダメージ追加。"
    }]
  },
  "B1-272": {
    nameJa: "メガカイロスex",
    nationalDexNumber: 127,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "クリティカルシザー",
      cost: { "草": 2, "無": 1 },
      damage: "80+",
      effect: "コインを1回投げオモテなら、70ダメージ追加。"
    }]
  },

  "B1-002": {
    nameJa: "メガカイロスex",
    hp: 170,
    nationalDexNumber: 127,
    weaknessText: "炎",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "クリティカルシザー",
      cost: { "草": 2, "無": 1 },
      damage: "80+",
      effect: "コインを1回投げオモテなら、70ダメージ追加。"
    }]
  },

  "B1-036": {
    nameJa: "メガバシャーモex",
    hp: 210,
    nationalDexNumber: 257,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メガバーニング",
      cost: { "炎": 2 },
      damage: "120",
      effect: "このポケモンから炎エネルギーを1個トラッシュ。相手のバトルポケモンをやけどにする。"
    }]
  },

  "B1a-014": {
    nameJa: "メガリザードンYex",
    hp: 220,
    nationalDexNumber: 6,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "グレンダイブ",
      cost: { "炎": 3, "無": 1 },
      damage: "250",
      effect: "このポケモンにも50ダメージ。"
    }]
  },
  "B1-052": {
    nameJa: "メガギャラドスex",
    hp: 210,
    nationalDexNumber: 130,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "メガブラスター",
      cost: { "水": 3, "無": 1 },
      damage: "140",
      effect: "相手の山札を上から3枚トラッシュ。"
    }]
  },

  // The five A1-031 through A1-035 prints were checked against the Japanese card-face images.
  "A1-031": {
    nameJa: "メェークル",
    nationalDexNumber: 672,
    weaknessValue: "+20"
  },
  "A1-032": {
    nameJa: "ゴーゴート",
    nationalDexNumber: 673,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-033": {
    nameJa: "ヒトカゲ",
    nationalDexNumber: 4,
    weaknessValue: "+20"
  },
  "A1-034": {
    nameJa: "リザード",
    nationalDexNumber: 5,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-035": {
    nameJa: "リザードン",
    nationalDexNumber: 6,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-036 through A1-040 were checked against their exact Japanese card print records.
  "A1-036": {
    nameJa: "リザードンex",
    nationalDexNumber: 6,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-037": {
    nameJa: "ロコン",
    nationalDexNumber: 37,
    weaknessValue: "+20",
    replaceAttackListFrom: [{
      name: "しっぽをふる",
      damage: "0",
      effect: "コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。",
      cost: { "無": 1 }
    }],
    attackList: [{
      name: "しっぽをふる",
      damage: "",
      effect: "コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。",
      cost: { "無": 1 }
    }]
  },
  "A1-038": {
    nameJa: "キュウコン",
    nationalDexNumber: 38,
    weaknessValue: "+20"
  },
  "A1-039": {
    nameJa: "ガーディ",
    nationalDexNumber: 58,
    weaknessValue: "+20"
  },
  "A1-040": {
    nameJa: "ウインディ",
    nationalDexNumber: 59,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-041 through A1-045 are verified against their exact Japanese card-face images.
  "A1-041": {
    nameJa: "ウインディex",
    nationalDexNumber: 59,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-042": {
    nameJa: "ポニータ",
    nationalDexNumber: 77,
    weaknessValue: "+20"
  },
  "A1-043": {
    nameJa: "ギャロップ",
    nationalDexNumber: 78,
    weaknessValue: "+20"
  },
  "A1-044": {
    nameJa: "ブーバー",
    nationalDexNumber: 126,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  "A1-045": {
    nameJa: "ブースター",
    nationalDexNumber: 136,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"]
  },
  // A1-046 through A1-050 checked against their Japanese card-face records.
  "A1-046": {
    nameJa: "ファイヤー",
    nationalDexNumber: 146,
    weaknessValue: "+20"
  },
  "A1-047": {
    nameJa: "ファイヤーex",
    nationalDexNumber: 146,
    weaknessValue: "+20",
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無"],
    replaceAttackListFrom: [
      {
        name: "ヒートブラスト",
        damage: "70",
        effect: "",
        cost: { "無": 2, "炎": 1 }
      },
      {
        name: "れっかのまい",
        damage: "0",
        effect: "コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。",
        cost: { "炎": 1 }
      }
    ],
    attackList: [
      {
        name: "れっかのまい",
        damage: "",
        effect: "コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。",
        cost: { "炎": 1 }
      },
      {
        name: "ヒートブラスト",
        damage: "70",
        effect: "",
        cost: { "無": 2, "炎": 1 }
      }
    ]
  },
  "A1-048": {
    nameJa: "クイタラン",
    nationalDexNumber: 631,
    weaknessValue: "+20"
  },
  "A1-049": {
    nameJa: "ヤトウモリ",
    nationalDexNumber: 757,
    weaknessValue: "+20"
  },
  "A1-050": {
    nameJa: "エンニュート",
    nationalDexNumber: 758,
    weaknessValue: "+20"
  },
  "A1-184": { nameJa: "ハクリュー", nationalDexNumber: 148, weaknessText: "—" },
  "A1-185": {
    nameJa: "カイリュー",
    nationalDexNumber: 149,
    weaknessText: "—",
    replaceWeaknessText: [null],
    retreatCost: 3,
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"],
    replaceAttackListFrom: [{
      name: "りゅうせいぐん",
      damage: "50",
      effect: "相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。",
      cost: { "水": 1, "無": 2, "雷": 1 }
    }],
    attackList: [{
      name: "りゅうせいぐん",
      damage: "",
      effect: "相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。",
      cost: { "水": 1, "無": 2, "雷": 1 }
    }]
  },
  "A1-244": {
    nameJa: "カイリュー",
    nationalDexNumber: 149,
    weaknessText: "—",
    replaceWeaknessText: [null],
    retreatCost: 3,
    replaceRetreatEnergyIconsFrom: [["無"]],
    retreatEnergyIcons: ["無", "無", "無"],
    replaceAttackListFrom: [{
      name: "りゅうせいぐん",
      damage: "50",
      effect: "相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。",
      cost: { "水": 1, "無": 2, "雷": 1 }
    }],
    attackList: [{
      name: "りゅうせいぐん",
      damage: "",
      effect: "相手のポケモンがランダムに4回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。",
      cost: { "水": 1, "無": 2, "雷": 1 }
    }]
  },

  "A1A-032": { nameJa: "ミュウex", weaknessText: "悪", weaknessValue: "+20" },
  "A1A-077": { nameJa: "ミュウex", weaknessText: "悪", weaknessValue: "+20" },
  "A1A-083": { nameJa: "ミュウex", weaknessText: "悪", weaknessValue: "+20" },
  "A1A-086": { nameJa: "ミュウex", weaknessText: "悪", weaknessValue: "+20" },
  "A1a-056": { nameJa: "クリムガン", weaknessText: "—" },
  "A1A-061": { nameJa: "イーブイ", weaknessText: "闘", weaknessValue: "+20" },
  "A1A-062": { nameJa: "ペラップ", weaknessText: "雷", weaknessValue: "+20" },

  "A2-109": { nameJa: "ダークライ", weaknessText: "草", weaknessValue: "+20", replaceWeaknessText: ["+20"], attacks: [{ name: "ダークホール", cost: { "悪": 2, "無": 1 } }] },
  "A2-110": { nameJa: "ダークライex", weaknessText: "草", weaknessValue: "+20", replaceWeaknessText: ["+20"], attacks: [{ name: "ダークプリズム", cost: { "悪": 2, "無": 1 } }] },
  "A2-121": { nameJa: "フカマル", weaknessText: "—" },
  "A2-122": { nameJa: "ガバイト", weaknessText: "—" },
  "A2-123": { nameJa: "ガブリアス", weaknessText: "—" },
  "A2-175": { nameJa: "ガブリアス", weaknessText: "—" },
  "A2-187": { nameJa: "ダークライex", weaknessText: "草", weaknessValue: "+20", replaceWeaknessText: ["+20"], attacks: [{ name: "ダークプリズム", cost: { "悪": 2, "無": 1 } }] },
  "A2-202": { nameJa: "ダークライex", weaknessText: "草", weaknessValue: "+20", replaceWeaknessText: ["+20"], attacks: [{ name: "ダークプリズム", cost: { "悪": 2, "無": 1 } }] },
  "A2a-061": { nameJa: "ギラティナ", weaknessText: "—" },

  // A3-001 through A3-008: verified from the Japanese print index and per-card data pages.
  "A3-001": { nameJa: "タマタマ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ころがりタックル", damage: "30", cost: { "草": 1, "無": 1 }, effect: "" }] },
  "A3-002": { nameJa: "アローラナッシー", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 4, retreatEnergyIcons: ["無", "無", "無", "無"], attacks: [{ name: "トロピカルハンマー", damage: "150", cost: { "草": 1, "無": 2 }, effect: "コインを1回投げウラなら、このワザは失敗。" }] },
  "A3-003": { nameJa: "アメタマ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "でんこうせっか", damage: "10+", cost: { "無": 1 }, effect: "コインを1回投げオモテなら、20ダメージ追加。" }] },
  "A3-004": { nameJa: "アメモース", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 0, retreatEnergyIcons: [], attacks: [{ name: "むしのさざめき", damage: "40", cost: { "草": 1 }, effect: "" }] },
  "A3-005": { nameJa: "マラカッチ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "チクチクさす", damage: "40", cost: { "草": 1, "無": 1 }, effect: "" }] },
  "A3-006": { nameJa: "カブルモ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ずつき", damage: "10", cost: { "無": 1 }, effect: "" }] },
  "A3-007": { nameJa: "ボクレー", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ひっかける", damage: "20", cost: { "草": 1 }, effect: "" }] },
  "A3-008": { nameJa: "オーロット", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 3, retreatEnergyIcons: ["無", "無", "無"], attacks: [{ name: "ツメできりさく", damage: "80", cost: { "草": 2, "無": 1 }, effect: "" }] },

  "A3-009": { nameJa: "モクロー", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "このは", damage: "20", cost: { "草": 1 }, effect: "" }] },
  "A3-010": { nameJa: "モクロー", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], replaceAttackListFrom: [], attackList: [{ name: "ちょくげきひこう", damage: "", cost: { "草": 1 }, effect: "相手のポケモン1匹に10ダメージ。" }] },
  "A3-011": { nameJa: "フクスロー", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "するどいはね", damage: "30", cost: { "草": 1 }, effect: "" }] },
  "A3-012": { nameJa: "ジュナイパーex", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], replaceAttackListFrom: [{ name: "きずをうちぬく", damage: "80" }], attackList: [{ name: "きずをうちぬく", damage: "", cost: { "無": 2 }, effect: "ダメージを受けている相手のポケモン1匹に100ダメージ。" }, { name: "はっぱカッター", damage: "80", cost: { "草": 2 }, effect: "" }] },
  "A3-013": { nameJa: "アゴジムシ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "かじる", damage: "10", cost: { "無": 1 }, effect: "" }] },
  "A3-014": { nameJa: "カリキリ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "このは", damage: "20", cost: { "草": 1 }, effect: "" }] },
  "A3-015": { nameJa: "ラランテス", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], replaceAttackListFrom: [], attackList: [{ name: "はなふぶき", damage: "", cost: { "草": 1 }, effect: "相手のポケモン全員に20ダメージ。" }] },
  "A3-016": { nameJa: "ネマシュ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ふむ", damage: "10", cost: { "無": 1 }, effect: "" }] },

  // A3-017 through A3-024: verified against the Japanese Grass card index.
  "A3-045": {
    nameJa: "アシマリ",
    hp: 60,
    nationalDexNumber: 728,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "うたう",
      damage: "",
      cost: { "無": 1 },
      effect: "相手のバトルポケモンをねむりにする。"
    }]
  },
  "A3-046": {
    nameJa: "アシマリ",
    hp: 60,
    nationalDexNumber: 728,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "みずでっぽう",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-047": {
    nameJa: "オシャマリ",
    hp: 80,
    nationalDexNumber: 729,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "スプラッシュ",
      cost: { "水": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-048": {
    nameJa: "アシレーヌ",
    hp: 140,
    nationalDexNumber: 730,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "なみのり",
      cost: { "水": 1, "無": 1 },
      damage: "60",
      effect: ""
    }]
  },

  "A3-041": {
    nameJa: "アローラキュウコン",
    hp: 110,
    nationalDexNumber: 38,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ふぶき",
      cost: { "水": 3 },
      damage: "60",
      effect: "相手のベンチポケモン全員にも20ダメージ。"
    }]
  },
  "A3-042": {
    nameJa: "シェルダー",
    hp: 70,
    nationalDexNumber: 90,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "たいあたり",
      cost: { "水": 1 },
      damage: "10",
      effect: ""
    }]
  },
  "A3-043": {
    nameJa: "パルシェン",
    hp: 110,
    nationalDexNumber: 91,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ガードプレス",
      cost: { "水": 2 },
      damage: "50",
      effect: "次の相手の番、このポケモンが受けるワザのダメージを-20する。"
    }]
  },
  "A3-044": {
    nameJa: "ラプラス",
    hp: 110,
    nationalDexNumber: 131,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "なみのり",
      cost: { "水": 2, "無": 1 },
      damage: "70",
      effect: ""
    }]
  },

  "A3-037": {
    nameJa: "バクガメス",
    hp: 120,
    nationalDexNumber: 776,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 4,
    retreatEnergyIcons: ["無", "無", "無", "無"],
    attacks: [{
      name: "ほのおのうず",
      cost: { "炎": 2, "無": 1 },
      damage: "90",
      effect: "このポケモンから炎エネルギーを1個トラッシュ。"
    }]
  },
  "A3-038": {
    nameJa: "アローラサンド",
    hp: 60,
    nationalDexNumber: 27,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかく",
      cost: { "水": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-039": {
    nameJa: "アローラサンドパン",
    hp: 100,
    nationalDexNumber: 28,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "トゲのよろい",
      cost: { "水": 1 },
      damage: "20",
      effect: "次の相手の番、このポケモンがワザのダメージを受けたとき、ワザを使ったポケモンに40ダメージ。"
    }]
  },
  "A3-040": {
    nameJa: "アローラロコン",
    hp: 60,
    nationalDexNumber: 37,
    weaknessText: "鋼",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{
      name: "れいきをよぶ",
      damage: "",
      cost: { "水": 1 },
      effect: "自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。"
    }]
  },

  "A3-033": {
    nameJa: "ガオガエンex",
    hp: 180,
    nationalDexNumber: 727,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [
      {
        name: "ほのおのキバ",
        cost: { "炎": 1 },
        damage: "30",
        effect: "相手のバトルポケモンをやけどにする。"
      },
      {
        name: "スカースマッシュ",
        cost: { "炎": 2, "無": 1 },
        damage: "80+",
        effect: "このポケモンがダメージを受けているなら、60ダメージ追加。"
      }
    ]
  },
  "A3-034": {
    nameJa: "オドリドリ",
    hp: 70,
    nationalDexNumber: 741,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "メラメラ",
      cost: { "炎": 2 },
      damage: "40",
      effect: "おたがいのバトルポケモンからエネルギーをランダムに1個ずつトラッシュ。"
    }]
  },
  "A3-035": {
    nameJa: "ヤトウモリ",
    hp: 50,
    nationalDexNumber: 757,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "かじる",
      cost: { "無": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-036": {
    nameJa: "エンニュート",
    hp: 90,
    nationalDexNumber: 758,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ヒートポイズン",
      cost: { "炎": 2 },
      damage: "30",
      effect: "相手のバトルポケモンをどくとやけどにする。"
    }]
  },

  "A3-029": {
    nameJa: "ファイアロー",
    hp: 120,
    nationalDexNumber: 663,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ほのおのつばさ",
      cost: { "炎": 2 },
      damage: "90",
      effect: ""
    }]
  },
  "A3-030": {
    nameJa: "ニャビー",
    hp: 60,
    nationalDexNumber: 725,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ヒートタックル",
      cost: { "炎": 1 },
      damage: "30",
      effect: "このポケモンにも10ダメージ。"
    }]
  },
  "A3-031": {
    nameJa: "ニャビー",
    hp: 60,
    nationalDexNumber: 725,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひっかく",
      cost: { "炎": 1 },
      damage: "20",
      effect: ""
    }]
  },
  "A3-032": {
    nameJa: "ニャヒート",
    hp: 80,
    nationalDexNumber: 726,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ヒートタックル",
      cost: { "炎": 1 },
      damage: "40",
      effect: "このポケモンにも10ダメージ。"
    }]
  },

  "A3-025": {
    nameJa: "ガーディ",
    hp: 70,
    nationalDexNumber: 58,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "かえん",
      cost: { "炎": 1, "無": 1 },
      damage: "30",
      effect: ""
    }]
  },
  "A3-026": {
    nameJa: "ウインディ",
    hp: 130,
    nationalDexNumber: 59,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 3,
    retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{
      name: "ほのおのたてがみ",
      cost: { "炎": 2, "無": 1 },
      damage: "80",
      effect: ""
    }]
  },
  "A3-027": {
    nameJa: "アローラガラガラ",
    hp: 110,
    nationalDexNumber: 105,
    weaknessText: "水",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 2,
    retreatEnergyIcons: ["無", "無"],
    attacks: [{
      name: "もえるホネブーメラン",
      cost: { "炎": 2, "無": 1 },
      damage: "70x",
      effect: "コインを2回投げ、オモテの数×70ダメージ。オモテが1回以上なら、相手のバトルポケモンをやけどにする。"
    }]
  },
  "A3-028": {
    nameJa: "ヒノヤコマ",
    hp: 80,
    nationalDexNumber: 662,
    weaknessText: "雷",
    weaknessValue: "+20",
    replaceWeaknessText: ["+20"],
    retreatCost: 1,
    retreatEnergyIcons: ["無"],
    attacks: [{
      name: "ひをはく",
      cost: { "炎": 1 },
      damage: "30",
      effect: ""
    }]
  },

  "A3-017": { nameJa: "マシェード", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"], attacks: [{ name: "またたくひかり", damage: "50", cost: { "草": 1, "無": 1 }, effect: "コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。" }] },
  "A3-018": { nameJa: "アマカジ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ふむ", damage: "20", cost: { "草": 1 }, effect: "" }] },
  "A3-019": { nameJa: "アママイコ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"], attacks: [{ name: "ダブルスピン", damage: "30x", cost: { "草": 1 }, effect: "コインを2回投げ、オモテの数×30ダメージ。" }] },
  "A3-020": { nameJa: "アマージョ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"], attacks: [{ name: "さんれんきゃく", damage: "50x", cost: { "草": 1 }, effect: "コインを3回投げ、オモテの数×50ダメージ。" }] },
  "A3-021": { nameJa: "コソクムシ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 3, retreatEnergyIcons: ["無", "無", "無"], abilityList: [{ name: "にげごし", effect: "最初の自分の番、このポケモンのにげるためのエネルギーを、すべてなくす。" }], replaceAbilityListFrom: ["にげごし"], attacks: [{ name: "かじる", damage: "30", cost: { "草": 1, "無": 2 }, effect: "" }] },
  "A3-022": { nameJa: "グソクムシャ", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"], attacks: [{ name: "であいがしら", damage: "60+", cost: { "草": 3 }, effect: "この番、このポケモンがベンチからバトル場に出ていたなら、60ダメージ追加。" }] },
  "A3-023": { nameJa: "ダダリンex", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"], attacks: [{ name: "アンカーショット", damage: "80", cost: { "草": 2, "無": 1 }, effect: "次の相手の番、このワザを受けたポケモンはにげるができない。" }] },
  "A3-024": { nameJa: "カプ・ブルル", weaknessText: "炎", weaknessValue: "+20", replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"], attacks: [{ name: "めりこみタックル", damage: "100", cost: { "草": 2, "無": 1 }, effect: "コインを1回投げウラなら、このポケモンにも20ダメージ。" }] },

  "A2-033": {
    nameJa: "マンムー",
    replaceAttackListFrom: [{
      name: "フロストダンプ",
      damage: 120,
      effect: "",
      cost: { "水": 3, "無": 1 }
    }],
    attackList: [{
      name: "フロストダンプ",
      damage: 120,
      effect: "",
      cost: { "水": 2, "無": 2 }
    }]
  },


  // A4-133 through A4-148: exact Japanese print fields cross-checked against the
  // matching A4 card records and Japanese card-face references.
  "A4-133": {
    nameJa: "ガルーラ", nationalDexNumber: 115, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 3, retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "ふりおろす", cost: { "無": 1 }, damage: "20+", effect: "相手のバトルポケモンが進化ポケモンなら、40ダメージ追加。" }]
  },
  "A4-134": {
    nameJa: "イーブイ", nationalDexNumber: 133, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{ name: "ともだちをさがす", cost: { "無": 1 }, damage: "", effect: "自分の山札からポケモンをランダムに1枚、手札に加える。" }]
  },
  "A4-135": {
    nameJa: "ポリゴン", nationalDexNumber: 137, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "ぶつかる", cost: { "無": 1 }, damage: "20", effect: "" }]
  },
  "A4-136": {
    nameJa: "ポリゴン2", nationalDexNumber: 233, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "かいてんアタック", cost: { "無": 2 }, damage: "40", effect: "" }]
  },
  "A4-137": {
    nameJa: "ポリゴンZ", nationalDexNumber: 474, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "スロービーム", cost: { "無": 2 }, damage: "70", effect: "次の相手の番、このワザを受けたポケモンの、ワザを使うためのエネルギーを、無色エネルギー1個ぶん多くする。" }]
  },
  "A4-138": {
    nameJa: "オタチ", nationalDexNumber: 161, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "ひっかく", cost: { "無": 1 }, damage: "20", effect: "" }]
  },
  "A4-139": {
    nameJa: "オオタチ", nationalDexNumber: 162, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "テールスマッシュ", cost: { "無": 1 }, damage: "80", effect: "コインを1回投げウラなら、このワザは失敗。" }]
  },
  "A4-140": {
    nameJa: "ホーホー", nationalDexNumber: 163, weaknessText: "雷", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "つばさでうつ", cost: { "無": 2 }, damage: "30", effect: "" }]
  },
  "A4-141": {
    nameJa: "ヨルノズク", nationalDexNumber: 164, weaknessText: "雷", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "そらをとぶ", cost: { "無": 3 }, damage: "90", effect: "コインを1回投げウラなら、このワザは失敗。オモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。" }]
  },
  "A4-142": {
    nameJa: "エイパム", nationalDexNumber: 190, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{ name: "さるまね", cost: { "無": 1 }, damage: "", effect: "自分の手札が、相手の手札と同じ枚数になるように、山札を引く。" }]
  },
  "A4-143": {
    nameJa: "エテボース", nationalDexNumber: 424, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "しっぽパンチ", cost: { "無": 2 }, damage: "40", effect: "" }]
  },
  "A4-144": {
    nameJa: "ノコッチ", nationalDexNumber: 206, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "スネークフラッシュ", cost: { "無": 1 }, damage: "20", effect: "コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。" }]
  },
  "A4-145": {
    nameJa: "ヒメグマ", nationalDexNumber: 216, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    replaceAttackListFrom: [],
    attackList: [{ name: "みつをなめる", cost: { "無": 1 }, damage: "", effect: "このポケモンのHPを20回復。" }]
  },
  "A4-146": {
    nameJa: "リングマ", nationalDexNumber: 217, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 3, retreatEnergyIcons: ["無", "無", "無"],
    attacks: [{ name: "ふりまわす", cost: { "無": 3 }, damage: "60+", effect: "コインを2回投げ、オモテの数×20ダメージ追加。" }]
  },
  "A4-147": {
    nameJa: "オドシシ", nationalDexNumber: 234, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "きょうかホーン", cost: { "無": 2 }, damage: "20+", effect: "このポケモンに「ポケモンのどうぐ」がついているなら、50ダメージ追加。" }]
  },
  "A4-148": {
    nameJa: "ドーブル", nationalDexNumber: 235, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 1, retreatEnergyIcons: ["無"],
    attacks: [{ name: "ぬりたくる", cost: { "無": 2 }, damage: "50", effect: "相手のバトルポケモンについているエネルギーをランダムに1個、草・炎・水・雷・超・闘・悪・鋼の中からランダムなタイプに変える。" }]
  },

  // A4-149 and A4-150: exact Japanese print fields cross-checked against
  // the matching Japanese card records and independent card-face references.
  "A4-149": {
    nameJa: "ルギアex", nationalDexNumber: 249, weaknessText: "雷", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "エレメンタルブラスト", cost: { "炎": 1, "水": 1, "雷": 1 }, damage: "180", effect: "このポケモンから炎・水・雷エネルギーを1個ずつトラッシュ。" }]
  },
  "A4-150": {
    nameJa: "バッフロン", nationalDexNumber: 626, weaknessText: "闘", weaknessValue: "+20",
    replaceWeaknessText: ["+20"], retreatCost: 2, retreatEnergyIcons: ["無", "無"],
    attacks: [{ name: "れんぞくずつき", cost: { "無": 3 }, damage: "70×", effect: "ウラが出るまでコインを投げ、オモテの数×70ダメージ。" }]
  },
  // Reviewed 128-print batch: A1-104 onward plus A1a-001–019.
  "A1-104": {"nameJa":"サンダーex","nationalDexNumber":145},
  "A1-105": {"nameJa":"シママ","nationalDexNumber":522},
  "A1-106": {"nameJa":"ゼブライカ","nationalDexNumber":523},
  "A1-107": {"nameJa":"シビシラス","nationalDexNumber":602},
  "A1-108": {"nameJa":"シビビール","nationalDexNumber":603,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-109": {"nameJa":"シビルドン","nationalDexNumber":604,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-110": {"nameJa":"エリキテル","nationalDexNumber":694},
  "A1-111": {"nameJa":"エレザード","nationalDexNumber":695},
  "A1-112": {"nameJa":"バチンウニ","nationalDexNumber":871},
  "A1-113": {"nameJa":"ピッピ","nationalDexNumber":35},
  "A1-114": {"nameJa":"ピクシー","nationalDexNumber":36},
  "A1-115": {"nameJa":"ケーシィ","nationalDexNumber":63},
  "A1-116": {"nameJa":"ユンゲラー","nationalDexNumber":64},
  "A1-117": {"nameJa":"フーディン","nationalDexNumber":65,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-118": {"nameJa":"ヤドン","nationalDexNumber":79,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-119": {"nameJa":"ヤドラン","nationalDexNumber":80,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-120": {"nameJa":"ゴース","nationalDexNumber":92},
  "A1-121": {"nameJa":"ゴースト","nationalDexNumber":93},
  "A1-122": {"nameJa":"ゲンガー","nationalDexNumber":94,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-123": {"nameJa":"ゲンガーex","nationalDexNumber":94,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-124": {"nameJa":"スリープ","nationalDexNumber":96,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-125": {"nameJa":"スリーパー","nationalDexNumber":97,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"],"replaceAttackListFrom":[{"name":"サイコパンチ","damage":"50","effect":"","cost":{"無":2,"超":1}}],"attackList":[{"name":"サイコパンチ","damage":"50","effect":"","cost":{"超":2,"無":1}}]},
  "A1-126": {"nameJa":"バリヤード","nationalDexNumber":122},
  "A1-127": {"nameJa":"ルージュラ","nationalDexNumber":124},
  "A1-128": {"nameJa":"ミュウツー","nationalDexNumber":150,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-129": {"nameJa":"ミュウツーex","nationalDexNumber":150,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-130": {"nameJa":"ラルトス","nationalDexNumber":280},
  "A1-131": {"nameJa":"キルリア","nationalDexNumber":281},
  "A1-132": {"nameJa":"サーナイト","nationalDexNumber":282,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-133": {"nameJa":"コロモリ","nationalDexNumber":527},
  "A1-134": {"nameJa":"ココロモリ","nationalDexNumber":528},
  "A1-135": {"nameJa":"ゴビット","nationalDexNumber":622,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-136": {"nameJa":"ゴルーグ","nationalDexNumber":623,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無","無"]},
  "A1-137": {"nameJa":"サンド","nationalDexNumber":27},
  "A1-138": {"nameJa":"サンドパン","nationalDexNumber":28,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-139": {"nameJa":"ディグダ","nationalDexNumber":50},
  "A1-140": {"nameJa":"ダグトリオ","nationalDexNumber":51,"replaceAttackListFrom":[{"name":"あなをほる","damage":"40","effect":"コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージを受けない。","cost":{"闘":2}}],"attackList":[{"name":"あなをほる","damage":"40","effect":"コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。","cost":{"闘":1}}]},
  "A1-141": {"nameJa":"マンキー","nationalDexNumber":56,"weaknessText":"超","replaceWeaknessText":["草"]},
  "A1-142": {"nameJa":"オコリザル","nationalDexNumber":57},
  "A1-143": {"nameJa":"ワンリキー","nationalDexNumber":66,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"],"retreatCost":2,"replaceRetreatCostFrom":[1]},
  "A1-144": {"nameJa":"ゴーリキー","nationalDexNumber":67,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-145": {"nameJa":"カイリキー","nationalDexNumber":68,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-146": {"nameJa":"カイリキーex","nationalDexNumber":68,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-147": {"nameJa":"イシツブテ","nationalDexNumber":74,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-148": {"nameJa":"ゴローン","nationalDexNumber":75,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-149": {"nameJa":"ゴローニャ","nationalDexNumber":76,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無","無"]},
  "A1-150": {"nameJa":"イワーク","nationalDexNumber":95,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無","無"]},
  "A1-151": {"nameJa":"カラカラ","nationalDexNumber":104},
  "A1-152": {"nameJa":"ガラガラ","nationalDexNumber":105},
  "A1-153": {"nameJa":"ガラガラex","nationalDexNumber":105},
  "A1-154": {"nameJa":"サワムラー","nationalDexNumber":106},
  "A1-155": {"nameJa":"エビワラー","nationalDexNumber":107},
  "A1-156": {"nameJa":"サイホーン","nationalDexNumber":111,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-157": {"nameJa":"サイドン","nationalDexNumber":112,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無","無"]},
  "A1-158": {"nameJa":"カブト","nationalDexNumber":140},
  "A1-159": {"nameJa":"カブトプス","nationalDexNumber":141},
  "A1-160": {"nameJa":"コジョフー","nationalDexNumber":619},
  "A1-161": {"nameJa":"コジョンド","nationalDexNumber":620},
  "A1-162": {"nameJa":"タタッコ","nationalDexNumber":852,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-163": {"nameJa":"オトスパス","nationalDexNumber":853,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"],"hp":130,"replaceHpFrom":[80]},
  "A1-164": {"nameJa":"アーボ","nationalDexNumber":23},
  "A1-165": {"nameJa":"アーボック","nationalDexNumber":24,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-166": {"nameJa":"ニドラン♀","nationalDexNumber":29},
  "A1-167": {"nameJa":"ニドリーナ","nationalDexNumber":30},
  "A1-168": {"nameJa":"ニドクイン","nationalDexNumber":31,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-169": {"nameJa":"ニドラン♂","nationalDexNumber":32},
  "A1-170": {"nameJa":"ニドリーノ","nationalDexNumber":33,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-171": {"nameJa":"ニドキング","nationalDexNumber":34,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-172": {"nameJa":"ズバット","nationalDexNumber":41,"replaceAttackListFrom":[{"name":"かっくう","damage":"20","effect":"","cost":{"無":1}}],"attackList":[{"name":"かっくう","damage":"10","effect":"","cost":{"無":1}}]},
  "A1-173": {"nameJa":"ゴルバット","nationalDexNumber":42},
  "A1-174": {"nameJa":"ベトベター","nationalDexNumber":88,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-175": {"nameJa":"ベトベトン","nationalDexNumber":89,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-176": {"nameJa":"ドガース","nationalDexNumber":109},
  "A1-177": {"nameJa":"マタドガス","nationalDexNumber":110,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"],"replaceAttackListFrom":[{"name":"たいあたり","damage":"30","effect":"","cost":{"無":1}}],"attackList":[{"name":"たいあたり","damage":"30","effect":"","cost":{"悪":1}}]},
  "A1-178": {"nameJa":"クチート","nationalDexNumber":303},
  "A1-179": {"nameJa":"コマタナ","nationalDexNumber":624},
  "A1-180": {"nameJa":"キリキザン","nationalDexNumber":625},
  "A1-181": {"nameJa":"メルタン","nationalDexNumber":808},
  "A1-182": {"nameJa":"メルメタル","nationalDexNumber":809,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-183": {"nameJa":"ミニリュウ","nationalDexNumber":147,"weaknessText":"—"},
  "A1-186": {"nameJa":"ポッポ","nationalDexNumber":16},
  "A1-187": {"nameJa":"ピジョン","nationalDexNumber":17},
  "A1-188": {"nameJa":"ピジョット","nationalDexNumber":18},
  "A1-189": {"nameJa":"コラッタ","nationalDexNumber":19},
  "A1-190": {"nameJa":"ラッタ","nationalDexNumber":20},
  "A1-191": {"nameJa":"オニスズメ","nationalDexNumber":21},
  "A1-192": {"nameJa":"オニドリル","nationalDexNumber":22},
  "A1-193": {"nameJa":"プリン","nationalDexNumber":39},
  "A1-194": {"nameJa":"プクリン","nationalDexNumber":40,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-195": {"nameJa":"プクリンex","nationalDexNumber":40,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-196": {"nameJa":"ニャース","nationalDexNumber":52},
  "A1-197": {"nameJa":"ペルシアン","nationalDexNumber":53},
  "A1-198": {"nameJa":"カモネギ","nationalDexNumber":83},
  "A1-199": {"nameJa":"ドードー","nationalDexNumber":84},
  "A1-200": {"nameJa":"ドードリオ","nationalDexNumber":85},
  "A1-201": {"nameJa":"ベロリンガ","nationalDexNumber":108,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"],"hp":90,"replaceHpFrom":[60]},
  "A1-202": {"nameJa":"ラッキー","nationalDexNumber":113,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-203": {"nameJa":"ガルーラ","nationalDexNumber":115,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無"]},
  "A1-204": {"nameJa":"ケンタロス","nationalDexNumber":128,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1-206": {"nameJa":"イーブイ","nationalDexNumber":133},
  "A1-207": {"nameJa":"イーブイ","nationalDexNumber":133},
  "A1-208": {"nameJa":"イーブイ","nationalDexNumber":133},
  "A1-209": {"nameJa":"ポリゴン","nationalDexNumber":137},
  "A1-211": {"nameJa":"カビゴン","nationalDexNumber":143,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無","無","無"]},
  "A1-212": {"nameJa":"チラーミィ","nationalDexNumber":572},
  "A1-213": {"nameJa":"チラチーノ","nationalDexNumber":573},
  "A1-214": {"nameJa":"ウールー","nationalDexNumber":831},
  "A1-215": {"nameJa":"バイウールー","nationalDexNumber":832,"replaceRetreatEnergyIconsFrom":[["無"]],"retreatEnergyIcons":["無","無"]},
  "A1A-001": {"nameJa":"タマタマ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-002": {"nameJa":"ナッシー","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無","無"]},
  "A1A-003": {"nameJa":"セレビィex","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-004": {"nameJa":"ツタージャ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-005": {"nameJa":"ジャノビー","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-006": {"nameJa":"ジャローダ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-007": {"nameJa":"ネマシュ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-008": {"nameJa":"マシェード","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-009": {"nameJa":"ダダリン","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-010": {"nameJa":"ポニータ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-011": {"nameJa":"ギャロップ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-012": {"nameJa":"ブーバー","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-013": {"nameJa":"メラルバ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-014": {"nameJa":"ウルガモス","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},
  "A1A-015": {"nameJa":"ヤトウモリ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-016": {"nameJa":"エンニュート","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-017": {"nameJa":"コイキング","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無"]},
  "A1A-018": {"nameJa":"ギャラドスex","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無","無"]},
  "A1A-019": {"nameJa":"シャワーズ","replaceRetreatEnergyIconsFrom":[[]],"retreatEnergyIcons":["無","無"]},



  // Mantyke's three Japanese print IDs share one verified zero-cost attack.
  // An empty Energy-cost object is deliberate; Splashy Toss has no Energy symbols.
  "A4a-023": {
    nameJa: "タマンタ",
    nationalDexNumber: 458,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    attackList: [{
      name: "ざぶざぶトス",
      damage: "",
      effect: "自分のエネルギーゾーンから水エネルギーを1個出し、ベンチのたねポケモンにつける。",
      cost: {}
    }]
  },
  "A4a-105": {
    nameJa: "タマンタ",
    nationalDexNumber: 458,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    attackList: [{
      name: "ざぶざぶトス",
      damage: "",
      effect: "自分のエネルギーゾーンから水エネルギーを1個出し、ベンチのたねポケモンにつける。",
      cost: {}
    }]
  },
  "B2-210": {
    nameJa: "タマンタ",
    nationalDexNumber: 458,
    weaknessText: "—",
    retreatCost: 0,
    retreatEnergyIcons: [],
    attackList: [{
      name: "ざぶざぶトス",
      damage: "",
      effect: "自分のエネルギーゾーンから水エネルギーを1個出し、ベンチのたねポケモンにつける。",
      cost: {}
    }]
  },
  // A4-151–A4-155: Japanese Trainer effects checked per exact collector print.
  "A4-151": {
    nameJa: "エレメンタルつけかえ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。"
  },
  "A4-152": {
    nameJa: "ゼニガメじょうろ",
    trainerTypeJa: "グッズ",
    cardEffectAvailable: true,
    cardEffectText: "相手のバトルポケモンから{R}エネルギーを1個トラッシュ。"
  },
  "A4-153": {
    nameJa: "鋼鉄のまえかけ",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけている{M}ポケモンが、相手のポケモンから受けるワザのダメージを-10し、特殊状態にならず、受けている特殊状態は、すべて回復。"
  },
  "A4-154": {
    nameJa: "ダークペンダント",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけている{D}ポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。"
  },
  "A4-155": {
    nameJa: "レスキュースカーフ",
    trainerTypeJa: "ポケモンのどうぐ",
    cardEffectAvailable: true,
    cardEffectText: "このカードをつけているポケモンが、相手のポケモンからワザのダメージを受けてきぜつしたとき、トラッシュせず、手札にもどす。"
  },
  // A4a-067–A4a-071 and A4a-083–A4a-085: Japanese card faces were individually checked on 2026-12-17 using community-hosted image mirrors; images are reproductions of printed cards, not served from an official Pokémon host.
  "A4a-067": { nameJa: "ウォーターボート", trainerTypeJa: "ポケモンのどうぐ", cardEffectAvailable: true, cardEffectText: "このカードをつけている{W}ポケモンのにげるためのエネルギーを、1個少なくする。" },
  "A4a-068": { nameJa: "メモリーライト", trainerTypeJa: "ポケモンのどうぐ", cardEffectAvailable: true, cardEffectText: "このカードをつけているポケモンは、進化前に持っていたワザをすべて使える。（ワザを使うためのエネルギーは必要。）" },
  "A4a-069": { nameJa: "アカネ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の「ミルタンク」1匹のHPを60回復し、ねむり・マヒ・こんらんもすべて回復。" },
  "A4a-070": { nameJa: "旅の行商人", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の山札を上から4枚見て、その中から「ポケモンのどうぐ」をすべて手札に加える。残りのカードは山札にもどしてシャッフルする。" },
  "A4a-071": { nameJa: "マツバ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の場の超ポケモンの数ぶん、相手の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。" },
  "A4a-083": { nameJa: "アカネ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の「ミルタンク」1匹のHPを60回復し、ねむり・マヒ・こんらんもすべて回復。" },
  "A4a-084": { nameJa: "旅の行商人", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の山札を上から4枚見て、その中から「ポケモンのどうぐ」をすべて手札に加える。残りのカードは山札にもどしてシャッフルする。" },
  "A4a-085": { nameJa: "マツバ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の場の超ポケモンの数ぶん、相手の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。" },
  // A4-156–A4-161 and A4-196–A4-201: exact Japanese Supporter effects for base and alternate prints.
  "A4-156": { nameJa: "イツキ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。" },
  "A4-157": { nameJa: "コトネ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。" },
  "A4-158": { nameJa: "シルバー", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。" },
  "A4-159": { nameJa: "釣り人", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。" },
  "A4-160": { nameJa: "ミカン", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。" },
  "A4-161": { nameJa: "やまおとこ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。" },
  "A4-196": { nameJa: "イツキ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "この番、このカードを使ったあとに、ワザ・特性・トレーナーズの効果で自分が次に投げるコインは、最初の1回だけ、必ずオモテになる。" },
  "A4-197": { nameJa: "コトネ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。" },
  "A4-198": { nameJa: "シルバー", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。" },
  "A4-199": { nameJa: "釣り人", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "コインを3回投げ、オモテの数ぶん、自分のトラッシュから水ポケモンがランダムに選ばれ、そのカードを手札に加える。" },
  "A4-200": { nameJa: "ミカン", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "次の相手の番、自分の「ハガネール」「エアームドex」全員が、相手のポケモンから受けるワザのダメージを-50する。" },
  "A4-201": { nameJa: "やまおとこ", trainerTypeJa: "サポート", cardEffectAvailable: true, cardEffectText: "自分の場の闘ポケモンの数ぶん、自分の山札を上から見て、好きな順番に入れ替えて、山札の上にもどす。" }
};

function applyOneCardPatch(card, patch, id, runtime = false) {
  if (card.nameJa !== patch.nameJa) {
    throw new Error((runtime ? "Japanese card identity mismatch for " : "Japanese card identity mismatch for ") + id + ".");
  }
  if (Object.prototype.hasOwnProperty.call(patch, "trainerTypeJa")) {
    if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
      throw new Error("Refusing to overwrite a conflicting Trainer subtype for " + id + ".");
    }
    card.trainerTypeJa = patch.trainerTypeJa;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "cardEffectAvailable")) {
    if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
      throw new Error("Refusing to overwrite a conflicting Trainer effect-availability flag for " + id + ".");
    }
    card.cardEffectAvailable = patch.cardEffectAvailable;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "cardEffectText")) {
    if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
      throw new Error("Refusing to overwrite conflicting Trainer effect text for " + id + ".");
    }
    card.cardEffectText = patch.cardEffectText;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "trainerTypeJa")) {
    if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
      throw new Error("Refusing to overwrite a conflicting Trainer subtype for " + id + ".");
    }
    card.trainerTypeJa = patch.trainerTypeJa;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "cardEffectAvailable")) {
    if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
      throw new Error("Refusing to overwrite a conflicting Trainer effect-availability flag for " + id + ".");
    }
    card.cardEffectAvailable = patch.cardEffectAvailable;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "cardEffectText")) {
    if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
      throw new Error("Refusing to overwrite conflicting Trainer effect text for " + id + ".");
    }
    card.cardEffectText = patch.cardEffectText;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "weaknessText")) {
    const canReplace = (patch.replaceWeaknessText || []).includes(card.weaknessText);
    if (card.weaknessText != null && card.weaknessText !== patch.weaknessText && !canReplace) {
      throw new Error("Refusing to overwrite a conflicting Weakness value for " + id + ".");
    }
    card.weaknessText = patch.weaknessText;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "weaknessValue")) {
    if (card.weaknessValue != null && card.weaknessValue !== patch.weaknessValue) {
      throw new Error("Refusing to overwrite a conflicting Weakness value for " + id + ".");
    }
    card.weaknessValue = patch.weaknessValue;
  }
  if (Object.prototype.hasOwnProperty.call(patch, "abilityList")) {
    const current = Array.isArray(card.abilities) ? card.abilities : [];
    const currentJson = JSON.stringify(current);
    const replacementJson = JSON.stringify(patch.abilityList);
    const previousJson = JSON.stringify(patch.replaceAbilityListFrom || []);
    if (currentJson !== previousJson && currentJson !== replacementJson) {
      throw new Error("Refusing to replace a conflicting Ability list for " + id + ".");
    }
    card.abilities = patch.abilityList.map(ability => ({ ...ability }));
  }
  if (Object.prototype.hasOwnProperty.call(patch, "attackList")) {
    const current = Array.isArray(card.attacks) ? card.attacks : [];
    const currentJson = JSON.stringify(current);
    const replacementJson = JSON.stringify(patch.attackList);
    const previousJson = JSON.stringify(patch.replaceAttackListFrom || []);
    if (currentJson !== previousJson && currentJson !== replacementJson) {
      throw new Error("Refusing to replace a conflicting attack list for " + id + ".");
    }
    card.attacks = patch.attackList.map(attack => ({
      ...attack,
      cost: attack.cost ? { ...attack.cost } : attack.cost
    }));
  }
  for (const attackPatch of patch.attacks || []) {
    if (!Array.isArray(card.attacks)) throw new Error("Attack list missing for " + id + ".");
    const matches = card.attacks.filter(attack => attack && attack.name === attackPatch.name);
    if (matches.length !== 1) throw new Error("Expected one matching attack for " + id + ": " + attackPatch.name + ".");
    const attack = matches[0];
    if (attack.cost && Object.keys(attack.cost).length &&
        JSON.stringify(Object.fromEntries(Object.entries(attack.cost).sort())) !==
        JSON.stringify(Object.fromEntries(Object.entries(attackPatch.cost).sort()))) {
      throw new Error("Refusing to overwrite a conflicting Energy cost for " + id + ": " + attackPatch.name + ".");
    }
    attack.cost = { ...attackPatch.cost };
    if (attackPatch.damage !== undefined) {
      if (attack.damage != null && String(attack.damage) !== String(attackPatch.damage)) {
        throw new Error("Refusing to overwrite a conflicting damage value for " + id + ": " + attackPatch.name + ".");
      }
      attack.damage = attackPatch.damage;
    }
    if (Object.prototype.hasOwnProperty.call(attackPatch, "effect")) {
      if (Object.prototype.hasOwnProperty.call(attack, "effect") &&
          attack.effect != null && attack.effect !== attackPatch.effect) {
        throw new Error("Refusing to overwrite a conflicting effect text for " + id + ": " + attackPatch.name + ".");
      }
      attack.effect = attackPatch.effect;
    }
  }
  if (Object.prototype.hasOwnProperty.call(patch, "hp")) {
    const canReplace = Array.isArray(patch.replaceHpFrom) &&
      patch.replaceHpFrom.some(previous => Number(previous) === Number(card.hp));
    if (card.hp != null && Number(card.hp) !== Number(patch.hp) && !canReplace) {
      throw new Error("Refusing to overwrite a conflicting HP value for " + id + ".");
    }
    card.hp = Number(patch.hp);
  }
  if (Object.prototype.hasOwnProperty.call(patch, "nationalDexNumber")) {
    if (card.nationalDexNumber != null && Number(card.nationalDexNumber) !== Number(patch.nationalDexNumber)) throw new Error("Refusing to overwrite a conflicting National Pokédex number for " + id + ".");
    card.nationalDexNumber = Number(patch.nationalDexNumber);
  }
  if (Object.prototype.hasOwnProperty.call(patch, "retreatCost")) {
    const canReplace = Array.isArray(patch.replaceRetreatCostFrom) &&
      patch.replaceRetreatCostFrom.some(previous => Number(previous) === Number(card.retreatCost));
    if (card.retreatCost != null && Number(card.retreatCost) !== Number(patch.retreatCost) && !canReplace) {
      throw new Error("Refusing to overwrite a conflicting Retreat Cost for " + id + ".");
    }
    card.retreatCost = Number(patch.retreatCost);
  }
  if (Object.prototype.hasOwnProperty.call(patch, "retreatEnergyIcons")) {
    const current = Array.isArray(card.retreatEnergyIcons) ? card.retreatEnergyIcons : [];
    const canReplace = (patch.replaceRetreatEnergyIconsFrom || [])
      .some(previous => JSON.stringify(previous) === JSON.stringify(current));
    if (current.length && JSON.stringify(current) !== JSON.stringify(patch.retreatEnergyIcons) && !canReplace) {
      throw new Error("Refusing to overwrite conflicting Retreat Energy icons for " + id + ".");
    }
    card.retreatEnergyIcons = [...patch.retreatEnergyIcons];
  }
}


const japaneseBattleCardPatches = {"c_mega_blaziken_ex":{"name":"メガバシャーモex","stage":"Stage2","hp":210,"retreat":1,"weakness":"Water","legacy":{"stage":"Basic","hp":200,"attackName":"ブレイズキック","damage":140},"attacks":[{"name":"メガバーニング","cost":["Fire","Fire"],"damage":120,"text":"Discard a [R] Energy from this Pokémon. Your opponent's Active Pokémon is now Burned.","genericEffect":{"discardEnergy":1,"energyType":"Fire","opponentStatuses":["Burned"]}}]},"c_mega_charizard_y":{"name":"メガリザードンYex","stage":"Stage2","hp":220,"retreat":2,"weakness":"Water","legacy":{"stage":"Stage2","hp":220,"attackName":"クリムゾンダイブ","damage":210},"attacks":[{"name":"グレンダイブ","cost":["Fire","Fire","Fire","Colorless"],"damage":250,"text":"This Pokémon also does 50 damage to itself.","genericEffect":{"selfDamage":50}}]},"c_mega_gyarados_ex":{"name":"メガギャラドスex","stage":"Stage1","hp":210,"retreat":3,"weakness":"Lightning","legacy":{"stage":"Basic","hp":210,"attackName":"メガハイドロテール","damage":180},"attacks":[{"name":"メガブラスター","cost":["Water","Water","Water","Colorless"],"damage":140,"text":"Discard the top 3 cards of your opponent's deck.","genericEffect":{"discardTopOpponentDeck":3}}]}};

export function applyJapaneseBattleCardPatches(cards) {
  if (!Array.isArray(cards)) throw new TypeError("Expected the card definition array.");
  for (const [id, patch] of Object.entries(japaneseBattleCardPatches)) {
    const card = cards.find(candidate => candidate && candidate.id === id);
    if (!card) throw new Error("Battle card not found for verified override: " + id + ".");
    if (card.name !== patch.name) throw new Error("Battle card identity mismatch for " + id + ".");
    const correct = card.stage === patch.stage && Number(card.hp) === patch.hp &&
      Array.isArray(card.attacks) && card.attacks.length === 1 &&
      card.attacks[0]?.name === patch.attacks[0].name &&
      Number(card.attacks[0]?.damage) === patch.attacks[0].damage &&
      JSON.stringify(card.attacks[0]?.cost || []) === JSON.stringify(patch.attacks[0].cost);
    const legacy = patch.legacy && card.stage === patch.legacy.stage &&
      Number(card.hp) === patch.legacy.hp && Array.isArray(card.attacks) &&
      card.attacks.length === 1 && card.attacks[0]?.name === patch.legacy.attackName &&
      Number(card.attacks[0]?.damage) === patch.legacy.damage;
    if (!correct && !legacy) throw new Error("Refusing to overwrite an unexpected battle-card definition for " + id + ".");
    card.stage = patch.stage;
    card.hp = patch.hp;
    card.retreat = patch.retreat;
    card.weakness = patch.weakness;
    card.attacks = patch.attacks.map(attack => ({
      ...attack,
      cost: [...attack.cost],
      genericEffect: attack.genericEffect ? {
        ...attack.genericEffect,
        ...(Array.isArray(attack.genericEffect.opponentStatuses)
          ? { opponentStatuses: [...attack.genericEffect.opponentStatuses] } : {})
      } : undefined
    }));
  }
  return cards;
}

export function applyJapaneseCardDetailFieldPatches(details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    throw new TypeError("Expected the Japanese card detail object.");
  }
  for (const [id, patch] of Object.entries(japaneseCardDetailFieldPatches)) {
    const card = details[id];
    if (!card) throw new Error("Japanese card detail not found for " + id + ".");
    applyOneCardPatch(card, patch, id);
  }
  return details;
}

export function patchJapaneseCardDetailFields(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  const replacement = `    ${PATCH_MARKER}
    {
      const japaneseCardDetailFieldPatches = ${JSON.stringify(japaneseCardDetailFieldPatches)};
      for (const [id, patch] of Object.entries(japaneseCardDetailFieldPatches)) {
        const card = JAPANESE_CARD_DETAILS[id];
        if (!card) throw new Error('Missing Japanese card detail for ' + id + '.');
        if (card.nameJa !== patch.nameJa) throw new Error('Japanese card identity mismatch for ' + id + '.');
        if (Object.prototype.hasOwnProperty.call(patch, 'trainerTypeJa')) {
          if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
            throw new Error('Conflicting Trainer subtype for ' + id + '.');
          }
          card.trainerTypeJa = patch.trainerTypeJa;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectAvailable')) {
          if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
            throw new Error('Conflicting Trainer effect-availability flag for ' + id + '.');
          }
          card.cardEffectAvailable = patch.cardEffectAvailable;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectText')) {
          if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
            throw new Error('Conflicting Trainer effect text for ' + id + '.');
          }
          card.cardEffectText = patch.cardEffectText;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'trainerTypeJa')) {
          if (card.trainerTypeJa != null && card.trainerTypeJa !== patch.trainerTypeJa) {
            throw new Error('Conflicting Trainer subtype for ' + id + '.');
          }
          card.trainerTypeJa = patch.trainerTypeJa;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectAvailable')) {
          if (card.cardEffectAvailable != null && card.cardEffectAvailable !== patch.cardEffectAvailable) {
            throw new Error('Conflicting Trainer effect-availability flag for ' + id + '.');
          }
          card.cardEffectAvailable = patch.cardEffectAvailable;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'cardEffectText')) {
          if (card.cardEffectText != null && card.cardEffectText !== patch.cardEffectText) {
            throw new Error('Conflicting Trainer effect text for ' + id + '.');
          }
          card.cardEffectText = patch.cardEffectText;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'weaknessText')) {
          const canReplace = (patch.replaceWeaknessText || []).includes(card.weaknessText);
          if (card.weaknessText != null && card.weaknessText !== patch.weaknessText && !canReplace) {
            throw new Error('Conflicting Japanese Weakness value for ' + id + '.');
          }
          card.weaknessText = patch.weaknessText;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'weaknessValue')) {
          if (card.weaknessValue != null && card.weaknessValue !== patch.weaknessValue) {
            throw new Error('Conflicting Japanese Weakness value for ' + id + '.');
          }
          card.weaknessValue = patch.weaknessValue;
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'abilityList')) {
          const current = Array.isArray(card.abilities) ? card.abilities : [];
          const currentJson = JSON.stringify(current);
          const replacementJson = JSON.stringify(patch.abilityList);
          const previousJson = JSON.stringify(patch.replaceAbilityListFrom || []);
          if (currentJson !== previousJson && currentJson !== replacementJson) {
            throw new Error('Conflicting Ability list for ' + id + '.');
          }
          card.abilities = patch.abilityList.map(ability => ({ ...ability }));
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'attackList')) {
          const current = Array.isArray(card.attacks) ? card.attacks : [];
          const currentJson = JSON.stringify(current);
          const replacementJson = JSON.stringify(patch.attackList);
          const previousJson = JSON.stringify(patch.replaceAttackListFrom || []);
          if (currentJson !== previousJson && currentJson !== replacementJson) {
            throw new Error('Conflicting attack list for ' + id + '.');
          }
          card.attacks = patch.attackList.map(attack => ({
            ...attack,
            cost: attack.cost ? { ...attack.cost } : attack.cost
          }));
        }
        for (const attackPatch of patch.attacks || []) {
          if (!Array.isArray(card.attacks)) throw new Error('Missing attack list for ' + id + '.');
          const matches = card.attacks.filter(attack => attack && attack.name === attackPatch.name);
          if (matches.length !== 1) throw new Error('Expected one matching attack for ' + id + ': ' + attackPatch.name + '.');
          const attack = matches[0];
          if (attack.cost && Object.keys(attack.cost).length &&
              JSON.stringify(Object.fromEntries(Object.entries(attack.cost).sort())) !==
              JSON.stringify(Object.fromEntries(Object.entries(attackPatch.cost).sort()))) {
            throw new Error('Conflicting Energy cost for ' + id + ': ' + attackPatch.name + '.');
          }
          attack.cost = { ...attackPatch.cost };
          if (attackPatch.damage !== undefined) {
            if (attack.damage != null && String(attack.damage) !== String(attackPatch.damage)) {
              throw new Error('Conflicting damage value for ' + id + ': ' + attackPatch.name + '.');
            }
            attack.damage = attackPatch.damage;
          }
          if (Object.prototype.hasOwnProperty.call(attackPatch, 'effect')) {
            if (Object.prototype.hasOwnProperty.call(attack, 'effect') &&
                attack.effect != null && attack.effect !== attackPatch.effect) {
              throw new Error('Conflicting effect text for ' + id + ': ' + attackPatch.name + '.');
            }
            attack.effect = attackPatch.effect;
          }
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'hp')) {
          const canReplace = Array.isArray(patch.replaceHpFrom) &&
            patch.replaceHpFrom.some(previous => Number(previous) === Number(card.hp));
          if (card.hp != null && Number(card.hp) !== Number(patch.hp) && !canReplace) {
            throw new Error('Conflicting HP value for ' + id + '.');
          }
          card.hp = Number(patch.hp);
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'nationalDexNumber')) {
          if (card.nationalDexNumber != null && Number(card.nationalDexNumber) !== Number(patch.nationalDexNumber)) throw new Error('Conflicting National Pokédex number for ' + id + '.');
          card.nationalDexNumber = Number(patch.nationalDexNumber);
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'retreatCost')) {
          const canReplace = Array.isArray(patch.replaceRetreatCostFrom) &&
            patch.replaceRetreatCostFrom.some(previous => Number(previous) === Number(card.retreatCost));
          if (card.retreatCost != null && Number(card.retreatCost) !== Number(patch.retreatCost) && !canReplace) {
            throw new Error('Conflicting Retreat Cost for ' + id + '.');
          }
          card.retreatCost = Number(patch.retreatCost);
        }
        if (Object.prototype.hasOwnProperty.call(patch, 'retreatEnergyIcons')) {
          const current = Array.isArray(card.retreatEnergyIcons) ? card.retreatEnergyIcons : [];
          const canReplace = (patch.replaceRetreatEnergyIconsFrom || [])
            .some(previous => JSON.stringify(previous) === JSON.stringify(current));
          if (current.length && JSON.stringify(current) !== JSON.stringify(patch.retreatEnergyIcons) && !canReplace) {
            throw new Error('Conflicting Retreat Energy icons for ' + id + '.');
          }
          card.retreatEnergyIcons = [...patch.retreatEnergyIcons];
        }
      }
    }
    const japaneseBattleCardPatches = {"c_mega_blaziken_ex":{"name":"メガバシャーモex","stage":"Stage2","hp":210,"retreat":1,"weakness":"Water","legacy":{"stage":"Basic","hp":200,"attackName":"ブレイズキック","damage":140},"attacks":[{"name":"メガバーニング","cost":["Fire","Fire"],"damage":120,"text":"Discard a [R] Energy from this Pokémon. Your opponent's Active Pokémon is now Burned.","genericEffect":{"discardEnergy":1,"energyType":"Fire","opponentStatuses":["Burned"]}}]},"c_mega_charizard_y":{"name":"メガリザードンYex","stage":"Stage2","hp":220,"retreat":2,"weakness":"Water","legacy":{"stage":"Stage2","hp":220,"attackName":"クリムゾンダイブ","damage":210},"attacks":[{"name":"グレンダイブ","cost":["Fire","Fire","Fire","Colorless"],"damage":250,"text":"This Pokémon also does 50 damage to itself.","genericEffect":{"selfDamage":50}}]},"c_mega_gyarados_ex":{"name":"メガギャラドスex","stage":"Stage1","hp":210,"retreat":3,"weakness":"Lightning","legacy":{"stage":"Basic","hp":210,"attackName":"メガハイドロテール","damage":180},"attacks":[{"name":"メガブラスター","cost":["Water","Water","Water","Colorless"],"damage":140,"text":"Discard the top 3 cards of your opponent's deck.","genericEffect":{"discardTopOpponentDeck":3}}]}};
    for (const [id, patch] of Object.entries(japaneseBattleCardPatches)) {
      const card = CARDS.find(candidate => candidate && candidate.id === id);
      if (!card || card.name !== patch.name) throw new Error('Missing or mismatched battle card for verified override: ' + id + '.');
      const correct = card.stage === patch.stage && Number(card.hp) === patch.hp &&
        Array.isArray(card.attacks) && card.attacks.length === 1 &&
        card.attacks[0]?.name === patch.attacks[0].name &&
        Number(card.attacks[0]?.damage) === patch.attacks[0].damage &&
        JSON.stringify(card.attacks[0]?.cost || []) === JSON.stringify(patch.attacks[0].cost);
      const legacy = patch.legacy && card.stage === patch.legacy.stage &&
        Number(card.hp) === patch.legacy.hp && Array.isArray(card.attacks) &&
        card.attacks.length === 1 && card.attacks[0]?.name === patch.legacy.attackName &&
        Number(card.attacks[0]?.damage) === patch.legacy.damage;
      if (!correct && !legacy) throw new Error('Unexpected battle card definition for verified override: ' + id + '.');
      card.stage = patch.stage; card.hp = patch.hp; card.retreat = patch.retreat; card.weakness = patch.weakness;
      card.attacks = patch.attacks.map(attack => ({
        ...attack, cost: [...attack.cost],
        genericEffect: attack.genericEffect ? {
        ...attack.genericEffect,
        ...(Array.isArray(attack.genericEffect.opponentStatuses)
          ? { opponentStatuses: [...attack.genericEffect.opponentStatuses] } : {})
      } : undefined
      }));
    }
    const japaneseCardDetail =`;
  return replaceExactlyOnce(html, CARD_LOOKUP_ANCHOR, replacement, "Japanese card detail lookup");
}

export { japaneseCardDetailFieldPatches, japaneseBattleCardPatches, PATCH_MARKER };
