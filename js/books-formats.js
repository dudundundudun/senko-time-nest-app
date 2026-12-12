/**
 * TimeNest book format helpers
 * PDF handled by pdf.js; this module: text, md, html, fb2, epub, docx, odt
 */
const NestBookFormats = (() => {
  const EXT_MAP = {
    pdf: "pdf",
    txt: "text",
    text: "text",
    md: "markdown",
    markdown: "markdown",
    html: "html",
    htm: "html",
    xhtml: "html",
    fb2: "fb2",
    epub: "epub",
    docx: "docx",
    odt: "odt",
    rtf: "rtf",
  };

  function detectType(file) {
    const name = (file.name || "").toLowerCase();
    const mime = (file.type || "").toLowerCase();
    for (const [ext, type] of Object.entries(EXT_MAP)) {
      if (name.endsWith("." + ext)) return type;
    }
    if (mime === "application/pdf") return "pdf";
    if (mime.includes("epub")) return "epub";
    if (mime.includes("wordprocessingml") || mime.includes("msword")) return "docx";
    if (mime.includes("opendocument.text")) return "odt";
    if (mime === "text/html" || mime === "application/xhtml+xml") return "html";
    if (mime.startsWith("text/")) return "text";
    if (mime.includes("fictionbook") || name.endsWith(".fb2.zip")) return "fb2";
    return null; // unsupported
  }

  function titleFromFilename(name) {
    return String(name || "Book")
      .replace(/\.(pdf|txt|text|md|markdown|html?|xhtml|fb2|epub|docx|odt|rtf)$/i, "")
      .replace(/[_]+/g, " ")
      .trim() || "Book";
  }

  function formatLabel(type) {
    const map = {
      pdf: "PDF",
      text: "TXT",
      markdown: "MD",
      html: "HTML",
      fb2: "FB2",
      epub: "EPUB",
      docx: "DOCX",
      odt: "ODT",
      rtf: "RTF",
    };
    return map[type] || (type || "?").toUpperCase();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function decodeBytes(buf, preferred) {
    const bytes = buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf;
    // strip UTF-8 BOM
    let start = 0;
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) start = 3;
    // UTF-16 LE BOM
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      return new TextDecoder("utf-16le").decode(bytes);
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      return new TextDecoder("utf-16be").decode(bytes);
    }
    const tryEnc = preferred ? [preferred, "utf-8", "windows-1251"] : ["utf-8", "windows-1251"];
    for (const enc of tryEnc) {
      try {
        const dec = new TextDecoder(enc, { fatal: enc === "utf-8" && !preferred });
        return dec.decode(start ? bytes.subarray(start) : bytes);
      } catch {
        /* next */
      }
    }
    return new TextDecoder("utf-8", { fatal: false }).decode(start ? bytes.subarray(start) : bytes);
  }

  function wordCount(htmlOrText) {
    const text = String(htmlOrText || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) return 0;
    return text.split(/\s+/).length;
  }

  function readingMinutes(words, wpm = 220) {
    if (!words) return 0;
    return Math.max(1, Math.round(words / wpm));
  }

  function simpleMarkdown(src) {
    const lines = String(src).replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inList = false;
    const chapters = [];
    const flushList = () => {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
    };
    for (const raw of lines) {
      const line = raw;
      if (/^###\s+/.test(line)) {
        flushList();
        const title = line.replace(/^###\s+/, "");
        const id = `ch_${chapters.length}`;
        chapters.push({ id, title: title.slice(0, 120) });
        html += `<h4 id="${id}">${inlineMd(title)}</h4>`;
      } else if (/^##\s+/.test(line)) {
        flushList();
        const title = line.replace(/^##\s+/, "");
        const id = `ch_${chapters.length}`;
        chapters.push({ id, title: title.slice(0, 120) });
        html += `<h3 id="${id}">${inlineMd(title)}</h3>`;
      } else if (/^#\s+/.test(line)) {
        flushList();
        const title = line.replace(/^#\s+/, "");
        const id = `ch_${chapters.length}`;
        chapters.push({ id, title: title.slice(0, 120) });
        html += `<h2 id="${id}">${inlineMd(title)}</h2>`;
      } else if (/^[-*]\s+/.test(line)) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += `<li>${inlineMd(line.replace(/^[-*]\s+/, ""))}</li>`;
      } else if (!line.trim()) {
        flushList();
      } else {
        flushList();
        html += `<p>${inlineMd(line)}</p>`;
      }
    }
    flushList();
    return { html, chapters };
  }

  function inlineMd(s) {
    let out = escapeHtml(s);
    out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*(.+?)\*/g, "<em>$1</em>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    return out;
  }

  /** Strip scripts/styles/events from HTML fragments */
  function sanitizeHtml(html) {
    let s = String(html || "");
    s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
    s = s.replace(/<style[\s\S]*?<\/style>/gi, "");
    s = s.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    s = s.replace(/javascript:/gi, "");
    s = s.replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
    s = s.replace(/<object[\s\S]*?<\/object>/gi, "");
    s = s.replace(/<embed[\s\S]*?>/gi, "");
    return s;
  }

  function extractChaptersFromHtml(html) {
    const chapters = [];
    const re = /<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/gi;
    let m;
    let i = 0;
    let out = html;
    // assign ids if missing
    out = out.replace(re, (full, level, attrs, inner) => {
      const title = inner.replace(/<[^>]+>/g, "").trim().slice(0, 120) || `Section ${i + 1}`;
      let id = "";
      const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      if (idMatch) id = idMatch[1];
      else {
        id = `ch_${i}`;
        attrs = `${attrs} id="${id}"`;
      }
      chapters.push({ id, title, level: Number(level) });
      i++;
      return `<h${level}${attrs}>${inner}</h${level}>`;
    });
    return { html: out, chapters };
  }

  function parseFb2(xmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "application/xml");
    if (doc.querySelector("parsererror")) {
      // retry as text/xml with cleaned control chars
      const cleaned = xmlText.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");
      const doc2 = parser.parseFromString(cleaned, "text/xml");
      if (doc2.querySelector("parsererror")) throw new Error("Invalid FB2");
      return parseFb2Doc(doc2);
    }
    return parseFb2Doc(doc);
  }

  function parseFb2Doc(doc) {
    const textContent = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
    const titleInfo = doc.querySelector("title-info") || doc.querySelector("title-info".toUpperCase());
    // FB2 is often namespaced — use getElementsByTagName-like local names
    function findAll(local) {
      return [...doc.getElementsByTagName("*")].filter(
        (n) => n.localName && n.localName.toLowerCase() === local.toLowerCase()
      );
    }
    function findOne(local, root = doc) {
      const all = [...root.getElementsByTagName("*")].filter(
        (n) => n.localName && n.localName.toLowerCase() === local.toLowerCase()
      );
      return all[0] || null;
    }

    const ti = findOne("title-info") || findOne("titleinfo");
    let bookTitle = "";
    let author = "";
    if (ti) {
      bookTitle = textContent(findOne("book-title", ti) || findOne("booktitle", ti));
      const authors = [...ti.getElementsByTagName("*")].filter(
        (n) => n.localName && n.localName.toLowerCase() === "author"
      );
      author = authors
        .map((a) => {
          const fn = textContent(
            [...a.getElementsByTagName("*")].find((n) => n.localName?.toLowerCase() === "first-name")
          );
          const ln = textContent(
            [...a.getElementsByTagName("*")].find((n) => n.localName?.toLowerCase() === "last-name")
          );
          const nick = textContent(
            [...a.getElementsByTagName("*")].find((n) => n.localName?.toLowerCase() === "nickname")
          );
          return [fn, ln].filter(Boolean).join(" ") || nick;
        })
        .filter(Boolean)
        .join(", ");
    }

    // images
    const binaries = {};
    findAll("binary").forEach((b) => {
      const id = b.getAttribute("id");
      const ctype = b.getAttribute("content-type") || "image/jpeg";
      if (id) binaries[id] = `data:${ctype};base64,${(b.textContent || "").replace(/\s+/g, "")}`;
    });

    const chapters = [];
    let html = "";
    let chIndex = 0;

    function convertNode(node) {
      if (node.nodeType === 3) return escapeHtml(node.textContent || "");
      if (node.nodeType !== 1) return "";
      const name = (node.localName || node.nodeName || "").toLowerCase();
      const kids = () => [...node.childNodes].map(convertNode).join("");

      if (name === "p") return `<p>${kids()}</p>`;
      if (name === "empty-line" || name === "emptyline") return "<br/>";
      if (name === "strong" || name === "b") return `<strong>${kids()}</strong>`;
      if (name === "emphasis" || name === "em" || name === "i") return `<em>${kids()}</em>`;
      if (name === "strikethrough") return `<s>${kids()}</s>`;
      if (name === "sub") return `<sub>${kids()}</sub>`;
      if (name === "sup") return `<sup>${kids()}</sup>`;
      if (name === "code" || name === "style") return `<code>${kids()}</code>`;
      if (name === "a") {
        const href = node.getAttribute("l:href") || node.getAttribute("href") || "";
        return href.startsWith("#") ? `<a href="${escapeHtml(href)}">${kids()}</a>` : kids();
      }
      if (name === "image") {
        const href =
          node.getAttribute("l:href") ||
          node.getAttributeNS("http://www.w3.org/1999/xlink", "href") ||
          node.getAttribute("href") ||
          "";
        const id = href.replace(/^#/, "");
        if (binaries[id]) return `<img class="reader-img" src="${binaries[id]}" alt="" />`;
        return "";
      }
      if (name === "subtitle") return `<h4>${kids()}</h4>`;
      if (name === "text-author") return `<p class="reader-text-author"><em>${kids()}</em></p>`;
      if (name === "cite" || name === "epigraph" || name === "poem" || name === "stanza") {
        return `<blockquote class="reader-${name}">${kids()}</blockquote>`;
      }
      if (name === "v") return `<p class="reader-verse">${kids()}</p>`;
      if (name === "title") {
        // section title
        return "";
      }
      if (name === "section") {
        const titleEl = [...node.children].find((c) => (c.localName || "").toLowerCase() === "title");
        let titleText = "";
        if (titleEl) {
          titleText = titleEl.textContent.replace(/\s+/g, " ").trim();
        }
        const id = `ch_${chIndex++}`;
        if (titleText) chapters.push({ id, title: titleText.slice(0, 140) });
        const body = [...node.childNodes]
          .filter((c) => (c.localName || "").toLowerCase() !== "title")
          .map(convertNode)
          .join("");
        const heading = titleText ? `<h2 id="${id}">${escapeHtml(titleText)}</h2>` : `<div id="${id}"></div>`;
        return `<section class="reader-section">${heading}${body}</section>`;
      }
      if (name === "body") {
        // skip notes body optionally — still include
        return kids();
      }
      if (name === "description" || name === "binary" || name === "stylesheet") return "";
      return kids();
    }

    const bodies = findAll("body");
    if (bodies.length) {
      bodies.forEach((b) => {
        const nameAttr = (b.getAttribute("name") || "").toLowerCase();
        if (nameAttr === "notes" || nameAttr === "comments") {
          html += `<hr/><h2>${escapeHtml(nameAttr)}</h2>`;
        }
        html += convertNode(b);
      });
    } else {
      html = `<pre class="reader-pre">${escapeHtml(doc.documentElement?.textContent || "")}</pre>`;
    }

    return {
      type: "html",
      title: bookTitle || "",
      author: author || "",
      html: sanitizeHtml(html),
      chapters,
    };
  }

  async function ensureZip() {
    if (typeof JSZip === "undefined") throw new Error("JSZip missing");
    return JSZip;
  }

  async function parseEpub(arrayBuffer) {
    const JSZip = await ensureZip();
    const zip = await JSZip.loadAsync(arrayBuffer);
    const containerXml = await zip.file("META-INF/container.xml")?.async("string");
    if (!containerXml) throw new Error("Invalid EPUB: no container");
    const containerDoc = new DOMParser().parseFromString(containerXml, "application/xml");
    const rootPath =
      containerDoc.querySelector("rootfile")?.getAttribute("full-path") ||
      [...containerDoc.getElementsByTagName("*")].find((n) => n.localName === "rootfile")?.getAttribute(
        "full-path"
      );
    if (!rootPath) throw new Error("Invalid EPUB: no rootfile");
    const opfDir = rootPath.includes("/") ? rootPath.replace(/\/[^/]+$/, "/") : "";
    const opfText = await zip.file(rootPath)?.async("string");
    if (!opfText) throw new Error("Invalid EPUB: missing opf");
    const opf = new DOMParser().parseFromString(opfText, "application/xml");

    function opfAll(local) {
      return [...opf.getElementsByTagName("*")].filter(
        (n) => n.localName && n.localName.toLowerCase() === local.toLowerCase()
      );
    }

    const title =
      opfAll("title")
        .map((n) => n.textContent.trim())
        .find(Boolean) || "";
    const author =
      opfAll("creator")
        .map((n) => n.textContent.trim())
        .filter(Boolean)
        .join(", ") || "";

    const manifest = {};
    opfAll("item").forEach((item) => {
      const id = item.getAttribute("id");
      const href = item.getAttribute("href");
      const media = item.getAttribute("media-type") || "";
      if (id && href) manifest[id] = { href, media };
    });

    const spine = opfAll("itemref")
      .map((ir) => ir.getAttribute("idref"))
      .filter((id) => id && manifest[id]);

    // Resolve relative path from opf dir
    function resolve(href) {
      if (!href) return "";
      if (/^https?:/i.test(href) || href.startsWith("data:")) return href;
      const base = opfDir + href;
      // normalize ../
      const parts = [];
      base.split("/").forEach((p) => {
        if (p === "..") parts.pop();
        else if (p && p !== ".") parts.push(p);
      });
      return parts.join("/");
    }

    // Load images as data URLs for offline
    const imageCache = {};
    async function loadImage(href) {
      const path = resolve(href);
      if (imageCache[path]) return imageCache[path];
      const file = zip.file(path) || zip.file(decodeURIComponent(path));
      if (!file) return "";
      const blob = await file.async("base64");
      const ext = path.split(".").pop()?.toLowerCase();
      const mime =
        ext === "png"
          ? "image/png"
          : ext === "gif"
            ? "image/gif"
            : ext === "webp"
              ? "image/webp"
              : ext === "svg"
                ? "image/svg+xml"
                : "image/jpeg";
      imageCache[path] = `data:${mime};base64,${blob}`;
      return imageCache[path];
    }

    const chapters = [];
    let html = "";
    let idx = 0;

    for (const id of spine) {
      const item = manifest[id];
      if (!item) continue;
      if (!/html|xml/i.test(item.media) && !/\.x?html?$/i.test(item.href)) continue;
      const path = resolve(item.href);
      const file = zip.file(path) || zip.file(decodeURIComponent(path));
      if (!file) continue;
      let chapterHtml = await file.async("string");
      // extract body
      const bodyMatch = chapterHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i);
      let body = bodyMatch ? bodyMatch[1] : chapterHtml;
      // rewrite images
      const imgRe = /<img([^>]*?)src=["']([^"']+)["']([^>]*)>/gi;
      const imgs = [...body.matchAll(imgRe)];
      for (const m of imgs) {
        const src = m[2];
        if (src.startsWith("data:") || /^https?:/i.test(src)) continue;
        // relative to chapter file
        const chapDir = path.includes("/") ? path.replace(/\/[^/]+$/, "/") : "";
        let rel = src;
        if (src.startsWith("../") || src.startsWith("./") || !src.includes("://")) {
          const combined = chapDir + src;
          const parts = [];
          combined.split("/").forEach((p) => {
            if (p === "..") parts.pop();
            else if (p && p !== ".") parts.push(p);
          });
          rel = parts.join("/");
        }
        const dataUrl = await loadImage(rel.startsWith(opfDir) ? rel.slice(opfDir.length) : rel);
        // also try full path
        const dataUrl2 = dataUrl || (await loadImage(rel));
        if (dataUrl2) {
          body = body.replace(m[0], `<img${m[1]}src="${dataUrl2}"${m[3]}>`);
        }
      }

      body = sanitizeHtml(body);
      const chId = `ch_${idx++}`;
      // title from first heading
      const hMatch = body.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
      const chTitle = hMatch
        ? hMatch[1].replace(/<[^>]+>/g, "").trim().slice(0, 120)
        : item.href.split("/").pop()?.replace(/\.\w+$/, "") || `Chapter ${idx}`;
      chapters.push({ id: chId, title: chTitle || `Chapter ${idx}` });
      html += `<section class="reader-section" id="${chId}">${body}</section>`;
    }

    return {
      type: "html",
      title,
      author,
      html: sanitizeHtml(html),
      chapters,
    };
  }

  async function parseDocx(arrayBuffer) {
    const JSZip = await ensureZip();
    const zip = await JSZip.loadAsync(arrayBuffer);
    const xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("Invalid DOCX");
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const paragraphs = [...doc.getElementsByTagName("*")].filter(
      (n) => n.localName === "p" && n.namespaceURI?.includes("wordprocessingml")
    );
    // simpler: all w:p
    const ps = paragraphs.length
      ? paragraphs
      : [...doc.getElementsByTagName("w:p")];

    let html = "";
    const chapters = [];
    ps.forEach((p) => {
      const texts = [...p.getElementsByTagName("*")]
        .filter((n) => n.localName === "t")
        .map((n) => n.textContent || "")
        .join("");
      if (!texts.trim()) {
        html += "<p><br/></p>";
        return;
      }
      // heading heuristic via pStyle
      const style = [...p.getElementsByTagName("*")].find((n) => n.localName === "pStyle");
      const styleVal = style?.getAttribute("w:val") || style?.getAttribute("val") || "";
      const isHeading = /heading|title|назание|заголовок/i.test(styleVal);
      if (isHeading) {
        const id = `ch_${chapters.length}`;
        chapters.push({ id, title: texts.trim().slice(0, 120) });
        html += `<h2 id="${id}">${escapeHtml(texts.trim())}</h2>`;
      } else {
        html += `<p>${escapeHtml(texts)}</p>`;
      }
    });

    // core props title
    let title = "";
    let author = "";
    try {
      const core = await zip.file("docProps/core.xml")?.async("string");
      if (core) {
        const cdoc = new DOMParser().parseFromString(core, "application/xml");
        title =
          [...cdoc.getElementsByTagName("*")].find((n) => n.localName === "title")?.textContent?.trim() ||
          "";
        author =
          [...cdoc.getElementsByTagName("*")].find((n) => n.localName === "creator")?.textContent?.trim() ||
          "";
      }
    } catch {
      /* ignore */
    }

    return { type: "html", title, author, html, chapters };
  }

  async function parseOdt(arrayBuffer) {
    const JSZip = await ensureZip();
    const zip = await JSZip.loadAsync(arrayBuffer);
    const xml = await zip.file("content.xml")?.async("string");
    if (!xml) throw new Error("Invalid ODT");
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const paragraphs = [...doc.getElementsByTagName("*")].filter(
      (n) => n.localName === "p" || n.localName === "h"
    );
    let html = "";
    const chapters = [];
    paragraphs.forEach((p) => {
      const text = p.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      if (p.localName === "h") {
        const id = `ch_${chapters.length}`;
        chapters.push({ id, title: text.slice(0, 120) });
        html += `<h2 id="${id}">${escapeHtml(text)}</h2>`;
      } else {
        html += `<p>${escapeHtml(text)}</p>`;
      }
    });
    return { type: "html", title: "", author: "", html, chapters };
  }

  function parseRtf(text) {
    // very basic strip of RTF control words
    let s = String(text || "");
    s = s.replace(/\\'([0-9a-fA-F]{2})/g, (_, h) => {
      try {
        return decodeURIComponent("%" + h);
      } catch {
        return "";
      }
    });
    s = s.replace(/\\u(-?\d+)\??/g, (_, n) => {
      const code = Number(n);
      return code < 0 ? String.fromCharCode(code + 65536) : String.fromCharCode(code);
    });
    s = s.replace(/\{\\[^{}]*\}/g, " ");
    s = s.replace(/\\[a-z]+\d* ?/gi, " ");
    s = s.replace(/[{}]/g, "");
    s = s.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    const paragraphs = s.split(/\n+/).map((p) => `<p>${escapeHtml(p.trim())}</p>`).join("");
    return { type: "html", title: "", author: "", html: paragraphs, chapters: [] };
  }

  /**
   * Parse raw file bytes into a renderable payload.
   * @returns {{ kind:'pdf'|'html'|'text', title?, author?, html?, text?, chapters?, words? }}
   */
  async function parse(type, arrayBuffer, fileName) {
    if (type === "pdf") {
      return { kind: "pdf", title: titleFromFilename(fileName), chapters: [] };
    }

    if (type === "text") {
      const text = decodeBytes(arrayBuffer);
      return {
        kind: "text",
        title: titleFromFilename(fileName),
        text,
        chapters: [],
        words: wordCount(text),
      };
    }

    if (type === "markdown") {
      const text = decodeBytes(arrayBuffer);
      const { html, chapters } = simpleMarkdown(text);
      return {
        kind: "html",
        title: titleFromFilename(fileName),
        html,
        chapters,
        words: wordCount(html),
      };
    }

    if (type === "html") {
      const text = decodeBytes(arrayBuffer);
      let body = text;
      const m = text.match(/<body[^>]*>([\s\S]*)<\/body>/i);
      if (m) body = m[1];
      body = sanitizeHtml(body);
      const { html, chapters } = extractChaptersFromHtml(body);
      const titleMatch = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      return {
        kind: "html",
        title: titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : titleFromFilename(fileName),
        html,
        chapters,
        words: wordCount(html),
      };
    }

    if (type === "fb2") {
      const text = decodeBytes(arrayBuffer);
      const parsed = parseFb2(text);
      return {
        kind: "html",
        title: parsed.title || titleFromFilename(fileName),
        author: parsed.author,
        html: parsed.html,
        chapters: parsed.chapters,
        words: wordCount(parsed.html),
      };
    }

    if (type === "epub") {
      const parsed = await parseEpub(arrayBuffer);
      return {
        kind: "html",
        title: parsed.title || titleFromFilename(fileName),
        author: parsed.author,
        html: parsed.html,
        chapters: parsed.chapters,
        words: wordCount(parsed.html),
      };
    }

    if (type === "docx") {
      const parsed = await parseDocx(arrayBuffer);
      return {
        kind: "html",
        title: parsed.title || titleFromFilename(fileName),
        author: parsed.author,
        html: parsed.html,
        chapters: parsed.chapters,
        words: wordCount(parsed.html),
      };
    }

    if (type === "odt") {
      const parsed = await parseOdt(arrayBuffer);
      return {
        kind: "html",
        title: parsed.title || titleFromFilename(fileName),
        author: parsed.author,
        html: parsed.html,
        chapters: parsed.chapters,
        words: wordCount(parsed.html),
      };
    }

    if (type === "rtf") {
      const text = decodeBytes(arrayBuffer);
      const parsed = parseRtf(text);
      return {
        kind: "html",
        title: titleFromFilename(fileName),
        html: parsed.html,
        chapters: [],
        words: wordCount(parsed.html),
      };
    }

    throw new Error("Unsupported format: " + type);
  }

  return {
    EXT_MAP,
    detectType,
    titleFromFilename,
    formatLabel,
    wordCount,
    readingMinutes,
    simpleMarkdown,
    parse,
    sanitizeHtml,
    decodeBytes,
  };
})();
