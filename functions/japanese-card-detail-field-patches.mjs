const PATCH_MARKER = '/* verified Japanese card detail field patch v1 */';
const CARD_LOOKUP_ANCHOR = '    const japaneseCardDetail =';
function replaceExactlyOnce(source, needle, replacement, label) {
  const count = source.split(needle).length - 1;
  if (count !== 1) {
    throw new Error("Expected one " + label + " anchor; found " + count + ".");
  }
  return source.replace(needle, replacement);
}


const japaneseCardDetailFieldPatches = {
  "A1-183": { nameJa: "ミニリュウ", weaknessText: "—" },
  "A1-184": { nameJa: "ハクリュー", weaknessText: "—" },
  "A1-185": { nameJa: "カイリュー", weaknessText: "—" },
  "A1-244": { nameJa: "カイリュー", weaknessText: "—" },
  "A2-109": { nameJa: "ダークライ", attacks: [{ name: "ダークホール", cost: { "悪": 2, "無": 1 } }] },
  "A2-110": { nameJa: "ダークライex", attacks: [{ name: "ダークプリズム", cost: { "悪": 2, "無": 1 } }] }
};

export function applyJapaneseCardDetailFieldPatches(details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    throw new TypeError("Expected the Japanese card detail object.");
  }
  for (const [id, patch] of Object.entries(japaneseCardDetailFieldPatches)) {
    const card = details[id];
    if (!card) throw new Error("Japanese card detail not found for " + id + ".");
    if (card.nameJa !== patch.nameJa) throw new Error("Japanese card identity mismatch for " + id + ".");
    if (Object.prototype.hasOwnProperty.call(patch, "weaknessText")) {
      if (card.weaknessText != null && card.weaknessText !== patch.weaknessText) {
        throw new Error("Refusing to overwrite a conflicting Weakness value for " + id + ".");
      }
      card.weaknessText = patch.weaknessText;
    }
    for (const attackPatch of patch.attacks || []) {
      if (!Array.isArray(card.attacks)) throw new Error("Attack list missing for " + id + ".");
      const matches = card.attacks.filter(attack => attack && attack.name === attackPatch.name);
      if (matches.length !== 1) throw new Error("Expected one matching attack for " + id + ": " + attackPatch.name + ".");
      const attack = matches[0];
      if (attack.cost && Object.keys(attack.cost).length &&
          JSON.stringify(Object.fromEntries(Object.entries(attack.cost).sort())) !==
          JSON.stringify(Object.fromEntries(Object.entries(attackPatch.cost).sort()))) {
        throw new Error("Refusing to overwrite a conflicting Energy cost for " + id + ": " + attackPatch.name + ".");
      }
      attack.cost = { ...attackPatch.cost };
    }
  }
  return details;
}

export function patchJapaneseCardDetailFields(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  const replacement = `    ${PATCH_MARKER}
    {
      const japaneseCardDetailFieldPatches = ${JSON.stringify(japaneseCardDetailFieldPatches)};
      for (const [id, patch] of Object.entries(japaneseCardDetailFieldPatches)) {
        const card = JAPANESE_CARD_DETAILS[id];
        if (!card) throw new Error('Missing Japanese card detail for ' + id + '.');
        if (card.nameJa !== patch.nameJa) throw new Error('Japanese card identity mismatch for ' + id + '.');
        if (Object.prototype.hasOwnProperty.call(patch, 'weaknessText')) {
          if (card.weaknessText != null && card.weaknessText !== patch.weaknessText) {
            throw new Error('Conflicting Japanese Weakness value for ' + id + '.');
          }
          card.weaknessText = patch.weaknessText;
        }
        for (const attackPatch of patch.attacks || []) {
          if (!Array.isArray(card.attacks)) throw new Error('Missing attack list for ' + id + '.');
          const matches = card.attacks.filter(attack => attack && attack.name === attackPatch.name);
          if (matches.length !== 1) throw new Error('Expected one matching attack for ' + id + ': ' + attackPatch.name + '.');
          const attack = matches[0];
          if (attack.cost && Object.keys(attack.cost).length &&
              JSON.stringify(Object.fromEntries(Object.entries(attack.cost).sort())) !==
              JSON.stringify(Object.fromEntries(Object.entries(attackPatch.cost).sort()))) {
            throw new Error('Conflicting Energy cost for ' + id + ': ' + attackPatch.name + '.');
          }
          attack.cost = { ...attackPatch.cost };
        }
      }
    }
    const japaneseCardDetail =`;
  return replaceExactlyOnce(html, CARD_LOOKUP_ANCHOR, replacement, "Japanese card detail lookup");
}

export { japaneseCardDetailFieldPatches, PATCH_MARKER };
