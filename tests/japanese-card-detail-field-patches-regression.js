'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    patchJapaneseCardDetailFields,
    japaneseCardDetailFieldPatches,
    PATCH_MARKER
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const {patchJapaneseAbilityDetails}=await import('../functions/japanese-ability-details.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const end=html.indexOf(';\n    const japaneseCardDetail',start);
  assert.ok(start>=0&&end>start,'embedded Japanese card detail JSON must exist');
  const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);

  const expectedWeakness={
    'A1-183':'ミニリュウ',
    'A1-184':'ハクリュー',
    'A1-185':'カイリュー',
    'A1-244':'カイリュー'
  };
  const expectedCosts={
    'A2-109':{nameJa:'ダークライ',attackName:'ダークホール',cost:{'悪':2,'無':1}},
    'A2-110':{nameJa:'ダークライex',attackName:'ダークプリズム',cost:{'悪':2,'無':1}}
  };
  const expected={...expectedWeakness,...Object.fromEntries(
    Object.entries(expectedCosts).map(([id,record])=>[id,record.nameJa])
  )};
  assert.deepEqual(Object.keys(japaneseCardDetailFieldPatches).sort(),Object.keys(expected).sort());
  for(const [id,name] of Object.entries(expectedWeakness)){
    assert.equal(details[id].nameJa,name,id+' exact print identity');
    assert.equal(details[id].weaknessText,'—',id+' explicitly records no Weakness');
  }
  for(const [id,record] of Object.entries(expectedCosts)){
    assert.equal(details[id].nameJa,record.nameJa,id+' exact print identity');
    assert.equal(details[id].attacks.length,1,id+' attack count');
    assert.equal(details[id].attacks[0].name,record.attackName,id+' attack identity');
    assert.deepEqual(details[id].attacks[0].cost,record.cost,id+' verified Japanese Energy cost');
  }

  const conflicting=JSON.parse(JSON.stringify(raw));
  conflicting['A1-183'].weaknessText='雷+20';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflicting),/conflicting Weakness value/,
    'a non-empty conflicting Weakness value must never be overwritten');
  const conflictingCost=JSON.parse(JSON.stringify(raw));
  conflictingCost['A2-109'].attacks[0].cost={'悪':1,'無':2};
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflictingCost),/conflicting Energy cost/,
    'a non-empty conflicting attack Energy cost must never be overwritten');

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER),'runtime patch marker must be present');
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'field patch must be idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1,
    'runtime field patch must be injected exactly once');
  console.log('Verified Japanese no-Weakness field patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
