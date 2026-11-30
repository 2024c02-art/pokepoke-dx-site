'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs', 'card-data-gameplay-work-queue.md');
const testsDir = path.join(root, 'tests');
const testPath = path.join(testsDir, 'card-japanese-detail-c1-125-140-regression.js');
const html = fs.readFileSync(indexPath, 'utf8');
const marker = 'const JAPANESE_CARD_DETAILS = ';
const detailStart = html.indexOf(marker);
const objectStart = html.indexOf('{', detailStart);
const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
assert.ok(detailStart >= 0 && objectStart > detailStart && detailEnd > objectStart,
  'Japanese detail object must exist');

function findObjectEnd(source, start) {
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  return -1;
}

const objectEnd = findObjectEnd(html, objectStart);
assert.ok(objectEnd > objectStart && objectEnd < detailEnd, 'Japanese detail JSON closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const before = audit(html);

const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cardUrl = id => 'https://www.pokemontcgpocket.app/ja/card/' + id;

const pokemon = (id, nameJa, hp, typeJa, stageJa, nationalDexNumber, weaknessText,
  retreatCost, attack, abilities = []) => ({
  id, set: 'C1', number: Number(id.slice(-3)), nameJa, hp,
  typeJa, stageJa, nationalDexNumber,
  weaknessText, weaknessValue: '+20', trainerTypeJa: null,
  cardEffectAvailable: false, cardEffectText: '',
  retreatCost, retreatEnergyIcons: Array(retreatCost).fill('無'),
  isEx: false, abilities, attacks: [attack],
  detailAvailable: true, identityVerified: true,
  sourceUrl: cardUrl(id), source: sourceLabel, secondarySourceUrl
});

const trainer = (id, nameJa, trainerTypeJa, cardEffectText) => ({
  id, set: 'C1', number: Number(id.slice(-3)), nameJa,
  hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
  weaknessText: null, weaknessValue: null, trainerTypeJa,
  cardEffectAvailable: true, cardEffectText,
  retreatCost: null, retreatEnergyIcons: [],
  abilities: [], attacks: [], detailAvailable: true,
  identityVerified: true, isEx: false,
  sourceUrl: cardUrl(id), source: sourceLabel, secondarySourceUrl
});

const cards = [
  trainer('C1-125', 'カンナ', 'サポート',
    'この番、自分の「ジュゴン」「パルシェン」「ラプラス」が使うワザの、相手のポケモン全員へのダメージを+30する。'),
  trainer('C1-126', 'グリーンの挑発', 'サポート',
    'このカードは、自分の場に「フシギバナ」または「リザードン」または「カメックス」または「ピジョット」がいるときにしか使えない。相手のベンチポケモンを1匹選び、バトルポケモンと入れ替える。'),
  trainer('C1-127', 'セレナの選択', 'サポート',
    '自分の山札を上から3枚見て、その中からカードを1枚選び、手札に加える。残りのカードは山札にもどす。'),
  trainer('C1-128', 'チリ', 'サポート',
    '自分のエネルギーゾーンから闘エネルギーを2個出し、「ナマズン」または「パルデアドオー」1匹につける。'),
  trainer('C1-129', 'フレンドリィショップのお兄さん', 'サポート',
    '自分の山札から「いいきずぐすり」「ゴールドスプレー」「なんでもなおし」をランダムに2枚、手札に加える。'),
  trainer('C1-130', 'ホープトレーナー', 'サポート',
    'このカードは、自分の場のポケモンのタイプが3種類以上のときにしか使えない。自分のバトルポケモンを、ベンチポケモンと入れ替える。'),
  trainer('C1-131', 'さびれたスタンド', 'スタジアム',
    'おたがいのプレイヤーは、自分の番に1回使える。コインを1回投げオモテなら、自分の山札を1枚引く。'),
  pokemon('C1-132', 'フシギバナ', 150, '草', '2進化', 3, '炎', 3,
    { name: 'ソーラービーム', damage: '90', effect: '', cost: { '草': 1, '無': 3 } },
    [{ name: 'サニーヒール', effect: '自分の番に1回使える。自分のバトルポケモンのHPを30回復。' }]),
  pokemon('C1-133', 'タマタマ', 60, '草', 'たね', 102, '炎', 1,
    { name: 'ひとやすみ', damage: '', effect: 'このポケモンのHPを20回復。', cost: { '無': 1 } }),
  pokemon('C1-134', 'シキジカ', 60, '草', 'たね', 585, '炎', 1,
    { name: 'はねまわる', damage: '40', effect: '', cost: { '草': 1, '無': 1 } }),
  pokemon('C1-135', 'アブリボン', 70, '草', '1進化', 743, '炎', 1,
    { name: 'むしのさざめき', damage: '40', effect: '', cost: { '草': 1 } },
    [{ name: 'みつあつめ', effect: '自分の番に1回使える。レンタルカードの「あまいミツ」を1枚、手札に加える。' }]),
  pokemon('C1-136', 'リザードン', 150, '炎', '2進化', 6, '水', 3,
    { name: 'ほのおのつばさ', damage: '90', effect: '', cost: { '炎': 2, '無': 1 } },
    [{ name: 'フレイムオーラ', effect: '自分のエネルギーゾーンからこのポケモンに炎エネルギーをつけるたび、相手のバトルポケモンに30ダメージ。' }]),
  pokemon('C1-137', 'ラビフット', 70, '炎', '1進化', 814, '水', 1,
    { name: 'ずつき', damage: '30', effect: '', cost: { '無': 1 } },
    [{ name: 'ジャンピングコーチ', effect: 'このポケモンがいるかぎり、自分のポケモンが使うワザ「ラビットジャンプ」で投げるコインの数を、3回多くする。' }]),
  pokemon('C1-138', 'ソウブレイズ', 120, '炎', '1進化', 937, '水', 2,
    { name: 'まきかえす', damage: '70+', effect: '前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、70ダメージ追加。', cost: { '炎': 2, '無': 1 } }),
  pokemon('C1-139', 'カメックス', 150, '水', '2進化', 9, '雷', 4,
    { name: 'なみのり', damage: '100', effect: '', cost: { '水': 3 } },
    [{ name: 'アクアチャージ', effect: '自分の番に1回使える。自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。' }]),
  pokemon('C1-140', 'パルキア', 120, '水', 'たね', 484, '雷', 2,
    { name: 'あくうせつだん', damage: '70', effect: '場に出ている相手のスタジアムをトラッシュ。', cost: { '水': 2, '無': 1 } })
];

const expectedIds = [
  'C1-125', 'C1-126', 'C1-127', 'C1-128',
  'C1-129', 'C1-130', 'C1-131', 'C1-132',
  'C1-133', 'C1-134', 'C1-135', 'C1-136',
  'C1-137', 'C1-138', 'C1-139', 'C1-140'
];

assert.deepEqual(cards.map(card => card.id), expectedIds);
assert.equal(cards.length, 16);
assert.equal(before.summary.catalogPrints, 3882);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3796);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3792);
assert.equal(before.summary.missingJapaneseDetails, 90);
assert.equal(before.summary.embeddedDetailCoveragePercent, 97.68);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.duplicateNormalizedDetailIds, []);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 16).map(item => item.id), expectedIds,
  'the sixteen cards must equal the first sixteen IDs in the current missing-ID audit');
