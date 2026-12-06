'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  } = await import('../functions/japanese-card-detail-field-patches.mjs');
  const { applyJapaneseAbilityPatches } =
    await import('../functions/japanese-ability-details.mjs');

  const html = fs.readFileSync('index.html', 'utf8');
  const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const objectStart = html.indexOf('{', start);
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, 'embedded Japanese card details exist');
  const raw = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);

  const expected = {
  "A4-069": {
    "name": "デンリュウ",
    "hp": 150,
    "type": "雷",
    "stage": "2進化",
    "dex": 181,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "雷": 2
    },
    "attack": "かみなりパンチ",
    "damage": "80+",
    "effect": "コインを1回投げオモテなら、40ダメージ追加。ウラなら、このポケモンにも20ダメージ。"
  },
  "A4-070": {
    "name": "エレキッド",
    "hp": 30,
    "type": "雷",
    "stage": "たね",
    "dex": 239,
    "weakness": "—",
    "modifier": null,
    "retreat": 0,
    "cost": {
      "無": 1
    },
    "attack": "ぴりぴりショット",
    "damage": "",
    "effect": "相手のベンチポケモン1匹に20ダメージ。"
  },
  "A4-071": {
    "name": "ライコウ",
    "hp": 90,
    "type": "雷",
    "stage": "たね",
    "dex": 243,
    "weakness": "闘",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "雷": 1,
      "無": 1
    },
    "attack": "かみなり",
    "damage": "70",
    "effect": "このポケモンにも20ダメージ。"
  },
  "A4-072": {
    "name": "エモンガ",
    "hp": 70,
    "type": "雷",
    "stage": "たね",
    "dex": 587,
    "weakness": "雷",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "雷": 1
    },
    "attack": "らくらい",
    "damage": "40",
    "effect": "自分のベンチポケモン1匹にも10ダメージ。"
  },
  "A4-073": {
    "name": "ヤドン",
    "hp": 70,
    "type": "超",
    "stage": "たね",
    "dex": 79,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "無": 1
    },
    "attack": "ねむる",
    "damage": "",
    "effect": "このポケモンをねむりにする。このポケモンのHPを30回復。"
  },
  "A4-074": {
    "name": "ヤドキング",
    "hp": 110,
    "type": "超",
    "stage": "1進化",
    "dex": 199,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "超": 1,
      "無": 1
    },
    "attack": "サイコキネシス",
    "damage": "10+",
    "effect": "相手のバトルポケモンのエネルギーの数×30ダメージ追加。"
  },
  "A4-075": {
    "name": "ムチュール",
    "hp": 30,
    "type": "超",
    "stage": "たね",
    "dex": 238,
    "weakness": "—",
    "modifier": null,
    "retreat": 0,
    "cost": {
      "無": 1
    },
    "attack": "ぞわぞわウェーブ",
    "damage": "20×",
    "effect": "相手のバトルポケモンのエネルギーの数×20ダメージ。"
  },
  "A4-076": {
    "name": "ルージュラ",
    "hp": 80,
    "type": "超",
    "stage": "たね",
    "dex": 124,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "超": 1,
      "無": 1
    },
    "attack": "メロメロアタック",
    "damage": "30",
    "effect": "コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。"
  },
  "A4-077": {
    "name": "ピィ",
    "hp": 30,
    "type": "超",
    "stage": "たね",
    "dex": 173,
    "weakness": "—",
    "modifier": null,
    "retreat": 0,
    "cost": {
      "無": 1
    },
    "attack": "きらきらコール",
    "damage": "",
    "effect": "自分の山札からポケモンをランダムに1枚、手札に加える。"
  },
  "A4-078": {
    "name": "トゲピー",
    "hp": 60,
    "type": "超",
    "stage": "たね",
    "dex": 175,
    "weakness": "鋼",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "あまえる",
    "damage": "",
    "effect": "次の相手の番、このワザを受けたポケモンが使うワザのダメージを-20する。"
  },
  "A4-079": {
    "name": "トゲチック",
    "hp": 90,
    "type": "超",
    "stage": "1進化",
    "dex": 176,
    "weakness": "鋼",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 2
    },
    "attack": "スピードひこう",
    "damage": "30",
    "effect": ""
  },
  "A4-080": {
    "name": "トゲキッス",
    "hp": 140,
    "type": "超",
    "stage": "2進化",
    "dex": 468,
    "weakness": "鋼",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 1,
      "無": 2
    },
    "attack": "マジカルショット",
    "damage": "70",
    "effect": "",
    "abilityName": "てんのしゅくふく",
    "abilityEffect": "このポケモンがワザのダメージを受けるとき、自分はコインを1回投げる。オモテなら、このポケモンはそのダメージを受けない。"
  },
  "A4-081": {
    "name": "ネイティ",
    "hp": 50,
    "type": "超",
    "stage": "たね",
    "dex": 177,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 1
    },
    "attack": "つつく",
    "damage": "20",
    "effect": ""
  },
  "A4-082": {
    "name": "ネイティオ",
    "hp": 80,
    "type": "超",
    "stage": "1進化",
    "dex": 178,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 2
    },
    "attack": "ライフダウン",
    "damage": "",
    "effect": "コインを1回投げオモテなら、相手のバトルポケモンの残りHPを10にする。"
  },
  "A4-083": {
    "name": "エーフィex",
    "hp": 140,
    "type": "超",
    "stage": "1進化",
    "dex": 196,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 2
    },
    "attack": "ちょうねんりき",
    "damage": "80",
    "effect": "",
    "abilityName": "サイコヒール",
    "abilityEffect": "このポケモンがバトル場にいるなら、自分の番に1回使える。自分のポケモン1匹のHPを30回復。"
  },
  "A4-084": {
    "name": "アンノーン",
    "hp": 60,
    "type": "超",
    "stage": "たね",
    "dex": 201,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "めざめるパワー",
    "damage": "20",
    "effect": "",
    "abilityName": "GUARD [ガード]",
    "abilityEffect": "自分の場に「GUARD」以外の特性を持つ「アンノーン」がいるなら、はたらく。自分のポケモン全員が、相手のポケモンから受けるワザのダメージを-10する。"
  }
};
  for (const [id, spec] of Object.entries(expected)) {
    assert.ok(raw[id] && raw[id].identityVerified === true, id + ' exact print identity');
    const card = details[id];
    assert.ok(card, id + ' detail exists after guarded patches');
    assert.equal(card.nameJa, spec.name, id + ' Japanese name');
    assert.equal(card.hp, spec.hp, id + ' printed HP');
    assert.equal(card.typeJa, spec.type, id + ' printed type');
    assert.equal(card.stageJa, spec.stage, id + ' printed evolution stage');
    assert.equal(card.nationalDexNumber, spec.dex, id + ' printed National Pokédex number');
    assert.equal(card.weaknessText, spec.weakness, id + ' printed Weakness type or explicit absence');
    assert.equal(card.weaknessValue ?? null, spec.modifier, id + ' Weakness modifier');
    assert.equal(card.retreatCost, spec.retreat, id + ' printed Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons, Array(spec.retreat).fill('無'), id + ' Retreat Energy icons');
    assert.equal(card.attacks.length, 1, id + ' exact attack count');
    assert.equal(card.attacks[0].name, spec.attack, id + ' Japanese attack name');
    assert.deepEqual(card.attacks[0].cost, spec.cost, id + ' complete printed Energy cost');
    assert.equal(String(card.attacks[0].damage ?? ''), spec.damage, id + ' printed damage notation');
    assert.equal(card.attacks[0].effect, spec.effect, id + ' complete printed attack effect');
    if (spec.abilityName) {
      assert.deepEqual(card.abilities, [{ name: spec.abilityName, effect: spec.abilityEffect }],
        id + ' exact Japanese Ability text');
    } else {
      assert.deepEqual(card.abilities, [], id + ' no Ability on this print');
    }
    assert.ok(japaneseCardDetailFieldPatches[id], id + ' guarded print patch registered');
  }

  const badWeakness = JSON.parse(JSON.stringify(raw));
  badWeakness['A4-072'].weaknessText = '闘';
  assert.throws(() => applyJapaneseCardDetailFieldPatches(badWeakness),
    /Conflicting Japanese Weakness value for A4-072/,
    'A4-072 must reject an unrelated previous Weakness value');

  const badRetreat = JSON.parse(JSON.stringify(raw));
  badRetreat['A4-084'].retreatCost = 2;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(badRetreat),
    /Conflicting Retreat Cost for A4-084/,
    'A4-084 must reject an unrelated previous Retreat Cost');

  console.log('A4-069 to A4-084 Japanese print-data regression passed (16 prints).');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
