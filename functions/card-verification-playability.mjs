const PATCH_MARKER = "/* card verification and playability separation v1 */";
const TICK = String.fromCharCode(96);

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

function replaceRegexExactlyOnce(source, pattern, replacement, label) {
  const matches = source.match(pattern) || [];
  if (matches.length !== 1) {
    const statusMarkerCount = (source.match(/card\\.dataVerified/g) || []).length;
    const japaneseWarningCount = (source.match(/カード情報は未照合です/g) || []).length;
    throw new Error("Expected one " + label + " pattern; found " + matches.length +
      " (dataVerified markers: " + statusMarkerCount + ", Japanese warning markers: " + japaneseWarningCount + ").");
  }
  return source.replace(pattern, replacement);
}

function patchMethod(html, startMarker, endMarker, replacements, label) {
  const start = html.indexOf(startMarker);
  if (start < 0) throw new Error("Could not find " + label + " method.");
  const end = html.indexOf(endMarker, start);
  if (end < 0) throw new Error("Could not find end of " + label + " method.");
  let method = html.slice(start, end);
  for (const [needle, replacement, name] of replacements) {
    method = replaceExactlyOnce(method, needle, replacement, label + " " + name);
  }
  return html.slice(0, start) + method + html.slice(end);
}

const VERIFIED_BADGE = '<div class="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-[10px] font-bold text-emerald-900">カードの基本情報・ワザ・特性を参照データと収録番号単位で照合済み（非公式データ）</div>';
const MISMATCH_BADGE = '<div class="rounded-xl border border-amber-200 bg-amber-50 p-2 text-[10px] font-bold text-amber-900">参照データと不一致の項目があります。${card.dataVerificationIssues?.length ? \'確認項目: \'+escapeHtml(card.dataVerificationIssues.join(\'、\')) : \'\'}</div>';
const INCOMPLETE_BADGE = '<div class="rounded-xl border border-amber-100 bg-amber-50 p-2 text-[10px] font-bold text-amber-900">カード詳細に未補完の項目があります。${card.dataVerificationIssues?.length ? \'確認項目: \'+escapeHtml(card.dataVerificationIssues.join(\'、\')) : \'\'}</div>';
const NOT_VERIFIED_BADGE = '<div class="rounded-xl border border-slate-200 bg-slate-50 p-2 text-[10px] font-bold text-slate-700">日本語カード詳細との照合情報がありません（対戦登録可否とは別判定です）。</div>';

const ORIGINAL_VERIFICATION_BADGE =
  "${card.dataVerified === true ? " + TICK + VERIFIED_BADGE + TICK +
  " : " + TICK +
  '<div class="rounded-xl border border-amber-200 bg-amber-50 p-2 text-[10px] font-bold text-amber-900">カード情報は未照合です。${card.dataVerificationIssues?.length ? \'確認項目: \'+escapeHtml(card.dataVerificationIssues.join(\'、\')) : \'\'}</div>' +
  TICK + "}";
const UPDATED_VERIFICATION_BADGE =
  "${card.dataVerificationStatus === 'verified' ? " + TICK + VERIFIED_BADGE + TICK +
  " : card.dataVerificationStatus === 'mismatch' ? " + TICK + MISMATCH_BADGE + TICK +
  " : card.dataVerificationStatus === 'incomplete' ? " + TICK + INCOMPLETE_BADGE + TICK +
  " : card.dataVerificationStatus === 'not-verified' ? " + TICK + NOT_VERIFIED_BADGE + TICK +
  " : ''}";

const ORIGINAL_VERIFICATION_COVERAGE =
  "${card.dataVerified === true && card.dataVerificationCoverage?.length ? " + TICK +
  '<div class="text-[9px] text-slate-500">${escapeHtml(card.dataVerificationCoverage.join(\'。\'))}。ゲーム効果データは参照元の内容を使用しています。</div>' +
  TICK + " : ''}";
const UPDATED_VERIFICATION_COVERAGE =
  "${card.dataVerificationCoverage?.length ? " + TICK +
  '<div class="text-[9px] text-slate-500">参照データの補足: ${escapeHtml(card.dataVerificationCoverage.join(\'。\'))}。</div>' +
  TICK + " : ''}";

function patchMethodsBatch(html, tasks) {
  const edits = tasks.map(task => {
    const start = html.indexOf(task.startMarker);
    if (start < 0) throw new Error("Could not find " + task.label + " method.");
    const end = html.indexOf(task.endMarker, start);
    if (end < 0) throw new Error("Could not find end of " + task.label + " method.");
    let method = html.slice(start, end);
    for (const [needle, replacement, name] of task.replacements) {
      method = replaceExactlyOnce(method, needle, replacement, task.label + " " + name);
    }
    return {start, end, method, label:task.label};
  }).sort((a,b)=>a.start-b.start);

  let cursor = 0;
  const parts = [];
  for (const edit of edits) {
    if (edit.start < cursor) throw new Error("Overlapping method patch ranges at " + edit.label + ".");
    parts.push(html.slice(cursor, edit.start), edit.method);
    cursor = edit.end;
  }
  parts.push(html.slice(cursor));
  return parts.join("");
}

export function patchCardVerificationPlayability(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;

  const loadSetStart = html.includes("      async loadSet(setCode, wantCollection=false, loadGameplay=true) {")
    ? "      async loadSet(setCode, wantCollection=false, loadGameplay=true) {"
    : "      async loadSet(setCode, wantCollection=false) {";
  let patched = patchMethodsBatch(html, [
    {
      startMarker: "function applySupplementalCardData(card,enDetail,japaneseDetail,sourceAttacks,sourceAbility,sourceText) {",
      endMarker: "\n    // Only unlock supplemental Pokémon",
      label: "Japanese card verification",
      replacements: [
        [
          "const own=/\\byour\\s+(?:(?:Active|Benched)\\s+(?:\\[[A-Za-z]+\\]\\s*)?)?(?:Pokémon|Pokemon)\\b/i.test(targetText);\n          const opponent=/\\b(?:your\\s+)?opponent['’]s\\s+(?:(?:Active|Benched)\\s+(?:\\[[A-Za-z]+\\]\\s*)?)?(?:Pokémon|Pokemon)\\b/i.test(targetText);",
          "const eitherSide=/\\beither\\s+yours\\s+or\\s+your\\s+opponent['’]s\\b/i.test(targetText);\n          const own=eitherSide||/\\byour\\s+(?:(?:Active|Benched)\\s+(?:(?:Basic|Stage [12])\\s+)?(?:\\[[A-Za-z]+\\]\\s*)?)?(?:Pokémon|Pokemon)\\b/i.test(targetText);\n          const opponent=eitherSide||/\\b(?:your\\s+)?opponent['’]s\\s+(?:(?:Active|Benched)\\s+(?:(?:Basic|Stage [12])\\s+)?(?:\\[[A-Za-z]+\\]\\s*)?)?(?:Pokémon|Pokemon)\\b/i.test(targetText);",
          "recognize English text that explicitly selects either player's Pokémon"
        ],
        [
          "const own=/自分の(?:(?:ベンチ|バトル場|バトル)(?:にいる|の)?)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン/.test(targetText);\n        const opponent=/相手の(?:(?:ベンチ|バトル場|バトル)(?:にいる|の)?)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン/.test(targetText);",
          "if(/おたがいのポケモン/.test(targetText))return 'both';\n        const implicitOwnBench=/(?:ベンチの|ベンチにいる)[^。！？]{0,12}ポケモン/.test(targetText)&&!/(?:相手の|相手側の)ベンチ/.test(targetText);\n        const own=implicitOwnBench||/自分の(?:(?:ベンチ|バトル場|バトル)(?:にいる|の)?)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン/.test(targetText);\n        const opponent=/相手の(?:(?:ベンチ|バトル場|バトル)(?:にいる|の)?)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン/.test(targetText);",
          "recognize the Japanese wording for both players' Pokémon"
        ],
        [
          "if(/\\b(?:Benched\\s+(?:\\[[A-Za-z]+\\]\\s*)?(?:Pokémon|Pokemon)|(?:Pokémon|Pokemon) on (?:your|the opponent's) Bench)\\b/i.test(text))return 'bench';",
          "if(/\\b(?:Benched\\s+(?:(?:Basic|Stage [12])\\s+)?(?:\\[[A-Za-z]+\\]\\s*)?(?:Pokémon|Pokemon)|(?:Pokémon|Pokemon) on (?:your|the opponent's) Bench)\\b/i.test(text))return 'bench';",
          "recognize English Basic and evolved Pokémon as Bench targets"
        ],
        [
          "if(/(?:相手|自分)のベンチ(?:にいる|の)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン|ベンチの(?:相手の|自分の)?(?:草|炎|水|雷|超|闘|悪|鋼|無|竜)?ポケモン|ベンチポケモン/.test(text))return 'bench';",
          "if(/(?:相手|自分)のベンチ(?:にいる|の)?[^。！？]{0,12}ポケモン|ベンチの(?:相手の|自分の)?[^。！？]{0,12}ポケモン|ベンチポケモン/.test(text))return 'bench';",
          "recognize Japanese evolution-stage words such as たね in Bench targets"
        ],
        [
          "if(/相手のポケモン1匹/.test(jpText)&&/\\b1 of your opponent['’]s Pokémon\\b/i.test(enText)){const jpTargetIndex=jpNumbers.indexOf('1');if(jpTargetIndex>=0)jpNumbers.splice(jpTargetIndex,1);const enTargetIndex=enNumbers.indexOf('1');if(enTargetIndex>=0)enNumbers.splice(enTargetIndex,1);} if(/ランダムに1個トラッシュ/.test(jpText)&&/\\bdiscard a random Energy\\b/i.test(enText))enNumbers.unshift('1'); if(/エネルギーを1個/.test(jpText)&&/\\b(?:a|an)\\s+\\[[A-Za-z]+\\]\\s*Energy\\b/i.test(enText))enNumbers.unshift('1'); if(/コインを1回(?:投げ|なげ)/.test(jpText)&&/\\bflip a coin\\b/i.test(enText)){const coinIndex=jpNumbers.indexOf('1');if(coinIndex>=0)jpNumbers.splice(coinIndex,1);}",
          "if(/相手のポケモン1匹/.test(jpText)&&/\\b1 of your opponent['’]s Pokémon\\b/i.test(enText)){const jpTargetIndex=jpNumbers.indexOf('1');if(jpTargetIndex>=0)jpNumbers.splice(jpTargetIndex,1);const enTargetIndex=enNumbers.indexOf('1');if(enTargetIndex>=0)enNumbers.splice(enTargetIndex,1);} if(/相手のポケモンがランダムに\\d+回選ばれ/.test(jpText)&&/\\b1 of your opponent['’]s Pokémon is chosen at random \\d+ times?\\b/i.test(enText)){const enTargetIndex=enNumbers.indexOf('1');if(enTargetIndex>=0)enNumbers.splice(enTargetIndex,1);} if(/このポケモン以外の、おたがいのポケモン/.test(jpText)&&/\\b1 other Pokémon \\(either yours or your opponent['’]s\\)/i.test(enText)){const enTargetIndex=enNumbers.indexOf('1');if(enTargetIndex>=0)enNumbers.splice(enTargetIndex,1);} if(/ランダムに1個トラッシュ/.test(jpText)&&/\\bdiscard a random Energy\\b/i.test(enText))enNumbers.unshift('1'); if(/エネルギーを1個/.test(jpText)&&/\\b(?:a|an)\\s+\\[[A-Za-z]+\\]\\s*Energy\\b/i.test(enText))enNumbers.unshift('1'); if(/コインを1回(?:投げ|なげ)/.test(jpText)&&/\\bflip a coin\\b/i.test(enText)){const coinIndex=jpNumbers.indexOf('1');if(coinIndex>=0)jpNumbers.splice(coinIndex,1);}",
          "normalize random-hit attack target count separately from hit count"
        ],
        [
          "if(/エネルギーを1個/.test(jpText)&&/\\b(?:a|an)\\s+\\[[A-Za-z]+\\]\\s*Energy\\b/i.test(enText))enNumbers.unshift('1');",
          "if(/エネルギーを1個/.test(jpText)&&/\\b(?:a|an)\\s+\\[[A-Za-z]+\\]\\s*Energy\\b/i.test(enText))enNumbers.unshift('1'); if(/ベンチのたねポケモン/.test(jpText)&&/\\b1 of your Benched Basic (?:Pokémon|Pokemon)\\b/i.test(enText)){const enTargetIndex=enNumbers.indexOf('1');if(enTargetIndex>=0)enNumbers.splice(enTargetIndex,1);}",
          "treat the Japanese singular Bench noun as the same single target stated explicitly in English"
        ],
        [
          "if(hasJapaneseAttackList||canCheckJapaneseEffects){",
          "if(hasJapaneseAttackList){",
          "Japanese attack-list completeness must be checked only when a Japanese attack list exists"
        ],
        [
          "if(!normalText(jaAbilityText)) conflicts.push('特性効果文');",
          "if(!normalText(jaAbilityText)) missing.push('特性効果文');",
          "missing Japanese Ability text must not be treated as a gameplay contradiction"
        ],
        [
          "      if(japaneseDetail&&jp.cardEffectAvailable!==true) coverage.push('日本語効果文は参照データに未登録の項目あり');",
          "      if(japaneseDetail&&enDetail.category==='Pokemon'&&((sourceAbility&&(jpAbilities.length!==1||!normalText(jaAbilityText)))||normalText(sourceText))&&jp.cardEffectAvailable!==true) coverage.push('日本語効果文は参照データに未登録の項目あり');",
          "do not flag Pokémon with no separate Ability or card-level effect text"
        ],
        [
          "      card.dataVerificationIssues=[...new Set([...missing,...conflicts])];\n      card.dataVerified=card.dataVerificationIssues.length===0;\n      card.dataVerificationCoverage=[...new Set(coverage)];",
          "      card.dataVerificationMissingFields=[...new Set(missing)];\n      card.dataVerificationConflicts=[...new Set(conflicts)];\n      card.dataVerificationIssues=[...new Set([...card.dataVerificationMissingFields,...card.dataVerificationConflicts])];\n      card.dataVerificationCoverage=[...new Set(coverage)];\n      " + PATCH_MARKER + "\n      card.dataVerificationStatus=!japaneseDetail?'not-verified':conflicts.length?'mismatch':(missing.length||coverage.length)?'incomplete':'verified';\n      card.dataVerified=card.dataVerificationStatus==='verified';",
          "separate missing fields, true conflicts, and overall verification status"
        ],
        [
          "card.japaneseEffectDataVerified=canCheckJapaneseEffects&&conflicts.length===0&&missing.length===0;",
          "card.japaneseEffectDataVerified=canCheckJapaneseEffects&&conflicts.length===0&&missing.length===0&&coverage.length===0;",
          "only report Japanese effects verified when no Japanese coverage gaps remain"
        ],
        [
          "if(a?.damage!=null&&source?.damageLabel!=null&&normalizedDamage(a.damage)!==normalizedDamage(source.damageLabel)) conflicts.push('ワザダメージ'+(i+1));",
          "if(a?.damage!=null&&String(source?.damageLabel??'').trim()!==''&&normalizedDamage(a.damage)!==normalizedDamage(source.damageLabel)) conflicts.push('ワザダメージ'+(i+1));",
          "do not compare a missing fixed-damage field for attacks whose damage is in the effect text"
        ],
        [
          " {label:'効果種類:山札に戻す',ja:/山札に(?:戻|もど)/,en:/\\b(?:shuffle|put)\\b[\\s\\S]{0,100}\\bdeck\\b/i},",
          " {label:'効果種類:山札に戻す',ja:/山札に(?:戻|もど)/,en:/\\b(?:shuffle(?:s|d|ing)?|put(?:s|ting)?)\\b[\\s\\S]{0,100}\\bdeck\\b/i},",
          "recognize inflected English shuffle and put verbs for Trainer effect comparison"
        ],
        [
          "        {label:'発動条件:きぜつ',ja:/きぜつしたとき|きぜつするとき/,en:/\\bknocked out\\b/i}",
          "        {label:'発動条件:きぜつ',ja:/きぜつした(?:とき|なら)|きぜつするとき/,en:/knocked out/i}",
          "recognize the Japanese conditional Knocked Out wording used by Rampardos"
        ],
        [
          ": text.replace(/相手のポケモンからワザのダメージを受けた/g,'');",
          ": text.replace(/[「」『』]/g,'').replace(/相手のポケモンからワザのダメージを受けた/g,'');",
          "normalize Japanese quote marks around Pokémon names before comparing effect targets"
        ]
      ]
    },
    {
      startMarker: "      attacksFrom(game) {",
      endMarker: "\n      async fetchShard(",
      label: "supplemental attack parser",
      replacements: [[
        "          return { name:String(a.name), cost:this.parseCost(a.cost), damage:Number(match?.[0] || 0), damageLabel, text, genericEffect, unsupportedEffect };",
        "          const rawCost=String(a.cost??'');\n          const costComplete=rawCost==='0'||(rawCost.length>0&&[...rawCost].every(symbol=>!!this.energyMap[symbol]));\n          return { name:String(a.name), cost:this.parseCost(a.cost), costComplete, damage:Number(match?.[0] || 0), damageLabel, text, genericEffect, unsupportedEffect };",
        "retain whether every attack Energy-cost symbol was parsed"
      ]]
    },
    {
      startMarker: "      parseGenericEffect(text) {",
      endMarker: "      parseGenericAbility(",
      label: "generic attack Energy-discard parser",
      replacements: [[
        "        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);",
        "        const typedEnergyDiscardPairMatch=t.match(/^Discard (?:a|1) \\[([A-Za-z]+)\\] and (?:a|1) \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);\n        if(typedEnergyDiscardPairMatch){\n          const discardEnergyTypes=typedEnergyDiscardPairMatch.slice(1).map(type=>this.energyEffectType(type));\n          if(discardEnergyTypes.every(Boolean))return {discardEnergyTypes};\n        }\n        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);",
        "support two specified Energy types discarded by Dragonite's Dragon Wave"
      ]]
    },
    {
      startMarker: "function canUnlockSupplementalPokemon(card,category,enDetail,attacks,ability,text,subtype2) {",
      endMarker: "\n    // Reuse an already-implemented Trainer effect",
      label: "supplemental Pokémon playability",
      replacements: [
        [
          "      if(category!=='Pokemon'||card?.dataVerified!==true||enDetail?.gameplayFieldsComplete!==true) return false;",
          "      if(category!=='Pokemon'||enDetail?.gameplayFieldsComplete!==true) return false;\n      if(!Array.isArray(card?.dataVerificationConflicts)||card.dataVerificationConflicts.length) return false;",
          "separate gameplay eligibility from Japanese-detail completeness"
        ],
        [
          "      if(!attacks.every(attack=>attack&&String(attack.name||'').trim()&&Array.isArray(attack.cost)&&!attack.unsupportedEffect)) return false;",
          "      if(!attacks.every(attack=>attack&&String(attack.name||'').trim()&&attack.costComplete===true&&Array.isArray(attack.cost)&&!attack.unsupportedEffect&&(String(attack.damageLabel??'').trim()||attack.genericEffect))) return false;",
          "require parsed attack cost and a damage value or implemented effect"
        ],
        [
          "      if(ability&&!ability.genericEffect) return false;",
          "      if(ability&&(!String(ability.name||'').trim()||!String(ability.text||'').trim()||!ability.genericEffect)) return false;",
          "require a complete, implemented Ability when one exists"
        ]
      ]
    },
    {
      startMarker: loadSetStart,
      endMarker: "\n      async loadAllGameplay()",
      label: "supplemental set loader",
      replacements: [
        [
          "                card.dataVerificationIssues=[...new Set([...(card.dataVerificationIssues||[]),...(playablePeer.dataVerificationIssues||[])])];\n                card.dataVerified=!!card.dataVerified&&!!playablePeer.dataVerified&&card.dataVerificationIssues.length===0;",
          "                // Verification belongs to this exact print; do not inherit a peer print's missing fields or status.\n                card.dataVerified=card.dataVerificationStatus==='verified';",
          "keep reprint verification scoped to its own print ID"
        ],
        [
          "const rawWeakness=String(g.weakness||'').trim(); const normalizedWeakness=!rawWeakness||rawWeakness.toLowerCase()==='none'?'None':(this.typeMap[rawWeakness]||rawWeakness); const gameplayFieldsComplete=category==='Pokemon'&&!!this.typeMap[g.subtype]&&!!stageMap[g.stage]&&Number(g.health)>0&&!!rawWeakness&&g.retreat!=null&&g.retreat!=='';",
          "const rawWeakness=String(g.weakness||'').trim(); const japanesePrintDetail=JAPANESE_CARD_DETAILS[record.key]||null; const verifiedNoWeakness=!!(japanesePrintDetail?.identityVerified===true&&Object.prototype.hasOwnProperty.call(japanesePrintDetail,'weaknessText')&&(japanesePrintDetail.weaknessText===null||String(japanesePrintDetail.weaknessText).trim()==='—')); const normalizedWeakness=!rawWeakness||rawWeakness.toLowerCase()==='none'?'None':(this.typeMap[rawWeakness]||rawWeakness); const gameplayFieldsComplete=category==='Pokemon'&&!!this.typeMap[g.subtype]&&!!stageMap[g.stage]&&Number(g.health)>0&&(!!rawWeakness||verifiedNoWeakness)&&g.retreat!=null&&g.retreat!=='';",
          "allow only exact-print verified no-Weakness Pokémon through gameplay completeness"
        ],
        [
          "const newRecords=[];",
          "const trainerEffectIds={'A2a-072':'t_kai','A2a-087':'t_kai','A2b-069':'t_iono','A2b-088':'t_iono','B2a-089':'t_iono','B2a-106':'t_iono','A4b-340':'t_iono','A4b-341':'t_iono','A4b-330':'t_kai','A4b-331':'t_kai','A4b-342':'t_a4_hikari','A4b-343':'t_a4_hikari','A4b-344':'t_a4_mars','A4b-345':'t_a4_mars','A4b-346':'t_a4_leaf','A4b-347':'t_a4_leaf','A4b-310':'t_a4_elemental_switch','A4b-311':'t_a4_elemental_switch','A4b-332':'t_a4_kotone','A4b-333':'t_a4_kotone','A4b-336':'t_a4_silver','A4b-337':'t_a4_silver','A4b-338':'t_sabrina','A4b-339':'t_sabrina','A4b-314':'t_rare_candy','A4b-315':'t_rare_candy','A4b-379':'t_rare_candy','A3-149':'t_ilima','A3-191':'t_ilima','A2-147':'t_giant_cape','A4b-320':'t_giant_cape','A4b-321':'t_giant_cape','A4-151':'t_a4_elemental_switch','A4-152':'t_a4_squirtle_sprinkler','A4-153':'t_a4_steel_apron','A4-154':'t_a4_dark_pendant','A4-155':'t_a4_rescue_scarf','A4-156':'t_a4_itsuki','A4-157':'t_a4_kotone','A4-158':'t_a4_silver','A4-159':'t_a4_fisherman','A4-160':'t_a4_mikan','A4-161':'t_a4_mountain_man','A4-196':'t_a4_itsuki','A4-197':'t_a4_kotone','A4-198':'t_a4_silver','A4-199':'t_a4_fisherman','A4-200':'t_a4_mikan','A4-201':'t_a4_mountain_man','A4a-067':'t_a4a_water_boat','A4a-068':'t_a4a_memory_light','A4a-069':'t_a4a_akane','A4a-070':'t_a4a_traveling_merchant','A4a-071':'t_a4a_morty','A4a-083':'t_a4a_akane','A4a-084':'t_a4a_traveling_merchant','A4a-085':'t_a4a_morty'};\n          const newRecords=[];",
          "register explicitly mapped Trainer effects and the Giant Cape Tool for exact Japanese prints"
        ],
        [
          "              }else if(playablePokemon && !unlockedDeckNr.has(gameNumber)){",
          "              }else if(category==='Trainer'&&card&&trainerEffectIds[record.key]){\n                card.category='Trainer';card.subType=subtype;card.playableEffectCardId=trainerEffectIds[record.key];card.collectionOnly=false;card.detailStatus='available';if(gameNumber)unlockedDeckNr.add(gameNumber);\n              }else if(playablePokemon && !unlockedDeckNr.has(gameNumber)){",
          "unlock only Trainer prints with explicit matching runtime handlers"
        ],
        [
          "            if(!g) continue;",
          "            if(!g){\n              const printDetail=JAPANESE_CARD_DETAILS[record.key]||card?.jpDetail||null;\n              const printFingerprint=getJapanesePrintGameplayFingerprint(printDetail);\n              const playablePeer=printFingerprint?CARDS.find(candidate=>candidate!==card&&candidate.category==='Pokemon'&&candidate.collectionOnly===false&&candidate.deckBuilderNr!=null&&getJapanesePrintGameplayFingerprint(candidate.jpDetail)===printFingerprint):null;\n              if(playablePeer&&card) inheritPlayablePokemonReprint(card,playablePeer);\n              continue;\n            }",
          "reuse fully matching verified Japanese print data when a gameplay shard omits an alternate print"
        ]
      ]
    },
    {
      startMarker: "      openCardModal(card, actionsHtml = '', dmgPreviewList = null, fieldStatusHtml = '') {",
      endMarker: "\n      closeCardModal()",
      label: "selected card detail gameplay loading",
      replacements: [[
        "      openCardModal(card, actionsHtml = '', dmgPreviewList = null, fieldStatusHtml = '') {\n        const ownedCnt",
        "      openCardModal(card, actionsHtml = '', dmgPreviewList = null, fieldStatusHtml = '') {\n        if(card?.collectionOnly&&card.category==='Pokemon'){\n          const setCode=String(card.setCode||card.sourceSet||'').toLowerCase();\n          if(setCode&&!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(setCode)){\n            if(!card._gameplayLookupPending){\n              card._gameplayLookupPending=true;\n              const requestedCardId=String(card.id);\n              ui.toast('対戦データを確認しています…');\n              CARD_DATA_SUPPLEMENT.loadSet(setCode,false,true).then(()=>{\n                delete card._gameplayLookupPending;\n                const refreshedCard=CARD_MAP[requestedCardId]||card;\n                ui.openCardModal(refreshedCard,actionsHtml,dmgPreviewList,fieldStatusHtml);\n              }).catch(error=>{\n                delete card._gameplayLookupPending;\n                console.warn('[Pokepoke DX] card detail gameplay lookup failed:',setCode,error);\n                ui.toast('カードの対戦データを取得できませんでした。時間をおいてもう一度お試しください');\n              });\n            }\n            return;\n          }\n        }\n        const ownedCnt",
        "load the selected Pokémon set before displaying the modal's unsupported-effect state"
      ]]
    },
    {
      startMarker: "      addCard(id) {",
      endMarker: "\n      removeCard(id)",
      label: "deck builder selected-card gameplay loading",
      replacements: [
        [
          "      addCard(id) {",
          "      async addCard(id) {",
          "wait for selected-card gameplay loading"
        ],
        [
          "        const c = CARD_MAP[id];",
          "        let c = CARD_MAP[id];",
          "refresh selected card after its gameplay shard resolves"
        ],
        [
          "        if (c.collectionOnly) { ui.toast('このカードは対戦用データ未登録のためデッキに入れられません'); return; }",
          "        if(c.collectionOnly){\n          const setCode=String(c.setCode||c.sourceSet||'').toLowerCase();\n          if(setCode&&!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(setCode)){\n            ui.toast('カードの対戦データを確認しています…');\n            try{await CARD_DATA_SUPPLEMENT.loadSet(setCode,false);c=CARD_MAP[id]||c;}\n            catch(error){console.warn('[Pokepoke DX] selected card gameplay lookup failed:',setCode,error);ui.toast('カードの対戦データを取得できませんでした。再読み込み後にもう一度お試しください');return;}\n          }\n        }\n        if(c.collectionOnly){ui.toast('このカードは対戦用データ未登録のためデッキに入れられません');this.render();return;}",
          "load the exact card set before treating a still-loading card as unsupported"
        ]
      ]
    },
    {
      startMarker: "      render() {\n        const collectionPanel = document.getElementById('collection-progress-panel');",
      endMarker: "\n    };\n\n    /* ==================== 11. 豪華Canvas VFXエンジン ==================== */",
      label: "owned collection-only Pokémon awaiting gameplay data",
      replacements: [[
        "const filtered = CARDS.filter(c => (this.viewMode === 'dex' || !c.collectionOnly) && (this.filter === 'ALL' || c.category === this.filter) && (!q || \`\${getCardDisplayName(c)} \${c.jpName||''}\`.toLowerCase().includes(q)));",
        "const filtered = CARDS.filter(c => { const setCode=String(c.setCode||c.sourceSet||'').toLowerCase(); const owned=Number(accountMgr.data?.collection?.[c.id]||0)>0; const gameplayPending=!!setCode&&!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(setCode); const availableInBuild=!c.collectionOnly||(owned&&gameplayPending); return (this.viewMode === 'dex' || availableInBuild) && (this.filter === 'ALL' || c.category === this.filter) && (!q || \`\${getCardDisplayName(c)} \${c.jpName||''}\`.toLowerCase().includes(q)); });",
        "show an owned collection-only Pokémon while its gameplay shard is still pending"
      ]]
    },
    {
      startMarker: "      async loadAllGameplay(){",
      endMarker: "\n      async loadAllCollection()",
      label: "supplemental gameplay batch loader",
      replacements: [[
        "        const codes=this.sourceCodes.filter(c=>!this.gameplayLoaded.has(c));\n        for(let i=0;i<codes.length;i+=4) await Promise.all(codes.slice(i,i+4).map(code=>this.loadSet(code,false)));",
        "        const codes=this.sourceCodes.filter(c=>!this.gameplayLoaded.has(c));\n        const failures=[];\n        for(let i=0;i<codes.length;i+=4){\n          await Promise.all(codes.slice(i,i+4).map(async code=>{\n            try{await this.loadSet(code,false);}\n            catch(error){failures.push({code,message:String(error?.message||error)});console.warn('Supplemental gameplay shard failed:',code,error);}\n          }));\n        }\n        this.lastGameplayLoadFailures=failures;\n        return {loaded:[...this.gameplayLoaded],failures};",
        "continue loading other expansion sets when one gameplay shard fails"
      ]]
    }
  ]);
  const reprintHelpers="function getJapanesePrintGameplayFingerprint(detail) {\n  if(!detail||detail.identityVerified!==true||!Array.isArray(detail.attacks)||!detail.attacks.length||\n    !Array.isArray(detail.abilities)||!Object.prototype.hasOwnProperty.call(detail,'weaknessText')||detail.weaknessText===undefined||\n    !(Number(detail.hp)>0)||!String(detail.nameJa||'').trim()||!String(detail.typeJa||'').trim()||\n    !String(detail.stageJa||'').trim()||detail.retreatCost==null||!Number.isFinite(Number(detail.retreatCost)))return '';\n  const clean=value=>String(value??'').normalize('NFKC').replace(/[\\s\\u3000]+/g,' ').trim();\n  const attacks=detail.attacks.map(attack=>{\n    if(!attack||!String(attack.name||'').trim()||attack.damage==null||\n      !attack.cost||typeof attack.cost!=='object'||Array.isArray(attack.cost))return null;\n    return {\n      name:clean(attack.name),damage:clean(attack.damage),effect:clean(attack.effect||''),\n      cost:Object.entries(attack.cost).map(([type,count])=>[clean(type),Number(count)||0]).sort((a,b)=>a[0].localeCompare(b[0]))\n    };\n  });\n  if(attacks.some(attack=>!attack))return '';\n  const abilities=detail.abilities.map(ability=>({\n    name:clean(ability?.name||''),effect:clean(ability?.effect||ability?.text||'')\n  }));\n  if(abilities.some(ability=>!ability.name||!ability.effect))return '';\n  return JSON.stringify({\n    name:clean(detail.nameJa),hp:Number(detail.hp),type:clean(detail.typeJa),stage:clean(detail.stageJa),\n    weakness:detail.weaknessText==null?null:clean(detail.weaknessText),retreat:Number(detail.retreatCost),\n    attacks,abilities,cardEffectAvailable:detail.cardEffectAvailable===true,\n    cardEffectText:clean(detail.cardEffectText||'')\n  });\n}\n\nfunction inheritPlayablePokemonReprint(card,playablePeer) {\n  if(!card||!playablePeer||card===playablePeer||card.category!=='Pokemon'||\n    playablePeer.category!=='Pokemon'||playablePeer.collectionOnly!==false||\n    !getJapanesePrintGameplayFingerprint(card.jpDetail)||\n    getJapanesePrintGameplayFingerprint(card.jpDetail)!==getJapanesePrintGameplayFingerprint(playablePeer.jpDetail)||\n    playablePeer.deckBuilderNr==null||!Array.isArray(playablePeer.attacks)||!playablePeer.attacks.length||\n    playablePeer.attacks.some(attack=>!attack||attack.unsupportedEffect||attack.costComplete!==true))return false;\n  for(const field of ['category','stage','evolvesFrom','type','hp','weakness','retreat','isEx','pointValue','mega','deckBuilderNr','dataVerificationStatus','dataVerified','japaneseEffectDataVerified','dataSourceLabel']){\n    card[field]=playablePeer[field];\n  }\n  card.attacks=playablePeer.attacks.map(attack=>({...attack,cost:Array.isArray(attack.cost)?[...attack.cost]:[]}));\n  card.ability=playablePeer.ability?{...playablePeer.ability}:null;\n  card.text=playablePeer.text||'';\n  card.collectionOnly=false;\n  card.detailStatus=playablePeer.detailStatus||'available';\n  for(const field of ['dataVerificationMissingFields','dataVerificationConflicts','dataVerificationIssues','dataVerificationCoverage']){\n    card[field]=Array.isArray(playablePeer[field])?[...playablePeer[field]]:[];\n  }\n  card.gameplayReusedFromPrint=playablePeer.catalogKey||playablePeer.id||'';\n  return true;\n}\n\n";
  patched=replaceExactlyOnce(patched,
    "function canUnlockSupplementalPokemon(card,category,enDetail,attacks,ability,text,subtype2) {",
    reprintHelpers+"function canUnlockSupplementalPokemon(card,category,enDetail,attacks,ability,text,subtype2) {",
    "verified Japanese alternate-print gameplay helpers");
  const originalGameplayLoadNotice = "CARD_DATA_SUPPLEMENT.loadAllGameplay().then(()=>{this._supplementLoading=false;this.render();ui.toast('固定ダメージ・対応済み簡易効果の追加ポケモンをデッキに使えるようにしました');}).catch(()=>{this._supplementLoading=false;ui.toast('追加データ取得に失敗。既存カードは引き続き使用できます');});";
  const updatedGameplayLoadNotice = "CARD_DATA_SUPPLEMENT.loadAllGameplay().then(result=>{this._supplementLoading=false;this.render();if(result?.failures?.length){ui.toast('追加カードの対戦データを一部読み込めませんでした（'+result.failures.length+'セット）。他のセットは次回再試行します');}else{ui.toast('固定ダメージ・対応済み簡易効果の追加ポケモンをデッキに使えるようにしました');}}).catch(()=>{this._supplementLoading=false;ui.toast('追加データ取得に失敗。既存カードは引き続き使用できます');});";
  patched = replaceExactlyOnce(patched, originalGameplayLoadNotice, updatedGameplayLoadNotice,
    "report partial supplemental gameplay loading");

  // Match the actual template-expression structure rather than the entire localized
  // HTML snippet; spacing and cosmetic class changes must not disable the patch.
  const verificationBadgePattern = new RegExp(
    "\\$\\{\\s*card\\.dataVerified\\s*===\\s*true\\s*\\?\\s*\\u0060[^\\u0060]*\\u0060\\s*:\\s*\\u0060[^\\u0060]*カード情報は未照合です[^\\u0060]*\\u0060\\s*\\}", "g");
  patched = replaceRegexExactlyOnce(patched, verificationBadgePattern, UPDATED_VERIFICATION_BADGE,
    "three-state card verification badge");
  const verificationCoveragePattern = new RegExp(
    "\\$\\{\\s*card\\.dataVerified\\s*===\\s*true\\s*&&\\s*card\\.dataVerificationCoverage\\?\\.length\\s*\\?\\s*\\u0060[^\\u0060]*\\u0060\\s*:\\s*''\\s*\\}", "g");
  patched = replaceRegexExactlyOnce(patched, verificationCoveragePattern, UPDATED_VERIFICATION_COVERAGE,
    "show verification coverage even when the card is incomplete");

  return patched;
}

export { PATCH_MARKER };
