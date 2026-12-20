/* ==========================================================================
   BQNotes — Speaker notes store & rich Markdown/KaTeX renderer
   Supports reMarkable-Move-style speaker scripts:
     - Spoken bullet lists (`- ...`)
     - Italicized delivery cues (`*First reveal.*`, `*Advance.*`, `*Pause.*`)
     - Timing / Live views / Optional backups metadata lines
     - Inline math (`\( ... \)`) and centered display equations (`$$ ... $$`)
     - Optional local browser edits saved in localStorage
   ========================================================================== */
(function () {
  function storageKey(deckId) {
    return "bq-atlas-notes::" + (deckId || "default");
  }

  function loadEdits(deckId) {
    try {
      const raw = localStorage.getItem(storageKey(deckId));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveEdit(deckId, stepKey, text) {
    try {
      const map = loadEdits(deckId);
      if (text === null) delete map[stepKey];
      else map[stepKey] = text;
      localStorage.setItem(storageKey(deckId), JSON.stringify(map));
      return true;
    } catch {
      return false;
    }
  }

  function getNote(deckId, step) {
    const edits = loadEdits(deckId);
    if (Object.prototype.hasOwnProperty.call(edits, step.key)) {
      return edits[step.key];
    }
    const defaults = window.DECK_NOTES || {};
    if (step.isEmptyIntro && step.noteKey) {
      const base = defaults[step.noteKey] || "";
      return base
        ? `*Title screen — introduce slide, then press → to reveal first material*\n\n${base}`
        : `*Title screen — introduce slide, then press → to reveal first material*`;
    }
    return defaults[step.key] || step.note || "";
  }

  function renderMathTex(tex, displayMode) {
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(tex.trim(), {
          displayMode: !!displayMode,
          throwOnError: false,
          strict: false,
        });
      } catch {
        /* fallback below */
      }
    }
    return tex.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function formatInline(raw) {
    const tokens = [];
    // Extract \( ... \) inline math before HTML escaping / markdown formatting
    const withPlaceholders = String(raw).replace(/\\\(([\s\S]+?)\\\)/g, (_m, tex) => {
      const idx = tokens.length;
      tokens.push(renderMathTex(tex, false));
      return `\u0000M${idx}\u0000`;
    });

    let html = withPlaceholders
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1<em class="notes-cue">$2</em>');

    html = html.replace(/\u0000M(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || "");
    return html;
  }

  function renderHtml(text) {
    if (!text) {
      return '<p style="color:var(--bq-faint);margin:0">No speaker notes for this step.</p>';
    }

    const blocks = String(text).trim().split(/\n\s*\n/);
    const out = [];

    blocks.forEach((rawBlock) => {
      const block = rawBlock.trim();
      if (!block) return;

      // Display math block: $$ ... $$
      if (block.startsWith("$$") && block.endsWith("$$") && block.length > 4) {
        const tex = block.slice(2, -2);
        out.push(`<div class="notes-eq">${renderMathTex(tex, true)}</div>`);
        return;
      }

      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);

      // Bullet list block (all lines start with "- ")
      if (lines.every((l) => l.startsWith("- "))) {
        const items = lines
          .map((l) => `<li>${formatInline(l.slice(2))}</li>`)
          .join("");
        out.push(`<ul class="notes-list">${items}</ul>`);
        return;
      }

      // Dedicated oral transition / bridge cue (*Transition → ...* or *Bridge → ...*)
      const joined = lines.join(" ");
      if (
        /^\*(Transition|Bridge|Next click|Handoff)\b/i.test(joined) &&
        joined.endsWith("*")
      ) {
        out.push(`<p class="notes-transition">${formatInline(joined)}</p>`);
        return;
      }

      // Metadata / delivery footer block (*Slide: ...*, *Live views: ...*, *Optional backups: ...*)
      if (
        /^\*(Slide:|Timing:|Live views:|Optional backups:|No backup|Cut option:|Q&A pivot:)/i.test(joined) &&
        joined.endsWith("*")
      ) {
        out.push(`<p class="notes-meta">${formatInline(joined)}</p>`);
        return;
      }

      out.push(`<p class="notes-para">${formatInline(joined)}</p>`);
    });

    return out.join("");
  }

  window.BQNotes = { getNote, saveEdit, renderHtml };
})();
