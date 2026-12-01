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

  const expected={
    'A1-183':'ミニリュウ',
    'A1-184':'ハクリュー',
    'A1-185':'カイリュー',
    'A1-244':'カイリュー'
  };
  assert.deepEqual(Object.keys(japaneseCardDetailFieldPatches).sort(),Object.keys(expected).sort());
  for(const [id,name] of Object.entries(expected)){
    assert.equal(details[id].nameJa,name,id+' exact print identity');
    assert.equal(details[id].weaknessText,'—',id+' explicitly records no Weakness');
  }

  const conflicting=JSON.parse(JSON.stringify(raw));
  conflicting['A1-183'].weaknessText='雷+20';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflicting),/conflicting Weakness value/,
    'a non-empty conflicting Weakness value must never be overwritten');

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER),'runtime patch marker must be present');
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'field patch must be idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1,
    'runtime field patch must be injected exactly once');
  console.log('Verified Japanese no-Weakness field patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
