const PATCH_MARKER = "/* Rare Candy cross-set preload patch v1 */";
const HELPER_ANCHOR = "    function normalizeEnergyTypes(types) {";
const OLD_BLOCK = `            const cardsOnField = [s.active, ...s.bench].filter(Boolean)
              .map(inst => CARD_MAP[inst.cardId]).filter(Boolean);
            const stage2InHand = s.hand.map(cardId => CARD_MAP[cardId])
              .filter(card => card?.category === 'Pokemon' && card.stage === 'Stage2');
            const setCodes = [...new Set([...cardsOnField, ...stage2InHand]
              .map(card => String(card.setCode || card.sourceSet || '').toLowerCase())
              .filter(code => code && CARD_DATA_SUPPLEMENT.sourceCodes.includes(code) &&
                !CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)))];`;
const NEW_BLOCK = `            this._rareCandyPreloadFailures = [];
            const setCodes = getRareCandyPreloadSetCodes(s, CARD_MAP, CARD_DATA_SUPPLEMENT);`;
const OLD_OPTIONS_METHOD = "      getRareCandyOptions(side) {\n        const board = side === 'player' ? this.p : this.o;\n        const field = [{ z: 'active', i: 0, inst: board.active }, ...board.bench.map((inst, i) => ({ z: 'bench', i, inst }))]\n          .filter(t => t.inst && CARD_MAP[t.inst.cardId]?.stage === 'Basic' && this.canEvolveInstanceNow(side,t.inst));\n        const stage2 = [...new Set(board.hand.filter(id => CARD_MAP[id]?.category === 'Pokemon' && CARD_MAP[id].stage === 'Stage2'))];\n        const unique = new Map();\n        for (const evoId of stage2) {\n          const evo = CARD_MAP[evoId];\n          for (const base of field) {\n            const baseCard = CARD_MAP[base.inst.cardId];\n            const hasMatchingStage1 = isKnownRareCandyLine(evo, baseCard) ||\n              CARDS.some(c => c.category === 'Pokemon' && c.stage === 'Stage1' &&\n                isEvolutionFrom(c, baseCard) && isEvolutionFrom(evo, c));\n            if (!hasMatchingStage1) continue;\n            const key = `${evoId}|${base.z}|${base.i}`;\n            if (!unique.has(key)) unique.set(key, { evoCardId: evoId, z: base.z, i: base.i, baseId: base.inst.cardId });\n          }\n        }\n        return [...unique.values()];\n      },";
const NEW_OPTIONS_METHOD = "      getRareCandyOptions(side) {\n        const board = side === 'player' ? this.p : this.o;\n        const field = [{ z: 'active', i: 0, inst: board.active }, ...board.bench.map((inst, i) => ({ z: 'bench', i, inst }))]\n          .filter(t => {\n            const baseCard = t.inst && CARD_MAP[t.inst.cardId];\n            return isRareCandyBasicTarget(baseCard) && this.canEvolveInstanceNow(side, t.inst);\n          });\n        const stage2 = [...new Set(board.hand.filter(id => {\n          const card = CARD_MAP[id];\n          return !!card && card.category === 'Pokemon' && getRareCandyStage(card) === 'Stage2';\n        }))];\n        const unique = new Map();\n        for (const evoId of stage2) {\n          const evo = CARD_MAP[evoId];\n          for (const base of field) {\n            const baseCard = CARD_MAP[base.inst.cardId];\n            const hasMatchingStage1 = isKnownRareCandyLine(evo, baseCard) ||\n              CARDS.some(c => c.category === 'Pokemon' && getRareCandyStage(c) === 'Stage1' &&\n                isEvolutionFrom(c, baseCard) && isEvolutionFrom(evo, c));\n            if (!hasMatchingStage1) continue;\n            const key = [evoId, base.z, base.i].join('|');\n            if (!unique.has(key)) unique.set(key, { evoCardId: evoId, z: base.z, i: base.i, baseId: base.inst.cardId });\n          }\n        }\n        return [...unique.values()];\n      },";
const OLD_EVOLVE_GUARD = "if (!evoC || !t || evoC.category !== 'Pokemon' || evoC.stage === 'Basic') return false;";
const NEW_EVOLVE_GUARD = "if (!evoC || !t || evoC.category !== 'Pokemon' || getRareCandyStage(evoC) === 'Basic') return false;";
const OLD_RARE_CANDY_LINE = "const rareCandyLine = allowRareCandy && baseC.stage === 'Basic' && evoC.stage === 'Stage2' &&";
const NEW_RARE_CANDY_LINE = "const rareCandyLine = allowRareCandy && getRareCandyStage(baseC) === 'Basic' && getRareCandyStage(evoC) === 'Stage2' &&";
const OLD_PRELOAD_AWAIT = "                await Promise.all(setCodes.map(code => CARD_DATA_SUPPLEMENT.loadSet(code, false)));";
const NEW_PRELOAD_AWAIT = "                const preloadResults = await Promise.allSettled(\n                  setCodes.map(code => CARD_DATA_SUPPLEMENT.loadSet(code, false))\n                );\n                this._rareCandyPreloadFailures = preloadResults\n                  .map((result, index) => result.status === 'rejected' ? setCodes[index] : null)\n                  .filter(Boolean);";
const OLD_EMPTY_OPTIONS = "          if (!opts.length) {\n            if (side === 'player') ui.toast('ふしぎなアメを使える進化先がありません');\n            return;\n          }";
const NEW_EMPTY_OPTIONS = "          if (!opts.length) {\n            if (side === 'player') {\n              const handStage2 = s.hand.map(cardId => CARD_MAP[cardId])\n                .filter(card => card?.category === 'Pokemon' && getRareCandyStage(card) === 'Stage2');\n              const basicOnField = [{inst:s.active}, ...s.bench.map(inst => ({inst}))]\n                .map(entry => entry.inst)\n                .filter(inst => inst && isRareCandyBasicTarget(CARD_MAP[inst.cardId]));\n              const eligibleBasic = basicOnField.filter(inst => this.canEvolveInstanceNow(side, inst));\n              const failedSets = Array.isArray(this._rareCandyPreloadFailures)\n                ? this._rareCandyPreloadFailures : [];\n              if (failedSets.length) {\n                ui.toast('進化先データを読み込めませんでした（' + failedSets.join('・') + '）。カードを選び直して再度お試しください');\n              } else if (!handStage2.length) {\n                ui.toast('ふしぎなアメを使うには、カイリューなどの2進化ポケモンを手札に入れてください');\n              } else if (!basicOnField.length) {\n                ui.toast('ふしぎなアメで進化できる、たねポケモンが場にいません');\n              } else if (!eligibleBasic.length) {\n                ui.toast('最初の自分の番、またはミニリュウを場に出した番は進化できません。次の自分の番に使ってください');\n              } else {\n                ui.toast('手札の2進化ポケモンと場のたねポケモンの進化ラインが一致しません');\n              }\n            }\n            return false;\n          }";


