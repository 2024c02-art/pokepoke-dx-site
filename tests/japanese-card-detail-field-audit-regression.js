// Verify print matching is separate from field-level card detail completeness.
'use strict';

const assert=require('node:assert/strict');
const {audit}=require('../scripts/audit-japanese-card-detail-coverage.js');

const details={
  'A1-001':{
    id:'A1-001',nameJa:'テストポケモン',hp:100,typeJa:'炎',stageJa:'たね',
    weaknessText:'+20',retreatCost:1,retreatEnergyIcons:['無'],
    attacks:[{name:'ほのお',damage:'40',cost:{炎:1},effect:''}],
    abilities:[],detailAvailable:true,identityVerified:true
  },
  'A1-002':{
    id:'A1-002',nameJa:'不完全ポケモン',hp:80,typeJa:'水',stageJa:'たね',
    weaknessText:null,retreatCost:null,retreatEnergyIcons:[],
    attacks:[{name:'みずでっぽう',damage:'20'}],
    abilities:[{name:'みずのまもり'}],detailAvailable:true,identityVerified:true
  },
  'A1-004':{
    id:'A1-004',nameJa:'ゼロコストポケモン',hp:30,typeJa:'炎',stageJa:'たね',
    weaknessText:'—',retreatCost:0,retreatEnergyIcons:[],
    attacks:[{name:'ぽかぽかトス',damage:'',cost:{},effect:'エネルギーゾーンから炎エネルギーをつける。'}],
    abilities:[],detailAvailable:true,identityVerified:true
  },
  'A1-003':{
    id:'A1-003',nameJa:'テストグッズ',hp:null,typeJa:null,stageJa:null,
    weaknessText:null,retreatCost:null,retreatEnergyIcons:[],trainerTypeJa:'グッズ',
    cardEffectText:'',attacks:[],abilities:[],detailAvailable:true,identityVerified:true
  }
};
const fixture=[
  'const PACK_CATALOG_DATA = {',
  '  a1_test: {',
  "    sourceSet: 'A1',",
  '    list: '+String.fromCharCode(96)+'001:テストポケモン\n002:不完全ポケモン\n003:テストグッズ\n004:ゼロコストポケモン'+String.fromCharCode(96),
  '  }',
  '};',
  'const JAPANESE_CARD_DETAILS = '+JSON.stringify(details)+';',
  '    const japaneseCardDetail = {};'
].join('\n');

const report=audit(fixture);
assert.equal(report.summary.catalogPrints,4);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,4);
assert.equal(report.summary.missingJapaneseDetails,0,
  'all print IDs can be present even while their detail fields remain incomplete');
assert.equal(report.summary.pokemonPrintRecords,3);
assert.equal(report.summary.completePokemonDetailRecords,2);
assert.equal(report.summary.incompletePokemonDetailRecords,1);
assert.equal(report.summary.pokemonMissingAttackRecords,0);
assert.equal(report.summary.pokemonMissingWeaknessRecords,1);
assert.equal(report.summary.pokemonMissingRetreatRecords,1);
assert.equal(report.summary.attackEntries,3);
assert.equal(report.summary.attackEntriesMissingEnergyCost,1);
assert.equal(report.summary.attackEntriesMissingEffectTextField,1);
assert.equal(report.summary.abilityEntriesMissingFields,1);
assert.equal(report.summary.trainerPrintRecords,1);
assert.equal(report.summary.trainerEffectTextCompleteRecords,0);
assert.equal(report.summary.trainerEffectTextGapRecords,1);
assert.equal(report.incompletePokemonDetails.some(record=>record.id==='A1-004'),false,
  'an explicit empty cost object is a complete zero-Energy cost');
assert.equal(report.incompletePokemonDetails[0].id,'A1-002',
  'the catalogue print ID must be retained when a detail object has no internal id field');
assert.deepEqual(report.incompletePokemonDetails[0].missingFields,[
  'weakness','retreatCost','attackEnergyCost','attackEffectText','abilityDetails'
]);
assert.equal(report.trainerEffectTextGaps[0].id,'A1-003');

console.log('Japanese card detail field-completeness audit regressions passed.');
