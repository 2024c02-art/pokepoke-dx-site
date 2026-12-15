const PATCH_MARKER = "/* Account backup and storage failure protection v1 */";
const ACCOUNT_BACKUP_FORMAT = "pokepokedx-account-backup";
const ACCOUNT_BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
const MAX_BACKUP_ACCOUNTS = 100;
const MAX_COLLECTION_ENTRIES = 25000;

function isPlainRecord(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

export function validateLegacyProfileImport(profile) {
  if (!isPlainRecord(profile) || !isPlainRecord(profile.collection) ||
      !Array.isArray(profile.decks) || profile.decks.length < 1 || profile.decks.length > 8) {
    return { ok: false, code: "invalid_profile" };
  }

  const collectionEntries = Object.entries(profile.collection);
  if (collectionEntries.length > MAX_COLLECTION_ENTRIES) return { ok: false, code: "invalid_collection" };
  for (const [cardId, count] of collectionEntries) {
    if (typeof cardId !== "string" || !cardId.trim() || cardId.length > 128 ||
        ["__proto__", "prototype", "constructor"].includes(cardId) ||
        typeof count !== "number" || !Number.isFinite(count) ||
        !Number.isInteger(count) || count < 0 || count > 999) {
      return { ok: false, code: "invalid_collection" };
    }
  }

  for (const key of ["hourglass", "gold", "packPoints", "rating", "wins", "losses", "streak"]) {
    if (profile[key] !== undefined &&
        (typeof profile[key] !== "number" || !Number.isFinite(profile[key]) || profile[key] < 0)) {
      return { ok: false, code: "invalid_profile_value" };
    }
  }

  if (profile.packPointsByExpansion !== undefined) {
    if (!isPlainRecord(profile.packPointsByExpansion)) return { ok: false, code: "invalid_profile_value" };
    for (const [key, value] of Object.entries(profile.packPointsByExpansion)) {
      if (!/^[a-z0-9]+$/i.test(key) || typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        return { ok: false, code: "invalid_profile_value" };
      }
    }
  }

  for (const deck of profile.decks) {
    if (!isPlainRecord(deck) || !Array.isArray(deck.cards) || deck.cards.length > 60 ||
        !deck.cards.every(id => typeof id === "string" && id.length <= 128)) {
      return { ok: false, code: "invalid_decks" };
    }
    if (deck.energies !== undefined &&
        (!Array.isArray(deck.energies) || deck.energies.length > 3 ||
         !deck.energies.every(type => typeof type === "string" && type.length <= 32))) {
      return { ok: false, code: "invalid_decks" };
    }
  }

  if (profile.secretCodesRedeemed !== undefined &&
      (!Array.isArray(profile.secretCodesRedeemed) ||
       !profile.secretCodesRedeemed.every(code => typeof code === "string" && code.length <= 128))) {
    return { ok: false, code: "invalid_profile_value" };
  }

  return { ok: true };
}

export function validateAccountBackupPayload(payload) {
  if (!isPlainRecord(payload) || payload.format !== ACCOUNT_BACKUP_FORMAT ||
      payload.version !== ACCOUNT_BACKUP_VERSION || !Array.isArray(payload.accounts) ||
      payload.accounts.length < 1 || payload.accounts.length > MAX_BACKUP_ACCOUNTS ||
      typeof payload.currentId !== "string") {
    return { ok: false, code: "unsupported_backup_format" };
  }

  const ids = new Set();
  for (const account of payload.accounts) {
    if (!isPlainRecord(account) || typeof account.id !== "string" ||
        !/^[A-Za-z0-9_-]{1,128}$/.test(account.id) || ids.has(account.id) ||
        typeof account.name !== "string" || !account.name.trim() || account.name.length > 80 ||
        typeof account.avatar !== "string" || account.avatar.length > 24 ||
        !isPlainRecord(account.data)) {
      return { ok: false, code: "invalid_backup_account" };
    }
    if (account.data.id !== undefined && account.data.id !== account.id) {
      return { ok: false, code: "invalid_backup_account" };
    }
    const profileResult = validateLegacyProfileImport(account.data);
    if (!profileResult.ok) return profileResult;
    ids.add(account.id);
  }

  if (!ids.has(payload.currentId)) return { ok: false, code: "invalid_backup_current_account" };
  return { ok: true };
}

export function buildAccountBackupPayload(index, currentId, currentData, readStoredAccount, exportedAt = new Date().toISOString()) {
  if (!Array.isArray(index) || index.length < 1 || index.length > MAX_BACKUP_ACCOUNTS ||
      typeof currentId !== "string" || typeof readStoredAccount !== "function") {
    throw new Error("invalid_backup_source");
  }

  const accounts = index.map(meta => {
    if (!isPlainRecord(meta) || typeof meta.id !== "string") throw new Error("invalid_backup_source");
    const raw = meta.id === currentId ? JSON.stringify(currentData) : readStoredAccount(meta.id);
    if (typeof raw !== "string" || !raw) throw new Error("backup_profile_missing");
    let data;
    try { data = JSON.parse(raw); } catch (error) { throw new Error("backup_profile_corrupt"); }
    if (!isPlainRecord(data)) throw new Error("backup_profile_corrupt");

    const safeData = JSON.parse(JSON.stringify(data));
    safeData.id = meta.id;
    safeData.password = "";
    const name = typeof safeData.name === "string" && safeData.name.trim()
      ? safeData.name.slice(0, 80)
      : (typeof meta.name === "string" && meta.name.trim() ? meta.name.slice(0, 80) : "トレーナー");
    const avatar = typeof safeData.avatar === "string"
      ? safeData.avatar.slice(0, 24)
      : (typeof meta.avatar === "string" ? meta.avatar.slice(0, 24) : "TR");
    return { id: meta.id, name, avatar, data: safeData };
  });

  const payload = {
    format: ACCOUNT_BACKUP_FORMAT,
    version: ACCOUNT_BACKUP_VERSION,
    exportedAt: String(exportedAt),
    currentId,
    accounts
  };
  const result = validateAccountBackupPayload(payload);
  if (!result.ok) throw new Error(result.code);
  return payload;
}

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

const RUNTIME_HELPERS = [
  "const ACCOUNT_BACKUP_FORMAT = " + JSON.stringify(ACCOUNT_BACKUP_FORMAT) + ";",
  "const ACCOUNT_BACKUP_VERSION = " + ACCOUNT_BACKUP_VERSION + ";",
  "const MAX_BACKUP_BYTES = " + MAX_BACKUP_BYTES + ";",
  "const MAX_BACKUP_ACCOUNTS = " + MAX_BACKUP_ACCOUNTS + ";",
  "const MAX_COLLECTION_ENTRIES = " + MAX_COLLECTION_ENTRIES + ";",
  isPlainRecord.toString(),
  validateLegacyProfileImport.toString(),
  validateAccountBackupPayload.toString(),
  buildAccountBackupPayload.toString()
].join("\n");

const EXPORT_METHOD = [
  "      exportAllJson() {",
  "        try {",
  "          const payload = buildAccountBackupPayload(this.index, this.currentId, this.data, id => localStorage.getItem(this.DATA_PREFIX + id));",
  "          const text = JSON.stringify(payload, null, 2);",
  "          const blob = new Blob([text], { type: \"application/json\" });",
  "          if (blob.size > MAX_BACKUP_BYTES) throw new Error(\"backup_too_large\");",
  "          const url = URL.createObjectURL(blob);",
  "          const anchor = document.createElement(\"a\");",
  "          anchor.href = url;",
  "          anchor.download = \"pokepokedx_account_backup_\" + new Date().toISOString().slice(0, 10) + \".json\";",
  "          anchor.click();",
  "          setTimeout(() => URL.revokeObjectURL(url), 1000);",
  "          ui.toast(\"全\" + payload.accounts.length + \"件のプロフィールをバックアップしました。PINは含まれていません。\");",
  "          return true;",
  "        } catch (error) {",
  "          const code = String(error && error.message || \"\");",
  "          const message = code === \"backup_profile_missing\" || code === \"backup_profile_corrupt\"",
  "            ? \"一部のプロフィールを読み取れないため、バックアップを中止しました。\"",
  "            : code === \"backup_too_large\"",
  "              ? \"バックアップ容量が上限を超えています。不要なプロフィールを整理してください。\"",
  "              : \"バックアップを作成できませんでした。保存データを確認してください。\";",
  "          ui.toast(message);",
  "          return false;",
  "        }",
  "      },"
].join("\n");

const IMPORT_METHOD = [
  "      importJson(e) {",
  "        const input = e && e.target;",
  "        const file = input && input.files && input.files[0];",
  "        if (!file) return;",
  "        input.value = \"\";",
  "        if (Number(file.size) > MAX_BACKUP_BYTES) { ui.toast(\"ファイル容量が大きすぎます（上限20MB）。\"); return; }",
  "        const reader = new FileReader();",
  "        reader.onerror = () => ui.toast(\"バックアップファイルを読み取れませんでした。\");",
  "        reader.onload = event => {",
  "          try {",
  "            const imported = JSON.parse(String(event && event.target && event.target.result || \"\"));",
  "            if (imported && imported.format === ACCOUNT_BACKUP_FORMAT) {",
  "              const validation = validateAccountBackupPayload(imported);",
  "              if (!validation.ok) throw new Error(validation.code);",
  "              const approved = window.confirm(\"バックアップ内の\" + imported.accounts.length + \"件のプロフィールを追加で復元します。現在のプロフィールは上書きされません。PINはバックアップに含まれないため、復元後に必要に応じて再設定してください。続けますか？\");",
  "              if (!approved) return;",
  "              const usedIds = new Set((this.index || []).map(account => account && account.id).filter(Boolean));",
  "              const additions = [];",
  "              const importedIds = new Map();",
  "              for (const account of imported.accounts) {",
  "                let newId;",
  "                do { newId = \"acc_import_\" + Date.now().toString(36) + \"_\" + Math.random().toString(36).slice(2, 10); } while (usedIds.has(newId));",
  "                usedIds.add(newId);",
  "                const data = JSON.parse(JSON.stringify(account.data));",
  "                data.id = newId;",
  "                data.password = \"\";",
  "                additions.push({ id: newId, name: account.name, avatar: account.avatar, hasPass: false, data });",
  "                importedIds.set(account.id, newId);",
  "              }",
  "              const storedKeys = [];",
  "              const nextIndex = (Array.isArray(this.index) ? this.index : []).concat(additions.map(({ id, name, avatar }) => ({ id, name, avatar, hasPass: false })));",
  "              try {",
  "                for (const account of additions) {",
  "                  localStorage.setItem(this.DATA_PREFIX + account.id, JSON.stringify(account.data));",
  "                  storedKeys.push(this.DATA_PREFIX + account.id);",
  "                }",
  "                localStorage.setItem(this.IDX_KEY, JSON.stringify({ currentId: this.currentId, accounts: nextIndex }));",
  "              } catch (storageError) {",
  "                for (const key of storedKeys) { try { localStorage.removeItem(key); } catch (rollbackError) {} }",
  "                throw new Error(\"restore_storage_failed\");",
  "              }",
  "              this.index = nextIndex;",
  "              const selectedId = importedIds.get(imported.currentId);",
  "              this.loadAccount(selectedId);",
  "              this.openModal();",
  "              ui.toast(\"\" + additions.length + \"件のプロフィールを追加で復元しました。PINは再設定してください。\");",
  "              return;",
  "            }",
  "",
  "            const legacyValidation = validateLegacyProfileImport(imported);",
  "            if (!legacyValidation.ok) throw new Error(legacyValidation.code);",
  "            const overwriteApproved = window.confirm(\"旧形式のバックアップです。現在選択中のプロフィール「\" + (this.data && this.data.name || \"\") + \"」を上書きして復元します。続けますか？\");",
  "            if (!overwriteApproved) return;",
  "            imported.id = this.currentId;",
  "            localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(imported));",
  "            this.loadAccount(this.currentId);",
  "            this.openModal();",
  "            ui.toast(\"セーブデータを復元しました。\");",
  "          } catch (error) {",
  "            const code = String(error && error.message || \"\");",
  "            const message = code === \"restore_storage_failed\"",
  "              ? \"保存容量が不足しているため復元できませんでした。既存データは保持しています。\"",
  "              : code === \"unsupported_backup_format\" || code === \"invalid_backup_account\" || code === \"invalid_backup_current_account\"",
  "                ? \"バックアップ形式またはプロフィール情報が正しくありません。\"",
  "                : \"無効なJSONファイル、または復元できないデータです。\";",
  "            ui.toast(message);",
  "          }",
  "        };",
  "        reader.readAsText(file);",
  "      }"
].join("\n");

export function patchAccountDataProtection(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    "    const accountMgr = {",
    "    " + PATCH_MARKER + "\n    " + RUNTIME_HELPERS.replace(/\n/g, "\n    ") + "\n    const accountMgr = {",
    "account backup helper insertion"
  );

  patched = replaceExactlyOnce(
    patched,
    "      saveIndex() { try { localStorage.setItem(this.IDX_KEY, JSON.stringify({ currentId: this.currentId, accounts: this.index })); } catch (e) {} },",
    [
      "      reportStorageFailure() {",
      "        if (this.storageFailureNotified) return;",
      "        this.storageFailureNotified = true;",
      "        ui.toast(\"保存に失敗しました。ブラウザの保存容量を確認し、早めにバックアップを作成してください。\");",
      "      },",
      "      saveIndex() {",
      "        try {",
      "          localStorage.setItem(this.IDX_KEY, JSON.stringify({ currentId: this.currentId, accounts: this.index }));",
      "          return true;",
      "        } catch (e) { this.reportStorageFailure(); return false; }",
      "      },"
    ].join("\n"),
    "visible account index save failure"
  );

  const saveCurrentStart = patched.indexOf("      saveCurrent(");
  const nextAccountMethod = "\n      getActiveDeck()";
  const saveCurrentEnd = saveCurrentStart < 0 ? -1 : patched.indexOf(nextAccountMethod, saveCurrentStart);
  if (saveCurrentStart < 0 || saveCurrentEnd < 0) {
    throw new Error("Could not locate the account save method boundaries.");
  }
  const safeSaveCurrent = [
    "      saveCurrent() {",
    "        if (!this.data) return false;",
    "        let dataSaved = true;",
    "        try { localStorage.setItem(this.DATA_PREFIX + this.currentId, JSON.stringify(this.data)); }",
    "        catch (e) { dataSaved = false; this.reportStorageFailure(); }",
    "        const item = this.index.find(a => a.id === this.currentId);",
    "        let indexSaved = true;",
    "        if (item) {",
    "          item.name = this.data.name;",
    "          item.avatar = this.data.avatar;",
    "          item.hasPass = !!this.data.password;",
    "          indexSaved = this.saveIndex();",
    "        }",
    "        if (dataSaved && indexSaved) this.storageFailureNotified = false;",
    "        this.refreshUI();",
    "        return dataSaved && indexSaved;",
    "      },"
  ].join("\n");
  patched = patched.slice(0, saveCurrentStart) + safeSaveCurrent + patched.slice(saveCurrentEnd);

  patched = replaceExactlyOnce(
    patched,
    "      exportJson() {",
    EXPORT_METHOD + "\n      exportJson() {",
    "all-profile backup method"
  );

  const importStart = patched.indexOf("      importJson(e) {");
  const importEndMarker = "\n      }\n    };";
  const importEnd = importStart < 0 ? -1 : patched.indexOf(importEndMarker, importStart);
  if (importStart < 0 || importEnd < 0) throw new Error("Could not locate the account JSON import method.");
  const methodEnd = importEnd + "\n      }".length;
  patched = patched.slice(0, importStart) + IMPORT_METHOD + patched.slice(methodEnd);

  patched = replaceExactlyOnce(
    patched,
    'onclick="accountMgr.exportJson()"',
    'onclick="accountMgr.exportAllJson()"',
    "all-profile backup button"
  );
  patched = replaceExactlyOnce(
    patched,
    ">データ書き出し (JSON)</button>",
    ">全アカウント一括バックアップ</button>",
    "all-profile backup button label"
  );
  const restoreInputAnchor = 'onchange="accountMgr.importJson(event)"';
  const restoreInputAt = patched.indexOf(restoreInputAnchor);
  const restoreLabelStart = restoreInputAt < 0 ? -1 : patched.lastIndexOf("<label", restoreInputAt);
  const restoreLabelEnd = restoreLabelStart < 0 ? -1 : patched.indexOf(">", restoreLabelStart);
  const restoreInputTagStart = restoreInputAt < 0 ? -1 : patched.lastIndexOf("<input", restoreInputAt);
  if (restoreInputAt < 0 || restoreLabelEnd < 0 || restoreInputTagStart <= restoreLabelEnd) {
    throw new Error("Could not locate the account restore file input label.");
  }
  patched = patched.slice(0, restoreLabelEnd + 1) +
    "バックアップから復元（追加）" +
    patched.slice(restoreInputTagStart);

  patched = replaceExactlyOnce(
    patched,
    '        </label>\n      </div>\n    </div>\n  </div>\n\n  <div id="modal-card-detail"',
    '        </label>\n      </div>\n      <p class="mt-2 text-[10px] leading-relaxed text-slate-500">全プロフィールをまとめて保存できます。新形式の復元では既存データを残して追加し、PINは含めません。旧形式のJSONは選択中のプロフィールに復元できます。</p>\n    </div>\n  </div>\n\n  <div id="modal-card-detail"',
    "backup safety explanation"
  );

  return patched.replace("</head>", '<meta name="account-data-protection" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };
