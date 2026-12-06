const MARKER = "/* Moltres ex three-coin Bench Energy distribution patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

export function patchMoltresThreeCoinEnergyDistribution(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const coinPatchMarker = "        /* Coin-gated Energy Zone attachment patch v1 */";
  const parserRule = [
    "        const moltresDanceMatch=t.match(/^Flip 3 coins\\. Take an amount of \\[([A-Za-z]+)\\] Energy from your Energy Zone equal to the number of heads and attach it to your Benched \\[([A-Za-z]+)\\] (?:Pokémon|Pokemon) in any way you like$/i);",
    "        if(moltresDanceMatch){",
    "          const energyType=energyTypeFromText(moltresDanceMatch[1]);",
    "          const targetType=energyTypeFromText(moltresDanceMatch[2]);",
    "          if(energyType&&energyType===targetType)return {coinCount:3,coinAttachEnergyDistributionFromZonePerHeads:true,attachEnergyType:energyType,attachEnergyPokemonType:targetType};",
    "        }",
    "        " + MARKER
  ].join("\n");
  patched = replaceExactlyOnce(patched, coinPatchMarker, parserRule,
    "coin Energy attachment parser marker");

  const coinGateAnchor = "||coinEffect.coinAttachEnergyFromZoneOnHeads){";
  patched = replaceExactlyOnce(patched, coinGateAnchor,
    "||coinEffect.coinAttachEnergyFromZoneOnHeads||coinEffect.coinAttachEnergyDistributionFromZonePerHeads){",
    "three-coin Energy attachment trigger");

  const coinRollAnchor = "          if(coinEffect.coinUntilTails){";
  patched = replaceExactlyOnce(patched, coinRollAnchor, [
    "          if(coinEffect.coinAttachEnergyDistributionFromZonePerHeads&&Number.isInteger(choice?.moltresCoinHeads)){",
    "            coinHeads=Math.max(0,Math.min(3,Number(choice.moltresCoinHeads)));",
    "            coinRolls=3;",
    "          }else if(coinEffect.coinUntilTails){"
  ].join("\n"), "coin roll replay guard");

  const backtick = String.fromCharCode(96);
  // Victory Star can move the same coin log to a different indentation level.
  // Match the actual statement independent of whitespace, but require exactly one.
  const coinLogPattern = /^([ \\t]*)if\\(coinRolls>0\\)this\\.log\\(`コイントス！オモテ\\$\\{coinHeads\\}回／\\$\\{coinRolls\\}回。`\\);$/gm;
  const coinLogMatches = [...patched.matchAll(coinLogPattern)];
  if (coinLogMatches.length !== 1) {
    throw new Error(\"Expected one coin result log; found \" + coinLogMatches.length + \".\");
  }
  const coinLogReplacement = \"if(coinRolls>0&&!choice?.moltresCoinsAlreadyLogged)this.log(\" + backtick +
    \"コイントス！オモテ\\${coinHeads}回／\\${coinRolls}回。\" + backtick + \");\";
  patched = patched.replace(coinLogPattern, (_match, indent) => indent + coinLogReplacement);

  const allocationUi = [
    "        if(coinEffect.coinAttachEnergyDistributionFromZonePerHeads&&!Array.isArray(choice?.moltresEnergyDistribution)){",
    "          const candidates=s.bench.map((inst,index)=>({inst,index})).filter(item=>CARD_MAP[item.inst.cardId]?.type===coinEffect.attachEnergyPokemonType);",
    "          const heads=Math.max(0,Math.min(3,Number(coinHeads)||0));",
    "          if(heads>0&&candidates.length&&side==='player'){",
    "            const pendingChoice={...(choice||{}),moltresCoinHeads:heads,moltresCoinsAlreadyLogged:true};",
    "            this.pendingAttackChoice={session:this.sessionId,side,atkIdx,copiedAttackIdx,coinEnergyDistribution:true,coinHeads:heads,choice:pendingChoice};",
    "            this.actionLocked=true;",
    "            const html=candidates.map(item=>'<label class=\"p-3 rounded-xl border bg-orange-50 flex items-center gap-3\"><span class=\"flex-1 text-sm font-bold\">'+escapeHtml(getCardDisplayName(CARD_MAP[item.inst.cardId]))+'</span>'+ui.renderMiniCard(item.inst.cardId)+'<input type=\"number\" min=\"0\" max=\"'+heads+'\" step=\"1\" value=\"0\" data-moltres-energy-count=\"'+item.index+'\" class=\"w-16 p-2 rounded-lg border text-center font-black\" /></label>').join('');",
    "            this.render();",
    "            ui.openSelectModal('れっかのまい：炎エネルギー'+heads+'個をベンチに配分','<div class=\"grid gap-2\">'+html+'</div><p class=\"text-xs text-slate-600 mt-2\">コインのオモテ'+heads+'回分を、ベンチの炎ポケモンに自由に配分してください</p><button class=\"w-full mt-3 p-3 rounded-xl bg-orange-600 text-white font-black\" onclick=\"battle.resolveMoltresEnergyDistributionChoice();\">配分を確定</button>',true);",
    "            return;",
    "          }",
    "          if(heads>0&&candidates.length&&side!=='player'){",
    "            choice={...(choice||{}),moltresCoinHeads:heads,moltresCoinsAlreadyLogged:true,moltresEnergyDistribution:[{bench:candidates[0].index,count:heads}]};",
    "          }else{",
    "            choice={...(choice||{}),moltresCoinHeads:heads,moltresCoinsAlreadyLogged:true,moltresEnergyDistribution:[]};",
    "          }",
    "        }",
    ""
  ].join("\n");
  const afterCoinAnchor = "        if(!isGenomeHack && String(atk.name||'').toLowerCase()==='sweets relay'){";
  patched = replaceExactlyOnce(patched, afterCoinAnchor, allocationUi + afterCoinAnchor,
    "Moltres Energy allocation modal");

  const resolver = [
    "      resolveMoltresEnergyDistributionChoice() {",
    "        const pending=this.pendingAttackChoice;",
    "        if(!pending||pending.session!==this.sessionId||!pending.coinEnergyDistribution)return;",
    "        const board=pending.side==='player'?this.p:this.o;",
    "        const inputs=[...document.querySelectorAll('input[data-moltres-energy-count]')];",
    "        const allocations=[];",
    "        let total=0;",
    "        for(const input of inputs){",
    "          const bench=Number(input.getAttribute('data-moltres-energy-count'));",
    "          const count=Number(input.value);",
    "          if(!Number.isInteger(bench)||bench<0||bench>=board.bench.length||CARD_MAP[board.bench[bench]?.cardId]?.type!=='Fire'||!Number.isInteger(count)||count<0||count>Number(pending.coinHeads)){",
    "            ui.toast('ベンチと炎エネルギーの配分を確認してください');",
    "            return;",
    "          }",
    "          if(count>0)allocations.push({bench,count});",
    "          total+=count;",
    "        }",
    "        if(total!==Number(pending.coinHeads)){",
    "          ui.toast('炎エネルギーを合計'+pending.coinHeads+'個配分してください');",
    "          return;",
    "        }",
    "        this.pendingAttackChoice=null;",
    "        this.actionLocked=false;",
    "        this.render();",
    "        ui.closeSelectModal();",
    "        this.attack(pending.side,pending.atkIdx,pending.copiedAttackIdx,{...(pending.choice||{}),moltresEnergyDistribution:allocations});",
    "      },",
    ""
  ].join("\n");
  patched = replaceExactlyOnce(patched, "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    resolver + "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    "Moltres Energy distribution resolver");

  const effectAnchor = "        if(ge.attachEnergyFromZone>0&&this.shouldApplyCoinEnergyAttachment(ge,coinHeads)){";
  const attachEffect = [
    "        if(ge.coinAttachEnergyDistributionFromZonePerHeads&&Array.isArray(choice?.moltresEnergyDistribution)){",
    "          const energyType=ge.attachEnergyType||'Fire';",
    "          const hasEnergyType=Array.isArray(s.energyTypes)&&s.energyTypes.includes(energyType);",
    "          const heads=Math.max(0,Math.min(3,Number(choice.moltresCoinHeads)||0));",
    "          const allocations=choice.moltresEnergyDistribution;",
    "          const total=allocations.reduce((sum,item)=>sum+Math.max(0,Number(item.count)||0),0);",
    "          if(total===heads&&hasEnergyType){",
    "            for(const allocation of allocations){",
    "              const target=s.bench[Number(allocation.bench)];",
    "              const count=Math.max(0,Math.floor(Number(allocation.count)||0));",
    "              if(!target||CARD_MAP[target.cardId]?.type!==ge.attachEnergyPokemonType)continue;",
    "              for(let n=0;n<count;n++){target.energies.push(energyType);this.nightmareAura(side,target,energyType);}",
    "              if(count)this.log('れっかのまい！'+getCardDisplayName(CARD_MAP[target.cardId])+'に炎エネルギーを'+count+'個つけた！');",
    "            }",
    "          }else if(side==='player'&&!hasEnergyType){",
    "            ui.toast('炎エネルギーがエネルギーゾーンにありません');",
    "          }",
    "        }",
    effectAnchor
  ].join("\n");
  patched = replaceExactlyOnce(patched, effectAnchor, attachEffect,
    "Moltres Energy allocation effect");

  return patched;
}

export { MARKER };