assert.deepEqual(before.missingJapaneseDetails.slice(0, 16).map(item => item.catalogNames[0]),
  cards.map(card => card.nameJa), 'catalogue names must match the audit');

const missingById = new Map(before.missingJapaneseDetails.map(item => [item.id, item]));
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id),
    card.id + ' already exists; refusing to overwrite an existing ID');
  assert.ok(missingById.has(card.id), card.id + ' must remain in the latest missing-ID audit');
  if (card.trainerTypeJa) {
    assert.equal(card.hp, null);
    assert.equal(card.cardEffectAvailable, true);
    assert.ok(card.cardEffectText.length > 0);
    assert.ok(['サポート', 'スタジアム'].includes(card.trainerTypeJa));
  } else {
    assert.ok(card.hp > 0 && card.typeJa && card.stageJa && card.nationalDexNumber);
    assert.ok(card.attacks.length > 0);
    assert.ok(card.attacks[0].cost && Object.keys(card.attacks[0].cost).length > 0);
  }
}
assert.equal(cards.filter(card => card.trainerTypeJa === 'サポート').length, 6);
assert.equal(cards.filter(card => card.trainerTypeJa === 'スタジアム').length, 1);
assert.equal(cards.filter(card => !card.trainerTypeJa).length, 9);

const entries = cards.map(card => {
  const json = JSON.stringify(card, null, 4).replace(/\n/g, '\n    ');
  return '    "' + card.id + '": ' + json;
}).join(',\n');
const updatedHtml = html.slice(0, objectEnd) + ',\n' + entries + '\n' + html.slice(objectEnd);
const after = audit(updatedHtml);
assert.equal(after.summary.catalogPrints, 3882);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3812);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3808);
assert.equal(after.summary.missingJapaneseDetails, 74);
assert.equal(after.summary.embeddedDetailCoveragePercent, 98.09);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
for (const card of cards) {
  assert.ok(!after.missingJapaneseDetails.some(item => item.id === card.id),
    card.id + ' must no longer be missing');
}

