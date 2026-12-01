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
    'A3-001':{name:'タマタマ',attack:'ころがりタックル',hp:60,damage:'30',cost:{'草':1,'無':1},effect:'',retreat:1,retreatIcons:['無']},
    'A3-002':{name:'アローラナッシー',attack:'トロピカルハンマー',hp:150,damage:'150',cost:{'草':1,'無':2},effect:'コインを1回投げウラなら、このワザは失敗。',retreat:4,retreatIcons:['無','無','無','無']},
    'A3-003':{name:'アメタマ',attack:'でんこうせっか',hp:50,damage:'10+',cost:{'無':1},effect:'コインを1回投げオモテなら、20ダメージ追加。',retreat:1,retreatIcons:['無']},
    'A3-004':{name:'アメモース',attack:'むしのさざめき',hp:90,damage:'40',cost:{'草':1},effect:'',retreat:0,retreatIcons:[]},
    'A3-005':{name:'マラカッチ',attack:'チクチクさす',hp:90,damage:'40',cost:{'草':1,'無':1},effect:'',retreat:1,retreatIcons:['無']},
    'A3-006':{name:'カブルモ',attack:'ずつき',hp:60,damage:'10',cost:{'無':1},effect:'',retreat:1,retreatIcons:['無']},
    'A3-007':{name:'ボクレー',attack:'ひっかける',hp:60,damage:'20',cost:{'草':1},effect:'',retreat:1,retreatIcons:['無']},
    'A3-008':{name:'オーロット',attack:'ツメできりさく',hp:130,damage:'80',cost:{'草':2,'無':1},effect:'',retreat:3,retreatIcons:['無','無','無']}
  };
  assert.deepEqual(
    Object.keys(japaneseCardDetailFieldPatches).filter(id=>id.startsWith('A3-')).sort(),
    Object.keys(expected).sort(),
    'exact A3 print IDs must be patched once'
  );
  for(const [id,record] of Object.entries(expected)){
    const card=details[id];
    assert.ok(card,id+' embedded detail exists');
    assert.equal(card.nameJa,record.name,id+' exact Japanese print identity');
    assert.equal(card.hp,record.hp,id+' existing HP remains correct');
    assert.equal(card.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,record.retreatIcons,id+' Retreat Energy icons');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.equal(card.attacks[0].name,record.attack,id+' attack identity');
    assert.equal(card.attacks[0].damage,record.damage,id+' printed damage');
    assert.deepEqual(card.attacks[0].cost,record.cost,id+' attack Energy cost');
    assert.equal(card.attacks[0].effect,record.effect,id+' complete effect text');
  }

  const badWeakness=JSON.parse(JSON.stringify(raw));
  badWeakness['A3-001'].weaknessText='雷';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value/,
    'a verified Fire Weakness patch must not overwrite a different real type');
  const badCost=JSON.parse(JSON.stringify(raw));
  badCost['A3-001'].attacks[0].cost={'草':2};
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badCost),/conflicting Energy cost/,
    'a non-empty conflicting attack cost must not be overwritten');
  const badRetreat=JSON.parse(JSON.stringify(raw));
  badRetreat['A3-001'].retreatCost=3;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost/,
    'a conflicting Retreat Cost must not be overwritten');

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER),'runtime patch marker must be present');
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'field patch must be idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1,
    'runtime field patch must be injected exactly once');
  console.log('Verified Japanese A3-001 through A3-008 detail patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
