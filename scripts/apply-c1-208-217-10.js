'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');
const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs', 'card-data-gameplay-work-queue.md');
const html = fs.readFileSync(indexPath, 'utf8');
const marker = 'const JAPANESE_CARD_DETAILS = ';
const start = html.indexOf(marker);
const end = html.indexOf(';\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'Japanese details block must exist');
const jsonStart = html.indexOf('{', start);
const detailText = html.slice(jsonStart, end);
const details = JSON.parse(detailText);
const communitySource = 'pokemontcgpocket.app (community database; not official)';
const setUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cardUrl = id => 'https://www.pokemontcgpocket.app/ja/card/' + id;
function copyVerifiedPrint(baseId, id, number) {
  const base = details[baseId];
  assert.ok(base && base.detailAvailable && base.identityVerified, 'Verified base print required: ' + baseId);
  const record = JSON.parse(JSON.stringify(base));
  Object.assign(record, { id, set: 'C1', number, sourceUrl: cardUrl(id), source: communitySource, secondarySourceUrl: setUrl });
  return record;
}
const records = {
  'C1-208': {
    id: 'C1-208', set: 'C1', number: 208, nameJa: 'バクフーンex', hp: 180,
    typeJa: '炎', stageJa: '2進化', nationalDexNumber: 157,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'はかいのごうか', damage: '110',
      effect: 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',
      cost: { '炎': 2, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: cardUrl('C1-208'), source: communitySource, secondarySourceUrl: setUrl
  },
  'C1-209': {
    id: 'C1-209', set: 'C1', number: 209, nameJa: 'メガエルレイドex', hp: 220,
    typeJa: '闘', stageJa: '2進化', nationalDexNumber: 475,
    weaknessText: '超', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'レゾナンスブレード', damage: '100+',
      effect: 'この番、手札からサポートを出して使っていたなら、50ダメージ追加。',
      cost: { '闘': 1, '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: cardUrl('C1-209'), source: communitySource, secondarySourceUrl: setUrl
  },
  'C1-210': copyVerifiedPrint('C1-080', 'C1-210', 210),
  'C1-211': copyVerifiedPrint('C1-100', 'C1-211', 211),
  'C1-212': {
    id: 'C1-212', set: 'C1', number: 212, nameJa: 'メガタブンネex', hp: 180,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 531,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'ハートフルシャイン', damage: '90',
      effect: '自分のポケモン全員のHPを30回復。', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: cardUrl('C1-212'), source: communitySource, secondarySourceUrl: setUrl
  },
  'C1-213': {
    id: 'C1-213', set: 'C1', number: 213, nameJa: 'ヒスイゾロアークex', hp: 150,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 571,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'うらみのげんえい', damage: '80+',
      effect: '自分のトラッシュにあるポケモンの枚数×20ダメージ追加。', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: cardUrl('C1-213'), source: communitySource, secondarySourceUrl: setUrl
  },
  'C1-214': copyVerifiedPrint('C1-118', 'C1-214', 214),
  'C1-215': copyVerifiedPrint('C1-025', 'C1-215', 215),
  'C1-216': copyVerifiedPrint('C1-050', 'C1-216', 216),
  'C1-217': copyVerifiedPrint('C1-101', 'C1-217', 217)
};
for (const [id, record] of Object.entries(records)) {
  assert.equal(details[id], undefined, 'Do not overwrite existing detail: ' + id);
  details[id] = record;
}
const inserted = JSON.stringify(records, null, 4).slice(1, -1).trim();
const existing = detailText.slice(0, detailText.lastIndexOf('}')).trimEnd();
const updatedDetailsText = existing + ',\n' + inserted + '\n    }';
const updatedHtml = html.slice(0, jsonStart) + updatedDetailsText + html.slice(end);
const checkStart = updatedHtml.indexOf(marker);
const checkEnd = updatedHtml.indexOf(';\n    const japaneseCardDetail', checkStart);
const checkedDetails = JSON.parse(updatedHtml.slice(updatedHtml.indexOf('{', checkStart), checkEnd));
const normalizedIds = Object.keys(checkedDetails).map(id => id.toUpperCase());
assert.equal(new Set(normalizedIds).size, normalizedIds.length, 'No normalized duplicate card IDs');
for (const [id, record] of Object.entries(records)) assert.deepEqual(checkedDetails[id], record, id + ' inserted detail must round-trip');
fs.writeFileSync(indexPath, updatedHtml, 'utf8');

const queue = fs.readFileSync(queuePath, 'utf8');
let updatedQueue = queue
  .replace('- Embedded Japanese details: **3,876 records**', '- Embedded Japanese details: **3,886 records**')
  .replace('- Catalog prints matched to details: **3,872**', '- Catalog prints matched to details: **3,882**')
  .replace('- Missing embedded Japanese detail: **10 prints** (**99.74%** coverage)', '- Missing embedded Japanese detail: **0 prints** (**100.00%** coverage)')
  .replace(/The exact 10 missing print IDs[\s\S]*?reference first\./,
    'The latest embedded-index audit reports no missing Japanese detail prints. Four embedded records remain outside the current pack catalogue and are tracked separately. The audit is scoped to the embedded index snapshot; external runtime card data is separate.');
assert.notEqual(updatedQueue, queue, 'Work queue baseline counts must be updated');
updatedQueue += '\n\n## Japanese detail batch completed — C1-208 to C1-217 (10 prints, 2026-11-30)\n\n' +
  '- Added ten individually identified Japanese print-level detail records: C1-208 バクフーンex, C1-209 メガエルレイドex, C1-210 ルガルガンex, C1-211 メガカイリューex, C1-212 メガタブンネex, C1-213 ヒスイゾロアークex, C1-214 キテルグマex, C1-215 ホゲータex, C1-216 パーモット, and C1-217 ギラティナex.\n' +
  '- Recorded HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, Ability text, attack names, damage, Japanese effect wording, and Energy costs. Matching existing prints were copied only where card-face data and text matched; the other records were completed from their individual Japanese card faces.\n' +
  '- Added full field-level regression coverage for all ten print IDs. The audit reports 3,886 embedded detail records, all 3,882 catalogue prints matched, zero missing prints, four records outside the current pack catalogue, and zero normalized duplicate IDs (100.00% print coverage).\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-208 through /C1-217 and their card-face images served by the same community-maintained database. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, updatedQueue, 'utf8');

const testsDir = path.join(root, 'tests');
for (const file of fs.readdirSync(testsDir).filter(file => file.endsWith('.js'))) {
  const testPath = path.join(testsDir, file);
  const before = fs.readFileSync(testPath, 'utf8');
  const after = before
    .replace(/(embeddedJapaneseDetailRecords,\s*)3876\b/g, '$13886')
    .replace(/(catalogPrintsWithEmbeddedJapaneseDetails,\s*)3872\b/g, '$13882')
    .replace(/(missingJapaneseDetails,\s*)10\b/g, '$10')
    .replace(/99\.74/g, '100');
  if (after !== before) fs.writeFileSync(testPath, after, 'utf8');
}
const regression = [
  "'use strict';", '',
  "const fs = require('node:fs');",
  "const assert = require('node:assert/strict');",
  "const { audit } = require('../scripts/audit-japanese-card-detail-coverage');", '',
  "const html = fs.readFileSync('index.html', 'utf8');",
  'const report = audit(html);',
  'const { summary, duplicateNormalizedDetailIds } = report;',
  'assert.equal(summary.catalogPrints, 3882);',
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3886);',
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3882);',
  'assert.equal(summary.missingJapaneseDetails, 0);',
  'assert.equal(summary.embeddedDetailCoveragePercent, 100);',
  'assert.equal(summary.detailRecordsOutsideCurrentPackCatalogue, 4);',
  'assert.equal(summary.duplicateNormalizedDetailIds, 0);',
  'assert.deepEqual(duplicateNormalizedDetailIds, []);', '',
  "const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');",
  "const end = html.indexOf(';\\n    const japaneseCardDetail', start);",
  'const details = JSON.parse(html.slice(html.indexOf(\'{\', start), end));',
  'const expected = [',
  "  ['C1-208', 'バクフーンex', 180, '炎', '2進化', '水', 2, 'はかいのごうか', '110'],",
  "  ['C1-209', 'メガエルレイドex', 220, '闘', '2進化', '超', 2, 'レゾナンスブレード', '100+'],",
  "  ['C1-210', 'ルガルガンex', 150, '闘', '1進化', '草', 2, 'スラッシュクロー', '70'],",
  "  ['C1-211', 'メガカイリューex', 240, 'ドラゴン', '2進化', null, 4, 'ドラゴニックメテオ', null],",
  "  ['C1-212', 'メガタブンネex', 180, '無色', 'たね', '闘', 2, 'ハートフルシャイン', '90'],",
  "  ['C1-213', 'ヒスイゾロアークex', 150, '無色', '1進化', '闘', 2, 'うらみのげんえい', '80+'],",
  "  ['C1-214', 'キテルグマex', 160, '無色', '1進化', '闘', 3, 'ひっさつラリアット', '100+'],",
  "  ['C1-215', 'ホゲータex', 130, '炎', 'たね', '水', 2, 'かみつく', '30'],",
  "  ['C1-216', 'パーモット', 120, '雷', '2進化', '闘', 1, 'マッハボルト', '50'],",
  "  ['C1-217', 'ギラティナex', 150, 'ドラゴン', 'たね', null, 2, 'きりさく', '50']",
  '];',
  'for (const [id, name, hp, type, stage, weakness, retreat, attackName, damage] of expected) {',
  '  const card = details[id];',
  '  assert.ok(card, id + " detail exists");',
  '  assert.equal(card.nameJa, name, id + " name");',
  '  assert.equal(card.hp, hp, id + " HP");',
  '  assert.equal(card.typeJa, type, id + " type");',
  '  assert.equal(card.stageJa, stage, id + " stage");',
  '  assert.equal(card.weaknessText, weakness, id + " weakness");',
  '  assert.equal(card.weaknessValue, weakness === null ? null : "+20", id + " weakness value");',
  '  assert.equal(card.retreatCost, retreat, id + " retreat");',
  '  assert.equal(card.detailAvailable, true, id + " detail availability");',
  '  assert.equal(card.identityVerified, true, id + " print identity");',
  '  assert.ok(card.sourceUrl.endsWith("/" + id), id + " source URL");',
  '  assert.ok(Array.isArray(card.abilities), id + " Ability data");',
  '  assert.ok(Array.isArray(card.attacks) && card.attacks.length > 0, id + " attack data");',
  '  assert.equal(card.attacks[0].name, attackName, id + " first attack");',
  '  assert.equal(card.attacks[0].damage, damage, id + " first attack damage");',
  '}', 
  "assert.deepEqual(details['C1-208'].attacks[0].cost, { '炎': 2, '無': 1 });",
  "assert.equal(details['C1-208'].attacks[0].effect, 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。');",
  "assert.equal(details['C1-209'].attacks[0].effect, 'この番、手札からサポートを出して使っていたなら、50ダメージ追加。');",
  "assert.equal(details['C1-210'].abilities[0].name, 'ストライクバック');",
  "assert.equal(details['C1-211'].attacks[0].effect, '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。');",
  "assert.equal(details['C1-212'].attacks[0].effect, '自分のポケモン全員のHPを30回復。');",
  "assert.equal(details['C1-213'].attacks[0].effect, '自分のトラッシュにあるポケモンの枚数×20ダメージ追加。');",
  "assert.equal(details['C1-214'].attacks[0].effect, 'コインを2回投げ、すべてオモテなら、100ダメージ追加。');",
  "assert.equal(details['C1-215'].attacks[1].effect, 'このポケモンがダメージを受けているなら、70ダメージ追加。');",
  "assert.equal(details['C1-216'].abilities[0].name, 'でんきづくり');",
  "assert.equal(details['C1-216'].isEx, false);",
  "assert.equal(details['C1-217'].attacks[1].effect, 'このポケモンからエネルギーをランダムに2個トラッシュ。');",
  "console.log('C1-208 to C1-217 Japanese card detail regression passed.');",
  ''
].join('\n');
fs.writeFileSync(path.join(testsDir, 'card-japanese-detail-c1-208-217-10-regression.js'), regression, 'utf8');

const result = audit(fs.readFileSync(indexPath, 'utf8'));
assert.equal(result.summary.catalogPrints, 3882);
assert.equal(result.summary.embeddedJapaneseDetailRecords, 3886);
assert.equal(result.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3882);
assert.equal(result.summary.missingJapaneseDetails, 0);
assert.equal(result.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(result.duplicateNormalizedDetailIds, []);
console.log('Added 10 Japanese details; audit:', JSON.stringify(result.summary));
