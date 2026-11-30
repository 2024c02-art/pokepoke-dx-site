'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
let html = fs.readFileSync(htmlPath, 'utf8');

const blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
assert.ok(blockStart >= 0, 'embedded Japanese detail object must exist');
const objectStart = html.indexOf('{', blockStart);
assert.ok(objectStart > blockStart, 'embedded detail JSON object must start');

let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) {
    if (escaped) escaped = false;
    else if (ch === '\\') escaped = true;
    else if (ch === quote) quote = '';
    continue;
  }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++;
  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart, 'embedded Japanese detail JSON object must close');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));

const pairs = [
  ['A1A-075', 'A1A-003', 'セレビィex'],
  ['A1A-076', 'A1A-018', 'ギャラドスex'],
  ['A1A-077', 'A1A-032', 'ミュウex'],
  ['A1A-078', 'A1A-046', 'プテラex'],
  ['A1A-079', 'A1A-059', 'ピジョットex'],
  ['A1A-080', 'A1A-066', 'かけだし調査員'],
  ['A1A-081', 'A1A-067', 'グリーン'],
  ['A1A-082', 'A1A-068', 'リーフ'],
  ['A1A-083', 'A1A-032', 'ミュウex'],
  ['A1A-084', 'A1A-046', 'プテラex'],
  ['A1A-085', 'A1A-003', 'セレビィex'],
  ['A1A-086', 'A1A-032', 'ミュウex']
];
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E5%B9%BB%E3%81%AE%E3%81%84%E3%82%8B%E5%B3%B6';

for (const [id, baseId, name] of pairs) {
  assert.equal(details[id], undefined, id + ' must be missing before this verified batch');
  const base = details[baseId];
  assert.ok(base, 'verified base print ' + baseId + ' must exist');
  assert.equal(base.nameJa, name, baseId + ' Japanese card name');
  assert.equal(base.detailAvailable, true, baseId + ' full detail status');
  assert.equal(base.identityVerified, true, baseId + ' print identity status');

  const card = JSON.parse(JSON.stringify(base));
  card.id = id;
  card.set = 'A1A';
  card.nameJa = name;
  card.sourceUrl = 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A1A-', 'A1a-');
  card.secondarySourceUrl = wikiUrl;
  card.detailAvailable = true;
  card.identityVerified = true;
  details[id] = card;
}

html = html.slice(0, objectStart) + JSON.stringify(details, null, 4) + html.slice(objectEnd + 1);
fs.writeFileSync(htmlPath, html);

let coverageTest = fs.readFileSync(coverageTestPath, 'utf8');
const expectedCounts = [
  ['summary.embeddedJapaneseDetailRecords', '3041', '3053'],
  ['summary.catalogPrintsWithEmbeddedJapaneseDetails', '3036', '3048'],
  ['summary.missingJapaneseDetails', '846', '834']
];
for (const [label, before, after] of expectedCounts) {
  assert.ok(coverageTest.includes('assert.equal(' + label + ', ' + before + ')'),
    'expected baseline assertion not found for ' + label);
  coverageTest = coverageTest.replace(
    'assert.equal(' + label + ', ' + before + ')',
    'assert.equal(' + label + ', ' + after + ')'
  );
}
fs.writeFileSync(coverageTestPath, coverageTest);

fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a1a075-086-regression.js'), "'use strict';\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst html = fs.readFileSync('index.html', 'utf8');\nconst blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', blockStart);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) { if (escaped) escaped = false; else if (ch === '\\\\') escaped = true; else if (ch === quote) quote = ''; continue; }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart);\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\nconst pairs = [\n  ['A1A-075','A1A-003','セレビィex'],\n  ['A1A-076','A1A-018','ギャラドスex'],\n  ['A1A-077','A1A-032','ミュウex'],\n  ['A1A-078','A1A-046','プテラex'],\n  ['A1A-079','A1A-059','ピジョットex'],\n  ['A1A-080','A1A-066','かけだし調査員'],\n  ['A1A-081','A1A-067','グリーン'],\n  ['A1A-082','A1A-068','リーフ'],\n  ['A1A-083','A1A-032','ミュウex'],\n  ['A1A-084','A1A-046','プテラex'],\n  ['A1A-085','A1A-003','セレビィex'],\n  ['A1A-086','A1A-032','ミュウex']\n];\nfor (const [id, baseId, name] of pairs) {\n  const card = details[id], base = details[baseId];\n  assert.ok(card, id + ' alternate-art print record exists');\n  assert.ok(base, baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A1A');\n  assert.equal(card.nameJa, name);\n  assert.equal(card.hp, base.hp, id + ' HP must match the verified base print');\n  assert.equal(card.typeJa, base.typeJa, id + ' type');\n  assert.equal(card.stageJa, base.stageJa, id + ' stage');\n  assert.equal(card.weaknessText, base.weaknessText, id + ' weakness');\n  assert.equal(card.retreatCost, base.retreatCost, id + ' retreat cost');\n  assert.deepEqual(card.abilities, base.abilities, id + ' abilities');\n  assert.deepEqual(card.attacks, base.attacks, id + ' attacks');\n  assert.equal(card.trainerTypeJa, base.trainerTypeJa, id + ' Trainer type');\n  assert.equal(card.cardEffectAvailable, base.cardEffectAvailable, id + ' Trainer effect availability');\n  assert.equal(card.cardEffectText, base.cardEffectText, id + ' Trainer effect text');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.ok(card.sourceUrl.endsWith(id.replace('A1A-', 'A1a-')));\n  assert.ok(card.secondarySourceUrl.startsWith('https://wikiwiki.jp/poke-poke/'));\n}\nconsole.log('A1a-075 through A1a-086 verified Japanese alternate-art detail regressions passed.');\n");

const { audit } = require(path.join(root, 'scripts/audit-japanese-card-detail-coverage.js'));
const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3053);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3048);
assert.equal(report.summary.missingJapaneseDetails, 834);
for (const [id] of pairs) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' should be covered');
}
console.log('Applied 12 verified A1a alternate-art records; audit: ' + JSON.stringify(report.summary));
