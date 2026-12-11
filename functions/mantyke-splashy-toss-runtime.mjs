const MARKER = "/* Mantyke Splashy Toss runtime fallback patch v1 */";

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
      attachEnergyPokemonType: null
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

  const helperAnchor = '    const battle = {';
  const helperAt = html.indexOf(helperAnchor);
  if (helperAt < 0 || html.indexOf(helperAnchor, helperAt + helperAnchor.length) >= 0) {
    throw new Error('Expected exactly one Battle object insertion point.');
  }

  let patched = html.slice(0, helperAt) +
    resolveMantykeSplashyTossAttack.toString() + '\n\n' +
    html.slice(helperAt);

  patched = replaceExactlyOnce(
    patched,
    'let atk = declaredAtk;',
    'let atk = resolveMantykeSplashyTossAttack(attC, declaredAtk, atkIdx);',
    'Mantyke Splashy Toss attack normalization'
  );

  return patched.replace(helperAnchor, helperAnchor + '\n      ' + MARKER);
}

export { MARKER };
