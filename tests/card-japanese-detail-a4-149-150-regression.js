'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {
    applyJapaneseCardDetailFieldPatches,
    japaneseCardDetailFieldPatches
  }=await import('../functions/japanese-card-detail-field-patches.mjs');
  const html=fs.readFileSync('index.html','utf8');
  const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
  const end=html.indexOf(';\\n    const japaneseCardDetail',start);
  assert.ok(start>=0&&end>start,'embedded Japanese card details exist');
  const raw=JSON.parse(html.slice(html.indexOf('{',start),end));
  const details=JSON.parse(JSON.stringify(raw));
  applyJapaneseCardDetailFieldPatches(details);

  const expected={
    'A4-149':{
      name:'ルギアex',hp:150,type:'無色',stage:'たね',dex:249,
      weakness:'雷',retreat:2,cost:{'炎':1,'水':1,'雷':1},
      attack:'エレメンタルブラスト',damage:'180',
      effect:'このポケモンから炎・水・雷エネルギーを1個ずつトラッシュ。'
    },
    'A4-150':{
      name:'バッフロン',hp:100,type:'無色',stage:'たね',dex:626,
      weakness:'闘',retreat:2,cost:{'無':3},
      attack:'れんぞくずつき',damage:'70×',
      effect:'ウラが出るまでコインを投げ、オモテの数×70ダメージ。'
    }
  };
  assert.equal(Object.keys(expected).length,2,'batch contains exactly two Pokémon prints in this sub-checkpoint');
  for(const [id,spec] of Object.entries(expected)){
    const source=raw[id],card=details[id];
    assert.ok(source&&source.identityVerified===true,id+' exact print identity must be verified');
    assert.equal(source.id,id,id+' embedded print ID');
    assert.equal(source.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id,id+' Japanese print record URL');
    assert.equal(card.nameJa,spec.name,id+' exact Japanese name');
    assert.equal(card.hp,spec.hp,id+' HP');
    assert.equal(card.typeJa,spec.type,id+' type');
    assert.equal(card.stageJa,spec.stage,id+' stage');
    assert.equal(card.nationalDexNumber,spec.dex,id+' National Pokédex number');
    assert.equal(card.weaknessText,spec.weakness,id+' Weakness type');
    assert.equal(card.weaknessValue,'+20',id+' Weakness modifier');
    assert.equal(card.retreatCost,spec.retreat,id+' Retreat Cost');
    assert.deepEqual(card.retreatEnergyIcons,['無','無'],id+' printed Retreat Energy icons');
    assert.deepEqual(card.abilities,[],id+' no Ability');
    assert.equal(card.attacks.length,1,id+' attack count');
    assert.equal(card.attacks[0].name,spec.attack,id+' attack name');
    assert.deepEqual(card.attacks[0].cost,spec.cost,id+' attack Energy cost');
    assert.equal(String(card.attacks[0].damage),spec.damage,id+' printed attack damage');
    assert.equal(card.attacks[0].effect,spec.effect,id+' complete Japanese attack effect');
    assert.ok(japaneseCardDetailFieldPatches[id],id+' guarded field patch is registered');
  }

  const wrongLugia=JSON.parse(JSON.stringify(raw));
  wrongLugia['A4-149'].weaknessText='闘';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(wrongLugia),/conflicting Weakness value for A4-149/,
    'Lugia must reject a conflicting Weakness type');
  const wrongBuffalant=JSON.parse(JSON.stringify(raw));
  wrongBuffalant['A4-150'].attacks[0].damage='60×';
  assert.throws(()=>applyJapaneseCardDetailFieldPatches(wrongBuffalant),/conflicting damage value for A4-150/,
    'Buffalant must reject conflicting attack damage');

  const twice=JSON.parse(JSON.stringify(details));
  applyJapaneseCardDetailFieldPatches(twice);
  assert.deepEqual(twice,details,'the exact-print field patches must be idempotent');
  console.log('A4-149 and A4-150 Japanese print-data regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
