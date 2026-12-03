'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchTwoTypeEnergyDiscard,MARKER}=await import('../functions/two-type-energy-discard.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchTwoTypeEnergyDiscard(source);

  assert.notEqual(html,source,'two-type Energy discard patch must apply');
  assert.ok(html.includes(MARKER),'patch marker must be present');
  assert.equal(patchTwoTypeEnergyDiscard(html),html,'patch must be idempotent');

  const parserStart=html.indexOf('\n      parseGenericEffect(');
  const parserEnd=html.indexOf('\n      },',parserStart);
  assert.ok(parserStart>=0&&parserEnd>parserStart,'generic effect parser exists');
  const parserSource=html.slice(parserStart+7,parserEnd+8);
  const parseGenericEffect=new Function('return ({'+parserSource+'}).parseGenericEffect;')();
  const energyMap={W:'Water',L:'Lightning',C:'Colorless'};
  const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const energyTypeHelperStart=html.indexOf('      energyEffectType(code) {',supplementStart);
  const energyTypeHelperEnd=html.indexOf('\n      parseCost(',energyTypeHelperStart);
  assert.ok(supplementStart>=0&&energyTypeHelperStart>supplementStart&&energyTypeHelperEnd>energyTypeHelperStart,
    'supplemental card parser must own the Energy type normalizer used by parseGenericEffect');
  const energyEffectType=new Function('return ({'+html.slice(energyTypeHelperStart,energyTypeHelperEnd).trim()+'}).energyEffectType;')();
  assert.equal(energyEffectType.call({energyMap},'W'),'Water',
    'the supplemental Energy type normalizer must map Energy codes');
  assert.equal(energyEffectType.call({energyMap},'Lightning'),'Lightning',
    'the supplemental Energy type normalizer must map English Energy names');
  const parserContext={energyMap,energyEffectType};
  const effectText='Discard a [W] and a [L] Energy from this Pokémon.';
  const parsed=parseGenericEffect.call(parserContext,effectText);
  assert.deepEqual(parsed,{discardEnergyTypes:['Water','Lightning']},
    'Dragonite Dragon Wave must parse its exact two-type Energy discard');

  const attacksStart=html.indexOf('\n      attacksFrom(game) {');
  const attacksEnd=html.indexOf('\n      async fetchShard(',attacksStart);
  assert.ok(attacksStart>=0&&attacksEnd>attacksStart,'supplemental attack parser exists');
  const attacksSource=html.slice(attacksStart+7,attacksEnd);
  const attacksFrom=new Function('return ({'+attacksSource+'}).attacksFrom;')();
  const attackData=attacksFrom.call({
    parseGenericEffect,
    parseCost(code){return String(code||'').split('').map(symbol=>energyMap[symbol]).filter(Boolean);},
    energyEffectType,
    energyMap
  },{
    attacks:{1:{name:'Dragon Wave',cost:'WLC',damage:null,effect:effectText}}
  });
  assert.equal(attackData.length,1);
  assert.deepEqual(attackData[0].genericEffect,{discardEnergyTypes:['Water','Lightning']});
  assert.equal(attackData[0].unsupportedEffect,false,
    'effect-only Dragon Wave must not be classified as unsupported');

  const helperStart=html.indexOf('      discardSpecificEnergyTypes(inst, energyTypes, sourceName) {');
  const helperEnd=html.indexOf('\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {',helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,'shared specific Energy discard runtime exists');
  const helperSource=html.slice(helperStart,helperEnd);
  const discardSpecificEnergyTypes=new Function('return ({'+helperSource+'}).discardSpecificEnergyTypes;')();
  const logs=[];
  const pokemon={energies:['Water','Fire','Lightning','Water']};
  const removed=discardSpecificEnergyTypes.call({log:message=>logs.push(message)},pokemon,['Water','Lightning'],'カイリュー');
  assert.deepEqual(removed,['Water','Lightning'],
    'the effect must remove one Energy of each specified type');
  assert.deepEqual(pokemon.energies,['Fire','Water'],
    'unrequested Energy types and duplicate Energy must remain attached');
  assert.match(logs[0],/水・雷エネルギーをトラッシュ/);

  const attackStart=html.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=html.indexOf('      runCpuTurn() {',attackStart);
  const attackSource=html.slice(attackStart,attackEnd);
  assert.match(attackSource,/Array\.isArray\(ge\.discardEnergyTypes\).*this\.discardSpecificEnergyTypes\(s\.active,ge\.discardEnergyTypes/);

  console.log('Dragonite Dragon Wave two-type Energy discard parser, shared runtime, effect-only support, and exact Energy selection regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
