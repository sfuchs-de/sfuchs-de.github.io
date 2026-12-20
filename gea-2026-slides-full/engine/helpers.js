/* ==========================================================================
   BQHelpers (window.BQ) — Optional Authoring Shorthand for Academic Decks
   Provides concise, XSS-safe helpers for KaTeX math, stepped reveal lists,
   booktabs tables, theorem callouts, and Beamer PDF backup-image registration.
   ========================================================================== */
(function () {
  function escAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /** Inline KaTeX span (safe alongside currency symbols like $5.8T). */
  function m(tex, cls = "") {
    const c = cls ? ` class="${escAttr(cls)}"` : "";
    return `<span${c} data-math="${escAttr(tex)}"></span>`;
  }

  /** Display KaTeX block (27px standard or 23px compact; optional box). */
  function eq(tex, { compact = false, boxed = false, cls = "" } = {}) {
    const classes = ["bq-eq", compact ? "compact" : "", boxed ? "boxed" : "", cls]
      .filter(Boolean)
      .join(" ");
    const inner = `<div class="${classes}" data-display="true" data-math="${escAttr(tex)}"></div>`;
    return boxed ? `<div class="bq-eq-wrap">${inner}</div>` : inner;
  }

  /**
   * Stepped bullet list without repeating HTML across sub-steps.
   * Each item is either an HTML string or { html, sub: [...], enumSub: [...] }.
   * revealedCount: number of top-level items fully visible (rest get .bq-dim).
   */
  function steppedList(items, revealedCount = Infinity, { cls = "bq-list", hideFuture = false } = {}) {
    const dimClass = hideFuture ? "bq-hidden" : "bq-dim";
    const lis = items
      .map((item, idx) => {
        const active = idx < revealedCount;
        const cAttr = active ? "" : ` class="${dimClass}"`;
        if (typeof item === "string") {
          return `<li${cAttr}>${item}</li>`;
        }
        let body = item.html || "";
        if (item.sub && item.sub.length) {
          body += `<ul class="bq-sub">${item.sub.map((s) => `<li>${s}</li>`).join("")}</ul>`;
        }
        if (item.enumSub && item.enumSub.length) {
          body += `<ol class="bq-enum">${item.enumSub.map((s) => `<li>${s}</li>`).join("")}</ol>`;
        }
        return `<li${cAttr}>${body}</li>`;
      })
      .join("");
    return `<ul class="${escAttr(cls)}">${lis}</ul>`;
  }

  /** Academic theorem / proposition / takeaway callout box. */
  function callout(title, bodyHtml, variant = "blue") {
    const vCls = variant && variant !== "blue" ? ` is-${escAttr(variant)}` : "";
    return `
      <div class="bq-callout${vCls}">
        ${title ? `<div class="bq-callout-title">${title}</div>` : ""}
        <div>${bodyHtml}</div>
      </div>
    `;
  }

  /** Clean booktabs-style academic table. */
  function table({ headers = [], rows = [], align = [], highlightRow = -1, note = "" } = {}) {
    const ths = headers
      .map((h, i) => `<th${align[i] === "right" ? ' class="num"' : ""}>${h}</th>`)
      .join("");
    const trs = rows
      .map((row, rIdx) => {
        const cls = rIdx === highlightRow ? ' class="is-highlight"' : "";
        const tds = row
          .map((cell, cIdx) => `<td${align[cIdx] === "right" ? ' class="num"' : ""}>${cell}</td>`)
          .join("");
        return `<tr${cls}>${tds}</tr>`;
      })
      .join("");
    return `
      <table class="bq-table">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
      ${note ? `<p class="bq-table-note">${note}</p>` : ""}
    `;
  }

  /**
   * Register cropped WebP/PNG backup slides exported from a Beamer PDF appendix,
   * automatically generating an interactive Backup Index (#A0/backup) and
   * wiring main-slide jump links + smart return-to-talk buttons.
   */
  function appendixFromImages(
    slides,
    {
      basePath = "assets/appendix/",
      indexKey = "A0/backup",
      indexTitle = "Technical backup",
      sections = null,
      mainLinks = null,
      darkInvert = true,
    } = {}
  ) {
    if (!window.DECK_STEPS || !Array.isArray(slides) || !slides.length) return;

    if (mainLinks) {
      window.DECK_STEPS.forEach((step) => {
        if (mainLinks[step.key]) step.links = mainLinks[step.key];
      });
    }

    const grouped =
      sections || [
        {
          heading: `Backup slides (${slides.length})`,
          items: slides.map((s) => [
            `${s.num} · ${s.short || s.title}`,
            `${s.num}/${s.id}`,
          ]),
        },
      ];

    const half = Math.ceil(grouped.length / 2);
    const renderCol = (secList) =>
      secList
        .map(
          (sec) => `
          <h3 class="backup-sec-title">${sec.heading}</h3>
          <ul class="backup-list">
            ${sec.items
              .map(
                ([lbl, key]) =>
                  `<li><button class="backup-pill" data-bjump="${escAttr(key)}">${lbl}</button></li>`
              )
              .join("")}
          </ul>
        `
        )
        .join("");

    window.DECK_STEPS.push({
      key: indexKey,
      slideId: "appendix_index",
      isAppendix: true,
      appendixNum: "A0",
      layout: "prose",
      canvas: false,
      print: false,
      title: indexTitle,
      label: "Backup index",
      copy: `<div class="backup-grid"><div>${renderCol(grouped.slice(0, half))}</div><div>${renderCol(grouped.slice(half))}</div></div>`,
      bindCopy: (root, _st, { goToKey }) => {
        root.querySelectorAll("[data-bjump]").forEach((btn) => {
          btn.onclick = () => goToKey(btn.dataset.bjump);
        });
      },
      links: [{ label: "← Return to talk", returnToTalk: true }],
    });

    const invAttr = darkInvert ? ' data-dark-invert="soft"' : "";
    slides.forEach((s) => {
      const key = `${s.num}/${s.id}`;
      window.DECK_STEPS.push({
        key,
        slideId: `appendix_${s.num}`,
        isAppendix: true,
        appendixNum: s.num,
        layout: "appendix",
        canvas: false,
        print: false,
        title: s.title || s.num,
        label: s.title || s.num,
        copy: `<img class="appendix-slide-img"${invAttr} src="${escAttr(basePath + s.file)}" alt="${escAttr(s.title || s.num)}" loading="lazy">`,
        links: [
          { label: "← Return to talk", returnToTalk: true, key: s.ret || "" },
          { label: "Backup index", key: indexKey },
          ...(s.rel || []),
        ],
      });
    });
  }

  window.BQ = { m, eq, steppedList, callout, table, appendixFromImages };
})();