const OLD_RARE_CANDY_CLICK = "battle.resolveRareCandy('player',${JSON.stringify(o.evoCardId)},'${o.z}',${o.i},${JSON.stringify(id)});ui.closeSelectModal();";
const NEW_RARE_CANDY_CLICK = "battle.resolveRareCandy('player',${escapeHtml(JSON.stringify(o.evoCardId))},'${o.z}',${o.i},${escapeHtml(JSON.stringify(id))});ui.closeSelectModal();";
const OLD_RARE_CANDY_FUNCTION = `    function isRareCandyCard(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card) return false;
      if (card.id === 't_rare_candy') return true;
      const knownNames = new Set(['ふしぎなアメ', 'ふしぎなあめ', '不思議なアメ', 'rare candy'].map(normalizeEvolutionToken));
      return [card.name, card.jpName, card.sourceNameEN, card.enDetail?.name]
        .map(normalizeEvolutionToken).some(name => knownNames.has(name));
    }`;
const NEW_RARE_CANDY_FUNCTION = `    function isRareCandyCard(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card) return false;
      if (card.id === 't_rare_candy' || card.playableEffectCardId === 't_rare_candy') return true;

      // Rare Candy has multiple print IDs. Some catalogue placeholders expose the Japanese
      // name only through jpDetail until their gameplay shard has been loaded.
      const knownPrints = new Set(['A3-144', 'A4B-314', 'A4B-315', 'A4B-379']);
      const printKeys = [card.catalogKey, card.jpDetail?.id, card.id]
        .map(value => String(value || '').replace(/_/g, '-').toUpperCase());
      if (printKeys.some(value => [...knownPrints].some(key => value === key || value.endsWith('-' + key)))) {
        return true;
      }

      const knownNames = new Set(['ふしぎなアメ', 'ふしぎなあめ', '不思議なアメ', 'rare candy'].map(normalizeEvolutionToken));
      return [card.name, card.jpName, card.nameJa, card.sourceNameEN, card.enDetail?.name, card.jpDetail?.nameJa]
        .map(normalizeEvolutionToken).some(name => knownNames.has(name));
    }`;

