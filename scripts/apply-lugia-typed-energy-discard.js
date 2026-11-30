'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const html = fs.readFileSync(indexPath, 'utf8');

const parserNeedle = String.raw\`        if((m=t.match(/^Discard (?:a|1|(\\d+)) random Energy from this (?:Pokémon|Pokemon)$/i))) return {discardRandomEnergyCount:Number(m[1]||1)};\`;
assert.equal(html.split(parserNeedle).length - 1, 1, 'expected one generic random-energy discard parser');
const parserPatch = String.raw\`        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);
        if(typedEnergyDiscardMatch){
          const discardEnergyTypes=typedEnergyDiscardMatch.slice(1).map(type=>this.energyEffectType(type));
          if(discardEnergyTypes.every(Boolean))return {discardEnergyTypes};
        }
\`;
const nextHtml = html.replace(parserNeedle, parserPatch + parserNeedle);

const attackSignature = '\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {';
assert.equal(nextHtml.split(attackSignature).length - 1, 1, 'expected one attack resolver');
const helper = String.raw\`      discardSpecificEnergyTypes(inst, energyTypes, sourceName) {
        if(!inst||!Array.isArray(inst.energies)||!Array.isArray(energyTypes)||!energyTypes.length)return [];
        const removed=[];
        for(const energyType of energyTypes){
          const index=inst.energies.indexOf(energyType);
          if(index<0)continue;
          removed.push(inst.energies.splice(index,1)[0]);
        }
        if(removed.length){
          const labels={Grass:'草',Fire:'炎',Water:'水',Lightning:'雷',Psychic:'超',Fighting:'闘',Darkness:'悪',Metal:'鋼',Colorless:'無色',Dragon:'ドラゴン'};
          this.log(\`${sourceName}のワザ効果：\${removed.map(type=>labels[type]||type).join('・')}エネルギーをトラッシュ。\`);
        }
        return removed;
      },

\`;
const attackInsert = nextHtml.indexOf(attackSignature);
const withHelper = nextHtml.slice(0, attackInsert) + '\n' + helper + nextHtml.slice(attackInsert);

const effectNeedle = '        if(ge.discardEnergy){';
assert.equal(withHelper.split(effectNeedle).length - 1, 1, 'expected one attack Energy discard block');
const effectPatch = '        if(ge.discardEnergyTypes?.length)this.discardSpecificEnergyTypes(s.active,ge.discardEnergyTypes,getCardDisplayName(attC));\n';
const finalHtml = withHelper.replace(effectNeedle, effectPatch + effectNeedle);

const parserMethodStart = finalHtml.indexOf('\n      parseGenericEffect(');
const parserMethodEnd = finalHtml.indexOf('\n      },', parserMethodStart);
assert.ok(parserMethodStart>=0&&parserMethodEnd>parserMethodStart,'patched parser syntax region exists');
const attackStart = finalHtml.indexOf(attackSignature);
const attackEnd = finalHtml.indexOf('\n      },', attackStart);
assert.ok(attackStart>=0&&attackEnd>attackStart,'patched attack resolver syntax region exists');
fs.writeFileSync(indexPath, finalHtml, 'utf8');

const test = String.raw\`'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name,signature){
  const start=html.indexOf(signature||('\\n      '+name+'('));
  assert.ok(start>=0,'missing method '+name);
  const end=html.indexOf('\\n      },',start);
  assert.ok(end>start,'missing method end '+name);
  return html.slice(start,end+8);
}
const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parserContext={
  energyMap,
  energyEffectType(code){return energyMap[String(code||'').trim().toUpperCase()]||null;}
};
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const effectText='Discard a [R], [W], and [L] Energy from this Pokémon.';
const parsed=parse.call(parserContext,effectText);
assert.deepEqual(parsed,{discardEnergyTypes:['Fire','Water','Lightning']},
  'Lugia ex typed Energy discard should parse one Fire, Water, and Lightning Energy');

const discard=new Function('return ({'+method('discardSpecificEnergyTypes')+'}).discardSpecificEnergyTypes;')();
const logs=[];
const inst={energies:['Fire','Water','Lightning','Psychic','Fire']};
const removed=discard.call({log(message){logs.push(message);}},inst,parsed.discardEnergyTypes,'ルギアex');
assert.deepEqual(removed,['Fire','Water','Lightning']);
assert.deepEqual(inst.energies,['Psychic','Fire'],
  'discard one of each named Energy type and preserve unrelated/extra Energy');
assert.equal(logs.length,1);
assert.equal(logs[0],'ルギアexのワザ効果：炎・水・雷エネルギーをトラッシュ。');

const partial={energies:['Fire','Psychic']};
const partialRemoved=discard.call({log(){}},partial,parsed.discardEnergyTypes,'ルギアex');
assert.deepEqual(partialRemoved,['Fire'],'only present named Energy is removed');
assert.deepEqual(partial.energies,['Psychic']);

const attack=method('attack','\\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
assert.match(attack,/ge\\.discardEnergyTypes\\?\\.length\\)this\\.discardSpecificEnergyTypes\\(s\\.active,ge\\.discardEnergyTypes,getCardDisplayName\\(attC\\)\\)/,
  'attack resolution must execute typed Energy discard effects');
assert.match(html,/discardSpecificEnergyTypes\\(inst, energyTypes, sourceName\\)/,
  'Battle engine must expose the typed Energy discard resolver');

console.log('Lugia ex typed Energy discard regression passed for A4-149 and A4b-289.');
\`;
fs.writeFileSync(path.join(root,'tests','battle-typed-energy-discard-regression.js'),test,'utf8');
console.log('Patched parser and attack resolver; added typed Energy discard regression.');
