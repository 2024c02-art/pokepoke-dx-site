'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const indexPath=path.join(root,'index.html');
const html=fs.readFileSync(indexPath,'utf8');
const parserNeedle='        if((m=t.match(/^Discard (?:a|1|(\\d+)) random Energy from this (?:Pokémon|Pokemon)$/i))) return {discardRandomEnergyCount:Number(m[1]||1)};';
assert.equal(html.split(parserNeedle).length-1,1,'generic random-energy parser anchor');
const parserPatch=[
  '        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);',
  '        if(typedEnergyDiscardMatch){',
  '          const discardEnergyTypes=typedEnergyDiscardMatch.slice(1).map(type=>this.energyEffectType(type));',
  '          if(discardEnergyTypes.every(Boolean))return {discardEnergyTypes};',
  '        }'
].join(String.fromCharCode(10))+String.fromCharCode(10);
let updated=html.replace(parserNeedle,parserPatch+parserNeedle);
const attackSignature=String.fromCharCode(10)+'      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {';
assert.equal(updated.split(attackSignature).length-1,1,'attack resolver anchor');
const helper=[
  '      discardSpecificEnergyTypes(inst, energyTypes, sourceName) {',
  '        if(!inst||!Array.isArray(inst.energies)||!Array.isArray(energyTypes)||!energyTypes.length)return [];',
  '        const removed=[];',
  '        for(const energyType of energyTypes){',
  '          const index=inst.energies.indexOf(energyType);',
  '          if(index<0)continue;',
  '          removed.push(inst.energies.splice(index,1)[0]);',
  '        }',
  '        if(removed.length){',
  '          const labels={Grass:\'草\',Fire:\'炎\',Water:\'水\',Lightning:\'雷\',Psychic:\'超\',Fighting:\'闘\',Darkness:\'悪\',Metal:\'鋼\',Colorless:\'無色\',Dragon:\'ドラゴン\'};',
  '          this.log(String(sourceName)+\'のワザ効果：\'+removed.map(type=>labels[type]||type).join(\'・\')+\'エネルギーをトラッシュ。\');',
  '        }',
  '        return removed;',
  '      },'
].join(String.fromCharCode(10))+String.fromCharCode(10);
const insertAt=updated.indexOf(attackSignature);
updated=updated.slice(0,insertAt)+String.fromCharCode(10)+helper+updated.slice(insertAt);
const discardNeedle='        if(ge.discardEnergy){';
assert.equal(updated.split(discardNeedle).length-1,1,'attack discard block anchor');
const discardPatch='        if(Array.isArray(ge.discardEnergyTypes)&&ge.discardEnergyTypes.length)this.discardSpecificEnergyTypes(s.active,ge.discardEnergyTypes,getCardDisplayName(attC));'+String.fromCharCode(10);
updated=updated.replace(discardNeedle,discardPatch+discardNeedle);
assert.ok(updated.includes('discardEnergyTypes=typedEnergyDiscardMatch.slice(1)'), 'parser patch applied');
assert.ok(updated.includes('this.discardSpecificEnergyTypes(s.active,ge.discardEnergyTypes,getCardDisplayName(attC))'),'attack handler patch applied');
fs.writeFileSync(indexPath,updated,'utf8');
const testLines=[
  "'use strict';",
  "const fs=require('node:fs');",
  "const assert=require('node:assert/strict');",
  "const html=fs.readFileSync('index.html','utf8');",
  "const nl=String.fromCharCode(10);",
  "function method(name,signature){const start=html.indexOf(signature||(nl+'      '+name+'('));assert.ok(start>=0,'missing '+name);const end=html.indexOf(nl+'      },',start);assert.ok(end>start,'missing end '+name);return html.slice(start,end+8);}",
  "const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};",
  "const context={energyMap,energyEffectType(code){return energyMap[String(code||'').trim().toUpperCase()]||null;}};",
  "const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();",
  "const parsed=parse.call(context,'Discard a [R], [W], and [L] Energy from this Pokémon.');",
  "assert.deepEqual(parsed,{discardEnergyTypes:['Fire','Water','Lightning']},'Lugia ex typed Energy parser');",
  "const discard=new Function('return ({'+method('discardSpecificEnergyTypes')+'}).discardSpecificEnergyTypes;')();",
  "const logs=[];const inst={energies:['Fire','Water','Lightning','Psychic','Fire']};",
  "const removed=discard.call({log(message){logs.push(message);}},inst,parsed.discardEnergyTypes,'ルギアex');",
  "assert.deepEqual(removed,['Fire','Water','Lightning']);",
  "assert.deepEqual(inst.energies,['Psychic','Fire'],'preserve unrelated and duplicate Energy');",
  "assert.deepEqual(logs,['ルギアexのワザ効果：炎・水・雷エネルギーをトラッシュ。']);",
  "const partial={energies:['Fire','Psychic']};",
  "assert.deepEqual(discard.call({log(){}},partial,parsed.discardEnergyTypes,'ルギアex'),['Fire']);",
  "assert.deepEqual(partial.energies,['Psychic']);",
  "const attack=method('attack',nl+'      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');",
  "assert.ok(attack.includes('this.discardSpecificEnergyTypes(s.active,ge.discardEnergyTypes,getCardDisplayName(attC))'),'attack resolver executes typed discard');",
  "console.log('Lugia ex typed Energy discard regression passed for A4-149 and A4b-289.');"
].join(String.fromCharCode(10))+String.fromCharCode(10);
fs.writeFileSync(path.join(root,'tests','battle-typed-energy-discard-regression.js'),testLines,'utf8');
console.log('Applied typed Energy discard parser/resolver and added regression.');
