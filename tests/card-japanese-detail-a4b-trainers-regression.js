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
const kotoneText = 'ダメージを受けている自分のバトルポケモンを、ベンチポケモンと入れ替える。';
const silverText = '相手の手札のオモテをすべて見て、その中からサポートを1枚選び、山札にもどす。';

const reviewedPrints = {
  'A4b-310': {
    name: 'エレメンタルつけかえ',
    effect: elementalText,
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/310/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/310-elemental-switch'
  },
  'A4b-311': {
    name: 'エレメンタルつけかえ',
    effect: elementalText,
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/311/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/311-elemental-switch'
  },
  'A4b-314': {
    name: 'ふしぎなアメ',
    effect: rareCandyText,
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/314/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/314-rare-candy'
  },
  'A4b-315': {
    name: 'ふしぎなアメ',
    effect: rareCandyText,
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/315/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/315-rare-candy'
  },
  'A4b-379': {
    name: 'ふしぎなアメ',
    effect: rareCandyText,
    image: 'https://game.pokemontcgpocket.app/ja/tcgp/A4b/379/high.webp',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/379-rare-candy'
  },
  'A4b-332': {
    name: 'コトネ',
    trainerType: 'サポート',
    effect: kotoneText,
    image: 'https://ptcgp-assets.centropkmn.com/cards/A4b_Deluxe_Pack_ex/ja_JP/A4b_332_Lyra.png',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/332-lyra'
  },
  'A4b-333': {
    name: 'コトネ',
    trainerType: 'サポート',
    effect: kotoneText,
    image: 'https://ptcgp-assets.centropkmn.com/cards/A4b_Deluxe_Pack_ex/ja_JP/A4b_333_Lyra.png',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/333-lyra'
  },
  'A4b-336': {
    name: 'シルバー',
    trainerType: 'サポート',
    effect: silverText,
    image: 'https://ptcgp-assets.centropkmn.com/cards/A4b_Deluxe_Pack_ex/ja_JP/A4b_336_Silver.png',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/336-silver'
  },
  'A4b-337': {
    name: 'シルバー',
    trainerType: 'サポート',
    effect: silverText,
    image: 'https://ptcgp-assets.centropkmn.com/cards/A4b_Deluxe_Pack_ex/ja_JP/A4b_337_Silver.png',
    secondary: 'https://tcgpocket.centropkmn.com/ja_JP/a4b/337-silver'
  }
};

for (const [id, expected] of Object.entries(reviewedPrints)) {
  const detail = raw[id];
  assert.ok(detail, id + ' exact print record must exist');
  assert.equal(detail.id, id, id + ' embedded record must preserve its own physical print ID');
  assert.equal(detail.identityVerified, true, id + ' identity must be marked as exact-print verified');
  assert.equal(detail.nameJa, expected.name, id + ' Japanese card name must match the card face');
  assert.equal(detail.trainerTypeJa, expected.trainerType || 'グッズ', id + ' must retain its printed Trainer subtype');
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

assert.equal(patchedDetails['A4b-310'].cardEffectText, patchedDetails['A4-151'].cardEffectText,
  'A4b-310 Elemental Switch must match the already-audited A4-151 gameplay text');
assert.equal(patchedDetails['A4b-311'].cardEffectText, patchedDetails['A4b-310'].cardEffectText,
  'A4b-311 must independently confirm the same Elemental Switch text');
assert.equal(patchedDetails['A4b-332'].cardEffectText, patchedDetails['A4-157'].cardEffectText,
  'A4b-332 Kotone must match the A4-157 base print effect');
assert.equal(patchedDetails['A4b-333'].cardEffectText, patchedDetails['A4b-332'].cardEffectText,
  'A4b-333 must independently confirm the same Kotone effect');
assert.equal(patchedDetails['A4b-336'].cardEffectText, patchedDetails['A4-158'].cardEffectText,
  'A4b-336 Silver must match the A4-158 base print effect');
assert.equal(patchedDetails['A4b-337'].cardEffectText, patchedDetails['A4b-336'].cardEffectText,
  'A4b-337 must independently confirm the same Silver effect');
for (const id of ['A4b-314', 'A4b-315', 'A4b-379']) {
  assert.equal(patchedDetails[id].cardEffectText, patchedDetails['A3-144'].cardEffectText,
    id + ' Rare Candy text must match the already-audited A3-144 effect');
}

const patchedHtml = patchJapaneseCardDetailFields(html);
assert.notEqual(patchedHtml, html, 'A4B exact Trainer card-detail patches must apply to the production HTML');
assert.equal(patchJapaneseCardDetailFields(patchedHtml), patchedHtml,
  'A4B Japanese Trainer detail patch must be idempotent');

const conflicting = JSON.parse(JSON.stringify(raw));
conflicting['A4b-315'].cardEffectText = '効果の異なる誤ったテキスト';
assert.throws(() => applyJapaneseCardDetailFieldPatches(conflicting), /conflicting Trainer effect text for A4b-315/,
  'an exact-print Japanese effect contradiction must block the patch instead of being overwritten');

console.log('A4B Trainer exact-print Japanese details, face references, alternate effect matches, and conflict guards passed.');
