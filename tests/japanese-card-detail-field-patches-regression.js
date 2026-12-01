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
    'A3-017':{name:'マシェード',hp:100,retreat:2,attack:['またたくひかり','50',{'草':1,'無':1},'コインを1回投げオモテなら、次の相手の番、このワザを受けたポケモンはワザが使えない。']},
    'A3-018':{name:'アマカジ',hp:50,retreat:1,attack:['ふむ','20',{'草':1},'']},
    'A3-019':{name:'アママイコ',hp:80,retreat:1,attack:['ダブルスピン','30x',{'草':1},'コインを2回投げ、オモテの数×30ダメージ。']},
    'A3-020':{name:'アマージョ',hp:130,retreat:2,attack:['さんれんきゃく','50x',{'草':1},'コインを3回投げ、オモテの数×50ダメージ。']},
    'A3-021':{name:'コソクムシ',hp:70,retreat:3,attack:['かじる','30',{'草':1,'無':2},'']},
    'A3-022':{name:'グソクムシャ',hp:120,retreat:2,attack:['であいがしら','60+',{'草':3},'この番、このポケモンがベンチからバトル場に出ていたなら、60ダメージ追加。']},
    'A3-023':{name:'ダダリンex',hp:140,retreat:2,attack:['アンカーショット','80',{'草':2,'無':1},'次の相手の番、このワザを受けたポケモンはにげるができない。']},
    'A3-024':{name:'カプ・ブルル',hp:120,retreat:2,attack:['めりこみタックル','100',{'草':2,'無':1},'コインを1回投げウラなら、このポケモンにも20ダメージ。']}
  };
  for(const [id,record] of Object.entries(expected)){
    const card=details[id];
    assert.ok(card,id+' embedded record');
    assert.equal(card.nameJa,record.name,id+' print identity');
    assert.equal(card.hp,record.hp,id+' HP unchanged');
    assert.equal(card.weaknessText,'炎',id+' Fire Weakness');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,record.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,Array.from({length:record.retreat},()=> '無'),id+' Retreat icons');
    assert.equal(card.attacks.length,1,id+' one printed attack');
    assert.deepEqual(
      [card.attacks[0].name,card.attacks[0].damage,card.attacks[0].cost,card.attacks[0].effect],
      record.attack,id+' exact Japanese attack fields'
    );
  }
  assert.deepEqual(details['A3-021'].abilities,[{
    name:'にげごし',
    effect:'最初の自分の番、このポケモンのにげるためのエネルギーを、すべてなくす。'
  }],'Wimpod structured Ability');
  assert.deepEqual(japaneseCardDetailFieldPatches['A3-021'].replaceAbilityListFrom,['にげごし']);

  const badWeakness=JSON.parse(JSON.stringify(raw));
  badWeakness['A3-017'].weaknessText='雷';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badWeakness),/conflicting Weakness value/);
  const badAbility=JSON.parse(JSON.stringify(raw));
  badAbility['A3-021'].abilities=['別の特性'];
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badAbility),/conflicting Ability list/);
  const badRetreat=JSON.parse(JSON.stringify(raw));
  badRetreat['A3-017'].retreatCost=4;
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(badRetreat),/conflicting Retreat Cost/);

  const afterAbility=patchJapaneseAbilityDetails(html);
  const patched=patchJapaneseCardDetailFields(afterAbility);
  assert.ok(patched.includes(PATCH_MARKER));
  assert.equal(patchJapaneseCardDetailFields(patched),patched,'middleware patch idempotent');
  assert.equal(patched.split('const japaneseCardDetailFieldPatches =').length-1,1);
  console.log('Verified Japanese A3-017 through A3-024 detail patches passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
