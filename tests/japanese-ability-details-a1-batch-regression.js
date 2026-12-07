'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage.js');

(async () => {
  const { applyJapaneseAbilityPatches, patchJapaneseAbilityDetails, japaneseAbilityPatches } =
    await import('../functions/japanese-ability-details.mjs');
  const { japaneseCardDetailFieldPatches } =
    await import('../functions/japanese-card-detail-field-patches.mjs');
  const html = fs.readFileSync('index.html', 'utf8');
  const report = audit(html, japaneseCardDetailFieldPatches);
  const jsonAbilityPatches = JSON.parse(fs.readFileSync('functions/japanese-ability-patches.json', 'utf8'));
  assert.deepEqual(japaneseAbilityPatches, jsonAbilityPatches,
    'the Cloudflare ESM patch data must stay synchronized with the audit JSON');
  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
  assert.ok(detailStart >= 0 && detailEnd > detailStart, 'embedded detail JSON must exist');
  const details = JSON.parse(html.slice(html.indexOf('{', detailStart), detailEnd));

  const originalCards = Object.fromEntries(Object.keys(japaneseAbilityPatches).map(id => [
    id,
    {
      nameJa: details[id]?.nameJa,
      hp: details[id]?.hp,
      typeJa: details[id]?.typeJa,
      stageJa: details[id]?.stageJa,
      weaknessText: details[id]?.weaknessText,
      retreatCost: details[id]?.retreatCost
    }
  ]));
  applyJapaneseAbilityPatches(details);

  const expected = {
    'A4-050': ['マリルリ', 'あついしぼう', 'このポケモンが、炎または水ポケモンから受けるワザのダメージを-30する。'],
    'A4-061': ['シザリガー', 'あらぶるハサミ', '自分の番に、このカードを手札から出して進化させたとき、1回使える。相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。'],
    'A1-007': ['バタフリー', 'パウダーヒール', '自分の番に1回使える。自分のポケモン全員のHPを20回復。'],
    'A1-020': ['ウツボット', 'かおりのわな', 'このポケモンがバトル場にいるなら、自分の番に1回使える。相手のベンチのたねポケモンを1匹選び、バトルポケモンと入れ替える。'],
    'A1-089': ['ゲッコウガ', 'みずしゅりけん', '自分の番に1回使える。相手のポケモン1匹に20ダメージ。'],
    'A1-098': ['レアコイル', 'ボルトチャージ', '自分の番に1回使える。自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。'],
    'A1-061': ['ニョロボン', 'はんげき', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'],
    'A1-067': ['パルシェン', 'シェルアーマー', 'このポケモンが受けるワザのダメージを-10する。'],
    'A1-123': ['ゲンガーex', 'かげのじゅばく', 'このポケモンがバトル場にいるかぎり、相手は手札からサポートを出して使えない。'],
    'A1-125': ['スリーパー', 'ねむりのふりこ', '自分の番に1回使える。コインを1回投げオモテなら、相手のバトルポケモンをねむりにする。'],
    'A1-132': ['サーナイト', 'トランスシェイド', '自分の番に1回使える。自分のエネルギーゾーンから超エネルギーを1個出し、バトル場の超ポケモンにつける。'],
    'A1-177': ['マタドガス', 'もれだすガス', 'このポケモンがバトル場にいるなら、自分の番に1回使える。相手のバトルポケモンをどくにする。'],
    'A1-182': ['メルメタル', 'ハードコート', 'このポケモンが受けるワザのダメージを-20する。'],
    'A1-188': ['ピジョット', 'おいはらう', '自分の番に1回使える。相手のバトルポケモンをベンチポケモンと入れ替える。'],
    'A1-209': ['ポリゴン', 'データスキャン', '自分の番に1回使える。自分の山札を上から1枚見て、もとにもどす。'],
    'A1-243': ['マタドガス', 'もれだすガス', 'このポケモンがバトル場にいるなら、自分の番に1回使える。相手のバトルポケモンをどくにする。'],
    'A1-245': ['ピジョット', 'おいはらう', '自分の番に1回使える。相手のバトルポケモンをベンチポケモンと入れ替える。'],
    'A1-249': ['ポリゴン', 'データスキャン', '自分の番に1回使える。自分の山札を上から1枚見て、もとにもどす。'],
    'A1-261': ['ゲンガーex', 'かげのじゅばく', 'このポケモンがバトル場にいるかぎり、相手は手札からサポートを出して使えない。'],
    'A1-277': ['ゲンガーex', 'かげのじゅばく', 'このポケモンがバトル場にいるかぎり、相手は手札からサポートを出して使えない。'],
    'A3-021': ['コソクムシ', 'にげごし', '最初の自分の番、このポケモンのにげるためのエネルギーを、すべてなくす。'],
    'A3-048': ['アシレーヌ', 'ヒールメロディ', '自分の番に1回使える。自分の水ポケモン全員のHPを30回復。'],
    'A3-054': ['ナマコブシ', 'とびだすなかみ', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、ワザを使ったポケモンに50ダメージ。'],
    'A3-066': ['オドリドリ', 'しんぴのまもり', 'このポケモンは、相手の「ポケモンex」からワザのダメージを受けない。'],
    'A3-080': ['キュワワー', 'フラワーガード', 'このポケモンがいるかぎり、超エネルギーがついている自分のポケモン全員は、特殊状態にならず、受けている特殊状態は、すべて回復。'],
    'A3-087': ['ルナアーラex', 'サイココネクト', '自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'],
    'A3-096': ['ローブシン', 'こんじょう', 'このポケモンが、ワザのダメージを受けてきぜつするとき、自分はコインを1回投げる。オモテなら、このポケモンはきぜつせず、残りHPが10の状態で場に残る。'],
    'A3-104': ['ナゲツケサルex', 'オフロードパス', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'],
    'A3-109': ['アローラペルシアン', 'ファーコート', 'このポケモンが受けるワザのダメージを-20する。'],
    'A3-122': ['ソルガレオex', 'ライジングロード', 'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'],
    'A3-141': ['ネッコアラ', 'ぜったいねむり', 'このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。'],
    'A3-163': ['ナマコブシ', 'とびだすなかみ', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、ワザを使ったポケモンに50ダメージ。'],
    'A3-165': ['オドリドリ', 'しんぴのまもり', 'このポケモンは、相手の「ポケモンex」からワザのダメージを受けない。'],
    'A3-168': ['キュワワー', 'フラワーガード', 'このポケモンがいるかぎり、超エネルギーがついている自分のポケモン全員は、特殊状態にならず、受けている特殊状態は、すべて回復。'],
    'A3-179': ['ネッコアラ', 'ぜったいねむり', 'このポケモンがバトル場にいるかぎり、自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンをねむりにする。'],
    'A3-186': ['ルナアーラex', 'サイココネクト', '自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'],
    'A3-187': ['ナゲツケサルex', 'オフロードパス', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'],
    'A3-189': ['ソルガレオex', 'ライジングロード', 'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'],
    'A3-204': ['ルナアーラex', 'サイココネクト', '自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'],
    'A3-205': ['ナゲツケサルex', 'オフロードパス', 'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、このポケモンから闘エネルギーをすべて、ベンチポケモン1匹につけ替える。'],
    'A3-207': ['ソルガレオex', 'ライジングロード', 'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'],
    'A3-229': ['プクリン', 'やすらぎのうた', '自分の番に1回使える。自分のバトルポケモンのHPを20回復。'],
    'A3-234': ['ゲンガーex', 'かげのじゅばく', 'このポケモンがバトル場にいるかぎり、相手は手札からサポートを出して使えない。'],
    'A3-238': ['ルナアーラex', 'サイココネクト', '自分の番に1回使える。自分のベンチの超ポケモン1匹から超エネルギーをすべて、バトルポケモンにつけ替える。'],
    'A3-239': ['ソルガレオex', 'ライジングロード', 'このポケモンがベンチにいるなら、自分の番に1回使える。このポケモンをバトルポケモンと入れ替える。'],
    'A3A-097': ['ピジョット', 'おいはらう', '自分の番に1回使える。相手のバトルポケモンをベンチポケモンと入れ替える。'],
    'A4-015': ['ワタッコ', 'コットンフライト', 'このポケモンがいるかぎり、自分のバトルポケモンのにげるためのエネルギーを、すべてなくす。'],
    'A4-021': ['ツボツボex', 'かたいこうら', 'このポケモンが受けるワザのダメージを-20する。'],
    'A4-023': ['チェリンボ', 'はりきりフルーツ', 'このポケモンに「ポケモンのどうぐ」がついているなら、このポケモンがワザを使うためのエネルギーを、草エネルギー1個ぶん少なくする。'],
    'A4-029': ['バクフーン', 'バーニングブレス', '自分の番に1回使える。相手のバトルポケモンをやけどにする。'],
    'A4-040': ['ニョロトノ', 'とのさまエール', 'このポケモンがベンチにいるかぎり、自分の「ニョロゾ」から進化するポケモンが使うワザの、相手のバトルポケモンへのダメージを+40する。'],
    'A4-136': ['ポリゴン2', 'バグしんか', '自分のエネルギーゾーンからこのポケモンにエネルギーをつけるたび、このポケモンから進化するカードを、自分の山札からランダムに1枚、このポケモンにのせて進化させる。'],
    'A4-140': ['ホーホー', 'ふみん', 'このポケモンはねむりにならない。']
  };

  for (const [id, [nameJa, abilityName, effect]] of Object.entries(expected)) {
    const card = details[id];
    assert.ok(card, id + ' record exists');
    assert.equal(card.nameJa, nameJa, id + ' Japanese card name');
    assert.deepEqual(card.abilities, [{ name: abilityName, effect }], id + ' exact Japanese Ability');
    const before = originalCards[id];
    for (const key of Object.keys(before)) {
      assert.equal(card[key], before[key], id + ' preserve ' + key);
    }
  }

  const missingFieldsById = new Map(report.incompletePokemonDetails.map(card => [card.id, card.missingFields]));
  for (const id of Object.keys(expected)) {
    const missingFields = missingFieldsById.get(id) || [];
    assert.ok(!missingFields.includes('abilityDetails'), id + ' must no longer have an Ability detail gap');
  }
  // Some A3 cards still have unrelated gaps (for example Retreat Cost or attack fields),
  // so this batch must not falsely count them as fully complete Pokémon records.
  assert.equal(report.summary.completePokemonDetailRecords, 1497);
  assert.equal(report.summary.incompletePokemonDetailRecords, 2061);
  assert.equal(report.summary.abilityEntriesMissingFields, 284);
  assert.equal(report.summary.pokemonMissingWeaknessRecords, 108);
  assert.equal(report.summary.pokemonMissingRetreatRecords, 2045);
  assert.equal(report.summary.pokemonMissingAttackRecords, 197);
  assert.equal(report.summary.attackEntries, 3467);
  assert.equal(report.summary.attackEntriesMissingEnergyCost, 1891);
  assert.equal(report.summary.attackEntriesMissingEffectTextField, 1885);
  assert.equal(report.summary.attackEntriesMissingDamage, 0);

  const patchedHtml = patchJapaneseAbilityDetails(html);
  assert.ok(patchedHtml.includes('/* Japanese ability detail patch v1 */'));
  assert.equal(patchJapaneseAbilityDetails(patchedHtml), patchedHtml, 'middleware patch must be idempotent');
  console.log('A1 verified Japanese Ability detail batch regression passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