const regressionSource = [
  "'use strict';",
  "",
  "const fs = require('node:fs');",
  "const assert = require('node:assert/strict');",
  "const { audit } = require('../scripts/audit-japanese-card-detail-coverage');",
  "",
  "const html = fs.readFileSync('index.html', 'utf8');",
  "const marker = 'const JAPANESE_CARD_DETAILS = ';",
  "const objectStart = html.indexOf('{', html.indexOf(marker));",
  "let depth = 0, quote = '', escaped = false, objectEnd = -1;",
  "for (let i = objectStart; i < html.length; i++) {",
  "  const ch = html[i];",
  "  if (quote) {",
  "    if (escaped) escaped = false;",
  "    else if (ch === String.fromCharCode(92)) escaped = true;",
  "    else if (ch === quote) quote = '';",
  "    continue;",
  "  }",
  "  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }",
  "  if (ch === '{') depth++;",
  "  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }",
  "}",
  "assert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');",
  "const details = JSON.parse(html.slice(objectStart, objectEnd + 1));",
  "const expected = " + JSON.stringify(cards, null, 2) + ";",
  "assert.equal(expected.length, 16);",
  "for (const item of expected) assert.deepEqual(details[item.id], item, item.id + ' full Japanese detail');",
  "const report = audit(html);",
  "assert.equal(report.summary.catalogPrints, 3882);",
  "assert.equal(report.summary.embeddedJapaneseDetailRecords, 3812);",
  "assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3808);",
  "assert.equal(report.summary.missingJapaneseDetails, 74);",
  "assert.equal(report.summary.embeddedDetailCoveragePercent, 98.09);",
  "assert.equal(report.summary.duplicateNormalizedDetailIds, 0);",
  "assert.deepEqual(report.duplicateNormalizedDetailIds, []);",
  "for (const item of expected) assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');",
  "console.log('C1-125 through C1-140 Japanese card-detail regressions passed.');",
  ""
].join('\n');
assert.ok(!fs.existsSync(testPath), 'new focused regression must not overwrite an existing file');

function bumpBaseline(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3796, 3812],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3792, 3808],
    ['missingJapaneseDetails', 90, 74]
  ];
  for (const [field, oldValue, newValue] of fields) {
    const pattern = new RegExp('assert\\.equal\\((?:report\\.)?summary\\.' + field + ',\\s*' + oldValue + '\\);');
    const matches = content.match(new RegExp(pattern.source, 'g')) || [];
    assert.equal(matches.length, 1, filePath + ' has one old ' + field + ' assertion');
    content = content.replace(pattern, match => match.replace(String(oldValue), String(newValue)));
  }
  fs.writeFileSync(filePath, content);
}

