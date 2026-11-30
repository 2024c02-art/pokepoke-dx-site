#!/usr/bin/env node
'use strict';

// Report the exact print-level gap between the embedded Japanese detail cache
// and the pack catalogue. This is a local snapshot audit; it does not claim
// that a missing embedded record is unavailable from every external source.

const fs = require('node:fs');
const path = require('node:path');

function audit(html) {
  const packsStart = html.indexOf('const PACK_CATALOG_DATA = {');
  const packsEnd = html.indexOf('\n};', packsStart);
  if (packsStart < 0 || packsEnd < 0) throw new Error('PACK_CATALOG_DATA not found');
  const packsSource = html.slice(packsStart, packsEnd);
  const definitions = [...packsSource.matchAll(/^  ([a-z0-9_]+):\s*\{/gm)];
  if (!definitions.length) throw new Error('No pack catalogue definitions found');

  const prints = new Map();
  for (let i = 0; i < definitions.length; i++) {
    const start = definitions[i].index;
    const end = i + 1 < definitions.length ? definitions[i + 1].index : packsSource.length;
    const definition = packsSource.slice(start, end);
    const packKey = definitions[i][1];
    const setCode = definition.match(/sourceSet:\s*'([^']+)'/)?.[1]?.toUpperCase();
    const list = definition.match(/list:\s*`([\s\S]*?)`/)?.[1];
    if (!setCode || list == null) throw new Error('Incomplete pack catalogue entry: ' + packKey);

    for (const line of list.split(/\r?\n/)) {
      const match = line.trim().match(/^(\d+):(.+)$/);
      if (!match) continue;
      const collectorNumber = String(Number(match[1])).padStart(3, '0');
      const id = setCode + '-' + collectorNumber;
      const record = prints.get(id) || {
        id, setCode, collectorNumber, catalogNames: [], packCatalogKeys: []
      };
      if (!record.catalogNames.includes(match[2])) record.catalogNames.push(match[2]);
      if (!record.packCatalogKeys.includes(packKey)) record.packCatalogKeys.push(packKey);
      prints.set(id, record);
    }
  }

  const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
  if (detailStart < 0 || detailEnd < 0) throw new Error('JAPANESE_CARD_DETAILS block not found');
  const jsonStart = html.indexOf('{', detailStart);
  const details = JSON.parse(html.slice(jsonStart, detailEnd));
  const detailIds = Object.keys(details).map(id => id.toUpperCase());
  const duplicateNormalizedDetailIds = [...new Set(detailIds.filter((id, index) => detailIds.indexOf(id) !== index))].sort();
  const catalogIds = new Set(prints.keys());
  const detailIdSet = new Set(detailIds);
  const matchedIds = [...detailIdSet].filter(id => catalogIds.has(id));
  const missingJapaneseDetails = [...prints.values()]
    .filter(record => !detailIdSet.has(record.id))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(record => ({
      ...record,
      japaneseReferenceUrl: 'https://www.pokemontcgpocket.app/ja/card/' + encodeURIComponent(record.id)
    }));

  const summary = {
    packCatalogDefinitions: definitions.length,
    uniqueExpansionSetCodes: new Set([...prints.values()].map(record => record.setCode)).size,
    catalogPrints: prints.size,
    embeddedJapaneseDetailRecords: detailIds.length,
    catalogPrintsWithEmbeddedJapaneseDetails: matchedIds.length,
    missingJapaneseDetails: missingJapaneseDetails.length,
    embeddedDetailCoveragePercent: Number((matchedIds.length / Math.max(1, prints.size) * 100).toFixed(2)),
    detailRecordsOutsideCurrentPackCatalogue: detailIds.filter(id => !catalogIds.has(id)).length,
    duplicateNormalizedDetailIds: duplicateNormalizedDetailIds.length,
    scope: 'Embedded index.html snapshot only; runtime external gameplay/collection data is audited separately.'
  };

  return { summary, missingJapaneseDetails, duplicateNormalizedDetailIds };
}

if (require.main === module) {
  try {
    const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
    const report = audit(html);
    for (const [key, value] of Object.entries(report.summary)) console.log(key + ': ' + value);
    const jsonArg = process.argv.indexOf('--json');
    if (jsonArg >= 0 && process.argv[jsonArg + 1]) {
      const outputPath = path.resolve(process.cwd(), process.argv[jsonArg + 1]);
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');
      console.log('Missing print-level detail list written to ' + outputPath);
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}

module.exports = { audit };
