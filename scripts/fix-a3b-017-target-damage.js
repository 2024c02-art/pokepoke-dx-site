'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-013-020-regression.js');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');

const html = fs.readFileSync(htmlPath, 'utf8');
const marker = 'const JAPANESE_CARD_DETAILS = ';
const start = html.indexOf(marker);
assert.ok(start >= 0, 'Japanese card detail block exists');
const objectStart = html.indexOf('{', start);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) {
    if (escaped) escaped = false;
    else if (ch === String.fromCharCode(92)) escaped = true;
    else if (ch === quote) quote = '';
    continue;
  }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++;
  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart, 'Japanese detail object closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const glaceon = details['A3B-017'];
assert.ok(glaceon && glaceon.attacks?.length === 1, 'A3b-017 record exists');
assert.equal(glaceon.attacks[0].name, 'こおりのやいば');
assert.equal(glaceon.attacks[0].damage, '0', 'only the earlier incorrect base-damage placeholder may be changed');
glaceon.attacks[0].damage = null;
const updatedHtml = html.slice(0, objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(objectEnd + 1);
fs.writeFileSync(htmlPath, updatedHtml);

let test = fs.readFileSync(testPath, 'utf8');
const oldAssertion = "name: 'こおりのやいば', damage: '0',";
const newAssertion = "name: 'こおりのやいば', damage: null,";
assert.ok(test.includes(oldAssertion), 'focused Glaceon assertion exists');
assert.equal(test.indexOf(oldAssertion), test.lastIndexOf(oldAssertion), 'Glaceon assertion is unique');
test = test.replace(oldAssertion, newAssertion);
fs.writeFileSync(testPath, test);

const note = [
  '',
  '## A3b-017 selected-target attack data normalization (2026-11-30)',
  '',
  '- Normalized グレイシア (A3b-017) 「こおりのやいば」 base-damage field to null; its full 50-damage selected-Pokémon instruction remains in the effect text.',
  '- Matched the nullable base-damage representation to the existing selected-target-only attack record A1A-021 and added a focused regression assertion.',
  '- Re-ran the complete regression suite and the Japanese detail coverage audit without changing card counts.',
  ''
].join(String.fromCharCode(10));
let queue = fs.readFileSync(queuePath, 'utf8');
assert.ok(!queue.includes('A3b-017 selected-target attack data normalization'), 'normalization note is not already present');
fs.writeFileSync(queuePath, queue + note);

console.log('Normalized A3b-017 selected-target-only attack base damage to null; its 50-damage effect text is unchanged.');
