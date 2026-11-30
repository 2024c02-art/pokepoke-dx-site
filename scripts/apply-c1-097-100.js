'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs', 'card-data-gameplay-work-queue.md');
const testsDir = path.join(root, 'tests');
const testPath = path.join(testsDir, 'card-japanese-detail-c1-097-100-regression.js');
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
assert.equal(before.summary.catalogPrints, 3882);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3768);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3764);
assert.equal(before.summary.missingJapaneseDetails, 118);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.duplicateNormalizedDetailIds, []);

const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cards = [
  {
    id: 'C1-097', set: 'C1', number: 97, nameJa: 'メルメタル', hp: 120,
    typeJa: '鋼', stageJa: '1進化', nationalDexNumber: 809,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 3, retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [{
      name: 'メタルスクラム',
      effect: 'このポケモンがいるかぎり、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。この特性は重ならない。'
    }],
    attacks: [{ name: 'がちんこ', damage: '70', effect: '', cost: { '鋼': 2, '無': 1 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-097',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-098', set: 'C1', number: 98, nameJa: 'ミニリュウ', hp: 70,
    typeJa: 'ドラゴン', stageJa: 'たね', nationalDexNumber: 147,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ひっかける', damage: '30', effect: '', cost: { '無': 2 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-098',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-099', set: 'C1', number: 99, nameJa: 'ハクリュー', hp: 100,
    typeJa: 'ドラゴン', stageJa: '1進化', nationalDexNumber: 148,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ビーム', damage: '60', effect: '', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-099',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-100', set: 'C1', number: 100, nameJa: 'メガカイリューex', hp: 240,
    typeJa: 'ドラゴン', stageJa: '2進化', nationalDexNumber: 149,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '',
    retreatCost: 4, retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true,
    abilities: [],
    attacks: [{
      name: 'ドラゴニックメテオ', damage: null,
      effect: '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。',
      cost: { '水': 1, '雷': 1, '無': 3 }
    }],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-100',
    source: sourceLabel, secondarySourceUrl
  }
];

const missingById = new Map(before.missingJapaneseDetails.map(item => [item.id, item]));
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id),
    card.id + ' already exists; refusing to overwrite an existing ID');
  const missing = missingById.get(card.id);
  assert.ok(missing, card.id + ' must appear in the latest missing-ID audit');
  assert.equal(missing.catalogNames[0], card.nameJa, card.id + ' catalog name');
}
assert.deepEqual(cards.map(card => card.id),
  ['C1-097', 'C1-098', 'C1-099', 'C1-100'],
  'only the next four audited IDs may be changed');

const entries = cards.map(card => {
  const json = JSON.stringify(card, null, 4).replace(/\n/g, '\n    ');
  return '    "' + card.id + '": ' + json;
}).join(',\n');
const updatedHtml = html.slice(0, objectEnd) + ',\n' + entries + '\n' + html.slice(objectEnd);
const after = audit(updatedHtml);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3772);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);
assert.equal(after.summary.missingJapaneseDetails, 114);
assert.equal(after.summary.embeddedDetailCoveragePercent, 97.06);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
for (const card of cards) {
  assert.ok(!after.missingJapaneseDetails.some(item => item.id === card.id),
    card.id + ' must be removed from the missing list');
}

const regressionSource = [
  "'use strict';",
  "",
  "const fs = require('node:fs');",
  "const assert = require('node:assert/strict');",
  "const { audit } = require('../scripts/audit-japanese-card-detail-coverage');",
  "",
  "const html = fs.readFileSync('index.html', 'utf8');",
  "const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');",
  "const objectStart = html.indexOf('{', start);",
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
  "for (const item of expected) {",
  "  assert.deepEqual(details[item.id], item, item.id + ' full Japanese card detail');",
  "  assert.equal(details[item.id].detailAvailable, true);",
  "  assert.equal(details[item.id].identityVerified, true);",
  "  assert.equal(details[item.id].source, 'pokemontcgpocket.app (community database; not official)');",
  "  assert.equal(details[item.id].sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);",
  "  assert.equal(details[item.id].secondarySourceUrl, 'https://www.pokemontcgpocket.app/ja/set/dual-fusion');",
  "}",
  "const report = audit(html);",
  "assert.equal(report.summary.embeddedJapaneseDetailRecords, 3772);",
  "assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);",
  "assert.equal(report.summary.missingJapaneseDetails, 114);",
  "assert.equal(report.summary.embeddedDetailCoveragePercent, 97.06);",
  "assert.equal(report.summary.duplicateNormalizedDetailIds, 0);",
  "assert.deepEqual(report.duplicateNormalizedDetailIds, []);",
  "for (const item of expected) {",
  "  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' no longer missing');",
  "}",
  "console.log('C1-097 through C1-100 Japanese card-detail regressions passed.');",
  ""
].join('\n');

