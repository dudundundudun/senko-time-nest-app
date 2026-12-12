/**
 * TimeNest library + reader
 * Formats: PDF · TXT · MD · HTML · FB2 · EPUB · DOCX · ODT · RTF
 * + TOC · search · bookmarks · themes · immersive
 */
const NestBooks = (() => {
  const DB_NAME = "timenest.books.v1";
  const DB_STORE = "books";
  const PROGRESS_KEY = "timenest.books.progress";
  const META_KEY = "timenest.books.meta";
  const PREFS_KEY = "timenest.books.prefs";
  const BOOKMARKS_KEY = "timenest.books.bookmarks";
  const HIDDEN_KEY = "timenest.books.hiddenBundled";
  const F = () => (typeof NestBookFormats !== "undefined" ? NestBookFormats : null);

  let dbPromise = null;
  let catalog = [];
  let userMeta = [];
  let hiddenBundled = new Set(); // bundled ids user removed from library
  let progressMap = {};
  let bookmarksMap = {}; // bookId -> [{ id, label, page?, scrollPct?, chapterId?, at }]
  let prefs = {
    theme: "paper",
    fontPx: 18,
    lineHeight: 1.65,
    textWidth: "normal",
    scale: 1.15,
    /** page = one page; scroll = continuous strip */
    viewMode: "page",
    /** edges | sides | off — mouse click page turns */
    clickMode: "edges",
    /** page | scroll | zoom — wheel behavior (pdf page mode) */
    wheelMode: "page",
    doubleClickFit: true,
  };
  let pdfDoc = null;
  let currentBook = null;
  let currentPayload = null;
  let currentPage = 1;
  let currentScale = 1.15;
  let textFontPx = 18;
  let textLineHeight = 1.65;
  let textWidth = "normal";
  let renderToken = 0;
  let immersive = false;
  let chromeHideTimer = null;
  let searchHits = [];
  let searchIndex = -1;
  let scrollObserver = null;
  let scrollPaintToken = 0;
  let t = (k, v) => (typeof NestI18n !== "undefined" ? NestI18n.t(k, v) : k);

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  function idbGet(id) {
    return openDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readonly");
          const r = tx.objectStore(DB_STORE).get(id);
          r.onsuccess = () => resolve(r.result || null);
          r.onerror = () => reject(r.error);
        })
    );
  }

  function idbPut(record) {
    return openDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        })
    );
  }

  function idbDelete(id) {
    return openDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        })
    );
  }

  function idbAll() {
    return openDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readonly");
          const r = tx.objectStore(DB_STORE).getAll();
          r.onsuccess = () => resolve(r.result || []);
          r.onerror = () => reject(r.error);
        })
    );
  }

  function loadProgress() {
    try {
      progressMap = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}") || {};
    } catch {
      progressMap = {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap));
    } catch {
      /* ignore */
    }
  }

  function loadUserMeta() {
    try {
      userMeta = JSON.parse(localStorage.getItem(META_KEY) || "[]") || [];
    } catch {
      userMeta = [];
    }
  }

  function saveUserMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(userMeta));
    } catch {
      /* ignore */
    }
  }

  function loadHiddenBundled() {
    try {
      const arr = JSON.parse(localStorage.getItem(HIDDEN_KEY) || "[]") || [];
      hiddenBundled = new Set(Array.isArray(arr) ? arr : []);
    } catch {
      hiddenBundled = new Set();
    }
  }

  function saveHiddenBundled() {
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hiddenBundled]));
    } catch {
      /* ignore */
    }
  }

  function uid(prefix = "book") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function detectType(file) {
    if (F()) return F().detectType(file);
    const name = (file.name || "").toLowerCase();
    if (name.endsWith(".pdf")) return "pdf";
    if (name.endsWith(".md") || name.endsWith(".markdown")) return "markdown";
    if (name.endsWith(".txt")) return "text";
    return null;
  }

  function titleFromFilename(name) {
    return F() ? F().titleFromFilename(name) : String(name || "Book").replace(/\.\w+$/, "");
  }

  function formatLabel(type) {
    return F() ? F().formatLabel(type) : (type || "?").toUpperCase();
  }

  function loadBookmarks() {
    try {
      bookmarksMap = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "{}") || {};
    } catch {
      bookmarksMap = {};
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarksMap));
    } catch {
      /* ignore */
    }
  }

  function bookmarksFor(id) {
    return Array.isArray(bookmarksMap[id]) ? bookmarksMap[id] : [];
  }

  async function loadCatalog() {
    try {
      const res = await fetch("books/catalog.json", { cache: "no-store" });
      if (!res.ok) throw new Error("catalog");
      catalog = await res.json();
      if (!Array.isArray(catalog)) catalog = [];
    } catch {
      catalog = [
        {
          id: "severyanin-25-8",
          title: "2.5/8",
          author: "Матвей Северянин",
          subtitle: "Как управлять временем и изменить свою жизнь",
          type: "pdf",
          src: "books/25-8-severyanin.pdf",
          bundled: true,
          lang: "ru",
        },
        {
          id: "bishop-unfuck",
          title: "Unfu*k yourself",
          author: "Гэри Джон Бишоп",
          subtitle: "Парься меньше, живи больше",
          type: "fb2",
          src: "books/bishop-unfuck-yourself.fb2",
          bundled: true,
          lang: "ru",
        },
      ];
    }
  }

  function allBookCards() {
    const bundled = catalog
      .filter((b) => !hiddenBundled.has(b.id))
      .map((b) => ({
        ...b,
        source: "bundled",
        bundled: true,
      }));
    const user = userMeta.map((b) => ({
      ...b,
      source: "user",
      bundled: false,
    }));
    return [...bundled, ...user];
  }

  function getProgress(id) {
    return progressMap[id] || { page: 1, scroll: 0, scale: 1.15, fontPx: 18 };
  }

  function setProgress(id, partial) {
    progressMap[id] = { ...getProgress(id), ...partial, updatedAt: Date.now() };
    saveProgress();
  }

  function formatSize(n) {
    if (!n) return "";
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function progressLabel(id, type) {
    const p = getProgress(id);
    if (type === "pdf") {
      if (p.pageCount) return t("books.progressPage", { page: p.page || 1, total: p.pageCount });
      return t("books.progressPageSimple", { page: p.page || 1 });
    }
    if (p.scrollPct != null) return t("books.progressPct", { pct: Math.round(p.scrollPct) });
    return t("books.progressNew");
  }

  // type is used by library cards for format badge; progress uses scroll for all non-pdf

  // ─── library UI ────────────────────────────────────────────
  function renderLibrary() {
    const list = $("booksList");
    const empty = $("booksEmpty");
    const restoreRow = $("booksRestoreRow");
    if (!list) return;
    const books = allBookCards();
    list.innerHTML = "";
    books.forEach((book) => {
      const li = document.createElement("li");
      li.className = "book-card";
      const isBundled = !!(book.bundled || book.source === "bundled");
      const badge = isBundled
        ? `<span class="book-badge">${escapeHtml(t("books.bundled"))}</span>`
        : `<span class="book-badge user">${escapeHtml(t("books.yours"))}</span>`;
      const typeLabel = formatLabel(book.type);
      const bmCount = bookmarksFor(book.id).length;
      const delLabel = isBundled ? t("books.hide") : t("books.delete");
      li.innerHTML = `
        <div class="book-card-main">
          <div class="book-card-title-row">
            <h3 class="book-card-title">${escapeHtml(book.title)}</h3>
            ${badge}
            <span class="book-format-badge">${escapeHtml(typeLabel)}</span>
          </div>
          <p class="book-card-meta muted tiny">
            ${escapeHtml(book.author || "—")}
            ${book.size ? " · " + escapeHtml(formatSize(book.size)) : ""}
            ${bmCount ? " · ☆ " + bmCount : ""}
          </p>
          ${book.subtitle ? `<p class="book-card-sub muted tiny">${escapeHtml(book.subtitle)}</p>` : ""}
          <p class="book-card-progress muted tiny">${escapeHtml(progressLabel(book.id, book.type))}</p>
        </div>
        <div class="book-card-actions">
          <button type="button" class="btn primary book-open" data-id="${escapeHtml(book.id)}">${escapeHtml(t("books.open"))}</button>
          <button type="button" class="btn ghost book-del" data-id="${escapeHtml(book.id)}" data-bundled="${isBundled ? "1" : "0"}" title="${escapeHtml(delLabel)}">${escapeHtml(delLabel)}</button>
        </div>
      `;
      li.querySelector(".book-open")?.addEventListener("click", () => openBook(book.id));
      li.querySelector(".book-del")?.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await removeBook(book.id, isBundled);
      });
      list.appendChild(li);
    });
    if (empty) empty.hidden = books.length > 0;
    if (restoreRow) {
      restoreRow.hidden = hiddenBundled.size === 0;
      const btn = $("booksRestoreBtn");
      if (btn) {
        btn.textContent = t("books.restoreHidden", { n: hiddenBundled.size });
      }
    }
  }

  function clearBookData(id) {
    delete progressMap[id];
    saveProgress();
    if (bookmarksMap[id]) {
      delete bookmarksMap[id];
      saveBookmarks();
    }
  }

  /** Remove a user book from disk, or hide a bundled title from the library. */
  async function removeBook(id, isBundled) {
    const confirmKey = isBundled ? "books.hideConfirm" : "books.deleteConfirm";
    if (!confirm(t(confirmKey))) return false;

    if (isBundled) {
      hiddenBundled.add(id);
      saveHiddenBundled();
      clearBookData(id);
    } else {
      try {
        await idbDelete(id);
      } catch (err) {
        console.warn("idbDelete", err);
      }
      userMeta = userMeta.filter((b) => b.id !== id);
      saveUserMeta();
      clearBookData(id);
    }

    if (currentBook?.id === id) {
      currentBook = null;
      currentPayload = null;
      pdfDoc = null;
      showLibrary();
    }
    renderLibrary();
    if ($("companionLine")) {
      $("companionLine").textContent = isBundled ? t("books.hideOk") : t("books.deleteOk");
    }
    return true;
  }

  function restoreHiddenBundled() {
    hiddenBundled.clear();
    saveHiddenBundled();
    renderLibrary();
    if ($("companionLine")) $("companionLine").textContent = t("books.restoreOk");
  }

  async function removeUserBook(id) {
    return removeBook(id, false);
  }

  async function importFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    let added = 0;
    let skipped = 0;
    for (const file of files) {
      const type = detectType(file);
      if (!type) {
        skipped++;
        continue;
      }
      const buf = await file.arrayBuffer();
      let title = titleFromFilename(file.name);
      let author = "";
      // peek metadata for rich formats (non-pdf)
      if (type !== "pdf" && F()) {
        try {
          const peek = await F().parse(type, buf, file.name);
          if (peek.title) title = peek.title;
          if (peek.author) author = peek.author;
        } catch (err) {
          console.warn("import peek failed", file.name, err);
          // still store raw if possible for pdf-like binary failures on wrong type
        }
      }
      const id = uid("book");
      const record = {
        id,
        title,
        author,
        type,
        size: file.size,
        addedAt: Date.now(),
        fileName: file.name,
        mime: file.type || "",
        data: buf,
      };
      await idbPut(record);
      userMeta.unshift({
        id,
        title: record.title,
        author: record.author,
        type: record.type,
        size: record.size,
        addedAt: record.addedAt,
        fileName: record.fileName,
      });
      added++;
    }
    saveUserMeta();
    renderLibrary();
    if (typeof Senko !== "undefined") Senko.say("spoil", "care");
    if (skipped && $("companionLine")) {
      $("companionLine").textContent = t("books.importPartial", { added, skipped });
    } else if (added && $("companionLine")) {
      $("companionLine").textContent = t("books.importOk", { n: added });
    }
  }

  function loadPrefs() {
    try {
      prefs = { ...prefs, ...(JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {}) };
    } catch {
      /* ignore */
    }
    textFontPx = prefs.fontPx || 18;
    textLineHeight = prefs.lineHeight || 1.65;
    textWidth = prefs.textWidth || "normal";
    currentScale = prefs.scale || 1.15;
    if (prefs.viewMode !== "scroll") prefs.viewMode = "page";
    if (!["edges", "sides", "off"].includes(prefs.clickMode)) prefs.clickMode = "edges";
    if (!["page", "scroll", "zoom"].includes(prefs.wheelMode)) prefs.wheelMode = "page";
    if (typeof prefs.doubleClickFit !== "boolean") prefs.doubleClickFit = true;
  }

  function savePrefs() {
    prefs = {
      theme: prefs.theme || "paper",
      fontPx: textFontPx,
      lineHeight: textLineHeight,
      textWidth,
      scale: currentScale,
      viewMode: prefs.viewMode === "scroll" ? "scroll" : "page",
      clickMode: prefs.clickMode || "edges",
      wheelMode: prefs.wheelMode || "page",
      doubleClickFit: prefs.doubleClickFit !== false,
    };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
    syncQuickUi();
    applyClickModeUi();
  }

  function setViewMode(mode) {
    prefs.viewMode = mode === "scroll" ? "scroll" : "page";
    savePrefs();
    if (pdfDoc) renderPdfView();
    else applyTextViewMode();
  }

  function setClickMode(mode) {
    prefs.clickMode = ["edges", "sides", "off"].includes(mode) ? mode : "edges";
    savePrefs();
  }

  function setWheelMode(mode) {
    prefs.wheelMode = ["page", "scroll", "zoom"].includes(mode) ? mode : "page";
    savePrefs();
  }

  function syncQuickUi() {
    const pageOn = prefs.viewMode !== "scroll";
    $("qViewPage")?.classList.toggle("is-active", pageOn);
    $("qViewScroll")?.classList.toggle("is-active", !pageOn);
    $("setViewPage")?.classList.toggle("is-active", pageOn);
    $("setViewScroll")?.classList.toggle("is-active", !pageOn);

    ["edges", "sides", "off"].forEach((m) => {
      const on = prefs.clickMode === m;
      const cap = m[0].toUpperCase() + m.slice(1);
      $(`qClick${cap}`)?.classList.toggle("is-active", on);
      $(`setClick${cap}`)?.classList.toggle("is-active", on);
    });
    // ids: qClickEdges, qClickSides, qClickOff
    $("qClickEdges")?.classList.toggle("is-active", prefs.clickMode === "edges");
    $("qClickSides")?.classList.toggle("is-active", prefs.clickMode === "sides");
    $("qClickOff")?.classList.toggle("is-active", prefs.clickMode === "off");
    $("setClickEdges")?.classList.toggle("is-active", prefs.clickMode === "edges");
    $("setClickSides")?.classList.toggle("is-active", prefs.clickMode === "sides");
    $("setClickOff")?.classList.toggle("is-active", prefs.clickMode === "off");

    $("qWheelPage")?.classList.toggle("is-active", prefs.wheelMode === "page");
    $("qWheelScroll")?.classList.toggle("is-active", prefs.wheelMode === "scroll");
    $("qWheelZoom")?.classList.toggle("is-active", prefs.wheelMode === "zoom");
    $("setWheelPage")?.classList.toggle("is-active", prefs.wheelMode === "page");
    $("setWheelScroll")?.classList.toggle("is-active", prefs.wheelMode === "scroll");
    $("setWheelZoom")?.classList.toggle("is-active", prefs.wheelMode === "zoom");

    if ($("setDblFit")) $("setDblFit").checked = prefs.doubleClickFit !== false;

    const z = `${Math.round(currentScale * 100)}%`;
    if ($("qZoomLabel")) $("qZoomLabel").textContent = z;
    if ($("readerZoomLabel")) $("readerZoomLabel").textContent = z;
    if ($("qFontLabel")) $("qFontLabel").textContent = `${textFontPx}px`;
    if ($("readerFontLabel")) $("readerFontLabel").textContent = `${textFontPx}px`;

    const hint = $("readerClickHint");
    if (hint) {
      if (prefs.clickMode === "off") {
        hint.hidden = true;
      } else {
        hint.hidden = false;
        hint.textContent =
          prefs.clickMode === "sides" ? t("books.clickHintSides") : t("books.clickHintEdges");
      }
    }
  }

  function applyClickModeUi() {
    const wrap = $("readerStageWrap");
    const reader = $("booksReader");
    if (wrap) wrap.dataset.click = prefs.clickMode || "edges";
    if (reader) {
      reader.dataset.view = prefs.viewMode || "page";
      reader.dataset.wheel = prefs.wheelMode || "page";
    }
    const showTaps = prefs.clickMode === "edges";
    if ($("readerTapPrev")) $("readerTapPrev").hidden = !showTaps;
    if ($("readerTapNext")) $("readerTapNext").hidden = !showTaps;
  }

  function disconnectScrollObserver() {
    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }
  }

  // ─── reader ────────────────────────────────────────────────
  function closeDrawers() {
    ["readerTocDrawer", "readerSearchDrawer", "readerBookmarkDrawer"].forEach((id) => {
      if ($(id)) $(id).hidden = true;
    });
  }

  function showLibrary() {
    exitImmersive({ silent: true });
    exitBrowserFullscreen();
    if ($("booksLibrary")) $("booksLibrary").hidden = false;
    if ($("booksReader")) $("booksReader").hidden = true;
    currentBook = null;
    currentPayload = null;
    pdfDoc = null;
    searchHits = [];
    searchIndex = -1;
    setSettingsOpen(false);
    closeDrawers();
  }

  function showReader() {
    if ($("booksLibrary")) $("booksLibrary").hidden = true;
    if ($("booksReader")) $("booksReader").hidden = false;
    applyTheme(prefs.theme || "paper");
    revealChrome();
  }

  function setSettingsOpen(on) {
    const panel = $("readerSettings");
    const btn = $("readerSettingsBtn");
    if (panel) panel.hidden = !on;
    if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
  }

  function applyTheme(theme) {
    prefs.theme = theme === "sepia" || theme === "night" ? theme : "paper";
    const reader = $("booksReader");
    const stage = $("readerStage");
    if (reader) reader.dataset.theme = prefs.theme;
    if (stage) stage.dataset.theme = prefs.theme;
    if ($("readerThemeSelect") && $("readerThemeSelect").value !== prefs.theme) {
      $("readerThemeSelect").value = prefs.theme;
    }
    savePrefs();
  }

  function cycleTheme() {
    const order = ["paper", "sepia", "night"];
    const i = order.indexOf(prefs.theme || "paper");
    applyTheme(order[(i + 1) % order.length]);
  }

  function setImmersive(on) {
    immersive = !!on;
    document.body.classList.toggle("reader-immersive", immersive);
    if ($("readerImmersiveBtn")) {
      $("readerImmersiveBtn").classList.toggle("is-active", immersive);
      $("readerImmersiveBtn").title = immersive ? t("books.immersiveExit") : t("books.immersive");
    }
    if (immersive) {
      revealChrome();
      scheduleChromeHide();
      // fit PDF after layout settles
      setTimeout(() => {
        if (pdfDoc) fitWidth().catch(() => {});
      }, 80);
    } else {
      clearChromeHide();
      document.body.classList.remove("reader-chrome-hidden");
    }
  }

  function exitImmersive(opts = {}) {
    if (!immersive && !opts.force) return;
    setImmersive(false);
  }

  function toggleImmersive() {
    setImmersive(!immersive);
  }

  function clearChromeHide() {
    if (chromeHideTimer) {
      clearTimeout(chromeHideTimer);
      chromeHideTimer = null;
    }
  }

  function revealChrome() {
    document.body.classList.remove("reader-chrome-hidden");
    clearChromeHide();
    if (immersive) scheduleChromeHide();
  }

  function scheduleChromeHide() {
    clearChromeHide();
    if (!immersive) return;
    chromeHideTimer = setTimeout(() => {
      if (!immersive) return;
      // don't hide while settings open
      if ($("readerSettings") && !$("readerSettings").hidden) return;
      document.body.classList.add("reader-chrome-hidden");
    }, 2800);
  }

  function isBrowserFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  async function enterBrowserFullscreen() {
    const el = $("booksReader");
    if (!el) return;
    try {
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch {
      /* user gesture / denied — fall back to immersive */
      setImmersive(true);
    }
    updateFsButton();
  }

  async function exitBrowserFullscreen() {
    try {
      if (isBrowserFullscreen()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch {
      /* ignore */
    }
    updateFsButton();
  }

  async function toggleBrowserFullscreen() {
    if (isBrowserFullscreen()) await exitBrowserFullscreen();
    else await enterBrowserFullscreen();
  }

  function updateFsButton() {
    const btn = $("readerFullscreenBtn");
    if (!btn) return;
    const on = isBrowserFullscreen();
    btn.classList.toggle("is-active", on);
    btn.title = on ? t("books.fullscreenExit") : t("books.fullscreen");
  }

  async function resolveBook(id) {
    const bundled = catalog.find((b) => b.id === id);
    if (bundled) return { ...bundled, source: "bundled" };
    const rec = await idbGet(id);
    if (rec) return { ...rec, source: "user", bundled: false };
    return null;
  }

  async function getBookBytes(book) {
    if (book.source === "bundled" || book.bundled) {
      const res = await fetch(book.src);
      if (!res.ok) throw new Error("fetch failed");
      return await res.arrayBuffer();
    }
    if (book.data) return book.data;
    const rec = await idbGet(book.id);
    if (!rec?.data) throw new Error("no data");
    return rec.data;
  }

  async function openBook(id) {
    const book = await resolveBook(id);
    if (!book) return;
    currentBook = book;
    currentPayload = null;
    searchHits = [];
    searchIndex = -1;
    closeDrawers();
    showReader();
    const prog = getProgress(id);
    currentPage = prog.page || 1;
    currentScale = prog.scale || prefs.scale || 1.15;
    textFontPx = prog.fontPx || prefs.fontPx || 18;
    textLineHeight = prog.lineHeight || prefs.lineHeight || 1.65;
    textWidth = prog.textWidth || prefs.textWidth || "normal";

    if ($("readerTitle")) $("readerTitle").textContent = book.title;
    if ($("readerAuthor")) {
      $("readerAuthor").textContent = [book.author, book.subtitle].filter(Boolean).join(" · ");
    }
    if ($("readerFormatPill")) {
      $("readerFormatPill").hidden = false;
      $("readerFormatPill").textContent = formatLabel(book.type);
    }
    if ($("readerStatsPill")) {
      $("readerStatsPill").hidden = true;
      $("readerStatsPill").textContent = "";
    }
    syncSettingsUi();
    renderBookmarksList();

    const stage = $("readerStage");
    if (stage) stage.innerHTML = `<p class="muted reader-loading">${escapeHtml(t("books.loading"))}</p>`;

    try {
      if (book.type === "pdf") {
        await openPdf(book);
      } else {
        await openRichContent(book);
      }
      // restore chapter anchor if any
      const ch = prog.chapterId;
      if (ch && stage) {
        const el = stage.querySelector(`#${CSS.escape(ch)}`);
        if (el) el.scrollIntoView({ block: "start" });
      }
      if (typeof Senko !== "undefined") Senko.say("idleSoft", "care");
    } catch (err) {
      console.error(err);
      if (stage) {
        stage.innerHTML = `<p class="empty">${escapeHtml(t("books.loadError"))}<br/><span class="muted tiny">${escapeHtml(String(err.message || err))}</span></p>`;
      }
    }
  }

  function setStatsPill(words) {
    const el = $("readerStatsPill");
    if (!el) return;
    if (!words) {
      el.hidden = true;
      return;
    }
    const mins = F() ? F().readingMinutes(words) : Math.max(1, Math.round(words / 220));
    el.hidden = false;
    el.textContent = t("books.stats", { words, mins });
  }

  function renderToc() {
    const list = $("readerTocList");
    const empty = $("readerTocEmpty");
    if (!list) return;
    const chapters = currentPayload?.chapters || [];
    list.innerHTML = "";
    chapters.forEach((ch) => {
      const li = document.createElement("li");
      li.innerHTML = `<button type="button" class="reader-toc-item">${escapeHtml(ch.title)}</button>`;
      li.querySelector("button")?.addEventListener("click", () => {
        const stage = $("readerStage");
        const el = stage?.querySelector(`#${CSS.escape(ch.id)}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          if (currentBook) setProgress(currentBook.id, { chapterId: ch.id });
        }
        closeDrawers();
        revealChrome();
      });
      list.appendChild(li);
    });
    if (empty) empty.hidden = chapters.length > 0;
  }

  function ensurePdfJs() {
    return typeof pdfjsLib !== "undefined";
  }

  function setModeUi(mode) {
    document.querySelectorAll("[data-reader-mode='pdf']").forEach((el) => {
      el.hidden = mode !== "pdf";
    });
    document.querySelectorAll("[data-reader-mode='text']").forEach((el) => {
      el.hidden = mode !== "text";
    });
    document.querySelectorAll("[data-quick='pdf']").forEach((el) => {
      el.hidden = mode !== "pdf";
    });
    document.querySelectorAll("[data-quick='text']").forEach((el) => {
      el.hidden = mode !== "text";
    });
    const reader = $("booksReader");
    if (reader) reader.dataset.mode = mode;
    applyClickModeUi();
    syncQuickUi();
  }

  function syncSettingsUi() {
    if ($("readerThemeSelect")) $("readerThemeSelect").value = prefs.theme || "paper";
    if ($("readerZoomLabel")) $("readerZoomLabel").textContent = `${Math.round(currentScale * 100)}%`;
    if ($("readerFontLabel")) $("readerFontLabel").textContent = `${textFontPx}px`;
    if ($("readerLineLabel")) $("readerLineLabel").textContent = String(textLineHeight);
  }

  async function openPdf(book) {
    if (!ensurePdfJs()) throw new Error("pdf.js missing");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";
    const bytes = await getBookBytes(book);
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(bytes) });
    pdfDoc = await loadingTask.promise;
    const total = pdfDoc.numPages;
    if (currentPage > total) currentPage = total;
    if (currentPage < 1) currentPage = 1;
    setModeUi("pdf");
    setProgress(book.id, { page: currentPage, pageCount: total, scale: currentScale });
    updatePageChrome(total);
    await renderPdfView();
  }

  async function renderPdfView() {
    if (!pdfDoc || !currentBook) return;
    disconnectScrollObserver();
    if (prefs.viewMode === "scroll") await renderPdfScroll();
    else await renderPdfPage();
    syncQuickUi();
    applyClickModeUi();
  }

  async function paintPageToCanvas(pageNum) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: currentScale });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    canvas.className = "reader-pdf-canvas";
    canvas.dataset.page = String(pageNum);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    await page.render({ canvasContext: ctx, viewport }).promise;
    return { canvas, height: viewport.height, width: viewport.width };
  }

  async function renderPdfPage() {
    if (!pdfDoc || !currentBook) return;
    const token = ++renderToken;
    const stage = $("readerStage");
    if (!stage) return;

    stage.onscroll = null;
    const painted = await paintPageToCanvas(currentPage);
    if (token !== renderToken) return;

    stage.innerHTML = "";
    stage.appendChild(painted.canvas);
    stage.className = "reader-stage reader-stage-pdf is-page";
    stage.dataset.theme = prefs.theme || "paper";
    stage.scrollTop = 0;

    setProgress(currentBook.id, {
      page: currentPage,
      pageCount: pdfDoc.numPages,
      scale: currentScale,
    });
    savePrefs();
    updatePageChrome(pdfDoc.numPages);
  }

  async function renderPdfScroll() {
    if (!pdfDoc || !currentBook) return;
    const token = ++renderToken;
    const stage = $("readerStage");
    if (!stage) return;

    const total = pdfDoc.numPages;
    // estimate slot height from current page
    const sample = await paintPageToCanvas(currentPage);
    if (token !== renderToken) return;
    const slotH = Math.ceil(sample.height + 20);

    stage.innerHTML = "";
    stage.className = "reader-stage reader-stage-pdf is-scroll";
    stage.dataset.theme = prefs.theme || "paper";

    const strip = document.createElement("div");
    strip.className = "reader-pdf-strip";
    strip.id = "readerPdfStrip";

    for (let i = 1; i <= total; i++) {
      const slot = document.createElement("div");
      slot.className = "reader-pdf-slot";
      slot.dataset.page = String(i);
      slot.style.minHeight = `${slotH}px`;
      slot.innerHTML = `<span class="reader-pdf-slot-label">${i}</span>`;
      strip.appendChild(slot);
    }
    stage.appendChild(strip);

    // put already painted current page into its slot
    const curSlot = strip.querySelector(`[data-page="${currentPage}"]`);
    if (curSlot) {
      curSlot.innerHTML = "";
      curSlot.appendChild(sample.canvas);
      curSlot.dataset.rendered = "1";
      curSlot.style.minHeight = "";
    }

    const paintToken = ++scrollPaintToken;
    scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting || paintToken !== scrollPaintToken) return;
          const slot = en.target;
          if (slot.dataset.rendered === "1") return;
          const n = Number(slot.dataset.page);
          slot.dataset.rendered = "pending";
          paintPageToCanvas(n)
            .then((p) => {
              if (paintToken !== scrollPaintToken || !slot.isConnected) return;
              slot.innerHTML = "";
              slot.appendChild(p.canvas);
              slot.dataset.rendered = "1";
              slot.style.minHeight = "";
            })
            .catch(() => {
              slot.dataset.rendered = "";
            });
        });
      },
      { root: stage, rootMargin: "280px 0px", threshold: 0.01 }
    );

    strip.querySelectorAll(".reader-pdf-slot").forEach((s) => scrollObserver.observe(s));

    // jump to current page
    requestAnimationFrame(() => {
      const target = strip.querySelector(`[data-page="${currentPage}"]`);
      if (target) {
        stage.scrollTop = Math.max(0, target.offsetTop - 8);
      }
    });

    let scrollT = null;
    stage.onscroll = () => {
      if (scrollT) clearTimeout(scrollT);
      scrollT = setTimeout(() => updatePageFromScrollStrip(stage, strip, total), 80);
      if (immersive) revealChrome();
    };

    setProgress(currentBook.id, {
      page: currentPage,
      pageCount: total,
      scale: currentScale,
    });
    savePrefs();
    updatePageChrome(total);
  }

  function updatePageFromScrollStrip(stage, strip, total) {
    if (!stage || !strip) return;
    const mid = stage.scrollTop + stage.clientHeight * 0.35;
    let best = 1;
    let bestDist = Infinity;
    strip.querySelectorAll(".reader-pdf-slot").forEach((slot) => {
      const top = slot.offsetTop;
      const bottom = top + slot.offsetHeight;
      const center = (top + bottom) / 2;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = Number(slot.dataset.page) || 1;
      }
      // also if mid is inside slot
      if (mid >= top && mid <= bottom) best = Number(slot.dataset.page) || best;
    });
    if (best !== currentPage) {
      currentPage = Math.max(1, Math.min(total, best));
      updatePageChrome(total);
      if (currentBook) {
        setProgress(currentBook.id, { page: currentPage, pageCount: total, scale: currentScale });
      }
    }
  }

  function applyTextViewMode() {
    const stage = $("readerStage");
    const reader = $("booksReader");
    if (reader) reader.dataset.view = prefs.viewMode || "page";
    if (!stage || pdfDoc) return;
    stage.classList.toggle("is-page", prefs.viewMode === "page");
    stage.classList.toggle("is-scroll", prefs.viewMode !== "page");
    // page mode for text: snap scroll on page turns via click/wheel
  }

  function updatePageChrome(total) {
    const tot = total || (pdfDoc ? pdfDoc.numPages : 0);
    if ($("readerPageLabel")) {
      $("readerPageLabel").textContent = t("books.pageOf", {
        page: currentPage,
        total: tot || "?",
      });
    }
    if ($("readerOfLabel")) $("readerOfLabel").textContent = `/ ${tot || "—"}`;
    if ($("readerPageInput")) {
      $("readerPageInput").value = String(currentPage);
      $("readerPageInput").max = String(tot || 9999);
    }
    if ($("readerProgress") && tot) {
      $("readerProgress").min = "1";
      $("readerProgress").max = String(tot);
      $("readerProgress").value = String(currentPage);
    }
    const atStart = currentPage <= 1;
    const atEnd = tot ? currentPage >= tot : false;
    ["readerPrev", "readerFirst", "readerTapPrev"].forEach((id) => {
      if ($(id)) $(id).disabled = atStart;
    });
    ["readerNext", "readerLast", "readerTapNext"].forEach((id) => {
      if ($(id)) $(id).disabled = atEnd;
    });
    if ($("readerZoomLabel")) {
      $("readerZoomLabel").textContent = `${Math.round(currentScale * 100)}%`;
    }
    if ($("qZoomLabel")) $("qZoomLabel").textContent = `${Math.round(currentScale * 100)}%`;
    setModeUi("pdf");
    syncQuickUi();
  }

  function updateTextChrome() {
    const stage = $("readerStage");
    if (!stage) return;
    const max = stage.scrollHeight - stage.clientHeight;
    const pct = max > 0 ? Math.round((stage.scrollTop / max) * 100) : 0;
    if ($("readerPageLabel")) {
      $("readerPageLabel").textContent = t("books.progressPct", { pct });
    }
    if ($("readerTextPct")) $("readerTextPct").textContent = `${pct}%`;
    if ($("readerProgress")) {
      $("readerProgress").min = "0";
      $("readerProgress").max = "100";
      $("readerProgress").value = String(pct);
    }
    if ($("readerFontLabel")) $("readerFontLabel").textContent = `${textFontPx}px`;
    if ($("readerLineLabel")) $("readerLineLabel").textContent = String(textLineHeight);
    setModeUi("text");
  }

  function applyTextStyles() {
    const art = document.querySelector("#readerStage .reader-text");
    if (!art) return;
    art.style.fontSize = `${textFontPx}px`;
    art.style.lineHeight = String(textLineHeight);
    art.dataset.width = textWidth;
  }

  async function openRichContent(book) {
    pdfDoc = null;
    const bytes = await getBookBytes(book);
    const stage = $("readerStage");
    if (!stage) return;

    let payload;
    if (F()) {
      payload = await F().parse(book.type || "text", bytes, book.fileName || book.title);
    } else {
      const text = new TextDecoder("utf-8").decode(bytes);
      payload = { kind: "text", text, chapters: [], words: 0 };
    }
    currentPayload = payload;

    // Prefer metadata from file when better
    if (payload.title && (!book.bundled || !book.title)) {
      if ($("readerTitle")) $("readerTitle").textContent = payload.title;
    }
    if (payload.author) {
      if ($("readerAuthor")) {
        const sub = book.subtitle ? ` · ${book.subtitle}` : "";
        $("readerAuthor").textContent = payload.author + sub;
      }
    }
    setStatsPill(payload.words);
    renderToc();

    stage.className = "reader-stage reader-stage-text";
    stage.dataset.theme = prefs.theme || "paper";
    const article = document.createElement("article");
    article.className = "reader-text";
    article.id = "readerArticle";

    if (payload.kind === "html") {
      article.innerHTML = payload.html || "";
    } else {
      article.innerHTML = `<pre class="reader-pre">${escapeHtml(payload.text || "")}</pre>`;
    }

    stage.innerHTML = "";
    stage.appendChild(article);
    applyTextStyles();
    applyTextViewMode();
    applyClickModeUi();

    const prog = getProgress(book.id);
    requestAnimationFrame(() => {
      if (prog.scrollPct != null && stage.scrollHeight > stage.clientHeight) {
        const max = stage.scrollHeight - stage.clientHeight;
        stage.scrollTop = (Number(prog.scrollPct) / 100) * max;
      } else if (prog.scroll) {
        stage.scrollTop = prog.scroll;
      }
      updateTextChrome();
    });

    stage.onscroll = () => {
      if (!currentBook) return;
      const max = stage.scrollHeight - stage.clientHeight;
      const pct = max > 0 ? (stage.scrollTop / max) * 100 : 0;
      setProgress(currentBook.id, {
        scroll: stage.scrollTop,
        scrollPct: pct,
        fontPx: textFontPx,
        lineHeight: textLineHeight,
        textWidth,
      });
      updateTextChrome();
      if (immersive) revealChrome();
    };

    updateTextChrome();
    syncQuickUi();
  }

  // ─── search ────────────────────────────────────────────────
  function clearSearchHighlights() {
    const stage = $("readerStage");
    if (!stage) return;
    stage.querySelectorAll("mark.reader-hit").forEach((m) => {
      const parent = m.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
    searchHits = [];
    searchIndex = -1;
    if ($("readerSearchCount")) $("readerSearchCount").textContent = "0";
    if ($("readerSearchHits")) $("readerSearchHits").innerHTML = "";
  }

  function runSearch(query) {
    clearSearchHighlights();
    const q = (query || "").trim();
    if (!q || pdfDoc) {
      if (pdfDoc && $("readerSearchHits")) {
        $("readerSearchHits").innerHTML = `<li class="muted tiny">${escapeHtml(t("books.searchPdfHint"))}</li>`;
      }
      return;
    }
    const article = $("readerArticle") || $("readerStage");
    if (!article) return;

    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.nodeValue && n.nodeValue.toLowerCase().includes(q.toLowerCase())) nodes.push(n);
    }

    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    nodes.forEach((node) => {
      const text = node.nodeValue;
      const frag = document.createDocumentFragment();
      let last = 0;
      let m;
      const localRe = new RegExp(re.source, "gi");
      while ((m = localRe.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const mark = document.createElement("mark");
        mark.className = "reader-hit";
        mark.textContent = m[0];
        frag.appendChild(mark);
        searchHits.push(mark);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });

    if ($("readerSearchCount")) {
      $("readerSearchCount").textContent = String(searchHits.length);
    }
    const hitsList = $("readerSearchHits");
    if (hitsList) {
      hitsList.innerHTML = "";
      searchHits.slice(0, 40).forEach((mark, i) => {
        const ctx = (mark.parentElement?.textContent || mark.textContent || "").replace(/\s+/g, " ").trim();
        const li = document.createElement("li");
        li.innerHTML = `<button type="button" class="reader-toc-item">${escapeHtml(ctx.slice(0, 100))}</button>`;
        li.querySelector("button")?.addEventListener("click", () => jumpSearch(i));
        hitsList.appendChild(li);
      });
    }
    if (searchHits.length) jumpSearch(0);
  }

  function jumpSearch(i) {
    if (!searchHits.length) return;
    searchIndex = ((i % searchHits.length) + searchHits.length) % searchHits.length;
    searchHits.forEach((m) => m.classList.remove("is-current"));
    const mark = searchHits[searchIndex];
    mark.classList.add("is-current");
    mark.scrollIntoView({ behavior: "smooth", block: "center" });
    if ($("readerSearchCount")) {
      $("readerSearchCount").textContent = `${searchIndex + 1} / ${searchHits.length}`;
    }
  }

  // ─── bookmarks ─────────────────────────────────────────────
  function addBookmarkHere() {
    if (!currentBook) return;
    const id = currentBook.id;
    if (!bookmarksMap[id]) bookmarksMap[id] = [];
    let label = "";
    let page = null;
    let scrollPct = null;
    let chapterId = null;
    if (pdfDoc) {
      page = currentPage;
      label = t("books.pageOf", { page: currentPage, total: pdfDoc.numPages });
    } else {
      const stage = $("readerStage");
      const max = stage ? stage.scrollHeight - stage.clientHeight : 0;
      scrollPct = max > 0 ? Math.round((stage.scrollTop / max) * 100) : 0;
      // nearest heading
      const heads = stage ? [...stage.querySelectorAll("h1,h2,h3,h4")] : [];
      let best = null;
      heads.forEach((h) => {
        if (h.offsetTop <= (stage.scrollTop || 0) + 40) best = h;
      });
      if (best) {
        chapterId = best.id || null;
        label = best.textContent.trim().slice(0, 80);
      } else {
        label = t("books.progressPct", { pct: scrollPct });
      }
    }
    bookmarksMap[id].unshift({
      id: uid("bm"),
      label: label || t("books.bookmark"),
      page,
      scrollPct,
      chapterId,
      at: Date.now(),
    });
    bookmarksMap[id] = bookmarksMap[id].slice(0, 50);
    saveBookmarks();
    renderBookmarksList();
    renderLibrary();
    if ($("readerBookmarkBtn")) $("readerBookmarkBtn").textContent = "★";
    setTimeout(() => {
      if ($("readerBookmarkBtn")) $("readerBookmarkBtn").textContent = "☆";
    }, 800);
  }

  function renderBookmarksList() {
    const list = $("readerBookmarkList");
    const empty = $("readerBookmarkEmpty");
    if (!list || !currentBook) return;
    const items = bookmarksFor(currentBook.id);
    list.innerHTML = "";
    items.forEach((bm) => {
      const li = document.createElement("li");
      li.className = "reader-bm-item";
      li.innerHTML = `
        <button type="button" class="reader-toc-item bm-go">${escapeHtml(bm.label)}</button>
        <button type="button" class="btn ghost btn-sm bm-del">×</button>
      `;
      li.querySelector(".bm-go")?.addEventListener("click", () => {
        if (pdfDoc && bm.page) goToPage(bm.page);
        else {
          const stage = $("readerStage");
          if (bm.chapterId && stage) {
            const el = stage.querySelector(`#${CSS.escape(bm.chapterId)}`);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "start" });
              closeDrawers();
              return;
            }
          }
          if (stage && bm.scrollPct != null) {
            const max = stage.scrollHeight - stage.clientHeight;
            stage.scrollTop = max > 0 ? (bm.scrollPct / 100) * max : 0;
          }
        }
        closeDrawers();
      });
      li.querySelector(".bm-del")?.addEventListener("click", () => {
        bookmarksMap[currentBook.id] = bookmarksFor(currentBook.id).filter((x) => x.id !== bm.id);
        saveBookmarks();
        renderBookmarksList();
        renderLibrary();
      });
      list.appendChild(li);
    });
    if (empty) empty.hidden = items.length > 0;
  }

  function openDrawer(which) {
    closeDrawers();
    setSettingsOpen(false);
    if (which === "toc") {
      renderToc();
      if ($("readerTocDrawer")) $("readerTocDrawer").hidden = false;
    } else if (which === "search") {
      if ($("readerSearchDrawer")) $("readerSearchDrawer").hidden = false;
      $("readerSearchInput")?.focus();
    } else if (which === "bm") {
      renderBookmarksList();
      if ($("readerBookmarkDrawer")) $("readerBookmarkDrawer").hidden = false;
    }
    revealChrome();
  }

  async function goPage(delta) {
    if (pdfDoc) {
      const next = currentPage + delta;
      if (next < 1 || next > pdfDoc.numPages) return;
      currentPage = next;
      if (prefs.viewMode === "scroll") {
        const stage = $("readerStage");
        const slot = stage?.querySelector(`.reader-pdf-slot[data-page="${currentPage}"]`);
        if (slot) stage.scrollTop = Math.max(0, slot.offsetTop - 8);
        updatePageChrome(pdfDoc.numPages);
        setProgress(currentBook.id, {
          page: currentPage,
          pageCount: pdfDoc.numPages,
          scale: currentScale,
        });
      } else {
        await renderPdfPage();
      }
      return;
    }
    // text: page mode = jump by viewport
    const stage = $("readerStage");
    if (!stage) return;
    const step = Math.max(120, stage.clientHeight * 0.92);
    stage.scrollBy({ top: delta * step, behavior: "smooth" });
  }

  async function goToPage(n) {
    if (!pdfDoc) return;
    const page = Math.max(1, Math.min(pdfDoc.numPages, Number(n) || 1));
    currentPage = page;
    if (prefs.viewMode === "scroll") {
      const stage = $("readerStage");
      const slot = stage?.querySelector(`.reader-pdf-slot[data-page="${currentPage}"]`);
      if (slot) stage.scrollTop = Math.max(0, slot.offsetTop - 8);
      updatePageChrome(pdfDoc.numPages);
      setProgress(currentBook.id, {
        page: currentPage,
        pageCount: pdfDoc.numPages,
        scale: currentScale,
      });
    } else {
      await renderPdfPage();
    }
  }

  async function goFirst() {
    if (!pdfDoc) return;
    await goToPage(1);
  }

  async function goLast() {
    if (!pdfDoc) return;
    await goToPage(pdfDoc.numPages);
  }

  async function zoom(delta) {
    if (!pdfDoc) return;
    currentScale = Math.max(0.5, Math.min(3, Math.round((currentScale + delta) * 100) / 100));
    await renderPdfView();
  }

  async function setZoom(scale) {
    if (!pdfDoc) return;
    currentScale = Math.max(0.5, Math.min(3, Math.round(scale * 100) / 100));
    await renderPdfView();
  }

  async function fitWidth() {
    if (!pdfDoc) return;
    const stage = $("readerStage");
    if (!stage) return;
    const page = await pdfDoc.getPage(currentPage);
    const base = page.getViewport({ scale: 1 });
    const pad = 32;
    const w = Math.max(200, stage.clientWidth - pad);
    await setZoom(w / base.width);
  }

  async function fitPage() {
    if (!pdfDoc) return;
    const stage = $("readerStage");
    if (!stage) return;
    const page = await pdfDoc.getPage(currentPage);
    const base = page.getViewport({ scale: 1 });
    const pad = 28;
    const w = Math.max(200, stage.clientWidth - pad);
    const h = Math.max(200, stage.clientHeight - pad);
    await setZoom(Math.min(w / base.width, h / base.height));
  }

  function handleStageClick(e) {
    if (!readerIsOpen()) return;
    if (prefs.clickMode === "off" || prefs.clickMode === "edges") return;
    // ignore UI chrome / links / buttons
    if (e.target.closest("a, button, input, select, textarea, .reader-tap")) return;
    const stage = $("readerStage");
    if (!stage || !stage.contains(e.target)) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const left = x < rect.width * 0.5;
    if (pdfDoc) {
      goPage(left ? -1 : 1);
    } else {
      goPage(left ? -1 : 1);
    }
  }

  function handleStageDblClick(e) {
    if (!readerIsOpen() || !prefs.doubleClickFit) return;
    if (e.target.closest("a, button, input")) return;
    if (pdfDoc) fitPage();
  }

  function handleStageWheel(e) {
    if (!readerIsOpen()) return;
    const stage = $("readerStage");
    if (!stage || !stage.contains(e.target)) return;

    // Ctrl+wheel always zooms PDF
    if (pdfDoc && (e.ctrlKey || e.metaKey || prefs.wheelMode === "zoom")) {
      e.preventDefault();
      zoom(e.deltaY > 0 ? -0.1 : 0.1);
      return;
    }

    if (pdfDoc && prefs.viewMode === "page" && prefs.wheelMode === "page") {
      e.preventDefault();
      goPage(e.deltaY > 0 ? 1 : -1);
      return;
    }

    if (!pdfDoc && prefs.viewMode === "page") {
      e.preventDefault();
      goPage(e.deltaY > 0 ? 1 : -1);
    }
    // else native scroll
  }

  function changeFont(delta) {
    textFontPx = Math.max(13, Math.min(32, textFontPx + delta));
    applyTextStyles();
    savePrefs();
    if (currentBook) {
      setProgress(currentBook.id, { fontPx: textFontPx, lineHeight: textLineHeight, textWidth });
    }
    updateTextChrome();
    syncQuickUi();
  }

  function changeLineHeight(delta) {
    textLineHeight = Math.round(Math.max(1.25, Math.min(2.2, textLineHeight + delta)) * 100) / 100;
    applyTextStyles();
    savePrefs();
    if (currentBook) {
      setProgress(currentBook.id, { fontPx: textFontPx, lineHeight: textLineHeight, textWidth });
    }
    updateTextChrome();
  }

  function setTextWidth(w) {
    textWidth = w === "narrow" || w === "wide" ? w : "normal";
    applyTextStyles();
    savePrefs();
    if (currentBook) {
      setProgress(currentBook.id, { fontPx: textFontPx, lineHeight: textLineHeight, textWidth });
    }
  }

  function onProgressInput(val) {
    if (pdfDoc) {
      goToPage(val);
      return;
    }
    const stage = $("readerStage");
    if (!stage || !stage.classList.contains("reader-stage-text")) return;
    const max = stage.scrollHeight - stage.clientHeight;
    stage.scrollTop = max > 0 ? (Number(val) / 100) * max : 0;
  }

  function readerIsOpen() {
    return $("booksReader") && !$("booksReader").hidden;
  }

  function bind() {
    $("booksAddBtn")?.addEventListener("click", () => $("booksFileInput")?.click());
    $("booksFileInput")?.addEventListener("change", async (e) => {
      const input = e.target;
      await importFiles(input.files);
      input.value = "";
    });
    $("booksRestoreBtn")?.addEventListener("click", () => restoreHiddenBundled());

    const lib = $("booksLibrary");
    if (lib) {
      ["dragenter", "dragover"].forEach((ev) => {
        lib.addEventListener(ev, (e) => {
          e.preventDefault();
          lib.classList.add("is-drag");
        });
      });
      ["dragleave", "drop"].forEach((ev) => {
        lib.addEventListener(ev, (e) => {
          e.preventDefault();
          lib.classList.remove("is-drag");
        });
      });
      lib.addEventListener("drop", async (e) => {
        const files = e.dataTransfer?.files;
        if (files?.length) await importFiles(files);
      });
    }

    $("readerBack")?.addEventListener("click", () => {
      showLibrary();
      renderLibrary();
    });
    $("readerPrev")?.addEventListener("click", () => goPage(-1));
    $("readerNext")?.addEventListener("click", () => goPage(1));
    $("readerFirst")?.addEventListener("click", () => goFirst());
    $("readerLast")?.addEventListener("click", () => goLast());
    $("readerTapPrev")?.addEventListener("click", () => goPage(-1));
    $("readerTapNext")?.addEventListener("click", () => goPage(1));
    $("readerZoomOut")?.addEventListener("click", () => zoom(-0.1));
    $("readerZoomIn")?.addEventListener("click", () => zoom(0.1));
    $("readerZoomOut2")?.addEventListener("click", () => zoom(-0.1));
    $("readerZoomIn2")?.addEventListener("click", () => zoom(0.1));
    $("readerFitWidth")?.addEventListener("click", () => fitWidth());
    $("readerFitPage")?.addEventListener("click", () => fitPage());
    $("qZoomOut")?.addEventListener("click", () => zoom(-0.1));
    $("qZoomIn")?.addEventListener("click", () => zoom(0.1));
    $("qFitWidth")?.addEventListener("click", () => fitWidth());
    $("qFitPage")?.addEventListener("click", () => fitPage());
    $("qFontDown")?.addEventListener("click", () => changeFont(-1));
    $("qFontUp")?.addEventListener("click", () => changeFont(1));
    $("readerFontDown")?.addEventListener("click", () => changeFont(-1));
    $("readerFontUp")?.addEventListener("click", () => changeFont(1));
    $("readerFontDown2")?.addEventListener("click", () => changeFont(-1));
    $("readerFontUp2")?.addEventListener("click", () => changeFont(1));
    $("readerLineDown")?.addEventListener("click", () => changeLineHeight(-0.05));
    $("readerLineUp")?.addEventListener("click", () => changeLineHeight(0.05));
    $("readerWidthNarrow")?.addEventListener("click", () => setTextWidth("narrow"));
    $("readerWidthNormal")?.addEventListener("click", () => setTextWidth("normal"));
    $("readerWidthWide")?.addEventListener("click", () => setTextWidth("wide"));
    $("readerPageInput")?.addEventListener("change", () => {
      goToPage($("readerPageInput").value);
    });
    $("readerProgress")?.addEventListener("input", (e) => {
      onProgressInput(e.target.value);
    });
    $("readerScrollTop")?.addEventListener("click", () => {
      const stage = $("readerStage");
      if (stage) stage.scrollTop = 0;
    });

    // Quick + settings: view / click / wheel
    $("qViewPage")?.addEventListener("click", () => setViewMode("page"));
    $("qViewScroll")?.addEventListener("click", () => setViewMode("scroll"));
    $("setViewPage")?.addEventListener("click", () => setViewMode("page"));
    $("setViewScroll")?.addEventListener("click", () => setViewMode("scroll"));
    $("qClickEdges")?.addEventListener("click", () => setClickMode("edges"));
    $("qClickSides")?.addEventListener("click", () => setClickMode("sides"));
    $("qClickOff")?.addEventListener("click", () => setClickMode("off"));
    $("setClickEdges")?.addEventListener("click", () => setClickMode("edges"));
    $("setClickSides")?.addEventListener("click", () => setClickMode("sides"));
    $("setClickOff")?.addEventListener("click", () => setClickMode("off"));
    $("qWheelPage")?.addEventListener("click", () => setWheelMode("page"));
    $("qWheelScroll")?.addEventListener("click", () => setWheelMode("scroll"));
    $("qWheelZoom")?.addEventListener("click", () => setWheelMode("zoom"));
    $("setWheelPage")?.addEventListener("click", () => setWheelMode("page"));
    $("setWheelScroll")?.addEventListener("click", () => setWheelMode("scroll"));
    $("setWheelZoom")?.addEventListener("click", () => setWheelMode("zoom"));
    $("setDblFit")?.addEventListener("change", (e) => {
      prefs.doubleClickFit = !!e.target.checked;
      savePrefs();
    });

    // Stage mouse
    const stage = $("readerStage");
    if (stage) {
      stage.addEventListener("click", handleStageClick);
      stage.addEventListener("dblclick", handleStageDblClick);
      stage.addEventListener("wheel", handleStageWheel, { passive: false });
    }

    $("readerSettingsBtn")?.addEventListener("click", () => {
      const panel = $("readerSettings");
      const open = panel && panel.hidden;
      setSettingsOpen(!!open);
      revealChrome();
    });
    $("readerThemeBtn")?.addEventListener("click", () => {
      cycleTheme();
      revealChrome();
    });
    $("readerThemeSelect")?.addEventListener("change", (e) => {
      applyTheme(e.target.value);
    });
    $("readerImmersiveBtn")?.addEventListener("click", () => toggleImmersive());
    $("readerFullscreenBtn")?.addEventListener("click", () => toggleBrowserFullscreen());

    $("readerTocBtn")?.addEventListener("click", () => openDrawer("toc"));
    $("readerSearchBtn")?.addEventListener("click", () => openDrawer("search"));
    $("readerBookmarkBtn")?.addEventListener("click", () => openDrawer("bm"));
    $("readerTocClose")?.addEventListener("click", () => closeDrawers());
    $("readerSearchClose")?.addEventListener("click", () => closeDrawers());
    $("readerBookmarkClose")?.addEventListener("click", () => closeDrawers());
    $("readerBookmarkAdd")?.addEventListener("click", () => addBookmarkHere());
    $("readerSearchGo")?.addEventListener("click", () => runSearch($("readerSearchInput")?.value));
    $("readerSearchInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runSearch($("readerSearchInput")?.value);
      }
    });
    $("readerSearchPrev")?.addEventListener("click", () => jumpSearch(searchIndex - 1));
    $("readerSearchNext")?.addEventListener("click", () => jumpSearch(searchIndex + 1));

    document.addEventListener("fullscreenchange", () => {
      updateFsButton();
      if (isBrowserFullscreen()) {
        setImmersive(true);
        setTimeout(() => {
          if (pdfDoc) fitWidth().catch(() => {});
        }, 100);
      }
    });
    document.addEventListener("webkitfullscreenchange", () => updateFsButton());

    // chrome auto-hide interactions
    const reader = $("booksReader");
    if (reader) {
      ["mousemove", "pointerdown", "touchstart"].forEach((ev) => {
        reader.addEventListener(ev, () => {
          if (readerIsOpen()) revealChrome();
        });
      });
    }

    window.addEventListener("resize", () => {
      if (!readerIsOpen() || !pdfDoc) return;
      clearTimeout(window.__tnReaderResize);
      window.__tnReaderResize = setTimeout(() => {
        // keep current fit intent: if near page-fit ratios, re-fit page
        if (immersive || isBrowserFullscreen() || prefs.viewMode === "page") {
          fitPage().catch(() => fitWidth());
        }
      }, 180);
    });

    document.addEventListener("keydown", (e) => {
      if (!readerIsOpen()) return;
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) {
        if (e.key === "Escape") e.target.blur();
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        if ($("readerSettings") && !$("readerSettings").hidden) {
          setSettingsOpen(false);
          return;
        }
        if (isBrowserFullscreen()) {
          exitBrowserFullscreen();
          return;
        }
        if (immersive) {
          exitImmersive();
          return;
        }
        showLibrary();
        renderLibrary();
        return;
      }

      if ((e.key === "f" || e.key === "F") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        openDrawer("search");
        return;
      }
      if ((e.key === "b" || e.key === "B") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        addBookmarkHere();
        return;
      }
      if (e.key === "F3" || ((e.key === "g" || e.key === "G") && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        if (e.shiftKey) jumpSearch(searchIndex - 1);
        else jumpSearch(searchIndex + 1);
        return;
      }
      if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleImmersive();
        return;
      }
      if ((e.key === "t" || e.key === "T") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        cycleTheme();
        return;
      }
      if ((e.key === "s" || e.key === "S") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const panel = $("readerSettings");
        setSettingsOpen(panel ? panel.hidden : true);
        return;
      }
      if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        openDrawer("toc");
        return;
      }

      if (pdfDoc) {
        if (e.key === "ArrowLeft" || e.key === "PageUp" || e.key === "h") {
          e.preventDefault();
          goPage(-1);
        } else if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " " || e.key === "l") {
          e.preventDefault();
          goPage(1);
        } else if (e.key === "Home") {
          e.preventDefault();
          goFirst();
        } else if (e.key === "End") {
          e.preventDefault();
          goLast();
        } else if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          zoom(0.1);
        } else if (e.key === "-" || e.key === "_") {
          e.preventDefault();
          zoom(-0.1);
        } else if (e.key === "0") {
          e.preventDefault();
          fitWidth();
        }
      } else {
        const stage = $("readerStage");
        if (!stage) return;
        if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
          e.preventDefault();
          stage.scrollBy({ top: stage.clientHeight * 0.9, behavior: "smooth" });
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          stage.scrollBy({ top: -stage.clientHeight * 0.9, behavior: "smooth" });
        } else if (e.key === "Home") {
          e.preventDefault();
          stage.scrollTop = 0;
        } else if (e.key === "End") {
          e.preventDefault();
          stage.scrollTop = stage.scrollHeight;
        } else if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          changeFont(1);
        } else if (e.key === "-" || e.key === "_") {
          e.preventDefault();
          changeFont(-1);
        }
      }
      revealChrome();
    });
  }

  async function init() {
    t = (k, v) => (typeof NestI18n !== "undefined" ? NestI18n.t(k, v) : k);
    loadPrefs();
    loadProgress();
    loadBookmarks();
    loadUserMeta();
    loadHiddenBundled();
    await loadCatalog();
    try {
      const all = await idbAll();
      if (all.length && !userMeta.length) {
        userMeta = all.map((r) => ({
          id: r.id,
          title: r.title,
          author: r.author || "",
          type: r.type,
          size: r.size,
          addedAt: r.addedAt,
          fileName: r.fileName,
        }));
        saveUserMeta();
      }
    } catch {
      /* ignore */
    }
    applyTheme(prefs.theme || "paper");
    applyClickModeUi();
    syncQuickUi();
    bind();
    renderLibrary();
    showLibrary();
  }

  function onLangChange() {
    t = (k, v) => (typeof NestI18n !== "undefined" ? NestI18n.t(k, v) : k);
    renderLibrary();
    if (currentBook && pdfDoc) updatePageChrome(pdfDoc.numPages);
    else if (currentBook) updateTextChrome();
    updateFsButton();
    if ($("readerImmersiveBtn")) {
      $("readerImmersiveBtn").title = immersive ? t("books.immersiveExit") : t("books.immersive");
    }
  }

  function refresh() {
    renderLibrary();
  }

  /** Serialize user books (IDB + meta/progress/bookmarks/prefs/hidden) for NestBackup. */
  async function exportForBackup(opts = {}) {
    const includeFiles = opts.includeFiles !== false;
    loadUserMeta();
    loadProgress();
    loadBookmarks();
    loadPrefs();
    loadHiddenBundled();
    let records = [];
    if (includeFiles) {
      try {
        const all = await idbAll();
        records = (all || []).map((r) => {
          const out = {
            id: r.id,
            title: r.title || "",
            author: r.author || "",
            type: r.type || "text",
            size: r.size || 0,
            addedAt: r.addedAt || null,
            fileName: r.fileName || "",
          };
          if (r.data) {
            out.dataBase64 = arrayBufferToBase64(r.data);
          }
          return out;
        });
      } catch (err) {
        console.warn("books export idb", err);
      }
    }
    return {
      meta: userMeta.slice(),
      progress: { ...progressMap },
      bookmarks: JSON.parse(JSON.stringify(bookmarksMap || {})),
      prefs: { ...prefs },
      hiddenBundled: [...hiddenBundled],
      records,
      includeFiles,
    };
  }

  async function importFromBackup(payload) {
    if (!payload || typeof payload !== "object") return { ok: false, reason: "empty" };

    const records = Array.isArray(payload.records) ? payload.records : [];
    const restoreFiles =
      payload.includeFiles === true || records.some((r) => r && r.dataBase64);

    // When backup includes file blobs, replace entire IDB library (even if empty)
    if (restoreFiles) {
      try {
        const existing = await idbAll();
        for (const r of existing || []) {
          await idbDelete(r.id);
        }
      } catch (err) {
        console.warn("books clear idb", err);
      }
      for (const r of records) {
        if (!r || !r.id || !r.dataBase64) continue;
        try {
          const data = base64ToArrayBuffer(r.dataBase64);
          await idbPut({
            id: r.id,
            title: r.title || "Book",
            author: r.author || "",
            type: r.type || "text",
            size: r.size || data.byteLength,
            addedAt: r.addedAt || Date.now(),
            fileName: r.fileName || "",
            data,
          });
        } catch (err) {
          console.warn("books import decode", r.id, err);
        }
      }
    }

    if (Array.isArray(payload.meta)) {
      userMeta = payload.meta;
      saveUserMeta();
    } else if (Array.isArray(payload.records)) {
      userMeta = payload.records.map((r) => ({
        id: r.id,
        title: r.title,
        author: r.author || "",
        type: r.type,
        size: r.size,
        addedAt: r.addedAt,
        fileName: r.fileName,
      }));
      saveUserMeta();
    }

    if (payload.progress && typeof payload.progress === "object") {
      progressMap = payload.progress;
      saveProgress();
    }
    if (payload.bookmarks && typeof payload.bookmarks === "object") {
      bookmarksMap = payload.bookmarks;
      saveBookmarks();
    }
    if (payload.prefs && typeof payload.prefs === "object") {
      prefs = { ...prefs, ...payload.prefs };
      savePrefs();
    }
    if (Array.isArray(payload.hiddenBundled)) {
      hiddenBundled = new Set(payload.hiddenBundled);
      saveHiddenBundled();
    }

    currentBook = null;
    currentPayload = null;
    pdfDoc = null;
    renderLibrary();
    showLibrary();
    return { ok: true };
  }

  function arrayBufferToBase64(buf) {
    const bytes = buf instanceof ArrayBuffer ? new Uint8Array(buf) : new Uint8Array(buf.buffer || buf);
    const chunk = 0x8000;
    let binary = "";
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function base64ToArrayBuffer(b64) {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  return {
    init,
    refresh,
    onLangChange,
    openBook,
    showLibrary,
    setImmersive,
    toggleImmersive,
    exportForBackup,
    importFromBackup,
  };
})();
