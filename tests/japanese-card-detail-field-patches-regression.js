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
    'A1-183':{name:'ミニリュウ',text:'—'},
    'A1-184':{name:'ハクリュー',text:'—'},
    'A1-185':{name:'カイリュー',text:'—'},
    'A1-244':{name:'カイリュー',text:'—'},
    'A1A-032':{name:'ミュウex',text:'悪',value:'+20'},
    'A1A-077':{name:'ミュウex',text:'悪',value:'+20'},
    'A1A-083':{name:'ミュウex',text:'悪',value:'+20'},
    'A1A-086':{name:'ミュウex',text:'悪',value:'+20'},
    'A1a-056':{name:'クリムガン',text:'—'},
    'A1A-061':{name:'イーブイ',text:'闘',value:'+20'},
    'A1A-062':{name:'ペラップ',text:'雷',value:'+20'},
    'A2-109':{name:'ダークライ',text:'草',value:'+20'},
    'A2-110':{name:'ダークライex',text:'草',value:'+20'},
    'A2-121':{name:'フカマル',text:'—'},
    'A2-122':{name:'ガバイト',text:'—'},
    'A2-123':{name:'ガブリアス',text:'—'},
    'A2-175':{name:'ガブリアス',text:'—'},
    'A2-187':{name:'ダークライex',text:'草',value:'+20'},
    'A2-202':{name:'ダークライex',text:'草',value:'+20'},
    'A2a-061':{name:'ギラティナ',text:'—'}
  };
  const expectedCosts={
    'A2-109':{name:'ダークライ',attackName:'ダークホール',cost:{'悪':2,'無':1}},
    'A2-110':{name:'ダークライex',attackName:'ダークプリズム',cost:{'悪':2,'無':1}},
    'A2-187':{name:'ダークライex',attackName:'ダークプリズム',cost:{'悪':2,'無':1}},
    'A2-202':{name:'ダークライex',attackName:'ダークプリズム',cost:{'悪':2,'無':1}}
  };
  assert.deepEqual(Object.keys(japaneseCardDetailFieldPatches).sort(),
    Object.keys(expectedWeakness).sort(),'all print-scoped patch IDs are explicit and unique');
  for(const [id,expected] of Object.entries(expectedWeakness)){
    const card=details[id];
    assert.ok(card,id+' exact JSON key exists');
    assert.equal(card.nameJa,expected.name,id+' exact print identity');
    assert.equal(card.weaknessText,expected.text,id+' verified Japanese Weakness');
    if(expected.value) assert.equal(card.weaknessValue,expected.value,id+' Weakness modifier');
  }
  for(const [id,expected] of Object.entries(expectedCosts)){
    assert.equal(details[id].nameJa,expected.name,id+' exact print identity');
    assert.equal(details[id].attacks.length,1,id+' attack count');
    assert.equal(details[id].attacks[0].name,expected.attackName,id+' attack identity');
    assert.deepEqual(details[id].attacks[0].cost,expected.cost,id+' verified Japanese Energy cost');
  }

  const conflicting=JSON.parse(JSON.stringify(raw));
  conflicting['A1-183'].weaknessText='雷+20';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflicting),/conflicting Weakness value/,
    'a non-empty conflicting Weakness value must never be overwritten');
  const conflictingDarkrai=JSON.parse(JSON.stringify(raw));
  conflictingDarkrai['A2-109'].weaknessText='炎';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(conflictingDarkrai),/conflicting Weakness value/,
    'only the known malformed +20 sentinel may be replaced on Darkrai records');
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
  console.log('Verified Japanese Weakness and Energy Cost field patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
