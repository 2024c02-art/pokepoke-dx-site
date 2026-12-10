const PANEL_ANCHOR = '      <div id="collection-progress-panel" class="hidden pocket-glass rounded-2xl p-3 sm:p-4 space-y-3"></div>';
const RENDER_ANCHOR = `        const collectionPanel = document.getElementById('collection-progress-panel');
        if (collectionPanel) {
          collectionPanel.classList.toggle('hidden', this.viewMode !== 'dex');
          if (this.viewMode === 'dex') this.renderCollectionProgress();
        }`;
const BOOT_ANCHOR = `    window.addEventListener('DOMContentLoaded', () => {
      accountMgr.init();`;
const PATCH_MARKER = 'hourglass to pack-points conversion runtime v1';

export function convertHourglassToPackPoints(accountData, targetSet, units, validSetCodes = []) {
  if (!accountData || typeof accountData !== 'object' || Array.isArray(accountData)) {
    throw new Error('アカウントデータを読み込めませんでした');
  }
  const setCode = String(targetSet || '').trim().toLowerCase();
  const knownSets = new Set((Array.isArray(validSetCodes) ? validSetCodes : [])
    .map(value => String(value || '').trim().toLowerCase()).filter(Boolean));
  if (!/^[a-z0-9]+$/.test(setCode) || !knownSets.has(setCode)) {
    throw new Error('交換先の拡張パックを選択してください');
  }
  if (!Number.isSafeInteger(units) || units <= 0) {
    throw new Error('交換回数は1以上の整数で入力してください');
  }
  const hourglass = accountData.hourglass;
  if (!Number.isSafeInteger(hourglass) || hourglass < 0) {
    throw new Error('砂時計の所持数が正しくありません');
  }
  const hourglassCost = units * 12;
  const pointsGain = units * 5;
  if (!Number.isSafeInteger(hourglassCost) || !Number.isSafeInteger(pointsGain)) {
    throw new Error('交換数が上限を超えています');
  }
  if (hourglass < hourglassCost) {
    throw new Error('砂時計が足りません');
  }
  const currentMap = accountData.packPointsByExpansion &&
    typeof accountData.packPointsByExpansion === 'object' &&
    !Array.isArray(accountData.packPointsByExpansion)
      ? accountData.packPointsByExpansion : {};
  const currentPoints = currentMap[setCode] === undefined ? 0 : currentMap[setCode];
  if (!Number.isSafeInteger(currentPoints) || currentPoints < 0) {
    throw new Error('交換先のパックポイント残高が正しくありません');
  }
  if (currentPoints + pointsGain > 10000000) {
    throw new Error('この拡張パックのポイント所持上限を超えます');
  }
  accountData.hourglass = hourglass - hourglassCost;
  accountData.packPointsByExpansion = { ...currentMap, [setCode]: currentPoints + pointsGain };
  return {
    setCode, units, hourglassSpent: hourglassCost, pointsGained: pointsGain,
    hourglassRemaining: accountData.hourglass, pointsBalance: currentPoints + pointsGain
  };
}

