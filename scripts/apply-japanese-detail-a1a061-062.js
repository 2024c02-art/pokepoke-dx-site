'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { audit } = require('./audit-japanese-card-detail-coverage');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
const focusedTestPath = path.join(root, 'tests/card-japanese-detail-a1a061-062-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const workflowPath = path.join(root, '.github/workflows/apply-japanese-detail-batch-2.yml');

const html = fs.readFileSync(htmlPath, 'utf8');
const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const detailEnd = html.indexOf(';\\n    const japaneseCardDetail', detailStart);
assert.ok(detailStart >= 0 && detailEnd > detailStart, 'Japanese detail block must exist');
const jsonStart = html.indexOf('{', detailStart);
const originalJson = html.slice(jsonStart, detailEnd);
const details = JSON.parse(originalJson);

assert.equal(details['A1A-061'], undefined, 'A1A-061 must not already have a Japanese record');
assert.equal(details['A1A-062'], undefined, 'A1A-062 must not already have a Japanese record');

const before = audit(html).summary;
assert.equal(before.embeddedJapaneseDetailRecords, 3027, 'source snapshot changed; re-audit before applying');
assert.equal(before.catalogPrintsWithEmbeddedJapaneseDetails, 3022, 'source snapshot changed; re-audit before applying');
assert.equal(before.missingJapaneseDetails, 860, 'source snapshot changed; re-audit before applying');

const records = {
  'A1A-061': {
    nameJa: 'イーブイ',
    hp: 60,
    typeJa: '無色',
    stageJa: 'たね',
    weaknessJa: '闘',
    retreatCost: 1,
    cardEffectAvailable: true,
    detailAvailable: true,
    identityVerified: true,
    abilities: [],
    attacks: [
      {
        name: 'れんぞくステップ',
        damage: '20×',
        cost: { '無色': 1 },
        effect: 'ウラが出るまでコインを投げ、オモテの数×20ダメージ。'
      }
    ],
    sourceUrl: 'https://gamevika.com/ja/ptcgp/card/a1a-061-eevee'
  },
  'A1A-062': {
    nameJa: 'ペラップ',
    hp: 60,
    typeJa: '無色',
    stageJa: 'たね',
    weaknessJa: '雷',
    retreatCost: 1,
    cardEffectAvailable: true,
    detailAvailable: true,
    identityVerified: true,
    abilities: [],
    attacks: [
      {
        name: 'ものまね',
        damage: '',
        cost: { '無色': 1 },
        effect: '自分の手札をすべて山札にもどす。相手の手札の枚数ぶん、自分の山札を引く。'
      }
    ],
    sourceUrl: 'https://gamevika.com/ja/ptcgp/card/a1a-062-chatot'
  }
};

const closeAt = originalJson.lastIndexOf('}');
assert.ok(closeAt > 0, 'Japanese detail object must have a closing brace');
const prefix = originalJson.slice(0, closeAt).trimEnd();
const entries = Object.entries(records).map(([id, record]) =>
  JSON.stringify(id) + ': ' + JSON.stringify(record)
).join(',\\n      ');
const updatedJson = prefix + ',\\n      ' + entries + '\\n    }';
const parsedUpdatedDetails = JSON.parse(updatedJson);
assert.equal(Object.keys(parsedUpdatedDetails).filter(id => id === 'A1A-061' || id === 'A1A-062').length, 2);
const updatedHtml = html.slice(0, jsonStart) + updatedJson + html.slice(detailEnd);
fs.writeFileSync(htmlPath, updatedHtml);

function replaceOnce(source, from, to) {
  const first = source.indexOf(from);
  assert.ok(first >= 0, 'expected text not found: ' + from);
  assert.equal(source.indexOf(from, first + from.length), -1, 'expected text is not unique: ' + from);
  return source.slice(0, first) + to + source.slice(first + from.length);
}

let coverageTest = fs.readFileSync(coverageTestPath, 'utf8');
coverageTest = replaceOnce(coverageTest,
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3027);',
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3029);');
coverageTest = replaceOnce(coverageTest,
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3022);',
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3024);');
coverageTest = replaceOnce(coverageTest,
  'assert.equal(summary.missingJapaneseDetails, 860);',
  'assert.equal(summary.missingJapaneseDetails, 858);');
fs.writeFileSync(coverageTestPath, coverageTest);

