const METHOD_SIGNATURE = "resolveMoltresAbility(side, sourceZ, sourceI, benchIndex) {";
const NEXT_METHOD_SIGNATURE = "resolveMiraidonAbility(";
const BRANCH_START = "if (c.id === 'c_moltres_ex') {";
const BRANCH_END = "if (c.id === 'c_miraidon_ex')";

const METHOD_REPLACEMENT = [
"resolveMoltresAbility(side, sourceZ, sourceI, energyCount = null, benchIndex = null) {",
"        const board = side === 'player' ? this.p : this.o;",
"        const source = sourceZ === 'active' ? board.active : board.bench[sourceI];",
"        if (!source || source.cardId !== 'c_moltres_ex') return;",
"        const fireTargets = board.bench.map((b, bi) => ({ b, bi }))",
"          .filter(item => CARD_MAP[item.b.cardId]?.type === 'Fire');",
"        if (!fireTargets.length) { delete source.infernoDanceEnergyRemaining; return; }",
"",
"        if (energyCount !== null) {",
"          if (source.abilityUsed) return;",
"          source.abilityUsed = true;",
"          source.infernoDanceEnergyRemaining = Math.max(0, Math.min(3, Math.floor(Number(energyCount) || 0)));",
"        } else {",
"          const target = Number.isInteger(benchIndex) ? board.bench[benchIndex] : null;",
"          const remaining = Number(source.infernoDanceEnergyRemaining || 0);",
"          if (remaining <= 0 || !target || CARD_MAP[target.cardId]?.type !== 'Fire') return;",
"          target.energies.push('Fire');",
"          source.infernoDanceEnergyRemaining = remaining - 1;",
"          sound.energy();",
"          this.log('ファイヤーexの「れっかのまい」！' + getCardDisplayName(CARD_MAP[target.cardId]) + 'に炎エネルギーを1個つけた！');",
"        }",
"",
"        const remaining = Number(source.infernoDanceEnergyRemaining || 0);",
"        if (remaining > 0 && side === 'player') {",
"          const sourceZone = sourceZ === 'active' ? 'active' : 'bench';",
"          const sourceIndex = Number(sourceI) || 0;",
"          const html = fireTargets.map(item =>",
"            '<div onclick=\"battle.resolveMoltresAbility(\\'player\\',\\'' + sourceZone + '\\',' + sourceIndex + ',null,' + item.bi + ')\" class=\"p-3 rounded-2xl bg-slate-50 hover:bg-orange-50 border cursor-pointer flex flex-col items-center\">' +",
"            ui.renderMiniCard(item.b.cardId) + '<span class=\"text-xs font-black text-orange-700 mt-1\">炎エネルギーを1個つける</span></div>'",
"          ).join('');",
"          ui.openSelectModal('ファイヤーex：残り' + remaining + '個の炎エネルギーをつけるベンチを選択', html);",
"          return;",
"        }",
"",
"        if (remaining > 0 && side !== 'player') {",
"          const target = fireTargets[0].b;",
"          for (let n = 0; n < remaining; n++) {",
"            target.energies.push('Fire');",
"            sound.energy();",
"          }",
"          this.log('ファイヤーexの「れっかのまい」！' + getCardDisplayName(CARD_MAP[target.cardId]) + 'に炎エネルギーを' + remaining + '個つけた！');",
"        }",
"",
"        delete source.infernoDanceEnergyRemaining;",
"        ui.closeSelectModal();",
"        this.render();",
"        if (side === 'player' && this.isOnlineP2P) this.syncToPeer(false);",
"      },"
].join('\n');

const BRANCH_REPLACEMENT = [
"if (c.id === 'c_moltres_ex') {",
"          const fireTargets = board.bench.map((b, bi) => ({ b, bi })).filter(x => CARD_MAP[x.b.cardId]?.type === 'Fire');",
"          if (!fireTargets.length) { if (side === 'player') ui.toast('炎タイプのベンチポケモンがいません'); return; }",
"          const coinFlips = [Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5];",
"          const heads = coinFlips.filter(Boolean).length;",
"          this.log('ファイヤーexの「れっかのまい」！コイントス：' + coinFlips.map(value => value ? 'オモテ' : 'ウラ').join('、') + '（オモテ' + heads + '回）');",
"          this.resolveMoltresAbility(side, z, i, heads);",
"          return;",
"        }",
"        "
].join('\n');

function replaceMethodBeforeNextExactlyOnce(source, startMarker, nextMethodMarker, replacement, label) {
  const start = source.indexOf(startMarker);
  const duplicate = start < 0 ? -1 : source.indexOf(startMarker, start + startMarker.length);
  const count = start < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' start; found ' + count + '.');
  const nextMethod = source.indexOf(nextMethodMarker, start + startMarker.length);
  if (nextMethod < 0) throw new Error('Could not find next method after ' + label + '.');
  const closingDelimiter = source.lastIndexOf('},', nextMethod);
  if (closingDelimiter < start) throw new Error('Could not find ' + label + ' closing delimiter.');
  return source.slice(0, start) + replacement + source.slice(closingDelimiter + 2);
}

function replaceBetweenExactlyOnce(source, startMarker, endMarker, replacement, label) {
  const start = source.indexOf(startMarker);
  const duplicate = start < 0 ? -1 : source.indexOf(startMarker, start + startMarker.length);
  const startCount = start < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (startCount !== 1) throw new Error('Expected one ' + label + ' start; found ' + startCount + '.');
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error('Could not find ' + label + ' end marker.');
  return source.slice(0, start) + replacement + source.slice(end);
}

export function patchMoltresInfernoDance(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes('Moltres ex Inferno Dance runtime patch v1')) return html;

  let patched = replaceMethodBeforeNextExactlyOnce(
    html,
    METHOD_SIGNATURE,
    NEXT_METHOD_SIGNATURE,
    '/* Moltres ex Inferno Dance runtime patch v1 */\n' + METHOD_REPLACEMENT,
    'Moltres Ability resolver'
  );
  patched = replaceBetweenExactlyOnce(
    patched,
    BRANCH_START,
    BRANCH_END,
    BRANCH_REPLACEMENT,
    'Moltres Ability activation branch'
  );
  return patched;
}
