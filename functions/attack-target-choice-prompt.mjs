const PATCH_MARKER = '/* attack target choice prompt preservation patch v1 */';
const ATTACK_STATUS_ANCHOR = '        choice={...(choice||{}),attackStatusResolved:true};';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.replace(needle, replacement);
}

const TARGET_SELECTION_GUARDS = [
  [
    "if(pickKind==='ownBench'&&atk.genericEffect?.attachEnergyTarget==='multiBench'&&!choice){",
    "if(pickKind==='ownBench'&&atk.genericEffect?.attachEnergyTarget==='multiBench'&&!hasExplicitAttackChoice){"
  ],
  [
    "if(pickKind==='oppBench'&&multiBenchTargetCount>1&&!choice){",
    "if(pickKind==='oppBench'&&multiBenchTargetCount>1&&!hasExplicitAttackChoice){"
  ],
  [
    // battle-attack-state.mjs rewrites this one guard before this patch runs.
    "if(pickKind==='oppPokemon'&&!choice?.targetZone){",
    "if(pickKind==='oppPokemon'&&!hasExplicitAttackChoice){"
  ],
  [
    "if(pickKind==='ownPokemon'&&!choice){",
    "if(pickKind==='ownPokemon'&&!hasExplicitAttackChoice){"
  ],
  [
    "if(pickKind&&pickKind!=='oppPokemon'&&pickKind!=='ownPokemon'&&!choice){",
    "if(pickKind&&pickKind!=='oppPokemon'&&pickKind!=='ownPokemon'&&!hasExplicitAttackChoice){"
  ]
];

export function patchAttackTargetChoicePrompt(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    ATTACK_STATUS_ANCHOR,
    '        ' + PATCH_MARKER + '\n' +
      "        const hasExplicitAttackChoice=!!choice&&Object.keys(choice).some(key=>key!=='attackStatusResolved');\n" +
      ATTACK_STATUS_ANCHOR,
    'attack status / target choice separation'
  );

  for (const [needle, replacement] of TARGET_SELECTION_GUARDS) {
    patched = replaceExactlyOnce(
      patched,
      needle,
      replacement,
      'own multi-Bench Energy selection'
    );
  }
  patched = replaceExactlyOnce(
    patched,
    "if(pickKind==='ownBench'&&atk.genericEffect?.attachEnergyTarget==='multiBench'&&!hasExplicitAttackChoice){",
    "if(pickKind==='ownBench'&&atk.genericEffect?.attachEnergyTarget==='bench'&&!hasExplicitAttackChoice){\n          const candidates=s.bench.map((inst,index)=>({inst,index})).filter(item=>\n            (!atk.genericEffect?.attachEnergyPokemonType||CARD_MAP[item.inst.cardId]?.type===atk.genericEffect.attachEnergyPokemonType)&&\n            (!atk.genericEffect?.attachEnergyPokemonStage||CARD_MAP[item.inst.cardId]?.stage===atk.genericEffect.attachEnergyPokemonStage));\n          if(!candidates.length){\n            choice={...(choice||{}),bench:-1};\n            if(side==='player')ui.toast('ベンチに対象となるたねポケモンがいません');\n          }else if(side==='player'){\n            this.pendingAttackChoice={session:this.sessionId,side,atkIdx,copiedAttackIdx,choice};\n            this.actionLocked=true;\n            const html=candidates.map(({inst,index})=>'<div onclick=\"battle.resolveAttackChoice('+index+');ui.closeSelectModal();\" class=\"p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-black text-slate-700 mt-1\">HP '+inst.hp+'/'+inst.maxHp+'・エネ'+inst.energies.length+'</span></div>').join('');\n            const attackLabel=getCardDisplayAttackName(CARD_MAP[s.active.cardId],atk,isGenomeHack?copiedAttackIdx:atkIdx);\n            this.render();\n            ui.openSelectModal(attackLabel+'：エネルギーをつけるベンチのたねポケモンを選択',html,true);\n            return;\n          }else{\n            choice={...(choice||{}),bench:candidates[0].index};\n          }\n        }\n\n        if(pickKind==='ownBench'&&atk.genericEffect?.attachEnergyTarget==='multiBench'&&!hasExplicitAttackChoice){",
    'single-Bench Energy Zone target selection'
  );
  return patched;
}

export { PATCH_MARKER };
