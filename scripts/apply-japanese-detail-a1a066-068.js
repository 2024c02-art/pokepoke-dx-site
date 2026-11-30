'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a066-068-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch-4.yml');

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
const existing = JSON.parse(originalJson);
for (const id of ['A1A-066', 'A1A-067', 'A1A-068']) {
  assert.equal(existing[id], undefined, id + ' must not already have a detail record');
}

const before = audit(html).summary;
assert.equal(before.embeddedJapaneseDetailRecords, 3032, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3027, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 855, 'source snapshot changed; re-audit before applying');

const source = 'pokemontcgpocket.app (community database; not official)';
const records = {
  'A1A-066': {
    id: 'A1A-066', set: 'A1A', number: 66, nameJa: 'かけだし調査員',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'サポート', cardEffectAvailable: true,
    cardEffectText: '自分のバトル場の「ミュウex」を手札にもどす。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-066',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/658729'
  },
  'A1A-067': {
    id: 'A1A-067', set: 'A1A', number: 67, nameJa: 'グリーン',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'サポート', cardEffectAvailable: true,
    cardEffectText: '次の相手の番、自分のポケモン全員が、相手のポケモンから受けるワザのダメージを-10する。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-067',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/658730'
  },
  'A1A-068': {
    id: 'A1A-068', set: 'A1A', number: 68, nameJa: 'リーフ',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'サポート', cardEffectAvailable: true,
    cardEffectText: 'この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-068',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/658731'
  }
};

const prefix = originalJson.slice(0, -1).trimEnd();
const additions = Object.entries(records).map(([id, record]) => JSON.stringify(id) + ': ' + JSON.stringify(record)).join(',\n      ');
const updatedJson = prefix + ',\n      ' + additions + '\n    }';
const validated = JSON.parse(updatedJson);
assert.equal(Object.keys(validated).filter(id => /^A1A-06[678]$/.test(id)).length, 3);
fs.writeFileSync(htmlPath, html.slice(0, objectStart) + updatedJson + html.slice(objectEnd + 1));

function replaceOnce(text, from, to) {
  const i = text.indexOf(from);
  assert.ok(i >= 0, 'expected text not found: ' + from);
  assert.equal(text.indexOf(from, i + from.length), -1, 'expected text is not unique: ' + from);
  return text.slice(0, i) + to + text.slice(i + from.length);
}
let coverage = fs.readFileSync(coverageTestPath, 'utf8');
coverage = replaceOnce(coverage, 'assert.equal(summary.embeddedJapaneseDetailRecords, 3032);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3035);');
coverage = replaceOnce(coverage, 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3027);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3030);');
coverage = replaceOnce(coverage, 'assert.equal(summary.missingJapaneseDetails, 855);', 'assert.equal(summary.missingJapaneseDetails, 852);');
fs.writeFileSync(coverageTestPath, coverage);

const focusedTest = [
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
"assert.ok(objectEnd > objectStart, 'Japanese detail map must close');",
"const details = JSON.parse(html.slice(objectStart, objectEnd + 1));",
"const rookie = details['A1A-066'];",
"assert.ok(rookie, 'A1A-066 かけだし調査員 exists');",
"assert.equal(rookie.nameJa, 'かけだし調査員');",
"assert.equal(rookie.trainerTypeJa, 'サポート');",
"assert.equal(rookie.cardEffectAvailable, true);",
"assert.equal(rookie.cardEffectText, '自分のバトル場の「ミュウex」を手札にもどす。');",
"assert.deepEqual(rookie.attacks, []);",
"assert.equal(rookie.detailAvailable, true);",
"assert.equal(rookie.identityVerified, true);",
"const green = details['A1A-067'];",
"assert.ok(green, 'A1A-067 グリーン exists');",
"assert.equal(green.nameJa, 'グリーン');",
"assert.equal(green.trainerTypeJa, 'サポート');",
"assert.equal(green.cardEffectAvailable, true);",
"assert.equal(green.cardEffectText, '次の相手の番、自分のポケモン全員が、相手のポケモンから受けるワザのダメージを-10する。');",
"assert.deepEqual(green.attacks, []);",
"assert.equal(green.detailAvailable, true);",
"assert.equal(green.identityVerified, true);",
"const leaf = details['A1A-068'];",
"assert.ok(leaf, 'A1A-068 リーフ exists');",
"assert.equal(leaf.nameJa, 'リーフ');",
"assert.equal(leaf.trainerTypeJa, 'サポート');",
"assert.equal(leaf.cardEffectAvailable, true);",
"assert.equal(leaf.cardEffectText, 'この番、自分のバトルポケモンのにげるためのエネルギーを、2個少なくする。');",
"assert.deepEqual(leaf.attacks, []);",
"assert.equal(leaf.detailAvailable, true);",
"assert.equal(leaf.identityVerified, true);",
"for (const card of [rookie, green, leaf]) { assert.equal(card.set, 'A1A'); assert.ok(card.sourceUrl.includes('/ja/card/A1a-')); assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/')); }",
"console.log('A1a-066 through A1a-068 Japanese Supporter detail regressions passed.');"
].join('\n');
fs.writeFileSync(focusedTestPath, focusedTest);

const batch = [
"",
"## Japanese detail batch completed — A1a cards 066–068 (2026-11-30)",
"",
"- Added three verified Supporter records: A1A-066 (かけだし調査員), A1A-067 (グリーン), and A1A-068 (リーフ).",
"- かけだし調査員 returns your Active Mew ex to your hand.",
"- グリーン reduces attack damage received by all of your Pokémon by 10 during your opponent's next turn.",
"- リーフ reduces your Active Pokémon's Retreat Cost by 2 for the current turn.",
"- Japanese print text and Supporter classification were checked against the Japanese TCG Pocket card pages and cross-checked against Game8. These are community/reference databases, not official Pokémon publications.",
"- Added focused regression checks for all three Supporter types, complete Japanese effect text, print identities, and source references. The full regression suite runs before commit.",
"- Updated embedded Japanese details from 3,032 to 3,035 records; matched unique catalogue print IDs from 3,027 to 3,030; missing Japanese details from 855 to **852 prints** (**78.16%** print-level coverage).",
""
].join('\n');
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('## Japanese detail batch completed — A1a cards 066–068'), 'batch must not already be documented');
queue += batch.trimEnd() + '\n';
fs.writeFileSync(queuePath, queue);

for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.js')).sort()) {
  const file = path.join(root, 'tests', name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}
const after = audit(fs.readFileSync(htmlPath, 'utf8')).summary;
assert.equal(after.embeddedJapaneseDetailRecords, 3035);
assert.equal(after.catalogPrintsWithEmbeddedJapaneseDetails, 3030);
assert.equal(after.missingJapaneseDetails, 852);
console.log('Japanese detail audit:', JSON.stringify(after));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('One-time Supporter batch helper and workflow cleaned up; ready to commit.');
