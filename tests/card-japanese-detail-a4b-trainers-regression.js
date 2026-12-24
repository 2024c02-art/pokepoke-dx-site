'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const {
  japaneseCardDetailFieldPatches,
  applyJapaneseCardDetailFieldPatches,
  patchJapaneseCardDetailFields
} = require('../functions/japanese-card-detail-field-patches.mjs');

const html = fs.readFileSync('index.html', 'utf8');
const manifest = JSON.parse(fs.readFileSync('docs/card-battle-regression-coverage.json', 'utf8'));
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'embedded exact Japanese print detail cache must exist');
const raw = JSON.parse(html.slice(html.indexOf('{', start), end));

const elementalText = '自分のベンチポケモンから{R}または{W}または{L}エネルギーを1個選び、バトルポケモンにつけ替える。';
const rareCandyText = '自分の手札から2進化ポケモンを1枚選び、そのポケモンへと進化する自分の場のたねポケモンにのせ、1進化をとばして進化させる。(最初の自分の番や、出したばかりのポケモンには使えない。)';
const sabrinaText = '相手のバトルポケモンをベンチポケモンと入れ替える。[バトル場に出すポケモンは相手が選ぶ。]';
const ionoText = 'おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれもどした枚数ぶん、山札を引く。'
const hikariText = '自分のベンチポケモンからエネルギーを1個選び、バトルポケモンにつけ替える。';
const marsText = '相手の手札をすべて山札にもどす。相手は相手自身の勝つために必要な残りポイントの数ぶん、山札を引く。';
const leafText = 'この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。';

const reviewedPrints = {
  'A4b-310': {
    name: 'エレメンタルつけかえ',
    effect: elementalText, subtype: 'グッズ',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/310/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/310-elemental-switch'
  },
  'A4b-311': {
    name: 'エレメンタルつけかえ',
    effect: elementalText, subtype: 'グッズ',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/311/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/311-elemental-switch'
  },
  'A4b-314': {
    name: 'ふしぎなアメ',
    effect: rareCandyText, subtype: 'グッズ',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/314/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/314-rare-candy'
  },
  'A4b-315': {
    name: 'ふしぎなアメ',
    effect: rareCandyText, subtype: 'グッズ',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/315/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/315-rare-candy'
  },
  'A4b-320': {
    name: '大きなマント', effect: 'このカードをつけているポケモンの最大HPを+20する。',
    subtype: 'ポケモンのどうぐ', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/320/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/320-giant-cape'
  },
  'A4b-321': {
    name: '大きなマント', effect: 'このカードをつけているポケモンの最大HPを+20する。',
    subtype: 'ポケモンのどうぐ', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/321/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/321-giant-cape'
  },
  'A4b-330': {
    name: 'カイ', effect: '水エネルギーがついている自分のポケモン全員のHPを40回復。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/330/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/330-irida'
  },
  'A4b-331': {
    name: 'カイ', effect: '水エネルギーがついている自分のポケモン全員のHPを40回復。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/331/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/331-irida'
  },
  'A4b-379': {
    name: 'ふしぎなアメ',
    effect: rareCandyText, subtype: 'グッズ',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/379/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/379-rare-candy'
  },
  'A4b-332': {
    name: 'コトネ', effect: 'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/332/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/332-lyra'
  },
  'A4b-333': {
    name: 'コトネ', effect: 'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/333/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/333-lyra'
  },
  'A4b-336': {
    name: 'シルバー', effect: '相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/336/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/336-silver'
  },
  'A4b-337': {
    name: 'シルバー', effect: '相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。',
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/337/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/337-silver'
  },
  'A4b-338': {
    name: 'ナツメ', effect: sabrinaText,
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/338/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/338-sabrina'
  },
  'A4b-339': {
    name: 'ナツメ', effect: sabrinaText,
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/339/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/339-sabrina'
  },
  'A4b-340': {
    name: 'ナンジャモ', effect: ionoText,
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/340/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/340-iono'
  },
  'A4b-341': {
    name: 'ナンジャモ', effect: ionoText,
    subtype: 'サポート', image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/341/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/341-iono'
  },
  'A4b-342': {
    name: 'ヒカリ', effect: hikariText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/342/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/342-dawn'
  },
  'A4b-343': {
    name: 'ヒカリ', effect: hikariText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/343/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/343-dawn'
  },
  'A4b-344': {
    name: 'マーズ', effect: marsText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/344/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/344-mars'
  },
  'A4b-345': {
    name: 'マーズ', effect: marsText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/345/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/345-mars'
  },
  'A4b-346': {
    name: 'リーフ', effect: leafText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/346/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/346-leaf'
  },
  'A4b-347': {
    name: 'リーフ', effect: leafText, subtype: 'サポート',
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/347/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/347-leaf'
  }
};


