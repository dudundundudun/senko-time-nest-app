/**
 * In-app notes about inaccuracies (text, bugs, UX) — local only, exportable.
 */
const NestFeedback = (() => {
  const KEY = "timenest.feedback.v1";

  function loadAll() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveAll(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function uid() {
    return `fb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function currentTab() {
    const active = document.querySelector(".tab.active");
    return active?.dataset?.tab || "";
  }

  function contextSnapshot() {
    return {
      tab: currentTab(),
      lang: typeof NestI18n !== "undefined" ? NestI18n.getLang() : "en",
      theme: document.documentElement.getAttribute("data-theme") || "light",
      path: location.pathname + location.hash,
      ua: navigator.userAgent.slice(0, 160),
    };
  }

  function add(entry) {
    const list = loadAll();
    const item = {
      id: uid(),
      createdAt: new Date().toISOString(),
      status: "open", // open | fixed
      kind: entry.kind || "text",
      where: (entry.where || "").trim(),
      wrong: (entry.wrong || "").trim(),
      better: (entry.better || "").trim(),
      note: (entry.note || "").trim(),
      context: entry.context || contextSnapshot(),
    };
    list.unshift(item);
    saveAll(list);
    return item;
  }

  function setStatus(id, status) {
    const list = loadAll();
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return false;
    list[i].status = status;
    list[i].updatedAt = new Date().toISOString();
    saveAll(list);
    return true;
  }

  function remove(id) {
    saveAll(loadAll().filter((x) => x.id !== id));
  }

  function clearResolved() {
    saveAll(loadAll().filter((x) => x.status !== "fixed"));
  }

  function exportJson() {
    return JSON.stringify(
      {
        app: "TimeNest",
        exportedAt: new Date().toISOString(),
        items: loadAll(),
      },
      null,
      2
    );
  }

  function openCount() {
    return loadAll().filter((x) => x.status === "open").length;
  }

  return {
    loadAll,
    add,
    setStatus,
    remove,
    clearResolved,
    exportJson,
    openCount,
    contextSnapshot,
  };
})();
