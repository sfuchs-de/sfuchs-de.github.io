/* ==========================================================================
   BQNotes — Speaker notes store with optional local browser edits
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
    return defaults[step.key] || step.note || "";
  }

  function renderHtml(text) {
    if (!text) return '<p style="color:#94a3b8;margin:0">No speaker notes for this step.</p>';
    return text
      .split(/\n\s*\n/)
      .map((para) => {
        const escaped = para
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.+?)\*/g, "<em>$1</em>");
        return `<p style="margin:0 0 0.7em">${escaped}</p>`;
      })
      .join("");
  }

  window.BQNotes = { getNote, saveEdit, renderHtml };
})();
