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
  const SECTOR_COLS_LIGHT = ["#b22c2c", "#3333b2", "#b45309", "#007a72", "#6b21a8"];
  const SECTOR_COLS_DARK  = ["#f87171", "#8ea2ff", "#fbbf24", "#2dd4bf", "#c084fc"];

  // Precomputed projected screen cache for Barcelona 1,051 tracts per rect key
  let tractProjCache = { key: null, items: [], proj: null };

  function getTractProjections(rect) {
    const data = window.BCN_TRACTS;
    if (!data || !data.tracts) return null;
    const key = rect.join(",");
    if (tractProjCache.key === key) return tractProjCache;

    const [rx, ry, rw, rh] = rect;
    const [minLon, minLat, maxLon, maxLat] = data.bbox;
    const cosLat = Math.cos(((minLat + maxLat) * 0.5 * Math.PI) / 180);
    const padX = 18;
    const padY = 14;
    const spanX = (maxLon - minLon) * cosLat;
    const spanY = maxLat - minLat;
    const scale = Math.min((rw - 2 * padX) / spanX, (rh - 2 * padY) / spanY);
    const drawW = spanX * scale;
    const drawH = spanY * scale;
    const offX = rx + (rw - drawW) * 0.5;
    const offY = ry + (rh - drawH) * 0.5;

    const proj = (lon, lat) => [
      offX + (lon - minLon) * cosLat * scale,
      offY + (maxLat - lat) * scale,
    ];

    const items = data.tracts.map((t) => {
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
      const rad = clamp(Math.max(maxX - minX, maxY - minY) * 0.42, 4.5, 16);
      return { t, path, cx, cy, rad };
    });

    tractProjCache = { key, items, proj };
    return tractProjCache;
  }

  function drawTitleText(ctx, text, x, y, T, align = "left", size = 18) {
    ctx.save();
    ctx.font = `600 ${size}px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSubText(ctx, text, x, y, T, align = "left", size = 14) {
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
    const hA = state.pivotH != null ? state.pivotH : 1.55;
    const hB = Math.max(0.15, 2.0 - hA);
    const dp = (state.pivotDp != null ? state.pivotDp : 0.14) * (state.stage === 1 ? 0 : 1) * progress;

    // Initial symmetric consumption (c0 = 1, m0 = 1) at p0 = 1, Q0 = 1 (so total income v0 = 2)
    // U(c, m) = ln(c) + m  => MRS = 1/c = p => c*(p) = 1/p, m*(p) = v(p) - 1
    // Budget line at price p1 = 1 + dp: m = m0 + (h_n * Q0 - c0) * dp - p1 * (c - c0)
    const p0 = 1.0;
    const p1 = p0 + dp;
    const c0 = 1.0;
    const m0 = 1.0;

    const panels = [
      { rect: [56, 178, 718, 412], title: "Resident A (high factor share)", h: hA, color: T.blue },
      { rect: [826, 178, 718, 412], title: "Resident B (low factor share)", h: hB, color: T.red },
    ];

    panels.forEach((P) => {
      const ev = (P.h - c0) * dp; // first-order EV = (h_n Q_0 - c_0) dp
      const exactEV = (P.h - c0) * dp + (dp - Math.log(p1)); // second-order convex gain!
      const isGain = ev >= -1e-6;
      const badgeCol = isGain ? T.blue : T.red;

      drawTitleText(ctx, `${P.title} · h = ${P.h.toFixed(2)}`, P.rect[0] + 74, P.rect[1] - 10, T, "left", 19);
      const ax = api.drawAxes(P.rect, {
        xRange: [0.35, 1.85],
        yRange: [0.35, 1.80],
        xLabel: "Local services consumption (c)",
        yLabel: "Outside good (m)",
        xTicks: [0.5, 1.0, 1.5],
        yTicks: [0.5, 1.0, 1.5],
        pad: { left: 74, right: 24, top: 18, bottom: 52 },
      });

      // Baseline budget line (slope -1 through (1,1))
      const b0Pts = [];
      for (let c = 0.40; c <= 1.72; c += 0.04) {
        const m = m0 - p0 * (c - c0);
        if (m >= 0.36 && m <= 1.78) b0Pts.push(ax.toPx(c, m));
      }
      api.drawCurve(b0Pts, { color: T.muted, width: 2.0, dash: [6, 5] });

      // Baseline indifference curve u0 = ln(1) + 1 = 1 => m = 1 - ln(c)
      const ic0Pts = [];
      for (let c = 0.45; c <= 1.78; c += 0.03) {
        const m = 1.0 - Math.log(c);
        if (m >= 0.36 && m <= 1.78) ic0Pts.push(ax.toPx(c, m));
      }
      api.drawCurve(ic0Pts, { color: T.inkSoft, width: 2.2 });

      // Rotated budget line around exposure pivot (c_piv = h_n, m_piv = 2 - h_n)
      if (dp > 0.002) {
        const b1Pts = [];
        for (let c = 0.40; c <= 1.75; c += 0.04) {
          const m = m0 + (P.h - c0) * dp - p1 * (c - c0);
          if (m >= 0.36 && m <= 1.78) b1Pts.push(ax.toPx(c, m));
        }
        api.drawCurve(b1Pts, { color: badgeCol, width: 2.8 });

        // New indifference curve u1 = ln(1/p1) + m1_opt
        const c1 = 1.0 / p1;
        const m1 = m0 + (P.h - c0) * dp - p1 * (c1 - c0);
        const u1 = Math.log(c1) + m1;
        const ic1Pts = [];
        for (let c = 0.45; c <= 1.78; c += 0.03) {
          const m = u1 - Math.log(c);
          if (m >= 0.36 && m <= 1.78) ic1Pts.push(ax.toPx(c, m));
        }
        api.drawCurve(ic1Pts, { color: badgeCol, width: 2.2, dash: [4, 4], alpha: 0.85 });

        // Vertical EV gap arrow at c = c0 = 1.0
        const [xC0, yM0] = ax.toPx(c0, m0);
        const [, yMnew] = ax.toPx(c0, m0 + ev);
        ctx.save();
        ctx.strokeStyle = badgeCol;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(xC0, yM0);
        ctx.lineTo(xC0, yMnew);
        ctx.stroke();
        ctx.restore();

        // New optimum dot
        const pt1 = ax.toPx(c1, m1);
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt1[0], pt1[1], 6, 0, Math.PI * 2);
        ctx.fillStyle = badgeCol;
        ctx.fill();
        ctx.strokeStyle = T.bg;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Red exposure pivot (h_n, 2 - h_n) if inside plot bounds
      const pivC = clamp(P.h, 0.38, 1.80);
      const pivM = clamp(2.0 - P.h, 0.38, 1.75);
      const pivPx = ax.toPx(pivC, pivM);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pivPx[0], pivPx[1], 7, 0, Math.PI * 2);
      ctx.fillStyle = T.red;
      ctx.fill();
      ctx.strokeStyle = T.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      api.drawScreenLabel("Exposure pivot", pivPx, {
        dx: P.h > 1.2 ? -12 : 12,
        dy: P.h > 1.2 ? -14 : -14,
        align: P.h > 1.2 ? "right" : "left",
        size: 13.5,
        weight: "600",
        color: T.red,
        pill: true,
      });

      // Baseline optimum dot (c0, m0)
      const pt0 = ax.toPx(c0, m0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt0[0], pt0[1], 6.5, 0, Math.PI * 2);
      ctx.fillStyle = T.ink;
      ctx.fill();
      ctx.strokeStyle = T.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      api.drawScreenLabel("E₀ (c₀, m₀)", pt0, { dx: 12, dy: 14, size: 13.5, weight: "600", color: T.ink });

      // Live readout box top-right of panel
      const bx = P.rect[0] + P.rect[2] - 252;
      const by = P.rect[1] + 24;
      ctx.save();
      api.roundedRectPath(ctx, bx, by, 232, 74, 5);
      ctx.fillStyle = T.pillFill;
      ctx.fill();
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.font = `700 15px ${FONT}`;
      ctx.fillStyle = badgeCol;
      ctx.textAlign = "left";
      ctx.fillText(`${isGain ? "Net seller · GAINS" : "Net buyer · LOSES"}`, bx + 12, by + 22);
      ctx.font = `500 13.8px ${MONO}`;
      ctx.fillStyle = T.ink;
      ctx.fillText(`1st-order EV: ${ev >= 0 ? "+" : ""}${(ev * 50).toFixed(2)} lp`, bx + 12, by + 44);
      ctx.fillStyle = T.muted;
      ctx.fillText(`Exact NL EV:  ${exactEV >= 0 ? "+" : ""}${(exactEV * 50).toFixed(2)} lp`, bx + 12, by + 63);
      ctx.restore();

      api.addHitRect(P.rect, `<b>${P.title} (h = ${P.h.toFixed(2)})</b>Price shock: +${(dp * 100).toFixed(0)}%<br>First-order EV = (h − c₀)·dp = <strong>${ev >= 0 ? "+" : ""}${(ev * 50).toFixed(2)} lp</strong><br>Exact nonlinear EV (+ substitution): <strong>${exactEV >= 0 ? "+" : ""}${(exactEV * 50).toFixed(2)} lp</strong>`);
    });
  }

  /* ========================================================================
     3. LIVE PRODUCER SUPPLY ELASTICITY & PRICE-SHARE SIMULATOR (Slide 11)
     ======================================================================== */
  function drawSupplyCurvature(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const eps = clamp(state.supplyEps != null ? state.supplyEps : 0.60, 0.18, 4.2);
    const kappa = 1.0 / (1.0 + eps);
    const dY = 0.28 * progress; // 28% sales expansion
    const dP = kappa * dY;
    const dQ = (1.0 - kappa) * dY;
    const q0 = 1.0, p0 = 1.0;
    const q1 = q0 * (1 + dQ);
    const p1 = p0 * (1 + dP);

    const rectL = [56, 174, 760, 420];
    const rectR = [856, 174, 688, 420];

    // Left panel: Supply-demand diagram with exact area decomposition
    drawTitleText(ctx, `Local market response (εˢ = ${eps.toFixed(2)} ⇒ κˢ = ${kappa.toFixed(2)})`, rectL[0] + 74, rectL[1] - 10, T, "left", 19);
    const ax = api.drawAxes(rectL, {
      xRange: [0.65, 1.50],
      yRange: [0.65, 1.50],
      xLabel: "Local output quantity (Q)",
      yLabel: "Producer price (p)",
      xTicks: [0.8, 1.0, 1.2, 1.4],
      yTicks: [0.8, 1.0, 1.2, 1.4],
      pad: { left: 74, right: 24, top: 16, bottom: 52 },
    });

    // Shaded area 1: Local-factor rent dG = Q0 * dp (Red/Blue highlight)
    const [x0, y0] = ax.toPx(q0, p0);
    const [x1, y1] = ax.toPx(q1, p1);
    const [xAx, yAx] = ax.toPx(0.65, 0.65);

    if (progress > 0.05) {
      // Price rectangle: local factor income gain dG = Q0 * dp
      ctx.save();
      ctx.fillStyle = T.shadeRed;
      ctx.fillRect(xAx, y1, x0 - xAx, y0 - y1);
      // Quantity rectangle: purchased inputs dz = p0 * dQ
      ctx.fillStyle = api.isDark ? "rgba(148,163,184,0.22)" : "rgba(100,116,139,0.16)";
      ctx.fillRect(x0, y0, x1 - x0, yAx - y0);
      ctx.restore();
    }

    // Supply curve: p = q^(1/eps)
    const supPts = [];
    for (let q = 0.72; q <= 1.46; q += 0.02) {
      const p = Math.pow(q, 1.0 / eps);
      if (p >= 0.66 && p <= 1.49) supPts.push(ax.toPx(q, p));
    }
    api.drawCurve(supPts, { color: T.ink, width: 2.8, label: "Supply S(εˢ)", labelDx: 6, labelDy: -10 });

    // Demand D0 (slope -1.2 through (1,1)) & D1 (through (q1, p1))
    const d0Pts = [], d1Pts = [];
    for (let q = 0.72; q <= 1.46; q += 0.03) {
      const pD0 = 1.0 - 1.2 * (q - 1.0);
      const pD1 = p1 - 1.2 * (q - q1);
      if (pD0 >= 0.67 && pD0 <= 1.48) d0Pts.push(ax.toPx(q, pD0));
      if (pD1 >= 0.67 && pD1 <= 1.48) d1Pts.push(ax.toPx(q, pD1));
    }
    api.drawCurve(d0Pts, { color: T.muted, width: 2.0, dash: [6, 5], label: "D₀", labelDx: 4, labelDy: 12 });
    api.drawCurve(d1Pts, { color: T.blue, width: 2.6, label: "D₁ (+tourists)", labelDx: 4, labelDy: -8 });

    // Dashed guide lines & E0 / E1 dots
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = T.muted;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xAx, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, yAx);
    ctx.moveTo(xAx, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, yAx);
    ctx.stroke();
    ctx.setLineDash([]);
    [[x0, y0, T.ink, "E₀"], [x1, y1, T.red, "E₁"]].forEach(([px, py, col, lbl]) => {
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = T.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      api.drawScreenLabel(lbl, [px, py], { dx: 10, dy: -12, size: 15, weight: "700", color: col });
    });
    ctx.restore();

    if (y0 - y1 > 18) {
      api.drawScreenLabel("Local factor rent ΔG = Q₀Δp", [(xAx + x0) * 0.5, (y0 + y1) * 0.5], {
        align: "center", size: 13.5, weight: "700", color: T.red,
      });
    }
    if (x1 - x0 > 38) {
      api.drawScreenLabel("Inputs Δz", [(x0 + x1) * 0.5, (y0 + yAx) * 0.5], {
        align: "center", size: 13.5, weight: "600", color: T.inkSoft,
      });
    }

    // Right panel: Stacked sales split + Barcelona 5-sector comparison bars
    drawTitleText(ctx, "Split of €100 marginal sales & Barcelona sectors", rectR[0], rectR[1] - 10, T, "left", 19);
    const bx = rectR[0] + 10;
    const bw = rectR[2] - 24;
    const by = rectR[1] + 24;

    // Big live stacked bar for current slider value
    const kW = bw * kappa;
    ctx.save();
    api.roundedRectPath(ctx, bx, by, bw, 58, 5);
    ctx.fillStyle = api.isDark ? "#2a3548" : "#dce2ec";
    ctx.fill();
    api.roundedRectPath(ctx, bx, by, Math.max(8, kW), 58, 5);
    ctx.fillStyle = T.red;
    ctx.fill();
    ctx.font = `700 17px ${FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (kW > 130) ctx.fillText(`Prices / Factor Income: €${(kappa * 100).toFixed(0)}`, bx + kW * 0.5, by + 29);
    if (bw - kW > 125) {
      ctx.fillStyle = T.ink;
      ctx.fillText(`Traded Inputs: €${((1 - kappa) * 100).toFixed(0)}`, bx + kW + (bw - kW) * 0.5, by + 29);
    }
    ctx.restore();

    // Five estimated Barcelona sectors (clickable to snap slider!)
    const secs = (window.BCN_CHARTS && window.BCN_CHARTS.sectorKappas) || [];
    drawSubText(ctx, "Click any Barcelona sector below to snap εˢ to its estimated value:", bx, by + 92, T, "left", 14.5);
    secs.forEach((s, idx) => {
      const sy = by + 114 + idx * 60;
      const isNear = Math.abs(eps - s.eps) < 0.06;
      const barLeft = bx + 205;
      const barSpan = bw - 275;
      const sw = barSpan * s.est;

      ctx.save();
      ctx.font = `${isNear ? "700" : "500"} 15.5px ${FONT}`;
      ctx.fillStyle = isNear ? T.blue : T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(s.label, barLeft - 14, sy + 16);

      api.roundedRectPath(ctx, barLeft, sy, barSpan, 30, 4);
      ctx.fillStyle = api.isDark ? "#1e293b" : "#eef2f7";
      ctx.fill();
      api.roundedRectPath(ctx, barLeft, sy, sw, 30, 4);
      ctx.fillStyle = isNear ? T.blue : (api.isDark ? "#d16b6b" : "#c65454");
      ctx.fill();

      ctx.font = `600 14.5px ${MONO}`;
      ctx.fillStyle = isNear ? T.blue : T.inkSoft;
      ctx.textAlign = "left";
      ctx.fillText(`κ=${s.est.toFixed(2)} (ε=${s.eps.toFixed(2)})`, barLeft + barSpan + 10, sy + 16);
      ctx.restore();

      api.addHitRect(
        [bx, sy - 4, bw, 38],
        `<b>${s.label}</b>Estimated price share κˢ = <strong>${s.est.toFixed(3)}</strong> (SE ${s.se.toFixed(3)})<br>Implied supply elasticity εˢ = <strong>${s.eps.toFixed(2)}</strong><br><span class="tt-muted">Click to snap diagram to this sector</span>`,
        () => api.updateInteractive({ supplyEps: s.eps })
      );
    });
  }

  /* ========================================================================
     4. LIVE ANIMATED TWO-NETWORK PERCOLATION LOOP (Slide 12)
        Supports both Barcelona (ρ(M)=0.245) & Warwick Center-vs-Periphery €50
     ======================================================================== */
  function drawPercolationLoop(api, state, { time, progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const maxR = state.percRound != null ? state.percRound : 3;
    const view = state.percView || "bcn";

    const rectL = [56, 174, 860, 418];
    const rectR = [956, 174, 588, 418];

    const drawBox = (cx, cy, w, h, title, sub, strokeCol, fillCol) => {
      ctx.save();
      api.roundedRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 8);
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.font = `700 16.5px ${FONT}`;
      ctx.fillStyle = strokeCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, cx, cy - 10);
      ctx.font = `500 13.5px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText(sub, cx, cy + 12);
      ctx.restore();
    };

    if (view === "toy") {
      // Warwick Center vs. Periphery €50 Numerical Example (κ^S = 0.6, λ_max(M) = 0.24)
      drawTitleText(ctx, "Center vs. Periphery: Follow €50 of Center tourist spending (κˢ = 0.6)", rectL[0] + 6, rectL[1] - 8, T, "left", 18.5);
      const yTop = rectL[1] + 72;
      const yMid = rectL[1] + 210;
      const yBot = rectL[1] + 340;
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
      api.drawScreenLabel("spend 40%", [(x3 + x4) * 0.5, yMid - 82], { align: "center", size: 12.5, weight: "600", color: T.red });
      api.drawScreenLabel("spend 40%", [(x3 + x4) * 0.5, yBot - 40], { align: "center", size: 12.5, weight: "600", color: T.red });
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

      api.drawScreenLabel("Key insight: Tourism shocks reach tracts that tourists never visit!", [rectL[0] + rectL[2] * 0.5, rectL[1] + 398], {
        align: "center", size: 15, weight: "700", color: T.red,
      });

      // Right panel: Total Exposures F^y and F^v across Center vs. Periphery (after (I−M)^-1)
      drawTitleText(ctx, "All rounds summed: λ_max(M) = 0.24 (2×2 city)", rectR[0] + 64, rectR[1] - 8, T, "left", 18.5);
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
    drawTitleText(ctx, "Two-network feedback loop (Barcelona ρ(M) = 0.245)", rectL[0] + 10, rectL[1] - 8, T, "left", 19);
    const cxT = rectL[0] + 108, cyT = rectL[1] + 205;
    const cxD = rectL[0] + 382, cyD = rectL[1] + 205;
    const cxR = rectL[0] + 710, cyR = rectL[1] + 205;
    const cyLeak = rectL[1] + 392;

    // Arrows
    api.drawArrow([cxT + 66, cyT], [cxD - 84, cyD], { color: T.amber, width: 4.0, headSize: 12 });
    api.drawScreenLabel("Direct shock d", [(cxT + cxD) * 0.5 - 8, cyT - 26], { align: "center", size: 15, weight: "700", color: T.amber });

    // Top arc: Destinations -> Residents (Gamma_v, blue)
    api.drawArrow([cxD + 72, cyD - 36], [cxR - 72, cyR - 36], {
      color: T.blue,
      width: maxR >= 1 ? 4.2 : 1.8,
      alpha: maxR >= 1 ? 1.0 : 0.25,
      curve: -78,
      headSize: 12,
    });
    api.drawScreenLabel("Earning links Γᵥ (work + ownership)", [(cxD + cxR) * 0.5, cyD - 118], {
      align: "center", size: 15.5, weight: "700", color: T.blue,
    });

    // Bottom arc: Residents -> Destinations (Omega_v, red)
    api.drawArrow([cxR - 72, cyR + 36], [cxD + 72, cyD + 36], {
      color: T.red,
      width: maxR >= 1 ? 4.2 : 1.8,
      alpha: maxR >= 1 ? 1.0 : 0.25,
      curve: -78,
      headSize: 12,
    });
    api.drawScreenLabel("Shopping links Ωᵛ (local card spending)", [(cxD + cxR) * 0.5, cyD + 118], {
      align: "center", size: 15.5, weight: "700", color: T.red,
    });

    // Leakage drain arrow downward
    api.drawArrow([(cxD + cxR) * 0.5, cyD + 132], [(cxD + cxR) * 0.5, cyLeak - 24], {
      color: T.muted, width: 2.2, dash: [5, 4], headSize: 9,
    });
    api.drawScreenLabel("Leakage (75.5%/round): traded inputs, housing, outside goods & nonresidents", [(cxD + cxR) * 0.5, cyLeak], {
      align: "center", size: 13.5, weight: "500", color: T.muted,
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

    drawBox(cxT, cyT, 128, 86, "Tourists", "€100 inflow", T.amber, api.isDark ? "#251c12" : "#fffbeb");
    drawBox(cxD, cyD, 162, 96, "Destinations i", "Sales yᵢ (1,053)", T.ink, T.pillFill);
    drawBox(cxR, cyR, 162, 96, "Residents n", "Income vₙ (1,088)", T.blue, api.isDark ? "#131c33" : "#f2f4fc");

    // Right: Cumulative €100 Neumann sum bars
    drawTitleText(ctx, "Cumulative city sales per €100 tourist inflow", rectR[0] + 64, rectR[1] - 8, T, "left", 19);
    const ax = api.drawAxes(rectR, {
      xRange: [-0.6, 3.6],
      yRange: [0, 150],
      xLabel: "Neumann network truncation horizon",
      yLabel: "Cumulative sales (€)",
      xTicks: [{ v: 0, label: "h = 0" }, { v: 1, label: "h ≤ 1" }, { v: 2, label: "h ≤ 2" }, { v: 3, label: "h → ∞" }],
      yTicks: [0, 50, 100, 132],
      pad: { left: 68, right: 20, top: 20, bottom: 52 },
    });

    const cumVals = [100.0, 124.5, 130.5, 132.4];
    const labels = ["Direct only (d)", "+ Round 1 (Md)", "+ Round 2 (M²d)", "Full (I−M)⁻¹d"];
    cumVals.forEach((v, idx) => {
      const active = idx <= maxR;
      const [bx, by] = ax.toPx(idx, v * progress);
      const [, yBase] = ax.toPx(idx, 0);
      const barW = 72;
      ctx.save();
      api.roundedRectPath(ctx, bx - barW / 2, by, barW, Math.max(2, yBase - by), 4);
      ctx.fillStyle = idx === maxR ? T.blue : (active ? (api.isDark ? "#4a5e96" : "#8e94d4") : T.gridLine);
      ctx.fill();
      ctx.font = `${idx === maxR ? "700" : "500"} 15.5px ${FONT}`;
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
    const rectL = [56, 176, 718, 404];
    const rectR = [824, 176, 720, 404];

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
    drawTitleText(ctx, `Two-district benchmark: ${R.name}`, rectL[0], rectL[1] - 10, T, "left", 17.5);

    const cX = rectL[0] + 195, pX = rectL[0] + 525, midY = rectL[1] + 172;
    // Core circle & Periphery circle
    ctx.save();
    ctx.beginPath(); ctx.arc(cX, midY, 102, 0, Math.PI * 2);
    ctx.fillStyle = T.shadeRed; ctx.fill();
    ctx.strokeStyle = T.red; ctx.lineWidth = 2.6; ctx.stroke();

    ctx.beginPath(); ctx.arc(pX, midY, 102, 0, Math.PI * 2);
    ctx.fillStyle = T.shadeBlue; ctx.fill();
    ctx.strokeStyle = T.blue; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();

    api.drawScreenLabel("TOURIST CORE", [cX, midY - 34], { align: "center", size: 16, weight: "700", color: T.red });
    api.drawScreenLabel("High Δp (tourists)", [cX, midY - 8], { align: "center", size: 14, color: T.ink });
    api.drawScreenLabel(R.coreH, [cX, midY + 18], { align: "center", size: 12.5, color: T.inkSoft });
    api.drawScreenLabel(R.coreShop, [cX, midY + 40], { align: "center", size: 12.5, color: T.muted });

    api.drawScreenLabel("PERIPHERY", [pX, midY - 34], { align: "center", size: 16, weight: "700", color: T.blue });
    api.drawScreenLabel("Low Δp (local)", [pX, midY - 8], { align: "center", size: 14, color: T.ink });
    api.drawScreenLabel(R.periphH, [pX, midY + 18], { align: "center", size: 12.5, color: T.inkSoft });
    api.drawScreenLabel(R.periphShop, [pX, midY + 40], { align: "center", size: 12.5, color: T.muted });

    // Commuting arrow (Core payroll -> Periphery residents)
    api.drawArrow([cX + 94, midY - 40], [pX - 94, midY - 40], {
      color: reg === "resort" ? T.muted : T.blue,
      width: reg === "resort" ? 1.6 : 3.6,
      dash: reg === "resort" ? [5, 5] : [],
      curve: -36,
    });
    api.drawScreenLabel(reg === "resort" ? "Weak local commuting (leakage)" : "Commuting payroll → Periphery", [(cX + pX) * 0.5, midY - 98], {
      align: "center", size: 13.5, weight: "600", color: reg === "resort" ? T.muted : T.blue,
    });

    // Verdict pill
    ctx.save();
    api.roundedRectPath(ctx, rectL[0] + 40, rectL[1] + 320, rectL[2] - 80, 74, 6);
    ctx.fillStyle = T.pillFill; ctx.fill();
    ctx.strokeStyle = R.col; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.font = `700 16px ${FONT}`; ctx.fillStyle = R.col; ctx.textAlign = "center";
    ctx.fillText(R.verdict, rectL[0] + rectL[2] * 0.5, rectL[1] + 349);
    ctx.font = `400 14px ${FONT}`; ctx.fillStyle = T.inkSoft;
    ctx.fillText(`Income Cov: ${R.covInc}   ·   Shopping Cov: ${R.covShop}`, rectL[0] + rectL[2] * 0.5, rectL[1] + 375);
    ctx.restore();

    // Right: Exact 2018 Barcelona Eq. (2.16) Waterfall!
    drawTitleText(ctx, "2018 Barcelona decomposition of Eq. (2.16) (income-wt.)", rectR[0] + 68, rectR[1] - 10, T, "left", 18);
    const sc = (window.BCN_CHARTS && window.BCN_CHARTS.spatialCov) || { uniform: 1.07, incCov: 0, shopCov: 0.59, totalIncWt: 1.65 };
    const ax = api.drawAxes(rectR, {
      xRange: [-0.6, 3.6],
      yRange: [0, 2.05],
      xLabel: "Spatial covariance term in Eq. (2.16)",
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
      ctx.font = `700 15px ${FONT}`;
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
    const rectTop = [648, 152, 896, 250];
    const rectBot = [648, 444, 896, 240];

    drawTitleText(ctx, "Origin income slope bᵥ across exposure rounds (h = 0 → ∞)", rectTop[0] + 66, rectTop[1] - 8, T, "left", 17.5);
    const ax1 = api.drawAxes(rectTop, {
      xRange: [-0.4, 5.4],
      yRange: [0.0, 2.6],
      xTicks: rows.map((r, i) => ({ v: i, label: r.h })),
      yTicks: [0, 1.0, 2.0],
      yLabel: "bᵥ (income)",
      pad: { left: 66, right: 20, top: 14, bottom: 34 },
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
      ctx.font = `600 13px ${MONO}`; ctx.fillStyle = T.blue; ctx.textAlign = "center";
      ctx.fillText(r.bv.toFixed(3), px, py - 12);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Income slope bᵥ = <strong>${r.bv.toFixed(3)}</strong> (SE ${r.bv_se.toFixed(3)})<br>Destination slope b_D = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})`);
    });

    drawTitleText(ctx, "Destination substitution slope b_D across exposure rounds", rectBot[0] + 66, rectBot[1] - 8, T, "left", 17.5);
    const ax2 = api.drawAxes(rectBot, {
      xRange: [-0.4, 5.4],
      yRange: [-0.60, 0.05],
      xTicks: rows.map((r, i) => ({ v: i, label: r.h })),
      yTicks: [-0.5, -0.3, 0.0],
      xLabel: "Cumulative Neumann round h (Full = (I − M)⁻¹)",
      yLabel: "b_D (dest.)",
      pad: { left: 66, right: 20, top: 14, bottom: 48 },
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
      ctx.font = `600 13px ${MONO}`; ctx.fillStyle = T.red; ctx.textAlign = "center";
      ctx.fillText(r.bD.toFixed(3), px, py - 12);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Destination slope b_D = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})<br>Direct destination a_D = <strong>${r.aD.toFixed(3)}</strong> (SE ${r.aD_se.toFixed(3)})`);
    });
  }

  /* ========================================================================
     7. FIVE-SECTOR PRICE SHARES / ELASTICITIES / TRACT SECTOR MAP (Slide 24)
     ======================================================================== */
  function drawSectorKappas(api, state, ctxObj) {
    const view = state.kappaView || "kappa";
    if (view === "map") {
      drawBcnMap(api, { ...state, mapLayer: "sector", mapRect: [648, 168, 896, 560] }, ctxObj);
      return;
    }
    const ctx = api.ctx;
    const T = api.theme;
    const secs = (window.BCN_CHARTS && window.BCN_CHARTS.sectorKappas) || [];
    const rect = [648, 168, 896, 510];
    const isEps = view === "eps";

    drawTitleText(
      ctx,
      isEps ? "Implied local supply elasticity εˢ = (1 − κˢ) / κˢ" : "Estimated sector price shares κˢ (95% conditional CIs)",
      rect[0] + 204,
      rect[1] - 10,
      T,
      "left",
      18.5
    );

    const ax = api.drawAxes(rect, {
      xRange: isEps ? [0, 1.55] : [0, 1.24],
      yRange: [-0.6, secs.length - 0.4],
      xLabel: isEps ? "Short-run supply elasticity εˢ" : "Producer-price share of marginal sales κˢ",
      xTicks: isEps ? [0, 0.5, 1.0, 1.5] : [0, 0.25, 0.5, 0.75, 1.0],
      yTicks: [],
      pad: { left: 204, right: 44, top: 18, bottom: 52 },
    });

    if (!isEps) {
      // Unit interval boundary x = 1
      const [x1, yTop] = ax.toPx(1.0, secs.length - 0.4);
      const [, yBot] = ax.toPx(1.0, -0.6);
      ctx.save();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x1, yTop); ctx.lineTo(x1, yBot); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    secs.forEach((s, idx) => {
      const yIdx = secs.length - 1 - idx;
      const val = isEps ? s.eps : s.est;
      const [px, py] = ax.toPx(val * ctxObj.progress, yIdx);
      const [x0] = ax.toPx(0, yIdx);

      ctx.save();
      ctx.font = `600 16px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(s.label, x0 - 14, py);

      if (!isEps) {
        const [xLo] = ax.toPx(s.lo, yIdx);
        const [xHi] = ax.toPx(Math.min(1.09, s.hi), yIdx);
        ctx.strokeStyle = T.blue;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(xLo, py);
        ctx.lineTo(xHi, py);
        ctx.stroke();
        // End caps
        ctx.beginPath();
        ctx.moveTo(xLo, py - 6); ctx.lineTo(xLo, py + 6);
        ctx.moveTo(xHi, py - 6); ctx.lineTo(xHi, py + 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = T.red;
        ctx.fill();
        ctx.strokeStyle = T.bg;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = `700 15.5px ${MONO}`;
        ctx.fillStyle = T.ink;
        ctx.textAlign = "left";
        ctx.fillText(`${s.est.toFixed(3)}`, xHi + 10, py);
      } else {
        api.roundedRectPath(ctx, x0, py - 15, Math.max(4, px - x0), 30, 4);
        ctx.fillStyle = idx === 0 ? T.teal : T.blue;
        ctx.fill();
        ctx.font = `700 15.5px ${MONO}`;
        ctx.fillStyle = T.ink;
        ctx.textAlign = "left";
        ctx.fillText(`εˢ = ${s.eps.toFixed(2)}`, px + 10, py);
      }
      ctx.restore();

      api.addHitRect(
        [rect[0], py - 24, rect[2], 48],
        `<b>${s.label}</b>Price share κˢ = <strong>${s.est.toFixed(3)}</strong> (95% CI [${s.lo.toFixed(2)}, ${s.hi.toFixed(2)}])<br>Implied short-run supply elasticity εˢ = <strong>${s.eps.toFixed(2)}</strong><br><span class="tt-muted">2018 tract-month panel · N = 11,460 · R² = 0.999</span>`
      );
    });
  }

  /* ========================================================================
     8. LIVE 1,051-TRACT BARCELONA VECTOR CHOROPLETH ATLAS (Slide 26 & 24)
     ======================================================================== */
  function drawBcnMap(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const data = window.BCN_TRACTS;
    if (!data) return;

    const layer = state.mapLayer || "welfare";
    const isSplit = !!state.mapRect;
    const rect = state.mapRect || [56, 126, 980, 526];
    const cache = getTractProjections(rect);
    if (!cache) return;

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

    // Draw all 1,051 tract polygons smoothly
    api.resetScreen();
    ctx.save();
    ctx.globalAlpha = clamp(0.25 + 0.75 * progress, 0, 1);
    ctx.lineJoin = "round";
    ctx.lineWidth = 0.45;
    ctx.strokeStyle = api.isDark ? "rgba(14,19,29,0.55)" : "rgba(255,255,255,0.65)";

    for (let i = 0; i < cache.items.length; i++) {
      const it = cache.items[i];
      ctx.fillStyle = colorForTract(it.t);
      ctx.fill(it.path);
      ctx.stroke(it.path);
    }
    ctx.restore();

    // Register fast hover hit targets for every tract
    const secLabels = data.sectors;
    for (let i = 0; i < cache.items.length; i++) {
      const it = cache.items[i];
      const t = it.t;
      const barri = data.barris[t.b] || "Barcelona";
      const distri = data.distris[t.d] || "";
      const secLbl = t.s >= 0 && secLabels[t.s] ? `${secLabels[t.s].short} (κ=${secLabels[t.s].kappa.toFixed(2)})` : "Other";
      const html = `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
        + `Net welfare: <strong style="color:${t.v[0] >= 0 ? T.blue : T.red}">${t.v[0] >= 0 ? "+" : ""}${t.v[0].toFixed(2)} lp</strong><br>`
        + `Income: <strong>+${t.v[1].toFixed(2)} lp</strong> · Living costs: <strong>+${t.v[2].toFixed(2)} lp</strong><br>`
        + `Naive Col (2) welfare: <strong style="color:${t.v[3] >= 0 ? T.teal : T.red}">${t.v[3] >= 0 ? "+" : ""}${t.v[3].toFixed(2)} lp</strong>`
        + `<span class="tt-sep"></span><span class="tt-muted">Tract ${t.id} · ${secLbl}</span>`;
      api.addHitScreenCircle([it.cx, it.cy], it.rad, html);
    }

    // Subtle city reference labels (Sagrada Família, Barceloneta, Les Corts)
    (data.refPins || []).forEach((rp) => {
      const [px, py] = cache.proj(rp.lon, rp.lat);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = T.ink;
      ctx.fill();
      ctx.restore();
      api.drawScreenLabel(rp.name, [px, py], { dx: 7, dy: -6, size: 12, weight: "500", color: T.inkSoft });
    });

    // Highlight focal tracts A (el Barri Gòtic) and B (la Trinitat Vella)
    (data.landmarks || []).forEach((lm) => {
      if (lm.lon == null) return;
      const [px, py] = cache.proj(lm.lon, lm.lat);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = lm.key === "A" ? T.red : T.blue;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.font = `700 12.5px ${FONT}`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lm.key, px, py + 0.5);
      ctx.restore();
      api.drawScreenLabel(lm.short, [px, py], {
        dx: lm.key === "A" ? 14 : -14,
        dy: lm.key === "A" ? 14 : -10,
        align: lm.key === "A" ? "left" : "right",
        size: 13.5,
        weight: "700",
        color: lm.key === "A" ? T.red : T.blue,
        pill: true,
      });
      api.addHitScreenCircle([px, py], 14, `<b>${lm.name}</b>${lm.note}`);
    });

    // Colorbar / Legend + Summary Card on Right Rail (when full exhibit layout)
    if (!isSplit) {
      const cardX = 1066;
      const cardW = 478;

      // Color legend bar
      ctx.save();
      if (layer !== "sector") {
        const legY = 148;
        const barW = 360;
        const barH = 14;
        const pal = layer === "income" ? incPal : (layer === "cost" ? costPal : divPal);
        const grad = ctx.createLinearGradient(cardX, 0, cardX + barW, 0);
        pal.forEach((rgb, i) => grad.addColorStop(i / (pal.length - 1), `rgb(${rgb.join(",")})`));
        api.roundedRectPath(ctx, cardX, legY, barW, barH, 3);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = T.hairline || T.gridLine;
        ctx.lineWidth = 1;
        ctx.stroke();

        const ticks = layer === "income"
          ? ["+1.5", "+5.5", "+13.0 lp"]
          : layer === "cost"
          ? ["+1.0", "+3.6", "+9.0 lp"]
          : layer === "naive"
          ? ["−4.5", "0.0", "+4.5 lp"]
          : ["−2.0", "0.0", "+5.5 lp"];
        ctx.font = `500 13px ${MONO}`;
        ctx.fillStyle = T.muted;
        ctx.textAlign = "left";   ctx.fillText(ticks[0], cardX, legY + 30);
        ctx.textAlign = "center"; ctx.fillText(ticks[1], cardX + barW * 0.5, legY + 30);
        ctx.textAlign = "right";  ctx.fillText(ticks[2], cardX + barW, legY + 30);
      } else {
        let sy = 144;
        data.sectors.forEach((s, i) => {
          ctx.fillStyle = secPal[i];
          api.roundedRectPath(ctx, cardX, sy, 16, 16, 3);
          ctx.fill();
          ctx.font = `500 14.5px ${FONT}`;
          ctx.fillStyle = T.ink;
          ctx.textAlign = "left";
          ctx.fillText(`${s.label}  (κˢ = ${s.kappa.toFixed(2)}, εˢ = ${s.eps.toFixed(2)})`, cardX + 24, sy + 13);
          sy += 27;
        });
      }

      // Summary comparison card (A, B, Citywide Mean)
      const boxY = layer === "sector" ? 302 : 206;
      api.roundedRectPath(ctx, cardX, boxY, cardW, 294, 6);
      ctx.fillStyle = T.pillFill;
      ctx.fill();
      ctx.strokeStyle = T.borderStrong || T.gridLine;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = `700 17.5px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "left";
      ctx.fillText("July vs. January 2018 (log points)", cardX + 20, boxY + 32);

      // Table header
      const cols = [cardX + 20, cardX + 220, cardX + 300, cardX + 375, cardX + 458];
      ctx.font = `600 13.5px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "left";  ctx.fillText("Location", cols[0], boxY + 62);
      ctx.textAlign = "right"; ctx.fillText("Inc.", cols[1], boxY + 62);
      ctx.fillText("Cost", cols[2], boxY + 62);
      ctx.fillText("Net", cols[3], boxY + 62);
      ctx.fillText("Naive", cols[4], boxY + 62);

      ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cardX + 18, boxY + 72); ctx.lineTo(cardX + cardW - 18, boxY + 72); ctx.stroke();

      const tblRows = [
        { lbl: "A · el Barri Gòtic",    inc: "+13.23", cost: "8.73", net: "+4.50", naive: "−4.21", hi: layer === "naive" ? T.red : T.blue },
        { lbl: "B · la Trinitat Vella", inc: "+3.46",  cost: "1.76", net: "+1.69", naive: "+3.11", hi: T.ink },
        { lbl: "Barcelona Mean",        inc: "+4.74",  cost: "3.02", net: "+1.73", naive: "+1.79", hi: T.blue, bold: true },
        { lbl: "Median (P10–P90)",      inc: "+4.42",  cost: "2.89", net: "+1.45", naive: "r=−.61", hi: T.muted },
      ];
      tblRows.forEach((r, idx) => {
        const ry = boxY + 102 + idx * 38;
        if (idx === 2) {
          ctx.strokeStyle = T.gridLine;
          ctx.beginPath(); ctx.moveTo(cardX + 18, ry - 20); ctx.lineTo(cardX + cardW - 18, ry - 20); ctx.stroke();
        }
        ctx.font = `${r.bold ? "700" : "500"} 15px ${FONT}`;
        ctx.fillStyle = r.bold ? T.blue : T.ink;
        ctx.textAlign = "left";  ctx.fillText(r.lbl, cols[0], ry);
        ctx.font = `${r.bold ? "700" : "500"} 14.5px ${MONO}`;
        ctx.textAlign = "right";
        ctx.fillStyle = T.blue;  ctx.fillText(r.inc, cols[1], ry);
        ctx.fillStyle = T.red;   ctx.fillText(r.cost, cols[2], ry);
        ctx.fillStyle = r.bold ? T.blue : T.ink; ctx.fillText(r.net, cols[3], ry);
        ctx.fillStyle = r.naive.startsWith("−") || r.naive.startsWith("r=") ? T.red : T.muted;
        ctx.fillText(r.naive, cols[4], ry);
      });

      // Bottom euro & CI highlight
      ctx.font = `700 15.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "left";
      ctx.fillText("Mean: +1.73 lp  [0.05, 3.67]  ·  €27 / resident / mo", cardX + 20, boxY + 258);
      ctx.font = `400 13.5px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.fillText("98.5% of tracts gain · fixed-κ CI [1.55, 1.90] · hover any tract", cardX + 20, boxY + 280);
      ctx.restore();
    }
  }

  /* ========================================================================
     9. LIVE 1,053-TRACT POPULATION-WEIGHTED HISTOGRAMS (Slide 27)
     ======================================================================== */
  function drawHistograms(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const H = window.BCN_CHARTS && window.BCN_CHARTS.histograms;
    if (!H) return;
    const met = state.histMetric || "welfare";
    const series = H[met] || H.welfare;
    const rect = [56, 134, 1488, 496];

    const xLo = met === "welfare" ? -4.0 : (met === "cost" ? 0.0 : -0.5);
    const xHi = met === "welfare" ? 7.0 : (met === "cost" ? 10.5 : 13.5);
    const yMax = met === "income" ? 32 : 24;
    const mainCol = met === "cost" ? T.red : T.blue;
    const titleMap = {
      welfare: "Net resident welfare across 1,053 tracts: Full Network (blue) vs. Naive No-Network (red outline)",
      income:  "Resident income growth: Full Network (SD = 1.95 lp) vs. Naive No-Network (flat spike, SD = 0.04 lp)",
      cost:    "Living-cost growth across 1,053 tracts: Full Network (mean +3.02) vs. Direct Round (+2.76)",
    };
    drawTitleText(ctx, titleMap[met], rect[0] + 74, rect[1] - 8, T, "left", 18.5);

    const ax = api.drawAxes(rect, {
      xRange: [xLo, xHi],
      yRange: [0, yMax],
      xLabel: "July vs. January 2018 change (log points, 0.25-lp bins)",
      yLabel: "Population share (%)",
      xTicks: met === "welfare" ? [-4, -2, 0, 2, 4, 6] : [0, 2, 4, 6, 8, 10, 12],
      yTicks: met === "income" ? [0, 10, 20, 30] : [0, 5, 10, 15, 20],
      pad: { left: 74, right: 24, top: 18, bottom: 52 },
    });

    // Zero vertical line
    if (xLo < 0) {
      const [xz, yt] = ax.toPx(0, yMax);
      const [, yb] = ax.toPx(0, 0);
      ctx.save();
      ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(xz, yt); ctx.lineTo(xz, yb); ctx.stroke();
      ctx.restore();
    }

    // Draw Full Network shaded bars
    const bins = series.full;
    const nBins = series.naive;
    bins.forEach((pct, idx) => {
      const b0 = H.lo + idx * H.step;
      const b1 = b0 + H.step;
      if (b1 < xLo || b0 > xHi) return;
      const [px0, py] = ax.toPx(b0, Math.min(yMax, pct * progress));
      const [px1, yb] = ax.toPx(b1, 0);
      if (pct > 0.05) {
        ctx.save();
        ctx.fillStyle = met === "cost" ? T.shadeRed : (b0 < 0 ? T.shadeRed : T.shadeBlue);
        ctx.strokeStyle = met === "cost" ? T.red : (b0 < 0 ? T.red : T.blue);
        ctx.lineWidth = 1.1;
        ctx.fillRect(px0, py, px1 - px0, yb - py);
        ctx.strokeRect(px0, py, px1 - px0, yb - py);
        ctx.restore();
        api.addHitRect(
          [px0, py, Math.max(8, px1 - px0), Math.max(12, yb - py)],
          `<b>Bin [${b0.toFixed(2)}, ${b1.toFixed(2)}] lp</b>Full network pop. share: <strong>${pct.toFixed(2)}%</strong><br>Naive Col (2) pop. share: <strong>${(nBins[idx] || 0).toFixed(2)}%</strong>`
        );
      }
    });

    // Draw Naive Col (2) step outline
    ctx.save();
    ctx.strokeStyle = met === "cost" ? T.muted : T.red;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    let started = false;
    nBins.forEach((pct, idx) => {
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

    // Mean vertical markers: Full Network & Direct Round (h = 0)
    const drawMeanLine = (v, lbl, col, dash, yFrac) => {
      const [mx, yt] = ax.toPx(v, yMax);
      const [, yb] = ax.toPx(v, 0);
      ctx.save();
      ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(mx, yt); ctx.lineTo(mx, yb); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      api.drawScreenLabel(lbl, [mx, lerp(yt, yb, yFrac)], { dx: 8, dy: 0, size: 14.5, weight: "700", color: col, pill: true });
    };

    drawMeanLine(series.meanFull, `Full network mean: ${series.meanFull.toFixed(2)} lp`, mainCol, [7, 4], 0.14);
    drawMeanLine(series.meanDirect, `Direct round (h=0) mean: ${series.meanDirect.toFixed(2)} lp`, T.teal, [3, 3], 0.28);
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
    const rect = [56, 134, 1488, 496];

    const isEur = mode === "boom_eur";
    const isTax = mode === "tax_lp";
    const rows = isTax ? dec.taxFixed : dec.boom;
    const title = isTax
      ? "Optimal 35% tourist tax + equal rebate: strongly progressive (+2.56 lp in D1 vs. +0.23 lp in D10)"
      : isEur
      ? "Seasonal tourism boom in euros per resident per month (€18 in D1 → €40 in D10)"
      : "Seasonal tourism boom by residence-income decile (+2.07 lp in D1 vs. +1.39 lp in D10)";

    drawTitleText(ctx, title, rect[0] + 74, rect[1] - 8, T, "left", 18.5);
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
    api.drawScreenLabel(`City mean: ${isEur ? "€27" : meanVal.toFixed(2) + " lp"}`, [mx1 - 8, my - 12], { align: "right", size: 14, weight: "600", color: T.muted });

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
      ctx.font = `700 14.5px ${MONO}`;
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
          { rect: [56, 148, 718, 468], title: "(a) Full-network welfare vs. opposition (r = +0.82)", yKey: "welf", loKey: null, hiKey: null, col: T.teal, yRange: [-5.5, 5.5], xKey: "fewer18", rTxt: "With networks: positive gains everywhere (+0.82)" },
          { rect: [826, 148, 718, 468], title: "(b) Naive no-network welfare (r = −0.82)", yKey: "naive_welf_a", loKey: null, hiKey: null, col: T.red, yRange: [-5.5, 5.5], xKey: "fewer18", rTxt: "Omitting networks flips correlation to −0.82!" },
        ]
      : view === "naive_compare"
      ? [
          { rect: [56, 148, 718, 468], title: "(a) Full-network income growth (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [-2, 14.5], xKey: "fewer18", rTxt: "r = +0.84 (income > cost everywhere)" },
          { rect: [826, 148, 718, 468], title: "(b) Naive no-network income (r = −0.78)", yKey: "naive_inc_u", loKey: null, hiKey: null, col: T.red, yRange: [-2, 14.5], xKey: "fewer18", rTxt: "Flat −0.2 lp ⇒ flips welfare negative (r = −0.82)!" },
        ]
      : view === "years"
      ? [
          { rect: [56, 148, 718, 468], title: "(a) 2018 Survey vs. Living Costs (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", rTxt: "2018 wave · R² = 0.71 alone, 0.77 w/ rent" },
          { rect: [826, 148, 718, 468], title: "(b) 2019 Survey vs. Living Costs (r = +0.80)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.amber, yRange: [0, 14.5], xKey: "fewer19", rTxt: "2019 wave · same spatial opposition gradient" },
        ]
      : [
          { rect: [56, 148, 718, 468], title: "(a) Living-cost growth vs. opposition (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", rTxt: "R² = 0.71 alone · 0.77 with asking rent" },
          { rect: [826, 148, 718, 468], title: "(b) Income growth vs. opposition (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [0, 14.5], xKey: "fewer18", rTxt: "Exceeds living costs in all 20 survey areas" },
        ];

    const calloutNames = new Set(["El Barri Gòtic", "La Barceloneta", "La Sagrada Família", "Nou Barris", "Sant Andreu"]);

    panels.forEach((P) => {
      drawTitleText(ctx, P.title, P.rect[0] + 70, P.rect[1] - 10, T, "left", 18.5);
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
            dy: r.name === "Sant Andreu" ? 13 : -10,
            align: xv > 44 ? "right" : "left",
            size: 12.5,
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

      api.drawScreenLabel(P.rTxt, [P.rect[0] + 84, P.rect[1] + 28], { size: 13.8, weight: "700", color: P.col, pill: true });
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
    const rectL = [56, 174, 824, 398];
    const rectR = [920, 174, 624, 398];

    // Left: Exact GE Le Chatelier hump curve Q(t) / (z' J_0^+ z) = t / (2 (1 + t)^2) <= 1/8!
    drawTitleText(ctx, "Why second-order bias cannot blow up: exact GE 1/8 ceiling", rectL[0] + 92, rectL[1] - 10, T, "left", 18);
    const ax = api.drawAxes(rectL, {
      xRange: [0, 6.2],
      yRange: [0, 0.17],
      xLabel: "Relative household flexibility t = H_H / J_0 (grows with σ and ε)",
      yLabel: "Aggregate 2nd-order gap / (Δz' J₀⁺ Δz)",
      xTicks: [0, 1, 2, 3, 4, 5, 6],
      yTicks: [{ v: 0, label: "0" }, { v: 0.0625, label: "1/16" }, { v: 0.125, label: "1/8" }],
      pad: { left: 96, right: 24, top: 18, bottom: 52 },
    });

    // Partial-equilibrium linear threat (dashed red shooting up: t / 2 -> clips!)
    const pePts = [];
    for (let t = 0; t <= 0.34; t += 0.02) pePts.push(ax.toPx(t, t * 0.5));
    api.drawCurve(pePts, { color: T.red, width: 2.2, dash: [5, 4] });
    api.drawScreenLabel("PE threat (fixed p): grows linearly", ax.toPx(0.45, 0.157), { size: 13.5, weight: "600", color: T.red });

    // Universal 1/8 ceiling dashed line
    const [cx0, cy8] = ax.toPx(0, 0.125);
    const [cx1] = ax.toPx(6.2, 0.125);
    ctx.save();
    ctx.setLineDash([7, 4]); ctx.strokeStyle = T.teal; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(cx0, cy8); ctx.lineTo(cx1, cy8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    api.drawScreenLabel("Elasticity-free GE ceiling = 1/8 (Proposition 5.1a)", [cx1 - 8, cy8 - 12], { align: "right", size: 14, weight: "700", color: T.teal });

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

    [[tShop, qShop, T.blue, `Shopping (σ=${sig.toFixed(1)}): ${(qShop / 0.125 * 100).toFixed(0)}% of cap`, 14, -18],
     [tWork, qWork, T.amber, `Workplaces (ε=${eps.toFixed(1)}): ${(qWork / 0.125 * 100).toFixed(0)}% of cap`, 14, 18]].forEach(([tv, qv, col, lbl, dx, dy]) => {
      const [px, py] = ax.toPx(tv, qv);
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = T.bg; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      api.drawScreenLabel(lbl, [px, py], { dx, dy, size: 13.2, weight: "700", color: col, pill: true });
    });

    // Right: Barcelona Comparative GE Mobility Ordering (Proposition 5.1c: 2.10 -> 2.02 -> 1.82 lp!)
    drawTitleText(ctx, "Prop. 5.1(c): Tourism GE reversal vs. tax lower bound", rectR[0] + 64, rectR[1] - 10, T, "left", 18);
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
      ctx.font = `700 16px ${MONO}`; ctx.fillStyle = m.col; ctx.textAlign = "center";
      ctx.fillText(m.lbl, bx, by - 10);
      ctx.restore();
      api.addHitRect([bx - w / 2, by - 22, w, yb - by + 24], `<b>${m.lbl}</b>${m.sub}`);
    });
  }

  /* ========================================================================
     13. SEVEN-ECONOMY MONTE CARLO CONVERGENCE (Slide 35)
     ======================================================================== */
  function drawMonteCarlo(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const MC = window.BCN_CHARTS && window.BCN_CHARTS.monteCarlo;
    if (!MC) return;
    const isNoisy = state.mcView === "noisy";
    const rectL = [56, 148, 720, 462];
    const rectR = [824, 148, 720, 462];

    const worldCols = [T.blue, T.teal, T.amber, "#7c3aed", T.red, "#0284c7", "#16a34a"];

    if (!isNoisy) {
      // Left: Empirical SUTVA clean IQR across N = 30 -> 80 -> 160 (ALL shrink!)
      drawTitleText(ctx, "(a) Nonparametric SUTVA error shrinks at O(1/N)", rectL[0] + 68, rectL[1] - 10, T, "left", 18.5);
      const axL = api.drawAxes(rectL, {
        xRange: [20, 175],
        yRange: [0, 0.072],
        xLabel: "City size N (mean own-tract share: 9.3% → 3.7% → 1.8%)",
        yLabel: "Noiseless error IQR (log points)",
        xTicks: [{ v: 30, label: "N = 30" }, { v: 80, label: "N = 80" }, { v: 160, label: "N = 160" }],
        yTicks: [0, 0.02, 0.04, 0.06],
        pad: { left: 74, right: 20, top: 18, bottom: 52 },
      });

      MC.worlds.forEach((w, wi) => {
        const pts = MC.Ns.map((n, j) => axL.toPx(n, w.empClean[j]));
        api.drawCurve(pts, { color: worldCols[wi], width: wi === 4 ? 3.2 : 2.1, progress });
        pts.forEach(([px, py], j) => {
          ctx.save(); ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = worldCols[wi]; ctx.fill(); ctx.restore();
          api.addHitScreenCircle([px, py], 11, `<b>${w.name} (N = ${MC.Ns[j]})</b>SUTVA clean IQR: <strong>${w.empClean[j].toFixed(3)} lp</strong><br>Misspecified CES QSM RMSE: <strong>${w.qsmClean[j].toFixed(3)} lp</strong>`);
        });
      });
      api.drawScreenLabel("All 7 non-CES / mobile worlds converge ↓", [rectL[0] + 92, rectL[1] + 34], { size: 14, weight: "700", color: T.blue, pill: true });

      // Right: Misspecified CES QSM stays O(1) biased (and RISES under HSA!)
      drawTitleText(ctx, "(b) Misspecified CES QSM stays O(1) biased as N grows", rectR[0] + 68, rectR[1] - 10, T, "left", 18.5);
      const axR = api.drawAxes(rectR, {
        xRange: [20, 175],
        yRange: [0, 0.072],
        xLabel: "City size N (same 7 simulated urban economies)",
        yLabel: "Parametric CES QSM RMSE (log points)",
        xTicks: [{ v: 30, label: "N = 30" }, { v: 80, label: "N = 80" }, { v: 160, label: "N = 160" }],
        yTicks: [0, 0.02, 0.04, 0.06],
        pad: { left: 74, right: 20, top: 18, bottom: 52 },
      });

      MC.worlds.forEach((w, wi) => {
        const pts = MC.Ns.map((n, j) => axR.toPx(n, w.qsmClean[j]));
        api.drawCurve(pts, { color: worldCols[wi], width: wi === 4 ? 3.5 : 2.0, dash: wi === 4 ? [] : [4, 3], progress });
        pts.forEach(([px, py], j) => {
          ctx.save(); ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2);
          ctx.fillStyle = worldCols[wi]; ctx.fill(); ctx.restore();
          api.addHitScreenCircle([px, py], 11, `<b>${w.name} · CES QSM (N = ${MC.Ns[j]})</b>CES QSM RMSE: <strong>${w.qsmClean[j].toFixed(3)} lp</strong><br>SUTVA clean IQR: <strong>${w.empClean[j].toFixed(3)} lp</strong>`);
        });
      });
      const hsaEnd = axR.toPx(160, MC.worlds[4].qsmClean[2]);
      api.drawScreenLabel("Non-CES HSA rises: 0.040 → 0.065 ↑", hsaEnd, { dx: -10, dy: -16, align: "right", size: 14, weight: "700", color: T.red, pill: true });
    } else {
      // Calibrated noise RMSE + t-stat across N = 30, 80, 160
      drawTitleText(ctx, "(a) Calibrated-noise RMSE falls faster than O(1/√N)", rectL[0] + 68, rectL[1] - 10, T, "left", 18.5);
      const axL = api.drawAxes(rectL, {
        xRange: [20, 175],
        yRange: [0, 0.72],
        xLabel: "City size N",
        yLabel: "Noisy aggregate RMSE (log points)",
        xTicks: [{ v: 30, label: "N = 30" }, { v: 80, label: "N = 80" }, { v: 160, label: "N = 160" }],
        yTicks: [0, 0.2, 0.4, 0.6],
        pad: { left: 74, right: 20, top: 18, bottom: 52 },
      });
      MC.worlds.forEach((w, wi) => {
        const pts = MC.Ns.map((n, j) => axL.toPx(n, Math.min(0.70, w.noisyRMSE[j])));
        api.drawCurve(pts, { color: worldCols[wi], width: 2.3, progress });
        pts.forEach(([px, py], j) => {
          ctx.save(); ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fillStyle = worldCols[wi]; ctx.fill(); ctx.restore();
          api.addHitScreenCircle([px, py], 11, `<b>${w.name} (N = ${MC.Ns[j]})</b>Noisy RMSE: <strong>${w.noisyRMSE[j].toFixed(3)} lp</strong> · Median t(bᵥ) = <strong>${w.tStat[j].toFixed(1)}</strong>`);
        });
      });

      drawTitleText(ctx, "(b) Median clustered t-statistic on bᵥ climbs steeply", rectR[0] + 68, rectR[1] - 10, T, "left", 18.5);
      const axR = api.drawAxes(rectR, {
        xRange: [20, 175],
        yRange: [0, 13],
        xLabel: "City size N (N²T bilateral panel grows quadratically)",
        yLabel: "Median clustered t(bᵥ)",
        xTicks: [{ v: 30, label: "N = 30" }, { v: 80, label: "N = 80" }, { v: 160, label: "N = 160" }],
        yTicks: [0, 2, 4, 8, 12],
        pad: { left: 74, right: 20, top: 18, bottom: 52 },
      });
      MC.worlds.forEach((w, wi) => {
        const pts = MC.Ns.map((n, j) => axR.toPx(n, w.tStat[j]));
        api.drawCurve(pts, { color: worldCols[wi], width: 2.3, progress });
        pts.forEach(([px, py], j) => {
          ctx.save(); ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fillStyle = worldCols[wi]; ctx.fill(); ctx.restore();
          api.addHitScreenCircle([px, py], 11, `<b>${w.name} (N = ${MC.Ns[j]})</b>Median t(bᵥ): <strong>${w.tStat[j].toFixed(1)}</strong> · Noisy RMSE: <strong>${w.noisyRMSE[j].toFixed(3)} lp</strong>`);
        });
      });
    }
  }

  /* ========================================================================
     14. SPATIAL RAMSEY OPTIMAL-TAX WATERFALL (Slide 37, Eq. 6.1)
     ======================================================================== */
  function drawRamseyWaterfall(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const RT = window.BCN_CHARTS && window.BCN_CHARTS.ramseyTax;
    if (!RT) return;
    const rect = [648, 166, 896, 514];

    drawTitleText(ctx, "Spatial Ramsey decomposition of optimal tourist tax (% of producer price)", rect[0] + 68, rect[1] - 10, T, "left", 18);
    const ax = api.drawAxes(rect, {
      xRange: [-0.6, 4.6],
      yRange: [0, 42],
      xLabel: "Decomposition term in Eq. (6.1)",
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
      ctx.font = `700 15.5px ${MONO}`;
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
    api.drawScreenLabel("Barcelona reform stay fee (~8.2% on €180 room)", [ax.toPx(2.0, 0)[0], syStat + 22], {
      align: "center", size: 13.5, weight: "700", color: T.amber, pill: true,
    });
  }

  /* ========================================================================
     15. LEVEL ANCHOR CROSSING-LINES DIAGRAM (Slide 25, Warwick level_main)
     ======================================================================== */
  function drawLevelAnchor(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rect = [648, 166, 896, 514];

    drawTitleText(ctx, "Matching resident income growth to local factor payments (July 2018)", rect[0] + 68, rect[1] - 10, T, "left", 18.5);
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
      align: "right", size: 14.5, weight: "700", color: T.blue,
    });

    // Line 2: Local factor payments = 4.81 + 0.32 * c (amber/teal)
    const facPts = [ax.toPx(-0.60, 4.81 + 0.32 * -0.60), ax.toPx(0.26, 4.81 + 0.32 * 0.26)];
    api.drawCurve(facPts, { color: T.amber, width: 3.2, progress });
    api.drawScreenLabel("Local factor payments (slope ϑ = 0.32)", ax.toPx(0.25, 4.74), {
      align: "right", size: 14.5, weight: "700", color: T.amber,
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
      align: "left", size: 13.8, weight: "700", color: T.red, pill: true,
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

    api.drawScreenLabel("Crossing: ĉ = −0.22 ⇒ Income = 4.74 lp", [xStar - 10, yStar - 22], {
      align: "right", size: 14, weight: "700", color: T.ink, pill: true,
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
     DISPATCHER
     ======================================================================== */
  function cameraFor() {
    return null; // All Barcelona maps and plots render directly in crisp screen coordinates
  }

  function draw(api, state, ctxObj) {
    if (!state || !state.mode) return;
    switch (state.mode) {
      case "tourism_scale":       return drawTourismScale(api, state, ctxObj);
      case "budget_rotation":     return drawBudgetRotation(api, state, ctxObj);
      case "supply_curvature":    return drawSupplyCurvature(api, state, ctxObj);
      case "percolation_loop":    return drawPercolationLoop(api, state, ctxObj);
      case "spatial_cov":         return drawSpatialCov(api, state, ctxObj);
      case "horizons_validation": return drawHorizons(api, state, ctxObj);
      case "sector_kappas":       return drawSectorKappas(api, state, ctxObj);
      case "level_anchor":        return drawLevelAnchor(api, state, ctxObj);
      case "bcn_map":             return drawBcnMap(api, state, ctxObj);
      case "histograms_live":     return drawHistograms(api, state, ctxObj);
      case "deciles_bar":         return drawDeciles(api, state, ctxObj);
      case "survey_20":           return drawSurvey20(api, state, ctxObj);
      case "le_chatelier_bounds": return drawLeChatelierBounds(api, state, ctxObj);
      case "mc_convergence":      return drawMonteCarlo(api, state, ctxObj);
      case "ramsey_waterfall":    return drawRamseyWaterfall(api, state, ctxObj);
      default: return;
    }
  }

  function needsContinuousFrame(state) {
    return !!(state && state.mode === "percolation_loop");
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw, needsContinuousFrame };
})();
