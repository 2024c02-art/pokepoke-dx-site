const PATCH_MARKER = '/* Skull Fossil / Cranidos gameplay runtime patch v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

const FOSSIL_HELPERS = `    function isSkullFossilCard(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card || card.category !== 'Trainer') return false;
      return String(card.catalogKey || '') === 'A2-144' ||
        (String(card.sourceSet || card.setCode || '').toUpperCase() === 'A2' &&
          String(card.collectorNumber || '') === '144') ||
        String(card.sourceNameEN || card.enDetail?.name || '').trim().toLowerCase() === 'skull fossil';
    }
    function isBasicPokemonOrSkullFossil(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      return !!card && (isSkullFossilCard(card) ||
        (card.category === 'Pokemon' && card.stage === 'Basic'));
    }
    function configureSkullFossilCard(card, source = null) {
      if (!isSkullFossilCard(card)) return false;
      card.category = 'Trainer';
      card.subType = 'Fossil';
      card.type = 'Colorless';
      card.stage = 'Basic';
      card.hp = 40;
      card.weakness = 'None';
      card.retreat = 0;
      card.attacks = [];
      card.ability = null;
      card.isEx = false;
      card.pointValue = 1;
      card.deckBuilderNr = Number(source?.deckBuilderNr) || Number(card.deckBuilderNr) || 1000026;
      card.sourceNameEN = 'Skull Fossil';
      card.collectionOnly = false;
      card.detailStatus = 'available';
      card.text = String(card.jpDetail?.cardEffectText || card.text || '');
      return true;
    }
    function canUnlockSkullFossil(card, category, enDetail, sourceText) {
      const japanese = card?.jpDetail || {};
      const english = String(sourceText || '');
      const japaneseText = String(japanese.cardEffectText || '');
      return isSkullFossilCard(card) && category === 'Trainer' &&
        String(enDetail?.name || '').trim().toLowerCase() === 'skull fossil' &&
        Number(enDetail?.hp) === 40 &&
        /40-HP Basic \\[ C \\] Pokémon/i.test(english) &&
        /may discard this card from play/i.test(english) &&
        /can't retreat/i.test(english) &&
        japanese.identityVerified === true &&
        japanese.nameJa === 'ずがいの化石' &&
        /HP40/.test(japaneseText) &&
        /トラッシュしてよい/.test(japaneseText) &&
        /にげるができない/.test(japaneseText);
    }

`;