const HELPER = `    ${PATCH_MARKER}
    function getRareCandyStage(card) {
      if (!card) return null;
      const stageMap = {
        Basic: 'Basic', Stage1: 'Stage1', Stage2: 'Stage2',
        'Stage 1': 'Stage1', 'Stage 2': 'Stage2',
        'たね': 'Basic', '1進化': 'Stage1', '2進化': 'Stage2'
      };
      const normalizeStage = value => {
        const raw = String(value || '');
        const normalized = typeof raw.normalize === 'function' ? raw.normalize('NFKC') : raw;
        return normalized.replaceAll(' ', '').replaceAll('　', '').trim();
      };
      return stageMap[normalizeStage(card.stage)] ||
        stageMap[normalizeStage(card.jpDetail?.stageJa)] || null;
    }

    function isRareCandyBasicTarget(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card) return false;
      // Skull Fossil remains a Trainer in the catalogue, but functions as a Basic Pokémon in play.
      const isSkullFossil =
        String(card.catalogKey || '') === 'A2-144' ||
        (String(card.sourceSet || card.setCode || '').toUpperCase() === 'A2' &&
          String(card.collectorNumber || '') === '144') ||
        String(card.sourceNameEN || card.enDetail?.name || '').trim().toLowerCase() === 'skull fossil';
      return isSkullFossil ||
        (card.category === 'Pokemon' && getRareCandyStage(card) === 'Basic');
    }

    function getRareCandyPreloadSetCodes(board, cardMap, supplement) {
      if (!board || !cardMap || !supplement) return [];
      // Only the Stage 2 candidates in hand need gameplay data for this Item.
      // Loading unrelated field/basic-card shards could make one irrelevant failure cancel Rare Candy.
      const cardsInHand = (Array.isArray(board.hand) ? board.hand : [])
        .map(id => cardMap[id])
        .filter(card => {
          if (!card || card.category === 'Trainer') return false;
          const stage = getRareCandyStage(card);
          return stage === 'Stage2' || (!stage && (card.category === 'Pokemon' || card.category === 'Catalog'));
        });
      const allowedCodes = Array.isArray(supplement.sourceCodes) ? supplement.sourceCodes : [];
      const loadedCodes = supplement.gameplayLoaded || new Set();
      return [...new Set(cardsInHand
        .map(card => String(
          card.setCode || card.sourceSet || String(card.catalogKey || '').split('-')[0] || ''
        ).toLowerCase())
        .filter(code => code && allowedCodes.includes(code) && !loadedCodes.has(code)))];
    }

`
export function patchRareCandyCrossSetPreload(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;

  const rareCandyAt = html.indexOf(OLD_RARE_CANDY_FUNCTION);
  if (rareCandyAt < 0 || html.indexOf(OLD_RARE_CANDY_FUNCTION, rareCandyAt + OLD_RARE_CANDY_FUNCTION.length) >= 0) {
    throw new Error("Expected exactly one Rare Candy card-identity helper.");
  }
  let source = html.slice(0, rareCandyAt) + NEW_RARE_CANDY_FUNCTION +
    html.slice(rareCandyAt + OLD_RARE_CANDY_FUNCTION.length);

  const helperAt = source.indexOf(HELPER_ANCHOR);
  if (helperAt < 0 || source.indexOf(HELPER_ANCHOR, helperAt + HELPER_ANCHOR.length) >= 0) {
    throw new Error("Expected exactly one evolution-helper insertion point.");
  }
  const blockAt = source.indexOf(OLD_BLOCK);
  if (blockAt < 0 || source.indexOf(OLD_BLOCK, blockAt + OLD_BLOCK.length) >= 0) {
    throw new Error("Expected exactly one Rare Candy preload block.");
  }

  const withHelper = source.slice(0, helperAt) + HELPER + source.slice(helperAt);
  const patchedAt = withHelper.indexOf(OLD_BLOCK);
  if (patchedAt < 0) throw new Error("Rare Candy preload block changed during patching.");
  let patched = withHelper.slice(0, patchedAt) + NEW_BLOCK + withHelper.slice(patchedAt + OLD_BLOCK.length);

  const replaceExactlyOnce = (input, before, after, label) => {
    const at = input.indexOf(before);
    if (at < 0 || input.indexOf(before, at + before.length) >= 0) {
      throw new Error("Expected exactly one " + label + " anchor.");
    }
    return input.slice(0, at) + after + input.slice(at + before.length);
  };

  patched = replaceExactlyOnce(patched, OLD_OPTIONS_METHOD, NEW_OPTIONS_METHOD, "Rare Candy options method");
  patched = replaceExactlyOnce(patched, OLD_EVOLVE_GUARD, NEW_EVOLVE_GUARD, "evolution Pokémon/stage guard");
  patched = replaceExactlyOnce(patched, OLD_RARE_CANDY_LINE, NEW_RARE_CANDY_LINE, "Rare Candy direct Stage 2 rule");
  patched = replaceExactlyOnce(patched, OLD_PRELOAD_AWAIT, NEW_PRELOAD_AWAIT, "Rare Candy independent shard preload");
  patched = replaceExactlyOnce(patched, OLD_EMPTY_OPTIONS, NEW_EMPTY_OPTIONS, "Rare Candy unavailable reason");
  patched = replaceExactlyOnce(patched, OLD_RARE_CANDY_CLICK, NEW_RARE_CANDY_CLICK,
    "Rare Candy modal inline click handler");
  return patched;
}
