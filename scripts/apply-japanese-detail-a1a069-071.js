'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a069-071-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch-5.yml');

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
assert.equal(before.embeddedJapaneseDetailRecords, 3035, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3030, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 852, 'source snapshot changed; re-audit before applying');

const mappings = [
  { id: 'A1A-069', base: 'A1A-002', number: 69, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-069', secondary: 'https://game8.jp/pokemon-tcg-pocket/658686' },
  { id: 'A1A-070', base: 'A1A-006', number: 70, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-070', secondary: 'https://game8.jp/pokemon-tcg-pocket/658689' },
  { id: 'A1A-071', base: 'A1A-015', number: 71, url: 'https://www.pokemontcgpocket.app/ja/card/A1a-071', secondary: 'https://game8.jp/pokemon-tcg-pocket/658648' }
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
assert.equal(updated['A1A-069'].nameJa, 'ナッシー');
assert.equal(updated['A1A-070'].nameJa, 'ジャローダ');
assert.equal(updated['A1A-071'].nameJa, 'ヤトウモリ');
fs.writeFileSync(htmlPath, html.slice(0, objectStart) + updatedJson + html.slice(objectEnd + 1));

function replaceOnce(text, from, to) {
  const i = text.indexOf(from);
  assert.ok(i >= 0, 'expected text not found: ' + from);
  assert.equal(text.indexOf(from, i + from.length), -1, 'expected text is not unique: ' + from);
  return text.slice(0, i) + to + text.slice(i + from.length);
}
let coverage = fs.readFileSync(coverageTestPath, 'utf8');
coverage = replaceOnce(coverage, 'assert.equal(summary.embeddedJapaneseDetailRecords, 3035);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3038);');
coverage = replaceOnce(coverage, 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3030);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3033);');
coverage = replaceOnce(coverage, 'assert.equal(summary.missingJapaneseDetails, 852);', 'assert.equal(summary.missingJapaneseDetails, 849);');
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
"const pairs = [['A1A-069','A1A-002','ナッシー'],['A1A-070','A1A-006','ジャローダ'],['A1A-071','A1A-015','ヤトウモリ']];",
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
"  assert.ok(card.sourceUrl.endsWith(id.replace('-', '-').replace('A1A','A1a')));",
"  assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/'));",
"}",
"console.log('A1a-069 through A1a-071 alternate-art Japanese detail regressions passed.');"
].join('\n');
fs.writeFileSync(focusedTestPath, focused);

const batch = [
"",
"## Japanese detail batch completed — A1a cards 069–071 (2026-11-30)",
"",
"- Added verified print-level records for three alternate-art prints: A1A-069 (ナッシー), A1A-070 (ジャローダ), and A1A-071 (ヤトウモリ).",
"- Each record reuses the exact Japanese stats, Ability, attack names, costs, and effect text from its matching verified A1a base print: 069 → 002, 070 → 006, and 071 → 015. The new print IDs and source URLs are stored separately.",
"- The Japanese card pages list the corresponding same-name A1a prints as alternate illustrations; Game8 independently confirms the matching card effects and the corresponding card variants.",
"- Added focused regression checks that compare each alternate-art record field-for-field with its verified base print, including HP, type, stage, weakness, retreat cost, Abilities, and attacks.",
"- Updated embedded Japanese details from 3,035 to 3,038 records; matched unique catalogue print IDs from 3,030 to 3,033; missing Japanese details from 852 to **849 prints** (**78.13%** print-level coverage).",
""
].join('\n');
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('## Japanese detail batch completed — A1a cards 069–071'), 'batch must not already be documented');
queue += batch.trimEnd() + '\n';
fs.writeFileSync(queuePath, queue);

for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.js')).sort()) {
  const file = path.join(root, 'tests', name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}
const after = audit(fs.readFileSync(htmlPath, 'utf8')).summary;
assert.equal(after.embeddedJapaneseDetailRecords, 3038);
assert.equal(after.catalogPrintsWithEmbeddedJapaneseDetails, 3033);
assert.equal(after.missingJapaneseDetails, 849);
console.log('Japanese detail audit:', JSON.stringify(after));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('One-time reprint batch helper and workflow cleaned up; ready to commit.');
