const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^Take a random Energy from among \\[G\\], \\[R\\], \\[W\\], \\[L\\], \\[P\\], \\[F\\], \\[D\\], and \\[M\\] Energy from your Energy Zone and attach it to 1 of your Benched (?:Pokémon|Pokemon)$/i.test(t))return {attachEnergyFromZone:1,attachEnergyRandomType:true,attachEnergyRandomTypes:['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal'],attachEnergyTarget:'bench'};\n";
const ATTACH_BLOCK = [
"        if(ge.attachEnergyFromZone>0){",
"          const energyType=ge.attachEnergyType;",
"          const hasEnergyType=Array.isArray(s.energyTypes)&&s.energyTypes.includes(energyType);",
"          const targets=ge.attachEnergyTarget==='multiBench'",
"            ? (choice?.targetSide==='self'?(choice.benches||[]).map(index=>s.bench[index]).filter(Boolean):[])",
"            : [ge.attachEnergyTarget==='bench'?(choice&&choice.bench>=0?s.bench[choice.bench]:null):s.active].filter(Boolean);",
"          if(hasEnergyType&&energyType&&targets.length){",
"            for(const target of targets){",
"              if(ge.attachEnergyPokemonType&&CARD_MAP[target.cardId]?.type!==ge.attachEnergyPokemonType)continue;",
"              if(ge.attachEnergyPokemonStage&&CARD_MAP[target.cardId]?.stage!==ge.attachEnergyPokemonStage)continue;",
"              for(let n=0;n<Number(ge.attachEnergyFromZone);n++){target.energies.push(energyType);this.nightmareAura(side,target,energyType);}",
"              this.log('ワザの効果で'+getCardDisplayName(CARD_MAP[target.cardId])+'に'+(TYPE_META[energyType]?.code||energyType)+'エネルギーを'+Number(ge.attachEnergyFromZone)+'個つけた！');",
"            }",
"          }else if(side==='player'&&!hasEnergyType)ui.toast('このエネルギーはエネルギーゾーンにありません');",
"        }"
].join('\n');
const ATTACH_REPLACEMENT = [
"        if(ge.attachEnergyFromZone>0){",
"          const availableEnergyTypes=Array.isArray(s.energyTypes)",
"            ?s.energyTypes.filter(type=>ge.attachEnergyRandomType",
"              ?Array.isArray(ge.attachEnergyRandomTypes)&&ge.attachEnergyRandomTypes.includes(type)",
"              :type===ge.attachEnergyType)",
"            :[];",
"          const energyType=ge.attachEnergyRandomType&&availableEnergyTypes.length",
"            ?availableEnergyTypes[Math.floor(Math.random()*availableEnergyTypes.length)]",
"            :ge.attachEnergyType;",
"          const hasEnergyType=!!energyType&&Array.isArray(s.energyTypes)&&s.energyTypes.includes(energyType);",
"          const targets=ge.attachEnergyTarget==='multiBench'",
"            ? (choice?.targetSide==='self'?(choice.benches||[]).map(index=>s.bench[index]).filter(Boolean):[])",
"            : [ge.attachEnergyTarget==='bench'?(choice&&choice.bench>=0?s.bench[choice.bench]:null):s.active].filter(Boolean);",
"          if(hasEnergyType&&energyType&&targets.length){",
"            for(const target of targets){",
"              if(ge.attachEnergyPokemonType&&CARD_MAP[target.cardId]?.type!==ge.attachEnergyPokemonType)continue;",
"              if(ge.attachEnergyPokemonStage&&CARD_MAP[target.cardId]?.stage!==ge.attachEnergyPokemonStage)continue;",
"              for(let n=0;n<Number(ge.attachEnergyFromZone);n++){target.energies.push(energyType);this.nightmareAura(side,target,energyType);}",
"              this.log('ワザの効果で'+getCardDisplayName(CARD_MAP[target.cardId])+'に'+(TYPE_META[energyType]?.code||energyType)+'エネルギーを'+Number(ge.attachEnergyFromZone)+'個つけた！');",
"            }",
"          }else if(side==='player'&&!hasEnergyType&&!ge.attachEnergyRandomType)ui.toast('このエネルギーはエネルギーゾーンにありません');",
"        }"
].join('\n');

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchRandomEnergyAttachment(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,ATTACH_BLOCK,ATTACH_REPLACEMENT,'Energy Zone attachment resolution');
  return patched;
}