export function patchSkullFossilRuntime(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = html;
  patched = replaceExactlyOnce(
    patched,
    '    function getDeckCardIdentity(cardOrId) {',
    FOSSIL_HELPERS + '    function getDeckCardIdentity(cardOrId) {',
    'Skull Fossil identity and gameplay helpers'
  );

  patched = replaceExactlyOnce(
    patched,
    `        detailEffectAvailable: !!detail?.cardEffectAvailable
      };
      CARDS.push(card);`,
    `        detailEffectAvailable: !!detail?.cardEffectAvailable
      };
      // A2-144 is a Trainer card that is played as a 40-HP Basic Colorless Pokémon.
      if (record.key === 'A2-144' && detail?.identityVerified === true &&
          detail?.nameJa === 'ずがいの化石' && /HP40/.test(String(detail.cardEffectText || '')) &&
          /トラッシュしてよい/.test(String(detail.cardEffectText || '')) &&
          /にげるができない/.test(String(detail.cardEffectText || ''))) {
        configureSkullFossilCard(card, { deckBuilderNr: 1000026 });
      }
      CARDS.push(card);`,
    'initial A2-144 card catalogue entry'
  );

  patched = replaceExactlyOnce(
    patched,
    `            const trainerSubtype=String(g.subtype||'');
            const subtype=/Supporter/i.test(trainerSubtype)?'Supporter':/Tool|Pokémon Tool/i.test(trainerSubtype)?'Tool':/Fossil/i.test(trainerSubtype)?'Fossil':'Item';`,
    `            const trainerSubtype=String(g.subtype||'');
            const fossilPrint=isSkullFossilCard(card)||/fossil/i.test(String(g.name||''))||/化石/.test(String(JAPANESE_CARD_DETAILS[record.key]?.nameJa||record.name||''));
            const subtype=fossilPrint?'Fossil':(/Supporter/i.test(trainerSubtype)?'Supporter':/Tool|Pokémon Tool/i.test(trainerSubtype)?'Tool':/Fossil/i.test(trainerSubtype)?'Fossil':'Item');`,
    'supplemental Fossil Trainer subtype detection'
  );

  patched = replaceExactlyOnce(
    patched,
    `              applySupplementalCardData(card,enDetail,JAPANESE_CARD_DETAILS[record.key]||null,attacks,ability,text);
              if(col && record.rarity){card.rarity=record.rarity;card.catalogRarity=record.rarity;card.rarityEstimated=!!record.rarityEstimated;}`,
    `              applySupplementalCardData(card,enDetail,JAPANESE_CARD_DETAILS[record.key]||null,attacks,ability,text);
              const playableFossil=canUnlockSkullFossil(card,category,enDetail,text);
              if(playableFossil) configureSkullFossilCard(card,enDetail);
              if(col && record.rarity){card.rarity=record.rarity;card.catalogRarity=record.rarity;card.rarityEstimated=!!record.rarityEstimated;}`,
    'verified Skull Fossil supplemental gameplay record'
  );

  patched = replaceExactlyOnce(
    patched,
    "              }else if(playablePokemon && !unlockedDeckNr.has(gameNumber)){",
    "              }else if(playableFossil){\n                configureSkullFossilCard(card,enDetail);\n                card.collectionOnly=false;\n                card.detailStatus='available';\n                if(gameNumber) unlockedDeckNr.add(gameNumber);\n              }else if(playablePokemon && !unlockedDeckNr.has(gameNumber)){",
    'Skull Fossil battle-playability unlock branch'
  );

  patched = replaceExactlyOnce(
    patched,
    '    function getDeckCardIdentity(cardOrId) {',
    '    ' + PATCH_MARKER + '\n    function getDeckCardIdentity(cardOrId) {',
    'Skull Fossil patch marker'
  );

  // The first helper insertion moved the original anchor. Keep the marker adjacent
  // to the helpers while preserving a single, stable marker for idempotency.
  patched = patched.replace(FOSSIL_HELPERS + '    ' + PATCH_MARKER + '\n    function getDeckCardIdentity(cardOrId) {',
    '    ' + PATCH_MARKER + '\n' + FOSSIL_HELPERS + '    function getDeckCardIdentity(cardOrId) {');

  patched = replaceExactlyOnce(
    patched,
    "          if (hand.some(id => CARD_MAP[id].category === 'Pokemon' && CARD_MAP[id].stage === 'Basic')) break;",
    "          if (hand.some(id => isBasicPokemonOrSkullFossil(id))) break;",
    'initial-hand Basic Pokémon / Fossil check'
  );
  patched = replaceExactlyOnce(
    patched,
    "          const bIdx = hand.findIndex(id => CARD_MAP[id].category === 'Pokemon' && CARD_MAP[id].stage === 'Basic');",
    "          const bIdx = hand.findIndex(id => isBasicPokemonOrSkullFossil(id));",
    'CPU initial Active Basic Pokémon / Fossil selection'
  );
  patched = replaceExactlyOnce(
    patched,
    "            if (CARD_MAP[hand[i]].category === 'Pokemon' && CARD_MAP[hand[i]].stage === 'Basic') {",
    "            if (isBasicPokemonOrSkullFossil(hand[i])) {",
    'CPU initial Bench Basic Pokémon / Fossil placement'
  );

  const fossilIdentityExpression = "!!b && (String(b.catalogKey||'') === 'A2-144' || (String(b.sourceSet||b.setCode||'').toUpperCase() === 'A2' && String(b.collectorNumber||'') === '144') || String(b.sourceNameEN||b.enDetail?.name||'').trim().toLowerCase() === 'skull fossil')";
  const createInstWithIdentity = "        return { cardId, instanceId: String(this.sessionId) + ':' + String(++this.pokemonInstanceSequence), hp: b.hp, maxHp: b.hp, energies: [], tool: null, turnPlayed, movedToActiveTurn: null,";
  const createInstBase = '        return { cardId, hp: b.hp, maxHp: b.hp, energies: [], tool: null, turnPlayed, movedToActiveTurn: null,';
  const hasStableInstanceId = patched.includes(createInstWithIdentity);
  const createInstAnchor = hasStableInstanceId ? createInstWithIdentity : createInstBase;
  const createInstReplacement = hasStableInstanceId
    ? "        const fossil = " + fossilIdentityExpression + ";\\n        return { cardId, instanceId: String(this.sessionId) + ':' + String(++this.pokemonInstanceSequence), hp: fossil ? 40 : b.hp, maxHp: fossil ? 40 : b.hp, energies: [], tool: null, turnPlayed, movedToActiveTurn: null,"
    : "        const fossil = " + fossilIdentityExpression + ";\\n        return { cardId, hp: fossil ? 40 : b.hp, maxHp: fossil ? 40 : b.hp, energies: [], tool: null, turnPlayed, movedToActiveTurn: null,";
  patched = replaceExactlyOnce(patched, createInstAnchor, createInstReplacement,
    '40 HP Skull Fossil battle instance');
  patched = replaceExactlyOnce(
    patched,
    'retreatBlockedUntilTurn: 0, attackBlockedUntilTurn: 0,',
    'retreatBlockedUntilTurn: fossil ? 100000 : 0, attackBlockedUntilTurn: 0,',
    'permanent Skull Fossil retreat lock'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const card = typeof inst.cardId === 'string' ? CARD_MAP[inst.cardId] : null;\n        if (!card || card.category !== 'Pokemon') return null;",
    "        const card = typeof inst.cardId === 'string' ? CARD_MAP[inst.cardId] : null;\n        if (!card || (card.category !== 'Pokemon' && !isSkullFossilCard(card))) return null;",
    'P2P remote board validation for Skull Fossil Pokémon instances'
  );

  patched = replaceExactlyOnce(
    patched,
    "        if (this.phase === 'setup') return c.category === 'Pokemon' && c.stage === 'Basic' && (!this.p.active || this.p.bench.length < 3);",
    "        if (this.phase === 'setup') return isBasicPokemonOrSkullFossil(c) && (!this.p.active || this.p.bench.length < 3);",
    'setup Fossil placement eligibility'
  );
  patched = replaceExactlyOnce(
    patched,
    "          if(c.subType==='Tool')return !![this.p.active,...this.p.bench].some(inst=>inst&&!inst.tool);",
    "          if(isSkullFossilCard(c))return this.p.bench.length<3;\n          if(c.subType==='Tool')return !![this.p.active,...this.p.bench].some(inst=>inst&&!inst.tool);",
    'playable Skull Fossil Item eligibility'
  );

  patched = replaceExactlyOnce(
    patched,
    "          if (c.category !== 'Pokemon' || c.stage !== 'Basic') { ui.toast('バトル開始前は「たねポケモン」のみ配置できます！'); return; }",
    "          if (!isBasicPokemonOrSkullFossil(c)) { ui.toast('バトル開始前は「たねポケモン」または化石のみ配置できます！'); return; }",
    'setup hand placement Fossil allowance'
  );
  patched = replaceExactlyOnce(
    patched,
    `        if (this.currentSide !== 'player') return;

        if (c.category === 'Pokemon') {`,
    `        if (this.currentSide !== 'player') return;

        if (isSkullFossilCard(c)) {
          if (this.p.bench.length >= 3) { ui.toast('ベンチは最大3枠までです'); return; }
          this.p.hand.splice(idx, 1);
          const placed = this.createInst(id, this.turn);
          this.p.bench.push(placed);
          sound.draw(); battleVfx.triggerBurst('player');
          this.log('ずがいの化石をHP40の無色ポケモンとしてベンチに出した！');
          this.render();
          if (this.isOnlineP2P) this.syncToPeer(false);
          return;
        }

        if (c.category === 'Pokemon') {`,
    'playing Skull Fossil from hand as a Pokémon'
  );

  patched = replaceExactlyOnce(
    patched,
    `          if (this.p.currentEnergy) {
            act += `,
    `          if (isSkullFossilCard(c)) {
            act += \`<button onclick="battle.discardFossil('player','\${z}',\${i});ui.closeCardModal();" class="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-black">化石をトラッシュする</button>\`;
          }
          if (this.p.currentEnergy) {
            act += `,
    'field Fossil self-discard action'
  );

  patched = replaceExactlyOnce(
    patched,
    '      inspectDiscard(side) {',
    `      discardFossil(side, z, i, benchIndex = null) {
        if (this.over || this.actionLocked || this.phase !== 'play' || this.currentSide !== side || side !== 'player') return false;
        const board = this.p;
        const inst = z === 'active' ? board.active : board.bench[Number(i)];
        if (!inst || !isSkullFossilCard(inst.cardId)) return false;

        if (z === 'active') {
          if (!board.bench.length) {
            ui.toast('バトル場の化石をトラッシュするには、ベンチにポケモンが必要です');
            return false;
          }
          if (benchIndex === null && board.bench.length > 1) {
            this.actionLocked = true;
            const html = board.bench.map((pokemon, bi) =>
              \`<div onclick="battle.actionLocked=false;battle.discardFossil('player','active',0,\${bi});ui.closeSelectModal();" class="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center">\${ui.renderMiniCard(pokemon.cardId)}<span class="text-xs font-black text-sky-700 mt-1">バトル場に出して化石をトラッシュ</span></div>\`
            ).join('');
            ui.openSelectModal('化石をトラッシュした後、バトル場に出すポケモンを選択', html, true);
            return true;
          }
          const targetIndex = Number(benchIndex ?? 0);
          if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= board.bench.length) {
            this.actionLocked = false;
            return false;
          }
          const replacement = board.bench.splice(targetIndex, 1)[0];
          board.active = replacement;
          board.active.movedToActiveTurn = this.turn;
        } else if (z === 'bench') {
          const targetIndex = Number(i);
          if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= board.bench.length) return false;
          board.bench.splice(targetIndex, 1);
        } else return false;

        board.discard.push(inst.cardId);
        this.log('ずがいの化石をトラッシュした！');
        this.render();
        if (this.isOnlineP2P) this.syncToPeer(false);
        return true;
      },

      inspectDiscard(side) {`,
    'Skull Fossil turn-time discard method'
  );

  patched = replaceExactlyOnce(
    patched,
    "          const label = this.phase === 'setup'\n            ? 'バトル場 / ベンチに置く'\n            : c.category === 'Pokemon'\n              ? (c.stage === 'Basic' ? 'ベンチに出す' : '進化させる')\n              : 'このカードを使う';",
    "          const label = this.phase === 'setup'\n            ? 'バトル場 / ベンチに置く'\n            : isSkullFossilCard(c) ? 'ベンチに出す'\n            : c.category === 'Pokemon'\n              ? (c.stage === 'Basic' ? 'ベンチに出す' : '進化させる')\n              : 'このカードを使う';",
    'Skull Fossil hand action label'
  );

  patched = replaceExactlyOnce(
    patched,
    `        if (difficulty !== 'easy') {
          for (let i = o.hand.length - 1; i >= 0; i--) {
            const c = CARD_MAP[o.hand[i]];`,
    `        const cpuFossilIdx = o.hand.findIndex(id => isSkullFossilCard(id));
        if (cpuFossilIdx >= 0 && o.bench.length < 3) {
          const fossilId = o.hand.splice(cpuFossilIdx, 1)[0];
          o.bench.push(this.createInst(fossilId, this.turn));
          this.log('相手はずがいの化石をHP40のポケモンとしてベンチに出した！');
        }

        if (difficulty !== 'easy') {
          for (let i = o.hand.length - 1; i >= 0; i--) {
            const c = CARD_MAP[o.hand[i]];`,
    'CPU Skull Fossil play'
  );

  return patched;
}

export { PATCH_MARKER };
