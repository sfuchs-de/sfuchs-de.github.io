/* ==========================================================================
   Barcelona V27 Interactive Seminar — Persistent HiDPI HTML5 Canvas Layer
   Frameless Light (BQ Beamer) + Dark (Obsidian Slate) live exhibits:
     1. tourism_scale       — World / Spain / Barcelona GDP-GVA bar exhibit
     2. budget_rotation     — Live exposure-pivot indifference simulator (Fig 1)
     3. supply_curvature    — Live supply-elasticity & price-share simulator
     4. percolation_loop    — Animated €100 two-network percolation & rounds
     5. spatial_cov         — Core-Periphery simulator + Eq. (2.16) waterfall
     6. horizons_validation — Cumulative exposure horizon stability (h=0..Full)
     7. sector_kappas       — 5-sector price shares / elasticities / sector map
     8. bcn_map             — Live 1,051-tract Barcelona vector choropleth atlas
     9. histograms_live     — Live 1,053-tract full vs. naive vs. direct hists
    10. deciles_bar         — 10 residence-income deciles (boom / EUR / tax)
    11. survey_20           — Live 20-area municipal survey validation (Fig 6)
    12. le_chatelier_bounds — Live Prop. 5.1 GE 1/8 ceiling + mobility ordering
    13. mc_convergence      — 7-economy N=30->80->160 asymptotic convergence
    14. ramsey_waterfall    — Spatial Ramsey optimal-tax waterfall (Eq. 6.1)
   ========================================================================== */
