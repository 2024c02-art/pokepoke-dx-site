'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

const html = fs.readFileSync('index.html', 'utf8');
const report = audit(html);
const { summary, duplicateNormalizedDetailIds } = report;
assert.equal(summary.catalogPrints, 3882);
assert.equal(summary.embeddedJapaneseDetailRecords, 3886);
assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3882);
assert.equal(summary.missingJapaneseDetails, 0);
assert.equal(summary.embeddedDetailCoveragePercent, 100);
assert.equal(summary.detailRecordsOutsideCurrentPackCatalogue, 4);
assert.equal(summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(duplicateNormalizedDetailIds, []);

const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\n    const japaneseCardDetail', start);
const details = JSON.parse(html.slice(html.indexOf('{', start), end));
const expected = [
  ['C1-208', 'バクフーンex', 180, '炎', '2進化', '水', 2, 'はかいのごうか', '110'],
  ['C1-209', 'メガエルレイドex', 220, '闘', '2進化', '超', 2, 'レゾナンスブレード', '100+'],
  ['C1-210', 'ルガルガンex', 150, '闘', '1進化', '草', 2, 'スラッシュクロー', '70'],
  ['C1-211', 'メガカイリューex', 240, 'ドラゴン', '2進化', null, 4, 'ドラゴニックメテオ', null],
  ['C1-212', 'メガタブンネex', 180, '無色', 'たね', '闘', 2, 'ハートフルシャイン', '90'],
  ['C1-213', 'ヒスイゾロアークex', 150, '無色', '1進化', '闘', 2, 'うらみのげんえい', '80+'],
  ['C1-214', 'キテルグマex', 160, '無色', '1進化', '闘', 3, 'ひっさつラリアット', '100+'],
  ['C1-215', 'ホゲータex', 130, '炎', 'たね', '水', 2, 'かみつく', '30'],
  ['C1-216', 'パーモット', 120, '雷', '2進化', '闘', 1, 'マッハボルト', '50'],
  ['C1-217', 'ギラティナex', 150, 'ドラゴン', 'たね', null, 2, 'きりさく', '50']
];
for (const [id, name, hp, type, stage, weakness, retreat, attackName, damage] of expected) {
  const card = details[id];
  assert.ok(card, id + " detail exists");
  assert.equal(card.nameJa, name, id + " name");
  assert.equal(card.hp, hp, id + " HP");
  assert.equal(card.typeJa, type, id + " type");
  assert.equal(card.stageJa, stage, id + " stage");
  assert.equal(card.weaknessText, weakness, id + " weakness");
  assert.equal(card.weaknessValue, weakness === null ? null : "+20", id + " weakness value");
  assert.equal(card.retreatCost, retreat, id + " retreat");
  assert.equal(card.detailAvailable, true, id + " detail availability");
  assert.equal(card.identityVerified, true, id + " print identity");
  assert.ok(card.sourceUrl.endsWith("/" + id), id + " source URL");
  assert.ok(Array.isArray(card.abilities), id + " Ability data");
  assert.ok(Array.isArray(card.attacks) && card.attacks.length > 0, id + " attack data");
  assert.equal(card.attacks[0].name, attackName, id + " first attack");
  assert.equal(card.attacks[0].damage, damage, id + " first attack damage");
}
assert.deepEqual(details['C1-208'].attacks[0].cost, { '炎': 2, '無': 1 });
assert.equal(details['C1-208'].attacks[0].effect, 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。');
assert.equal(details['C1-209'].attacks[0].effect, 'この番、手札からサポートを出して使っていたなら、50ダメージ追加。');
assert.equal(details['C1-210'].abilities[0].name, 'ストライクバック');
assert.equal(details['C1-211'].attacks[0].effect, '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。');
assert.equal(details['C1-212'].attacks[0].effect, '自分のポケモン全員のHPを30回復。');
assert.equal(details['C1-213'].attacks[0].effect, '自分のトラッシュにあるポケモンの枚数×20ダメージ追加。');
assert.equal(details['C1-214'].attacks[0].effect, 'コインを2回投げ、すべてオモテなら、100ダメージ追加。');
assert.equal(details['C1-215'].attacks[1].effect, 'このポケモンがダメージを受けているなら、70ダメージ追加。');
assert.equal(details['C1-216'].abilities[0].name, 'でんきづくり');
assert.equal(details['C1-216'].isEx, false);
assert.equal(details['C1-217'].attacks[1].effect, 'このポケモンからエネルギーをランダムに2個トラッシュ。');
console.log('C1-208 to C1-217 Japanese card detail regression passed.');
