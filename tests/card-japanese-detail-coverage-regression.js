'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

const html = fs.readFileSync('index.html', 'utf8');
const report = audit(html);
const { summary, missingJapaneseDetails } = report;

assert.equal(summary.packCatalogDefinitions, 30);
assert.equal(summary.catalogPrints, 3882);
assert.equal(summary.embeddedJapaneseDetailRecords, 2967);
assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails + summary.missingJapaneseDetails, summary.catalogPrints);
assert.equal(summary.missingJapaneseDetails, missingJapaneseDetails.length);
assert.equal(new Set(missingJapaneseDetails.map(record => record.id)).size, missingJapaneseDetails.length);
assert.ok(missingJapaneseDetails.every(record =>
  /^[A-Z0-9]+-\d{3}$/.test(record.id) &&
  record.setCode &&
  record.collectorNumber &&
  record.catalogNames.length > 0 &&
  record.packCatalogKeys.length > 0 &&
  record.japaneseReferenceUrl === 'https://www.pokemontcgpocket.app/ja/card/' + encodeURIComponent(record.id)
), 'every missing print must include its ID, set, collector number, catalogue name, and pack source');
assert.ok(summary.embeddedDetailCoveragePercent >= 76.3,
  'embedded Japanese card detail coverage must not regress below the audited baseline');

console.log('All embedded Japanese card detail coverage regression checks passed.');
