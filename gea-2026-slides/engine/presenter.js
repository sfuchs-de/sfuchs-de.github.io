/* ==========================================================================
   BQPresenter — Synchronized Dual-Window Speaker View (P key)
   Syncs slide state, elapsed timer, and Light/Dark theme across offline
   file:// (window.opener.postMessage) and online (BroadcastChannel).
   ========================================================================== */
(function () {
  const MSG_READY = "bq-atlas-ready";
  const MSG_STATE = "bq-atlas-state";
  const MSG_CMD = "bq-atlas-cmd";

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function safePost(win, msg) {
    if (!win || win.closed) return;
    try {
      win.postMessage(msg, "*");
    } catch {
      /* ignore cross-window restriction */
    }
  }

  function connectHost({ getState, onCommand, deckId }) {
    let popup = null;
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("bq-atlas-" + (deckId || "default"))
        : null;

    function send() {
      const payload = { type: MSG_STATE, ...getState() };
      safePost(popup, payload);
      if (channel) {
        try {
          channel.postMessage(payload);
        } catch {}
      }
    }

    function open() {
      if (popup && !popup.closed) {
        popup.focus();
        send();
        return;
      }
      const url = new URL(window.location.href);
      url.searchParams.set("presenter", "1");
      const st = getState();
      if (st.theme) url.searchParams.set("theme", st.theme);
      const step = (window.DECK_STEPS || [])[st.stepIndex];
      if (step) url.hash = step.key;
      popup = window.open(
        url.href,
        "bq-atlas-presenter",
        "popup=yes,width=1140,height=820,resizable=yes,scrollbars=yes"
      );
      if (!popup) {
        alert(
          "Pop-up was blocked by the browser. Allow pop-ups for this file/page to open the Presenter Window (or press N for inline notes)."
        );
      }
    }

    function handleIncoming(data, source) {
      if (!data || !data.type) return;
      if (data.type === MSG_READY) {
        if (source && source !== window) popup = source;
        send();
      } else if (data.type === MSG_CMD) {
        onCommand(data.command);
      }
    }

    window.addEventListener("message", (ev) => handleIncoming(ev.data, ev.source));
    if (channel) {
      channel.addEventListener("message", (ev) => handleIncoming(ev.data, null));
    }

    return { open, send };
  }

  function mountPresenterView({ steps, config, initialIndex, initialTheme, setDocumentTheme }) {
    if (setDocumentTheme && initialTheme) setDocumentTheme(initialTheme);
    document.body.className = "speaker-view";
    document.body.innerHTML = `
      <div class="presenter-shell">
        <header class="presenter-top">
          <div>
            <h1 class="presenter-title" id="presenterTitle"></h1>
            <div class="presenter-cue" id="presenterCue"></div>
          </div>
          <div class="presenter-clock-box">
            <span id="presenterClock">00:00</span>
            <button class="ctrl-btn" data-cmd="clock" id="presenterClockBtn">Start clock</button>
            <button class="ctrl-btn" data-cmd="resetClock">Reset</button>
            <button class="ctrl-btn" data-cmd="theme" id="presenterThemeBtn" title="Toggle theme (T)">Theme</button>
          </div>
        </header>
        <section class="presenter-main">
          <div class="presenter-bar">
            <span class="presenter-kicker">Speaker Notes</span>
            <div style="display:flex;gap:8px;align-items:center">
              <span id="presenterStatus" class="presenter-status"></span>
              <button class="ctrl-btn" id="editNotesBtn">Edit notes</button>
              <button class="ctrl-btn active" id="saveNotesBtn" style="display:none">Save notes</button>
            </div>
          </div>
          <div id="presenterText"></div>
          <textarea id="presenterEditor"></textarea>
        </section>
        <footer class="presenter-bottom">
          <div style="display:flex;gap:8px">
            <button class="ctrl-btn" data-cmd="prev" id="pPrev">&larr; Previous</button>
            <button class="ctrl-btn active" data-cmd="next" id="pNext">Next &rarr;</button>
          </div>
          <div id="presenterNext"></div>
        </footer>
      </div>
    `;

    const titleEl = document.getElementById("presenterTitle");
    const cueEl = document.getElementById("presenterCue");
    const clockEl = document.getElementById("presenterClock");
    const clockBtn = document.getElementById("presenterClockBtn");
    const themeBtn = document.getElementById("presenterThemeBtn");
    const textEl = document.getElementById("presenterText");
    const editorEl = document.getElementById("presenterEditor");
    const editBtn = document.getElementById("editNotesBtn");
    const saveBtn = document.getElementById("saveNotesBtn");
    const statusEl = document.getElementById("presenterStatus");
    const nextEl = document.getElementById("presenterNext");
    const prevBtn = document.getElementById("pPrev");
    const nextBtn = document.getElementById("pNext");

    const deckId = (config && config.id) || "default";
    const mainCount = steps.filter((s) => !s.isAppendix).length || steps.length;
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("bq-atlas-" + deckId)
        : null;

    let currentIdx = initialIndex || 0;
    let currentTheme = initialTheme || "light";
    let editing = false;

    function syncTheme(t) {
      if (!t) return;
      currentTheme = t === "dark" ? "dark" : "light";
      if (setDocumentTheme) setDocumentTheme(currentTheme);
      if (themeBtn) themeBtn.textContent = currentTheme === "dark" ? "Light" : "Dark";
    }

    function sendCmd(command) {
      const msg = { type: MSG_CMD, command };
      safePost(window.opener, msg);
      if (channel) {
        try {
          channel.postMessage(msg);
        } catch {}
      }
      if (command === "theme" && !window.opener) {
        syncTheme(currentTheme === "dark" ? "light" : "dark");
      }
    }

    function requestSync() {
      const msg = { type: MSG_READY };
      safePost(window.opener, msg);
      if (channel) {
        try {
          channel.postMessage(msg);
        } catch {}
      }
    }

    function showStep(idx, elapsedSec, running, theme) {
      const step = steps[idx];
      if (!step) return;
      currentIdx = idx;
      if (theme) syncTheme(theme);
      clockEl.textContent = formatTime(elapsedSec);
      clockBtn.textContent = running ? "Pause clock" : "Start clock";

      const upcoming = steps[idx + 1];
      titleEl.textContent = step.title || (config && config.title) || "Presentation";
      const timing =
        !step.isAppendix && step.start != null && step.end != null
          ? `${formatTime(step.start)}–${formatTime(step.end)}`
          : "";
      const posLabel = step.isAppendix
        ? `Appendix ${step.appendixNum || step.key.split("/")[0]}`
        : `Step ${idx + 1} / ${mainCount}`;
      cueEl.textContent = [posLabel, step.label || step.chapter || "", timing]
        .filter(Boolean)
        .join("   ·   ");

      prevBtn.disabled = idx === 0;
      nextBtn.disabled = !upcoming;
      nextEl.textContent = upcoming
        ? `Next · ${upcoming.label || upcoming.title}`
        : "End of talk";

      if (!editing) {
        const noteText = window.BQNotes.getNote(deckId, step);
        textEl.innerHTML = window.BQNotes.renderHtml(noteText);
      }
      document.title = `Presenter · ${posLabel} · ${titleEl.textContent}`;
    }

    editBtn.onclick = () => {
      const step = steps[currentIdx];
      editing = !editing;
      if (editing) {
        editorEl.value = window.BQNotes.getNote(deckId, step);
        textEl.style.display = "none";
        editorEl.style.display = "block";
        saveBtn.style.display = "inline-block";
        editBtn.textContent = "Cancel";
        editorEl.focus();
      } else {
        textEl.style.display = "block";
        editorEl.style.display = "none";
        saveBtn.style.display = "none";
        editBtn.textContent = "Edit notes";
      }
    };

    saveBtn.onclick = () => {
      const step = steps[currentIdx];
      window.BQNotes.saveEdit(deckId, step.key, editorEl.value);
      editing = false;
      textEl.style.display = "block";
      editorEl.style.display = "none";
      saveBtn.style.display = "none";
      editBtn.textContent = "Edit notes";
      textEl.innerHTML = window.BQNotes.renderHtml(editorEl.value);
      statusEl.textContent = "Saved locally";
      setTimeout(() => (statusEl.textContent = ""), 2000);
    };

    document.querySelectorAll("[data-cmd]").forEach((btn) => {
      btn.onclick = () => sendCmd(btn.dataset.cmd);
    });

    window.addEventListener("keydown", (ev) => {
      if (ev.target && ev.target.tagName === "TEXTAREA") return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const map = {
        ArrowRight: "next",
        PageDown: "next",
        " ": "next",
        ArrowLeft: "prev",
        PageUp: "prev",
        Home: "first",
        End: "last",
        t: "theme",
        T: "theme",
      };
      if (map[ev.key]) {
        ev.preventDefault();
        sendCmd(map[ev.key]);
      }
    });

    function onState(data) {
      if (!data || data.type !== MSG_STATE) return;
      statusEl.textContent = "Connected";
      showStep(data.stepIndex, data.elapsedSec, data.running, data.theme);
    }

    window.addEventListener("message", (ev) => onState(ev.data));
    if (channel) channel.addEventListener("message", (ev) => onState(ev.data));

    syncTheme(currentTheme);
    showStep(currentIdx, 0, false, currentTheme);
    requestSync();
    setInterval(requestSync, 2500);
  }

  window.BQPresenter = { connectHost, mountPresenterView, formatTime };
})();
