/* ==========================================================================
   BQDeck — General-Purpose Dual-Theme Academic Presentation Controller
   Drives stepped slides, adaptive Light/Dark themes (T hotkey / ?theme=),
   offline KaTeX math with theme-aware semantic color macros, persistent
   HTML5 Canvas, URL hash deep links, dynamic appendix navigation, inline
   notes, synchronized presenter window, touch swipe, and ?print=1 PDF export.
   ========================================================================== */
(function () {
  const LOGICAL_W = 1600;
  const LOGICAL_H = 900;

  const KATEX_MACROS = {
    "\\cblue": "\\htmlClass{c-blue}{#1}",
    "\\cred": "\\htmlClass{c-red}{#1}",
    "\\cteal": "\\htmlClass{c-teal}{#1}",
    "\\camber": "\\htmlClass{c-amber}{#1}",
    "\\cmuted": "\\htmlClass{c-muted}{#1}",
    "\\cdim": "\\htmlClass{c-dim}{#1}",
    "\\hiblue": "\\htmlClass{eq-hi eq-hi-blue}{#1}",
    "\\hired": "\\htmlClass{eq-hi eq-hi-red}{#1}",
    "\\hiteal": "\\htmlClass{eq-hi eq-hi-teal}{#1}",
    "\\hiamber": "\\htmlClass{eq-hi eq-hi-amber}{#1}",
    "\\eqpart": "\\htmlClass{eq-part eq-p-#1}{#2}",
  };

  // Transparently upgrade canonical Beamer BQ hex colors in TeX to theme-adaptive CSS classes
  function normalizeTexColors(tex) {
    return String(tex)
      .replace(/\\textcolor\{#3333[bB]3\}/g, "\\cblue")
      .replace(/\\textcolor\{#[bB]22[cC]2[cC]\}/g, "\\cred")
      .replace(/\\textcolor\{#007[aA]72\}/g, "\\cteal")
      .replace(/\\textcolor\{#[bB]45309\}/g, "\\camber")
      .replace(/\\textcolor\{#475569\}/g, "\\cmuted");
  }

  function renderMathIn(root) {
    if (!window.katex || !root) return;
    root.querySelectorAll("[data-math]").forEach((el) => {
      const rawTex = el.getAttribute("data-math");
      const tex = normalizeTexColors(rawTex);
      const displayMode = el.getAttribute("data-display") === "true";
      el.style.fontSize = "";
      try {
        window.katex.render(tex, el, {
          displayMode,
          throwOnError: false,
          strict: false,
          trust: true,
          macros: { ...KATEX_MACROS },
        });
        // Auto-shrink display equations ONLY if they would overflow their container
        if (displayMode) {
          const box = el.classList.contains("boxed") && el.parentElement ? el.parentElement : el;
          const avail = box.clientWidth;
          const needed = el.scrollWidth;
          if (avail > 0 && needed > avail + 3) {
            const curFont = parseFloat(window.getComputedStyle(el).fontSize) || 26;
            const scaled = Math.max(16.5, curFont * (avail / needed) * 0.985);
            el.style.fontSize = scaled.toFixed(2) + "px";
          }
        }
      } catch {
        el.textContent = rawTex;
      }
    });
  }

  // Bidirectional hover/click spotlight between \eqpart{id}{...} KaTeX spans,
  // paired explanation elements ([data-eq-target]), optional readout bar
  // ([data-eq-readout]), and linked SVG blocks ([data-eq-svg]).
  function bindEquationSpotlights(root) {
    if (!root) return;
    const parts = Array.from(root.querySelectorAll(".eq-part"));
    if (!parts.length) return;

    const getId = (el) => {
      if (el.dataset && el.dataset.eqTarget) return el.dataset.eqTarget;
      for (const cls of el.classList) {
        if (cls.startsWith("eq-p-")) return cls.slice(5);
      }
      return null;
    };

    const scope = root.querySelector("[data-eq-scope]") || root;
    const targets = Array.from(scope.querySelectorAll("[data-eq-target]"));
    const svgBlocks = Array.from(scope.querySelectorAll("[data-eq-svg]"));
    const readout = scope.querySelector("[data-eq-readout]");
    const defaultReadoutHtml = readout ? readout.innerHTML : "";
    const defaultReadoutClass = readout ? readout.className : "";
    let lockedId = null;

    function applyFocus(id) {
      scope.classList.toggle("has-eq-focus", !!id);
      parts.forEach((p) => p.classList.toggle("is-focused", !!id && getId(p) === id));
      targets.forEach((t) => t.classList.toggle("is-focused", !!id && t.dataset.eqTarget === id));
      svgBlocks.forEach((g) => {
        const list = (g.dataset.eqSvg || "").split(/\s+/);
        g.classList.toggle("is-focused", !!id && list.includes(id));
      });
      if (readout) {
        if (id && readout.dataset["desc" + id.charAt(0).toUpperCase() + id.slice(1)]) {
          readout.innerHTML = readout.dataset["desc" + id.charAt(0).toUpperCase() + id.slice(1)];
          const tone = readout.dataset["tone" + id.charAt(0).toUpperCase() + id.slice(1)] || "";
          readout.className = "eq-explain" + (tone ? " " + tone : "");
          renderMathIn(readout);
        } else if (!id) {
          readout.innerHTML = defaultReadoutHtml;
          readout.className = defaultReadoutClass;
        }
      }
    }

    const interactiveEls = [...parts, ...targets];
    interactiveEls.forEach((el) => {
      const id = getId(el);
      if (!id) return;
      el.addEventListener("mouseenter", () => {
        if (!lockedId) applyFocus(id);
      });
      el.addEventListener("mouseleave", () => {
        if (!lockedId) applyFocus(null);
      });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        lockedId = lockedId === id ? null : id;
        applyFocus(lockedId);
      });
    });

    scope.addEventListener("click", () => {
      if (lockedId) {
        lockedId = null;
        applyFocus(null);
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

  function themeStorageKey(deckId) {
    return "bq-atlas-theme::" + (deckId || "default");
  }

  function resolveInitialTheme(config, params, isPrint) {
    const q = (params.get("theme") || "").toLowerCase();
    if (q === "light" || q === "dark") return q;
    if (!isPrint) {
      try {
        const saved = localStorage.getItem(themeStorageKey(config.id));
        if (saved === "light" || saved === "dark") return saved;
      } catch {}
    }
    const cfg = (config.theme || "light").toLowerCase();
    if (cfg === "dark" || cfg === "light") return cfg;
    if (cfg === "system") {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  }

  function setDocumentTheme(themeName) {
    const t = themeName === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", t);
    return t;
  }

  function expandEmptySlideIntros(rawSteps, config, params) {
    const enabled =
      params.get("intro") === "0"
        ? false
        : params.get("intro") === "1"
        ? true
        : !!config.emptySlideIntro;
    if (!enabled) return rawSteps;

    const out = [];
    let prevSlideId = null;
    let prevTitle = null;
    rawSteps.forEach((s) => {
      const eligible =
        !s.isAppendix &&
        !s.skipEmptyIntro &&
        s.layout !== "title" &&
        s.layout !== "agenda" &&
        !!s.title;
      const isNewSlide =
        eligible &&
        (s.slideId ? s.slideId !== prevSlideId || s.title !== prevTitle : s.title !== prevTitle);
      if (isNewSlide) {
        out.push({
          key: `${s.key}~title`,
          slideId: s.slideId,
          layout: "prose",
          canvas: false,
          title: s.title,
          label: "0. Title",
          start: s.start,
          end: s.end,
          print: false,
          isEmptyIntro: true,
          noteKey: s.key,
          links: s.links,
          copy: "",
        });
      }
      out.push(s);
      prevSlideId = s.slideId || null;
      prevTitle = s.title || null;
    });
    return out;
  }

  function init() {
    const config = window.DECK_CONFIG || {};
    const params = new URLSearchParams(window.location.search);
    const steps = expandEmptySlideIntros(window.DECK_STEPS || [], config, params);
    const layer = window.DECK_CANVAS_LAYER || null;
    if (!steps.length) return;

    const isPrint = params.get("print") === "1";
    const initialIdx = findStepIndex(steps, window.location.hash);
    let currentTheme = setDocumentTheme(resolveInitialTheme(config, params, isPrint));

    // 1. Presenter Window Mode (?presenter=1)
    if (params.get("presenter") === "1") {
      window.BQPresenter.mountPresenterView({
        steps,
        config,
        initialIndex: initialIdx,
        initialTheme: currentTheme,
        setDocumentTheme,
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
    const themeBtn = document.getElementById("themeBtn");
    const backupBtn = document.getElementById("backupBtn");

    document.title = config.title || "Academic Presentation";
    const dlgTitle = document.getElementById("dlgDeckTitle");
    const dlgMeta = document.getElementById("dlgDeckMeta");
    if (dlgTitle) dlgTitle.textContent = config.title || "Presentation";
    if (dlgMeta) dlgMeta.textContent = config.eyebrow || "";

    const stage = window.BQCanvasStage.createStage(canvasEl, tooltipEl, layer, {
      theme: currentTheme,
    });

    const interactiveState = { ...(config.initialInteractive || {}) };
    const activeViewByStep = {};
    const initialViewParam = (params.get("view") || "").trim();

    function getActiveView(step, overrideId) {
      if (!step || !Array.isArray(step.views) || !step.views.length) return null;
      const wanted = overrideId || activeViewByStep[step.key] || step.defaultView;
      if (wanted) {
        const hit = step.views.find((v) => v.id === wanted);
        if (hit) return hit;
      }
      return step.views[0];
    }

    // Compute authentic Beamer logical slide numbers:
    //   - Title / agenda / noNumber steps have no visible slide number
    //   - Stepped reveals sharing the same slideId keep the same logical number
    const logicalNums = new Array(steps.length).fill("");
    let logicalCounter = 0;
    const seenSlideIds = new Map();
    steps.forEach((s, i) => {
      if (s.isAppendix) {
        logicalNums[i] = s.appendixNum || s.key.split("/")[0];
      } else if (s.noNumber || s.layout === "title" || s.layout === "agenda") {
        logicalNums[i] = "";
      } else if (s.slideId && seenSlideIds.has(s.slideId)) {
        logicalNums[i] = String(seenSlideIds.get(s.slideId));
      } else {
        logicalCounter += 1;
        if (s.slideId) seenSlideIds.set(s.slideId, logicalCounter);
        logicalNums[i] = String(logicalCounter);
      }
    });

    // 2. Static Print / PDF Export Mode (?print=1 [&theme=dark] [&appendix=1])
    if (isPrint) {
      document.body.classList.add("print-mode");
      const includeAppendix = params.get("appendix") === "1";
      const printRoot = document.getElementById("printDeck");
      printRoot.innerHTML = "";
      const printSteps = steps.filter((s) => {
        if (s.isAppendix && !includeAppendix) return false;
        return s.print !== false;
      });
      printSteps.forEach((step, idx) => {
        const page = document.createElement("section");
        page.className = "print-page bq-stage";
        page.dataset.layout = step.layout || "prose";
        page.dataset.canvas = step.canvas ? "visible" : "hidden";

        const mainView = getActiveView(step);
        const mergedState = {
          ...interactiveState,
          ...(step.resetInteractive || {}),
          ...(step.state || {}),
          ...(mainView && mainView.state ? mainView.state : {}),
          activeViewId: mainView ? mainView.id : null,
          activeView: mainView,
          stepKey: step.key,
          theme: currentTheme,
          isDark: currentTheme === "dark",
        };
        let canvasImgHtml = "";
        if (step.canvas) {
          const dataUrl = stage.snapshotForState(mergedState, { theme: currentTheme });
          canvasImgHtml = `<img class="print-canvas-img" src="${dataUrl}" alt="">`;
        }
        const printClip = (mainView && mainView.manimClip) || step.manimClip || null;
        let clipPrintHtml = "";
        if (printClip) {
          const posterSrc =
            currentTheme === "dark"
              ? printClip.posterDark || printClip.poster || ""
              : printClip.poster || printClip.posterDark || "";
          const cap = printClip.caption || "";
          clipPrintHtml = posterSrc
            ? `<div class="bq-manim-stage is-visible is-print"><img class="bq-manim-poster" src="${posterSrc}" alt="${cap}"></div>`
            : `<div class="bq-manim-stage is-visible is-print"><div class="bq-manim-fallback">${cap || "Manim video segment"}</div></div>`;
        }

        const copyHtml =
          typeof step.renderCopy === "function"
            ? step.renderCopy(mergedState, { isPrint: true })
            : step.copy || "";
        const headHtml =
          (mainView && mainView.mapHeading) ||
          (typeof step.renderMapHeading === "function"
            ? step.renderMapHeading(mergedState)
            : step.mapHeading || "");
        const legendHtml =
          (mainView && mainView.legend) ||
          (typeof step.renderLegend === "function"
            ? step.renderLegend(mergedState)
            : step.legend || "");

        const hideHeader = step.layout === "title" || step.layout === "appendix";
        const origIdx = steps.indexOf(step);
        const numText = logicalNums[origIdx] || "";

        page.innerHTML = `
          ${canvasImgHtml}
          ${clipPrintHtml}
          ${!hideHeader ? `<header class="slide-header"><h1 class="slide-title">${step.title || ""}</h1>${step.subtitle ? `<p class="slide-subtitle">${step.subtitle}</p>` : ""}</header>` : ""}
          <section class="slide-copy${step.alignTop ? " is-top" : ""}">${copyHtml}</section>
          ${headHtml ? `<div class="map-heading">${headHtml}</div>` : ""}
          ${legendHtml ? `<div class="map-legend">${legendHtml}</div>` : ""}
          <footer class="bq-footer">
            <div class="bq-footer-left">
              ${numText ? `<span class="print-slide-num">${numText}</span>` : ""}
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
    // Lazily mount the stepped Manim video layer right above #atlas (zero HTML boilerplate required)
    const manimStageEl = document.createElement("div");
    manimStageEl.id = "manimStage";
    manimStageEl.className = "bq-manim-stage";
    manimStageEl.setAttribute("aria-label", "Stepped Manim animation stage");
    manimStageEl.innerHTML = `
      <video class="bq-manim-video" muted playsinline preload="auto"></video>
      <img class="bq-manim-poster" alt="">
      <div class="bq-manim-hud">
        <span class="bq-manim-caption"></span>
        <button class="bq-manim-replay" type="button" title="Replay segment (R)">&#8634; Replay</button>
      </div>
    `;
    if (canvasEl && canvasEl.parentNode) {
      canvasEl.parentNode.insertBefore(manimStageEl, canvasEl.nextSibling);
    } else if (presEl) {
      presEl.appendChild(manimStageEl);
    }
    const manimVideoEl = manimStageEl.querySelector(".bq-manim-video");
    const manimPosterEl = manimStageEl.querySelector(".bq-manim-poster");
    const manimCaptionEl = manimStageEl.querySelector(".bq-manim-caption");
    const manimReplayBtn = manimStageEl.querySelector(".bq-manim-replay");

    let activeManimClip = null;
    let activeManimSrc = "";

    function resolveManimClip(step, merged) {
      const view = merged && merged.activeView;
      const raw = (view && view.manimClip) || (step && step.manimClip) || null;
      if (!raw) return null;
      const isDark = currentTheme === "dark";
      const src = isDark ? raw.srcDark || raw.src || "" : raw.src || raw.srcDark || "";
      const poster = isDark ? raw.posterDark || raw.poster || "" : raw.poster || raw.posterDark || "";
      return {
        src,
        poster,
        startSec: Number.isFinite(raw.startSec) ? Math.max(0, raw.startSec) : 0,
        endSec: Number.isFinite(raw.endSec) ? Math.max(0, raw.endSec) : null,
        loop: !!raw.loop,
        playbackRate: Number.isFinite(raw.playbackRate) && raw.playbackRate > 0 ? raw.playbackRate : 1,
        caption: raw.caption || "",
      };
    }

    function playManimSegment(clip, { settledOnly = false } = {}) {
      if (!clip || !clip.src || !manimVideoEl) return;
      manimVideoEl.playbackRate = clip.playbackRate;
      manimVideoEl.loop = !!(clip.loop && clip.endSec == null);

      const seekAndRun = () => {
        const dur = Number.isFinite(manimVideoEl.duration) ? manimVideoEl.duration : null;
        const settledTarget =
          clip.endSec != null
            ? (dur != null ? Math.min(clip.endSec, Math.max(0, dur - 0.04)) : clip.endSec)
            : (dur != null ? Math.max(0, dur - 0.04) : clip.startSec);
        const startTarget = dur != null ? Math.min(clip.startSec, Math.max(0, dur - 0.04)) : clip.startSec;

        try {
          manimVideoEl.currentTime = settledOnly ? settledTarget : startTarget;
        } catch {}

        if (settledOnly) {
          manimVideoEl.pause();
        } else {
          const p = manimVideoEl.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      };

      if (activeManimSrc !== clip.src) {
        activeManimSrc = clip.src;
        manimStageEl.classList.remove("is-video-error");
        manimVideoEl.src = clip.src;
        if (clip.poster) manimVideoEl.poster = clip.poster;
        manimVideoEl.load();
      }

      if (manimVideoEl.readyState >= 1) {
        seekAndRun();
      } else {
        manimVideoEl.addEventListener("loadedmetadata", seekAndRun, { once: true });
      }
    }

    if (manimVideoEl) {
      manimVideoEl.addEventListener("timeupdate", () => {
        if (!activeManimClip || activeManimClip.endSec == null) return;
        if (manimVideoEl.currentTime >= activeManimClip.endSec - 0.025) {
          if (activeManimClip.loop && !motionPaused) {
            try {
              manimVideoEl.currentTime = activeManimClip.startSec;
            } catch {}
          } else {
            manimVideoEl.pause();
            try {
              manimVideoEl.currentTime = activeManimClip.endSec;
            } catch {}
          }
        }
      });
      manimVideoEl.addEventListener("error", () => {
        manimStageEl.classList.add("is-video-error");
      });
    }

    if (manimReplayBtn) {
      manimReplayBtn.onclick = () => {
        if (activeManimClip && activeManimClip.src) {
          playManimSegment(activeManimClip, { settledOnly: false });
        }
      };
    }

    function syncManimClip(step, merged, { direction = 1, immediate = false, themeSwitch = false } = {}) {
      const clip = resolveManimClip(step, merged);
      activeManimClip = clip;
      if (!clip) {
        manimStageEl.classList.remove("is-visible", "is-poster-only");
        if (manimVideoEl && !manimVideoEl.paused) manimVideoEl.pause();
        return;
      }

      manimStageEl.classList.add("is-visible");
      manimStageEl.classList.toggle("is-poster-only", !clip.src);
      if (manimPosterEl) {
        if (clip.poster) {
          manimPosterEl.src = clip.poster;
          manimPosterEl.alt = clip.caption || step.title || "Manim animation frame";
          manimPosterEl.style.display = "";
        } else {
          manimPosterEl.removeAttribute("src");
          manimPosterEl.style.display = "none";
        }
      }
      if (manimCaptionEl) {
        manimCaptionEl.textContent = clip.caption || "";
      }
      if (manimReplayBtn) {
        manimReplayBtn.style.display = clip.src ? "" : "none";
      }

      if (clip.src) {
        const settledOnly = motionPaused || immediate || direction < 0 || themeSwitch;
        playManimSegment(clip, { settledOnly });
      }
    }

    let stepIndex = initialIdx;
    let lastMainStepIndex = steps[initialIdx] && !steps[initialIdx].isAppendix ? initialIdx : 0;
    const mainStepsCount = steps.filter((s) => !s.isAppendix).length || steps.length;
    const appendixSteps = steps.filter((s) => s.isAppendix);
    const firstAppendixIdx = steps.findIndex((s) => s.isAppendix);
    const hasAppendix = firstAppendixIdx >= 0;
    const appendixRangeLabel = hasAppendix
      ? (() => {
          const firstTag = appendixSteps[0].appendixNum || appendixSteps[0].key.split("/")[0];
          const lastTag =
            appendixSteps[appendixSteps.length - 1].appendixNum ||
            appendixSteps[appendixSteps.length - 1].key.split("/")[0];
          return firstTag === lastTag
            ? `Technical Backup (${firstTag})`
            : `Technical Backup (${firstTag}–${lastTag})`;
        })()
      : "";

    if (backupBtn && !hasAppendix) {
      backupBtn.hidden = true;
    }

    let motionPaused =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let elapsedSec = 0;
    let clockRunning = false;
    let clockTimer = null;

    function syncMotionButton() {
      if (!motionBtn) return;
      motionBtn.textContent = motionPaused ? "Resume motion" : "Pause motion";
      motionBtn.classList.toggle("active", motionPaused);
    }

    function syncThemeButton() {
      if (!themeBtn) return;
      themeBtn.textContent = currentTheme === "dark" ? "Light" : "Dark";
      themeBtn.title = `Switch to ${currentTheme === "dark" ? "light" : "dark"} theme (T)`;
    }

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

    function renderContents() {
      if (!contentsList) return;
      let sawAppendix = false;
      let displayNum = 0;
      const curStep = steps[stepIndex];
      contentsList.innerHTML = steps
        .map((s, i) => {
          if (s.isEmptyIntro) return "";
          let divider = "";
          if (s.isAppendix && !sawAppendix) {
            sawAppendix = true;
            divider = `<div class="toc-divider">${appendixRangeLabel}</div>`;
          }
          if (!s.isAppendix) displayNum += 1;
          const timing =
            !s.isAppendix && s.start != null ? window.BQPresenter.formatTime(s.start) : "";
          const badge = s.isAppendix ? s.appendixNum || s.key.split("/")[0] : displayNum;
          const label = s.label ? `${s.title} — ${s.label}` : s.title || s.key;
          const isCur = i === stepIndex || (curStep && curStep.isEmptyIntro && i === stepIndex + 1);
          return `${divider}<button class="toc-item ${isCur ? "current" : ""}" data-jump="${i}">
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

    const presenter = window.BQPresenter.connectHost({
      deckId: config.id || "default",
      getState: () => ({
        stepIndex,
        elapsedSec,
        running: clockRunning,
        theme: currentTheme,
        mainStepsCount,
      }),
      onCommand: (cmd) => {
        if (cmd === "next") goTo(stepIndex + 1);
        else if (cmd === "prev") goTo(stepIndex - 1);
        else if (cmd === "first") goTo(0);
        else if (cmd === "last") goTo(steps.length - 1);
        else if (cmd === "backup") {
          if (hasAppendix) toggleBackup();
        } else if (cmd && cmd.startsWith("view:")) {
          const curStep = steps[stepIndex];
          const vIdx = parseInt(cmd.slice(5), 10);
          if (curStep && curStep.views && curStep.views[vIdx]) {
            setView(curStep.views[vIdx].id);
          }
        } else if (cmd === "clock") toggleClock();
        else if (cmd === "resetClock") resetClock();
        else if (cmd === "theme") toggleTheme();
      },
      onNotesUpdated: (stepKey) => {
        const cur = steps[stepIndex];
        if (inlineNotesBody && cur && (!stepKey || cur.key === stepKey)) {
          inlineNotesBody.innerHTML = window.BQNotes.renderHtml(
            window.BQNotes.getNote(config.id || "default", cur)
          );
        }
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

    function toggleTheme(explicit) {
      const next = explicit || (currentTheme === "dark" ? "light" : "dark");
      currentTheme = setDocumentTheme(next);
      try {
        localStorage.setItem(themeStorageKey(config.id), currentTheme);
      } catch {}
      syncThemeButton();
      stage.setTheme(currentTheme);
      refreshInteractiveView({ immediateCamera: true, themeSwitch: true });
      presenter.send();
    }

    function currentMergedState(step) {
      const view = getActiveView(step);
      return {
        ...interactiveState,
        ...(step.state || {}),
        ...(view && view.state ? view.state : {}),
        activeViewId: view ? view.id : null,
        activeView: view,
        stepKey: step.key,
        theme: currentTheme,
        isDark: currentTheme === "dark",
      };
    }

    function renderViewsHtml(step, merged) {
      if (!step.views || step.views.length < 2) return "";
      const activeId = merged.activeViewId;
      const label = step.viewsLabel || "Views:";
      const btns = step.views
        .map((v, i) => {
          const isAct = v.id === activeId;
          const accent = v.accent ? ` is-${v.accent}` : "";
          const bCls = v.backup ? " is-backup" : "";
          return `<button class="ctrl-btn${bCls}${isAct ? " active" + accent : ""}" data-bq-view="${v.id}" title="Press ${i + 1}">${v.label}</button>`;
        })
        .join("");
      return `
        <div class="ctrl-card ctrl-views">
          <span class="ctrl-label">${label}</span>
          <span class="ctrl-group">${btns}</span>
        </div>
      `;
    }

    function bindViewsControls(root) {
      if (!root) return;
      root.querySelectorAll("[data-bq-view]").forEach((btn) => {
        btn.onclick = () => setView(btn.dataset.bqView);
      });
    }

    function refreshInteractiveView({ immediateCamera = true, themeSwitch = false } = {}) {
      const step = steps[stepIndex];
      const merged = currentMergedState(step);
      const view = merged.activeView;
      stage.setState(merged, { immediate: immediateCamera });
      syncManimClip(step, merged, { direction: 1, immediate: false, themeSwitch });

      titleEl.textContent = (view && view.title) || step.title || "";
      const subText = (view && view.subtitle != null ? view.subtitle : step.subtitle) || "";
      subtitleEl.textContent = subText;
      subtitleEl.style.display = subText ? "block" : "none";

      if (typeof step.renderCopy === "function") {
        copyEl.innerHTML = step.renderCopy(merged, { updateInteractive, goToKey, setView });
        renderMathIn(copyEl);
        bindEquationSpotlights(copyEl);
        if (typeof step.bindCopy === "function") {
          step.bindCopy(copyEl, merged, { updateInteractive, goToKey, setView });
        }
      }
      if (mapHeadEl) {
        if (view && typeof view.renderMapHeading === "function") {
          mapHeadEl.innerHTML = view.renderMapHeading(merged);
        } else if (view && view.mapHeading != null) {
          mapHeadEl.innerHTML = view.mapHeading;
        } else if (typeof step.renderMapHeading === "function") {
          mapHeadEl.innerHTML = step.renderMapHeading(merged);
        } else {
          mapHeadEl.innerHTML = step.mapHeading || "";
        }
      }
      if (mapLegendEl) {
        if (view && typeof view.renderLegend === "function") {
          mapLegendEl.innerHTML = view.renderLegend(merged);
        } else if (view && view.legend != null) {
          mapLegendEl.innerHTML = view.legend;
        } else if (typeof step.renderLegend === "function") {
          mapLegendEl.innerHTML = step.renderLegend(merged);
        } else {
          mapLegendEl.innerHTML = step.legend || "";
        }
      }
      if (mapCtrlEl) {
        const customCtrl =
          typeof step.renderControls === "function"
            ? step.renderControls(merged)
            : step.controls || "";
        mapCtrlEl.innerHTML = renderViewsHtml(step, merged) + customCtrl;
        bindViewsControls(mapCtrlEl);
        if (typeof step.bindControls === "function") {
          step.bindControls(mapCtrlEl, merged, { updateInteractive, goToKey, setView });
        }
      }
    }

    function setView(viewId, { animateCamera = true } = {}) {
      const step = steps[stepIndex];
      if (!step || !Array.isArray(step.views) || !step.views.length) return;
      const target =
        !viewId || viewId === "main"
          ? step.views[0]
          : step.views.find((v) => v.id === viewId);
      if (!target) return;
      activeViewByStep[step.key] = target.id;
      refreshInteractiveView({ immediateCamera: !animateCamera });
    }

    function updateInteractive(patch, opts = {}) {
      Object.assign(interactiveState, patch);
      if (opts.canvasOnly) {
        const step = steps[stepIndex];
        const merged = currentMergedState(step);
        stage.setState(merged, { immediate: !opts.animateCamera });
        return;
      }
      refreshInteractiveView({ immediateCamera: !opts.animateCamera });
    }

    function goToKey(key) {
      const idx = findStepIndex(steps, key);
      goTo(idx);
    }

    stage.setActions({ setView, updateInteractive, goToKey });

    function toggleBackup() {
      if (!hasAppendix) return;
      if (steps[stepIndex] && steps[stepIndex].isAppendix) {
        goTo(lastMainStepIndex);
      } else {
        goTo(firstAppendixIdx);
      }
    }

    function goTo(nextIdx, { immediate = false } = {}) {
      const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
      const prevIdx = stepIndex;
      const direction = clamped < prevIdx ? -1 : 1;
      const prevStep = steps[stepIndex];
      if (prevStep && !prevStep.isAppendix) {
        lastMainStepIndex = stepIndex;
      }
      stepIndex = clamped;
      const step = steps[stepIndex];
      if (!step.isAppendix) {
        lastMainStepIndex = stepIndex;
      }

      if (step.resetInteractive) {
        Object.assign(interactiveState, step.resetInteractive);
      }
      if (step.views && step.views.length) {
        if (immediate && initialViewParam && step.views.some((v) => v.id === initialViewParam)) {
          activeViewByStep[step.key] = initialViewParam;
        } else if (!step.preserveView) {
          activeViewByStep[step.key] = step.defaultView || step.views[0].id;
        }
      }

      const merged = currentMergedState(step);
      const view = merged.activeView;
      if (immediate) presEl.classList.add("no-transition");
      presEl.dataset.layout = step.layout || "prose";
      presEl.dataset.canvas = step.canvas ? "visible" : "hidden";
      copyEl.classList.toggle("is-top", !!step.alignTop);
      if (immediate) {
        void presEl.offsetWidth;
        presEl.classList.remove("no-transition");
      }

      titleEl.textContent = (view && view.title) || step.title || "";
      const subText = (view && view.subtitle != null ? view.subtitle : step.subtitle) || "";
      subtitleEl.textContent = subText;
      subtitleEl.style.display = subText ? "block" : "none";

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
      syncManimClip(step, merged, { direction, immediate });

      // Authentic Beamer bare slide number (empty on title & agenda frames)
      slideNumEl.textContent = logicalNums[stepIndex] || "";
      if (step.isAppendix) {
        progressEl.style.width = "100%";
      } else {
        progressEl.style.width = `${((stepIndex + 1) / mainStepsCount) * 100}%`;
      }
      stepLabelEl.textContent = step.label || "";
      if (prevBtn) prevBtn.disabled = stepIndex === 0;
      if (nextBtn) nextBtn.disabled = stepIndex === steps.length - 1;
      if (backupBtn) backupBtn.classList.toggle("active", !!step.isAppendix);

      if (inlineNotesBody) {
        inlineNotesBody.innerHTML = window.BQNotes.renderHtml(
          window.BQNotes.getNote(config.id || "default", step)
        );
        inlineNotesBody.scrollTop = 0;
      }

      try {
        if (window.location.hash !== "#" + step.key) {
          history.replaceState(null, "", "#" + step.key);
        }
      } catch {}

      renderContents();
      presenter.send();
    }

    function applyCopyAndWidgets(step, merged) {
      const view = merged.activeView;
      copyEl.innerHTML =
        typeof step.renderCopy === "function"
          ? step.renderCopy(merged, { updateInteractive, goToKey, setView })
          : step.copy || "";
      renderMathIn(copyEl);
      bindEquationSpotlights(copyEl);
      if (typeof step.bindCopy === "function") {
        step.bindCopy(copyEl, merged, { updateInteractive, goToKey, setView });
      }

      if (mapHeadEl) {
        if (view && typeof view.renderMapHeading === "function") {
          mapHeadEl.innerHTML = view.renderMapHeading(merged);
        } else if (view && view.mapHeading != null) {
          mapHeadEl.innerHTML = view.mapHeading;
        } else if (typeof step.renderMapHeading === "function") {
          mapHeadEl.innerHTML = step.renderMapHeading(merged);
        } else {
          mapHeadEl.innerHTML = step.mapHeading || "";
        }
      }

      if (mapLegendEl) {
        if (view && typeof view.renderLegend === "function") {
          mapLegendEl.innerHTML = view.renderLegend(merged);
        } else if (view && view.legend != null) {
          mapLegendEl.innerHTML = view.legend;
        } else if (typeof step.renderLegend === "function") {
          mapLegendEl.innerHTML = step.renderLegend(merged);
        } else {
          mapLegendEl.innerHTML = step.legend || "";
        }
      }

      if (mapCtrlEl) {
        const customCtrl =
          typeof step.renderControls === "function"
            ? step.renderControls(merged)
            : step.controls || "";
        mapCtrlEl.innerHTML = renderViewsHtml(step, merged) + customCtrl;
        bindViewsControls(mapCtrlEl);
        if (typeof step.bindControls === "function") {
          step.bindControls(mapCtrlEl, merged, { updateInteractive, goToKey, setView });
        }
      }

      if (slideLinksEl) {
        const links =
          typeof step.renderLinks === "function" ? step.renderLinks(merged) : step.links || [];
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
              if (
                lastMainStepIndex >= 0 &&
                steps[lastMainStepIndex] &&
                !steps[lastMainStepIndex].isAppendix
              ) {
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

    // Wire UI buttons (blur after click so Spacebar never re-triggers a toolbar button)
    if (prevBtn) prevBtn.onclick = () => { goTo(stepIndex - 1); prevBtn.blur(); };
    if (nextBtn) nextBtn.onclick = () => { goTo(stepIndex + 1); nextBtn.blur(); };
    const contentsBtn = document.getElementById("contentsBtn");
    if (contentsBtn && contentsDlg) {
      contentsBtn.onclick = () => {
        renderContents();
        contentsDlg.showModal();
        contentsBtn.blur();
      };
    }
    const closeContentsBtn = document.getElementById("closeContentsBtn");
    if (closeContentsBtn && contentsDlg) {
      closeContentsBtn.onclick = () => contentsDlg.close();
    }
    if (backupBtn) backupBtn.onclick = () => { toggleBackup(); backupBtn.blur(); };
    if (themeBtn) themeBtn.onclick = () => { toggleTheme(); themeBtn.blur(); };
    if (notesBtn && notesDrawer) {
      notesBtn.onclick = () => {
        notesDrawer.classList.toggle("open");
        notesBtn.classList.toggle("active", notesDrawer.classList.contains("open"));
        notesBtn.blur();
      };
      notesDrawer.addEventListener("click", (ev) => ev.stopPropagation());
    }
    const closeNotesBtn = document.getElementById("closeNotesBtn");
    if (closeNotesBtn && notesDrawer && notesBtn) {
      closeNotesBtn.onclick = () => {
        notesDrawer.classList.remove("open");
        notesBtn.classList.remove("active");
        closeNotesBtn.blur();
      };
    }
    const presenterBtn = document.getElementById("presenterBtn");
    if (presenterBtn) presenterBtn.onclick = () => { presenter.open(); presenterBtn.blur(); };
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    if (fullscreenBtn) {
      fullscreenBtn.onclick = () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        else document.exitFullscreen().catch(() => {});
        fullscreenBtn.blur();
      };
    }
    if (motionBtn) {
      motionBtn.onclick = () => {
        motionPaused = !motionPaused;
        stage.setMotionPaused(motionPaused);
        syncMotionButton();
        motionBtn.blur();
      };
    }

    // Keyboard controls
    window.addEventListener("keydown", (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (ev.key === "ArrowRight" || ev.key === "PageDown" || ev.key === " ") {
        if (contentsDlg && contentsDlg.open) return;
        ev.preventDefault();
        goTo(stepIndex + 1);
      } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
        if (contentsDlg && contentsDlg.open) return;
        ev.preventDefault();
        goTo(stepIndex - 1);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        goTo(0);
      } else if (ev.key === "End") {
        ev.preventDefault();
        goTo(steps.length - 1);
      } else if (ev.key === "o" || ev.key === "O") {
        if (!contentsDlg) return;
        ev.preventDefault();
        if (contentsDlg.open) contentsDlg.close();
        else {
          renderContents();
          contentsDlg.showModal();
        }
      } else if (ev.key === "b" || ev.key === "B") {
        if (!hasAppendix) return;
        ev.preventDefault();
        toggleBackup();
      } else if (ev.key === "t" || ev.key === "T") {
        ev.preventDefault();
        toggleTheme();
      } else if (ev.key === "n" || ev.key === "N") {
        if (!notesBtn) return;
        ev.preventDefault();
        notesBtn.click();
      } else if (ev.key === "p" || ev.key === "P") {
        ev.preventDefault();
        presenter.open();
      } else if (ev.key === "f" || ev.key === "F") {
        if (!fullscreenBtn) return;
        ev.preventDefault();
        fullscreenBtn.click();
      } else if (ev.key === "r" || ev.key === "R") {
        if (activeManimClip && activeManimClip.src) {
          ev.preventDefault();
          playManimSegment(activeManimClip, { settledOnly: false });
        }
      } else if (ev.key === "m" || ev.key === "M") {
        if (!motionBtn) return;
        ev.preventDefault();
        motionBtn.click();
      } else if (ev.key === "Escape") {
        if (notesDrawer && notesDrawer.classList.contains("open")) {
          ev.preventDefault();
          notesDrawer.classList.remove("open");
          if (notesBtn) notesBtn.classList.remove("active");
        }
      } else if (ev.key >= "1" && ev.key <= "9") {
        const curStep = steps[stepIndex];
        const vIdx = parseInt(ev.key, 10) - 1;
        if (curStep && curStep.views && curStep.views[vIdx]) {
          ev.preventDefault();
          setView(curStep.views[vIdx].id);
        }
      } else if (ev.key === "0" || ev.key === "Escape") {
        const curStep = steps[stepIndex];
        if (curStep && curStep.views && curStep.views.length > 1 && !(contentsDlg && contentsDlg.open)) {
          setView(curStep.views[0].id);
        }
      }
    });

    // Touch swipe support (ignores range sliders / interactive inputs)
    let touchStartX = null;
    let touchStartY = null;
    presEl.addEventListener(
      "touchstart",
      (ev) => {
        if (ev.touches.length !== 1) return;
        const tag = ev.target && ev.target.tagName;
        if (tag === "INPUT" || tag === "BUTTON" || tag === "SELECT") return;
        touchStartX = ev.touches[0].clientX;
        touchStartY = ev.touches[0].clientY;
      },
      { passive: true }
    );
    presEl.addEventListener(
      "touchend",
      (ev) => {
        if (touchStartX === null || ev.changedTouches.length !== 1) return;
        const dx = ev.changedTouches[0].clientX - touchStartX;
        const dy = ev.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          goTo(stepIndex + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );

    window.addEventListener("hashchange", () => {
      const idx = findStepIndex(steps, window.location.hash);
      if (idx !== stepIndex) goTo(idx);
    });

    syncMotionButton();
    syncThemeButton();
    stage.setMotionPaused(motionPaused);
    stage.start();
    goTo(initialIdx, { immediate: true });
    const initView = params.get("view");
    if (initView) setView(initView, { animateCamera: false });
    window.__BQ_READY = true;
    window.__BQ_DIAG = () => ({
      ready: true,
      deckId: config.id || "default",
      stepIndex,
      stepKey: steps[stepIndex] ? steps[stepIndex].key : "",
      stepsCount: steps.length,
      mainStepsCount,
      theme: currentTheme,
      hasActiveClip: !!activeManimClip,
    });
  }

  window.addEventListener("DOMContentLoaded", init);
})();
