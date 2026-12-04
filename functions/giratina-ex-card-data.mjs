const PATCH_MARKER = "/* Giratina ex A2b-035 gameplay fallback patch v1 */";

const OLD_CARD = "{ id: 'c_giratina_vstar', name: 'ギラティナex', category: 'Pokemon', stage: 'Basic', isEx: true, pointValue: 2, type: 'Dragon', hp: 150, rarity: 'UR', pack: 'a2a_arceus', retreat: 2, weakness: 'None', ability: { name: 'はくうのさけび', text: 'このポケモンに超エネルギーを1個つける。' }, attacks: [{ name: 'カオスインパクト', cost: ['Psychic', 'Psychic', 'Psychic', 'Colorless'], damage: 130, text: '' }] },";

const NEW_CARD = `/* Giratina ex A2b-035 gameplay fallback patch v1 */
      { id: 'c_giratina_vstar', name: 'ギラティナex', category: 'Pokemon', stage: 'Basic', isEx: true, pointValue: 2, type: 'Psychic', hp: 150, rarity: 'RR', pack: 'a2b_shining', retreat: 2, weakness: 'Darkness', ability: { name: 'はくうのさけび', text: '自分の番に1回使えて、使ったなら、番は終わる。自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。', genericEffect: { action: 'attachEnergySelf', energyType: 'Psychic', energyCount: 1, endsTurn: true } }, attacks: [{ name: 'カオスインパクト', cost: ['Psychic', 'Psychic', 'Psychic', 'Colorless'], damage: 130, text: 'このポケモンにも20ダメージ。', genericEffect: { selfDamage: 20 } }] },`;

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  if (first < 0 || second >= 0) {
    throw new Error("Expected exactly one " + label + " entry; found " +
      (first < 0 ? 0 : 2) + ".");
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

export function patchGiratinaExCardData(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  return replaceExactlyOnce(html, OLD_CARD, NEW_CARD, "Giratina ex A2b-035");
}
