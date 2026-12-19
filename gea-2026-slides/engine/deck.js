/* ==========================================================================
   BQDeck — Reusable Academic Presentation Controller
   Drives stepped slides, KaTeX math rendering, persistent Canvas state,
   URL hash deep links (#5/suez-closure), keyboard shortcuts, inline notes,
   synchronized presenter window, and ?print=1 static PDF export.
   ========================================================================== */
(function () {
  const LOGICAL_W = 1600;
  const LOGICAL_H = 900;

  function renderMathIn(root) {
    if (!window.katex || !root) return;
    root.querySelectorAll("[data-math]").forEach((el) => {
      const tex = el.getAttribute("data-math");
      const displayMode = el.getAttribute("data-display") === "true";
      try {
        window.katex.render(tex, el, {
          displayMode,
          throwOnError: false,
          strict: false,
          trust: true,
        });
      } catch (err) {
        el.textContent = tex;
      }
    });
  }

  function findStepIndex(steps, hash) {
    const key = (hash || "").replace(/^#/, "").trim();
    if (!key) return 0;
    const exact = steps.findIndex((s) => s.key === key);
    if (exact >= 0) return exact;
    const prefix = steps.findIndex((s) => s.key.startsWith(key + "/"));
    if (prefix >= 0) return prefix;
    const num = parseInt(key, 10);
    if (!isNaN(num) && num >= 1 && num <= steps.length) return num - 1;
    return 0;
  }

  function init() {
    const config = window.DECK_CONFIG || {};
    const steps = window.DECK_STEPS || [];
    const layer = window.DECK_CANVAS_LAYER || null;
    if (!steps.length) return;

    const params = new URLSearchParams(window.location.search);
    const initialIdx = findStepIndex(steps, window.location.hash);

    // 1. Presenter Window Mode (?presenter=1)
    if (params.get("presenter") === "1") {
      window.BQPresenter.mountPresenterView({
        steps,
        config,
        initialIndex: initialIdx,
      });
      return;
    }

    const presEl = document.getElementById("presentation");
    const canvasEl = document.getElementById("atlas");
    const titleEl = document.getElementById("slideTitle");
    const subtitleEl = document.getElementById("slideSubtitle");
    const copyEl = document.getElementById("copy");
    const mapHeadEl = document.getElementById("mapHeading");
    const mapCtrlEl = document.getElementById("mapControls");
    const mapLegendEl = document.getElementById("mapLegend");
    const slideLinksEl = document.getElementById("slideLinks");
    const tooltipEl = document.getElementById("tooltip");
    const slideNumEl = document.getElementById("slideNumber");
    const stepLabelEl = document.getElementById("stepLabel");
    const progressEl = document.getElementById("progress");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const contentsDlg = document.getElementById("contents");
    const contentsList = document.getElementById("contentsList");
    const notesDrawer = document.getElementById("notesDrawer");
    const inlineNotesBody = document.getElementById("inlineNotesBody");
    const notesBtn = document.getElementById("notesBtn");
    const motionBtn = document.getElementById("motionBtn");

    document.title = config.title || "Academic Presentation";
    const dlgTitle = document.getElementById("dlgDeckTitle");
    const dlgMeta = document.getElementById("dlgDeckMeta");
    if (dlgTitle) dlgTitle.textContent = config.title || "Presentation";
    if (dlgMeta) dlgMeta.textContent = config.eyebrow || "";

    const stage = window.BQCanvasStage.createStage(canvasEl, tooltipEl, layer);

    // Shared interactive deck state (e.g. vessel speed slider, active counterfactual rung)
    const interactiveState = { ...(config.initialInteractive || {}) };

    // 2. Static Print / PDF Export Mode (?print=1)
    if (params.get("print") === "1") {
      document.body.classList.add("print-mode");
      const printRoot = document.getElementById("printDeck");
      printRoot.innerHTML = "";
      const printSteps = steps.filter((s) => s.print !== false);
      printSteps.forEach((step, idx) => {
        const page = document.createElement("section");
        page.className = "print-page bq-stage";
        page.dataset.layout = step.layout || "prose";
        page.dataset.canvas = step.canvas ? "visible" : "hidden";

        const mergedState = {
          ...interactiveState,
          ...(step.resetInteractive || {}),
          ...(step.state || {}),
          stepKey: step.key,
        };
        let canvasImgHtml = "";
        if (step.canvas) {
          const dataUrl = stage.snapshotForState(mergedState);
          canvasImgHtml = `<img class="print-canvas-img" src="${dataUrl}" alt="">`;
        }

        const copyHtml =
          typeof step.renderCopy === "function"
            ? step.renderCopy(mergedState, { isPrint: true })
            : step.copy || "";
        const headHtml =
          typeof step.renderMapHeading === "function"
            ? step.renderMapHeading(mergedState)
            : step.mapHeading || "";
        const legendHtml =
          typeof step.renderLegend === "function"
            ? step.renderLegend(mergedState)
            : step.legend || "";

        page.innerHTML = `
          ${canvasImgHtml}
          ${step.layout !== "title" ? `<header class="slide-header"><h1 class="slide-title">${step.title || ""}</h1>${step.subtitle ? `<p class="slide-subtitle">${step.subtitle}</p>` : ""}</header>` : ""}
          <section class="slide-copy">${copyHtml}</section>
          ${headHtml ? `<div class="map-heading">${headHtml}</div>` : ""}
          ${legendHtml ? `<div class="map-legend">${legendHtml}</div>` : ""}
          <footer class="bq-footer">
            <div class="bq-footer-left">
              <span class="print-slide-num">${idx + 1} / ${printSteps.length}</span>
              ${step.label ? `<span class="bq-step-label">${step.label}</span>` : ""}
            </div>
          </footer>
        `;
        printRoot.appendChild(page);
        renderMathIn(page);
      });
      window.__BQ_PRINT_READY = true;
      return;
    }

    // 3. Normal Interactive Seminar Mode
    let stepIndex = initialIdx;
    let lastMainStepIndex = steps[initialIdx] && !steps[initialIdx].isAppendix ? initialIdx : 0;
    const mainStepsCount = steps.filter((s) => !s.isAppendix).length || steps.length;
    let motionPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let elapsedSec = 0;
    let clockRunning = false;
    let clockTimer = null;

    // Fit 1600x900 stage crisply into any screen/projector
    function fitStage() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = document.fullscreenElement ? 0 : 24;
      const scale = Math.min((vw - pad) / LOGICAL_W, (vh - pad) / LOGICAL_H);
      presEl.style.transform = `scale(${Math.max(0.2, scale)})`;
      document.body.classList.toggle("is-fullscreen", !!document.fullscreenElement);
    }
    window.addEventListener("resize", fitStage);
    document.addEventListener("fullscreenchange", fitStage);
    fitStage();

    // Build Contents / Outline Dialog (with clean Appendix section divider)
    function renderContents() {
      if (!contentsList) return;
      let sawAppendix = false;
      contentsList.innerHTML = steps
        .map((s, i) => {
          let divider = "";
          if (s.isAppendix && !sawAppendix) {
            sawAppendix = true;
            divider = `<div class="toc-divider">Technical Backup (Appendix A0–A44)</div>`;
          }
          const timing =
            !s.isAppendix && s.start != null ? window.BQPresenter.formatTime(s.start) : "";
          const badge = s.isAppendix ? (s.appendixNum || s.key.split("/")[0]) : i + 1;
          const label = s.label ? `${s.title} — ${s.label}` : s.title || s.key;
          return `${divider}<button class="toc-item ${i === stepIndex ? "current" : ""}" data-jump="${i}">
            <span class="toc-num">${badge}</span>
            <span>${label}</span>
            <span class="toc-time">${timing}</span>
          </button>`;
        })
        .join("");
      contentsList.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.onclick = () => {
          goTo(parseInt(btn.dataset.jump, 10));
          contentsDlg.close();
        };
      });
    }

    // Presenter sync host
    const presenter = window.BQPresenter.connectHost({
      deckId: config.id || "default",
      getState: () => ({ stepIndex, elapsedSec, running: clockRunning }),
      onCommand: (cmd) => {
        if (cmd === "next") goTo(stepIndex + 1);
        else if (cmd === "prev") goTo(stepIndex - 1);
        else if (cmd === "first") goTo(0);
        else if (cmd === "last") goTo(steps.length - 1);
        else if (cmd === "clock") toggleClock();
        else if (cmd === "resetClock") resetClock();
      },
    });

    function toggleClock() {
      clockRunning = !clockRunning;
      if (clockRunning && !clockTimer) {
        clockTimer = setInterval(() => {
          if (clockRunning) {
            elapsedSec += 1;
            presenter.send();
          }
        }, 1000);
      }
      presenter.send();
    }

    function resetClock() {
      elapsedSec = 0;
      clockRunning = false;
      presenter.send();
    }

    function currentMergedState(step) {
      return { ...interactiveState, ...(step.state || {}), stepKey: step.key };
    }

    function refreshInteractiveView({ immediateCamera = true } = {}) {
      const step = steps[stepIndex];
      const merged = currentMergedState(step);
      stage.setState(merged, { immediate: immediateCamera });

      if (typeof step.renderCopy === "function") {
        copyEl.innerHTML = step.renderCopy(merged, {
          updateInteractive,
          goToKey,
        });
        renderMathIn(copyEl);
        if (typeof step.bindCopy === "function") {
          step.bindCopy(copyEl, merged, { updateInteractive, goToKey });
        }
      }
      if (typeof step.renderMapHeading === "function") {
        mapHeadEl.innerHTML = step.renderMapHeading(merged);
      }
      if (typeof step.renderLegend === "function") {
        mapLegendEl.innerHTML = step.renderLegend(merged);
      }
      if (typeof step.renderControls === "function") {
        mapCtrlEl.innerHTML = step.renderControls(merged);
        if (typeof step.bindControls === "function") {
          step.bindControls(mapCtrlEl, merged, { updateInteractive, goToKey });
        }
      }
    }

    function updateInteractive(patch, opts = {}) {
      Object.assign(interactiveState, patch);
      refreshInteractiveView({ immediateCamera: !opts.animateCamera });
    }

    function goToKey(key) {
      const idx = findStepIndex(steps, key);
      goTo(idx);
    }

    function goTo(nextIdx, { immediate = false } = {}) {
      const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
      const prevStep = steps[stepIndex];
      if (prevStep && !prevStep.isAppendix) {
        lastMainStepIndex = stepIndex;
      }
      stepIndex = clamped;
      const step = steps[stepIndex];
      if (!step.isAppendix) {
        lastMainStepIndex = stepIndex;
      }

      // Allow step-level reset of interactive defaults if specified
      if (step.resetInteractive) {
        Object.assign(interactiveState, step.resetInteractive);
      }

      const merged = currentMergedState(step);
      if (immediate) presEl.classList.add("no-transition");
      presEl.dataset.layout = step.layout || "prose";
      presEl.dataset.canvas = step.canvas ? "visible" : "hidden";
      if (immediate) {
        void presEl.offsetWidth;
        presEl.classList.remove("no-transition");
      }

      titleEl.textContent = step.title || "";
      subtitleEl.textContent = step.subtitle || "";
      subtitleEl.style.display = step.subtitle ? "block" : "none";

      const sameGroup = prevStep && prevStep.slideId && prevStep.slideId === step.slideId;
      if (!sameGroup && !immediate && !motionPaused) {
        copyEl.classList.add("is-transitioning");
        requestAnimationFrame(() => {
          applyCopyAndWidgets(step, merged);
          requestAnimationFrame(() => copyEl.classList.remove("is-transitioning"));
        });
      } else {
        applyCopyAndWidgets(step, merged);
      }

      stage.setState(merged, { immediate });

      // Update footer & progress (main talk counts 1..N; appendix shows A0..A44)
      if (step.isAppendix) {
        slideNumEl.textContent = `Appendix · ${step.appendixNum || step.key.split("/")[0]}`;
        progressEl.style.width = "100%";
      } else {
        slideNumEl.textContent = `${stepIndex + 1} / ${mainStepsCount}`;
        progressEl.style.width = `${((stepIndex + 1) / mainStepsCount) * 100}%`;
      }
      stepLabelEl.textContent = step.label || "";
      prevBtn.disabled = stepIndex === 0;
      nextBtn.disabled = stepIndex === steps.length - 1;
      const bBtn = document.getElementById("backupBtn");
      if (bBtn) bBtn.classList.toggle("active", !!step.isAppendix);

      // Update inline notes drawer
      inlineNotesBody.innerHTML = window.BQNotes.renderHtml(
        window.BQNotes.getNote(config.id || "default", step)
      );

      // Update URL hash cleanly
      try {
        if (window.location.hash !== "#" + step.key) {
          history.replaceState(null, "", "#" + step.key);
        }
      } catch {}

      renderContents();
      presenter.send();
    }

    function applyCopyAndWidgets(step, merged) {
      copyEl.innerHTML =
        typeof step.renderCopy === "function"
          ? step.renderCopy(merged, { updateInteractive, goToKey })
          : step.copy || "";
      renderMathIn(copyEl);
      if (typeof step.bindCopy === "function") {
        step.bindCopy(copyEl, merged, { updateInteractive, goToKey });
      }

      mapHeadEl.innerHTML =
        typeof step.renderMapHeading === "function"
          ? step.renderMapHeading(merged)
          : step.mapHeading || "";

      mapLegendEl.innerHTML =
        typeof step.renderLegend === "function"
          ? step.renderLegend(merged)
          : step.legend || "";

      mapCtrlEl.innerHTML =
        typeof step.renderControls === "function"
          ? step.renderControls(merged)
          : step.controls || "";
      if (typeof step.bindControls === "function") {
        step.bindControls(mapCtrlEl, merged, { updateInteractive, goToKey });
      }

      if (slideLinksEl) {
        const links = typeof step.renderLinks === "function" ? step.renderLinks(merged) : step.links || [];
        if (links && links.length) {
          slideLinksEl.innerHTML = links
            .map((lk) => {
              if (lk.returnToTalk) {
                return `<button class="bq-jump-link is-return" data-return-talk="1" data-fallback="${lk.key || ""}">${lk.label}</button>`;
              }
              return `<button class="bq-jump-link" data-jump-key="${lk.key}">${lk.label}</button>`;
            })
            .join("");
          slideLinksEl.querySelectorAll("[data-jump-key]").forEach((btn) => {
            btn.onclick = () => goToKey(btn.dataset.jumpKey);
          });
          slideLinksEl.querySelectorAll("[data-return-talk]").forEach((btn) => {
            btn.onclick = () => {
              const fb = btn.dataset.fallback;
              if (lastMainStepIndex >= 0 && steps[lastMainStepIndex] && !steps[lastMainStepIndex].isAppendix) {
                goTo(lastMainStepIndex);
              } else if (fb) {
                goToKey(fb);
              } else {
                goTo(0);
              }
            };
          });
        } else {
          slideLinksEl.innerHTML = "";
        }
      }
    }

    // Wire UI buttons
    prevBtn.onclick = () => goTo(stepIndex - 1);
    nextBtn.onclick = () => goTo(stepIndex + 1);
    document.getElementById("contentsBtn").onclick = () => {
      renderContents();
      contentsDlg.showModal();
    };
    const backupBtn = document.getElementById("backupBtn");
    if (backupBtn) {
      backupBtn.onclick = () => {
        if (steps[stepIndex] && steps[stepIndex].isAppendix) {
          goTo(lastMainStepIndex);
        } else {
          goToKey("A0/backup");
        }
      };
    }
    document.getElementById("closeContentsBtn").onclick = () => contentsDlg.close();
    notesBtn.onclick = () => {
      notesDrawer.classList.toggle("open");
      notesBtn.classList.toggle("active", notesDrawer.classList.contains("open"));
    };
    document.getElementById("closeNotesBtn").onclick = () => {
      notesDrawer.classList.remove("open");
      notesBtn.classList.remove("active", false);
    };
    document.getElementById("presenterBtn").onclick = () => presenter.open();
    document.getElementById("fullscreenBtn").onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    };
    motionBtn.onclick = () => {
      motionPaused = !motionPaused;
      stage.setMotionPaused(motionPaused);
      motionBtn.textContent = motionPaused ? "Resume motion" : "Pause motion";
      motionBtn.classList.toggle("active", motionPaused);
    };

    // Keyboard controls
    window.addEventListener("keydown", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (ev.key === "ArrowRight" || ev.key === "PageDown" || ev.key === " ") {
        if (contentsDlg.open) return;
        ev.preventDefault();
        goTo(stepIndex + 1);
      } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
        if (contentsDlg.open) return;
        ev.preventDefault();
        goTo(stepIndex - 1);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        goTo(0);
      } else if (ev.key === "End") {
        ev.preventDefault();
        goTo(steps.length - 1);
      } else if (ev.key === "o" || ev.key === "O") {
        ev.preventDefault();
        if (contentsDlg.open) contentsDlg.close();
        else {
          renderContents();
          contentsDlg.showModal();
        }
      } else if (ev.key === "b" || ev.key === "B") {
        ev.preventDefault();
        if (steps[stepIndex] && steps[stepIndex].isAppendix) goTo(lastMainStepIndex);
        else goToKey("A0/backup");
      } else if (ev.key === "n" || ev.key === "N") {
        ev.preventDefault();
        notesBtn.click();
      } else if (ev.key === "p" || ev.key === "P") {
        ev.preventDefault();
        presenter.open();
      } else if (ev.key === "f" || ev.key === "F") {
        ev.preventDefault();
        document.getElementById("fullscreenBtn").click();
      } else if (ev.key === "m" || ev.key === "M") {
        ev.preventDefault();
        motionBtn.click();
      }
    });

    window.addEventListener("hashchange", () => {
      const idx = findStepIndex(steps, window.location.hash);
      if (idx !== stepIndex) goTo(idx);
    });

    stage.setMotionPaused(motionPaused);
    stage.start();
    goTo(initialIdx, { immediate: true });
    window.__BQ_READY = true;
  }

  window.addEventListener("DOMContentLoaded", init);
})();
