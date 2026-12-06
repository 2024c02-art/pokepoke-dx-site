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
      else if (ch === '\\\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, 'embedded Japanese card detail object exists');
  const raw = JSON.parse(html.slice(objectStart, objectEnd + 1));
  const details = JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);
  applyJapaneseAbilityPatches(details);

  const expected = {
  "A4-085": {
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
    "abilityName": "POWER [パワー]",
    "abilityEffect": "自分の場に「POWER」以外の特性を持つ「アンノーン」がいるなら、はたらく。自分のポケモンが使うワザの、相手のバトルポケモンへのダメージを+10する。"
  },
  "A4-086": {
    "name": "ソーナンス",
    "hp": 90,
    "type": "超",
    "stage": "たね",
    "dex": 202,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "超": 1,
      "無": 1
    },
    "attack": "つよめにかえす",
    "damage": "30+",
    "effect": "前の相手の番、このポケモンがバトル場でワザのダメージを受けていたなら、50ダメージ追加。"
  },
  "A4-087": {
    "name": "キリンリキ",
    "hp": 80,
    "type": "超",
    "stage": "たね",
    "dex": 203,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 1,
      "無": 2
    },
    "attack": "サイケこうせん",
    "damage": "50",
    "effect": "相手のバトルポケモンをこんらんにする。"
  },
  "A4-088": {
    "name": "ブルー",
    "hp": 60,
    "type": "超",
    "stage": "たね",
    "dex": 209,
    "weakness": "鋼",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "超": 1
    },
    "attack": "ぶつかる",
    "damage": "20",
    "effect": ""
  },
  "A4-089": {
    "name": "グランブル",
    "hp": 120,
    "type": "超",
    "stage": "1進化",
    "dex": 210,
    "weakness": "鋼",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "超": 2,
      "無": 1
    },
    "attack": "ワイルドタックル",
    "damage": "100",
    "effect": "このポケモンにも20ダメージ。"
  },
  "A4-090": {
    "name": "ムンナ",
    "hp": 70,
    "type": "超",
    "stage": "たね",
    "dex": 517,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "超": 1
    },
    "attack": "サイコショット",
    "damage": "20",
    "effect": ""
  },
  "A4-091": {
    "name": "ムシャーナ",
    "hp": 110,
    "type": "超",
    "stage": "1進化",
    "dex": 518,
    "weakness": "悪",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "超": 1,
      "無": 1
    },
    "attack": "ゆめみのまい",
    "damage": "60",
    "effect": "おたがいのバトルポケモンをねむりにする。"
  },
  "A4-092": {
    "name": "イワーク",
    "hp": 100,
    "type": "闘",
    "stage": "たね",
    "dex": 95,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "無": 3
    },
    "attack": "ずつき",
    "damage": "50",
    "effect": ""
  },
  "A4-093": {
    "name": "ウソッキー",
    "hp": 90,
    "type": "闘",
    "stage": "たね",
    "dex": 185,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 2
    },
    "attack": "いわおとし",
    "damage": "50",
    "effect": ""
  },
  "A4-094": {
    "name": "グライガー",
    "hp": 60,
    "type": "闘",
    "stage": "たね",
    "dex": 207,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 1
    },
    "attack": "かっくう",
    "damage": "10",
    "effect": ""
  },
  "A4-095": {
    "name": "グライオン",
    "hp": 100,
    "type": "闘",
    "stage": "1進化",
    "dex": 472,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 1,
    "cost": {
      "無": 2
    },
    "attack": "するどいキバ",
    "damage": "60",
    "effect": ""
  },
  "A4-096": {
    "name": "ウリムー",
    "hp": 70,
    "type": "闘",
    "stage": "たね",
    "dex": 220,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 1,
      "無": 1
    },
    "attack": "どろかけ",
    "damage": "30",
    "effect": ""
  },
  "A4-097": {
    "name": "イノムー",
    "hp": 100,
    "type": "闘",
    "stage": "1進化",
    "dex": 221,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "闘": 2,
      "無": 1
    },
    "attack": "とびだしヘッド",
    "damage": "70",
    "effect": ""
  },
  "A4-098": {
    "name": "マンムー",
    "hp": 160,
    "type": "闘",
    "stage": "2進化",
    "dex": 473,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 4,
    "cost": {
      "闘": 3,
      "無": 1
    },
    "attack": "じしん",
    "damage": "160",
    "effect": "自分のベンチポケモン全員にも20ダメージ。"
  },
  "A4-099": {
    "name": "ゴマゾウ",
    "hp": 70,
    "type": "闘",
    "stage": "たね",
    "dex": 231,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 2,
    "cost": {
      "闘": 1
    },
    "attack": "とつげき",
    "damage": "30",
    "effect": "このポケモンにも10ダメージ。"
  },
  "A4-100": {
    "name": "ドンファンex",
    "hp": 160,
    "type": "闘",
    "stage": "1進化",
    "dex": 232,
    "weakness": "草",
    "modifier": "+20",
    "retreat": 3,
    "cost": {
      "闘": 1
    },
    "attack": "ギガントプレス",
    "damage": "50+",
    "effect": "追加で闘エネルギーが2個ついているなら、60ダメージ追加。"
  }
};
  for (const [id, spec] of Object.entries(expected)) {
    assert.ok(raw[id] && raw[id].identityVerified === true, id + ' exact print identity');
    const card = details[id];
    assert.ok(card, id + ' exists in patched Japanese details');
    assert.equal(card.nameJa, spec.name, id + ' Japanese name');
    assert.equal(card.hp, spec.hp, id + ' HP');
    assert.equal(card.typeJa, spec.type, id + ' type');
    assert.equal(card.stageJa, spec.stage, id + ' stage');
    assert.equal(card.nationalDexNumber, spec.dex, id + ' National Pokédex number');
    assert.equal(card.weaknessText, spec.weakness, id + ' exact Weakness type');
    assert.equal(card.weaknessValue ?? null, spec.modifier, id + ' Weakness modifier');
    assert.equal(card.retreatCost, spec.retreat, id + ' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons, Array(spec.retreat).fill('無'), id + ' printed Retreat icons');
    assert.equal(card.attacks.length, 1, id + ' attack count');
    assert.equal(card.attacks[0].name, spec.attack, id + ' attack name');
    assert.deepEqual(card.attacks[0].cost, spec.cost, id + ' complete Energy cost');
    assert.equal(String(card.attacks[0].damage ?? ''), spec.damage, id + ' damage notation');
    assert.equal(card.attacks[0].effect, spec.effect, id + ' full printed attack effect');
    if (spec.abilityName) {
      assert.deepEqual(card.abilities, [{ name: spec.abilityName, effect: spec.abilityEffect }],
        id + ' Japanese Ability text');
    } else {
      assert.deepEqual(card.abilities, [], id + ' has no printed Ability');
    }
    assert.ok(japaneseCardDetailFieldPatches[id], id + ' guarded field patch exists');
  }

  const badWeakness = JSON.parse(JSON.stringify(raw));
  badWeakness['A4-088'].weaknessText = '草';
  assert.throws(() => applyJapaneseCardDetailFieldPatches(badWeakness),
    /Conflicting Weakness for A4-088/,
    'refuse to overwrite an unexpected previous Weakness');
  const badRetreat = JSON.parse(JSON.stringify(raw));
  badRetreat['A4-099'].retreatCost = 3;
  assert.throws(() => applyJapaneseCardDetailFieldPatches(badRetreat),
    /Conflicting Retreat Cost for A4-099/,
    'refuse to overwrite an unexpected previous Retreat Cost');

  console.log('A4-085 to A4-100 Japanese print-data regression passed (16 prints).');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
