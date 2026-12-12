/**
 * TimeNest full backup — localStorage + optional user book files (IndexedDB).
 * Format: { app, format, version, exportedAt, localStorage, books }
 */
const NestBackup = (() => {
  const FORMAT = "timenest-backup";
  const VERSION = 1;

  /** Keys we always care about (plus any other timenest.*) */
  const KNOWN_KEYS = [
    "timenest.v1",
    "timenest.theme",
    "timenest.lang",
    "timenest.skin",
    "timenest.senko.outfit",
    "timenest.feedback.v1",
    "timenest.seenGuide25",
    "timenest.books.meta",
    "timenest.books.progress",
    "timenest.books.prefs",
    "timenest.books.bookmarks",
    "timenest.books.hiddenBundled",
  ];

  function t(key, vars) {
    return typeof NestI18n !== "undefined" && NestI18n.t ? NestI18n.t(key, vars) : key;
  }

  function collectLocalStorage() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith("timenest.")) continue;
        out[k] = localStorage.getItem(k);
      }
    } catch (err) {
      console.warn("backup collect LS", err);
    }
    // ensure known keys appear even if null was never written
    KNOWN_KEYS.forEach((k) => {
      if (!(k in out)) {
        try {
          const v = localStorage.getItem(k);
          if (v != null) out[k] = v;
        } catch {
          /* ignore */
        }
      }
    });
    return out;
  }

  function applyLocalStorage(map) {
    if (!map || typeof map !== "object") return 0;
    let n = 0;
    Object.keys(map).forEach((k) => {
      if (!k.startsWith("timenest.")) return;
      try {
        const v = map[k];
        if (v == null) localStorage.removeItem(k);
        else localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
        n++;
      } catch (err) {
        console.warn("backup restore key", k, err);
      }
    });
    return n;
  }

  /**
   * @param {{ includeBooks?: boolean, onPersist?: () => void }} opts
   */
  async function build(opts = {}) {
    if (typeof opts.onPersist === "function") {
      try {
        opts.onPersist();
      } catch {
        /* ignore */
      }
    }

    const includeBooks = opts.includeBooks !== false;
    let books = null;
    if (includeBooks && typeof NestBooks !== "undefined" && NestBooks.exportForBackup) {
      books = await NestBooks.exportForBackup({ includeFiles: true });
    } else if (typeof NestBooks !== "undefined" && NestBooks.exportForBackup) {
      books = await NestBooks.exportForBackup({ includeFiles: false });
    }

    return {
      app: "TimeNest",
      format: FORMAT,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      includeBooks: !!(books && books.includeFiles),
      localStorage: collectLocalStorage(),
      books,
    };
  }

  async function exportToDownload(opts = {}) {
    const payload = await build(opts);
    const json = JSON.stringify(payload);
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a");
    const day = new Date().toISOString().slice(0, 10);
    a.href = URL.createObjectURL(blob);
    a.download = `timenest-backup-${day}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);

    const bookCount = payload.books?.records?.length || 0;
    const keys = Object.keys(payload.localStorage || {}).length;
    return {
      ok: true,
      bytes: json.length,
      keys,
      bookCount,
      includeBooks: payload.includeBooks,
    };
  }

  function isValidBackup(data) {
    if (!data || typeof data !== "object") return false;
    if (data.format && data.format !== FORMAT) return false;
    if (!data.localStorage || typeof data.localStorage !== "object") {
      // allow legacy partial: only books
      if (!data.books) return false;
    }
    return true;
  }

  /**
   * Restore backup then reload.
   * @param {object|string} data
   * @param {{ reload?: boolean }} opts
   */
  async function importPayload(data, opts = {}) {
    const payload = typeof data === "string" ? JSON.parse(data) : data;
    if (!isValidBackup(payload)) {
      throw new Error(t("backup.invalid"));
    }

    const keys = applyLocalStorage(payload.localStorage || {});

    let booksOk = true;
    if (payload.books && typeof NestBooks !== "undefined" && NestBooks.importFromBackup) {
      const r = await NestBooks.importFromBackup(payload.books);
      booksOk = !!(r && r.ok);
    }

    if (opts.reload !== false) {
      // Give IDB a tick to flush
      setTimeout(() => {
        location.reload();
      }, 80);
    }

    return { ok: true, keys, booksOk };
  }

  async function importFromFile(file, opts = {}) {
    if (!file) throw new Error(t("backup.noFile"));
    const text = await file.text();
    return importPayload(text, opts);
  }

  return {
    FORMAT,
    VERSION,
    build,
    exportToDownload,
    importPayload,
    importFromFile,
    isValidBackup,
    collectLocalStorage,
  };
})();
