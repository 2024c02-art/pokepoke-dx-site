'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a072-074-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch-6.yml');

const html = fs.readFileSync(htmlPath, 'utf8');
const blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', blockStart);
assert.ok(blockStart >= 0 && objectStart > blockStart, 'Japanese detail map must exist');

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
assert.ok(objectEnd > objectStart, 'Japanese detail map closing brace must be found');

const originalJson = html.slice(objectStart, objectEnd + 1);
const details = JSON.parse(originalJson);
const before = audit(html).summary;
assert.equal(before.embeddedJapaneseDetailRecords, 3038, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3033, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 849, 'source snapshot changed; re-audit before applying');

const mappings = [
  { id: 'A1A-072', base: 'A1A-019', number: 72, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-072', secondary: 'https://game8.jp/pokemon-tcg-pocket/658697' },
  { id: 'A1A-073', base: 'A1A-030', number: 73, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-073', secondary: 'https://game8.jp/pokemon-tcg-pocket/658704' },
  { id: 'A1A-074', base: 'A1A-047', number: 74, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-074', secondary: 'https://game8.jp/pokemon-tcg-pocket/658716' }
];

const records = {};
for (const mapping of mappings) {
  assert.equal(details[mapping.id], undefined, mapping.id + ' must not already have a detail record');
  const base = details[mapping.base];
  assert.ok(base && base.detailAvailable === true && base.identityVerified === true, 'verified base record missing: ' + mapping.base);
  const record = JSON.parse(JSON.stringify(base));
  record.id = mapping.id;
  record.set = 'A1A';
  record.number = mapping.number;
  record.sourceUrl = mapping.url;
  record.source = 'pokemontcgpocket.app (community database; not official)';
  record.secondarySourceUrl = mapping.secondary;
  records[mapping.id] = record;
}

const prefix = originalJson.slice(0, -1).trimEnd();
const additions = Object.entries(records).map(([id, record]) => JSON.stringify(id) + ': ' + JSON.stringify(record)).join(',\n      ');
const updatedJson = prefix + ',\n      ' + additions + '\n    }';
const updated = JSON.parse(updatedJson);
assert.equal(updated['A1A-072'].nameJa, 'シャワーズ');
assert.equal(updated['A1A-073'].nameJa, 'デデンネ');
assert.equal(updated['A1A-074'].nameJa, 'マーシャドー');
fs.writeFileSync(htmlPath, html.slice(0, objectStart) + updatedJson + html.slice(objectEnd + 1));

function replaceOnce(text, from, to) {
  const i = text.indexOf(from);
  assert.ok(i >= 0, 'expected text not found: ' + from);
  assert.equal(text.indexOf(from, i + from.length), -1, 'expected text is not unique: ' + from);
  return text.slice(0, i) + to + text.slice(i + from.length);
}
let coverage = fs.readFileSync(coverageTestPath, 'utf8');
coverage = replaceOnce(coverage, 'assert.equal(summary.embeddedJapaneseDetailRecords, 3038);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3041);');
coverage = replaceOnce(coverage, 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3033);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3036);');
coverage = replaceOnce(coverage, 'assert.equal(summary.missingJapaneseDetails, 849);', 'assert.equal(summary.missingJapaneseDetails, 846);');
fs.writeFileSync(coverageTestPath, coverage);

const focused = [
"'use strict';",
"const fs = require('node:fs');",
"const assert = require('node:assert/strict');",
"const html = fs.readFileSync('index.html', 'utf8');",
"const blockStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');",
"const objectStart = html.indexOf('{', blockStart);",
"let depth = 0, quote = '', escaped = false, objectEnd = -1;",
"for (let i = objectStart; i < html.length; i++) {",
"  const ch = html[i];",
"  if (quote) { if (escaped) escaped = false; else if (ch === '\\\\\\\\') escaped = true; else if (ch === quote) quote = ''; continue; }",
"  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }",
"  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }",
"}",
"assert.ok(objectEnd > objectStart);",
"const details = JSON.parse(html.slice(objectStart, objectEnd + 1));",
"const pairs = [['A1A-072','A1A-019','シャワーズ'],['A1A-073','A1A-030','デデンネ'],['A1A-074','A1A-047','マーシャドー']];",
"for (const [id, baseId, name] of pairs) {",
"  const card = details[id], base = details[baseId];",
"  assert.ok(card, id + ' alternate-art print record exists');",
"  assert.equal(card.id, id); assert.equal(card.set, 'A1A');",
"  assert.equal(card.nameJa, name);",
"  assert.equal(card.hp, base.hp); assert.equal(card.typeJa, base.typeJa);",
"  assert.equal(card.stageJa, base.stageJa);",
"  assert.equal(card.weaknessText, base.weaknessText);",
"  assert.equal(card.retreatCost, base.retreatCost);",
"  assert.deepEqual(card.abilities, base.abilities);",
"  assert.deepEqual(card.attacks, base.attacks);",
"  assert.equal(card.identityVerified, true); assert.equal(card.detailAvailable, true);",
"  assert.ok(card.sourceUrl.endsWith(id.replace('A1A','A1a')));",
"  assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/'));",
"}",
"console.log('A1a-072 through A1a-074 alternate-art Japanese detail regressions passed.');"
].join('\n');
fs.writeFileSync(focusedTestPath, focused);

const batch = [
"",
"## Japanese detail batch completed — A1a cards 072–074 (2026-11-30)",
"",
"- Added verified print-level records for three alternate-art prints: A1A-072 (シャワーズ), A1A-073 (デデンネ), and A1A-074 (マーシャドー).",
"- Each record reuses the exact Japanese stats, Ability, attack names, costs, and effect text from its matching verified A1a base print: 072 → 019, 073 → 030, and 074 → 047. The new print IDs and individual source URLs are stored separately.",
"- Japanese print pages identify the corresponding same-name A1a base cards as the matching alternate illustrations; Game8 confirms the same stats and effects on the underlying A1a prints.",
"- Added regression checks comparing each alternate-art record with its verified base record, including HP, type, stage, weakness, retreat cost, Abilities, and attacks.",
"- Updated embedded Japanese details from 3,038 to 3,041 records; matched unique catalogue print IDs from 3,033 to 3,036; missing Japanese details from 849 to **846 prints** (**78.21%** print-level coverage).",
""
].join('\n');
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('## Japanese detail batch completed — A1a cards 072–074'), 'batch must not already be documented');
queue += batch.trimEnd() + '\n';
fs.writeFileSync(queuePath, queue);

for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.js')).sort()) {
  const file = path.join(root, 'tests', name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}
const after = audit(fs.readFileSync(htmlPath, 'utf8')).summary;
assert.equal(after.embeddedJapaneseDetailRecords, 3041);
assert.equal(after.catalogPrintsWithEmbeddedJapaneseDetails, 3036);
assert.equal(after.missingJapaneseDetails, 846);
console.log('Japanese detail audit:', JSON.stringify(after));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('One-time reprint batch helper and workflow cleaned up; ready to commit.');
