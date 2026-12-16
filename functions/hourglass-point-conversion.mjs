const PANEL_ANCHOR = '      <div id="collection-progress-panel" class="hidden pocket-glass rounded-2xl p-3 sm:p-4 space-y-3"></div>';
const RENDER_ANCHOR = `        const collectionPanel = document.getElementById('collection-progress-panel');
        if (collectionPanel) {
          collectionPanel.classList.toggle('hidden', this.viewMode !== 'dex');
          if (this.viewMode === 'dex') this.renderCollectionProgress();
        }`;
const BOOT_ANCHOR = `    window.addEventListener('DOMContentLoaded', () => {
      accountMgr.init();`;
const PATCH_MARKER = 'hourglass to shared pack-points conversion runtime v2';

export function convertHourglassToPackPoints(accountData, units) {
  if (!accountData || typeof accountData !== 'object' || Array.isArray(accountData)) {
    throw new Error('アカウントデータを読み込めませんでした');
  }
  if (!Number.isSafeInteger(units) || units <= 0) {
    throw new Error('交換する砂時計数は1以上の整数で入力してください');
  }
  const hourglass = accountData.hourglass;
  if (!Number.isSafeInteger(hourglass) || hourglass < 0) {
    throw new Error('砂時計の所持数が正しくありません');
  }
  const currentPoints = accountData.packPoints === undefined ? 0 : accountData.packPoints;
  if (!Number.isSafeInteger(currentPoints) || currentPoints < 0) {
    throw new Error('共通交換ポイントの残高が正しくありません');
  }
  if (hourglass < units) {
    throw new Error('砂時計が足りません');
  }
  if (units > Number.MAX_SAFE_INTEGER - currentPoints) {
    throw new Error('共通交換ポイントの所持上限を超えます');
  }
  accountData.hourglass = hourglass - units;
  accountData.packPoints = currentPoints + units;
  return {
    units, hourglassSpent: units, pointsGained: units,
    hourglassRemaining: accountData.hourglass, pointsBalance: accountData.packPoints
  };
}

const PANEL_MARKUP = `      <div id="hourglass-point-conversion-panel" class="hidden pocket-glass rounded-2xl p-3 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">砂時計を共通交換ポイントに交換</h3>
            <p class="text-[10px] font-bold text-slate-500 mt-1">交換レート：砂時計1個 → 共通交換ポイント1P</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-800 text-[10px] font-black">全パック共通</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label class="text-[10px] font-black text-slate-600 space-y-1">交換する砂時計数
            <input id="hourglass-point-units" type="number" min="1" step="1" value="1" inputmode="numeric" oninput="window.hourglassPointConverter.refresh()" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800" />
          </label>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div class="rounded-xl bg-sky-50 border border-sky-100 p-2"><div class="text-[9px] font-bold text-sky-700">所持砂時計</div><div id="hourglass-point-balance-hourglass" class="text-sm font-black text-sky-900">0</div></div>
          <div class="rounded-xl bg-fuchsia-50 border border-fuchsia-100 p-2"><div class="text-[9px] font-bold text-fuchsia-700">共通ポイント残高</div><div id="hourglass-point-balance-points" class="text-sm font-black text-fuchsia-900">0</div></div>
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-2"><div class="text-[9px] font-bold text-slate-600">消費する砂時計</div><div id="hourglass-point-cost" class="text-sm font-black text-slate-900">0</div></div>
          <div class="rounded-xl bg-emerald-50 border border-emerald-100 p-2"><div class="text-[9px] font-bold text-emerald-700">獲得ポイント</div><div id="hourglass-point-gain" class="text-sm font-black text-emerald-900">0P</div></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p id="hourglass-point-conversion-note" class="text-[10px] font-bold text-slate-500">交換する砂時計数を入力してください。</p>
          <div class="flex gap-2">
            <button id="hourglass-point-convert-button" onclick="window.hourglassPointConverter.exchange()" class="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-xs font-black shadow disabled:opacity-40 disabled:cursor-not-allowed">この回数を交換</button>
            <button id="hourglass-point-convert-max-button" onclick="window.hourglassPointConverter.exchangeMax()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-black shadow disabled:opacity-40 disabled:cursor-not-allowed">最大交換</button>
          </div>
        </div>
      </div>`;

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

