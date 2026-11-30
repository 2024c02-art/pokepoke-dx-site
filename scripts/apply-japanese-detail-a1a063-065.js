'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a063-065-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch-3.yml');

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
for (const id of ['A1A-063', 'A1A-064', 'A1A-065']) {
  assert.equal(existing[id], undefined, id + ' must not already have a detail record');
}

const before = audit(html).summary;
assert.equal(before.embeddedJapaneseDetailRecords, 3029, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3024, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 858, 'source snapshot changed; re-audit before applying');

const source = 'pokemontcgpocket.app (community database; not official)';
const records = {
  'A1A-063': {
    id: 'A1A-063', set: 'A1A', number: 63, nameJa: 'ひみつのコハク',
    hp: 40, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'グッズ', cardEffectAvailable: true,
    cardEffectText: 'このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-063',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/648013'
  },
  'A1A-064': {
    id: 'A1A-064', set: 'A1A', number: 64, nameJa: 'ポケモンの笛',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'グッズ', cardEffectAvailable: true,
    cardEffectText: '相手のトラッシュからたねポケモンを1枚選び、相手のベンチに出す。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-064',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/658733'
  },
  'A1A-065': {
    id: 'A1A-065', set: 'A1A', number: 65, nameJa: '幻の石板',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, trainerTypeJa: 'グッズ', cardEffectAvailable: true,
    cardEffectText: '自分の山札を上から1枚見て、そのカードが超ポケモンなら、手札に加える。超ポケモンでないなら、山札の下にもどす。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A1a-065',
    source,
    secondarySourceUrl: 'https://game8.jp/pokemon-tcg-pocket/658732'
  }
};

const prefix = originalJson.slice(0, -1).trimEnd();
const additions = Object.entries(records).map(([id, record]) => JSON.stringify(id) + ': ' + JSON.stringify(record)).join(',\n      ');
const updatedJson = prefix + ',\n      ' + additions + '\n    }';
const validated = JSON.parse(updatedJson);
assert.equal(Object.keys(validated).filter(id => /^A1A-06[345]$/.test(id)).length, 3);
fs.writeFileSync(htmlPath, html.slice(0, objectStart) + updatedJson + html.slice(objectEnd + 1));

function replaceOnce(text, from, to) {
  const i = text.indexOf(from);
  assert.ok(i >= 0, 'expected text not found: ' + from);
  assert.equal(text.indexOf(from, i + from.length), -1, 'expected text is not unique: ' + from);
  return text.slice(0, i) + to + text.slice(i + from.length);
}
let coverage = fs.readFileSync(coverageTestPath, 'utf8');
coverage = replaceOnce(coverage, 'assert.equal(summary.embeddedJapaneseDetailRecords, 3029);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3032);');
coverage = replaceOnce(coverage, 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3024);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3027);');
coverage = replaceOnce(coverage, 'assert.equal(summary.missingJapaneseDetails, 858);', 'assert.equal(summary.missingJapaneseDetails, 855);');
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
"const amber = details['A1A-063'];",
"assert.ok(amber, 'A1A-063 ひみつのコハク exists');",
"assert.equal(amber.nameJa, 'ひみつのコハク');",
"assert.equal(amber.hp, 40);",
"assert.equal(amber.typeJa, null);",
"assert.equal(amber.trainerTypeJa, 'グッズ');",
"assert.equal(amber.cardEffectAvailable, true);",
"assert.equal(amber.cardEffectText, 'このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。');",
"assert.deepEqual(amber.attacks, []);",
"assert.equal(amber.detailAvailable, true);",
"assert.equal(amber.identityVerified, true);",
"const flute = details['A1A-064'];",
"assert.ok(flute, 'A1A-064 ポケモンの笛 exists');",
"assert.equal(flute.nameJa, 'ポケモンの笛');",
"assert.equal(flute.trainerTypeJa, 'グッズ');",
"assert.equal(flute.cardEffectAvailable, true);",
"assert.equal(flute.cardEffectText, '相手のトラッシュからたねポケモンを1枚選び、相手のベンチに出す。');",
"assert.deepEqual(flute.attacks, []);",
"assert.equal(flute.detailAvailable, true);",
"assert.equal(flute.identityVerified, true);",
"const slab = details['A1A-065'];",
"assert.ok(slab, 'A1A-065 幻の石板 exists');",
"assert.equal(slab.nameJa, '幻の石板');",
"assert.equal(slab.trainerTypeJa, 'グッズ');",
"assert.equal(slab.cardEffectAvailable, true);",
"assert.equal(slab.cardEffectText, '自分の山札を上から1枚見て、そのカードが超ポケモンなら、手札に加える。超ポケモンでないなら、山札の下にもどす。');",
"assert.deepEqual(slab.attacks, []);",
"assert.equal(slab.detailAvailable, true);",
"assert.equal(slab.identityVerified, true);",
"for (const card of [amber, flute, slab]) { assert.equal(card.set, 'A1A'); assert.ok(card.sourceUrl.includes('/ja/card/A1a-')); assert.ok(card.secondarySourceUrl.startsWith('https://game8.jp/')); }",
"console.log('A1a-063 through A1a-065 Japanese Trainer detail regressions passed.');"
].join('\n');
fs.writeFileSync(focusedTestPath, focusedTest);

const batch = [
"",
"## Japanese detail batch completed — A1a cards 063–065 (2026-11-30)",
"",
"- Added three print-level Trainer detail records: A1A-063 (ひみつのコハク), A1A-064 (ポケモンの笛), and A1A-065 (幻の石板).",
"- ひみつのコハク is retained as a Trainer Item with its fossil-style text and HP 40, rather than incorrectly converting it into a regular Pokémon record. Its text records the ability to enter play as a Colorless Basic Pokémon and to be discarded during your turn; it cannot retreat.",
"- ポケモンの笛 records the effect to choose a Basic Pokémon from the opponent's discard pile and put it on the opponent's Bench.",
"- 幻の石板 records the top-deck check: add the revealed card to hand if it is a Psychic Pokémon; otherwise put it on the bottom of the deck.",
"- Japanese text and print identities were checked against the Japanese TCG Pocket card pages and independently cross-checked against Game8. These are community/reference databases, not official Pokémon publications.",
"- Added dedicated assertions for each Trainer subtype, effect text, identity, and source reference; the full regression suite is run before committing.",
"- Updated embedded Japanese details from 3,029 to 3,032 records; matched unique catalogue print IDs from 3,024 to 3,027; missing Japanese details from 858 to **855 prints** (**78.00%** print-level coverage).",
""
].join('\n');
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('## Japanese detail batch completed — A1a cards 063–065'), 'batch must not already be documented');
queue += batch.trimEnd() + '\n';
fs.writeFileSync(queuePath, queue);

for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.js')).sort()) {
  const file = path.join(root, 'tests', name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}
const after = audit(fs.readFileSync(htmlPath, 'utf8')).summary;
assert.equal(after.embeddedJapaneseDetailRecords, 3032);
assert.equal(after.catalogPrintsWithEmbeddedJapaneseDetails, 3027);
assert.equal(after.missingJapaneseDetails, 855);
console.log('Japanese detail audit:', JSON.stringify(after));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('One-time Trainer batch helper and workflow cleaned up; ready to commit.');