const focusedTest = `'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'Japanese detail block must exist');
const details = JSON.parse(html.slice(html.indexOf('{', start), end));

const eevee = details['A1A-061'];
assert.ok(eevee, 'A1A-061 イーブイ must have a Japanese print record');
assert.equal(eevee.nameJa, 'イーブイ');
assert.equal(eevee.hp, 60);
assert.equal(eevee.typeJa, '無色');
assert.equal(eevee.stageJa, 'たね');
assert.equal(eevee.weaknessJa, '闘');
assert.equal(eevee.retreatCost, 1);
assert.equal(eevee.detailAvailable, true);
assert.equal(eevee.identityVerified, true);
assert.deepEqual(eevee.abilities, []);
assert.equal(eevee.attacks.length, 1);
assert.equal(eevee.attacks[0].name, 'れんぞくステップ');
assert.equal(eevee.attacks[0].damage, '20×');
assert.deepEqual(eevee.attacks[0].cost, { '無色': 1 });
assert.equal(eevee.attacks[0].effect, 'ウラが出るまでコインを投げ、オモテの数×20ダメージ。');
assert.equal(eevee.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-061-eevee');

const chatot = details['A1A-062'];
assert.ok(chatot, 'A1A-062 ペラップ must have a Japanese print record');
assert.equal(chatot.nameJa, 'ペラップ');
assert.equal(chatot.hp, 60);
assert.equal(chatot.typeJa, '無色');
assert.equal(chatot.stageJa, 'たね');
assert.equal(chatot.weaknessJa, '雷');
assert.equal(chatot.retreatCost, 1);
assert.equal(chatot.detailAvailable, true);
assert.equal(chatot.identityVerified, true);
assert.deepEqual(chatot.abilities, []);
assert.equal(chatot.attacks.length, 1);
assert.equal(chatot.attacks[0].name, 'ものまね');
assert.equal(chatot.attacks[0].damage, '');
assert.deepEqual(chatot.attacks[0].cost, { '無色': 1 });
assert.equal(chatot.attacks[0].effect, '自分の手札をすべて山札にもどす。相手の手札の枚数ぶん、自分の山札を引く。');
assert.equal(chatot.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-062-chatot');

console.log('A1A-061 and A1A-062 Japanese card detail regressions passed.');
`;
fs.writeFileSync(focusedTestPath, focusedTest);

const batch = `

## Japanese detail batch completed — A1a cards 061–062 (2026-11-30)

- Added two verified print-level Japanese records: A1A-061 (イーブイ) and A1A-062 (ペラップ).
- イーブイ: HP 60, 無色タイプ, たね, 闘弱点, にげるコスト1, 「れんぞくステップ」20×. The printed text is 「ウラが出るまでコインを投げ、オモテの数×20ダメージ。」.
- ペラップ: HP 60, 無色タイプ, たね, 雷弱点, にげるコスト1, 「ものまね」. The printed text is 「自分の手札をすべて山札にもどす。相手の手札の枚数ぶん、自分の山札を引く。」.
- Cross-checked the print numbers, stats, Energy costs, and Japanese attack text against GameVika and Japanese Pocket card listings, with a second independent card database for the Eevee attack notation. These are reference databases, not official Pokémon publications.
- Added focused regression coverage for both print identities, stats, weaknesses, retreat costs, attack names, damage, Energy costs, and complete effect text.
- Updated embedded Japanese details from 3,027 to 3,029 records; matched unique catalogue print IDs from 3,022 to 3,024; missing Japanese details from 860 to **858 prints** (**77.90%** print-level coverage).

`;
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('## Japanese detail batch completed — A1a cards 061–062'), 'batch must not already be documented');
queue += batch.trimEnd() + '\\n';
fs.writeFileSync(queuePath, queue);

for (const name of fs.readdirSync(path.join(root, 'tests')).filter(name => name.endsWith('.js')).sort()) {
  const file = path.join(root, 'tests', name);
  console.log('Running ' + path.relative(root, file));
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' });
}

const finalSummary = audit(fs.readFileSync(htmlPath, 'utf8')).summary;
assert.equal(finalSummary.embeddedJapaneseDetailRecords, 3029);
assert.equal(finalSummary.catalogPrintsWithEmbeddedJapaneseDetails, 3024);
assert.equal(finalSummary.missingJapaneseDetails, 858);
console.log('Japanese detail audit:', JSON.stringify(finalSummary));

fs.unlinkSync(workflowPath);
fs.unlinkSync(__filename);
console.log('Temporary batch helper and workflow cleaned up; ready to commit verified data.');
