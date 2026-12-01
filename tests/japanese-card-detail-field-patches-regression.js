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
    'A3-001':{name:'タマタマ',hp:60,retreat:1,cards:[['ころがりタックル','30',{'草':1,'無':1},'']]},
    'A3-002':{name:'アローラナッシー',hp:150,retreat:4,cards:[['トロピカルハンマー','150',{'草':1,'無':2},'コインを1回投げウラなら、このワザは失敗。']]},
    'A3-003':{name:'アメタマ',hp:50,retreat:1,cards:[['でんこうせっか','10+',{'無':1},'コインを1回投げオモテなら、20ダメージ追加。']]},
    'A3-004':{name:'アメモース',hp:90,retreat:0,cards:[['むしのさざめき','40',{'草':1},'']]},
    'A3-005':{name:'マラカッチ',hp:90,retreat:1,cards:[['チクチクさす','40',{'草':1,'無':1},'']]},
    'A3-006':{name:'カブルモ',hp:60,retreat:1,cards:[['ずつき','10',{'無':1},'']]},
    'A3-007':{name:'ボクレー',hp:60,retreat:1,cards:[['ひっかける','20',{'草':1},'']]},
    'A3-008':{name:'オーロット',hp:130,retreat:3,cards:[['ツメできりさく','80',{'草':2,'無':1},'']]},
    'A3-009':{name:'モクロー',hp:60,retreat:1,cards:[['このは','20',{'草':1},'']]},
    'A3-010':{name:'モクロー',hp:60,retreat:1,cards:[['ちょくげきひこう','',{'草':1},'相手のポケモン1匹に10ダメージ。']]},
    'A3-011':{name:'フクスロー',hp:80,retreat:1,cards:[['するどいはね','30',{'草':1},'']]},
    'A3-012':{name:'ジュナイパーex',hp:170,retreat:1,cards:[['きずをうちぬく','',{'無':2},'ダメージを受けている相手のポケモン1匹に100ダメージ。'],['はっぱカッター','80',{'草':2},'']]},
    'A3-013':{name:'アゴジムシ',hp:60,retreat:1,cards:[['かじる','10',{'無':1},'']]},
    'A3-014':{name:'カリキリ',hp:60,retreat:1,cards:[['このは','20',{'草':1},'']]},
    'A3-015':{name:'ラランテス',hp:90,retreat:1,cards:[['はなふぶき','',{'草':1},'相手のポケモン全員に20ダメージ。']]},
    'A3-016':{name:'ネマシュ',hp:60,retreat:1,cards:[['ふむ','10',{'無':1},'']]}
  };
  assert.deepEqual(
    Object.keys(japaneseCardDetailFieldPatches).filter(id=>/^A3-0(0[1-9]|1[0-6])$/.test(id)).sort(),
    Object.keys(expected).sort(),
    'all A3-001 through A3-016 print IDs must be patched exactly once'
  );
  for(const [id,record] of Object.entries(expected)){
    const card=details[id];
    assert.ok(card,id+' embedded detail exists');
    assert.equal(card.nameJa,record.name,id+' exact Japanese print identity');
    assert.equal(card.hp,record.hp,id+' preserve exact HP');
    assert.equal(card.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,record.cards.length,id+' correct attack count');
    record.cards.forEach(([name,damage,cost,effect],i)=>{
      const attack=card.attacks[i];
      assert.equal(attack.name,name,id+' attack '+i+' identity');
      assert.equal(attack.damage,damage,id+' attack '+i+' damage');
      assert.deepEqual(attack.cost,cost,id+' attack '+i+' Energy Cost');
      assert.equal(attack.effect,effect,id+' attack '+i+' effect text');
    });
  }

  const badWeakness=JSON.parse(JSON.stringify(raw));
  badWeakness['A3-001'].weaknessText='雷';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value/);
  const badCost=JSON.parse(JSON.stringify(raw));
  badCost['A3-001'].attacks[0].cost={'草':2};
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badCost),/conflicting Energy cost/);
  const badRetreat=JSON.parse(JSON.stringify(raw));
  badRetreat['A3-001'].retreatCost=3;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost/);
  const badAttackList=JSON.parse(JSON.stringify(raw));
  badAttackList['A3-012'].attacks[0].name='別のワザ';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badAttackList),/conflicting attack list/);

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER));
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'middleware patch must be idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1);
  console.log('Verified Japanese A3-001 through A3-016 detail patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
