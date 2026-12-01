import japaneseAbilityPatches from './japanese-ability-patches.json' with { type: 'json' };

const DETAIL_DECLARATION = 'const JAPANESE_CARD_DETAILS = ';
const DETAIL_TAIL = ';\n    const japaneseCardDetail';
const PATCH_MARKER = '/* Japanese ability detail patch v1 */';

export function applyJapaneseAbilityPatches(details, { strict = true } = {}) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    throw new TypeError('Expected the Japanese card detail object.');
  }

  for (const [id, abilities] of Object.entries(japaneseAbilityPatches)) {
    const card = details[id];
    if (!card) {
      if (strict) throw new Error('Japanese card detail not found for ' + id + '.');
      continue;
    }
    if (!Array.isArray(abilities) || abilities.some(ability =>
      !ability || typeof ability.name !== 'string' || !ability.name.trim() ||
      typeof ability.effect !== 'string' || !ability.effect.trim()
    )) {
      throw new Error('Invalid verified Ability patch for ' + id + '.');
    }
    if (Array.isArray(card.abilities) && card.abilities.length > 1) {
      throw new Error('Refusing to replace multiple existing Abilities for ' + id + '.');
    }
    card.abilities = abilities.map(ability => ({ name: ability.name, effect: ability.effect }));
  }
  return details;
}

export function patchJapaneseAbilityDetails(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  const declaration = html.indexOf(DETAIL_DECLARATION);
  const jsonStart = declaration < 0 ? -1 : html.indexOf('{', declaration);
  const detailEnd = jsonStart < 0 ? -1 : html.indexOf(DETAIL_TAIL, jsonStart);
  if (declaration < 0 || jsonStart < 0 || detailEnd < 0) {
    throw new Error('Could not locate the embedded Japanese card detail block.');
  }
  const detailJson = html.slice(jsonStart, detailEnd);
  for (const id of Object.keys(japaneseAbilityPatches)) {
    const keyPattern = new RegExp('"' + id.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&') + '"\\s*:');
    if (!keyPattern.test(detailJson)) {
      throw new Error('Japanese card detail block does not contain ' + id + '.');
    }
  }

  const patchScript = `;\n    ${PATCH_MARKER}\n    {\n      const japaneseAbilityPatches = ${JSON.stringify(japaneseAbilityPatches)};\n      for (const [id, abilities] of Object.entries(japaneseAbilityPatches)) {\n        const card = JAPANESE_CARD_DETAILS[id];\n        if (!card) throw new Error('Missing Japanese card detail for ' + id + '.');\n        card.abilities = abilities.map(ability => ({ name: ability.name, effect: ability.effect }));\n      }\n    }\n    const japaneseCardDetail`;
  return html.replace(DETAIL_TAIL, patchScript);
}

export { japaneseAbilityPatches, PATCH_MARKER };
