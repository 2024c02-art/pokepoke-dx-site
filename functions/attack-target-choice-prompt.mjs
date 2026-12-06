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
  return patched;
}

export { PATCH_MARKER };