const auditExpected = {
  embeddedJapaneseDetailRecords: 3772,
  catalogPrintsWithEmbeddedJapaneseDetails: 3768,
  missingJapaneseDetails: 114,
  embeddedDetailCoveragePercent: 97.06
};
const auditPattern = /\b(embeddedJapaneseDetailRecords|catalogPrintsWithEmbeddedJapaneseDetails|missingJapaneseDetails|embeddedDetailCoveragePercent)(\s*,\s*)\d+(?:\.\d+)?/g;
let patchedTests = 0;
for (const filename of fs.readdirSync(testsDir).filter(name => name.endsWith('.js'))) {
  const filePath = path.join(testsDir, filename);
  const original = fs.readFileSync(filePath, 'utf8');
  const updated = original.replace(auditPattern, (match, field, separator) =>
    field + separator + auditExpected[field]);
  if (updated !== original) {
    fs.writeFileSync(filePath, updated);
    patchedTests++;
  }
}
assert.ok(!fs.existsSync(testPath), 'new focused regression test must not overwrite an existing file');
fs.writeFileSync(testPath, regressionSource);

let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(source, from, to) {
  const count = source.split(from).length - 1;
  assert.equal(count, 1, 'work queue occurrence must be unique: ' + from);
  return source.replace(from, to);
}
queue = replaceOnce(queue, '- Embedded Japanese details: **3,768 records**',
  '- Embedded Japanese details: **3,772 records**');
queue = replaceOnce(queue, '- Catalog prints matched to details: **3,764**',
  '- Catalog prints matched to details: **3,768**');
queue = replaceOnce(queue, '- Missing embedded Japanese detail: **118 prints** (**96.96%** coverage)',
  '- Missing embedded Japanese detail: **114 prints** (**97.06%** coverage)');
queue = replaceOnce(queue, 'The exact 118 missing print IDs', 'The exact 114 missing print IDs');

const batchRecord = [
  '',
  '',
  '## Japanese detail batch completed — C1 cards 097–100 (2026-11-30)',
  '',
  '- Added four individually verified print-level Japanese records from Dual Fusion: C1-097 メルメタル, C1-098 ミニリュウ, C1-099 ハクリュー, and C1-100 メガカイリューex.',
  '- Checked each individual Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage/effect, and Energy icons/cost. Confirmed National Pokédex numbers 0809, 0147, 0148, and 0149 from the card images.',
  '- Recorded C1-097 メルメタル’s メタルスクラム Ability: all of your Steel Pokémon take 20 less damage from attacks, and the Ability does not stack. Its attack がちんこ does 70 damage for Steel ×2 + Colorless ×1.',
  '- Recorded ミニリュウ’s ひっかける (30 damage; Colorless ×2) and ハクリュー’s ビーム (60 damage; Colorless ×3). Both Dragon-type cards have no printed Weakness and retreat for one Colorless Energy.',
  '- Preserved メガカイリューex’s Dragon type, 240 HP, Mega Evolution ex status, no printed Weakness, four-Colorless Retreat Cost, and ドラゴニックメテオ (Water ×1 + Lightning ×1 + Colorless ×3; one opposing Pokémon is randomly selected and takes 250 damage).',
  '- Added full-field individual regression coverage for all four records, updated prior Japanese-detail batch audit assertions and the global coverage regression, and ran focused tests, all tests/*.js, the coverage audit, duplicate normalized ID checks, Node syntax checks, and git diff --check.',
  '- Updated audit: 3,768 → 3,772 embedded records; 3,764 → 3,768 catalogue prints matched; 118 → 114 missing; coverage 96.96% → 97.06%.',
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-097 through /C1-100; card images linked from each page; Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; PokemonLore C1-100 https://pokemonlore.com/ja/tcg-pocket/c1-100; PokéWaypoint Dual Fusion list https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/. These are community-maintained reference pages, not official Pokémon publications.',
  ''
].join('\n');
queue += batchRecord;

fs.writeFileSync(indexPath, updatedHtml);
fs.writeFileSync(queuePath, queue);

console.log(JSON.stringify({
  addedCards: cards.map(card => ({ id: card.id, nameJa: card.nameJa })),
  before: before.summary,
  after: after.summary,
  patchedExistingRegressionFiles: patchedTests,
  newRegressionTest: 'tests/card-japanese-detail-c1-097-100-regression.js'
}, null, 2));
