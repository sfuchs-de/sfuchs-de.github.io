/* ==========================================================================
   BQPresenter — Rock-Solid Synchronized Dual-Window Speaker View (P key)
   - Deduplicates every command (cmdId) and state update across postMessage +
     BroadcastChannel so Next/Prev/Clock/Theme NEVER double-fire.
   - Binds each presenter popup to its launching hostId so multiple open tabs
     never ping-pong or conflict.
   - Separates lightweight 1s clock updates from step-note rendering so notes
     NEVER flicker, reset scroll position, or re-run KaTeX on clock ticks.
   - Falls back cleanly to standalone mode if opened without a host window.
   ========================================================================== */
(function () {
  const MSG_READY = "bq-atlas-ready";
  const MSG_STATE = "bq-atlas-state";
  const MSG_CMD = "bq-atlas-cmd";
  const MSG_NOTES_SAVED = "bq-atlas-notes-saved";

  function makeId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function formatSignedDelta(sec) {
    const abs = Math.abs(Math.round(sec));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    const sign = sec > 0 ? "+" : "−";
    return `${sign}${m}:${String(s).padStart(2, "0")}`;
  }

  function safePost(win, msg) {
    if (!win || win.closed) return false;
    try {
      win.postMessage(msg, "*");
      return true;
    } catch {
      return false;
    }
  }

  function connectHost({ getState, onCommand, onNotesUpdated, deckId }) {
    const hostId = makeId("host");
    let hostSeq = 0;
    let popup = null;
    const seenCmdIds = new Set();
    const seenCmdOrder = [];
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("bq-atlas-" + (deckId || "default"))
        : null;

    function rememberCmd(cmdId) {
      if (!cmdId) return true;
      if (seenCmdIds.has(cmdId)) return false;
      seenCmdIds.add(cmdId);
      seenCmdOrder.push(cmdId);
      if (seenCmdOrder.length > 80) {
        const oldest = seenCmdOrder.shift();
        seenCmdIds.delete(oldest);
      }
      return true;
    }

    function send(targetWin) {
      const payload = {
        type: MSG_STATE,
        hostId,
        seq: ++hostSeq,
        ...getState(),
      };
      const directTarget = targetWin && !targetWin.closed ? targetWin : popup;
      const sentDirect = safePost(directTarget, payload);
      // Also broadcast over BroadcastChannel for tabs opened without window.opener
      if (channel) {
        try {
          channel.postMessage(payload);
        } catch {}
      }
      return sentDirect;
    }

    function open() {
      if (popup && !popup.closed) {
        popup.focus();
        send(popup);
        return;
      }
      const url = new URL(window.location.href);
      url.searchParams.set("presenter", "1");
      url.searchParams.set("host", hostId);
      const st = getState();
      if (st.theme) url.searchParams.set("theme", st.theme);
      const step = (window.DECK_STEPS || [])[st.stepIndex];
      if (step) url.hash = step.key;
      popup = window.open(
        url.href,
        `bq-atlas-presenter-${hostId}`,
        "popup=yes,width=1160,height=820,resizable=yes,scrollbars=yes"
      );
      if (!popup) {
        alert(
          "Pop-up was blocked by the browser. Allow pop-ups for this page to open the Presenter Window (or press N for inline notes)."
        );
      }
    }

    function handleIncoming(data, source) {
      if (!data || !data.type) return;
      // Ignore messages addressed to a different host tab
      if (data.hostId && data.hostId !== hostId) return;

      if (data.type === MSG_READY) {
        // Standalone presenter without a target hostId binds only to an active/focused or opener host
        if (!data.hostId && source !== popup && document.hidden) return;
        if (source && source !== window) popup = source;
        send(source);
      } else if (data.type === MSG_CMD) {
        if (!rememberCmd(data.cmdId)) return; // Deduplicate postMessage + BroadcastChannel!
        if (source && source !== window) popup = source;
        onCommand(data.command);
      } else if (data.type === MSG_NOTES_SAVED) {
        if (!rememberCmd(data.cmdId)) return;
        if (typeof onNotesUpdated === "function") onNotesUpdated(data.stepKey);
      }
    }

    window.addEventListener("message", (ev) => handleIncoming(ev.data, ev.source));
    if (channel) {
      channel.addEventListener("message", (ev) => handleIncoming(ev.data, null));
    }

    return { open, send, hostId };
  }

  function mountPresenterView({ steps, config, initialIndex, initialTheme, setDocumentTheme }) {
    if (setDocumentTheme && initialTheme) setDocumentTheme(initialTheme);
    const params = new URLSearchParams(window.location.search);
    let boundHostId = params.get("host") || null;

    document.body.className = "speaker-view";
    document.body.innerHTML = `
      <div class="presenter-shell">
        <header class="presenter-top">
          <div class="presenter-head-left">
            <h1 class="presenter-title" id="presenterTitle"></h1>
            <div class="presenter-cue" id="presenterCue"></div>
          </div>
          <div class="presenter-clock-box">
            <div class="presenter-clock-stack">
              <span id="presenterClock">00:00</span>
              <span id="presenterPace" class="presenter-pace"></span>
            </div>
            <button class="ctrl-btn" data-cmd="clock" id="presenterClockBtn">Start clock</button>
            <button class="ctrl-btn" data-cmd="resetClock">Reset</button>
            <button class="ctrl-btn" data-cmd="theme" id="presenterThemeBtn" title="Toggle theme (T)">Dark</button>
          </div>
        </header>
        <section class="presenter-main">
          <div class="presenter-bar">
            <div style="display:flex;gap:10px;align-items:center">
              <span class="presenter-kicker">Speaker Notes</span>
              <span id="presenterStatus" class="presenter-status"></span>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              <button class="ctrl-btn" id="fontDownBtn" title="Smaller text">A&minus;</button>
              <button class="ctrl-btn" id="fontUpBtn" title="Larger text">A+</button>
              <button class="ctrl-btn" id="editNotesBtn">Edit notes</button>
              <button class="ctrl-btn active" id="saveNotesBtn" style="display:none">Save notes</button>
            </div>
          </div>
          <div id="presenterText"></div>
          <textarea id="presenterEditor"></textarea>
        </section>
        <footer class="presenter-bottom">
          <div style="display:flex;gap:8px;align-items:center">
            <button class="ctrl-btn" data-cmd="prev" id="pPrev">&larr; Previous</button>
            <button class="ctrl-btn active" data-cmd="next" id="pNext">Next &rarr;</button>
            <button class="ctrl-btn" data-cmd="backup" id="pBackup" title="Toggle Backup Index (B)">Backup (B)</button>
          </div>
          <div id="presenterNext" class="presenter-next"></div>
        </footer>
      </div>
    `;

    const titleEl = document.getElementById("presenterTitle");
    const cueEl = document.getElementById("presenterCue");
    const clockEl = document.getElementById("presenterClock");
    const paceEl = document.getElementById("presenterPace");
    const clockBtn = document.getElementById("presenterClockBtn");
    const themeBtn = document.getElementById("presenterThemeBtn");
    const textEl = document.getElementById("presenterText");
    const editorEl = document.getElementById("presenterEditor");
    const editBtn = document.getElementById("editNotesBtn");
    const saveBtn = document.getElementById("saveNotesBtn");
    const fontDownBtn = document.getElementById("fontDownBtn");
    const fontUpBtn = document.getElementById("fontUpBtn");
    const statusEl = document.getElementById("presenterStatus");
    const nextEl = document.getElementById("presenterNext");
    const prevBtn = document.getElementById("pPrev");
    const nextBtn = document.getElementById("pNext");
    const backupBtn = document.getElementById("pBackup");

    const deckId = (config && config.id) || "default";
    const mainCount = steps.filter((s) => !s.isAppendix).length || steps.length;
    const hasAppendix = steps.some((s) => s.isAppendix);
    if (!hasAppendix && backupBtn) backupBtn.style.display = "none";

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("bq-atlas-" + deckId)
        : null;

    let currentIdx = Math.max(0, Math.min(steps.length - 1, initialIndex || 0));
    let renderedIdx = -1;
    let currentTheme = initialTheme || "light";
    let editing = false;
    let hostConnected = false;
    let statusFlashUntil = 0;

    // Standalone fallback clock state (used only when no host tab is connected)
    let localElapsed = 0;
    let localRunning = false;
    let localTimer = null;

    // Persistent speaker-notes font size (16px – 34px)
    const fontKey = `bq-presenter-font:${deckId}`;
    let noteFontPx = 22;
    try {
      const savedPx = Number(localStorage.getItem(fontKey));
      if (savedPx >= 15 && savedPx <= 36) noteFontPx = savedPx;
    } catch {}
    function applyFontSize(px) {
      noteFontPx = Math.max(15, Math.min(34, px));
      textEl.style.fontSize = noteFontPx + "px";
      try {
        localStorage.setItem(fontKey, String(noteFontPx));
      } catch {}
    }
    applyFontSize(noteFontPx);

    function setConnectionStatus(text, tone) {
      if (Date.now() < statusFlashUntil) return;
      statusEl.textContent = text;
      statusEl.className = "presenter-status" + (tone ? " " + tone : "");
    }

    function flashStatus(text, ms = 1800) {
      statusFlashUntil = Date.now() + ms;
      statusEl.textContent = text;
      statusEl.className = "presenter-status is-saved";
      setTimeout(() => {
        if (Date.now() >= statusFlashUntil) {
          setConnectionStatus(hostConnected ? "Synced" : "Standalone", hostConnected ? "is-ok" : "is-warn");
        }
      }, ms + 30);
    }

    function syncTheme(t) {
      if (!t) return;
      const next = t === "dark" ? "dark" : "light";
      if (next === currentTheme && themeBtn.textContent) {
        themeBtn.textContent = next === "dark" ? "Light" : "Dark";
        return;
      }
      currentTheme = next;
      if (setDocumentTheme) setDocumentTheme(currentTheme);
      if (themeBtn) themeBtn.textContent = currentTheme === "dark" ? "Light" : "Dark";
    }

    function updateClockUI(elapsedSec, running) {
      const sec = Math.max(0, Math.floor(elapsedSec || 0));
      clockEl.textContent = formatTime(sec);
      clockBtn.textContent = running ? "Pause" : "Start clock";
      clockBtn.classList.toggle("active", !!running);

      const step = steps[currentIdx];
      if (!step || step.isAppendix || step.end == null || (sec === 0 && !running)) {
        paceEl.textContent = "";
        paceEl.className = "presenter-pace";
        return;
      }
      // Compare elapsed talk time against target end of current step
      const delta = sec - step.end;
      if (Math.abs(delta) <= 15) {
        paceEl.textContent = "On pace";
        paceEl.className = "presenter-pace is-ok";
      } else if (delta < -15) {
        paceEl.textContent = `${formatSignedDelta(-delta).replace("+", "")} ahead`;
        paceEl.className = "presenter-pace is-ahead";
      } else {
        paceEl.textContent = `${formatSignedDelta(delta)} behind`;
        paceEl.className = "presenter-pace is-behind";
      }
    }

    function renderStep(idx, { forceNotes = false } = {}) {
      const safeIdx = Math.max(0, Math.min(steps.length - 1, idx));
      const step = steps[safeIdx];
      if (!step) return;
      const stepChanged = safeIdx !== renderedIdx;
      currentIdx = safeIdx;

      if (!stepChanged && !forceNotes) return;
      renderedIdx = safeIdx;

      // Cancel active edit safely if host changed slides
      if (stepChanged && editing) {
        editing = false;
        textEl.style.display = "block";
        editorEl.style.display = "none";
        saveBtn.style.display = "none";
        editBtn.textContent = "Edit notes";
      }

      const upcoming = steps[safeIdx + 1];
      titleEl.textContent = step.title || (config && config.title) || "Presentation";
      const timing =
        !step.isAppendix && step.start != null && step.end != null
          ? `${formatTime(step.start)}–${formatTime(step.end)}`
          : "";
      const posLabel = step.isAppendix
        ? `Appendix ${step.appendixNum || step.key.split("/")[0]}`
        : `Step ${safeIdx + 1} / ${mainCount}`;
      cueEl.textContent = [posLabel, step.label || step.chapter || "", timing]
        .filter(Boolean)
        .join("   ·   ");

      prevBtn.disabled = safeIdx === 0;
      nextBtn.disabled = !upcoming;
      if (backupBtn) backupBtn.classList.toggle("active", !!step.isAppendix);
      nextEl.textContent = upcoming
        ? `Next → ${upcoming.label || upcoming.title}`
        : "End of talk";

      if (!editing) {
        const noteText = window.BQNotes.getNote(deckId, step);
        textEl.innerHTML = window.BQNotes.renderHtml(noteText);
        if (stepChanged) textEl.scrollTop = 0;
      }

      try {
        if (window.location.hash !== "#" + step.key) {
          history.replaceState(null, "", "#" + step.key);
        }
      } catch {}

      document.title = `Presenter · ${posLabel} · ${titleEl.textContent}`;
    }

    function runStandaloneCommand(command) {
      if (command === "next") renderStep(currentIdx + 1);
      else if (command === "prev") renderStep(currentIdx - 1);
      else if (command === "first") renderStep(0);
      else if (command === "last") renderStep(steps.length - 1);
      else if (command === "backup") {
        const appIdx = steps.findIndex((s) => s.isAppendix);
        if (appIdx >= 0) renderStep(steps[currentIdx].isAppendix ? 0 : appIdx);
      } else if (command === "theme") {
        syncTheme(currentTheme === "dark" ? "light" : "dark");
      } else if (command === "clock") {
        localRunning = !localRunning;
        if (localRunning && !localTimer) {
          localTimer = setInterval(() => {
            if (!hostConnected && localRunning) {
              localElapsed += 1;
              updateClockUI(localElapsed, localRunning);
            }
          }, 1000);
        }
      } else if (command === "resetClock") {
        localElapsed = 0;
        localRunning = false;
      }
      updateClockUI(localElapsed, localRunning);
    }

    function sendCmd(command) {
      const hasOpener = !!(window.opener && !window.opener.closed);
      if (!hostConnected && !hasOpener) {
        runStandaloneCommand(command);
        requestSync();
        return;
      }
      const msg = {
        type: MSG_CMD,
        cmdId: makeId("cmd"),
        hostId: boundHostId,
        command,
      };
      // Send over direct opener + BroadcastChannel with identical cmdId (host deduplicates in O(1))
      safePost(window.opener, msg);
      if (channel) {
        try {
          channel.postMessage(msg);
        } catch {}
      }
    }

    function requestSync() {
      const msg = { type: MSG_READY, hostId: boundHostId };
      safePost(window.opener, msg);
      if (channel) {
        try {
          channel.postMessage(msg);
        } catch {}
      }
    }

    fontDownBtn.onclick = () => {
      applyFontSize(noteFontPx - 2);
      fontDownBtn.blur();
    };
    fontUpBtn.onclick = () => {
      applyFontSize(noteFontPx + 2);
      fontUpBtn.blur();
    };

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
        editBtn.blur();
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
      renderStep(currentIdx, { forceNotes: true });
      flashStatus("Saved locally");
      saveBtn.blur();

      const savedMsg = {
        type: MSG_NOTES_SAVED,
        cmdId: makeId("note"),
        hostId: boundHostId,
        stepKey: step.key,
      };
      safePost(window.opener, savedMsg);
      if (channel) {
        try {
          channel.postMessage(savedMsg);
        } catch {}
      }
    };

    document.querySelectorAll("[data-cmd]").forEach((btn) => {
      btn.onclick = () => {
        sendCmd(btn.dataset.cmd);
        btn.blur(); // Prevent Spacebar/Enter from double-triggering focused button!
      };
    });

    window.addEventListener("keydown", (ev) => {
      if (ev.target && ev.target.tagName === "TEXTAREA") {
        if (ev.key === "Escape") {
          ev.preventDefault();
          editBtn.click();
        }
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const map = {
        ArrowRight: "next",
        PageDown: "next",
        " ": "next",
        ArrowLeft: "prev",
        PageUp: "prev",
        Home: "first",
        End: "last",
        b: "backup",
        B: "backup",
        t: "theme",
        T: "theme",
      };
      if (map[ev.key]) {
        ev.preventDefault();
        sendCmd(map[ev.key]);
      } else if (ev.key >= "1" && ev.key <= "9") {
        ev.preventDefault();
        sendCmd("view:" + (parseInt(ev.key, 10) - 1));
      } else if (ev.key === "+" || ev.key === "=") {
        ev.preventDefault();
        applyFontSize(noteFontPx + 2);
      } else if (ev.key === "-" || ev.key === "_") {
        ev.preventDefault();
        applyFontSize(noteFontPx - 2);
      }
    });

    let lastSeq = 0;
    function onState(data) {
      if (!data || data.type !== MSG_STATE) return;
      // Lock onto our launching hostId (or first responding host if opened standalone)
      if (boundHostId && data.hostId && data.hostId !== boundHostId) return;
      if (!boundHostId && data.hostId) boundHostId = data.hostId;
      // Ignore exact duplicates / out-of-order packets delivered on both postMessage + BroadcastChannel
      if (data.seq && data.seq <= lastSeq) return;
      if (data.seq) lastSeq = data.seq;

      hostConnected = true;
      setConnectionStatus("Synced", "is-ok");
      if (data.theme) syncTheme(data.theme);
      renderStep(data.stepIndex);
      updateClockUI(data.elapsedSec, data.running);
    }

    window.addEventListener("message", (ev) => onState(ev.data));
    if (channel) channel.addEventListener("message", (ev) => onState(ev.data));

    syncTheme(currentTheme);
    renderStep(currentIdx, { forceNotes: true });
    updateClockUI(0, false);
    setConnectionStatus("Connecting…", "is-warn");

    // Fast startup handshake (stops automatically once connected!)
    requestSync();
    let tries = 0;
    const handshakeTimer = setInterval(() => {
      if (hostConnected) {
        clearInterval(handshakeTimer);
        return;
      }
      tries += 1;
      if (tries >= 5) {
        clearInterval(handshakeTimer);
        setConnectionStatus("Standalone", "is-warn");
        return;
      }
      requestSync();
    }, 350);
  }

  window.BQPresenter = { connectHost, mountPresenterView, formatTime };
})();
