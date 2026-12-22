/* ==========================================================================
   bq-atlas-slides Web Crypto Gate (BQENC1 + BQPAK1)
   Zero-dependency PBKDF2-SHA256 + AES-256-GCM + gzip client-side unlock
   with same-origin sessionStorage SSO across /slides/, decks, & Presenter mode.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_PREFIX = "bq_slides_key_v1:";
  let hubInitStarted = false;
  let deckInitStarted = false;
  let deckBooted = false;

  function yieldFrame() {
    return new Promise((resolve) => {
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => setTimeout(resolve, 0));
      } else {
        setTimeout(resolve, 0);
      }
    });
  }

  function renderLoadingScreen(heading, subtitle) {
    document.body.classList.add("bq-gate-locked");
    const root = document.getElementById("gateRoot") || document.body;
    root.innerHTML = `
      <div class="bq-gate-shell">
        <div class="bq-gate-card bq-gate-loading">
          <div class="bq-gate-eyebrow">Protected Research Slides</div>
          <div class="bq-gate-spinner-row">
            <span class="bq-gate-spinner" aria-hidden="true"></span>
            <h1 class="bq-gate-title">${escHtml(heading)}</h1>
          </div>
          <p class="bq-gate-sub">${escHtml(subtitle)}</p>
        </div>
      </div>
    `;
  }

  function bytesToHex(u8) {
    return Array.from(u8, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function bytesToB64(u8) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) {
      bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function readU32BE(u8, off) {
    return (
      ((u8[off] << 24) >>> 0) +
      ((u8[off + 1] << 16) >>> 0) +
      ((u8[off + 2] << 8) >>> 0) +
      (u8[off + 3] >>> 0)
    );
  }

  function parseEnvelope(buf) {
    const u8 = new Uint8Array(buf);
    if (u8.length < 56) throw new Error("Encrypted payload is truncated.");
    const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3], u8[4], u8[5]);
    if (magic !== "BQENC1") throw new Error("Unrecognized envelope format.");
    const flags = u8[6];
    const iterations = readU32BE(u8, 8);
    const salt = u8.subarray(12, 28);
    const iv = u8.subarray(28, 40);
    const ciphertext = u8.subarray(40);
    return { flags, iterations, salt, saltHex: bytesToHex(salt), iv, ciphertext };
  }

  async function gunzipBytes(u8) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser does not support DecompressionStream('gzip'). Please use a modern Chrome, Safari, or Firefox.");
    }
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([u8]).stream().pipeThrough(ds);
    const ab = await new Response(stream).arrayBuffer();
    return new Uint8Array(ab);
  }

  async function deriveKey(passphrase, salt, iterations) {
    const baseKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      true,
      ["decrypt"]
    );
  }

  async function importCachedKey(saltHex) {
    const storageKey = STORAGE_PREFIX + saltHex;
    const rawB64 = sessionStorage.getItem(storageKey) || localStorage.getItem(storageKey);
    if (!rawB64) return null;
    try {
      const raw = b64ToBytes(rawB64);
      return await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"]);
    } catch (_err) {
      return null;
    }
  }

  async function storeKey(saltHex, cryptoKey, remember) {
    const raw = new Uint8Array(await crypto.subtle.exportKey("raw", cryptoKey));
    const b64 = bytesToB64(raw);
    const storageKey = STORAGE_PREFIX + saltHex;
    sessionStorage.setItem(storageKey, b64);
    if (remember) {
      localStorage.setItem(storageKey, b64);
    }
  }

  function clearStoredKeys(saltHex) {
    if (saltHex) {
      sessionStorage.removeItem(STORAGE_PREFIX + saltHex);
      localStorage.removeItem(STORAGE_PREFIX + saltHex);
    }
    for (const store of [sessionStorage, localStorage]) {
      const toDel = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) toDel.push(k);
      }
      toDel.forEach((k) => store.removeItem(k));
    }
  }

  async function decryptEnvelope(env, cryptoKey) {
    const plainBuf = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: env.iv },
      cryptoKey,
      env.ciphertext
    );
    const u8 = new Uint8Array(plainBuf);
    return (env.flags & 0x01) ? await gunzipBytes(u8) : u8;
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // -------------------------------------------------------------------------
  // Shared Lock Screen UI
  // -------------------------------------------------------------------------
  function renderLockScreen({ heading, subtitle, backHref, backLabel, onUnlock }) {
    document.body.classList.add("bq-gate-locked");
    const root = document.getElementById("gateRoot") || document.body;
    root.innerHTML = `
      <div class="bq-gate-shell">
        <div class="bq-gate-card">
          <div class="bq-gate-eyebrow">Protected Research Slides</div>
          <h1 class="bq-gate-title">${escHtml(heading)}</h1>
          <p class="bq-gate-sub">${escHtml(subtitle)}</p>
          <form id="bqGateForm" class="bq-gate-form" autocomplete="off">
            <label class="bq-gate-label" for="bqGatePass">Passphrase</label>
            <div class="bq-gate-input-row">
              <input id="bqGatePass" class="bq-gate-input" type="password" autocomplete="current-password" placeholder="Enter passphrase" required autofocus />
              <button id="bqGateReveal" class="bq-gate-toggle" type="button" aria-label="Show passphrase">Show</button>
            </div>
            <label class="bq-gate-remember">
              <input id="bqGateRemember" type="checkbox" />
              <span>Remember on this browser</span>
            </label>
            <div id="bqGateErr" class="bq-gate-err" role="alert" aria-live="polite"></div>
            <button id="bqGateSubmit" class="bq-gate-submit" type="submit">Unlock</button>
          </form>
          ${backHref ? `<div class="bq-gate-foot"><a href="${escHtml(backHref)}">${escHtml(backLabel || "← Back")}</a></div>` : ""}
        </div>
      </div>
    `;

    const form = document.getElementById("bqGateForm");
    const input = document.getElementById("bqGatePass");
    const reveal = document.getElementById("bqGateReveal");
    const remember = document.getElementById("bqGateRemember");
    const errEl = document.getElementById("bqGateErr");
    const submitBtn = document.getElementById("bqGateSubmit");

    reveal.addEventListener("click", () => {
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      reveal.textContent = showing ? "Show" : "Hide";
      input.focus();
    });

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const pw = input.value;
      if (!pw) return;
      errEl.textContent = "";
      submitBtn.disabled = true;
      submitBtn.textContent = "Unlocking…";
      try {
        await onUnlock(pw, remember.checked);
      } catch (_err) {
        errEl.textContent = "Incorrect passphrase. Please try again.";
        submitBtn.disabled = false;
        submitBtn.textContent = "Unlock";
        input.select();
        input.focus();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Mode 1: /slides/ Hub Unlock & Dashboard Renderer
  // -------------------------------------------------------------------------
  async function initHub({ catalogUrl = "./catalog.enc" } = {}) {
    if (hubInitStarted) return;
    hubInitStarted = true;
    const resp = await fetch(catalogUrl);
    if (!resp.ok) throw new Error(`Failed to fetch ${catalogUrl} (${resp.status})`);
    const env = parseEnvelope(await resp.arrayBuffer());

    function renderCatalog(catalog) {
      document.body.classList.remove("bq-gate-locked");
      document.title = catalog.title || "Research Presentations";
      const root = document.getElementById("gateRoot") || document.body;

      const totalHtml = (catalog.papers || []).reduce((acc, p) => acc + (p.decks || []).length, 0);
      const totalPdf = (catalog.papers || []).reduce((acc, p) => acc + (p.pdfs || []).length, 0);

      function renderPapers(filterText) {
        const q = (filterText || "").trim().toLowerCase();
        const cards = [];
        for (const paper of catalog.papers || []) {
          const hay = [
            paper.title,
            paper.coauthors,
            paper.status,
            ...(paper.decks || []).map((d) => `${d.label} ${d.venue} ${d.notes}`),
            ...(paper.pdfs || []).map((p) => p.label),
          ]
            .join(" ")
            .toLowerCase();
          if (q && !hay.includes(q)) continue;

          const deckRows = (paper.decks || [])
            .map((d) => {
              const href = `./decks/${encodeURIComponent(d.slug)}/`;
              const darkHref = `${href}?theme=dark`;
              const printHref = `${href}?print=1`;
              const presHref = `${href}?presenter=1`;
              const prefetchAttr = d.payload_v
                ? ` data-prefetch="./decks/${encodeURIComponent(d.slug)}/payload.enc?v=${encodeURIComponent(d.payload_v)}"`
                : "";
              const badgeCls = d.primary ? "hub-badge is-primary" : "hub-badge";
              return `
                <div class="hub-deck-row${d.primary ? " is-primary" : ""}"${prefetchAttr}>
                  <div class="hub-deck-main">
                    <div class="hub-deck-head">
                      <a class="hub-deck-link" href="${href}">${escHtml(d.label)}</a>
                      ${d.badge ? `<span class="${badgeCls}">${escHtml(d.badge)}</span>` : ""}
                      ${d.venue ? `<span class="hub-deck-meta">${escHtml(d.venue)}</span>` : ""}
                    </div>
                    ${d.notes ? `<p class="hub-deck-notes">${escHtml(d.notes)}</p>` : ""}
                  </div>
                  <div class="hub-deck-actions">
                    <a class="hub-btn is-solid" href="${href}">Open</a>
                    <a class="hub-btn" href="${darkHref}" title="Open in Dark mode">Dark</a>
                    <a class="hub-btn" href="${printHref}" title="Open 16:9 Print / Handout view">Print</a>
                    <a class="hub-btn" href="${presHref}" title="Open synchronized Presenter console">Notes</a>
                  </div>
                </div>
              `;
            })
            .join("");

          const pdfRows = (paper.pdfs || []).length
            ? `<div class="hub-pdf-row">
                <span class="hub-pdf-kicker">PDF slides:</span>
                ${(paper.pdfs || [])
                  .map(
                    (p) =>
                      `<a class="hub-pdf-link" href="${escHtml(p.url)}"${p.external ? ' target="_blank" rel="noopener"' : ""}>${escHtml(p.label)}</a>`
                  )
                  .join('<span class="hub-dot" aria-hidden="true">·</span>')}
              </div>`
            : "";

          cards.push(`
            <section class="hub-paper-card">
              <div class="hub-paper-head">
                <div>
                  <h2 class="hub-paper-title">
                    ${paper.paper_url ? `<a href="${escHtml(paper.paper_url)}">${escHtml(paper.title)}</a>` : escHtml(paper.title)}
                  </h2>
                  <div class="hub-paper-sub">
                    ${paper.coauthors ? `<em>${escHtml(paper.coauthors)}</em>` : ""}
                    ${paper.status ? `<span class="hub-dot" aria-hidden="true">·</span><span>${escHtml(paper.status)}</span>` : ""}
                  </div>
                </div>
              </div>
              <div class="hub-deck-list">${deckRows}</div>
              ${pdfRows}
            </section>
          `);
        }

        return cards.length
          ? cards.join("")
          : `<p class="hub-empty">No presentations match “${escHtml(filterText)}”.</p>`;
      }

      root.innerHTML = `
        <div class="hub-wrap">
          <header class="hub-header">
            <div>
              <div class="hub-kicker">${escHtml(catalog.owner || "Simon Fuchs")} · Private Slide Index</div>
              <h1 class="hub-title">${escHtml(catalog.title || "Research Presentations")}</h1>
              <p class="hub-sub">${totalHtml} encrypted HTML deck${totalHtml === 1 ? "" : "s"}${totalPdf ? ` · ${totalPdf} PDF archive link${totalPdf === 1 ? "" : "s"}` : ""} · Updated ${escHtml(catalog.built_at || "")}</p>
            </div>
            <div class="hub-header-actions">
              <a class="hub-btn" href="../">Homepage</a>
              <button id="hubLockBtn" class="hub-btn is-danger" type="button">Lock</button>
            </div>
          </header>

          <div class="hub-toolbar">
            <input id="hubSearch" class="hub-search" type="search" placeholder="Filter by paper, coauthor, venue, or duration…" aria-label="Filter presentations" />
            <div class="hub-shortcuts" aria-label="Presentation keyboard shortcuts">
              <span><strong>→ / Space</strong> step</span>
              <span><strong>T</strong> light/dark</span>
              <span><strong>P</strong> presenter</span>
              <span><strong>B</strong> backup</span>
              <span><strong>O</strong> outline</span>
            </div>
          </div>

          <div id="hubList">${renderPapers("")}</div>

          <footer class="hub-footer">
            <span>All HTML decks are decrypted locally in your browser via Web Crypto (AES-256-GCM) and stay unlocked for this tab session.</span>
          </footer>
        </div>
      `;

      const searchEl = document.getElementById("hubSearch");
      const listEl = document.getElementById("hubList");
      const prefetched = new Set();
      function warmDeckRow(target) {
        const row = target && target.closest ? target.closest(".hub-deck-row[data-prefetch]") : null;
        if (!row) return;
        const url = row.getAttribute("data-prefetch");
        if (!url || prefetched.has(url)) return;
        prefetched.add(url);
        fetch(url).catch(() => {});
      }
      listEl.addEventListener("pointerover", (ev) => warmDeckRow(ev.target));
      listEl.addEventListener("focusin", (ev) => warmDeckRow(ev.target));
      searchEl.addEventListener("input", () => {
        listEl.innerHTML = renderPapers(searchEl.value);
      });
      document.getElementById("hubLockBtn").addEventListener("click", () => {
        clearStoredKeys(env.saltHex);
        location.reload();
      });
    }

    // Try cached SSO key first
    const cached = await importCachedKey(env.saltHex);
    if (cached) {
      try {
        const pt = await decryptEnvelope(env, cached);
        const catalog = JSON.parse(new TextDecoder().decode(pt));
        renderCatalog(catalog);
        return;
      } catch (_err) {
        clearStoredKeys(env.saltHex);
      }
    }

    renderLockScreen({
      heading: "Research Slides",
      subtitle: "Enter the shared passphrase to unlock the presentation index and interactive HTML decks.",
      backHref: "../",
      backLabel: "← Return to homepage",
      onUnlock: async (pw, remember) => {
        const key = await deriveKey(pw, env.salt, env.iterations);
        const pt = await decryptEnvelope(env, key);
        const catalog = JSON.parse(new TextDecoder().decode(pt));
        await storeKey(env.saltHex, key, remember);
        renderCatalog(catalog);
      },
    });
  }

  // -------------------------------------------------------------------------
  // Mode 2: Encrypted Deck Unlock & Runtime Bootstrapper (Inline + Lazy Blobs)
  // -------------------------------------------------------------------------
  const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

  function loadExternalScript(url) {
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = url;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Failed to load shared script ${url}`));
      document.head.appendChild(el);
    });
  }

  function installAssetShims(assetMap, lazyMap, resolveLazyAsset) {
    const hasAny = (assetMap && assetMap.size > 0) || (lazyMap && lazyMap.size > 0);
    if (!hasAny) return;

    const origFetch = window.fetch.bind(window);
    const origSetAttr = Element.prototype.setAttribute;
    const imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
    const innerDesc = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");

    function normalizeAssetPath(raw) {
      if (typeof raw !== "string") return null;
      const clean = raw.split("?")[0].split("#")[0];
      const idx = clean.indexOf("assets/");
      if (idx === -1) return null;
      return clean.slice(idx);
    }

    function resolveAssetSync(raw) {
      const norm = normalizeAssetPath(raw);
      return norm && assetMap.has(norm) ? assetMap.get(norm) : raw;
    }

    function notifyCanvasAssetReady() {
      try {
        window.dispatchEvent(new Event("bq-asset-loaded"));
      } catch {}
    }

    function hydrateImageEl(el, normPath) {
      el.__bqPendingAsset = normPath;
      resolveLazyAsset(normPath)
        .then((blobUrl) => {
          if (el.__bqPendingAsset !== normPath) return;
          el.__bqPendingAsset = null;
          el.removeAttribute("data-bq-lazy-src");
          if (imgDesc && imgDesc.set && el instanceof HTMLImageElement) {
            el.addEventListener("load", notifyCanvasAssetReady, { once: true });
            imgDesc.set.call(el, blobUrl);
          } else {
            origSetAttr.call(el, "src", blobUrl);
          }
          notifyCanvasAssetReady();
        })
        .catch(() => {
          if (el.__bqPendingAsset === normPath) {
            el.__bqPendingAsset = null;
            try {
              el.dispatchEvent(new Event("error"));
            } catch {}
          }
        });
    }

    // 1. Patch HTMLImageElement.prototype.src (handles `new Image(); img.src = "assets/..."`)
    if (imgDesc && imgDesc.set) {
      Object.defineProperty(HTMLImageElement.prototype, "src", {
        configurable: true,
        enumerable: imgDesc.enumerable,
        get: imgDesc.get,
        set(val) {
          const norm = normalizeAssetPath(val);
          if (norm && assetMap.has(norm)) {
            this.__bqPendingAsset = null;
            imgDesc.set.call(this, assetMap.get(norm));
            return;
          }
          if (norm && lazyMap && lazyMap.has(norm)) {
            hydrateImageEl(this, norm);
            return;
          }
          this.__bqPendingAsset = null;
          imgDesc.set.call(this, val);
        },
      });
    }

    // 2. Patch Element.prototype.setAttribute for src / poster
    Element.prototype.setAttribute = function (name, value) {
      const lc = String(name).toLowerCase();
      if ((lc === "src" || lc === "poster") && typeof value === "string") {
        const norm = normalizeAssetPath(value);
        if (norm && assetMap.has(norm)) {
          this.__bqPendingAsset = null;
          return origSetAttr.call(this, name, assetMap.get(norm));
        }
        if (norm && lazyMap && lazyMap.has(norm)) {
          this.__bqPendingAsset = norm;
          resolveLazyAsset(norm)
            .then((blobUrl) => {
              if (this.__bqPendingAsset !== norm) return;
              this.__bqPendingAsset = null;
              origSetAttr.call(this, name, blobUrl);
              notifyCanvasAssetReady();
            })
            .catch(() => {});
          return;
        }
      }
      return origSetAttr.call(this, name, value);
    };

    // 3. Patch Element.prototype.innerHTML to rewrite assets/ URLs BEFORE browser fires network requests
    if (innerDesc && innerDesc.set) {
      const attrRe = /(\b(?:src|poster|href)\s*=\s*)(["'])([^"']*assets\/[^"']+)\2/gi;
      Object.defineProperty(Element.prototype, "innerHTML", {
        configurable: true,
        enumerable: innerDesc.enumerable,
        get: innerDesc.get,
        set(html) {
          let hasLazy = false;
          if (typeof html === "string" && html.includes("assets/")) {
            html = html.replace(attrRe, (m, pfx, q, url) => {
              const norm = normalizeAssetPath(url);
              if (norm && assetMap.has(norm)) return `${pfx}${q}${assetMap.get(norm)}${q}`;
              if (norm && lazyMap && lazyMap.has(norm)) {
                hasLazy = true;
                if (/^href/i.test(pfx.trim())) {
                  return `data-bq-lazy-href=${q}${norm}${q} ${pfx}${q}#${q}`;
                }
                if (/^poster/i.test(pfx.trim())) {
                  return `data-bq-lazy-poster=${q}${norm}${q} ${pfx}${q}${BLANK_GIF}${q}`;
                }
                return `data-bq-lazy-src=${q}${norm}${q} ${pfx}${q}${BLANK_GIF}${q}`;
              }
              return m;
            });
          }
          innerDesc.set.call(this, html);
          if (hasLazy && this.querySelectorAll) {
            this.querySelectorAll("[data-bq-lazy-src]").forEach((el) => {
              const norm = el.getAttribute("data-bq-lazy-src");
              if (norm) hydrateImageEl(el, norm);
            });
            this.querySelectorAll("[data-bq-lazy-poster]").forEach((el) => {
              const norm = el.getAttribute("data-bq-lazy-poster");
              if (norm) {
                resolveLazyAsset(norm)
                  .then((blobUrl) => {
                    el.removeAttribute("data-bq-lazy-poster");
                    origSetAttr.call(el, "poster", blobUrl);
                  })
                  .catch(() => {});
              }
            });
            this.querySelectorAll("[data-bq-lazy-href]").forEach((el) => {
              const norm = el.getAttribute("data-bq-lazy-href");
              if (norm) {
                resolveLazyAsset(norm)
                  .then((blobUrl) => {
                    el.removeAttribute("data-bq-lazy-href");
                    origSetAttr.call(el, "href", blobUrl);
                  })
                  .catch(() => {});
              }
            });
          }
        },
      });
    }

    // 4. Patch fetch() for any decrypted asset path (inline or lazy)
    window.fetch = function (input, init) {
      if (typeof input === "string") {
        const norm = normalizeAssetPath(input);
        if (norm && assetMap.has(norm)) return origFetch(assetMap.get(norm), init);
        if (norm && lazyMap && lazyMap.has(norm)) {
          return resolveLazyAsset(norm).then((blobUrl) => origFetch(blobUrl, init));
        }
      }
      return origFetch(input, init);
    };

    window.__BQ_RESOLVE_ASSET = resolveAssetSync;
    window.__BQ_RESOLVE_ASSET_ASYNC = resolveLazyAsset;
  }

  function rewriteCssUrls(cssText, assetMap) {
    if (!assetMap || assetMap.size === 0 || !cssText.includes("assets/")) return cssText;
    return cssText.replace(/url\(\s*(['"]?)([^'")]+assets\/[^'")]+)\1\s*\)/gi, (m, q, url) => {
      const idx = url.indexOf("assets/");
      const norm = idx >= 0 ? url.slice(idx).split("?")[0].split("#")[0] : "";
      if (norm && assetMap.has(norm)) return `url("${assetMap.get(norm)}")`;
      return m;
    });
  }

  async function bootDecryptedDeck(packBytes, hubHref, cryptoKey) {
    if (deckBooted) return;
    deckBooted = true;
    window.__BQ_GATE_BOOT_COUNT = (window.__BQ_GATE_BOOT_COUNT || 0) + 1;

    const magic = String.fromCharCode(
      packBytes[0], packBytes[1], packBytes[2], packBytes[3], packBytes[4], packBytes[5]
    );
    if (magic !== "BQPAK1") throw new Error("Invalid BQPAK1 inner deck container.");

    const manifestLen = readU32BE(packBytes, 6);
    const manifestStart = 10;
    const dataBase = manifestStart + manifestLen;
    const decoder = new TextDecoder("utf-8");
    const manifest = JSON.parse(decoder.decode(packBytes.subarray(manifestStart, dataBase)));

    // 1. Materialize inline decrypted assets + register lazy content-addressed encrypted blobs
    const assetMap = new Map();
    for (const a of manifest.assets || []) {
      const slice = packBytes.subarray(dataBase + a.offset, dataBase + a.offset + a.length);
      const blob = new Blob([slice], { type: a.mime || "application/octet-stream" });
      assetMap.set(a.path, URL.createObjectURL(blob));
    }

    const lazyMap = new Map();
    for (const la of manifest.lazyAssets || []) {
      lazyMap.set(la.path, la);
    }

    const rawFetch = window.fetch.bind(window);
    const blobBase = hubHref ? (hubHref.endsWith("/") ? hubHref : hubHref + "/") + "blobs/" : "../../blobs/";
    const inFlightBlobs = new Map();
    let lazyFetchCount = 0;

    function resolveLazyAsset(normPath) {
      if (assetMap.has(normPath)) return Promise.resolve(assetMap.get(normPath));
      const entry = lazyMap.get(normPath);
      if (!entry) return Promise.reject(new Error(`Unknown lazy asset: ${normPath}`));
      if (inFlightBlobs.has(entry.blob)) return inFlightBlobs.get(entry.blob);

      const p = (async () => {
        lazyFetchCount += 1;
        window.__BQ_LAZY_FETCH_COUNT = lazyFetchCount;
        const resp = await rawFetch(blobBase + entry.blob);
        if (!resp.ok) throw new Error(`Failed to fetch blob ${entry.blob} (${resp.status})`);
        const env = parseEnvelope(await resp.arrayBuffer());
        const bytes = await decryptEnvelope(env, cryptoKey);
        const blobUrl = URL.createObjectURL(new Blob([bytes], { type: entry.mime || "application/octet-stream" }));
        for (const [k, v] of lazyMap.entries()) {
          if (v.blob === entry.blob) assetMap.set(k, blobUrl);
        }
        return blobUrl;
      })().catch((err) => {
        inFlightBlobs.delete(entry.blob);
        throw err;
      });
      inFlightBlobs.set(entry.blob, p);
      return p;
    }

    window.__BQ_LAZY_FETCH_COUNT = 0;
    window.__BQ_LAZY_ASSET_COUNT = lazyMap.size;
    installAssetShims(assetMap, lazyMap, resolveLazyAsset);

    // 2. Restore original <html> attributes & document title
    document.body.classList.remove("bq-gate-locked");
    document.title = manifest.title || "Slides";
    for (const [k, v] of Object.entries(manifest.htmlAttrs || {})) {
      document.documentElement.setAttribute(k, v);
    }

    // 3. Remove lock-screen stylesheet/bootstrap scripts and inject decrypted deck stylesheets in exact order
    document.querySelectorAll("style[data-bq-gate], link[data-bq-gate], script[data-bq-gate]").forEach((el) => el.remove());
    for (const st of manifest.styles || []) {
      const css = rewriteCssUrls(
        decoder.decode(packBytes.subarray(dataBase + st.offset, dataBase + st.offset + st.length)),
        assetMap
      );
      const styleEl = document.createElement("style");
      styleEl.dataset.bqSrc = st.path;
      styleEl.textContent = css;
      document.head.appendChild(styleEl);
    }

    // 4. Mount decrypted slide stage DOM
    document.body.innerHTML = manifest.bodyHtml;

    // Add quiet "← Slides" navigation button inside .bq-tools (hidden in print/presenter)
    if (hubHref) {
      const tools = document.querySelector(".bq-tools");
      if (tools) {
        const backLink = document.createElement("a");
        backLink.href = hubHref;
        backLink.className = "bq-tool-btn bq-tool";
        backLink.textContent = "Slides";
        backLink.title = "Return to protected slides index";
        backLink.style.textDecoration = "none";
        tools.insertBefore(backLink, tools.firstChild);
      }
    }

    // 4b. Load any shared public vendor scripts (e.g., 50m Natural Earth world-land-<sha8>.js)
    //     once via HTTP cache before evaluating decrypted deck scripts
    for (const sh of manifest.sharedScripts || []) {
      await loadExternalScript(sh.url);
    }

    // 5. Execute decrypted scripts synchronously in exact original <script> order
    for (const sc of manifest.scripts || []) {
      const code = decoder.decode(packBytes.subarray(dataBase + sc.offset, dataBase + sc.offset + sc.length));
      const scriptEl = document.createElement("script");
      scriptEl.dataset.bqSrc = sc.path;
      scriptEl.textContent = code + `\n//# sourceURL=${sc.path}`;
      document.head.appendChild(scriptEl);
    }

    // 6. Trigger standard DOMContentLoaded boot for engine/deck.js (safe: gate listeners are { once: true } + guarded)
    window.dispatchEvent(new Event("DOMContentLoaded"));
    document.dispatchEvent(new Event("DOMContentLoaded"));
  }

  async function initDeck({ payloadUrl = "./payload.enc", hubHref = "../../" } = {}) {
    if (deckInitStarted || deckBooted) return;
    deckInitStarted = true;

    renderLoadingScreen(
      "Loading presentation…",
      "Downloading encrypted deck and checking your browser session."
    );

    const resp = await fetch(payloadUrl);
    if (!resp.ok) throw new Error(`Failed to fetch ${payloadUrl} (${resp.status})`);
    const env = parseEnvelope(await resp.arrayBuffer());

    // Try cached SSO key first (instant unlock from /slides/ or Presenter popup)
    const cached = await importCachedKey(env.saltHex);
    if (cached) {
      try {
        renderLoadingScreen(
          "Decrypting presentation…",
          "Unpacking figures and initializing interactive slides locally."
        );
        await yieldFrame();
        const pt = await decryptEnvelope(env, cached);
        await bootDecryptedDeck(pt, hubHref, cached);
        return;
      } catch (_err) {
        clearStoredKeys(env.saltHex);
      }
    }

    renderLockScreen({
      heading: "Protected Presentation",
      subtitle: "Enter the passphrase to decrypt and open this slide deck.",
      backHref: hubHref,
      backLabel: "← All slides",
      onUnlock: async (pw, remember) => {
        const key = await deriveKey(pw, env.salt, env.iterations);
        const pt = await decryptEnvelope(env, key);
        await storeKey(env.saltHex, key, remember);
        renderLoadingScreen(
          "Starting presentation…",
          "Mounting slides and interactive visualizations."
        );
        await yieldFrame();
        await bootDecryptedDeck(pt, hubHref, key);
      },
    });
  }

  window.BQSlidesGate = { initHub, initDeck, clearStoredKeys };
})();
