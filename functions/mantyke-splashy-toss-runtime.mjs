const MARKER = "/* Mantyke Splashy Toss runtime fallback patch v2 */";

export function resolveMantykeSplashyTossAttack(card, attack, attackIndex) {
  if (!card || !attack || Number(attackIndex) !== 0) return attack;

  const knownPrints = new Set(['A4A-023', 'A4A-105', 'B2-210']);
  const cardIds = [card.catalogKey, card.id]
    .map(value => String(value || '').replace(/_/g, '-').toUpperCase())
    .filter(Boolean);
  const isMantykePrint = cardIds.some(value =>
    knownPrints.has(value) || [...knownPrints].some(printId => value.endsWith('-' + printId))
  );
  if (!isMantykePrint) return attack;

  const attackNames = [attack.name, attack.jpName]
    .map(value => String(value || '').trim().toLowerCase())
    .filter(Boolean);
  const isSplashyToss = attackNames.length === 0 ||
    attackNames.some(name => name === 'splashy toss' || name === 'ざぶざぶトス');
  if (!isSplashyToss) return attack;

  return {
    ...attack,
    damage: 0,
    damageLabel: '',
    unsupportedEffect: false,
    genericEffect: {
      ...(attack.genericEffect || {}),
      attachEnergyFromZone: 1,
      attachEnergyType: 'Water',
      attachEnergyTarget: 'bench',
      attachEnergyPokemonStage: 'Basic',
      attachEnergyPokemonType: null,
      mantykeSplashyTossRuntime: true
    }
  };
}

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error("Expected one " + label + " anchor; found " + count + ".");
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

export function patchMantykeSplashyTossRuntime(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(MARKER)) return html;

  const inlineHelper =
    '        ' + MARKER + '\n' +
    '        const resolveMantykeSplashyTossAttack = ' +
    resolveMantykeSplashyTossAttack.toString() + ';\n' +
    '        let atk = resolveMantykeSplashyTossAttack(attC, declaredAtk, atkIdx);';

  let patched = replaceExactlyOnce(
    html,
    'let atk = declaredAtk;',
    inlineHelper,
    'Mantyke Splashy Toss attack normalization'
  );

  const pickKindLine = "        const pickKind = genericOpponentPokemonDamage>0 ? 'oppPokemon' : genericSelfPokemonDamageTarget>0 ? 'ownPokemon' : (atk.fx === 'bench_snipe30' || genericBenchDamage>0) ? 'oppBench' : (atk.fx === 'metal_turbo' || atk.genericEffect?.switchSelf || atk.genericEffect?.selfBenchDamageTarget>0 || atk.genericEffect?.attachEnergyTarget==='bench' || atk.genericEffect?.attachEnergyTarget==='multiBench' || atk.genericEffect?.moveEnergyToBench) ? 'ownBench' : null;";
  const mantykeTargetDispatch = [
    pickKindLine,
    "        if(atk.genericEffect?.mantykeSplashyTossRuntime===true&&!Object.prototype.hasOwnProperty.call(choice||{},'bench')){",
    "          const eligibleMantykeTargets=s.bench.map((inst,index)=>({inst,index})).filter(item=>CARD_MAP[item.inst.cardId]?.stage==='Basic');",
    "          if(!eligibleMantykeTargets.length){",
    "            choice={...(choice||{}),bench:-1};",
    "            if(side==='player')ui.toast('ベンチに対象となるたねポケモンがいません');",
    "          }else if(side==='player'){",
    "            this.pendingAttackChoice={session:this.sessionId,side,atkIdx,copiedAttackIdx,choice};",
    "            this.actionLocked=true;",
    "            const mantykeTargetHtml=eligibleMantykeTargets.map(({inst,index})=>'<div onclick=\"battle.resolveAttackChoice('+index+');ui.closeSelectModal();\" class=\"p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-black text-slate-700 mt-1\">HP '+inst.hp+'/'+inst.maxHp+'・エネ'+inst.energies.length+'</span></div>').join('');",
    "            this.render();",
    "            ui.openSelectModal('ざぶざぶトス：エネルギーをつけるベンチのたねポケモンを選択',mantykeTargetHtml,true);",
    "            return;",
    "          }else{",
    "            choice={...(choice||{}),bench:eligibleMantykeTargets[0].index};",
    "          }",
    "        }"
  ].join("\n");
  patched = replaceExactlyOnce(
    patched,
    pickKindLine,
    mantykeTargetDispatch,
    'Mantyke Basic Bench target dispatch'
  );

  return patched;
}

export { MARKER };
