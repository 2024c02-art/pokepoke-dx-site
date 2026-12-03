'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchCoinEnergyAttachment,MARKER}=await import('../functions/coin-energy-attachment.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchCoinEnergyAttachment(source);

  assert.notEqual(html,source,'coin Energy attachment patch must apply');
  assert.ok(html.includes(MARKER),'patch marker must be present');
  assert.equal(patchCoinEnergyAttachment(html),html,'patch must be idempotent');

  const parserStart=html.indexOf('\n      parseGenericEffect(');
  const parserEnd=html.indexOf('\n      },',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic effect parser exists');
  const parserSource=html.slice(parserStart+7,parserEnd+8);
  const parseGenericEffect=new Function('return ({'+parserSource+'}).parseGenericEffect;')();
  const energyMap={R:'Fire',F:'Fighting',W:'Water'};
  const parserContext={
    energyMap,
    energyEffectType(value){return energyMap[String(value||'').toUpperCase()]||null;}
  };
  const effectText='Flip a coin. If heads, take 2 [R] Energy from your Energy Zone and attach it to 1 of your Benched Pokémon.';
  const parsed=parseGenericEffect.call(parserContext,effectText);
  assert.deepEqual(parsed,{
    coinCount:1,
    coinAttachEnergyFromZoneOnHeads:true,
    attachEnergyFromZone:2,
    attachEnergyType:'Fire',
    attachEnergyTarget:'bench',
    attachEnergyPokemonStage:null,
    attachEnergyPokemonType:null
  },'Hearthflame Mask Ogerpon must parse its exact conditional attachment');

  const attacksStart=html.indexOf('\n      attacksFrom(game) {');
  const attacksEnd=html.indexOf('\n      async fetchShard(',attacksStart);
  const attacksSource=html.slice(attacksStart+7,attacksEnd);
  const attacksFrom=new Function('return ({'+attacksSource+'}).attacksFrom;')();
  const attackData=attacksFrom.call({
    parseGenericEffect,
    parseCost(code){return String(code||'').split('').map(symbol=>energyMap[symbol]).filter(Boolean);},
    energyEffectType(value){return energyMap[String(value||'').toUpperCase()]||null;},
    energyMap
  },{
    attacks:{1:{name:'Blazing Tornado',cost:'RRC',damage:null,effect:effectText}}
  });
  assert.equal(attackData.length,1);
  assert.deepEqual(attackData[0].genericEffect,parsed);
  assert.equal(attackData[0].unsupportedEffect,false,
    'the effect-only conditional attachment attack must be eligible for supported parsing');

  const helperStart=html.indexOf('      shouldApplyCoinEnergyAttachment(effect,heads) {');
  const helperEnd=html.indexOf('\n      resolveGenomeHack(',helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,'runtime coin-gate helper exists');
  const helperSource=html.slice(helperStart,helperEnd);
  const shouldApply=new Function('return ({'+helperSource+'}).shouldApplyCoinEnergyAttachment;')();
  assert.equal(shouldApply.call({},parsed,1),true,'heads must allow the attachment');
  assert.equal(shouldApply.call({},parsed,0),false,'tails must prevent the attachment');
  assert.equal(shouldApply.call({}, {attachEnergyFromZone:2},0),true,
    'unconditional Energy attachments must remain unchanged');

  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  const attackSource=html.slice(attackStart,attackEnd);
  const pickPos=attackSource.indexOf('const pickKind =');
  const coinPos=attackSource.indexOf('const coinEffect=atk.genericEffect||{};');
  assert.ok(pickPos>=0&&coinPos>pickPos,'Bench target is chosen before the coin is rolled');
  assert.match(attackSource,/coinEffect\.coinAttachEnergyFromZoneOnHeads/);
  assert.match(attackSource,/this\.shouldApplyCoinEnergyAttachment\(ge,coinHeads\)/,
    'the shared attachment executor must apply the heads-only gate');
  assert.match(attackSource,/attachEnergyTarget==='bench'/,
    'the existing Bench target picker must be reused');

  console.log('Hearthflame Mask Ogerpon coin-gated Fire Energy Zone attachment parser, target picker, heads/tails gate, and effect-only attack regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