for (const [id, expected] of Object.entries(reviewedPrints)) {
  const detail = raw[id];
  assert.ok(detail, id + ' exact print record must exist');
  assert.equal(detail.id, id, id + ' embedded record must preserve its own physical print ID');
  assert.equal(detail.identityVerified, true, id + ' identity must be marked as exact-print verified');
  assert.equal(detail.nameJa, expected.name, id + ' Japanese card name must match the card face');
  assert.equal(detail.trainerTypeJa, expected.subtype, id + ' must retain the printed Trainer subtype');
  assert.equal(detail.cardEffectAvailable, true, id + ' must declare a readable card effect');
  assert.equal(detail.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id,
    id + ' must retain its own Japanese print record URL');
  assert.equal(detail.secondarySourceUrl, expected.secondary,
    id + ' must retain its individual independent Japanese cross-reference');

  const entry = manifest.entries.find(item => item.printId === id.toUpperCase());
  assert.ok(entry, id + ' must have an independent strict complete-pass manifest entry');
  assert.equal(entry.evidence.printImage, expected.image, id + ' must cite its own card-face image URL');
  assert.equal(entry.evidence.japaneseCardRecord, detail.sourceUrl,
    id + ' manifest must point to this exact print record');
  assert.equal(entry.evidence.independentJapaneseReference, expected.secondary,
    id + ' manifest must point to its independently recorded Japanese reference');
}

const patchedDetails = applyJapaneseCardDetailFieldPatches(JSON.parse(JSON.stringify(raw)));
for (const [id, expected] of Object.entries(reviewedPrints)) {
  const detail = patchedDetails[id];
  assert.equal(detail.cardEffectText, expected.effect, id + ' must have the exact Japanese printed effect text');
  assert.equal(japaneseCardDetailFieldPatches[id].nameJa, expected.name, id + ' patch must be print-specific');
  assert.equal(japaneseCardDetailFieldPatches[id].cardEffectText, expected.effect,
    id + ' exact print patch must not fall back to a guessed effect');
}
assert.equal(raw['A2-154'].cardEffectText, hikariText, 'A2-154 must provide the audited base Hikari effect');
assert.equal(raw['A2-194'].cardEffectText, hikariText, 'A2-194 must independently confirm the base Hikari effect');
assert.equal(patchedDetails['A4b-342'].cardEffectText, raw['A2-154'].cardEffectText,
  'A4b-342 Hikari must match the original A2-154 effect');
assert.equal(patchedDetails['A4b-343'].cardEffectText, raw['A2-194'].cardEffectText,
  'A4b-343 Hikari must match the separately verified A2-194 effect');
assert.equal(raw['A2-155'].cardEffectText, marsText, 'A2-155 must provide the audited base Mars effect');
assert.equal(raw['A2-195'].cardEffectText, marsText, 'A2-195 must independently confirm the base Mars effect');
assert.equal(patchedDetails['A4b-344'].cardEffectText, raw['A2-155'].cardEffectText,
  'A4b-344 Mars must match the original A2-155 effect');
assert.equal(patchedDetails['A4b-345'].cardEffectText, raw['A2-195'].cardEffectText,
  'A4b-345 Mars must match the separately verified A2-195 effect');
assert.equal(raw['A1A-068'].cardEffectText, leafText, 'A1A-068 must provide the audited base Leaf effect');
assert.equal(raw['A1A-082'].cardEffectText, leafText, 'A1A-082 must independently confirm the Leaf effect');
assert.equal(patchedDetails['A4b-346'].cardEffectText, raw['A1A-068'].cardEffectText,
  'A4b-346 Leaf must match the original A1A-068 effect');
assert.equal(patchedDetails['A4b-347'].cardEffectText, raw['A1A-082'].cardEffectText,
  'A4b-347 Leaf must match the separately printed A1A-082 effect');

assert.equal(patchedDetails['A4b-310'].cardEffectText, patchedDetails['A4-151'].cardEffectText,
  'A4b-310 Elemental Switch must match the already-audited A4-151 gameplay text');
assert.equal(patchedDetails['A4b-311'].cardEffectText, patchedDetails['A4b-310'].cardEffectText,
  'A4b-311 must independently confirm the same Elemental Switch text');
for (const id of ['A4b-314', 'A4b-315', 'A4b-379']) {
  assert.equal(patchedDetails[id].cardEffectText, patchedDetails['A3-144'].cardEffectText,
    id + ' Rare Candy text must match the already-audited A3-144 effect');
}
for (const [id, base] of [['A4b-331','A4b-330'],['A4b-321','A4b-320'],['A4b-332','A4-157'],['A4b-333','A4-157'],['A4b-336','A4-158'],['A4b-337','A4-158'],['A4b-339','A4b-338'],['A4b-341','A4b-340']]) {
  assert.equal(patchedDetails[id].cardEffectText, patchedDetails[base].cardEffectText,
    id + ' exact Supporter text must match its previously audited base effect');
}

const patchedHtml = patchJapaneseCardDetailFields(html);
assert.notEqual(patchedHtml, html, 'A4B exact Trainer card-detail patches must apply to the production HTML');
assert.equal(patchJapaneseCardDetailFields(patchedHtml), patchedHtml,
  'A4B Japanese Trainer detail patch must be idempotent');

assert.equal(patchedDetails['A4b-338'].cardEffectText, sabrinaText, 'A4b-338 must preserve its exact opponent-choice instruction');
assert.equal(patchedDetails['A4b-339'].cardEffectText, patchedDetails['A4b-338'].cardEffectText, 'A4b-339 must independently preserve the same printed Sabrina effect');

const conflicting = JSON.parse(JSON.stringify(raw));
conflicting['A4b-333'].cardEffectText = '効果の異なる誤ったテキスト';
assert.throws(() => applyJapaneseCardDetailFieldPatches(conflicting), /conflicting Trainer effect text for A4b-333/,
  'an exact-print Japanese effect contradiction must block the patch instead of being overwritten');

console.log('A4B Trainer exact-print Japanese details, face references, alternate effect matches, and conflict guards passed.');