const PANEL_MARKUP = `      <div id="hourglass-point-conversion-panel" class="hidden pocket-glass rounded-2xl p-3 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">砂時計をパックポイントに交換</h3>
            <p class="text-[10px] font-bold text-slate-500 mt-1">パック開封と同じレート：砂時計12個 → パックポイント5P</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-800 text-[10px] font-black">拡張パック別ポイント</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label class="text-[10px] font-black text-slate-600 space-y-1">交換先の拡張パック
            <select id="hourglass-point-expansion" onchange="window.hourglassPointConverter.refresh()" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"></select>
          </label>
          <label class="text-[10px] font-black text-slate-600 space-y-1">交換するパック相当数
            <input id="hourglass-point-units" type="number" min="1" step="1" value="1" inputmode="numeric" oninput="window.hourglassPointConverter.refresh()" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800" />
          </label>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div class="rounded-xl bg-sky-50 border border-sky-100 p-2"><div class="text-[9px] font-bold text-sky-700">所持砂時計</div><div id="hourglass-point-balance-hourglass" class="text-sm font-black text-sky-900">0</div></div>
          <div class="rounded-xl bg-fuchsia-50 border border-fuchsia-100 p-2"><div class="text-[9px] font-bold text-fuchsia-700">交換先の所持ポイント</div><div id="hourglass-point-balance-points" class="text-sm font-black text-fuchsia-900">0</div></div>
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-2"><div class="text-[9px] font-bold text-slate-600">消費する砂時計</div><div id="hourglass-point-cost" class="text-sm font-black text-slate-900">0</div></div>
          <div class="rounded-xl bg-emerald-50 border border-emerald-100 p-2"><div class="text-[9px] font-bold text-emerald-700">獲得ポイント</div><div id="hourglass-point-gain" class="text-sm font-black text-emerald-900">0P</div></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p id="hourglass-point-conversion-note" class="text-[10px] font-bold text-slate-500">交換回数を入力してください。</p>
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
    '  const MAX_BALANCE = 10000000;',
    '  let busy = false;',
    '  const byId = id => document.getElementById(id);',
    '  const format = value => Math.max(0, Number(value) || 0).toLocaleString("ja-JP");',
    '  const setCodes = () => [...new Set(PACKS.map(pack => String(pack.code || "").trim().toLowerCase()).filter(code => /^[a-z0-9]+$/.test(code)))];',
    '  function init() {',
    '    const select = byId("hourglass-point-expansion");',
    '    if (!select) return;',
    '    const packsByCode = new Map();',
    '    PACKS.forEach(pack => { const code = String(pack.code || "").trim().toLowerCase(); if (code && !packsByCode.has(code)) packsByCode.set(code, pack); });',
    '    select.innerHTML = [...packsByCode.entries()].map(([code, pack]) => "<option value=\\"" + code + "\\">" + String(pack.code).toUpperCase() + "｜" + String(pack.name || pack.code) + "</option>").join("");',
    '    if (packsByCode.has("a1")) select.value = "a1";',
    '    refresh();',
    '  }',
    '  function refresh() {',
    '    const account = accountMgr.data;',
    '    const select = byId("hourglass-point-expansion");',
    '    const input = byId("hourglass-point-units");',
    '    if (!account || !select || !input) return;',
    '    const setCode = String(select.value || "").toLowerCase();',
    '    const hourglass = Number.isSafeInteger(account.hourglass) && account.hourglass >= 0 ? account.hourglass : 0;',
    '    const pointsMap = account.packPointsByExpansion && typeof account.packPointsByExpansion === "object" ? account.packPointsByExpansion : {};',
    '    const currentPoints = Number.isSafeInteger(pointsMap[setCode]) && pointsMap[setCode] >= 0 ? pointsMap[setCode] : 0;',
    '    const maxByHourglass = Math.floor(hourglass / 12);',
    '    const maxByCap = Math.max(0, Math.floor((MAX_BALANCE - currentPoints) / 5));',
    '    const maxUnits = Math.min(maxByHourglass, maxByCap);',
    '    const units = input.value === "" ? NaN : Number(input.value);',
    '    const valid = Number.isSafeInteger(units) && units > 0 && units <= maxUnits && !busy;',
    '    input.max = String(maxUnits);',
    '    byId("hourglass-point-balance-hourglass").textContent = format(hourglass);',
    '    byId("hourglass-point-balance-points").textContent = format(currentPoints) + "P";',
    '    byId("hourglass-point-cost").textContent = valid ? format(units * 12) : "—";',
    '    byId("hourglass-point-gain").textContent = valid ? format(units * 5) + "P" : "—";',
    '    byId("hourglass-point-convert-button").disabled = !valid;',
    '    byId("hourglass-point-convert-max-button").disabled = maxUnits <= 0 || busy;',
    '    const note = byId("hourglass-point-conversion-note");',
    '    if (maxUnits <= 0) note.textContent = hourglass < 12 ? "交換には砂時計が12個以上必要です。" : "この拡張パックのポイント所持上限に達しています。";',
    '    else if (!Number.isSafeInteger(units) || units <= 0) note.textContent = "1以上の整数を入力してください。最大 " + format(maxUnits) + " 回まで交換できます。";',
    '    else if (units > maxUnits) note.textContent = "最大交換回数は " + format(maxUnits) + " 回です。";',
    '    else note.textContent = format(units) + "回分：砂時計 " + format(units * 12) + "個を消費し、" + format(units * 5) + "Pを " + setCode.toUpperCase() + " に加算します。残り最大 " + format(maxUnits) + " 回。";',
    '  }',
    '  function performExchange(units) {',
    '    if (busy) return;',
    '    busy = true;',
    '    try {',
    '      const select = byId("hourglass-point-expansion");',
    '      const result = convertBalances(accountMgr.data, select && select.value, units, setCodes());',
    '      accountMgr.saveCurrent();',
    '      const input = byId("hourglass-point-units");',
    '      if (input) input.value = "1";',
    '      ui.toast("砂時計 " + format(result.hourglassSpent) + "個を " + format(result.pointsGained) + "P に交換しました（" + result.setCode.toUpperCase() + "）");',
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
    '    if (!Number.isSafeInteger(units) || units <= 0) { ui.toast("交換回数は1以上の整数で入力してください"); return; }',
    '    performExchange(units);',
    '  }',
    '  function exchangeMax() {',
    '    const hourglass = Number(accountMgr.data && accountMgr.data.hourglass) || 0;',
    '    const select = byId("hourglass-point-expansion");',
    '    const pointsMap = accountMgr.data && accountMgr.data.packPointsByExpansion || {};',
    '    const currentPoints = Number(pointsMap[String(select && select.value || "").toLowerCase()]) || 0;',
    '    const units = Math.min(Math.floor(hourglass / 12), Math.max(0, Math.floor((MAX_BALANCE - currentPoints) / 5)));',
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