function buildRuntimeSource() {
  const helperSource = '(' + convertHourglassToPackPoints.toString() + ')';
  return [
    '/* ' + PATCH_MARKER + ' */',
    'window.hourglassPointConverter = (function () {',
    '  const convertBalances = ' + helperSource + ';',
    '  const MAX_BALANCE = Number.MAX_SAFE_INTEGER;',
    '  let busy = false;',
    '  const byId = id => document.getElementById(id);',
    '  const format = value => Math.max(0, Number(value) || 0).toLocaleString("ja-JP");',
    '  function init() { refresh(); }',
    '  function refresh() {',
    '    const account = accountMgr.data;',
    '    const input = byId("hourglass-point-units");',
    '    if (!account || !input) return;',
    '    const hourglass = Number.isSafeInteger(account.hourglass) && account.hourglass >= 0 ? account.hourglass : 0;',
    '    const currentPoints = Number.isSafeInteger(account.packPoints) && account.packPoints >= 0 ? account.packPoints : 0;',
    '    const maxUnits = Math.min(hourglass, Math.max(0, MAX_BALANCE - currentPoints));',
    '    const units = input.value === "" ? NaN : Number(input.value);',
    '    const valid = Number.isSafeInteger(units) && units > 0 && units <= maxUnits && !busy;',
    '    input.max = String(maxUnits);',
    '    byId("hourglass-point-balance-hourglass").textContent = format(hourglass);',
    '    byId("hourglass-point-balance-points").textContent = format(currentPoints) + "P";',
    '    byId("hourglass-point-cost").textContent = valid ? format(units) : "—";',
    '    byId("hourglass-point-gain").textContent = valid ? format(units) + "P" : "—";',
    '    byId("hourglass-point-convert-button").disabled = !valid;',
    '    byId("hourglass-point-convert-max-button").disabled = maxUnits <= 0 || busy;',
    '    const note = byId("hourglass-point-conversion-note");',
    '    if (maxUnits <= 0) note.textContent = hourglass < 1 ? "交換には砂時計が1個以上必要です。" : "共通交換ポイントの所持上限に達しています。";',
    '    else if (!Number.isSafeInteger(units) || units <= 0) note.textContent = "1以上の整数を入力してください。最大 " + format(maxUnits) + " 個まで交換できます。";',
    '    else if (units > maxUnits) note.textContent = "最大交換数は " + format(maxUnits) + " 個です。";',
    '    else note.textContent = format(units) + "個分：砂時計 " + format(units) + "個を消費し、共通交換ポイント " + format(units) + "Pを獲得します。残り最大 " + format(maxUnits) + " 個まで交換できます。";',
    '  }',
    '  function performExchange(units) {',
    '    if (busy) return;',
    '    busy = true;',
    '    try {',
    '      const result = convertBalances(accountMgr.data, units);',
    '      accountMgr.saveCurrent();',
    '      const input = byId("hourglass-point-units");',
    '      if (input) input.value = "1";',
    '      ui.toast("砂時計 " + format(result.hourglassSpent) + "個を共通交換ポイント " + format(result.pointsGained) + "Pに交換しました");',
    '    } catch (error) {',
    '      ui.toast(String(error && error.message || "交換に失敗しました"));',
    '    } finally {',
    '      busy = false;',
    '      refresh();',
    '    }',
    '  }',
    '  function exchange() {',
    '    const input = byId("hourglass-point-units");',
    '    const units = input && input.value !== "" ? Number(input.value) : NaN;',
    '    if (!Number.isSafeInteger(units) || units <= 0) { ui.toast("交換する砂時計数は1以上の整数を入力してください"); return; }',
    '    performExchange(units);',
    '  }',
    '  function exchangeMax() {',
    '    const account = accountMgr.data;',
    '    const hourglass = Number(account && account.hourglass) || 0;',
    '    const currentPoints = Number(account && account.packPoints) || 0;',
    '    const units = Math.min(hourglass, Math.max(0, MAX_BALANCE - currentPoints));',
    '    if (units <= 0) { refresh(); ui.toast("交換できる砂時計がありません"); return; }',
    '    const input = byId("hourglass-point-units");',
    '    if (input) input.value = String(units);',
    '    performExchange(units);',
    '  }',
    '  return { init, refresh, exchange, exchangeMax };',
    '})();'
  ].join('\n');
}

export function patchHourglassPointConversion(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(html, PANEL_ANCHOR, PANEL_MARKUP + '\n' + PANEL_ANCHOR, 'conversion panel');
  patched = replaceExactlyOnce(patched, RENDER_ANCHOR, RENDER_ANCHOR + `\n        const conversionPanel = document.getElementById('hourglass-point-conversion-panel');\n        if (conversionPanel) {\n          conversionPanel.classList.toggle('hidden', this.viewMode !== 'dex');\n          if (this.viewMode === 'dex') window.hourglassPointConverter?.refresh();\n        }`, 'deck-builder conversion refresh');
  patched = replaceExactlyOnce(patched, BOOT_ANCHOR, buildRuntimeSource() + '\n\n' + BOOT_ANCHOR, 'conversion runtime bootstrap');
  patched = replaceExactlyOnce(patched, '      accountMgr.init();', '      accountMgr.init();\n      window.hourglassPointConverter.init();', 'conversion runtime initialization');
  return patched;
}
