'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a032-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch.yml');
const html = fs.readFileSync(htmlPath, 'utf8');

const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
assert.ok(detailStart >= 0 && detailEnd > detailStart, 'Japanese detail block must exist');
const jsonStart = html.indexOf('{', detailStart);
const originalJson = html.slice(jsonStart, detailEnd);
const existingDetails = JSON.parse(originalJson);
assert.equal(existingDetails['A1A-032'], undefined, 'A1A-032 must not already exist');

const before = audit(html).summary;
assert.equal(before.embeddedJapaneseDetailRecords, 3026, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3021, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 861, 'source snapshot changed; re-audit before applying');

const record = {
  nameJa: 'ミュウex',
  hp: 130,
  typeJa: '超',
  stageJa: 'たね',
  weaknessJa: '悪',
  retreatCost: 1,
  cardEffectAvailable: true,
  detailAvailable: true,
  identityVerified: true,
  abilities: [],
  attacks: [
    { name: 'サイコショット', damage: '20', cost: { '超': 1 }, effect: '' },
    { name: 'ゲノムハック', damage: '', cost: { '無色': 3 }, effect: '相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。' }
  ],
  sourceUrl: 'https://gamevika.com/ja/ptcgp/card/a1a-032-mew-ex'
};

const closeAt = originalJson.lastIndexOf('}');
assert.ok(closeAt > 0, 'Japanese detail object must have a closing brace');
const prefix = originalJson.slice(0, closeAt).trimEnd();
const entry = JSON.stringify('A1A-032') + ': ' + JSON.stringify(record);
const updatedJson = prefix + ',\n      ' + entry + '\n    }';
const parsedUpdatedDetails = JSON.parse(updatedJson);
assert.equal(parsedUpdatedDetails['A1A-032'].attacks.length, 2);
const updatedHtml = html.slice(0, jsonStart) + updatedJson + html.slice(detailEnd);
fs.writeFileSync(htmlPath, updatedHtml);

function replaceOnce(source, from, to) {
  const first = source.indexOf(from);
  assert.ok(first >= 0, 'expected text not found: ' + from);
  assert.equal(source.indexOf(from, first + from.length), -1, 'expected text is not unique: ' + from);
  return source.slice(0, first) + to + source.slice(first + from.length);
}

let coverageTest = fs.readFileSync(coverageTestPath, 'utf8');
coverageTest = replaceOnce(coverageTest, 'assert.equal(summary.embeddedJapaneseDetailRecords, 3026);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3027);');
coverageTest = replaceOnce(coverageTest, 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3022);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3022);');
coverageTest = replaceOnce(coverageTest, 'assert.equal(summary.missingJapaneseDetails, 860);', 'assert.equal(summary.missingJapaneseDetails, 860);');
fs.writeFileSync(coverageTestPath, coverageTest);

const focusedTest = `'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'Japanese detail block must exist');
const details = JSON.parse(html.slice(html.indexOf('{', start), end));
const card = details['A1A-032'];

assert.ok(card, 'A1A-032 ミュウex must have a print-level Japanese detail record');
assert.equal(card.nameJa, 'ミュウex');
assert.equal(card.hp, 130);
assert.equal(card.typeJa, '超');
assert.equal(card.stageJa, 'たね');
assert.equal(card.weaknessJa, '悪');
assert.equal(card.retreatCost, 1);
assert.equal(card.detailAvailable, true);
assert.equal(card.identityVerified, true);
assert.equal(card.abilities.length, 0);
assert.equal(card.attacks.length, 2);
assert.deepEqual(card.attacks.map(attack => attack.name), ['サイコショット', 'ゲノムハック']);
assert.equal(card.attacks[0].damage, '20');
assert.deepEqual(card.attacks[0].cost, { '超': 1 });
assert.equal(card.attacks[0].effect, '');
assert.equal(card.attacks[1].damage, '');
assert.deepEqual(card.attacks[1].cost, { '無色': 3 });
assert.equal(card.attacks[1].effect, '相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。');
assert.equal(card.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-032-mew-ex');

console.log('A1A-032 Japanese card detail regression passed.');
`;
fs.writeFileSync(focusedTestPath, focusedTest);

const updatedSummary = audit(updatedHtml).summary;
assert.equal(updatedSummary.embeddedJapaneseDetailRecords, 3027);
assert.equal(updatedSummary.catalogPrintsWithEmbeddedJapaneseDetails, 3022);
assert.equal(updatedSummary.missingJapaneseDetails, 860);
assert.ok(updatedSummary.embeddedDetailCoveragePercent > before.embeddedDetailCoveragePercent);

let queue = fs.readFileSync(queuePath, 'utf8');
const section = `

## Japanese detail batch completed — A1a-032 (2026-11-30)

- Added one print-level Japanese record: A1A-032 (ミュウex).
- Verified HP 130, Psychic type, Basic stage, Darkness weakness, one- Energy retreat cost, and both printed attacks: 「サイコショット」 (20) and 「ゲノムハック」.
- Recorded the exact Genome Hacking text: 「相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。」
- Cross-checked the Japanese card fields and attack costs against GameVika and Game8 card references. Both are unofficial reference sites, not official Pokémon publications.
- Added focused regression assertions for the print identity, stats, both attack names, costs, and effect text.
- Updated embedded detail coverage from 3,026 to 3,027 records; matched unique catalogue print IDs from 3,021 to 3,022; missing Japanese detail count from 861 to **860 prints** (**77.85%** print-level coverage). The audit now counts unique matched print IDs so alternate key casing cannot inflate coverage.

`;
assert.ok(!queue.includes('## Japanese detail batch completed — A1a-032'), 'batch must not already be documented');
queue += section.trimEnd() + '\n';
fs.writeFileSync(queuePath, queue);

const testDirectory = path.join(root, 'tests');
const testFiles = fs.readdirSync(testDirectory).filter(name => name.endsWith('.js')).sort();
for (const name of testFiles) {
  const file = path.join(testDirectory, name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}
const afterHtml = fs.readFileSync(htmlPath, 'utf8');
const finalSummary = audit(afterHtml).summary;
assert.equal(finalSummary.missingJapaneseDetails, 860);
console.log('Japanese detail audit:', JSON.stringify(finalSummary));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('One-time batch helper cleaned up; ready to commit verified data and tests.');