(function () {
  const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  function lerpRgb(c1, c2, t) {
    const u = clamp(t, 0, 1);
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * u);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * u);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * u);
    return `rgb(${r},${g},${b})`;
  }

  function rampColor(val, stops, colors) {
    if (val <= stops[0]) return `rgb(${colors[0].join(",")})`;
    for (let i = 0; i < stops.length - 1; i++) {
      if (val <= stops[i + 1]) {
        const t = (val - stops[i]) / Math.max(1e-9, stops[i + 1] - stops[i]);
        return lerpRgb(colors[i], colors[i + 1], t);
      }
    }
    return `rgb(${colors[colors.length - 1].join(",")})`;
  }

  // Palette definitions matching V27 paper blue/red (Light + Dark tuned)
  const PAL_DIV_LIGHT = [
    [166, 46, 56],   // strong loss red
    [224, 146, 142], // mild loss
    [244, 245, 247], // zero neutral
    [138, 179, 212], // mild gain blue
    [43, 94, 142],   // strong gain blue
    [24, 52, 114],   // top gain deep BQ blue
  ];
  const PAL_DIV_DARK = [
    [220, 72, 82],
    [194, 114, 118],
    [44, 53, 70],
    [98, 146, 206],
    [82, 130, 232],
    [142, 162, 255],
  ];
  const PAL_COST_LIGHT = [
    [244, 245, 248],
    [247, 214, 208],
    [232, 152, 142],
    [196, 86, 82],
    [142, 34, 42],
  ];
  const PAL_COST_DARK = [
    [38, 46, 62],
    [116, 66, 72],
    [176, 82, 84],
    [216, 98, 96],
    [248, 136, 128],
  ];
  const PAL_INC_LIGHT = [
    [242, 245, 250],
    [198, 216, 240],
    [132, 168, 216],
    [68, 112, 178],
    [35, 58, 148],
  ];
  const PAL_INC_DARK = [
    [34, 44, 62],
    [56, 84, 134],
    [78, 118, 192],
    [110, 148, 236],
    [152, 180, 255],
  ];
  // Vivid Magma / Plasma ramps for tourist density (EUR/m²/mo) & local tax indices (15%–55%+)
  const PAL_MAGMA = [
    [42, 34, 68],    // deep indigo
    [102, 42, 114],  // plum
    [176, 58, 102],  // magenta-rose
    [228, 104, 82],  // coral
    [247, 174, 104], // apricot
    [253, 231, 156], // warm gold
  ];
  const PAL_TAX = [
    [252, 214, 92],  // ~15% warm yellow
    [238, 134, 64],  // ~28% orange
    [194, 62, 106],  // ~35% magenta
    [122, 32, 132],  // ~44% violet
    [54, 18, 106],   // 55%+ deep indigo
  ];
  const PAL_TAX_DARK = [
    [253, 224, 118],
    [245, 148, 78],
    [214, 78, 124],
    [152, 58, 178],
    [82, 38, 146],
  ];
  const SECTOR_COLS_LIGHT = ["#b22c2c", "#3333b2", "#b45309", "#007a72", "#6b21a8"];
  const SECTOR_COLS_DARK  = ["#f87171", "#8ea2ff", "#fbbf24", "#2dd4bf", "#c084fc"];

  // Multi-key screen projection cache for Barcelona 1,051 tracts + 10 district boundaries
  const tractProjMap = new Map();

  function getTractProjections(rect, customBbox = null, padOverride = null) {
    const data = window.BCN_TRACTS;
    if (!data || !data.tracts) return null;
    const key = rect.join(",") + "|" + (customBbox ? customBbox.join(",") : "full") + "|" + (padOverride ? padOverride.join(",") : "d");
    if (tractProjMap.has(key)) return tractProjMap.get(key);

    const [rx, ry, rw, rh] = rect;
    const [minLon, minLat, maxLon, maxLat] = customBbox || data.bbox;
    const cosLat = Math.cos(((minLat + maxLat) * 0.5 * Math.PI) / 180);
    const padX = padOverride ? padOverride[0] : (customBbox ? 0 : 12);
    const padY = padOverride ? padOverride[1] : (customBbox ? 0 : 10);
    const spanX = (maxLon - minLon) * cosLat;
    const spanY = maxLat - minLat;
    const scale = customBbox
      ? Math.max((rw - 2 * padX) / spanX, (rh - 2 * padY) / spanY)
      : Math.min((rw - 2 * padX) / spanX, (rh - 2 * padY) / spanY);
    const drawW = spanX * scale;
    const drawH = spanY * scale;
    const offX = rx + (rw - drawW) * 0.5;
    const offY = ry + (rh - drawH) * 0.5;

    const proj = (lon, lat) => [
      offX + (lon - minLon) * cosLat * scale,
      offY + (maxLat - lat) * scale,
    ];

    const items = [];
    for (let ti = 0; ti < data.tracts.length; ti++) {
      const t = data.tracts[ti];
      // Fast bbox cull for zoom insets (keep generous margin)
      if (customBbox) {
        if (t.c[0] < minLon - 0.025 || t.c[0] > maxLon + 0.025 || t.c[1] < minLat - 0.025 || t.c[1] > maxLat + 0.025) {
          continue;
        }
      }
      const path = new Path2D();
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const ring of t.r) {
        if (!ring.length) continue;
        const [x0, y0] = proj(ring[0][0], ring[0][1]);
        path.moveTo(x0, y0);
        if (x0 < minX) minX = x0;
        if (x0 > maxX) maxX = x0;
        if (y0 < minY) minY = y0;
        if (y0 > maxY) maxY = y0;
        for (let i = 1; i < ring.length; i++) {
          const [xi, yi] = proj(ring[i][0], ring[i][1]);
          path.lineTo(xi, yi);
          if (xi < minX) minX = xi;
          if (xi > maxX) maxX = xi;
          if (yi < minY) minY = yi;
          if (yi > maxY) maxY = yi;
        }
        path.closePath();
      }
      const [cx, cy] = proj(t.c[0], t.c[1]);
      const rad = clamp(Math.max(maxX - minX, maxY - minY) * 0.42, 4.0, 18);
      items.push({ t, path, cx, cy, rad });
    }

    // Project 10 official Barcelona district boundaries
    const distPath = new Path2D();
    (data.districts || []).forEach((d) => {
      (d.r || []).forEach((ring) => {
        if (!ring.length) return;
        const [x0, y0] = proj(ring[0][0], ring[0][1]);
        distPath.moveTo(x0, y0);
        for (let i = 1; i < ring.length; i++) {
          const [xi, yi] = proj(ring[i][0], ring[i][1]);
          distPath.lineTo(xi, yi);
        }
        distPath.closePath();
      });
    });

    const entry = { key, items, distPath, proj };
    tractProjMap.set(key, entry);
    return entry;
  }

  function drawBcnChoropleth(api, rect, colorFn, opts = {}) {
    const ctx = api.ctx;
    const T = api.theme;
    const cache = getTractProjections(rect, opts.bbox || null, opts.pad || null);
    if (!cache) return null;

    ctx.save();
    if (opts.frame) {
      api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], 4);
      ctx.fillStyle = api.isDark ? "#0d1424" : "#f7f9fc";
      ctx.fill();
      ctx.clip();
    }
    ctx.globalAlpha = opts.alpha != null ? opts.alpha : 1.0;
    ctx.lineJoin = "round";
    ctx.lineWidth = opts.bbox ? 0.55 : 0.35;
    ctx.strokeStyle = api.isDark ? "rgba(12,18,30,0.48)" : "rgba(255,255,255,0.58)";

    for (let i = 0; i < cache.items.length; i++) {
      const it = cache.items[i];
      ctx.fillStyle = colorFn(it.t);
      ctx.fill(it.path);
      ctx.stroke(it.path);
    }

    // Crisp 10-district outer boundaries matching V27 Figure 3
    if (opts.districts !== false) {
      ctx.lineWidth = opts.bbox ? 2.0 : 1.35;
      ctx.strokeStyle = api.isDark ? "rgba(13,19,34,0.88)" : "rgba(255,255,255,0.92)";
      ctx.stroke(cache.distPath);
    }
    ctx.restore();

    if (opts.frame) {
      ctx.save();
      api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], 4);
      ctx.strokeStyle = T.borderStrong || T.gridLine;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    if (opts.tooltipFn) {
      const [rx, ry, rw, rh] = rect;
      for (let i = 0; i < cache.items.length; i++) {
        const it = cache.items[i];
        if (it.cx >= rx && it.cx <= rx + rw && it.cy >= ry && it.cy <= ry + rh) {
          api.addHitScreenCircle([it.cx, it.cy], it.rad, opts.tooltipFn(it.t));
        }
      }
    }
    return cache;
  }

  function drawTitleText(ctx, text, x, y, T, align = "left", size = 20.5) {
    ctx.save();
    ctx.font = `600 ${size}px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSubText(ctx, text, x, y, T, align = "left", size = 16) {
    ctx.save();
    ctx.font = `400 ${size}px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* ========================================================================
     1. TOURISM SCALE BAR CHART (Slide 3)
     ======================================================================== */
  function drawTourismScale(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.tourismScale) || [];
    const rect = [648, 174, 896, 510];
    api.resetScreen();

    drawTitleText(ctx, "Tourism share of economic activity (%)", rect[0] + 24, rect[1] + 24, T, "left", 21);
    drawSubText(ctx, "Latest official Tourism Satellite Account / GVA benchmark (hover bars)", rect[0] + 24, rect[1] + 48, T, "left", 14.5);

    const x0 = rect[0] + 215;
    const x1 = rect[0] + rect[2] - 90;
    const y0 = rect[1] + 100;
    const rowH = 112;
    const maxVal = 15.0;

    // Grid lines
    ctx.save();
    [0, 5, 10, 15].forEach((v) => {
      const gx = x0 + (v / maxVal) * (x1 - x0);
      ctx.strokeStyle = v === 0 ? T.axis : T.gridLine;
      ctx.lineWidth = v === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(gx, y0 - 16);
      ctx.lineTo(gx, y0 + rows.length * rowH - 18);
      ctx.stroke();
      ctx.font = `400 14.5px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "center";
      ctx.fillText(`${v}%`, gx, y0 + rows.length * rowH + 6);
    });
    ctx.restore();

    rows.forEach((r, idx) => {
      const cy = y0 + idx * rowH + 30;
      const barH = 44;
      const bw = ((r.val / maxVal) * (x1 - x0)) * progress;
      const fill = r.highlight ? T.red : (idx === 0 ? (api.isDark ? "#5d73b8" : "#7e82c8") : T.blue);

      ctx.save();
      ctx.font = `${r.highlight ? "700" : "500"} 20px ${FONT}`;
      ctx.fillStyle = r.highlight ? T.red : T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.label, x0 - 18, cy);

      api.roundedRectPath(ctx, x0, cy - barH / 2, Math.max(4, bw), barH, 4);
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.font = `700 21px ${FONT}`;
      ctx.fillStyle = fill;
      ctx.textAlign = "left";
      ctx.fillText(`${r.val.toFixed(1)}%`, x0 + bw + 14, cy);
      ctx.restore();

      const details = [
        "World GDP share (WTTC Economic Impact Research, 2026).",
        "Spain GDP share (INE Tourism Satellite Account, 2025).",
        "Barcelona GVA share (Institut Metròpoli, 2026) · 16.0M city tourists & €10.4bn direct impact in 2025.",
      ];
      api.addHitRect([x0, cy - barH / 2, Math.max(40, bw + 80), barH], `<b>${r.label}: ${r.val.toFixed(1)}%</b>${details[idx]}`);
    });
  }

  /* ========================================================================
     2. LIVE BUDGET ROTATION / EXPOSURE PIVOT SIMULATOR (Slide 7, Fig 1)
     ======================================================================== */
  function drawBudgetRotation(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const hA = state.pivotH != null ? state.pivotH : 1.50;
    const hB = clamp(2.0 - hA, 0.25, 0.90);
    const dpRaw = state.pivotDp != null ? state.pivotDp : 0.55;
    const dp = dpRaw * (state.stage === 1 ? 0 : 1) * progress;

    // Exact SEA_25min / figure1_indifference_3.pdf geometry:
    // X-axis = Tradable consumption m, Y-axis = Service consumption c
    // Quasilinear-log utility: U(m, c) = m + ln(c) => MRS = c => c*(p) = 1/p
    // Baseline: p0 = 1, Q0 = 1, C0 = (m0 = 1, c0 = 1), B0: c = 2 - m
    // Exposure pivot E_n0 = (2 - h_n, h_n) on B0; rotated B1: c = (2 + h_n*dp - m)/(1 + dp)
    const p0 = 1.0;
    const p1 = p0 + dp;
    const m0 = 1.0;
    const c0 = 1.0;
    const xMin = 0.10, xMax = 2.42;
    const yMin = 0.14, yMax = 1.88;

    // Helper for clean uppercase subscript math labels (no Greek β artifact!)
    const drawSubTag = (base, sub, x, y, opts = {}) => {
      const sz = opts.size || 17;
      const subSz = Math.round(sz * 0.68);
      const col = opts.color || T.ink;
      const italic = opts.italic ? "italic " : "";
      const wt = opts.weight || "700";
      ctx.save();
      ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
      const wBase = ctx.measureText(base).width;
      ctx.font = `${italic}${wt} ${subSz}px ${FONT}`;
      const wSub = ctx.measureText(sub).width;
      const suffix = opts.suffix || "";
      ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
      const wSuf = suffix ? ctx.measureText(suffix).width : 0;
      const sub2 = opts.sub2 || "";
      ctx.font = `${wt} ${subSz}px ${FONT}`;
      const wSub2 = sub2 ? ctx.measureText(sub2).width : 0;
      const total = wBase + wSub + wSuf + wSub2;
      let cx = x;
      if (opts.align === "right") cx = x - total;
      else if (opts.align === "center") cx = x - total * 0.5;
      ctx.fillStyle = col;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
      ctx.fillText(base, cx, y); cx += wBase;
      ctx.font = `${italic}${wt} ${subSz}px ${FONT}`;
      ctx.fillText(sub, cx, y + 4.5); cx += wSub;
      if (suffix) {
        ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
        ctx.fillText(suffix, cx + 1, y); cx += wSuf + 1;
      }
      if (sub2) {
        ctx.font = `${wt} ${subSz}px ${FONT}`;
        ctx.fillText(sub2, cx, y + 4.5);
      }
      ctx.restore();
    };

    const panels = [
      {
        rect: [56, 166, 718, 490],
        title: "Resident A: net seller",
        titlePrefix: "Resident A: net seller (",
        titleRest: " > c₀)",
        subChar: "A",
        h: hA,
        col: T.blue,
      },
      {
        rect: [826, 166, 718, 490],
        title: "Resident B: net buyer",
        titlePrefix: "Resident B: net buyer (",
        titleRest: " < c₀)",
        subChar: "B",
        h: hB,
        col: T.red,
      },
    ];

    panels.forEach((P) => {
      const ev = (P.h - c0) * dp; // exact first-order EV = (h_n Q0 - c0) dp
      const exactEV = P.h * dp - Math.log(p1); // exact nonlinear EV (+ substitution gain)
      const isGain = ev >= -1e-6;
      const col = isGain ? T.blue : T.red;

      // Crisp panel title with real uppercase A/B subscript
      ctx.save();
      const titleY = P.rect[1] - 10;
      const titleCx = P.rect[0] + P.rect[2] * 0.5 + 24;
      ctx.font = `700 21px ${FONT}`;
      const w1 = ctx.measureText(P.titlePrefix).width;
      ctx.font = `italic 700 21px ${FONT}`;
      const wh = ctx.measureText("h").width;
      const wQ = ctx.measureText("Q").width;
      ctx.font = `700 14px ${FONT}`;
      const wSub = ctx.measureText(P.subChar).width;
      const w0 = ctx.measureText("0").width;
      ctx.font = `700 21px ${FONT}`;
      const w2 = ctx.measureText(P.titleRest).width;
      let tx = titleCx - (w1 + wh + wSub + wQ + w0 + w2 + 2) * 0.5;
      ctx.fillStyle = T.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.font = `700 21px ${FONT}`; ctx.fillText(P.titlePrefix, tx, titleY); tx += w1;
      ctx.font = `italic 700 21px ${FONT}`; ctx.fillText("h", tx, titleY); tx += wh;
      ctx.font = `italic 700 14px ${FONT}`; ctx.fillText(P.subChar, tx, titleY + 4.5); tx += wSub;
      ctx.font = `italic 700 21px ${FONT}`; ctx.fillText("Q", tx + 1, titleY); tx += wQ + 1;
      ctx.font = `700 14px ${FONT}`; ctx.fillText("0", tx, titleY + 4.5); tx += w0;
      ctx.font = `700 21px ${FONT}`; ctx.fillText(P.titleRest, tx, titleY);
      ctx.restore();

      const pad = { left: 90, right: 24, top: 14, bottom: 54 };
      const plotX = P.rect[0] + pad.left;
      const plotY = P.rect[1] + pad.top;
      const plotW = P.rect[2] - pad.left - pad.right;
      const plotH = P.rect[3] - pad.top - pad.bottom;
      const toPx = (m, c) => [
        plotX + ((m - xMin) / (xMax - xMin)) * plotW,
        plotY + plotH - ((c - yMin) / (yMax - yMin)) * plotH,
      ];

      // Clean arrowed Beamer axes (matching figure1_indifference_3.pdf)
      ctx.save();
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(plotX, plotY + plotH);
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.moveTo(plotX, plotY + plotH);
      ctx.lineTo(plotX, plotY);
      ctx.stroke();
      // Arrowheads
      ctx.beginPath();
      ctx.moveTo(plotX + plotW - 9, plotY + plotH - 5);
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.lineTo(plotX + plotW - 9, plotY + plotH + 5);
      ctx.moveTo(plotX - 5, plotY + 9);
      ctx.lineTo(plotX, plotY);
      ctx.lineTo(plotX + 5, plotY + 9);
      ctx.stroke();

      // Axis labels
      ctx.font = `500 18.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "center";
      ctx.fillText("Tradable consumption, m", plotX + plotW * 0.5, plotY + plotH + 46);
      ctx.save();
      ctx.translate(P.rect[0] + 22, plotY + plotH * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Service consumption, c", 0, 0);
      ctx.restore();

      // Dotted guide lines from C0 (m0, c0) and pivot h_n Q0
      const [xM0, yC0] = toPx(m0, c0);
      const pivM = 2.0 - P.h;
      const [xPiv, yPiv] = toPx(pivM, P.h);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = T.muted;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(plotX, yC0); ctx.lineTo(xM0, yC0); ctx.lineTo(xM0, plotY + plotH);
      ctx.moveTo(plotX, yPiv); ctx.lineTo(xPiv, yPiv);
      ctx.stroke();
      ctx.setLineDash([]);

      // Symbolic ticks on axes: c_0, h_n Q_0, m_0
      ctx.font = `italic 500 18.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("c₀", plotX - 10, yC0);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("m₀", xM0, plotY + plotH + 8);
      ctx.restore();
      drawSubTag("h", P.subChar, plotX - 10, yPiv + 5, { suffix: "Q", sub2: "0", align: "right", size: 18, italic: true, weight: "500", color: T.ink });

      // Clip interior curves strictly to plot box
      ctx.save();
      ctx.beginPath();
      ctx.rect(plotX + 1, plotY + 1, plotW - 2, plotH - 2);
      ctx.clip();

      // Baseline budget line B0 (dashed gray): c = 2 - m
      const b0Pts = [];
      for (let m = xMin; m <= xMax; m += 0.03) {
        const c = 2.0 - m;
        if (c >= yMin - 0.1 && c <= yMax + 0.1) b0Pts.push(toPx(m, c));
      }
      api.drawCurve(b0Pts, { color: T.muted, width: 2.2, dash: [7, 5] });

      // Baseline indifference curve U0 (solid gray): c = exp(1 - m)
      const u0Pts = [];
      for (let m = xMin; m <= xMax; m += 0.02) {
        const c = Math.exp(1.0 - m);
        if (c >= yMin - 0.1 && c <= yMax + 0.3) u0Pts.push(toPx(m, c));
      }
      api.drawCurve(u0Pts, { color: T.muted, width: 2.8 });

      // Rotated budget line B1 & new indifference curve U1
      if (dp > 0.008) {
        const b1Pts = [];
        for (let m = xMin; m <= xMax; m += 0.03) {
          const c = (2.0 + P.h * dp - m) / p1;
          if (c >= yMin - 0.1 && c <= yMax + 0.1) b1Pts.push(toPx(m, c));
        }
        api.drawCurve(b1Pts, { color: col, width: 2.6, dash: [8, 5] });

        const u1 = 1.0 + P.h * dp - Math.log(p1);
        const u1Pts = [];
        for (let m = xMin; m <= xMax; m += 0.02) {
          const c = Math.exp(u1 - m);
          if (c >= yMin - 0.1 && c <= yMax + 0.3) u1Pts.push(toPx(m, c));
        }
        api.drawCurve(u1Pts, { color: col, width: 3.4 });

        // Horizontal Gain / Loss arrow at c = c0 from C0 to B1
        const mNewAtC0 = m0 + ev;
        const [xNew] = toPx(mNewAtC0, c0);
        if (Math.abs(xNew - xM0) > 10) {
          const dir = xNew > xM0 ? 1 : -1;
          api.drawArrow([xM0 + dir * 7, yC0], [xNew - dir * 3, yC0], {
            color: col,
            width: 4.2,
            headSize: 13,
          });
          api.drawScreenLabel(isGain ? "Gain" : "Loss", [(xM0 + xNew) * 0.5, yC0 + (isGain ? 24 : -24)], {
            align: "center",
            size: 18,
            weight: "700",
            color: col,
          });
        }
      }
      ctx.restore();

      // Direct curve labels (U0, B0, U1, B1) matching figure1_indifference_3.pdf
      if (isGain) {
        api.drawScreenLabel("B₀", toPx(1.56, 0.32), { size: 17, weight: "600", color: T.muted });
        api.drawScreenLabel("U₀", toPx(1.72, 0.56), { size: 17, weight: "600", color: T.muted });
        if (dp > 0.05) {
          api.drawScreenLabel("B₁", toPx(1.94, 0.44), { size: 17, weight: "700", color: col });
          api.drawScreenLabel("U₁", toPx(2.14, 0.86), { size: 17, weight: "700", color: col });
        }
      } else {
        api.drawScreenLabel("B₀", toPx(1.58, 0.30), { size: 17, weight: "600", color: T.muted });
        api.drawScreenLabel("U₀", toPx(2.24, 0.44), { size: 17, weight: "600", color: T.muted });
        if (dp > 0.05) {
          api.drawScreenLabel("B₁", toPx(0.36, 0.86), { size: 17, weight: "700", color: col });
          api.drawScreenLabel("U₁", toPx(0.28, 1.38), { size: 17, weight: "700", color: col });
        }
      }

      // Red exposure pivot dot E_A0 / E_B0
      ctx.save();
      ctx.beginPath();
      ctx.arc(xPiv, yPiv, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = T.red;
      ctx.fill();
      ctx.strokeStyle = T.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      drawSubTag("E", P.subChar + "0", xPiv + (isGain ? 12 : -12), yPiv + (isGain ? -10 : 22), {
        align: isGain ? "left" : "right",
        size: 17.5,
        weight: "700",
        color: T.red,
      });

      // Baseline bundle open circle C0
      ctx.save();
      ctx.beginPath();
      ctx.arc(xM0, yC0, 7, 0, Math.PI * 2);
      ctx.fillStyle = T.bg;
      ctx.fill();
      ctx.strokeStyle = T.muted;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
      api.drawScreenLabel("C₀", [xM0, yC0], {
        dx: isGain ? -16 : 16,
        dy: isGain ? 18 : -16,
        align: isGain ? "right" : "left",
        size: 17.5,
        weight: "600",
        color: T.muted,
      });

      api.addHitRect(
        P.rect,
        `<b>${P.title} (h = ${P.h.toFixed(2)})</b>Price increase Δp/p₀ = <strong>+${(dp * 100).toFixed(0)}%</strong><br>First-order EV = (hQ₀ − c₀)Δp = <strong>${ev >= 0 ? "+" : ""}${ev.toFixed(2)}</strong><br>Exact nonlinear EV (+ substitution): <strong>${exactEV >= 0 ? "+" : ""}${exactEV.toFixed(2)}</strong>`
      );
    });
  }

  /* ========================================================================
     3. SUPPLY ELASTICITY & PAYROLL vs. INPUTS SPLIT (Slide 10)
        View 1 ("compare"): Exact 2-panel SEA_25min twin (supply_payroll_2.pdf)
        View 2 ("sectors"): Interactive single-curve + 5 Barcelona sector bars
     ======================================================================== */
  function drawSupplyCurvature(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const view = state.supplyView || "compare";
    const colEarn = api.isDark ? "#2dd4bf" : "#2f7a5f";
    const fillEarn = api.isDark ? "rgba(45,212,191,0.22)" : "rgba(50,124,97,0.24)";
    const colInp = api.isDark ? "#fbbf24" : "#b87424";
    const fillInp = api.isDark ? "rgba(251,191,36,0.22)" : "rgba(184,116,36,0.26)";

    if (view === "compare") {
      const shock = clamp(state.supplyShock != null ? state.supplyShock : 0.72, 0.25, 1.15) * progress;
      const A1 = 1.0 + shock;

      // Left: More elastic concave supply Q(p) = 0.78 + 0.22 * p^4.5 (passes through (1,1), ε^S at E0 ≈ 1.0..2.6 -> large ΔQ, small Δp)
      // Right: Less elastic steep supply Q(p) = 0.90 + 0.10 * p^0.45 (passes through (1,1) -> tiny ΔQ, huge Δp)
      // Wait: check Q(p) strictly increasing for p>0 and Q(1)=1:
      // Left: Q_L(p) = 0.78 + 0.22 * Math.pow(p, 5.2) => at p=1, Q=1, dQ/dp = 1.14, at p=1.18, Q=1.30 -> p*Q=1.53; at p=1.22, Q=1.40 -> p*Q=1.71!
      // Right: Q_R(p) = Math.pow(p, 0.14) => at p=1, Q=1, at p=1.60, Q=1.068 -> p*Q=1.71! At p=0.05, Q=0.66; sweeps smoothly from low p right up through (1,1)!
      const panels = [
        {
          rect: [56, 166, 718, 492],
          title: "More elastic supply",
          qOfP: (p) => 0.78 + 0.22 * Math.pow(Math.max(p, 0.01), 5.0),
          pOfQ: (q) => (q <= 0.7805 ? 0 : Math.pow((q - 0.78) / 0.22, 1 / 5.0)),
          qStart: 0.781,
          epsLocal: 1.10,
          isElastic: true,
        },
        {
          rect: [826, 166, 718, 492],
          title: "Less elastic supply",
          qOfP: (p) => Math.pow(Math.max(p, 0.002), 0.12),
          pOfQ: (q) => Math.pow(Math.max(q, 0.02), 1 / 0.12),
          qStart: 0.20,
          epsLocal: 0.12,
          isElastic: false,
        },
      ];

      const xMin = 0.0, xMax = 2.08;
      const yMin = 0.0, yMax = 2.25;

      panels.forEach((P) => {
        drawTitleText(ctx, P.title, P.rect[0] + P.rect[2] * 0.5 + 22, P.rect[1] - 10, T, "center", 21);
        const pad = { left: 78, right: 24, top: 14, bottom: 54 };
        const plotX = P.rect[0] + pad.left;
        const plotY = P.rect[1] + pad.top;
        const plotW = P.rect[2] - pad.left - pad.right;
        const plotH = P.rect[3] - pad.top - pad.bottom;
        const toPx = (q, p) => [
          plotX + ((q - xMin) / (xMax - xMin)) * plotW,
          plotY + plotH - ((p - yMin) / (yMax - yMin)) * plotH,
        ];

        // Solve exact intersection p1 * Q(p1) = A1 via bisection
        let lo = 1.0, hi = 2.4;
        for (let k = 0; k < 32; k++) {
          const mid = 0.5 * (lo + hi);
          if (mid * P.qOfP(mid) < A1) lo = mid; else hi = mid;
        }
        const p1 = 0.5 * (lo + hi);
        const q1 = P.qOfP(p1);

        // Clip region for fills and curves
        ctx.save();
        ctx.beginPath();
        ctx.rect(plotX + 1, plotY + 1, plotW - 2, plotH - 2);
        ctx.clip();

        if (shock > 0.02) {
          // 1. Exact Payroll / Producer Surplus Gain ΔG = integral_{p0}^{p1} Q(p) dp (green)
          ctx.beginPath();
          const [xL0, yP0] = toPx(0, 1.0);
          const [xL1, yP1] = toPx(0, p1);
          ctx.moveTo(xL0, yP0);
          ctx.lineTo(xL1, yP1);
          for (let s = 30; s >= 0; s--) {
            const pv = 1.0 + (p1 - 1.0) * (s / 30);
            const [qx, py] = toPx(P.qOfP(pv), pv);
            ctx.lineTo(qx, py);
          }
          ctx.closePath();
          ctx.fillStyle = fillEarn;
          ctx.fill();

          // 2. Exact Purchased Inputs Δz = integral_{Q0}^{Q1} p(Q) dQ (warm amber)
          ctx.beginPath();
          const [xQ0, yB] = toPx(1.0, 0);
          const [xQ1] = toPx(q1, 0);
          ctx.moveTo(xQ0, yB);
          for (let s = 0; s <= 30; s++) {
            const qv = 1.0 + (q1 - 1.0) * (s / 30);
            const [qx, py] = toPx(qv, P.pOfQ(qv));
            ctx.lineTo(qx, py);
          }
          ctx.lineTo(xQ1, yB);
          ctx.closePath();
          ctx.fillStyle = fillInp;
          ctx.fill();
        }

        // Demand curves D0 (dashed gray: p = 1/Q) and D1 (solid gray: p = A1/Q)
        const d0Pts = [], d1Pts = [];
        for (let q = 0.25; q <= xMax; q += 0.03) {
          const p0d = 1.0 / q;
          const p1d = A1 / q;
          if (p0d <= yMax + 0.3) d0Pts.push(toPx(q, p0d));
          if (p1d <= yMax + 0.3) d1Pts.push(toPx(q, p1d));
        }
        api.drawCurve(d0Pts, { color: T.muted, width: 1.8, dash: [6, 5], alpha: 0.75 });
        api.drawCurve(d1Pts, { color: T.muted, width: 2.1, alpha: 0.85 });

        // Blue Supply Curve S
        const supPts = [];
        for (let s = 0; s <= 120; s++) {
          const pv = 0.02 + (yMax - 0.02) * (s / 120);
          const qv = P.qOfP(pv);
          if (qv <= xMax + 0.08) supPts.push(toPx(qv, pv));
        }
        api.drawCurve(supPts, { color: T.blue, width: 3.2 });

        // Subtle dashed guide lines for p0, p1, Q0, Q1
        const [xQ0, yP0] = toPx(1.0, 1.0);
        const [xQ1, yP1] = toPx(q1, p1);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = T.muted;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(plotX, yP0); ctx.lineTo(xQ0, yP0); ctx.lineTo(xQ0, plotY + plotH);
        ctx.moveTo(plotX, yP1); ctx.lineTo(xQ1, yP1); ctx.lineTo(xQ1, plotY + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.restore();

        // Clean arrowed axes on top
        ctx.save();
        ctx.strokeStyle = T.ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(plotX, plotY + plotH); ctx.lineTo(plotX + plotW, plotY + plotH);
        ctx.moveTo(plotX, plotY + plotH); ctx.lineTo(plotX, plotY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(plotX + plotW - 9, plotY + plotH - 5); ctx.lineTo(plotX + plotW, plotY + plotH); ctx.lineTo(plotX + plotW - 9, plotY + plotH + 5);
        ctx.moveTo(plotX - 5, plotY + 9); ctx.lineTo(plotX, plotY); ctx.lineTo(plotX + 5, plotY + 9);
        ctx.stroke();

        // Axis labels & symbolic ticks
        ctx.font = `500 18.5px ${FONT}`;
        ctx.fillStyle = T.ink;
        ctx.textAlign = "center";
        ctx.fillText("Service quantity, Q", plotX + plotW * 0.5, plotY + plotH + 46);
        ctx.save();
        ctx.translate(P.rect[0] + 22, plotY + plotH * 0.5);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("Service price, p", 0, 0);
        ctx.restore();

        const [xQ0t, yP0t] = toPx(1.0, 1.0);
        const [xQ1t, yP1t] = toPx(q1, p1);
        ctx.font = `italic 500 18.5px ${FONT}`;
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText("p₀", plotX - 10, yP0t);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText("Q₀", xQ0t, plotY + plotH + 8);
        if (P.isElastic && xQ1t - xQ0t > 36) {
          ctx.fillText("Q₁", xQ1t, plotY + plotH + 8);
        }

        // E0 (open circle) & E1 (blue dot)
        ctx.beginPath(); ctx.arc(xQ0t, yP0t, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = T.ink; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath(); ctx.arc(xQ1t, yP1t, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = T.blue; ctx.fill(); ctx.strokeStyle = T.bg; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.restore();

        // Direct labels E0, E1, D0, D1, Payroll ΔG, Purchased inputs Δz
        api.drawScreenLabel("E₀", [xQ0t, yP0t], { dx: P.isElastic ? 16 : -16, dy: 16, align: P.isElastic ? "left" : "right", size: 17, weight: "600", color: T.ink });
        api.drawScreenLabel("E₁", [xQ1t, yP1t], { dx: 12, dy: -16, align: "left", size: 17.5, weight: "700", color: T.blue });
        api.drawScreenLabel("D₀", toPx(1.90, 1.0 / 1.90 + 0.14), { size: 17, weight: "500", color: T.muted });
        api.drawScreenLabel("D₁", toPx(1.86, A1 / 1.86 + 0.16), { size: 17, weight: "600", color: T.muted });

        if (shock > 0.08) {
          if (P.isElastic) {
            api.drawScreenLabel("Payroll ΔG", [plotX + (xQ0t - plotX) * 0.46, (yP0t + yP1t) * 0.5], { align: "center", size: 17.5, weight: "700", color: colEarn });
            api.drawScreenLabel("Purchased", [(xQ0t + xQ1t) * 0.5, (yP0t + plotY + plotH) * 0.50 - 11], { align: "center", size: 16.5, weight: "700", color: colInp });
            api.drawScreenLabel("inputs Δz", [(xQ0t + xQ1t) * 0.5, (yP0t + plotY + plotH) * 0.50 + 11], { align: "center", size: 16.5, weight: "700", color: colInp });
          } else {
            api.drawScreenLabel("Payroll", [plotX + (xQ0t - plotX) * 0.46, (yP0t + yP1t) * 0.5 - 12], { align: "center", size: 18, weight: "700", color: colEarn });
            api.drawScreenLabel("ΔG", [plotX + (xQ0t - plotX) * 0.46, (yP0t + yP1t) * 0.5 + 12], { align: "center", size: 18, weight: "700", color: colEarn });
            // Pointer line to narrow amber input sliver
            const [xMid, yMid] = [(xQ0t + xQ1t) * 0.5, plotY + plotH - 68];
            ctx.save();
            ctx.strokeStyle = colInp; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(xMid, yMid); ctx.lineTo(xQ1t + 34, yMid); ctx.stroke();
            ctx.restore();
            api.drawScreenLabel("Purchased inputs", [xQ1t + 40, yMid - 10], { align: "left", size: 16.5, weight: "700", color: colInp });
            api.drawScreenLabel("Δz", [xQ1t + 40, yMid + 13], { align: "left", size: 16.5, weight: "700", color: colInp });
          }
        }

        const pctP = ((p1 - 1) * 100).toFixed(0);
        const pctQ = ((q1 - 1) * 100).toFixed(0);
        const dY = p1 * q1 - 1;
        // Exact integral for dG:
        let dG = 0;
        for (let s = 0; s < 40; s++) dG += P.qOfP(1 + (p1 - 1) * (s + 0.5) / 40) * (p1 - 1) / 40;
        const shareG = dY > 1e-6 ? (dG / dY * 100).toFixed(0) : "0";
        api.addHitRect(
          P.rect,
          `<b>${P.title}</b>Same demand shock (+${(shock * 100).toFixed(0)}% sales):<br>Price change Δp: <strong>+${pctP}%</strong> · Quantity ΔQ: <strong>+${pctQ}%</strong><br>Payroll share ΔG / Δy ≈ <strong>${shareG}%</strong> · Purchased inputs Δz / Δy ≈ <strong>${100 - parseInt(shareG, 10)}%</strong>`
        );
      });
      return;
    }

    // View 2 ("sectors"): Interactive single-curve + Barcelona 5-sector snap bars
    const eps = clamp(state.supplyEps != null ? state.supplyEps : 0.60, 0.18, 4.2);
    const kappa = 1.0 / (1.0 + eps);
    const dY = 0.28 * progress;
    const dP = kappa * dY;
    const dQ = (1.0 - kappa) * dY;
    const q0 = 1.0, p0 = 1.0;
    const q1 = q0 * (1 + dQ);
    const p1 = p0 * (1 + dP);

    const rectL = [56, 166, 754, 492];
    const rectR = [844, 166, 700, 492];

    drawTitleText(ctx, `Local market response (εˢ = ${eps.toFixed(2)} ⇒ κˢ = ${kappa.toFixed(2)})`, rectL[0] + 78, rectL[1] - 10, T, "left", 20.5);
    const ax = api.drawAxes(rectL, {
      xRange: [0.65, 1.50],
      yRange: [0.65, 1.50],
      xLabel: "Service quantity, Q",
      yLabel: "Service price, p",
      xTicks: [0.8, 1.0, 1.2, 1.4],
      yTicks: [0.8, 1.0, 1.2, 1.4],
      pad: { left: 78, right: 24, top: 18, bottom: 54 },
    });

    const [x0, y0] = ax.toPx(q0, p0);
    const [x1, y1] = ax.toPx(q1, p1);
    const [xAx, yAx] = ax.toPx(0.65, 0.65);

    if (progress > 0.05) {
      ctx.save();
      ctx.fillStyle = fillEarn;
      ctx.fillRect(xAx, y1, x0 - xAx, y0 - y1);
      ctx.fillStyle = fillInp;
      ctx.fillRect(x0, y0, x1 - x0, yAx - y0);
      ctx.restore();
    }

    const supPts = [];
    for (let q = 0.72; q <= 1.46; q += 0.02) {
      const p = Math.pow(q, 1.0 / eps);
      if (p >= 0.66 && p <= 1.49) supPts.push(ax.toPx(q, p));
    }
    api.drawCurve(supPts, { color: T.blue, width: 3.0, label: "Supply S(εˢ)", labelDx: 6, labelDy: -10 });

    const d0Pts = [], d1Pts = [];
    for (let q = 0.72; q <= 1.46; q += 0.03) {
      const pD0 = 1.0 - 1.2 * (q - 1.0);
      const pD1 = p1 - 1.2 * (q - q1);
      if (pD0 >= 0.67 && pD0 <= 1.48) d0Pts.push(ax.toPx(q, pD0));
      if (pD1 >= 0.67 && pD1 <= 1.48) d1Pts.push(ax.toPx(q, pD1));
    }
    api.drawCurve(d0Pts, { color: T.muted, width: 2.0, dash: [6, 5], label: "D₀", labelDx: 4, labelDy: 12 });
    api.drawCurve(d1Pts, { color: T.inkSoft, width: 2.4, label: "D₁ (+tourists)", labelDx: 4, labelDy: -8 });

    ctx.save();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xAx, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, yAx);
    ctx.moveTo(xAx, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, yAx);
    ctx.stroke(); ctx.setLineDash([]);
    [[x0, y0, T.ink, "E₀"], [x1, y1, T.blue, "E₁"]].forEach(([px, py, col, lbl]) => {
      ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = T.bg; ctx.lineWidth = 2; ctx.stroke();
      api.drawScreenLabel(lbl, [px, py], { dx: 10, dy: -12, size: 15.5, weight: "700", color: col });
    });
    ctx.restore();

    if (y0 - y1 > 18) {
      api.drawScreenLabel("Payroll ΔG = Q₀Δp", [(xAx + x0) * 0.5, (y0 + y1) * 0.5], { align: "center", size: 15.5, weight: "700", color: colEarn });
    }
    if (x1 - x0 > 38) {
      api.drawScreenLabel("Inputs Δz", [(x0 + x1) * 0.5, (y0 + yAx) * 0.5], { align: "center", size: 15.5, weight: "700", color: colInp });
    }

    drawTitleText(ctx, "Split of €100 marginal sales & Barcelona sectors", rectR[0] + 8, rectR[1] - 10, T, "left", 20.5);
    const bx = rectR[0] + 8;
    const bw = rectR[2] - 16;
    const by = rectR[1] + 22;

    const kW = bw * kappa;
    ctx.save();
    api.roundedRectPath(ctx, bx, by, bw, 64, 5);
    ctx.fillStyle = fillInp; ctx.fill();
    api.roundedRectPath(ctx, bx, by, Math.max(8, kW), 64, 5);
    ctx.fillStyle = colEarn; ctx.fill();
    ctx.font = `700 18.5px ${FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (kW > 140) ctx.fillText(`Payroll ΔG: €${(kappa * 100).toFixed(0)}`, bx + kW * 0.5, by + 32);
    if (bw - kW > 135) {
      ctx.fillStyle = colInp;
      ctx.fillText(`Inputs Δz: €${((1 - kappa) * 100).toFixed(0)}`, bx + kW + (bw - kW) * 0.5, by + 32);
    }
    ctx.restore();

    const secs = (window.BCN_CHARTS && window.BCN_CHARTS.sectorKappas) || [];
    drawSubText(ctx, "Click any Barcelona sector below to snap εˢ to its estimated value:", bx, by + 100, T, "left", 16);
    secs.forEach((s, idx) => {
      const sy = by + 124 + idx * 66;
      const isNear = Math.abs(eps - s.eps) < 0.06;
      const barLeft = bx + 206;
      const barSpan = bw - 376;
      const sw = barSpan * s.est;

      ctx.save();
      ctx.font = `${isNear ? "700" : "500"} 16.5px ${FONT}`;
      ctx.fillStyle = isNear ? T.blue : T.ink;
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(s.label, barLeft - 14, sy + 17);

      api.roundedRectPath(ctx, barLeft, sy, barSpan, 34, 4);
      ctx.fillStyle = api.isDark ? "#1e293b" : "#eef2f7"; ctx.fill();
      api.roundedRectPath(ctx, barLeft, sy, sw, 34, 4);
      ctx.fillStyle = isNear ? T.blue : colEarn; ctx.fill();

      ctx.font = `600 15.2px ${MONO}`;
      ctx.fillStyle = isNear ? T.blue : T.inkSoft;
      ctx.textAlign = "left";
      ctx.fillText(`κ=${s.est.toFixed(2)} (ε=${s.eps.toFixed(2)})`, barLeft + barSpan + 10, sy + 17);
      ctx.restore();

      api.addHitRect(
        [bx, sy - 4, bw, 38],
        `<b>${s.label}</b>Estimated price share κˢ = <strong>${s.est.toFixed(3)}</strong> (SE ${s.se.toFixed(3)})<br>Implied supply elasticity εˢ = <strong>${s.eps.toFixed(2)}</strong><br><span class="tt-muted">Click to snap diagram to this sector</span>`,
        () => api.updateInteractive({ supplyEps: s.eps })
      );
    });
  }

  /* ========================================================================
     4. LIVE TWO-NETWORK PERCOLATION TRACE (Slide 12)
        View 1 ("hex"): Exact 3-panel Hexagonal City Trace (percolation_trace.pdf)
        View 2 ("bcn"): Animated Barcelona ρ(M)=0.245 loop + Neumann bars
        View 3 ("toy"): Center-Periphery €50 worked example
     ======================================================================== */
  function drawPercolationLoop(api, state, { time, progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const maxR = state.percRound != null ? state.percRound : 3;
    const view = state.percView || "hex";

    if (view === "hex") {
      // Exact 3-panel Hexagonal City Percolation Trace (SEA_25min percolation_trace.pdf)
      const colRed = api.isDark ? "#e05252" : "#a82428";
      const colBlue = api.isDark ? "#6b8aff" : "#2c34b0";
      const colTeal = api.isDark ? "#2dd4bf" : "#00897b";
      const colPurp = api.isDark ? "#c084fc" : "#7c4c82";
      const hexBaseFill = api.isDark ? "#1e293b" : "#e3e7ee";
      const hexStroke = api.isDark ? "#0f172a" : "#ffffff";

      // Generate 37 axial hexes (radius 3)
      const R_HEX = 27.5;
      const SQRT3 = Math.sqrt(3);
      const cells = [];
      for (let q = -3; q <= 3; q++) {
        for (let r = -3; r <= 3; r++) {
          const s = -q - r;
          const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
          if (dist <= 3) {
            const dx = R_HEX * SQRT3 * (q + r * 0.5);
            const dy = R_HEX * 1.5 * r;
            cells.push({ q, r, dist, dx, dy });
          }
        }
      }

      const drawHex = (cx, cy, rad, fill, stroke, lw = 1.5, dash = []) => {
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 180) * (60 * k - 30);
          const vx = cx + rad * Math.cos(ang);
          const vy = cy + rad * Math.sin(ang);
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
          ctx.setLineDash(dash);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.stroke();
        }
        ctx.restore();
      };

      const cyGrid = 382;
      const panels = [
        { cx: 312,  title: "(a) Tourist purchases",         step: 0, showOutside: true },
        { cx: 800,  title: "(b) Sales become income",       step: 1, showOutside: false },
        { cx: 1326, title: "(c) Resident spending feeds back", step: 2, showOutside: true },
      ];

      const nCell = cells.find((c) => c.q === 1 && c.r === -2);
      const jCell = cells.find((c) => c.q === 1 && c.r === 1);

      panels.forEach((P) => {
        const active = maxR >= P.step;
        ctx.save();
        ctx.globalAlpha = active ? 1.0 : 0.24;

        drawTitleText(ctx, P.title, P.cx, 184, T, "center", 20);

        // Draw 37-hexagon city lattice
        cells.forEach((c) => {
          const hx = P.cx + c.dx;
          const hy = cyGrid + c.dy;
          let fill = hexBaseFill;
          if (P.step === 1 && c.dist > 0) {
            const inten = c.dist === 1 ? 0.22 : (c.dist === 2 ? 0.13 : 0.06);
            fill = api.isDark ? `rgba(107,138,255,${inten + 0.08})` : `rgba(51,51,178,${inten})`;
          } else if (P.step === 2 && c.dist > 0) {
            const inten = c.dist === 1 ? 0.72 : (c.dist === 2 ? 0.48 : 0.30);
            fill = api.isDark ? `rgba(224,108,82,${inten * 0.62})` : `rgba(206,104,76,${inten})`;
          }
          drawHex(hx, hy, R_HEX - 0.8, fill, hexStroke, 1.5);
        });

        // Panel (b): radiating blue income arrows from i to surrounding tracts
        if (P.step === 1) {
          cells.forEach((c) => {
            if (c.dist === 0 || (c.q === 1 && c.r === -2)) return;
            const len = Math.hypot(c.dx, c.dy);
            const ux = c.dx / len, uy = c.dy / len;
            const x0 = P.cx + ux * (R_HEX * 0.92), y0 = cyGrid + uy * (R_HEX * 0.92);
            const x1 = P.cx + c.dx - ux * (R_HEX * 0.35), y1 = cyGrid + c.dy - uy * (R_HEX * 0.35);
            api.drawArrow([x0, y0], [x1, y1], { color: colBlue, width: c.dist === 1 ? 1.6 : 1.05, alpha: c.dist === 1 ? 0.62 : 0.42, headSize: 6 });
          });
          // Bold highlighted link i -> n
          const nx = P.cx + nCell.dx, ny = cyGrid + nCell.dy;
          const len = Math.hypot(nCell.dx, nCell.dy);
          api.drawArrow([P.cx + (nCell.dx / len) * 26, cyGrid + (nCell.dy / len) * 26], [nx - (nCell.dx / len) * 29, ny - (nCell.dy / len) * 29], {
            color: colBlue, width: 5.5, headSize: 14,
          });
          drawHex(nx, ny, R_HEX - 0.5, colBlue, T.bg, 2.0);
          ctx.save(); ctx.font = `italic 700 20px ${FONT}`; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("n", nx, ny); ctx.restore();
          // Animated blue pulse i -> n
          if (active) {
            const u = (time * 0.58) % 1;
            ctx.save(); ctx.beginPath();
            ctx.arc(lerp(P.cx, nx, 0.25 + 0.50 * u), lerp(cyGrid, ny, 0.25 + 0.50 * u), 5.5, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.strokeStyle = colBlue; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          }
        }

        // Panel (c): resident spending links (n -> j, feedback to i) + outside city leakage
        if (P.step === 2) {
          const nx = P.cx + nCell.dx, ny = cyGrid + nCell.dy;
          const jx = P.cx + jCell.dx, jy = cyGrid + jCell.dy;
          // Bold blue return & red spending arrows
          api.drawArrow([P.cx + 12, cyGrid - 22], [nx - 14, ny + 22], { color: colBlue, width: 4.0, headSize: 11 });
          api.drawArrow([nx, ny + 26], [jx, jy - 28], { color: colRed, width: 5.2, headSize: 14 });
          api.drawArrow([jx - 18, jy - 18], [P.cx + 22, cyGrid + 20], { color: colRed, width: 2.8, alpha: 0.85, headSize: 9 });
          api.drawArrow([P.cx + 28, cyGrid - 6], [P.cx + 96, cyGrid - 6], { color: colRed, width: 2.4, alpha: 0.78, headSize: 8 });

          drawHex(nx, ny, R_HEX - 0.5, colBlue, T.bg, 2.0);
          drawHex(jx, jy, R_HEX - 0.5, colRed, T.bg, 2.0);
          ctx.save(); ctx.font = `italic 700 20px ${FONT}`; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("n", nx, ny);
          ctx.fillText("j", jx, jy);
          ctx.restore();

          if (active) {
            const u = (time * 0.58) % 1;
            ctx.save(); ctx.beginPath();
            ctx.arc(nx, lerp(ny + 28, jy - 30, u), 5.5, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.strokeStyle = colRed; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          }
        }

        // Center destination hex i (on all 3 panels)
        drawHex(P.cx, cyGrid, R_HEX, colRed, T.ink, 2.8);
        ctx.save(); ctx.font = `italic 700 21px ${FONT}`; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("i", P.cx, cyGrid); ctx.restore();

        // Outside city dashed hex + incoming/outgoing arrows on (a) and (c)
        if (P.showOutside) {
          const ox = P.cx - 210, oy = cyGrid;
          drawHex(ox, oy, 38, api.isDark ? "rgba(192,132,252,0.14)" : "rgba(124,76,130,0.10)", colPurp, 2.0, [5, 4]);
          ctx.save(); ctx.font = `700 14px ${FONT}`; ctx.fillStyle = colPurp; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("Outside", ox, oy - 8);
          ctx.fillText("city", ox, oy + 9);
          ctx.restore();

          if (P.step === 0) {
            api.drawArrow([ox + 38, oy], [P.cx - R_HEX - 3, cyGrid], { color: colTeal, width: 3.4, headSize: 12 });
            api.drawScreenLabel("tourist purchase", [(ox + 38 + P.cx - R_HEX) * 0.5, cyGrid + 20], { align: "center", size: 14.5, weight: "700", color: colTeal });
            if (active) {
              const u = (time * 0.55) % 1;
              ctx.save(); ctx.beginPath();
              ctx.arc(lerp(ox + 42, P.cx - R_HEX - 8, u), cyGrid, 5.5, 0, Math.PI * 2);
              ctx.fillStyle = colTeal; ctx.fill(); ctx.strokeStyle = T.bg; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
            }
          } else {
            // Dashed purple outside-income leakage arrows pointing left to Outside city
            api.drawArrow([P.cx - 96, cyGrid - 78], [ox + 32, oy - 24], { color: colPurp, width: 2.2, dash: [6, 4], headSize: 9 });
            api.drawArrow([P.cx - 108, cyGrid], [ox + 40, oy], { color: colPurp, width: 2.2, dash: [6, 4], headSize: 9 });
            api.drawArrow([P.cx - 96, cyGrid + 78], [ox + 32, oy + 24], { color: colPurp, width: 2.2, dash: [6, 4], headSize: 9 });
            api.drawScreenLabel("outside", [ox + 72, oy - 16], { align: "center", size: 13.5, weight: "600", color: colPurp });
          }
        }
        ctx.restore();
      });

      // Clean compact bottom legend matching percolation_trace.pdf
      const legY = 590;
      const items = [
        { kind: "sq",  col: colRed,  lbl: "direct sales" },
        { kind: "sq",  col: api.isDark ? "rgba(224,108,82,0.75)" : "#d67d62", lbl: "indirect sales" },
        { kind: "arr", col: colBlue, lbl: "income link" },
        { kind: "arr", col: colRed,  lbl: "spending link" },
        { kind: "arr", col: colTeal, lbl: "tourist purchase" },
        { kind: "arr", col: colPurp, lbl: "income paid outside" },
      ];
      let lx = 236;
      ctx.save();
      ctx.font = `500 15.5px ${FONT}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      items.forEach((it) => {
        if (it.kind === "sq") {
          ctx.fillStyle = it.col;
          ctx.fillRect(lx, legY - 7, 14, 14);
          lx += 20;
        } else {
          api.drawArrow([lx, legY], [lx + 24, legY], { color: it.col, width: 2.5, headSize: 7 });
          lx += 30;
        }
        ctx.fillStyle = T.ink;
        ctx.fillText(it.lbl, lx, legY);
        lx += ctx.measureText(it.lbl).width + 32;
      });
      ctx.restore();
      return;
    }

    const rectL = [56, 166, 860, 470];
    const rectR = [956, 166, 588, 470];

    const drawBox = (cx, cy, w, h, title, sub, strokeCol, fillCol) => {
      ctx.save();
      api.roundedRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 8);
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.font = `700 18px ${FONT}`;
      ctx.fillStyle = strokeCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, cx, cy - 12);
      ctx.font = `500 15px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText(sub, cx, cy + 13);
      ctx.restore();
    };

    if (view === "toy") {
      // Center vs. Periphery €50 Numerical Example (κ^S = 0.6, λ_max(M) = 0.24)
      drawTitleText(ctx, "Center vs. Periphery: Follow €50 of Center tourist spending (κˢ = 0.6)", rectL[0] + 6, rectL[1] - 8, T, "left", 19.5);
      const yTop = rectL[1] + 82;
      const yMid = rectL[1] + 226;
      const yBot = rectL[1] + 372;
      const x1 = rectL[0] + 78;
      const x2 = rectL[0] + 278;
      const x3 = rectL[0] + 506;
      const x4 = rectL[0] + 748;

      // Stage 0: Center sales +50 -> External inputs (20) & Payroll (30)
      drawBox(x1, yMid, 138, 78, "Center Sales", "+€50 direct", T.amber, api.isDark ? "#251c12" : "#fffbeb");
      drawBox(x2, yTop, 162, 66, "External Inputs", "Leakage: €20 (40%)", T.muted, T.pillFill);
      drawBox(x2, yBot - 52, 162, 72, "Local Payroll", "€30 (κˢ = 0.6)", T.blue, api.isDark ? "#131c33" : "#f2f4fc");

      api.drawArrow([x1 + 69, yMid - 18], [x2 - 81, yTop + 14], { color: T.amber, width: 2.8, headSize: 9 });
      api.drawArrow([x1 + 69, yMid + 14], [x2 - 81, yBot - 58], { color: T.blue, width: 3.6, headSize: 10 });

      // Stage 1: Payroll -> Periphery (A) €24 (80% jobs) & Center (B) €6 (20%)
      const s1Alpha = maxR >= 1 ? 1.0 : 0.28;
      ctx.save();
      ctx.globalAlpha = s1Alpha;
      drawBox(x3, yMid - 64, 178, 70, "Periphery (A)", "+€24 income (80%)", T.blue, api.isDark ? "#131c33" : "#eef3fd");
      drawBox(x3, yBot - 22, 178, 70, "Center (B)", "+€6 income (20%)", T.blue, api.isDark ? "#131c33" : "#eef3fd");
      api.drawArrow([x2 + 81, yBot - 68], [x3 - 89, yMid - 54], { color: T.blue, width: 3.4, headSize: 10 });
      api.drawArrow([x2 + 81, yBot - 36], [x3 - 89, yBot - 22], { color: T.blue, width: 2.0, headSize: 9 });
      ctx.restore();

      // Stage 2: Residents spend 40% locally -> Periphery sales +9.6, Center sales +2.4 -> Round 2 payroll
      const s2Alpha = maxR >= 2 ? 1.0 : 0.24;
      ctx.save();
      ctx.globalAlpha = s2Alpha;
      drawBox(x4, yMid - 64, 176, 70, "Periphery Sales", "+€9.6 → +€5.8 pay", T.red, api.isDark ? "#281519" : "#fdf2f2");
      drawBox(x4, yBot - 22, 176, 70, "Center Sales", "+€2.4 → +€1.4 pay", T.red, api.isDark ? "#281519" : "#fdf2f2");
      api.drawArrow([x3 + 89, yMid - 64], [x4 - 88, yMid - 64], { color: T.red, width: 3.0, headSize: 9 });
      api.drawArrow([x3 + 89, yBot - 22], [x4 - 88, yBot - 22], { color: T.red, width: 2.0, headSize: 9 });
      api.drawScreenLabel("spend 40%", [(x3 + x4) * 0.5, yMid - 82], { align: "center", size: 14.5, weight: "600", color: T.red });
      api.drawScreenLabel("spend 40%", [(x3 + x4) * 0.5, yBot - 40], { align: "center", size: 14.5, weight: "600", color: T.red });
      ctx.restore();

      // Animated pulse dots along the active path
      if (maxR >= 1) {
        const u = (time * 0.55) % 1;
        const px = lerp(x2 + 81, x3 - 89, u);
        const py = lerp(yBot - 68, yMid - 54, u);
        ctx.save();
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = T.blue; ctx.fill(); ctx.strokeStyle = T.bg; ctx.lineWidth = 1.8; ctx.stroke();
        if (maxR >= 2) {
          const rx = lerp(x3 + 89, x4 - 88, u);
          ctx.beginPath(); ctx.arc(rx, yMid - 64, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = T.red; ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      api.drawScreenLabel("Key insight: Tourism shocks reach tracts that tourists never visit!", [rectL[0] + rectL[2] * 0.5, rectL[1] + 440], {
        align: "center", size: 16.5, weight: "700", color: T.red,
      });

      // Right panel: Total Exposures F^y and F^v across Center vs. Periphery (after (I−M)^-1)
      drawTitleText(ctx, "All rounds summed: λ_max(M) = 0.24 (2×2 city)", rectR[0] + 68, rectR[1] - 8, T, "left", 19.5);
      const axT = api.drawAxes(rectR, {
        xRange: [-0.6, 3.6],
        yRange: [0, 62],
        xLabel: "Center vs. Periphery cumulative exposure (€)",
        yLabel: "Euros per €50 Center shock",
        xTicks: [
          { v: 0, label: "Center Fʸ" },
          { v: 1, label: "Periph. Fʸ" },
          { v: 2, label: "Center Fᵛ" },
          { v: 3, label: "Periph. Fᵛ" },
        ],
        yTicks: [0, 15, 30, 45, 60],
        pad: { left: 68, right: 20, top: 20, bottom: 52 },
      });

      // Exact values by truncation horizon h=0, 1, 2, Full for M=[[0.048,0.024],[0.192,0.216]], Gamma=[[0.12,0.06],[0.48,0.54]]
      // d = [50, 0]
      // h=0: Fy=[50.0, 0.0], Fv=[6.0, 24.0]
      // h=1: Fy=[52.4, 9.6], Fv=[6.86, 30.34]
      // h=2: Fy=[52.86, 12.13], Fv=[7.07, 31.92]
      // Full: Fy=[52.9, 12.9], Fv=[7.1, 32.4]
      const toySeries = [
        [50.0, 0.0,  6.0, 24.0],
        [52.4, 9.6,  6.9, 30.3],
        [52.9, 12.1, 7.1, 31.9],
        [52.9, 12.9, 7.1, 32.4],
      ];
      const curVals = toySeries[Math.min(maxR, 3)];
      const toyCols = [T.amber, T.red, T.blue, T.teal];
      const toyTips = [
        "Center total sales exposure Fʸ: €50.0 direct → €52.9 across all rounds.",
        "Periphery total sales exposure Fʸ: €0 direct (zero tourists!) → €12.9 via workers re-spending near home!",
        "Center resident income exposure Fᵛ: €6.0 direct (20% of jobs) → €7.1 across all rounds.",
        "Periphery resident income exposure Fᵛ: €24.0 direct (80% of jobs) → €32.4 across all rounds!",
      ];
      curVals.forEach((v, idx) => {
        const [bx, by] = axT.toPx(idx, v * progress);
        const [, yBase] = axT.toPx(idx, 0);
        const barW = 74;
        ctx.save();
        api.roundedRectPath(ctx, bx - barW / 2, by, barW, Math.max(2, yBase - by), 4);
        ctx.fillStyle = toyCols[idx];
        ctx.fill();
        ctx.font = `700 15px ${MONO}`;
        ctx.fillStyle = toyCols[idx];
        ctx.textAlign = "center";
        ctx.fillText(`€${v.toFixed(1)}`, bx, by - 10);
        ctx.restore();
        api.addHitRect([bx - barW / 2, by - 22, barW, yBase - by + 26], `<b>€${v.toFixed(1)}</b>${toyTips[idx]}`);
      });
      return;
    }

    const rho = 0.245; // Barcelona exact spectral radius!
    const rounds = [100.0, 100 * rho, 100 * rho * rho, 100 * (1 / (1 - rho) - 1 - rho - rho * rho)];

    // Left: Animated urban loop (Tourists -> Destinations i -> Residents n -> Destinations j)
    drawTitleText(ctx, "Two-network feedback loop (Barcelona ρ(M) = 0.245)", rectL[0] + 10, rectL[1] - 8, T, "left", 20.5);
    const cxT = rectL[0] + 86,  cyT = rectL[1] + 225;
    const cxD = rectL[0] + 402, cyD = rectL[1] + 225;
    const cxR = rectL[0] + 738, cyR = rectL[1] + 225;
    const cyLeak = rectL[1] + 432;

    // Arrows
    api.drawArrow([cxT + 68, cyT], [cxD - 88, cyD], { color: T.amber, width: 4.0, headSize: 12 });
    api.drawScreenLabel("Direct shock d", [(cxT + 68 + cxD - 88) * 0.5, cyT - 26], { align: "center", size: 16, weight: "700", color: T.amber });

    // Top arc: Destinations -> Residents (Gamma_v, blue)
    api.drawArrow([cxD + 74, cyD - 38], [cxR - 74, cyR - 38], {
      color: T.blue,
      width: maxR >= 1 ? 4.2 : 1.8,
      alpha: maxR >= 1 ? 1.0 : 0.25,
      curve: -84,
      headSize: 12,
    });
    api.drawScreenLabel("Earning links Γᵥ (work + ownership)", [(cxD + cxR) * 0.5, cyD - 128], {
      align: "center", size: 17, weight: "700", color: T.blue,
    });

    // Bottom arc: Residents -> Destinations (Omega_v, red)
    api.drawArrow([cxR - 74, cyR + 38], [cxD + 74, cyD + 38], {
      color: T.red,
      width: maxR >= 1 ? 4.2 : 1.8,
      alpha: maxR >= 1 ? 1.0 : 0.25,
      curve: -84,
      headSize: 12,
    });
    api.drawScreenLabel("Shopping links Ωᵛ (local card spending)", [(cxD + cxR) * 0.5, cyD + 128], {
      align: "center", size: 17, weight: "700", color: T.red,
    });

    // Leakage drain arrow downward
    api.drawArrow([(cxD + cxR) * 0.5, cyD + 144], [(cxD + cxR) * 0.5, cyLeak - 24], {
      color: T.muted, width: 2.2, dash: [5, 4], headSize: 9,
    });
    api.drawScreenLabel("Leakage (75.5%/round): traded inputs, housing, outside goods & nonresidents", [(cxD + cxR) * 0.5, cyLeak], {
      align: "center", size: 15, weight: "500", color: T.muted,
    });

    // Animated moving pulses along the loop!
    if (maxR >= 1) {
      const p1 = (time * 0.42) % 1;
      const p2 = (time * 0.42 + 0.5) % 1;
      [p1, p2].forEach((u) => {
        const ax0 = cxD + 72, ay0 = cyD - 36, ax2 = cxR - 72, ay2 = cyR - 36;
        const acx = (ax0 + ax2) * 0.5, acy = cyD - 114;
        const bx = (1 - u) * (1 - u) * ax0 + 2 * (1 - u) * u * acx + u * u * ax2;
        const by = (1 - u) * (1 - u) * ay0 + 2 * (1 - u) * u * acy + u * u * ay2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = T.blue;
        ctx.fill();
        ctx.strokeStyle = T.bg;
        ctx.lineWidth = 2;
        ctx.stroke();

        const rx0 = cxR - 72, ry0 = cyR + 36, rx2 = cxD + 72, ry2 = cyD + 36;
        const rcx = (rx0 + rx2) * 0.5, rcy = cyD + 114;
        const rpx = (1 - u) * (1 - u) * rx0 + 2 * (1 - u) * u * rcx + u * u * rx2;
        const rpy = (1 - u) * (1 - u) * ry0 + 2 * (1 - u) * u * rcy + u * u * ry2;
        ctx.beginPath();
        ctx.arc(rpx, rpy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = T.red;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    drawBox(cxT, cyT, 134, 92, "Tourists", "€100 inflow", T.amber, api.isDark ? "#251c12" : "#fffbeb");
    drawBox(cxD, cyD, 172, 102, "Destinations i", "Sales yᵢ (1,053)", T.ink, T.pillFill);
    drawBox(cxR, cyR, 172, 102, "Residents n", "Income vₙ (1,088)", T.blue, api.isDark ? "#131c33" : "#f2f4fc");

    // Right: Cumulative €100 Neumann sum bars
    drawTitleText(ctx, "Cumulative city sales per €100 tourist inflow", rectR[0] + 68, rectR[1] - 8, T, "left", 20.5);
    const ax = api.drawAxes(rectR, {
      xRange: [-0.6, 3.6],
      yRange: [0, 150],
      xLabel: "Neumann network truncation horizon",
      yLabel: "Cumulative sales (€)",
      xTicks: [{ v: 0, label: "h = 0" }, { v: 1, label: "h ≤ 1" }, { v: 2, label: "h ≤ 2" }, { v: 3, label: "h → ∞" }],
      yTicks: [0, 50, 100, 132],
      pad: { left: 72, right: 20, top: 20, bottom: 54 },
    });

    const cumVals = [100.0, 124.5, 130.5, 132.4];
    const labels = ["Direct only (d)", "+ Round 1 (Md)", "+ Round 2 (M²d)", "Full (I−M)⁻¹d"];
    cumVals.forEach((v, idx) => {
      const active = idx <= maxR;
      const [bx, by] = ax.toPx(idx, v * progress);
      const [, yBase] = ax.toPx(idx, 0);
      const barW = 76;
      ctx.save();
      api.roundedRectPath(ctx, bx - barW / 2, by, barW, Math.max(2, yBase - by), 4);
      ctx.fillStyle = idx === maxR ? T.blue : (active ? (api.isDark ? "#4a5e96" : "#8e94d4") : T.gridLine);
      ctx.fill();
      ctx.font = `${idx === maxR ? "700" : "500"} 16.5px ${FONT}`;
      ctx.fillStyle = active ? T.ink : T.muted;
      ctx.textAlign = "center";
      ctx.fillText(`€${v.toFixed(1)}`, bx, by - 10);
      ctx.restore();
      api.addHitRect(
        [bx - barW / 2, by - 20, barW, yBase - by + 24],
        `<b>${labels[idx]}</b>Cumulative sales: <strong>€${v.toFixed(1)}</strong> per €100 shock<br>Added by this round: +€${rounds[idx].toFixed(1)}<br><span class="tt-muted">Click to select horizon</span>`,
        () => api.updateInteractive({ percRound: idx })
      );
    });
  }

  /* ========================================================================
     5. SPATIAL COVARIANCE & CORE-PERIPHERY (Slide 15, V27 Eq. 2.16)
     ======================================================================== */
  function drawSpatialCov(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const reg = state.covRegime || "bcn";
    const rectL = [56, 166, 718, 456];
    const rectR = [824, 166, 720, 456];

    // Left: Two-district Core-Periphery visual
    const regimes = {
      bcn: {
        name: "Integrated Commuting + Separated Shopping (Barcelona)",
        coreH: "96% resident-owned/worked", coreShop: "Low resident shopping share",
        periphH: "Periphery commutes to Core", periphShop: "Shops locally (low Δp)",
        covInc: "≈ 0", covShop: "Strongly negative (−Cov > 0)",
        verdict: "STRONG AGGREGATE GAIN (+1.65 lp)",
        col: T.blue,
      },
      resort: {
        name: "Isolated Enclave Resort (Outside Owners / Commuters)",
        coreH: "Low local Hᴿ in Core (leakage)", coreShop: "Residents still face Core prices",
        periphH: "Weak commuting link to Core", periphShop: "Shared price pressure",
        covInc: "Strongly negative", covShop: "Small",
        verdict: "AGGREGATE WELFARE CAN TURN NEGATIVE",
        col: T.red,
      },
      nonwork: {
        name: "Non-Working Core vs. Commuting Periphery",
        coreH: "Core residents earn elsewhere", coreShop: "Core residents pay Core prices",
        periphH: "Periphery earns Core payroll", periphShop: "Periphery faces low prices",
        covInc: "0 (transfers across districts)", covShop: "Negative (gain for periphery)",
        verdict: "CORE LOSES, PERIPHERY GAINS SHARPLY",
        col: T.teal,
      },
    };
    const R = regimes[reg] || regimes.bcn;
    drawTitleText(ctx, `Two-district benchmark: ${R.name}`, rectL[0], rectL[1] - 10, T, "left", 19.5);

    const cX = rectL[0] + 186, pX = rectL[0] + 532, midY = rectL[1] + 194;
    // Core circle & Periphery circle
    ctx.save();
    ctx.beginPath(); ctx.arc(cX, midY, 106, 0, Math.PI * 2);
    ctx.fillStyle = T.shadeRed; ctx.fill();
    ctx.strokeStyle = T.red; ctx.lineWidth = 2.6; ctx.stroke();

    ctx.beginPath(); ctx.arc(pX, midY, 106, 0, Math.PI * 2);
    ctx.fillStyle = T.shadeBlue; ctx.fill();
    ctx.strokeStyle = T.blue; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();

    api.drawScreenLabel("TOURIST CORE", [cX, midY - 38], { align: "center", size: 17, weight: "700", color: T.red });
    api.drawScreenLabel("High Δp (tourists)", [cX, midY - 9], { align: "center", size: 15, color: T.ink });
    api.drawScreenLabel(R.coreH, [cX, midY + 18], { align: "center", size: 13.8, color: T.inkSoft });
    api.drawScreenLabel(R.coreShop, [cX, midY + 41], { align: "center", size: 13.8, color: T.muted });

    api.drawScreenLabel("PERIPHERY", [pX, midY - 38], { align: "center", size: 17, weight: "700", color: T.blue });
    api.drawScreenLabel("Low Δp (local)", [pX, midY - 9], { align: "center", size: 15, color: T.ink });
    api.drawScreenLabel(R.periphH, [pX, midY + 18], { align: "center", size: 13.8, color: T.inkSoft });
    api.drawScreenLabel(R.periphShop, [pX, midY + 41], { align: "center", size: 13.8, color: T.muted });

    // Commuting arrow (Core payroll -> Periphery residents)
    api.drawArrow([cX + 98, midY - 40], [pX - 98, midY - 40], {
      color: reg === "resort" ? T.muted : T.blue,
      width: reg === "resort" ? 1.6 : 3.8,
      dash: reg === "resort" ? [5, 5] : [],
      curve: -38,
    });
    api.drawScreenLabel(reg === "resort" ? "Weak local commuting (leakage)" : "Commuting payroll → Periphery", [(cX + pX) * 0.5, midY - 122], {
      align: "center", size: 15.5, weight: "600", color: reg === "resort" ? T.muted : T.blue,
    });

    // Verdict pill
    ctx.save();
    api.roundedRectPath(ctx, rectL[0] + 28, rectL[1] + 344, rectL[2] - 56, 86, 6);
    ctx.fillStyle = T.pillFill; ctx.fill();
    ctx.strokeStyle = R.col; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.font = `700 18px ${FONT}`; ctx.fillStyle = R.col; ctx.textAlign = "center";
    ctx.fillText(R.verdict, rectL[0] + rectL[2] * 0.5, rectL[1] + 377);
    ctx.font = `400 15.5px ${FONT}`; ctx.fillStyle = T.inkSoft;
    ctx.fillText(`Income Cov: ${R.covInc}   ·   Shopping Cov: ${R.covShop}`, rectL[0] + rectL[2] * 0.5, rectL[1] + 408);
    ctx.restore();

    // Right: Exact 2018 Barcelona Spatial Covariance Waterfall
    drawTitleText(ctx, "2018 Barcelona welfare decomposition (income-weighted)", rectR[0] + 72, rectR[1] - 10, T, "left", 19.5);
    const sc = (window.BCN_CHARTS && window.BCN_CHARTS.spatialCov) || { uniform: 1.07, incCov: 0, shopCov: 0.59, totalIncWt: 1.65 };
    const ax = api.drawAxes(rectR, {
      xRange: [-0.6, 3.6],
      yRange: [0, 2.05],
      xLabel: "Spatial covariance component",
      yLabel: "Aggregate welfare (log points)",
      xTicks: [
        { v: 0, label: "Homogeneous" },
        { v: 1, label: "+Income Cov" },
        { v: 2, label: "−Shopping Cov" },
        { v: 3, label: "Aggregate" },
      ],
      yTicks: [0, 0.5, 1.0, 1.5, 2.0],
      pad: { left: 68, right: 20, top: 20, bottom: 52 },
    });

    const bars = [
      { lo: 0, hi: sc.uniform, val: "+1.07", col: api.isDark ? "#5d73b8" : "#6b79c2", desc: "Homogeneous average net-seller benchmark (Hᴿ=95.7%, Ωᴿ=73.9%, Δp̄=6.12 lp)" },
      { lo: sc.uniform, hi: sc.uniform + sc.incCov, val: "−0.00", col: T.muted, desc: "Income–shock spatial covariance: near zero because Barcelona residents hold ~96% of local factor claims uniformly across destinations" },
      { lo: sc.uniform, hi: sc.uniform + sc.shopCov, val: "+0.59 (35%)", col: T.teal, desc: "Negative shopping–shock covariance (−Cov(Ωᴿ, Δp) > 0): price spikes hit tourist hubs where residents shop less — 35% of total gain!" },
      { lo: 0, hi: sc.totalIncWt, val: "1.65 lp", col: T.blue, desc: "Income-weighted aggregate gain = 1.65 lp (population-weighted = 1.73 lp); tract income–cost correlation r = 0.91 offsets 74% of combined variance" },
    ];
    bars.forEach((b, idx) => {
      const [bx, yTop] = ax.toPx(idx, Math.max(b.lo, b.hi) * progress);
      const [, yBot] = ax.toPx(idx, Math.min(b.lo, b.hi) * progress);
      const w = 88;
      const h = Math.max(4, yBot - yTop);
      ctx.save();
      api.roundedRectPath(ctx, bx - w / 2, yTop, w, h, 4);
      ctx.fillStyle = b.col;
      ctx.fill();
      ctx.font = `700 16.5px ${FONT}`;
      ctx.fillStyle = b.col === T.muted ? T.muted : b.col;
      ctx.textAlign = "center";
      ctx.fillText(b.val, bx, yTop - 10);
      ctx.restore();
      api.addHitRect([bx - w / 2, yTop - 22, w, h + 26], `<b>${b.val}</b>${b.desc}`);
    });
  }

  /* ========================================================================
     6. CUMULATIVE HORIZON STABILITY PLOT (Slide 23)
     ======================================================================== */
  function drawHorizons(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.horizons) || [];
    const rectTop = [648, 148, 896, 260];
    const rectBot = [648, 450, 896, 250];

    drawTitleText(ctx, "Origin income slope bᵥ across exposure rounds (h = 0 → ∞)", rectTop[0] + 74, rectTop[1] - 8, T, "left", 19.5);
    const ax1 = api.drawAxes(rectTop, {
      xRange: [-0.4, 5.4],
      yRange: [0.0, 2.6],
      xTicks: rows.map((r, i) => ({ v: i, label: r.h })),
      yTicks: [0, 1.0, 2.0],
      yLabel: "bᵥ (income)",
      pad: { left: 74, right: 20, top: 14, bottom: 36 },
    });

    // Zero / 1.0 reference line
    const [rx0, ry1] = ax1.toPx(-0.4, 1.0);
    const [rx1] = ax1.toPx(5.4, 1.0);
    ctx.save();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(rx0, ry1); ctx.lineTo(rx1, ry1); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const pts1 = rows.map((r, i) => ax1.toPx(i, r.bv));
    api.drawCurve(pts1, { color: T.blue, width: 2.8, progress });
    rows.forEach((r, i) => {
      const [px, py] = ax1.toPx(i, r.bv);
      const [, yLo] = ax1.toPx(i, Math.max(0, r.bv - 1.96 * r.bv_se));
      const [, yHi] = ax1.toPx(i, Math.min(2.58, r.bv + 1.96 * r.bv_se));
      ctx.save();
      ctx.strokeStyle = T.blue; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = T.blue; ctx.fill();
      ctx.font = `600 15px ${MONO}`; ctx.fillStyle = T.blue; ctx.textAlign = "center";
      ctx.fillText(r.bv.toFixed(3), px, py - 12);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Income slope bᵥ = <strong>${r.bv.toFixed(3)}</strong> (SE ${r.bv_se.toFixed(3)})<br>Destination slope b_D = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})`);
    });

    drawTitleText(ctx, "Destination substitution slope b_D across exposure rounds", rectBot[0] + 74, rectBot[1] - 8, T, "left", 19.5);
    const ax2 = api.drawAxes(rectBot, {
      xRange: [-0.4, 5.4],
      yRange: [-0.60, 0.05],
      xTicks: rows.map((r, i) => ({ v: i, label: r.h })),
      yTicks: [-0.5, -0.3, 0.0],
      xLabel: "Cumulative Neumann round h (Full = (I − M)⁻¹)",
      yLabel: "b_D (dest.)",
      pad: { left: 74, right: 20, top: 14, bottom: 52 },
    });

    const pts2 = rows.map((r, i) => ax2.toPx(i, r.bD));
    api.drawCurve(pts2, { color: T.red, width: 2.8, progress });
    rows.forEach((r, i) => {
      const [px, py] = ax2.toPx(i, r.bD);
      const [, yLo] = ax2.toPx(i, r.bD - 1.96 * r.bD_se);
      const [, yHi] = ax2.toPx(i, Math.min(0.04, r.bD + 1.96 * r.bD_se));
      ctx.save();
      ctx.strokeStyle = T.red; ctx.lineWidth = 1.8; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = T.red; ctx.fill();
      ctx.font = `600 15px ${MONO}`; ctx.fillStyle = T.red; ctx.textAlign = "center";
      ctx.fillText(r.bD.toFixed(3), px, py - 12);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Destination slope b_D = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})<br>Direct destination a_D = <strong>${r.aD.toFixed(3)}</strong> (SE ${r.aD_se.toFixed(3)})`);
    });
  }

  /* ========================================================================
     7. FIVE-SECTOR PRICE SHARES & IMPLIED ELASTICITIES (Slide 23 — Exact Twin
        of SEA_25min supply_estimates_columns.pdf + Interactive Sector Map)
     ======================================================================== */
  function drawSectorKappas(api, state, ctxObj) {
    const view = state.kappaView || "kappa";
    if (view === "map") {
      drawBcnMap(api, { ...state, mapLayer: "sector", mapRect: [648, 162, 896, 560] }, ctxObj);
      return;
    }
    const ctx = api.ctx;
    const T = api.theme;
    const rawSecs = (window.BCN_CHARTS && window.BCN_CHARTS.sectorKappas) || [];
    const secs = [...rawSecs].sort((a, b) => (a.seaOrder ?? 99) - (b.seaOrder ?? 99));
    const n = secs.length;
    if (!n) return;

    // Two-column layout inside right half [648..1544]:
    //   Left labels [648..880], Middle forest plot [884..1288], Right Implied ε^S [1300..1536]
    const plotRect = [884, 174, 404, 468];
    const epsColX = 1418;
    const xMin = 0.22, xMax = 1.12;
    const toX = (v) => plotRect[0] + ((v - xMin) / (xMax - xMin)) * plotRect[2];
    const rowY = (idx) => plotRect[1] + ((idx + 0.5) / n) * plotRect[3];

    // Column headers (matching SEA_25min supply_estimates_columns.pdf)
    ctx.save();
    ctx.font = `600 21px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("Estimated κ\u02E2\u209A", plotRect[0] + plotRect[2] * 0.5, plotRect[1] - 20);
    // Clean superscript/subscript header via manual draw for crisp typography
    ctx.restore();

    // Redraw crisp two-part headers with real sub/sup offsets
    ctx.save();
    ctx.fillStyle = T.bg;
    ctx.fillRect(plotRect[0] - 20, plotRect[1] - 52, 680, 40);
    const drawMathHeader = (prefix, sym, sup, sub, cx, y) => {
      ctx.font = `600 21px ${FONT}`;
      ctx.fillStyle = T.ink;
      const wPre = ctx.measureText(prefix).width;
      ctx.font = `italic 600 21.5px ${FONT}`;
      const wSym = ctx.measureText(sym).width;
      ctx.font = `600 13.5px ${FONT}`;
      const wSub = Math.max(ctx.measureText(sup).width, ctx.measureText(sub).width);
      const total = wPre + wSym + wSub + 2;
      let x = cx - total * 0.5;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = `600 21px ${FONT}`;
      ctx.fillText(prefix, x, y); x += wPre;
      ctx.font = `italic 600 21.5px ${FONT}`;
      ctx.fillText(sym, x, y); x += wSym + 1;
      ctx.font = `italic 600 13.5px ${FONT}`;
      ctx.fillText(sup, x, y - 9);
      ctx.fillText(sub, x, y + 5);
    };
    drawMathHeader("Estimated ", "κ", "S", "g", plotRect[0] + plotRect[2] * 0.5, plotRect[1] - 20);
    drawMathHeader("Implied ", "ε", "S", "g", epsColX, plotRect[1] - 20);

    // Subtle vertical & horizontal gridlines
    const xTicks = [0.3, 0.5, 0.7, 0.9];
    ctx.strokeStyle = T.gridLine;
    ctx.lineWidth = 1.1;
    xTicks.forEach((tv) => {
      const gx = toX(tv);
      ctx.beginPath();
      ctx.moveTo(gx, plotRect[1]);
      ctx.lineTo(gx, plotRect[1] + plotRect[3]);
      ctx.stroke();
    });
    secs.forEach((_, idx) => {
      const gy = rowY(idx);
      ctx.beginPath();
      ctx.moveTo(plotRect[0], gy);
      ctx.lineTo(plotRect[0] + plotRect[2], gy);
      ctx.stroke();
    });

    // Bottom axis spine + ticks + title
    const axisY = plotRect[1] + plotRect[3];
    ctx.strokeStyle = T.axis || T.muted;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(plotRect[0], axisY);
    ctx.lineTo(plotRect[0] + plotRect[2], axisY);
    ctx.stroke();

    ctx.font = `500 18.5px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    xTicks.forEach((tv) => {
      ctx.fillText(tv.toFixed(1), toX(tv), axisY + 10);
    });
    drawMathHeader("Price share, ", "κ", "S", "g", plotRect[0] + plotRect[2] * 0.5, axisY + 56);
    ctx.restore();

    const ciCol = api.isDark ? "#60a5fa" : "#2b3ec9";
    const prog = clamp(ctxObj.progress, 0, 1);

    secs.forEach((s, idx) => {
      const py = rowY(idx);
      const xEst = toX(s.est);
      const xLo = toX(s.lo);
      const xHi = toX(s.hi);
      const xLoAnim = lerp(xEst, xLo, prog);
      const xHiAnim = lerp(xEst, xHi, prog);

      ctx.save();
      // Left multi-line sector label (matching SEA_25min wording)
      const lines = String(s.seaLabel || s.label).split("\n");
      ctx.font = `500 19.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      if (lines.length === 1) {
        ctx.fillText(lines[0], plotRect[0] - 18, py);
      } else {
        ctx.fillText(lines[0], plotRect[0] - 18, py - 12);
        ctx.fillText(lines[1], plotRect[0] - 18, py + 12);
      }

      // Blue horizontal 95% conditional CI bar with end caps + blue dot
      ctx.strokeStyle = ciCol;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(xLoAnim, py);
      ctx.lineTo(xHiAnim, py);
      ctx.moveTo(xLoAnim, py - 7);
      ctx.lineTo(xLoAnim, py + 7);
      ctx.moveTo(xHiAnim, py - 7);
      ctx.lineTo(xHiAnim, py + 7);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(xEst, py, 7.2, 0, Math.PI * 2);
      ctx.fillStyle = ciCol;
      ctx.fill();

      // Right column: Implied ε_g^S point estimate + [lo, hi] interval
      ctx.textAlign = "center";
      ctx.font = `600 20.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.fillText(s.eps.toFixed(2), epsColX, py - 12);
      ctx.font = `500 17.5px ${MONO}`;
      ctx.fillStyle = T.inkSoft;
      const eLo = s.epsLo != null ? s.epsLo.toFixed(2) : "—";
      const eHi = s.epsHi != null ? s.epsHi.toFixed(2) : "—";
      ctx.fillText(`[${eLo}, ${eHi}]`, epsColX, py + 13);
      ctx.restore();

      api.addHitRect(
        [648, py - 38, 896, 76],
        `<b>${s.label}</b>Price share κˢ = <strong>${s.est.toFixed(3)}</strong> (95% conditional CI [${s.lo.toFixed(2)}, ${s.hi.toFixed(2)}])<br>Implied short-run supply elasticity εˢ = <strong>${s.eps.toFixed(2)}</strong> [${eLo}, ${eHi}]<br><span class="tt-muted">WLS tract-month panel · N = 11,460 · R² = 0.999</span>`
      );
    });
  }

  /* ========================================================================
     8. LIVE 1,051-TRACT BARCELONA VECTOR ATLAS + A/B 2.5x INSETS + HISTOGRAM
        (Slide 26 V27 Fig 3 native twin, & Slide 24 sector map view)
     ======================================================================== */
  function drawBcnMap(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const data = window.BCN_TRACTS;
    const H = window.BCN_CHARTS && window.BCN_CHARTS.histograms;
    if (!data) return;

    const layer = state.mapLayer || "welfare";
    const isSplit = !!state.mapRect;
    const divPal = api.isDark ? PAL_DIV_DARK : PAL_DIV_LIGHT;
    const incPal = api.isDark ? PAL_INC_DARK : PAL_INC_LIGHT;
    const costPal = api.isDark ? PAL_COST_DARK : PAL_COST_LIGHT;
    const secPal = api.isDark ? SECTOR_COLS_DARK : SECTOR_COLS_LIGHT;

    function colorForTract(t) {
      if (layer === "welfare") return rampColor(t.v[0], [-2.0, -0.5, 0.0, 1.5, 3.2, 5.5], divPal);
      if (layer === "income")  return rampColor(t.v[1], [1.5, 3.5, 5.5, 8.5, 13.0], incPal);
      if (layer === "cost")    return rampColor(t.v[2], [1.0, 2.2, 3.6, 5.8, 9.0], costPal);
      if (layer === "naive")   return rampColor(t.v[3], [-4.5, -1.5, 0.0, 1.5, 3.0, 4.5], divPal);
      if (layer === "sector")  return t.s >= 0 ? secPal[t.s % secPal.length] : (api.isDark ? "#2d3748" : "#dce2ec");
      return T.land;
    }

    const secLabels = data.sectors;
    function tooltipFor(t) {
      const barri = data.barris[t.b] || "Barcelona";
      const distri = data.distris[t.d] || "";
      const secLbl = t.s >= 0 && secLabels[t.s] ? `${secLabels[t.s].short} (κ=${secLabels[t.s].kappa.toFixed(2)})` : "Other";
      return `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
        + `Net welfare: <strong style="color:${t.v[0] >= 0 ? T.blue : T.red}">${t.v[0] >= 0 ? "+" : ""}${t.v[0].toFixed(2)} lp</strong><br>`
        + `Income: <strong>+${t.v[1].toFixed(2)} lp</strong> · Living costs: <strong>+${t.v[2].toFixed(2)} lp</strong><br>`
        + `Naive Col (2): <strong style="color:${t.v[3] >= 0 ? T.teal : T.red}">${t.v[3] >= 0 ? "+" : ""}${t.v[3].toFixed(2)} lp</strong>`
        + `<span class="tt-sep"></span><span class="tt-muted">Tract ${t.id} · ${secLbl}</span>`;
    }

    api.resetScreen();

    // Split sector-map mode (Slide 24 tab 3)
    if (isSplit) {
      const rect = state.mapRect;
      drawBcnChoropleth(api, rect, colorForTract, { alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tooltipFor });
      let sy = rect[1] + 12;
      const lx = rect[0] + rect[2] - 255;
      data.sectors.forEach((s, i) => {
        ctx.save();
        ctx.fillStyle = secPal[i];
        api.roundedRectPath(ctx, lx, sy, 14, 14, 3); ctx.fill();
        ctx.font = `600 13.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left";
        ctx.fillText(`${s.short} (κ=${s.kappa.toFixed(2)})`, lx + 20, sy + 11);
        ctx.restore();
        sy += 22;
      });
      return;
    }

    // FULL V27 FIGURE 3 NATIVE ATLAS LAYOUT:
    // Left: full 1,051-tract Barcelona + 10 district borders + A/B inset boxes
    // Middle: stacked 2.5x vector zoom insets (A: el Barri Gòtic, B: la Trinitat Vella)
    // Right: live population-weighted histogram + colorbar + A/B/Mean summary strip
    const rectMain = [56, 124, 594, 558];
    const cacheMain = drawBcnChoropleth(api, rectMain, colorForTract, {
      alpha: clamp(0.3 + 0.7 * progress, 0, 1),
      tooltipFn: tooltipFor,
    });
    if (!cacheMain) return;

    const lmA = (data.landmarks || []).find((x) => x.key === "A");
    const lmB = (data.landmarks || []).find((x) => x.key === "B");
    const boxA = lmA ? [lmA.lon - 0.023, lmA.lat - 0.0145, lmA.lon + 0.023, lmA.lat + 0.0145] : [2.154, 41.368, 2.200, 41.397];
    const boxB = lmB ? [lmB.lon - 0.023, lmB.lat - 0.0145, lmB.lon + 0.023, lmB.lat + 0.0145] : [2.167, 41.436, 2.213, 41.465];

    // Draw crisp inset locator frames + A/B badges on main map
    const drawBadge = (px, py, key, col) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.font = `700 12px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(key, px, py + 0.5);
      ctx.restore();
    };

    [[boxA, lmA, "A", T.red], [boxB, lmB, "B", T.blue]].forEach(([bb, lm, key, col]) => {
      const [x0, y0] = cacheMain.proj(bb[0], bb[3]);
      const [x1, y1] = cacheMain.proj(bb[2], bb[1]);
      ctx.save();
      ctx.strokeStyle = api.isDark ? "rgba(226,232,240,0.68)" : "rgba(30,41,59,0.58)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
      if (lm) {
        const [px, py] = cacheMain.proj(lm.lon, lm.lat);
        drawBadge(px, py, key, col);
      }
    });

    // MIDDLE COLUMN: TWO 2.5x LIVE VECTOR ZOOM INSETS
    const rectInA = [672, 146, 372, 244];
    const rectInB = [672, 430, 372, 244];

    drawTitleText(ctx, "A: el Barri Gòtic — Detail (2.5×)", rectInA[0] + rectInA[2] * 0.5, rectInA[1] - 9, T, "center", 17);
    const cacheA = drawBcnChoropleth(api, rectInA, colorForTract, {
      bbox: boxA, frame: true, alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tooltipFor,
    });
    if (cacheA && lmA) {
      const [px, py] = cacheA.proj(lmA.lon, lmA.lat);
      drawBadge(px, py, "A", T.red);
    }

    drawTitleText(ctx, "B: la Trinitat Vella — Detail (2.5×)", rectInB[0] + rectInB[2] * 0.5, rectInB[1] - 9, T, "center", 17);
    const cacheB = drawBcnChoropleth(api, rectInB, colorForTract, {
      bbox: boxB, frame: true, alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tooltipFor,
    });
    if (cacheB && lmB) {
      const [px, py] = cacheB.proj(lmB.lon, lmB.lat);
      drawBadge(px, py, "B", T.blue);
    }

    // RIGHT COLUMN: LIVE V27 HISTOGRAM + COLORBAR + COMPACT SUMMARY CARD
    const rightX = 1074;
    const rightW = 470;
    const histRect = [rightX, 146, rightW, 242];
    if (H) {
      const hKey = layer === "income" ? "income" : (layer === "cost" ? "cost" : "welfare");
      const ser = H[hKey] || H.welfare;
      const isNaive = layer === "naive";
      const mainBins = isNaive ? ser.naive : ser.full;
      const compBins = isNaive ? ser.full : (ser.direct || []);
      const xLo = isNaive ? -4.0 : (hKey === "welfare" ? -1.5 : (hKey === "cost" ? 0.5 : 0.0));
      const xHi = isNaive ? 6.0 : (hKey === "welfare" ? 7.5 : (hKey === "cost" ? 9.5 : 13.0));
      const yMax = hKey === "income" ? 28 : 22;

      drawTitleText(ctx, isNaive ? "Naive vs. Full Network distribution" : "Population-weighted distribution (%)", rightX + 58, histRect[1] - 9, T, "left", 17);
      const axH = api.drawAxes(histRect, {
        xRange: [xLo, xHi],
        yRange: [0, yMax],
        xLabel: "Log points (0.25-lp bins)",
        yLabel: "Pop. %",
        xTicks: isNaive ? [-4, -2, 0, 2, 4] : (hKey === "welfare" ? [0, 2, 4, 6] : [0, 3, 6, 9, 12]),
        yTicks: hKey === "income" ? [0, 10, 20] : [0, 10, 20],
        pad: { left: 58, right: 12, top: 10, bottom: 44 },
      });

      if (xLo < 0) {
        const [xz, yt] = axH.toPx(0, yMax);
        const [, yb] = axH.toPx(0, 0);
        ctx.save(); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(xz, yt); ctx.lineTo(xz, yb); ctx.stroke(); ctx.restore();
      }

      mainBins.forEach((pct, idx) => {
        const b0 = H.lo + idx * H.step;
        const b1 = b0 + H.step;
        if (b1 < xLo || b0 > xHi || pct < 0.06) return;
        const [px0, py] = axH.toPx(b0, Math.min(yMax, pct * progress));
        const [px1, yb] = axH.toPx(b1, 0);
        const isNeg = (hKey === "welfare" || isNaive) && b0 < 0;
        ctx.save();
        ctx.fillStyle = (hKey === "cost" || isNeg) ? T.shadeRed : T.shadeBlue;
        ctx.strokeStyle = (hKey === "cost" || isNeg) ? T.red : T.blue;
        ctx.lineWidth = 0.85;
        ctx.fillRect(px0, py, px1 - px0, yb - py);
        ctx.strokeRect(px0, py, px1 - px0, yb - py);
        ctx.restore();
      });

      if (compBins.length) {
        ctx.save();
        ctx.strokeStyle = isNaive ? T.blue : (api.isDark ? "#cbd5e1" : "#334155");
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        let started = false;
        compBins.forEach((pct, idx) => {
          const b0 = H.lo + idx * H.step;
          const b1 = b0 + H.step;
          if (b1 < xLo || b0 > xHi) return;
          const [px0, py] = axH.toPx(b0, Math.min(yMax - 0.4, pct * progress));
          const [px1] = axH.toPx(b1, 0);
          if (!started) { ctx.moveTo(px0, py); started = true; } else { ctx.lineTo(px0, py); }
          ctx.lineTo(px1, py);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Dashed Full mean & dotted Direct mean + compact upper-right legend
      const meanA = isNaive ? ser.meanNaive : ser.meanFull;
      const meanB = isNaive ? ser.meanFull : ser.meanDirect;
      const [mxA, ytA] = axH.toPx(meanA, yMax);
      const [, ybA] = axH.toPx(meanA, 0);
      ctx.save();
      ctx.setLineDash([5, 3]); ctx.strokeStyle = hKey === "cost" ? T.red : T.blue; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(mxA, ytA); ctx.lineTo(mxA, ybA); ctx.stroke();
      const [mxB] = axH.toPx(meanB, yMax);
      ctx.setLineDash([2, 3]); ctx.strokeStyle = api.isDark ? "#cbd5e1" : "#334155"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(mxB, ytA); ctx.lineTo(mxB, ybA); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `700 15px ${FONT}`; ctx.textAlign = "right";
      ctx.fillStyle = hKey === "cost" ? T.red : T.blue;
      ctx.fillText(isNaive ? `Naive (r = −0.61)` : `Full network: ${meanA.toFixed(2)}`, rightX + rightW - 14, histRect[1] + 24);
      ctx.font = `500 14.2px ${FONT}`;
      ctx.fillStyle = api.isDark ? "#cbd5e1" : "#475569";
      ctx.fillText(isNaive ? `Full network: ${meanB.toFixed(2)}` : `Direct round: ${meanB.toFixed(2)}`, rightX + rightW - 14, histRect[1] + 45);
      ctx.restore();
    }

    // Colorbar directly below histogram
    const legY = 410;
    const barW = rightW - 16;
    const barH = 14;
    const pal = layer === "income" ? incPal : (layer === "cost" ? costPal : divPal);
    ctx.save();
    const grad = ctx.createLinearGradient(rightX + 8, 0, rightX + 8 + barW, 0);
    pal.forEach((rgb, i) => grad.addColorStop(i / (pal.length - 1), `rgb(${rgb.join(",")})`));
    api.roundedRectPath(ctx, rightX + 8, legY, barW, barH, 3);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 1; ctx.stroke();
    const ticks = layer === "income" ? ["+1.5", "+5.5", "+13.0 lp"]
      : layer === "cost" ? ["+1.0", "+3.6", "+9.0 lp"]
      : layer === "naive" ? ["−4.5", "0.0", "+4.5 lp"]
      : ["−2.0", "0.0", "+5.5 lp"];
    ctx.font = `500 14.2px ${MONO}`; ctx.fillStyle = T.muted;
    ctx.textAlign = "left";   ctx.fillText(ticks[0], rightX + 8, legY + 30);
    ctx.textAlign = "center"; ctx.fillText(ticks[1], rightX + 8 + barW * 0.5, legY + 30);
    ctx.textAlign = "right";  ctx.fillText(ticks[2], rightX + 8 + barW, legY + 30);

    // Compact A / B / Mean comparison table card (bottom-right)
    const boxY = 454;
    const boxH = 220;
    api.roundedRectPath(ctx, rightX, boxY, rightW, boxH, 6);
    ctx.fillStyle = T.pillFill; ctx.fill();
    ctx.strokeStyle = T.borderStrong || T.gridLine; ctx.lineWidth = 1.2; ctx.stroke();

    const cols = [rightX + 14, rightX + 226, rightX + 298, rightX + 372, rightX + 456];
    ctx.font = `600 14.2px ${FONT}`; ctx.fillStyle = T.muted;
    ctx.textAlign = "left";  ctx.fillText("July vs. Jan 2018 (lp)", cols[0], boxY + 28);
    ctx.textAlign = "right"; ctx.fillText("Inc.", cols[1], boxY + 28);
    ctx.fillText("Cost", cols[2], boxY + 28);
    ctx.fillText("Net", cols[3], boxY + 28);
    ctx.fillText("Naive", cols[4], boxY + 28);

    ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(rightX + 14, boxY + 38); ctx.lineTo(rightX + rightW - 14, boxY + 38); ctx.stroke();

    const tblRows = [
      { lbl: "A · el Barri Gòtic",    inc: "+13.23", cost: "8.73", net: "+4.50", naive: "−4.21" },
      { lbl: "B · la Trinitat Vella", inc: "+3.46",  cost: "1.76", net: "+1.69", naive: "+3.11" },
      { lbl: "Barcelona Mean",        inc: "+4.74",  cost: "3.02", net: "+1.73", naive: "+1.79", bold: true },
      { lbl: "Median (98.5% gain)",   inc: "+4.42",  cost: "2.89", net: "+1.45", naive: "r=−.61" },
    ];
    tblRows.forEach((r, idx) => {
      const ry = boxY + 66 + idx * 34;
      if (idx === 2) {
        ctx.strokeStyle = T.gridLine;
        ctx.beginPath(); ctx.moveTo(rightX + 14, ry - 18); ctx.lineTo(rightX + rightW - 14, ry - 18); ctx.stroke();
      }
      ctx.font = `${r.bold ? "700" : "500"} 15.2px ${FONT}`;
      ctx.fillStyle = r.bold ? T.blue : T.ink;
      ctx.textAlign = "left"; ctx.fillText(r.lbl, cols[0], ry);
      ctx.font = `${r.bold ? "700" : "500"} 14.8px ${MONO}`;
      ctx.textAlign = "right";
      ctx.fillStyle = T.blue; ctx.fillText(r.inc, cols[1], ry);
      ctx.fillStyle = T.red;  ctx.fillText(r.cost, cols[2], ry);
      ctx.fillStyle = r.bold ? T.blue : T.ink; ctx.fillText(r.net, cols[3], ry);
      ctx.fillStyle = r.naive.startsWith("−") || r.naive.startsWith("r=") ? T.red : T.muted;
      ctx.fillText(r.naive, cols[4], ry);
    });
    ctx.font = `500 13.8px ${FONT}`; ctx.fillStyle = T.muted; ctx.textAlign = "left";
    ctx.fillText("95% CI [0.05, 3.67] · fixed-κ CI [1.55, 1.90] · €27/mo · hover tracts", rightX + 14, boxY + 202);
    ctx.restore();
  }

  /* ========================================================================
     9. LIVE 1,053-TRACT POPULATION-WEIGHTED HISTOGRAMS (Slide 27)
        Exact V27 Fig 3/4 Full Network vs. Direct Round (h=0) & Naive Col (2)
     ======================================================================== */
  function drawHistograms(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const H = window.BCN_CHARTS && window.BCN_CHARTS.histograms;
    if (!H) return;
    const met = state.histMetric || "welfare";
    const isNaiveCmp = met === "naive_cmp";
    const hKey = isNaiveCmp ? "welfare" : met;
    const series = H[hKey] || H.welfare;
    const rect = [56, 134, 1488, 538];

    const xLo = isNaiveCmp ? -4.0 : (hKey === "welfare" ? -1.8 : (hKey === "cost" ? 0.0 : -0.5));
    const xHi = isNaiveCmp ? 7.0 : (hKey === "welfare" ? 7.5 : (hKey === "cost" ? 10.0 : 13.5));
    const yMax = hKey === "income" ? 30 : 21;
    const mainCol = hKey === "cost" ? T.red : T.blue;
    const titleMap = {
      welfare:   "Net resident welfare: Full Network (+1.73 lp, 98.5% gain) vs. Direct Round h = 0 (+0.71 lp, 81.4% gain)",
      naive_cmp: "Omitting urban networks: Full Network (blue) vs. Naive Col (2) no-network outline (red, r = −0.61)",
      income:    "Resident income growth: Full Network (+4.74 lp) vs. Direct Round h = 0 (+3.47 lp)",
      cost:      "Living-cost growth: Full Network (+3.02 lp) vs. Direct Round h = 0 (+2.76 lp)",
    };
    drawTitleText(ctx, titleMap[met] || titleMap.welfare, rect[0] + 78, rect[1] - 8, T, "left", 20);

    const ax = api.drawAxes(rect, {
      xRange: [xLo, xHi],
      yRange: [0, yMax],
      xLabel: "July vs. January 2018 change (log points, 0.25-lp bins)",
      yLabel: "Population share (%)",
      xTicks: isNaiveCmp ? [-4, -2, 0, 2, 4, 6] : (hKey === "welfare" ? [-1, 0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 4, 6, 8, 10, 12]),
      yTicks: hKey === "income" ? [0, 10, 20, 30] : [0, 5, 10, 15, 20],
      pad: { left: 74, right: 24, top: 18, bottom: 52 },
    });

    if (xLo < 0) {
      const [xz, yt] = ax.toPx(0, yMax);
      const [, yb] = ax.toPx(0, 0);
      ctx.save(); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(xz, yt); ctx.lineTo(xz, yb); ctx.stroke(); ctx.restore();
    }

    const bins = series.full;
    const compBins = isNaiveCmp ? series.naive : (series.direct && series.direct.length ? series.direct : series.naive);
    const compLbl = isNaiveCmp ? "Naive Col (2)" : "Direct round (h=0)";
    const compCol = isNaiveCmp ? T.red : (api.isDark ? "#cbd5e1" : "#334155");

    bins.forEach((pct, idx) => {
      const b0 = H.lo + idx * H.step;
      const b1 = b0 + H.step;
      if (b1 < xLo || b0 > xHi) return;
      const [px0, py] = ax.toPx(b0, Math.min(yMax, pct * progress));
      const [px1, yb] = ax.toPx(b1, 0);
      if (pct > 0.05) {
        ctx.save();
        ctx.fillStyle = hKey === "cost" ? T.shadeRed : (b0 < 0 ? T.shadeRed : T.shadeBlue);
        ctx.strokeStyle = hKey === "cost" ? T.red : (b0 < 0 ? T.red : T.blue);
        ctx.lineWidth = 1.1;
        ctx.fillRect(px0, py, px1 - px0, yb - py);
        ctx.strokeRect(px0, py, px1 - px0, yb - py);
        ctx.restore();
        api.addHitRect(
          [px0, py, Math.max(8, px1 - px0), Math.max(12, yb - py)],
          `<b>Bin [${b0.toFixed(2)}, ${b1.toFixed(2)}] lp</b>Full network pop. share: <strong>${pct.toFixed(2)}%</strong><br>${compLbl} pop. share: <strong>${(compBins[idx] || 0).toFixed(2)}%</strong>`
        );
      }
    });

    // Draw exact step outline (Direct round h=0 or Naive Col 2)
    ctx.save();
    ctx.strokeStyle = compCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    let started = false;
    compBins.forEach((pct, idx) => {
      const b0 = H.lo + idx * H.step;
      const b1 = b0 + H.step;
      if (b1 < xLo || b0 > xHi) return;
      const [px0, py] = ax.toPx(b0, Math.min(yMax - 0.3, pct * progress));
      const [px1] = ax.toPx(b1, 0);
      if (!started) { ctx.moveTo(px0, py); started = true; } else { ctx.lineTo(px0, py); }
      ctx.lineTo(px1, py);
    });
    ctx.stroke();
    ctx.restore();

    const drawMeanLine = (v, lbl, col, dash, yFrac, side = "right") => {
      const [mx, yt] = ax.toPx(v, yMax);
      const [, yb] = ax.toPx(v, 0);
      ctx.save();
      ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(mx, yt); ctx.lineTo(mx, yb); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      api.drawScreenLabel(lbl, [mx, lerp(yt, yb, yFrac)], {
        dx: side === "left" ? -10 : 10, dy: 0, align: side === "left" ? "right" : "left",
        size: 16, weight: "700", color: col, pill: true,
      });
    };

    drawMeanLine(series.meanFull, `Full network mean: ${series.meanFull.toFixed(2)} lp`, mainCol, [7, 4], 0.13);
    if (!isNaiveCmp) {
      drawMeanLine(series.meanDirect, `Direct round (h=0) mean: ${series.meanDirect.toFixed(2)} lp`, compCol, [3, 3], 0.27);
    } else {
      drawMeanLine(series.meanNaive, `Naive mean: ${series.meanNaive.toFixed(2)} lp (spatial corr r = −0.61)`, T.red, [3, 3], 0.27);
    }
  }

  /* ========================================================================
     10. INCOME DECILES BAR CHART (Slide 28)
     ======================================================================== */
  function drawDeciles(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const dec = window.BCN_CHARTS && window.BCN_CHARTS.deciles;
    if (!dec) return;
    const mode = state.decileMode || "boom_lp";
    const rect = [56, 134, 1488, 538];

    const isEur = mode === "boom_eur";
    const isTax = mode === "tax_lp";
    const rows = isTax ? dec.taxFixed : dec.boom;
    const title = isTax
      ? "Optimal 35% tourist tax + equal rebate: strongly progressive (+2.56 lp in D1 vs. +0.23 lp in D10)"
      : isEur
      ? "Seasonal tourism boom in euros per resident per month (€18 in D1 → €40 in D10)"
      : "Seasonal tourism boom by residence-income decile (+2.07 lp in D1 vs. +1.39 lp in D10)";

    drawTitleText(ctx, title, rect[0] + 78, rect[1] - 8, T, "left", 20);
    const ax = api.drawAxes(rect, {
      xRange: [0.3, 10.7],
      yRange: [0, isEur ? 46 : 2.95],
      xLabel: "Residential tract income decile (1 = €10.6k/yr · 10 = €37.6k/yr)",
      yLabel: isEur ? "EUR / resident / month" : "Resident welfare gain (log points)",
      xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => ({ v: d, label: `D${d}` })),
      yTicks: isEur ? [0, 10, 20, 30, 40] : [0, 0.5, 1.0, 1.5, 2.0, 2.5],
      pad: { left: 74, right: 24, top: 18, bottom: 52 },
    });

    // Mean dashed reference
    const meanVal = isTax ? 1.14 : (isEur ? 27.0 : 1.73);
    const [mx0, my] = ax.toPx(0.3, meanVal);
    const [mx1] = ax.toPx(10.7, meanVal);
    ctx.save();
    ctx.setLineDash([6, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(mx0, my); ctx.lineTo(mx1, my); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    api.drawScreenLabel(`City mean: ${isEur ? "€27" : meanVal.toFixed(2) + " lp"}`, [mx1 - 8, my - 13], { align: "right", size: 15.5, weight: "600", color: T.muted });

    rows.forEach((r, idx) => {
      const boomR = dec.boom[idx];
      const val = isEur ? r.eur_mo : r.welf_lp;
      const [bx, by] = ax.toPx(r.d, val * progress);
      const [, yBase] = ax.toPx(r.d, 0);
      const barW = 78;
      const col = isTax ? T.teal : (r.d === 1 || r.d === 10 ? T.blue : (api.isDark ? "#5d74b8" : "#6c7cc4"));
      ctx.save();
      api.roundedRectPath(ctx, bx - barW / 2, by, barW, Math.max(2, yBase - by), 4);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.font = `700 16px ${MONO}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "center";
      ctx.fillText(isEur ? `€${val.toFixed(0)}` : val.toFixed(2), bx, by - 10);
      ctx.restore();

      api.addHitRect(
        [bx - barW / 2, by - 20, barW, yBase - by + 24],
        `<b>Income Decile ${r.d} (€${boomR.inc_pc.toLocaleString()}/yr)</b>Seasonal boom: <strong>+${boomR.welf_lp.toFixed(2)} lp</strong> (+${boomR.inc_lp.toFixed(2)} inc − ${boomR.cost_lp.toFixed(2)} cost · €${boomR.eur_mo.toFixed(1)}/mo)<br>Optimal 35% tax + rebate: <strong>+${dec.taxFixed[idx].welf_lp.toFixed(2)} lp</strong> (€${dec.taxFixed[idx].eur_mo.toFixed(1)}/mo)`
      );
    });
  }

  /* ========================================================================
     11. LIVE 20-AREA MUNICIPAL TOURISM SURVEY VALIDATION (Slide 29, Fig 6)
     ======================================================================== */
  function drawSurvey20(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.survey20) || [];
    if (!rows.length) return;
    const view = state.surveyView || "both";

    const panels = view === "welfare_flip"
      ? [
          { rect: [56, 138, 720, 528], title: "(a) Full-network welfare vs. opposition (r = +0.82)", yKey: "welf", loKey: null, hiKey: null, col: T.teal, yRange: [-5.5, 5.5], xKey: "fewer18", rTxt: "With networks: positive gains everywhere (+0.82)" },
          { rect: [824, 138, 720, 528], title: "(b) Naive no-network welfare (r = −0.82)", yKey: "naive_welf_a", loKey: null, hiKey: null, col: T.red, yRange: [-5.5, 5.5], xKey: "fewer18", rTxt: "Omitting networks flips correlation to −0.82!" },
        ]
      : view === "naive_compare"
      ? [
          { rect: [56, 138, 720, 528], title: "(a) Full-network income growth (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [-2, 14.5], xKey: "fewer18", rTxt: "r = +0.84 (income > cost everywhere)" },
          { rect: [824, 138, 720, 528], title: "(b) Naive no-network income (r = −0.78)", yKey: "naive_inc_u", loKey: null, hiKey: null, col: T.red, yRange: [-2, 14.5], xKey: "fewer18", rTxt: "Flat −0.2 lp ⇒ flips welfare negative (r = −0.82)!" },
        ]
      : view === "years"
      ? [
          { rect: [56, 138, 720, 528], title: "(a) 2018 Survey vs. Living Costs (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", rTxt: "2018 wave · R² = 0.71 alone, 0.77 w/ rent" },
          { rect: [824, 138, 720, 528], title: "(b) 2019 Survey vs. Living Costs (r = +0.80)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.amber, yRange: [0, 14.5], xKey: "fewer19", rTxt: "2019 wave · same spatial opposition gradient" },
        ]
      : [
          { rect: [56, 138, 720, 528], title: "(a) Living-cost growth vs. opposition (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", rTxt: "R² = 0.71 alone · 0.77 with asking rent" },
          { rect: [824, 138, 720, 528], title: "(b) Income growth vs. opposition (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [0, 14.5], xKey: "fewer18", rTxt: "Exceeds living costs in all 20 survey areas" },
        ];

    const calloutNames = new Set(["El Barri Gòtic", "La Barceloneta", "La Sagrada Família", "Nou Barris", "Sant Andreu"]);

    panels.forEach((P) => {
      drawTitleText(ctx, P.title, P.rect[0] + 74, P.rect[1] - 10, T, "left", 19.5);
      const ax = api.drawAxes(P.rect, {
        xRange: [0, 62],
        yRange: P.yRange,
        xLabel: "Survey share wanting less local tourism (%)",
        yLabel: "Log points (July vs. Jan 2018)",
        xTicks: [0, 15, 30, 45, 60],
        yTicks: P.yRange[0] < -3 ? [-4, -2, 0, 2, 4] : [0, 4, 8, 12],
        pad: { left: 70, right: 20, top: 14, bottom: 52 },
      });

      if (P.yRange[0] < 0) {
        const [zx0, zy0] = ax.toPx(0, 0);
        const [zx1] = ax.toPx(62, 0);
        ctx.save();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(zx0, zy0); ctx.lineTo(zx1, zy0); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // OLS regression line across the 20 areas
      const xs = rows.map((r) => r[P.xKey]);
      const ys = rows.map((r) => r[P.yKey]);
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
      const my = ys.reduce((a, b) => a + b, 0) / ys.length;
      const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
      const den = xs.reduce((s, x) => s + (x - mx) * (x - mx), 0) || 1;
      const slope = num / den;
      const icpt = my - slope * mx;
      api.drawCurve([ax.toPx(5, icpt + slope * 5), ax.toPx(58, icpt + slope * 58)], {
        color: P.col, width: 2.2, dash: [6, 5], alpha: 0.72, progress,
      });

      // Points + P10-P90 vertical tract dispersion whiskers
      rows.forEach((r) => {
        const xv = r[P.xKey];
        const yv = r[P.yKey];
        const [px, py] = ax.toPx(xv, yv);

        ctx.save();
        if (P.loKey && P.hiKey) {
          const [, yLo] = ax.toPx(xv, clamp(r[P.loKey], P.yRange[0], P.yRange[1]));
          const [, yHi] = ax.toPx(xv, clamp(r[P.hiKey], P.yRange[0], P.yRange[1]));
          ctx.strokeStyle = P.col;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(px, yLo);
          ctx.lineTo(px, yHi);
          ctx.stroke();
        }
        ctx.globalAlpha = clamp(0.2 + 0.8 * progress, 0, 1);
        ctx.beginPath();
        ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = P.col;
        ctx.fill();
        ctx.strokeStyle = T.bg;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        if (calloutNames.has(r.name)) {
          api.drawScreenLabel(r.name, [px, py], {
            dx: xv > 44 ? -10 : 9,
            dy: r.name === "Sant Andreu" ? 14 : -11,
            align: xv > 44 ? "right" : "left",
            size: 14.2,
            weight: "600",
            color: T.inkSoft,
          });
        }

        api.addHitScreenCircle(
          [px, py],
          12,
          `<b>${r.name} (${r.id})</b>Prefer less local tourism: <strong>${r.fewer18}%</strong> (2018) · ${r.fewer19}% (2019)<br>Living costs: <strong>+${r.cost.toFixed(2)} lp</strong> [P10–P90: ${r.cost_p10.toFixed(1)}–${r.cost_p90.toFixed(1)}]<br>Full-network income: <strong>+${r.inc.toFixed(2)} lp</strong> · Net welfare: <strong>+${r.welf.toFixed(2)} lp</strong><br><span class="tt-muted">Naive Col (2) anchored welfare: ${r.naive_welf_a >= 0 ? "+" : ""}${r.naive_welf_a.toFixed(2)} lp</span>`
        );
      });

      api.drawScreenLabel(P.rTxt, [P.rect[0] + 84, P.rect[1] + 28], { size: 15.2, weight: "700", color: P.col, pill: true });
    });
  }

  /* ========================================================================
     12. PROPOSITION 5.1 TWO-SIDED GE LE CHATELIER BOUNDS (Slide 34)
     ======================================================================== */
  function drawLeChatelierBounds(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const sig = state.boundSigma != null ? state.boundSigma : 3.46;
    const eps = state.boundEps != null ? state.boundEps : 3.30;
    const rectL = [56, 166, 824, 458];
    const rectR = [920, 166, 624, 458];

    // Left: Exact GE Le Chatelier hump curve Q(t) / (z' J_0^+ z) = t / (2 (1 + t)^2) <= 1/8!
    drawTitleText(ctx, "Why second-order bias cannot blow up: exact GE 1/8 ceiling", rectL[0] + 96, rectL[1] - 10, T, "left", 19.5);
    const ax = api.drawAxes(rectL, {
      xRange: [0, 6.2],
      yRange: [0, 0.17],
      xLabel: "Relative household flexibility t = H_H / J_0 (grows with σ and ε)",
      yLabel: "Aggregate 2nd-order gap / (Δz' J₀⁺ Δz)",
      xTicks: [0, 1, 2, 3, 4, 5, 6],
      yTicks: [{ v: 0, label: "0" }, { v: 0.0625, label: "1/16" }, { v: 0.125, label: "1/8" }],
      pad: { left: 98, right: 24, top: 18, bottom: 54 },
    });

    // Partial-equilibrium linear threat (dashed red shooting up: t / 2 -> clips!)
    const pePts = [];
    for (let t = 0; t <= 0.34; t += 0.02) pePts.push(ax.toPx(t, t * 0.5));
    api.drawCurve(pePts, { color: T.red, width: 2.2, dash: [5, 4] });
    api.drawScreenLabel("PE threat (fixed p): grows linearly", ax.toPx(0.45, 0.157), { size: 15, weight: "600", color: T.red });

    // Universal 1/8 ceiling dashed line
    const [cx0, cy8] = ax.toPx(0, 0.125);
    const [cx1] = ax.toPx(6.2, 0.125);
    ctx.save();
    ctx.setLineDash([7, 4]); ctx.strokeStyle = T.teal; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(cx0, cy8); ctx.lineTo(cx1, cy8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    api.drawScreenLabel("Elasticity-free GE ceiling = 1/8", [cx1 - 8, cy8 - 13], { align: "right", size: 15.5, weight: "700", color: T.teal });

    // Exact GE Le Chatelier hump curve t / (2 (1+t)^2)
    const gePts = [];
    for (let t = 0; t <= 6.1; t += 0.06) {
      gePts.push(ax.toPx(t, t / (2 * (1 + t) * (1 + t))));
    }
    api.drawCurve(gePts, { color: T.blue, width: 3.4, progress });

    // Calibrated Barcelona ratios: Shopping sits at 96% of cap (t ≈ 1.48 at σ=3.46), Workplaces at 92% (t ≈ 0.56 at ε=3.30)
    const tShop = clamp(((sig - 1) / 2.46) * 1.48, 0.05, 6.0);
    const qShop = tShop / (2 * (1 + tShop) * (1 + tShop));
    const tWork = clamp(((eps - 1) / 2.30) * 0.56, 0.05, 6.0);
    const qWork = tWork / (2 * (1 + tWork) * (1 + tWork));

    [[tShop, qShop, T.blue, `Shopping (σ=${sig.toFixed(1)}): ${(qShop / 0.125 * 100).toFixed(0)}% of cap`, 14, -20],
     [tWork, qWork, T.amber, `Workplaces (ε=${eps.toFixed(1)}): ${(qWork / 0.125 * 100).toFixed(0)}% of cap`, 14, 22]].forEach(([tv, qv, col, lbl, dx, dy]) => {
      const [px, py] = ax.toPx(tv, qv);
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = T.bg; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      api.drawScreenLabel(lbl, [px, py], { dx, dy, size: 14.8, weight: "700", color: col, pill: true });
    });

    // Right: Barcelona Comparative GE Mobility Ordering (2.10 -> 2.02 -> 1.82 lp)
    drawTitleText(ctx, "GE closure ordering: Tourism boom vs. tourist tax", rectR[0] + 68, rectR[1] - 10, T, "left", 19.5);
    const ax2 = api.drawAxes(rectR, {
      xRange: [-0.5, 2.5],
      yRange: [0, 2.5],
      xLabel: "Workplace mobility closure (Barcelona QSM)",
      yLabel: "Untaxed resident welfare (lp)",
      xTicks: [{ v: 0, label: "Fixed (ε=1)" }, { v: 1, label: "Finite (ε=3.3)" }, { v: 2, label: "Perfect (ε→∞)" }],
      yTicks: [0, 0.5, 1.0, 1.5, 2.0],
      pad: { left: 66, right: 20, top: 20, bottom: 52 },
    });

    const mVals = [
      { v: 2.10, lbl: "2.10 lp", sub: "Upper bound across closures; tax gain 1.14%", col: T.blue },
      { v: 2.02, lbl: "2.02 lp", sub: "Workplace mobility compresses core prices; tax gain 1.17%", col: T.teal },
      { v: 1.82, lbl: "1.82 lp", sub: "Perfect mobility leaks more terms-of-trade rents to tourists", col: T.amber },
    ];
    mVals.forEach((m, i) => {
      const [bx, by] = ax2.toPx(i, m.v * progress);
      const [, yb] = ax2.toPx(i, 0);
      const w = 94;
      ctx.save();
      api.roundedRectPath(ctx, bx - w / 2, by, w, Math.max(2, yb - by), 4);
      ctx.fillStyle = m.col;
      ctx.fill();
      ctx.font = `700 17.5px ${MONO}`; ctx.fillStyle = m.col; ctx.textAlign = "center";
      ctx.fillText(m.lbl, bx, by - 10);
      ctx.restore();
      api.addHitRect([bx - w / 2, by - 22, w, yb - by + 24], `<b>${m.lbl}</b>${m.sub}`);
    });
  }

  /* ========================================================================
     13. SEVEN-ECONOMY MONTE CARLO FOREST PLOT (Slide 34 — Exact 2-Panel Native
         Twin of SEA_25min / V27 monte_carlo_compact.pdf)
     ======================================================================== */
  function drawMonteCarlo(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.monteCarloForest) || [];
    if (!rows.length) return;

    const nRows = rows.length;
    const cN30  = api.isDark ? "#7dd3fc" : "#5dade2";
    const cN80  = api.isDark ? "#38bdf8" : "#2471a3";
    const cN160 = api.isDark ? "#e0f2fe" : "#154360";
    const cQsm  = api.isDark ? "#f87171" : "#b93829";

    // Helper: draw distinct series markers (square, hollow circle, solid circle, hollow triangle)
    const drawMarker = (x, y, shape, col) => {
      ctx.save();
      if (shape === "sq") {
        ctx.fillStyle = T.bg;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.1;
        ctx.fillRect(x - 4.8, y - 4.8, 9.6, 9.6);
        ctx.strokeRect(x - 4.8, y - 4.8, 9.6, 9.6);
      } else if (shape === "ocirc") {
        ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
      } else if (shape === "fcirc") {
        ctx.beginPath(); ctx.arc(x, y, 5.4, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = T.bg; ctx.lineWidth = 1.2; ctx.stroke();
      } else if (shape === "tri") {
        ctx.beginPath();
        ctx.moveTo(x, y - 6.8);
        ctx.lineTo(x + 6.4, y + 4.8);
        ctx.lineTo(x - 6.4, y + 4.8);
        ctx.closePath();
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2.3; ctx.stroke();
      }
      ctx.restore();
    };

    // Centered top 4-series legend (y = 114)
    const legItems = [
      { label: "Empirical (N = 30)",         col: cN30,  shape: "sq" },
      { label: "Empirical (N = 80)",         col: cN80,  shape: "ocirc" },
      { label: "Empirical (N = 160)",        col: cN160, shape: "fcirc" },
      { label: "Matched CES QSM (N = 160)",  col: cQsm,  shape: "tri" },
    ];
    ctx.save();
    ctx.font = `500 17px ${FONT}`;
    const itemWidths = legItems.map((it) => 34 + ctx.measureText(it.label).width);
    const legGap = 32;
    const totalLegW = itemWidths.reduce((a, b) => a + b, 0) + legGap * (legItems.length - 1);
    let lx = 800 - totalLegW * 0.5;
    const ly = 115;
    legItems.forEach((it, idx) => {
      ctx.strokeStyle = it.col;
      ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 24, ly); ctx.stroke();
      drawMarker(lx + 12, ly, it.shape, it.col);
      ctx.font = `500 17px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(it.label, lx + 32, ly + 1);
      lx += itemWidths[idx] + legGap;
    });
    ctx.restore();

    // Shared geometry for Panel (a) and Panel (b)
    const plotTop = 164;
    const plotH = 442;
    const plotBot = plotTop + plotH;
    const rectL = [416, plotTop, 536, plotH];
    const rectR = [988, plotTop, 556, plotH];
    const rowStep = plotH / nRows;
    const rowY = (idx) => plotTop + (idx + 0.5) * rowStep;

    const panels = [
      {
        rect: rectL,
        title: "(a) Second-order bounds & structural error",
        xLabel: "Welfare error without noise (log points)",
        xRange: [-0.108, 0.046],
        ticks: [-0.10, -0.08, -0.06, -0.04, -0.02, 0.00, 0.02, 0.04],
        fmt: (v) => v.toFixed(2),
        mode: "clean",
      },
      {
        rect: rectR,
        title: "(b) Convergence with sampling noise",
        xLabel: "Welfare error with sampling noise (log points)",
        xRange: [-0.34, 0.34],
        ticks: [-0.3, -0.2, -0.1, 0.0, 0.1, 0.2, 0.3],
        fmt: (v) => v.toFixed(1),
        mode: "noisy",
      },
    ];

    const prog = clamp(progress, 0, 1);

    // Draw panels, axes, gridlines, zero line, and forest intervals
    panels.forEach((p, pIdx) => {
      const [rx, ry, rw, rh] = p.rect;
      const toX = (v) => rx + ((v - p.xRange[0]) / (p.xRange[1] - p.xRange[0])) * rw;

      ctx.save();
      // Panel heading
      ctx.font = `700 18.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(p.title, rx, ry - 11);

      // Vertical gridlines
      ctx.strokeStyle = T.gridLine;
      ctx.lineWidth = 1.0;
      p.ticks.forEach((tv) => {
        const gx = toX(tv);
        ctx.beginPath(); ctx.moveTo(gx, ry); ctx.lineTo(gx, ry + rh); ctx.stroke();
      });

      // Horizontal row band dividers
      for (let i = 1; i < nRows; i++) {
        const gy = ry + i * rowStep;
        ctx.beginPath(); ctx.moveTo(rx, gy); ctx.lineTo(rx + rw, gy); ctx.stroke();
      }

      // Vertical zero dotted reference line
      const xZero = toX(0);
      ctx.strokeStyle = T.inkSoft;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([2.5, 4.5]);
      ctx.beginPath(); ctx.moveTo(xZero, ry); ctx.lineTo(xZero, ry + rh); ctx.stroke();
      ctx.setLineDash([]);

      // L-shaped axes (left + bottom)
      ctx.strokeStyle = T.axis || T.muted;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx, ry + rh);
      ctx.lineTo(rx + rw, ry + rh);
      ctx.stroke();

      // X ticks & label
      ctx.font = `500 15.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      p.ticks.forEach((tv) => {
        const tx = toX(tv);
        ctx.beginPath(); ctx.moveTo(tx, ry + rh); ctx.lineTo(tx, ry + rh + 5); ctx.stroke();
        ctx.fillText(p.fmt(tv), tx, ry + rh + 9);
      });
      ctx.font = `500 17px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.fillText(p.xLabel, rx + rw * 0.5, ry + rh + 33);
      ctx.restore();

      // Draw each economy row's 3 stacked intervals
      const drawInterval = (d, yPos, col, shape) => {
        if (!d) return;
        const xMed = toX(d.med);
        const xLo = toX(lerp(d.med, d.lo, prog));
        const xHi = toX(lerp(d.med, d.hi, prog));
        const x25 = toX(lerp(d.med, d.q25, prog));
        const x75 = toX(lerp(d.med, d.q75, prog));
        ctx.save();
        // Thin P10–P90 whisker
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(xLo, yPos); ctx.lineTo(xHi, yPos); ctx.stroke();
        // Thick IQR bar (P25–P75)
        ctx.lineWidth = 8.0;
        ctx.beginPath(); ctx.moveTo(x25, yPos); ctx.lineTo(x75, yPos); ctx.stroke();
        ctx.restore();
        drawMarker(xMed, yPos, shape, col);
      };

      rows.forEach((row, idx) => {
        const cy = rowY(idx);
        if (pIdx === 0) {
          // Shared y-axis tick & right-aligned economy label
          ctx.save();
          ctx.strokeStyle = T.axis || T.muted;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(rx - 5, cy); ctx.lineTo(rx, cy); ctx.stroke();
          ctx.font = `500 16.8px ${FONT}`;
          ctx.fillStyle = T.ink;
          ctx.textAlign = "right";
          ctx.textBaseline = "middle";
          ctx.fillText(row.label, rx - 12, cy);
          ctx.restore();

          drawInterval(row.clean.n30,    cy - 12, cN30,  "sq");
          drawInterval(row.clean.n160,   cy,      cN160, "fcirc");
          drawInterval(row.clean.qsm160, cy + 12, cQsm,  "tri");
        } else {
          drawInterval(row.noisy.n30,  cy - 12, cN30,  "sq");
          drawInterval(row.noisy.n80,  cy,      cN80,  "ocirc");
          drawInterval(row.noisy.n160, cy + 12, cN160, "fcirc");
        }
      });
    });

    // Interactive row tooltips spanning both panels
    rows.forEach((row, idx) => {
      const cy = rowY(idx);
      const c160 = row.clean.n160, q160 = row.clean.qsm160, n30 = row.noisy.n30, n160 = row.noisy.n160;
      api.addHitRect(
        [44, cy - rowStep * 0.48, 1504, rowStep * 0.96],
        `<b>${row.label}</b>`
          + `Clean Emp (N=160): med <strong>${c160.med.toFixed(4)}</strong> [IQR ${c160.q25.toFixed(4)} to ${c160.q75.toFixed(4)}]<br>`
          + `Clean CES QSM (N=160): med <strong>${q160.med.toFixed(4)}</strong> [IQR ${q160.q25.toFixed(4)} to ${q160.q75.toFixed(4)}]<br>`
          + `Noisy Emp IQR: N=30 <strong>${(n30.q75 - n30.q25).toFixed(3)}</strong> → N=160 <strong>${(n160.q75 - n160.q25).toFixed(3)} lp</strong>`
      );
    });
  }

  /* ========================================================================
     14. SPATIAL RAMSEY OPTIMAL-TAX WATERFALL (Slide 37, Eq. 6.1)
     ======================================================================== */
  function drawRamseyWaterfall(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const RT = window.BCN_CHARTS && window.BCN_CHARTS.ramseyTax;
    if (!RT) return;
    const rect = [648, 154, 896, 536];

    drawTitleText(ctx, "Spatial Ramsey decomposition of optimal tourist tax (% of producer price)", rect[0] + 72, rect[1] - 10, T, "left", 19.5);
    const ax = api.drawAxes(rect, {
      xRange: [-0.6, 4.6],
      yRange: [0, 42],
      xLabel: "Spatial Ramsey decomposition term",
      yLabel: "Ad valorem tax rate (%)",
      xTicks: [
        { v: 0, label: "Own tariff" },
        { v: 1, label: "Own welfare" },
        { v: 2, label: "Redirected base" },
        { v: 3, label: "Other welfare" },
        { v: 4, label: "Optimal rate" },
      ],
      yTicks: [0, 10, 20, 30, 40],
      pad: { left: 68, right: 20, top: 20, bottom: 52 },
    });

    // Statutory Barcelona hotel stay tax benchmark (8.2%)
    const [sx0, syStat] = ax.toPx(-0.6, RT.statutoryHotelPct);
    const [sx1] = ax.toPx(4.6, RT.statutoryHotelPct);
    ctx.save();
    ctx.setLineDash([6, 4]); ctx.strokeStyle = T.amber; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(sx0, syStat); ctx.lineTo(sx1, syStat); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    let running = 0;
    RT.steps.forEach((st, idx) => {
      const lo = st.kind === "total" ? 0 : Math.min(running, running + st.val);
      const hi = st.kind === "total" ? st.val : Math.max(running, running + st.val);
      if (st.kind !== "total") running += st.val;

      const [bx, yTop] = ax.toPx(idx, hi * progress);
      const [, yBot] = ax.toPx(idx, lo * progress);
      const w = 94;
      const col = st.kind === "total" ? T.blue : (st.kind === "neg" ? T.red : T.teal);

      ctx.save();
      api.roundedRectPath(ctx, bx - w / 2, yTop, w, Math.max(4, yBot - yTop), 4);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.font = `700 16.5px ${MONO}`;
      ctx.fillStyle = col;
      ctx.textAlign = "center";
      const valStr = st.kind === "total" ? `${st.val.toFixed(1)}%` : `${st.val >= 0 ? "+" : ""}${st.val.toFixed(1)}%`;
      ctx.fillText(valStr, bx, yTop - 10);
      ctx.restore();

      const tips = [
        "Inverse own-destination GE elasticity markup 1/(E_jj − 1): +24.3 pp.",
        "Own resident welfare offset: taxing tourists lowers local earnings (partially offset by lower living costs): −13.8 pp.",
        "Within-city tourist substitution to other Barcelona destinations preserves tax revenue elsewhere: +18.9 pp.",
        "Redirected tourists also raise resident earnings in competing Barcelona destinations: +5.9 pp.",
        "Total optimal rate = 35.3% at producer prices (26% tax-inclusive), generating +1.14%–1.17% welfare gain (99.5% captured by uniform tax).",
      ];
      api.addHitRect([bx - w / 2, yTop - 22, w, (yBot - yTop) + 26], `<b>${st.label.replace("\n", " ")}: ${valStr}</b>${tips[idx]}`);
    });
    api.drawScreenLabel("Barcelona reform stay fee (~8.2% on €180 room)", [ax.toPx(2.0, 0)[0], syStat + 24], {
      align: "center", size: 15, weight: "700", color: T.amber, pill: true,
    });
  }

  /* ========================================================================
     15. LEVEL ANCHOR CROSSING-LINES DIAGRAM (Slide 24)
     ======================================================================== */
  function drawLevelAnchor(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rect = [648, 154, 896, 536];

    drawTitleText(ctx, "Matching resident income growth to local factor payments (July 2018)", rect[0] + 74, rect[1] - 10, T, "left", 19.5);
    const ax = api.drawAxes(rect, {
      xRange: [-0.62, 0.28],
      yRange: [4.38, 5.28],
      xLabel: "Common income shift c (log points)",
      yLabel: "Barcelona July aggregate (log points)",
      xTicks: [
        { v: -0.6,  label: "−0.6" },
        { v: -0.4,  label: "−0.4" },
        { v: -0.22, label: "−0.22" },
        { v: 0,     label: "0" },
        { v: 0.2,   label: "+0.2" },
      ],
      yTicks: [4.5, 4.74, 4.96, 5.2],
      pad: { left: 74, right: 24, top: 20, bottom: 52 },
    });

    // Line 1: Resident income growth = 4.96 + 1.0 * c (blue)
    const incPts = [ax.toPx(-0.60, 4.96 - 0.60), ax.toPx(0.26, 4.96 + 0.26)];
    api.drawCurve(incPts, { color: T.blue, width: 3.2, progress });
    api.drawScreenLabel("Resident income growth (slope = 1.00)", ax.toPx(0.25, 5.24), {
      align: "right", size: 16, weight: "700", color: T.blue,
    });

    // Line 2: Local factor payments = 4.81 + 0.32 * c (amber/teal)
    const facPts = [ax.toPx(-0.60, 4.81 + 0.32 * -0.60), ax.toPx(0.26, 4.81 + 0.32 * 0.26)];
    api.drawCurve(facPts, { color: T.amber, width: 3.2, progress });
    api.drawScreenLabel("Local factor payments (slope ϑ = 0.32)", ax.toPx(0.25, 4.74), {
      align: "right", size: 16, weight: "700", color: T.amber,
    });

    // Vertical gap bracket at c = 0: ψ = 0.15 (between 4.81 and 4.96)
    const [xZ, yInc0] = ax.toPx(0, 4.96);
    const [, yFac0] = ax.toPx(0, 4.81);
    ctx.save();
    ctx.strokeStyle = T.red;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(xZ, yFac0); ctx.lineTo(xZ, yInc0);
    ctx.moveTo(xZ - 7, yFac0); ctx.lineTo(xZ + 7, yFac0);
    ctx.moveTo(xZ - 7, yInc0); ctx.lineTo(xZ + 7, yInc0);
    ctx.stroke();
    ctx.restore();
    api.drawScreenLabel("ψ = +0.15 lp (p = 0.93)", [xZ + 12, (yFac0 + yInc0) * 0.5 + 4], {
      align: "left", size: 15.2, weight: "700", color: T.red, pill: true,
    });

    // Dashed projection lines to intersection (-0.22, 4.74)
    const [xStar, yStar] = ax.toPx(-0.22, 4.74);
    const [xAxisL, yAxisB] = ax.toPx(-0.62, 4.38);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = T.muted;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(xStar, yAxisB); ctx.lineTo(xStar, yStar);
    ctx.moveTo(xAxisL, yStar); ctx.lineTo(xStar, yStar);
    ctx.stroke();
    ctx.setLineDash([]);

    // Intersection marker
    ctx.beginPath();
    ctx.arc(xStar, yStar, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = T.ink;
    ctx.fill();
    ctx.strokeStyle = T.bg;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    api.drawScreenLabel("Crossing: ĉ = −0.22 ⇒ Income = 4.74 lp", [xStar - 10, yStar - 24], {
      align: "right", size: 15.5, weight: "700", color: T.ink, pill: true,
    });

    // Interactive hover targets on c=0 gap and c=-0.22 crossing
    api.addHitScreenCircle([xStar, yStar], 18,
      `<b>Factor-Balance Fixed Point</b>Common shift ĉ = <strong>−0.22 log points</strong> (SE 2.42, p = 0.929)<br>Resident income growth = Local factor payments = <strong>4.74 lp</strong><br>Mean welfare = <strong>+1.73 lp</strong> (fixed-κ SE = 0.09 lp)`
    );
    api.addHitRect([xZ - 16, yInc0 - 10, 32, yFac0 - yInc0 + 20],
      `<b>Unanchored Account Gap (c = 0)</b>Bilateral card income: <strong>4.96 lp</strong> vs. Factor payments: <strong>4.81 lp</strong><br>Difference ψ = <strong>+0.15 pp</strong> (statistically zero, p = 0.929)`
    );
  }

  /* ========================================================================
     16. FACT 1: NATIVE TOURIST DENSITY CHOROPLETH + 2x LANDMARKS + 16 ORIGINS
         (Slide 18 — Exact Native Twin of V27 Fig 2 & Warwick Density Map)
     ======================================================================== */
  function drawFact1(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const data = window.BCN_TRACTS;
    const seasons = (window.BCN_CHARTS && window.BCN_CHARTS.originSeasons) || [];
    if (!data) return;

    const view = state.fact1View || "density";
    const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

    function drawSeasonCurves(rect) {
      drawTitleText(ctx, "Seasonal spending by origin (Jan = 1)", rect[0] + 64, rect[1] - 10, T, "left", 18.5);
      const ax = api.drawAxes(rect, {
        xRange: [1, 12.6],
        yRange: [0.6, 3.8],
        xLabel: "Calendar month (2017–2019 pooled)",
        yLabel: "Index (Jan = 1)",
        xTicks: [{ v: 1, label: "Jan" }, { v: 3, label: "Mar" }, { v: 5, label: "May" }, { v: 7, label: "Jul" }, { v: 9, label: "Sep" }, { v: 11, label: "Nov" }],
        yTicks: [1, 2, 3],
        pad: { left: 64, right: 26, top: 14, bottom: 50 },
      });

      // Reference Jan = 1 dashed line
      const [x0, y1] = ax.toPx(1, 1);
      const [x1] = ax.toPx(12.2, 1);
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); ctx.restore();

      const focus = {
        "Northern EU": { col: T.blue,  w: 2.8, lblMo: 7,  dy: -14, dx: 4, align: "left" },
        "France":      { col: T.teal,  w: 2.8, lblMo: 8,  dy: -12, dx: 8, align: "left" },
        "US & Canada": { col: T.amber, w: 2.6, lblMo: 9,  dy: 16,  dx: 6, align: "left" },
        "Spain":       { col: T.red,   w: 3.0, lblMo: 8,  dy: 18,  dx: 0, align: "center" },
      };

      // Faint background lines for the other 12 origin groups
      seasons.forEach((o) => {
        if (focus[o.name]) return;
        const pts = o.idx.map((v, m) => ax.toPx(m + 1, clamp(v, 0.65, 3.75)));
        api.drawCurve(pts, { color: T.muted, width: 1.2, alpha: api.isDark ? 0.28 : 0.26, progress });
      });

      // Highlighted focal origin groups
      seasons.forEach((o) => {
        const f = focus[o.name];
        if (!f) return;
        const pts = o.idx.map((v, m) => ax.toPx(m + 1, clamp(v, 0.65, 3.75)));
        api.drawCurve(pts, { color: f.col, width: f.w, progress });
        const pkIdx = f.lblMo - 1;
        const pt = pts[pkIdx];
        ctx.save(); ctx.beginPath(); ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
        ctx.fillStyle = f.col; ctx.fill(); ctx.restore();
        api.drawScreenLabel(o.name, pt, { dx: f.dx, dy: f.dy, align: f.align, size: 15, weight: "700", color: f.col, pill: true });
        pts.forEach((p, m) => {
          api.addHitScreenCircle(p, 9, `<b>${o.name} — Month ${months[m]} (${m + 1})</b>Spending index (Jan = 1): <strong>${o.idx[m].toFixed(2)}×</strong><br>Share of annual group spend: <strong>${o.sharePct[m].toFixed(1)}%</strong>`);
        });
      });
    }

    if (view === "heatmap") {
      // View 2: Seasonal Index Curves + 16-Origin Monthly Share Heatmap
      drawSeasonCurves([56, 144, 676, 526]);

      const hRect = [772, 144, 772, 526];
      drawTitleText(ctx, "Monthly spending shares across 16 origins (dot = peak month)", hRect[0] + 166, hRect[1] - 10, T, "left", 18.5);
      const gx = hRect[0] + 168;
      const gy = hRect[1] + 22;
      const gw = hRect[2] - 182;
      const gh = hRect[3] - 66;
      const cellW = gw / 12;
      const cellH = gh / Math.max(1, seasons.length);
      const heatPal = api.isDark ? PAL_INC_DARK : PAL_INC_LIGHT;

      seasons.forEach((o, row) => {
        const y0 = gy + row * cellH;
        ctx.save();
        ctx.font = `500 15px ${FONT}`;
        ctx.fillStyle = ["Spain", "France", "Northern EU", "US & Canada"].includes(o.name) ? T.ink : T.inkSoft;
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(o.name, gx - 10, y0 + cellH * 0.5);
        ctx.restore();

        o.sharePct.forEach((sh, col) => {
          const x0 = gx + col * cellW;
          const fill = rampColor(sh, [4.0, 6.5, 9.0, 11.5, 14.5], heatPal);
          ctx.save();
          ctx.fillStyle = fill;
          ctx.fillRect(x0 + 1, y0 + 1, cellW - 2, cellH - 2);
          if (col + 1 === o.peakMo) {
            ctx.beginPath();
            ctx.arc(x0 + cellW * 0.5, y0 + cellH * 0.5, 3.8, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff"; ctx.fill();
            ctx.strokeStyle = T.ink; ctx.lineWidth = 1.1; ctx.stroke();
          }
          ctx.restore();
          api.addHitRect([x0, y0, cellW, cellH], `<b>${o.name} · Month ${col + 1}</b>Monthly share: <strong>${sh.toFixed(1)}%</strong>${col + 1 === o.peakMo ? " <strong>(Peak)</strong>" : ""}<br>Index vs. Jan: <strong>${o.idx[col].toFixed(2)}×</strong>`);
        });
      });

      // Month x-axis labels
      months.forEach((ml, col) => {
        ctx.save();
        ctx.font = `600 15px ${FONT}`; ctx.fillStyle = T.muted; ctx.textAlign = "center";
        ctx.fillText(ml, gx + (col + 0.5) * cellW, gy + gh + 18);
        ctx.restore();
      });
      return;
    }

    // View 1 (Default): Exact SEA_25min bq_data_map_detail__tourist_sites twin:
    //   Big full Barcelona Magma map + Big 2× City-Center Landmark Zoom + Right Discrete Decile Legend
    const yearlyBreaks = [0.5, 1.3, 2.8, 5.0, 9.2, 15.1, 28.1, 51.6, 118.0];
    const magma10 = [
      [12, 10, 38], [43, 17, 94], [87, 21, 126], [131, 38, 129], [174, 53, 123],
      [214, 73, 106], [242, 106, 91], [252, 151, 104], [253, 198, 138], [252, 244, 182],
    ];
    const colorDensity = (t) => {
      const yr = ((t.tx && t.tx[5]) || 0) * 12;
      let bin = 0;
      while (bin < yearlyBreaks.length && yr > yearlyBreaks[bin]) bin++;
      const rgb = magma10[clamp(bin, 0, magma10.length - 1)];
      return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    };
    const tipDensity = (t) => {
      const barri = data.barris[t.b] || "Barcelona";
      const distri = data.distris[t.d] || "";
      const densMo = (t.tx && t.tx[5]) || 0;
      const totM = (t.tx && t.tx[4]) || 0;
      return `<b>${barri} <span class="tt-muted">(${distri})</span></b>Yearly tourist density: <strong>€${(densMo * 12).toFixed(1)} / m²</strong><br>Annual tourist spending: <strong>€${totM.toFixed(2)}M</strong>`;
    };

    const rectMap = [52, 142, 578, 520];
    const rectZoom = [652, 142, 600, 520];
    const centerBox = [2.136, 41.366, 2.202, 41.414];

    const cMain = drawBcnChoropleth(api, rectMap, colorDensity, { alpha: clamp(0.35 + 0.65 * progress, 0, 1), tooltipFn: tipDensity });
    if (cMain) {
      const [x0, y0] = cMain.proj(centerBox[0], centerBox[3]);
      const [x1, y1] = cMain.proj(centerBox[2], centerBox[1]);
      ctx.save();
      ctx.strokeStyle = api.isDark ? "rgba(255,255,255,0.82)" : "rgba(15,23,42,0.75)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
    }

    drawTitleText(ctx, "City center (2×)", rectZoom[0] + rectZoom[2] * 0.5, rectZoom[1] - 10, T, "center", 19);
    const cZoom = drawBcnChoropleth(api, rectZoom, colorDensity, {
      bbox: centerBox, frame: true, alpha: clamp(0.35 + 0.65 * progress, 0, 1), tooltipFn: tipDensity,
    });
    if (cZoom) {
      const labelCfg = {
        "Sagrada Família": { dx: 10,  dy: -16, align: "left" },
        "Casa Batlló":     { dx: -12, dy: -12, align: "right" },
        "La Rambla":       { dx: -12, dy: 4,   align: "right" },
        "Glòries":         { dx: 12,  dy: 6,   align: "left" },
        "Maremagnum":      { dx: 12,  dy: 14,  align: "left" },
      };
      (data.refPins || []).forEach((rp) => {
        const [px, py] = cZoom.proj(rp.lon, rp.lat);
        const col = rp.kind === "mall" ? "#f59e0b" : "#3b82f6";
        ctx.save();
        ctx.beginPath(); ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.0; ctx.stroke();
        ctx.restore();
        const cfg = labelCfg[rp.name] || { dx: 10, dy: -8, align: "left" };
        api.drawScreenLabel(rp.name, [px, py], { dx: cfg.dx, dy: cfg.dy, align: cfg.align, size: 15, weight: "700", color: T.ink, pill: true });
      });
    }

    // Crisp right vertical discrete decile legend (exact Barcelona tract deciles)
    const legX = 1280, legY = 178;
    const binLabels = [
      "0 – 0.5", "0.5 – 1.3", "1.3 – 2.8", "2.8 – 5.0", "5.0 – 9.2",
      "9.2 – 15.1", "15.1 – 28.1", "28.1 – 51.6", "51.6 – 118", "118 – 1,901",
    ];
    ctx.save();
    ctx.font = `600 17px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Yearly tourist spending", legX, legY);
    ctx.font = `500 15.5px ${FONT}`;
    ctx.fillStyle = T.inkSoft;
    ctx.fillText("(EUR / sq. m)", legX, legY + 22);

    binLabels.forEach((lbl, i) => {
      const sy = legY + 58 + i * 31;
      const rgb = magma10[i];
      ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      ctx.fillRect(legX, sy, 24, 22);
      ctx.strokeStyle = T.hairline || T.gridLine;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(legX, sy, 24, 22);
      ctx.font = `500 15.5px ${MONO}`;
      ctx.fillStyle = T.ink;
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, legX + 34, sy + 11.5);
    });

    // Landmark pin legend beneath swatches
    const pinY = legY + 58 + binLabels.length * 31 + 22;
    [
      { col: "#f59e0b", lbl: "Shopping mall" },
      { col: "#3b82f6", lbl: "Tourist site" },
    ].forEach((p, i) => {
      const py = pinY + i * 30;
      ctx.beginPath(); ctx.arc(legX + 12, py, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = p.col; ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.font = `500 16px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textBaseline = "middle";
      ctx.fillText(p.lbl, legX + 34, py + 1);
    });
    ctx.restore();
  }

  /* ========================================================================
     17. NATIVE V27 FIGURE 7: 12-SPECIFICATION FOREST PLOT + AMENITY CDFs
         (Slide 31 — Exact Native Twin of sensitivity_amenities.pdf)
     ======================================================================== */
  function drawSensitivityAmenities(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.sensitivityForest) || [];
    const cdfs = (window.BCN_CHARTS && window.BCN_CHARTS.amenityCdfs) || {};
    if (!rows.length) return;

    const rectL = [56, 140, 746, 526];
    const rectR = [830, 140, 714, 526];

    // Panel (a): 12-row Specification Sensitivity Forest Plot
    drawTitleText(ctx, "(a) Mean July welfare across 12 specs & 15 2SLS designs", rectL[0] + 252, rectL[1] - 10, T, "left", 18.5);
    const axL = api.drawAxes(rectL, {
      xRange: [-0.25, 3.15],
      yRange: [-0.7, rows.length - 0.1],
      xLabel: "Mean welfare change (log points)",
      xTicks: [0, 1, 2, 3],
      yTicks: [],
      pad: { left: 252, right: 20, top: 36, bottom: 52 },
    });

    // Zero line + dotted 1.73 benchmark
    const [xz, yTop] = axL.toPx(0, rows.length - 0.1);
    const [, yBot] = axL.toPx(0, -0.7);
    const [x173] = axL.toPx(1.73, 0);
    ctx.save();
    ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(xz, yTop); ctx.lineTo(xz, yBot); ctx.stroke();
    ctx.setLineDash([3, 4]); ctx.strokeStyle = T.blue; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(x173, yTop); ctx.lineTo(x173, yBot); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Top mini legend inside Panel (a)
    ctx.save();
    const lgX = rectL[0] + 264, lgY = rectL[1] + 13;
    ctx.beginPath(); ctx.arc(lgX, lgY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = T.blue; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.font = `600 14.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("Main price shares", lgX + 12, lgY);
    const lgX2 = lgX + 174;
    ctx.fillStyle = T.bg; ctx.fillRect(lgX2 - 5, lgY - 5, 10, 10);
    ctx.strokeStyle = T.red; ctx.lineWidth = 2.2; ctx.strokeRect(lgX2 - 5, lgY - 5, 10, 10);
    ctx.fillStyle = T.ink; ctx.fillText("Re-estimated price shares", lgX2 + 12, lgY);
    ctx.restore();

    rows.forEach((r, idx) => {
      const yIdx = rows.length - 1 - idx;
      const [, py] = axL.toPx(0, yIdx);
      const [xAxis] = axL.toPx(-0.25, yIdx);

      // Subtle group separator hairlines after row 4 & row 7
      if (idx === 5 || idx === 8) {
        const [, sepY] = axL.toPx(0, yIdx + 0.5);
        ctx.save(); ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(xAxis, sepY); ctx.lineTo(rectL[0] + rectL[2] - 20, sepY); ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.font = `${idx === 0 ? "700" : "500"} 15.2px ${FONT}`;
      ctx.fillStyle = idx === 0 ? T.blue : T.ink;
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(r.label, xAxis - 10, py);

      // Re-estimated price shares (red range + square, slightly offset +3px if colliding)
      if (r.refit != null) {
        const [rxLo] = axL.toPx(r.refitLo, yIdx);
        const [rxHi] = axL.toPx(r.refitHi, yIdx);
        const [rx] = axL.toPx(r.refit * progress, yIdx);
        const ry = py + 3;
        if (rxHi - rxLo > 3) {
          ctx.strokeStyle = T.red; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(rxLo, ry); ctx.lineTo(rxHi, ry); ctx.stroke();
        }
        ctx.fillStyle = T.bg; ctx.fillRect(rx - 5, ry - 5, 10, 10);
        ctx.strokeStyle = T.red; ctx.lineWidth = 2.2; ctx.strokeRect(rx - 5, ry - 5, 10, 10);
      }

      // Main price shares (blue range + open circle)
      const [mxLo] = axL.toPx(r.mainLo, yIdx);
      const [mxHi] = axL.toPx(r.mainHi, yIdx);
      const [mx] = axL.toPx(r.main * progress, yIdx);
      const my = r.refit != null ? py - 3 : py;
      if (mxHi - mxLo > 3) {
        ctx.strokeStyle = T.blue; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(mxLo, my); ctx.lineTo(mxHi, my); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(mx, my, 5.8, 0, Math.PI * 2);
      ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = T.blue; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();

      const mainTxt = r.mainLo !== r.mainHi ? `${r.mainLo.toFixed(2)}–${r.mainHi.toFixed(2)} (med ${r.main.toFixed(2)})` : `${r.main.toFixed(2)}`;
      const refTxt = r.refit != null
        ? (r.refitLo !== r.refitHi ? `<br>Re-estimated κ: <strong>${r.refitLo.toFixed(2)}–${r.refitHi.toFixed(2)} lp</strong>` : `<br>Re-estimated κ: <strong>${r.refit.toFixed(2)} lp</strong>`)
        : "";
      api.addHitRect([rectL[0], py - 15, rectL[2], 30], `<b>${r.label}</b>Main price shares: <strong>${mainTxt} lp</strong>${refTxt}<span class="tt-sep"></span><span class="tt-muted">${r.note}</span>`);
    });

    // Panel (b): Amenity-Adjusted Welfare Distributions (Exact Population-Weighted CDFs)
    drawTitleText(ctx, "(b) Amenity-adjusted welfare CDFs (inverted CES costs)", rectR[0] + 72, rectR[1] - 10, T, "left", 18.5);
    const axR = api.drawAxes(rectR, {
      xRange: [-3.5, 12.2],
      yRange: [0, 104],
      xLabel: "Origin welfare change (log points)",
      yLabel: "Cumulative resident population (%)",
      xTicks: [-2.5, 0, 2.5, 5, 7.5, 10],
      yTicks: [0, 25, 50, 75, 100],
      pad: { left: 72, right: 20, top: 18, bottom: 52 },
    });

    const [rzX, rzTop] = axR.toPx(0, 104);
    const [, rzBot] = axR.toPx(0, 0);
    ctx.save(); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(rzX, rzTop); ctx.lineTo(rzX, rzBot); ctx.stroke(); ctx.restore();

    const curves = [
      { key: "producer", lbl: "Producer prices (mean = +1.73)", col: T.ink,   dash: [],          w: 3.0 },
      { key: "sig35",    lbl: "CES cost, σ = 3.5 (mean = +2.58)", col: T.blue,  dash: [8, 5],      w: 2.8 },
      { key: "sig82",    lbl: "CES cost, σ = 8.2 (mean = +4.01)", col: T.teal,  dash: [3, 4],      w: 2.8 },
      { key: "sig20",    lbl: "CES cost, σ = 2.0 (mean = −0.58)", col: T.red,   dash: [9, 4, 2, 4], w: 2.8 },
    ];
    curves.forEach((c, ci) => {
      const obj = cdfs[c.key];
      if (!obj || !obj.pts) return;
      const pts = obj.pts.map(([xv, yv]) => axR.toPx(clamp(xv, -3.45, 12.1), yv));
      api.drawCurve(pts, { color: c.col, width: c.w, dash: c.dash, progress });
      // Hover sample knots
      for (let k = 0; k < obj.pts.length; k += 5) {
        const [xv, yv] = obj.pts[k];
        api.addHitScreenCircle(pts[k], 10, `<b>${c.lbl}</b>Welfare ≤ <strong>${xv >= 0 ? "+" : ""}${xv.toFixed(2)} lp</strong>: ${yv.toFixed(0)}% of residents<br>Share with positive gain: <strong>${obj.share_pos.toFixed(1)}%</strong>`);
      }

      // Clean legend block bottom-right
      const lx = rectR[0] + rectR[2] - 332;
      const ly = rectR[1] + rectR[3] - 160 + ci * 28;
      ctx.save();
      ctx.strokeStyle = c.col; ctx.lineWidth = 2.8; ctx.setLineDash(c.dash);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 26, ly); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `${ci === 0 ? "700" : "500"} 15px ${FONT}`;
      ctx.fillStyle = c.col; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(c.lbl, lx + 34, ly);
      ctx.restore();
    });
  }

  /* ========================================================================
     18. NATIVE V27 FIGURE 8: 3-PANEL EMPIRICAL VS. NONLINEAR QSM COMPARISON
         (Slide 33 — Exact Native Twin of qsm_comparison.pdf)
     ======================================================================== */
  function drawQsmCompare(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const Q = window.BCN_CHARTS && window.BCN_CHARTS.qsmCompare;
    if (!Q || !Q.welfare) return;

    const view = state.qsmView || "both";
    const showFixed = view !== "mobile";
    const showMobile = view !== "fixed";

    const specs = [
      { key: "income",  title: "(a) Origin income (lp)",       range: [1.5, 13.8], ticks: [4, 7, 10, 13] },
      { key: "cost",    title: "(b) Origin living costs (lp)", range: [1.1, 7.6],  ticks: [2, 4, 6] },
      { key: "welfare", title: "(c) Origin welfare (lp)",      range: [-0.2, 6.2], ticks: [0, 2, 4, 6] },
    ];
    const colFix = T.blue;
    const colMob = T.teal;

    // Centered top legend matching SEA_25min qsm_comparison.pdf
    ctx.save();
    const ly = 124;
    ctx.font = `600 16.5px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    // Fixed workplaces circle
    ctx.beginPath(); ctx.arc(572, ly, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = colFix; ctx.fill();
    ctx.fillStyle = T.ink;
    ctx.fillText("Fixed workplaces", 585, ly + 1);
    // Fréchet workplaces triangle
    ctx.beginPath();
    ctx.moveTo(770, ly - 6); ctx.lineTo(775.8, ly + 4.8); ctx.lineTo(764.2, ly + 4.8); ctx.closePath();
    ctx.fillStyle = T.bg; ctx.fill();
    ctx.strokeStyle = colMob; ctx.lineWidth = 2.1; ctx.stroke();
    ctx.fillStyle = T.ink;
    ctx.fillText("Fréchet workplaces (ε = 3.3)", 785, ly + 1);
    ctx.restore();

    specs.forEach((sp, pi) => {
      const panelW = 474;
      const gap = 33;
      const rect = [56 + pi * (panelW + gap), 168, panelW, 492];
      const P = Q[sp.key];
      drawTitleText(ctx, sp.title, rect[0] + (pi === 0 ? 68 : 50), rect[1] - 10, T, "left", 19);
      const ax = api.drawAxes(rect, {
        xRange: sp.range,
        yRange: sp.range,
        xLabel: "Nonlinear QSM (log points)",
        yLabel: pi === 0 ? "Empirical response (log points)" : "",
        xTicks: sp.ticks,
        yTicks: sp.ticks,
        pad: { left: pi === 0 ? 68 : 50, right: 16, top: 14, bottom: 52 },
      });

      // 45-degree dashed equality line
      api.drawCurve([ax.toPx(sp.range[0], sp.range[0]), ax.toPx(sp.range[1], sp.range[1])], {
        color: T.muted, width: 1.5, dash: [6, 5], alpha: 0.72,
      });

      // Faint 260-tract scatter cloud
      ctx.save();
      if (showFixed) {
        ctx.fillStyle = colFix; ctx.globalAlpha = api.isDark ? 0.22 : 0.16;
        (P.cloudFixed || []).forEach(([x, y]) => {
          if (x < sp.range[0] || x > sp.range[1] || y < sp.range[0] || y > sp.range[1]) return;
          const [px, py] = ax.toPx(x, y);
          ctx.beginPath(); ctx.arc(px, py, 2.3, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (showMobile && !showFixed) {
        ctx.fillStyle = colMob; ctx.globalAlpha = api.isDark ? 0.26 : 0.20;
        (P.cloudMobile || []).forEach(([x, y]) => {
          if (x < sp.range[0] || x > sp.range[1] || y < sp.range[0] || y > sp.range[1]) return;
          const [px, py] = ax.toPx(x, y);
          ctx.beginPath(); ctx.arc(px, py, 2.3, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.restore();

      // OLS regression lines
      const drawFit = (st, col, dash) => {
        const x0 = sp.range[0], x1 = sp.range[1];
        const y0 = st.icpt + st.slope * x0, y1 = st.icpt + st.slope * x1;
        // Clip line cleanly to plot box
        const pts = [];
        for (let k = 0; k <= 30; k++) {
          const xv = lerp(x0, x1, k / 30);
          const yv = st.icpt + st.slope * xv;
          if (yv >= sp.range[0] && yv <= sp.range[1]) pts.push(ax.toPx(xv, yv));
        }
        if (pts.length >= 2) api.drawCurve(pts, { color: col, width: 2.4, dash, progress });
      };
      if (showFixed) drawFit(P.fixedStats, colFix, []);
      if (showMobile) drawFit(P.mobileStats, colMob, [3, 4]);

      // 20 equal-population bins + P10-P90 whiskers
      if (showFixed) {
        (P.fixedBins || []).forEach((b) => {
          const [px, py] = ax.toPx(b.x, b.y);
          const [, yLo] = ax.toPx(b.x, clamp(b.p10, sp.range[0], sp.range[1]));
          const [, yHi] = ax.toPx(b.x, clamp(b.p90, sp.range[0], sp.range[1]));
          ctx.save();
          ctx.strokeStyle = colFix; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.55;
          ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
          ctx.globalAlpha = clamp(0.25 + 0.75 * progress, 0, 1);
          ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = colFix; ctx.fill();
          ctx.strokeStyle = T.bg; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.restore();
          api.addHitScreenCircle([px, py], 10, `<b>${sp.title} · Bin ${b.b}/20 (Fixed)</b>Nonlinear QSM: <strong>${b.x.toFixed(2)} lp</strong><br>Empirical: <strong>${b.y.toFixed(2)} lp</strong> [P10–P90: ${b.p10.toFixed(2)}–${b.p90.toFixed(2)}]`);
        });
      }

      if (showMobile) {
        (P.mobileBins || []).forEach((b) => {
          const [px, py] = ax.toPx(b.x, b.y);
          const [, yLo] = ax.toPx(b.x, clamp(b.p10, sp.range[0], sp.range[1]));
          const [, yHi] = ax.toPx(b.x, clamp(b.p90, sp.range[0], sp.range[1]));
          ctx.save();
          ctx.strokeStyle = colMob; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
          ctx.globalAlpha = clamp(0.25 + 0.75 * progress, 0, 1);
          ctx.beginPath();
          ctx.moveTo(px, py - 6.2); ctx.lineTo(px + 5.6, py + 4.8); ctx.lineTo(px - 5.6, py + 4.8); ctx.closePath();
          ctx.fillStyle = T.bg; ctx.fill();
          ctx.strokeStyle = colMob; ctx.lineWidth = 2.0; ctx.stroke();
          ctx.restore();
          api.addHitScreenCircle([px, py], 10, `<b>${sp.title} · Bin ${b.b}/20 (Mobile ε=3.3)</b>Nonlinear QSM: <strong>${b.x.toFixed(2)} lp</strong><br>Empirical: <strong>${b.y.toFixed(2)} lp</strong> [P10–P90: ${b.p10.toFixed(2)}–${b.p90.toFixed(2)}]`);
        });
      }

      // Crisp upper-left correlation badge
      const bx = rect[0] + (pi === 0 ? 78 : 60);
      const by = rect[1] + 22;
      ctx.save();
      api.roundedRectPath(ctx, bx, by, 266, showFixed && showMobile ? 56 : 32, 4);
      ctx.fillStyle = T.pillFill; ctx.fill();
      ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1; ctx.stroke();
      ctx.font = `700 14.5px ${MONO}`; ctx.textAlign = "left";
      if (showFixed) {
        ctx.fillStyle = colFix;
        ctx.fillText(`● Fixed:  r=${P.fixedStats.r.toFixed(3)} · β=${P.fixedStats.slope.toFixed(2)}`, bx + 10, by + 20);
      }
      if (showMobile) {
        ctx.fillStyle = colMob;
        ctx.fillText(`△ Mobile: r=${P.mobileStats.r.toFixed(3)} · β=${P.mobileStats.slope.toFixed(2)}`, bx + 10, by + (showFixed ? 44 : 20));
      }
      ctx.restore();
    });
  }

  /* ========================================================================
     19. NATIVE V27 FIGURE 9: OPTIMAL LOCAL TAX ATLAS + SCATTER + GLOBAL BENCHMARK
         (Slide 38 — Exact Native Twin of empirical_tax_maps + global_tourist_taxes)
     ======================================================================== */
  function drawTaxAtlas(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const data = window.BCN_TRACTS;
    const globalTaxes = (window.BCN_CHARTS && window.BCN_CHARTS.globalTaxes) || [];
    if (!data) return;

    const view = state.taxView || "maps";

    // View 2: Native 13-city Global Stay Taxes horizontal range & 4-star dot chart
    if (view === "global") {
      const rect = [56, 140, 1488, 526];
      drawTitleText(ctx, "Effective overnight stay tax (% of €180 double room): Barcelona vs. peer cities", rect[0] + 292, rect[1] - 10, T, "left", 19.5);
      const ax = api.drawAxes(rect, {
        xRange: [0, 38],
        yRange: [-0.6, globalTaxes.length - 0.4],
        xLabel: "Effective ad valorem tax rate (% of €180 room / producer-price tourist spending)",
        xTicks: [0, 5, 10, 15, 20, 25, 30, 35],
        yTicks: [],
        pad: { left: 292, right: 34, top: 18, bottom: 52 },
      });

      // Optimal broad tourist tax reference band (~35%)
      const [x35, yTop] = ax.toPx(35.2, globalTaxes.length - 0.4);
      const [, yBot] = ax.toPx(35.2, -0.6);
      ctx.save();
      ctx.setLineDash([6, 4]); ctx.strokeStyle = T.blue; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x35, yTop); ctx.lineTo(x35, yBot); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      api.drawScreenLabel("Optimal broad tax ≈ 35% (equal rebate)", [x35 - 10, yTop + 28], {
        align: "right", size: 15.5, weight: "700", color: T.blue, pill: true,
      });

      globalTaxes.forEach((g, idx) => {
        const yIdx = globalTaxes.length - 1 - idx;
        const isBcn = g.regime === "Barcelona";
        const col = isBcn ? T.red : (g.regime.includes("ad valorem") ? T.blue : T.teal);
        const [xLo, py] = ax.toPx(g.lo * progress, yIdx);
        const [xHi] = ax.toPx(g.hi * progress, yIdx);
        const [xPt] = ax.toPx(g.rate * progress, yIdx);
        const [x0] = ax.toPx(0, yIdx);

        ctx.save();
        ctx.font = `${isBcn ? "700" : "500"} 16px ${FONT}`;
        ctx.fillStyle = isBcn ? T.red : T.ink;
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(g.city, x0 - 12, py);

        // Min-max statutory range bar
        if (xHi - xLo > 3) {
          ctx.strokeStyle = col; ctx.lineWidth = 4.0; ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.moveTo(xLo, py); ctx.lineTo(xHi, py); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        // Subtle stem from 0 to 4-star rate
        ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.25;
        ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(xPt, py); ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.beginPath(); ctx.arc(xPt, py, isBcn ? 7.2 : 5.8, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = T.bg; ctx.lineWidth = 1.8; ctx.stroke();

        ctx.font = `${isBcn ? "700" : "500"} 15px ${MONO}`;
        ctx.fillStyle = isBcn ? T.red : T.inkSoft;
        ctx.textAlign = "left";
        ctx.fillText(`${g.rate.toFixed(1)}%  (${g.label})`, Math.max(xPt, xHi) + 10, py);
        ctx.restore();

        api.addHitRect([rect[0], py - 15, rect[2], 30], `<b>${g.city} (${g.country})</b>4-star €180 room effective rate: <strong>${g.rate.toFixed(2)}%</strong><br>Range across tiers: <strong>${g.lo.toFixed(1)}%–${g.hi.toFixed(1)}%</strong><br>Statutory schedule: ${g.label}`);
      });
      return;
    }

    // View 1 (Maps & Alignment) or View 3 (Fixed vs. Mobile Nonlinear QSM)
    const isMobCmp = view === "mobile_tax";
    const palTax = api.isDark ? PAL_TAX_DARK : PAL_TAX;
    const taxColor = (val) => {
      if (val == null || val <= 0) return api.isDark ? "#1e293b" : "#e5e7eb";
      return rampColor(val, [20, 29, 35, 42, 52], palTax);
    };

    const idxA = isMobCmp ? 2 : 0; // Fixed NL or Empirical
    const idxB = isMobCmp ? 3 : 1; // Mobile NL or QSM Zero-Tax Index
    const lblA = isMobCmp ? "(a) Nonlinear QSM: Fixed workplaces (35.3%)" : "(a) Empirical local tax index (35.4% uniform)";
    const lblB = isMobCmp ? "(b) Nonlinear QSM: Mobile ε = 3.3 (35.1%)" : "(b) QSM local tax index (35.2% uniform)";

    const tipTax = (t) => {
      const barri = data.barris[t.b] || "Barcelona";
      const distri = data.distris[t.d] || "";
      const tx = t.tx || [];
      return `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
        + `Empirical index: <strong>${tx[0] != null ? tx[0].toFixed(1) + "%" : "—"}</strong> · QSM index: <strong>${tx[1] != null ? tx[1].toFixed(1) + "%" : "—"}</strong><br>`
        + `Nonlinear QSM: Fixed <strong>${tx[2] != null ? tx[2].toFixed(1) + "%" : "—"}</strong> · Mobile <strong>${tx[3] != null ? tx[3].toFixed(1) + "%" : "—"}</strong><br>`
        + `<span class="tt-muted">Annual tourist spending: €${(tx[4] || 0).toFixed(2)}M</span>`;
    };

    const rectMapA = [56, 146, 456, 456];
    const rectMapB = [534, 146, 456, 456];
    const rectScat = [1018, 146, 526, 456];

    drawTitleText(ctx, lblA, rectMapA[0] + rectMapA[2] * 0.5, rectMapA[1] - 10, T, "center", 17.5);
    drawBcnChoropleth(api, rectMapA, (t) => taxColor(t.tx && t.tx[idxA]), { alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tipTax });

    drawTitleText(ctx, lblB, rectMapB[0] + rectMapB[2] * 0.5, rectMapB[1] - 10, T, "center", 17.5);
    drawBcnChoropleth(api, rectMapB, (t) => taxColor(t.tx && t.tx[idxB]), { alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tipTax });

    // Shared colorbar under maps (a) & (b)
    const cbX = 180, cbW = 686, cbY = 618, cbH = 13;
    ctx.save();
    const grad = ctx.createLinearGradient(cbX, 0, cbX + cbW, 0);
    palTax.forEach((rgb, i) => grad.addColorStop(i / (palTax.length - 1), `rgb(${rgb.join(",")})`));
    api.roundedRectPath(ctx, cbX, cbY, cbW, cbH, 3);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = `500 14px ${MONO}`; ctx.fillStyle = T.muted;
    ctx.textAlign = "left";   ctx.fillText("20%", cbX, cbY + 29);
    ctx.textAlign = "center"; ctx.fillText("35% (uniform optimum)", cbX + cbW * 0.5, cbY + 29);
    ctx.textAlign = "right";  ctx.fillText("52%+ (producer-price base)", cbX + cbW, cbY + 29);
    ctx.restore();

    // Panel (c): Live Spatial Alignment Bubble Scatter
    const ts = data.taxStats || { spearman: 0.719, weightedPearson: 0.893 };
    const scatTitle = isMobCmp
      ? "(c) Fixed vs. Mobile nonlinear QSM (r = 0.985)"
      : `(c) Spatial alignment (wt. r = ${ts.weightedPearson.toFixed(2)}, rank ${ts.spearman.toFixed(2)})`;
    drawTitleText(ctx, scatTitle, rectScat[0] + 64, rectScat[1] - 10, T, "left", 17.5);

    const axS = api.drawAxes(rectScat, {
      xRange: [22, 54],
      yRange: [22, 54],
      xLabel: isMobCmp ? "QSM Mobile optimal rate (%)" : "QSM local tax index (%)",
      yLabel: isMobCmp ? "QSM Fixed optimal rate (%)" : "Empirical local tax index (%)",
      xTicks: [25, 35, 45, 55],
      yTicks: [25, 35, 45, 55],
      pad: { left: 60, right: 16, top: 14, bottom: 48 },
    });

    api.drawCurve([axS.toPx(22, 22), axS.toPx(54, 54)], { color: T.muted, width: 1.5, dash: [6, 4], alpha: 0.75 });

    // Sort smallest-to-largest tourist spending so big hubs render crisply on top
    const activeT = data.tracts
      .filter((t) => t.tx && t.tx[idxA] != null && t.tx[idxB] != null && t.tx[idxA] >= 18 && t.tx[idxB] >= 18)
      .sort((a, b) => (a.tx[4] || 0) - (b.tx[4] || 0));

    activeT.forEach((t) => {
      const xv = clamp(t.tx[idxB], 22.3, 53.7);
      const yv = clamp(t.tx[idxA], 22.3, 53.7);
      const [px, py] = axS.toPx(xv, yv);
      const spend = t.tx[4] || 0;
      const rad = clamp(2.1 + Math.sqrt(spend) * 0.82, 2.2, 11.5);
      const isHub = spend > 18;
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fillStyle = isHub ? T.amber : T.blue;
      ctx.globalAlpha = isHub ? 0.72 : (api.isDark ? 0.36 : 0.28);
      ctx.fill();
      if (isHub) { ctx.strokeStyle = T.bg; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.9; ctx.stroke(); }
      ctx.restore();
      if (spend > 5 || rad > 4.2) {
        api.addHitScreenCircle([px, py], Math.max(8, rad + 2), tipTax(t));
      }
    });

    // Bottom compact summary ribbon
    ctx.save();
    api.roundedRectPath(ctx, 1018, 612, 526, 56, 5);
    ctx.fillStyle = T.pillFill; ctx.fill();
    ctx.strokeStyle = T.borderStrong || T.gridLine; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.font = `700 15px ${FONT}`; ctx.fillStyle = T.blue; ctx.textAlign = "left";
    ctx.fillText("Uniform ~35% captures 99.5% of place-specific gain", 1032, 634);
    ctx.font = `500 12.8px ${MONO}`; ctx.fillStyle = T.inkSoft;
    ctx.fillText("Emp: 35.4% (+1.14%) · Fix: 35.2% (+1.14%) · Mob: 35.1% (+1.17%)", 1032, 656);
    ctx.restore();
  }

  /* ========================================================================
     20. POLITICAL ECONOMY: 4-PANEL STATED PREFERENCES VS. OPTIMAL TAXES
         (Slide 38 — Exact Native Twin of SEA_25min / V27 tax_preferences.pdf)
     ======================================================================== */
  function drawTaxPreferences(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const TP = window.BCN_CHARTS && window.BCN_CHARTS.taxPreferences;
    if (!TP || !TP.areas || !TP.areas.length) return;

    const areas = TP.areas;
    const st = TP.stats || {};
    const prog = clamp(progress, 0, 1);

    const colBlue = api.isDark ? "#60a5fa" : "#1565a8";
    const colGreen = api.isDark ? "#34d399" : "#1a8a52";
    const colRed = api.isDark ? "#f87171" : "#b93829";

    const fitLine = (xs, ys) => {
      const n = xs.length;
      const mx = xs.reduce((a, b) => a + b, 0) / n;
      const my = ys.reduce((a, b) => a + b, 0) / n;
      let num = 0, den = 0;
      for (let i = 0; i < n; i++) {
        num += (xs[i] - mx) * (ys[i] - my);
        den += (xs[i] - mx) * (xs[i] - mx);
      }
      const slope = den > 0 ? num / den : 0;
      const icpt = my - slope * mx;
      return { icpt, slope };
    };

    const drawClippedLine = (ax, x0, x1, fn, opts) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const xv = lerp(x0, x1, k / 24);
        const yv = fn(xv);
        pts.push(ax.toPx(xv, yv));
      }
      api.drawCurve(pts, opts);
    };

    const panelW = 360;
    const gap = 22;
    const topY = 148;
    const panelH = 496;
    const rects = [0, 1, 2, 3].map((i) => [44 + i * (panelW + gap), topY, panelW, panelH]);

    const areaTip = (a) =>
      `<b>${a.name} (${a.id})</b>`
      + `Prefer less tourism (2018): <strong>${a.opp.toFixed(1)}%</strong> (pred: ${a.pred.toFixed(1)}%)<br>`
      + `Optimal tax τ*: Fixed <strong>${a.tau_fix.toFixed(1)}%</strong> · Mobile <strong>${a.tau_mob.toFixed(1)}%</strong><br>`
      + `Ramsey forces: Tariff <strong>+${a.markup.toFixed(1)}%</strong> · Income prot. <strong>+${a.prot.toFixed(1)}%</strong><br>`
      + `Tax living-cost relief: <strong>${a.relief.toFixed(2)} lp</strong>`;

    // ----- Panel (a): Optimal tax rate (τ_j*) -----
    {
      const r = rects[0];
      drawTitleText(ctx, "(a) Optimal tax rate (τ*)", r[0] + r[2] * 0.54, r[1] - 10, T, "center", 17.5);
      const ax = api.drawAxes(r, {
        xRange: [4, 58], yRange: [19, 53],
        xLabel: "Prefer less tourism locally (%)",
        yLabel: "Optimal tourist tax (%)",
        xTicks: [10, 20, 30, 40, 50],
        yTicks: [20, 25, 30, 35, 40, 45, 50],
        pad: { left: 58, right: 12, top: 14, bottom: 50 },
      });

      const oppArr = areas.map((a) => a.opp);
      const lfFix = fitLine(oppArr, areas.map((a) => a.tau_fix));
      const lfMob = fitLine(oppArr, areas.map((a) => a.tau_mob));
      drawClippedLine(ax, 5.5, 56.5, (x) => lfFix.icpt + lfFix.slope * x, { color: colBlue, width: 2.2, progress: prog });
      drawClippedLine(ax, 5.5, 56.5, (x) => lfMob.icpt + lfMob.slope * x, { color: colGreen, width: 2.0, dash: [5, 4], progress: prog });

      areas.forEach((a) => {
        // Fixed (blue hollow circle + vertical P10-P90 whisker)
        const [px, py] = ax.toPx(a.opp, a.tau_fix);
        const [, yLo] = ax.toPx(a.opp, clamp(a.tau_fix_p10, 19.2, 52.8));
        const [, yHi] = ax.toPx(a.opp, clamp(a.tau_fix_p90, 19.2, 52.8));
        ctx.save();
        ctx.strokeStyle = colBlue; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(px, py, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = colBlue; ctx.lineWidth = 2.0; ctx.stroke();

        // Mobile (green hollow triangle, nudged +0.9 in x)
        const [mx, my] = ax.toPx(a.opp + 0.9, a.tau_mob);
        const [, myLo] = ax.toPx(a.opp + 0.9, clamp(a.tau_mob_p10, 19.2, 52.8));
        const [, myHi] = ax.toPx(a.opp + 0.9, clamp(a.tau_mob_p90, 19.2, 52.8));
        ctx.strokeStyle = colGreen; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(mx, myLo); ctx.lineTo(mx, myHi); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.moveTo(mx, my - 5.4); ctx.lineTo(mx + 4.8, my + 4.2); ctx.lineTo(mx - 4.8, my + 4.2); ctx.closePath();
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = colGreen; ctx.lineWidth = 1.9; ctx.stroke();
        ctx.restore();
        api.addHitScreenCircle([px, py], 10, areaTip(a));
      });

      // Top-right inline legend
      const lx = r[0] + 154, ly = r[1] + 34;
      ctx.save();
      ctx.font = `600 14.5px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.beginPath(); ctx.arc(lx, ly, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colBlue; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = T.ink; ctx.fillText(`Fixed (r = ${(st.r_fix ?? -0.25).toFixed(2)})`, lx + 12, ly + 1);

      ctx.beginPath(); ctx.moveTo(lx, ly + 22 - 5); ctx.lineTo(lx + 4.6, ly + 22 + 4); ctx.lineTo(lx - 4.6, ly + 22 + 4); ctx.closePath();
      ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colGreen; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = T.ink; ctx.fillText(`Mobile (r = ${(st.r_mob ?? -0.24).toFixed(2)})`, lx + 12, ly + 23);
      ctx.restore();
    }

    // ----- Panel (b): Offsetting Ramsey forces -----
    {
      const r = rects[1];
      drawTitleText(ctx, "(b) Offsetting Ramsey forces", r[0] + r[2] * 0.54, r[1] - 10, T, "center", 17.5);
      const ax = api.drawAxes(r, {
        xRange: [4, 58], yRange: [-1, 44],
        xLabel: "Prefer less tourism locally (%)",
        yLabel: "Local Ramsey component (%)",
        xTicks: [10, 20, 30, 40, 50],
        yTicks: [0, 10, 20, 30, 40],
        pad: { left: 58, right: 12, top: 14, bottom: 50 },
      });

      const oppArr = areas.map((a) => a.opp);
      const lfMk = fitLine(oppArr, areas.map((a) => a.markup));
      const lfPr = fitLine(oppArr, areas.map((a) => a.prot));
      drawClippedLine(ax, 5.5, 56.5, (x) => lfMk.icpt + lfMk.slope * x, { color: colBlue, width: 2.2, progress: prog });
      drawClippedLine(ax, 5.5, 56.5, (x) => lfPr.icpt + lfPr.slope * x, { color: colRed, width: 2.2, dash: [6, 4], progress: prog });

      areas.forEach((a) => {
        const [px, py] = ax.toPx(a.opp, a.markup);
        const [, yLo] = ax.toPx(a.opp, clamp(a.markup_p10, -0.5, 43.5));
        const [, yHi] = ax.toPx(a.opp, clamp(a.markup_p90, -0.5, 43.5));
        ctx.save();
        ctx.strokeStyle = colBlue; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(px, py, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colBlue; ctx.lineWidth = 2.0; ctx.stroke();

        const [rx, ry] = ax.toPx(a.opp + 0.6, a.prot);
        const [, rLo] = ax.toPx(a.opp + 0.6, clamp(a.prot_p10, -0.5, 43.5));
        const [, rHi] = ax.toPx(a.opp + 0.6, clamp(a.prot_p90, -0.5, 43.5));
        ctx.strokeStyle = colRed; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(rx, rLo); ctx.lineTo(rx, rHi); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = T.bg; ctx.fillRect(rx - 4.4, ry - 4.4, 8.8, 8.8);
        ctx.strokeStyle = colRed; ctx.lineWidth = 2.0; ctx.strokeRect(rx - 4.4, ry - 4.4, 8.8, 8.8);
        ctx.restore();
        api.addHitScreenCircle([px, py], 10, areaTip(a));
        api.addHitScreenCircle([rx, ry], 10, areaTip(a));
      });

      const lx = r[0] + 74, ly = r[1] + 34;
      ctx.save();
      ctx.font = `600 14px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.beginPath(); ctx.arc(lx, ly, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colBlue; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = T.ink; ctx.fillText(`Own tariff (r = +${(st.r_markup ?? 0.78).toFixed(2)})`, lx + 11, ly + 1);

      ctx.fillStyle = T.bg; ctx.fillRect(lx - 4.2, ly + 22 - 4.2, 8.4, 8.4);
      ctx.strokeStyle = colRed; ctx.lineWidth = 2; ctx.strokeRect(lx - 4.2, ly + 22 - 4.2, 8.4, 8.4);
      ctx.fillStyle = T.ink; ctx.fillText(`Income protection (r = +${(st.r_prot ?? 0.80).toFixed(2)})`, lx + 11, ly + 23);
      ctx.restore();
    }

    // ----- Panel (c): Tax living-cost relief -----
    {
      const r = rects[2];
      drawTitleText(ctx, "(c) Tax living-cost relief", r[0] + r[2] * 0.54, r[1] - 10, T, "center", 17.5);
      const ax = api.drawAxes(r, {
        xRange: [4, 58], yRange: [0.9, 6.2],
        xLabel: "Prefer less tourism locally (%)",
        yLabel: "Living-cost relief (log points)",
        xTicks: [10, 20, 30, 40, 50],
        yTicks: [1, 2, 3, 4, 5, 6],
        pad: { left: 56, right: 12, top: 14, bottom: 50 },
      });

      const oppArr = areas.map((a) => a.opp);
      const lfRel = fitLine(oppArr, areas.map((a) => a.relief));
      drawClippedLine(ax, 5.5, 56.5, (x) => lfRel.icpt + lfRel.slope * x, { color: colBlue, width: 2.3, progress: prog });

      const cLabels = {
        "Barri Gòtic":  { dx: -6,  dy: -16, align: "right" },
        "Ribera":       { dx: 0,   dy: -22, align: "center" },
        "Raval":        { dx: -10, dy: -6,  align: "right" },
        "Barceloneta":  { dx: -4,  dy: 22,  align: "center" },
        "Poblenou":     { dx: 8,   dy: 4,   align: "left" },
        "Sant Andreu":  { dx: 10,  dy: -4,  align: "left" },
        "Nou Barris":   { dx: 10,  dy: 14,  align: "left" },
      };

      areas.forEach((a) => {
        const [px, py] = ax.toPx(a.opp, a.relief);
        const [, yLo] = ax.toPx(a.opp, clamp(a.relief_p10, 0.95, 6.15));
        const [, yHi] = ax.toPx(a.opp, clamp(a.relief_p90, 0.95, 6.15));
        ctx.save();
        ctx.strokeStyle = colBlue; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colBlue; ctx.lineWidth = 2.1; ctx.stroke();
        ctx.restore();

        if (cLabels[a.name]) {
          const cfg = cLabels[a.name];
          api.drawScreenLabel(a.name, [px, py], { dx: cfg.dx, dy: cfg.dy, align: cfg.align, size: 13.5, weight: "600", color: T.ink, pill: false });
        }
        api.addHitScreenCircle([px, py], 10, areaTip(a));
      });

      ctx.save();
      ctx.font = `600 14.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left";
      ctx.fillText(`r = +${(st.r_relief ?? 0.86).toFixed(2)} (p < 0.001)`, r[0] + 68, r[1] + 42);
      ctx.fillText(`R² = ${(st.r2_relief ?? 0.73).toFixed(2)}, ρ = +${(st.rho_relief ?? 0.87).toFixed(2)}`, r[0] + 68, r[1] + 64);
      ctx.restore();
    }

    // ----- Panel (d): Fundamentals prediction -----
    {
      const r = rects[3];
      drawTitleText(ctx, "(d) Fundamentals prediction", r[0] + r[2] * 0.54, r[1] - 10, T, "center", 17.5);
      const ax = api.drawAxes(r, {
        xRange: [2, 58], yRange: [2, 58],
        xLabel: "Predicted prefer less tourism (%)",
        yLabel: "Observed prefer less tourism (%)",
        xTicks: [10, 20, 30, 40, 50],
        yTicks: [10, 20, 30, 40, 50],
        pad: { left: 56, right: 12, top: 14, bottom: 50 },
      });

      // 45-degree dashed equality line
      api.drawCurve([ax.toPx(2, 2), ax.toPx(58, 58)], { color: T.muted, width: 1.6, dash: [6, 5], alpha: 0.8 });

      const dLabels = {
        "Barri Gòtic":  { dx: -10, dy: 0,   align: "right" },
        "Barceloneta":  { dx: -10, dy: -4,  align: "right" },
        "Ribera":       { dx: 10,  dy: 2,   align: "left" },
        "Poblenou":     { dx: 10,  dy: -10, align: "left" },
        "Raval":        { dx: 10,  dy: 2,   align: "left" },
        "Nou Barris":   { dx: -2,  dy: -17, align: "left" },
        "Sant Andreu":  { dx: 12,  dy: 17,  align: "left" },
      };

      areas.forEach((a) => {
        const [px, py] = ax.toPx(a.pred, a.opp);
        ctx.save();
        ctx.beginPath(); ctx.arc(px, py, 5.0, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = colBlue; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.restore();

        if (dLabels[a.name]) {
          const cfg = dLabels[a.name];
          api.drawScreenLabel(a.name, [px, py], { dx: cfg.dx, dy: cfg.dy, align: cfg.align, size: 13.5, weight: "600", color: T.ink, pill: false });
        }
        api.addHitScreenCircle([px, py], 10, areaTip(a));
      });

      ctx.save();
      ctx.font = `600 14.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left";
      ctx.fillText("Cost relief + log rent:", r[0] + 68, r[1] + 42);
      ctx.fillText(`R² = ${(st.r2_pred ?? 0.77).toFixed(2)} (r = +${(st.r_pred ?? 0.88).toFixed(2)})`, r[0] + 68, r[1] + 62);
      ctx.fillText(`LOO R² = ${(st.loo_r2 ?? 0.70).toFixed(2)}`, r[0] + 68, r[1] + 82);
      ctx.restore();
    }
  }

  /* ========================================================================
     DISPATCHER
     ======================================================================== */
  function cameraFor() {
    return null; // All Barcelona maps and plots render directly in crisp screen coordinates
  }

  function draw(api, state, ctxObj) {
    if (!state || !state.mode) return;
    switch (state.mode) {
      case "tourism_scale":         return drawTourismScale(api, state, ctxObj);
      case "budget_rotation":       return drawBudgetRotation(api, state, ctxObj);
      case "supply_curvature":      return drawSupplyCurvature(api, state, ctxObj);
      case "percolation_loop":      return drawPercolationLoop(api, state, ctxObj);
      case "spatial_cov":           return drawSpatialCov(api, state, ctxObj);
      case "fact1_native":          return drawFact1(api, state, ctxObj);
      case "horizons_validation":   return drawHorizons(api, state, ctxObj);
      case "sector_kappas":         return drawSectorKappas(api, state, ctxObj);
      case "level_anchor":          return drawLevelAnchor(api, state, ctxObj);
      case "bcn_map":               return drawBcnMap(api, state, ctxObj);
      case "histograms_live":       return drawHistograms(api, state, ctxObj);
      case "deciles_bar":           return drawDeciles(api, state, ctxObj);
      case "survey_20":             return drawSurvey20(api, state, ctxObj);
      case "sensitivity_amenities": return drawSensitivityAmenities(api, state, ctxObj);
      case "qsm_compare":           return drawQsmCompare(api, state, ctxObj);
      case "le_chatelier_bounds":   return drawLeChatelierBounds(api, state, ctxObj);
      case "mc_convergence":        return drawMonteCarlo(api, state, ctxObj);
      case "ramsey_waterfall":      return drawRamseyWaterfall(api, state, ctxObj);
      case "tax_atlas":             return drawTaxAtlas(api, state, ctxObj);
      case "tax_preferences":       return drawTaxPreferences(api, state, ctxObj);
      default: return;
    }
  }

  function needsContinuousFrame(state) {
    return !!(state && state.mode === "percolation_loop");
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw, needsContinuousFrame };
})();