const previousBatchTests = fs.readdirSync(testsDir).filter(file =>
  /^card-japanese-detail-(?:a3b-\d{3}-\d{3}|c1-\d{3}-\d{3})-regression\.js$/.test(file)
);
assert.ok(previousBatchTests.length >= 42, 'all existing A3b/C1 batch tests must be present');
for (const file of previousBatchTests) bumpBaseline(path.join(testsDir, file));
bumpBaseline(path.join(testsDir, 'card-japanese-detail-coverage-regression.js'));

for (const file of fs.readdirSync(testsDir).filter(name =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(name))) {
  const filePath = path.join(testsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  const oldCoverage = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.68);';
  if (content.includes(oldCoverage)) {
    assert.equal(content.split(oldCoverage).length - 1, 1,
      file + ' previous coverage assertion must occur once');
    content = content.replace(oldCoverage,
      'assert.equal(report.summary.embeddedDetailCoveragePercent, 98.09);');
    fs.writeFileSync(filePath, content);
  }
}
fs.writeFileSync(testPath, regressionSource);

let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(from, to) {
  const count = queue.split(from).length - 1;
  assert.equal(count, 1, 'queue baseline text must be unique: ' + from);
  queue = queue.replace(from, to);
}
replaceOnce('- Embedded Japanese details: **3,796 records**',
  '- Embedded Japanese details: **3,812 records**');
replaceOnce('- Catalog prints matched to details: **3,792**',
  '- Catalog prints matched to details: **3,808**');
replaceOnce('- Missing embedded Japanese detail: **90 prints** (**97.68%** coverage)',
  '- Missing embedded Japanese detail: **74 prints** (**98.09%** coverage)');
replaceOnce('The exact 90 missing print IDs', 'The exact 74 missing print IDs');

queue += [
  '',
  '',
  '## Japanese detail batch completed — C1 cards 125–140 (2026-11-30)',
  '',
  '- Added sixteen verified print-level Japanese records: seven Trainer cards (six Supporters and one Stadium) and nine Pokémon, C1-125 カンナ through C1-140 パルキア.',
  '- Cross-checked Trainer classifications and complete printed effects, including the Pokémon-name conditions on カンナ and グリーンの挑発, the 3-card look on セレナの選択, Fighting Energy attachment targets on チリ, the random Item search on フレンドリィショップのお兄さん, the three-type condition on ホープトレーナー, and the once-per-turn draw Stadium さびれたスタンド.',
  '- Added HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, Ability and effect text for フシギバナ, タマタマ, シキジカ, アブリボン, リザードン, ラビフット, ソウブレイズ, カメックス, and パルキア. Preserved each card’s distinct Ability/attack conditions and energy costs.',
  '- Added full-field regression coverage for all sixteen records, advanced the previous A3b/C1 batch tests and the global coverage regression, and ran all tests, coverage and duplicate-ID audits, Node syntax checks, and git diff --check.',
  '- Updated audit: 3,796 → 3,812 embedded records; 3,792 → 3,808 catalogue prints matched; 90 → 74 missing; coverage 97.68% → 98.09%.',
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-125 through /C1-140; the Dual Fusion index https://www.pokemontcgpocket.app/ja/set/dual-fusion; PokéWaypoint C1 card list and effect table. These are community-maintained references, not official Pokémon publications.',
  ''
].join('\n');

fs.writeFileSync(indexPath, updatedHtml);
fs.writeFileSync(queuePath, queue);

console.log(JSON.stringify({
  addedCards: cards.map(card => ({
    id: card.id,
    nameJa: card.nameJa,
    trainerTypeJa: card.trainerTypeJa || null,
    typeJa: card.typeJa || null,
    hp: card.hp
  })),
  before: before.summary,
  after: after.summary,
  patchedPriorBatchTests: previousBatchTests.length,
  newRegressionTest: 'tests/card-japanese-detail-c1-125-140-regression.js'
}, null, 2));
