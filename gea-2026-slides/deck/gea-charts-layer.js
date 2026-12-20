/* ==========================================================================
   GEA 2026 Live Empirical Canvas Chart Renderers (window.GEA_CHARTS_LAYER)
   Powered 100% by verified FLW (2026) v20/v22 datasets in window.FLW_CHARTS
   and window.REAL_MARITIME. Zero static PNG figures: every plot is animated,
   hover-inspectable, clickable where linked, and adapts seamlessly to Light
   (BQ Beamer) and Dark (Obsidian Slate) themes via api.theme.
   ========================================================================== */
(function () {
  const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  // Unified exhibit geometry & typography grid (matches gea-canvas-layer.js & BQCanvasStage.GRID)
  const FULL_RECT  = [56, 124, 1488, 508];
  const DUAL_LEFT  = [56, 124, 726, 508];
  const DUAL_RIGHT = [818, 124, 726, 508];
  const TITLE_SIZE = 18;
  const AXIS_SIZE  = 14.5;
  const TICK_SIZE  = 13.5;
  const ROW_SIZE   = 14.5;
  const VAL_SIZE   = 13.5;
  const LEG_SIZE   = 14;
  const LEG_Y      = 650;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function easeOut(t) {
    const u = clamp(t, 0, 1);
    return 1 - Math.pow(1 - u, 3);
  }

  function fmtSign(v, dec = 2) {
    return (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(dec);
  }

  function fmtBn(v) {
    if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(2)}T`;
    return `$${Math.round(v)}B`;
  }

  function drawMultiline(ctx, text, x, y, lineH, align = "center", baseline = "middle") {
    const lines = String(text).split("\n");
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    const y0 = y - ((lines.length - 1) * lineH) / 2;
    lines.forEach((ln, i) => ctx.fillText(ln, x, y0 + i * lineH));
  }

  function drawPanelTitle(ctx, title, cx, y, color, size = TITLE_SIZE) {
    ctx.save();
    ctx.font = `600 ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(title, cx, y);
    ctx.restore();
  }

  function drawLegendRow(ctx, items, cx, y, T, fontSize = LEG_SIZE) {
    ctx.save();
    ctx.font = `500 ${fontSize}px ${FONT}`;
    const gap = 22;
    const widths = items.map((it) => {
      const symW = it.kind === "line" ? 22 : it.kind === "dot" ? 14 : 16;
      return symW + 6 + ctx.measureText(it.label).width;
    });
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
    let x = cx - totalW / 2;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    items.forEach((it, idx) => {
      if (it.kind === "line") {
        ctx.strokeStyle = it.color;
        ctx.lineWidth = it.width || 2.6;
        ctx.setLineDash(it.dash || []);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 20, y);
        ctx.stroke();
        ctx.setLineDash([]);
        x += 26;
      } else if (it.kind === "dot") {
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.arc(x + 6, y, it.r || 4.8, 0, Math.PI * 2);
        ctx.fill();
        if (it.stroke) {
          ctx.strokeStyle = it.stroke;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        x += 18;
      } else if (it.kind === "diamond") {
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 5.5);
        ctx.lineTo(x + 12, y);
        ctx.lineTo(x + 6, y + 5.5);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        x += 18;
      } else {
        ctx.fillStyle = it.color;
        ctx.fillRect(x, y - 5.5, 13, 11);
        x += 19;
      }
      ctx.fillStyle = T.inkSoft;
      ctx.fillText(it.label, x, y);
      x += ctx.measureText(it.label).width + gap;
    });
    ctx.restore();
  }

  /* ========================================================================
     1. FACT 2 WORLD EEZ COMPOSITION (73 countries, top 20 + global medians)
     ======================================================================== */
  function drawEezBars(api, state, meta) {
    const ch = window.FLW_CHARTS && window.FLW_CHARTS.eez;
    if (!ch) return;
    const { ctx, theme: T } = api;
    const prog = easeOut(meta.progress);
    const sortBy = state.eezSort || "trade";
    const stage = state.eezStage != null ? Number(state.eezStage) : 2; // 1 = Own vs Foreign, 2 = Split UN blocs

    let rows = ch.countries.slice();
    if (sortBy === "rival") {
      rows.sort((a, b) => b.rival_eez_pct - a.rival_eez_pct);
    } else if (sortBy === "foreign") {
      rows.sort((a, b) => b.foreign_eez_pct - a.foreign_eez_pct);
    } else {
      rows.sort((a, b) => b.exp_bn - a.exp_bn);
    }
    const top = rows.slice(0, 20);

    const rect = FULL_RECT;
    const plotX = rect[0] + 158;
    const plotY = rect[1] + 34;
    const plotW = rect[2] - 252;
    const plotH = rect[3] - 86;
    const rowH = plotH / top.length;
    const barH = Math.min(17.5, rowH * 0.68);

    const cOwn = T.isDark ? "#60a5fa" : "#254e9b";
    const cForeign = T.orange;
    const cSame = T.teal;
    const cRival = T.red;
    const cHigh = T.isDark ? "#334155" : "#cbd5e1";

    ctx.save();
    api.resetScreen();

    // Subtle vertical gridlines (0, 25, 50, 75, 100%)
    [0, 25, 50, 75, 100].forEach((v) => {
      const x = plotX + (v / 100) * plotW;
      ctx.strokeStyle = v === 0 ? T.axis : T.gridLine;
      ctx.lineWidth = v === 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(x, plotY - 4);
      ctx.lineTo(x, plotY + plotH);
      ctx.stroke();

      ctx.fillStyle = T.muted;
      ctx.font = `400 ${TICK_SIZE}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${v}%`, x, plotY + plotH + 8);
    });

    ctx.fillStyle = T.inkSoft;
    ctx.font = `600 ${AXIS_SIZE}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Share of total routed maritime trade distance (% of route)", plotX + plotW / 2, plotY + plotH + 30);

    // Draw 20 country stacked horizontal bars (locked height/order across stage 1 & 2)
    top.forEach((r, i) => {
      const cy = plotY + (i + 0.5) * rowH;
      const by = cy - barH / 2;
      const frac = stage === 1 ? clamp(prog * 1.25 - i * 0.015, 0, 1) : 1;

      const segs =
        stage === 1
          ? [
              { val: r.own, col: cOwn },
              { val: r.same + r.rival, col: cForeign },
              { val: r.high, col: cHigh },
            ]
          : [
              { val: r.own, col: cOwn },
              { val: r.same, col: cSame },
              { val: r.rival, col: cRival },
              { val: r.high, col: cHigh },
            ];
      let curX = plotX;
      segs.forEach((s) => {
        const w = (s.val / 100) * plotW * frac;
        if (w > 0.3) {
          ctx.fillStyle = s.col;
          ctx.fillRect(curX, by, w, barH);
          curX += w;
        }
      });

      // Country label
      ctx.fillStyle = (r.c === "China" || r.c === "United States") ? T.blue : T.ink;
      ctx.font = `${(r.c === "China" || r.c === "United States") ? "600" : "400"} ${ROW_SIZE}px ${FONT}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.c, plotX - 12, cy);

      // Right-hand metric tag (stage 1: foreign %, stage 2: rival %)
      if (stage === 1) {
        ctx.fillStyle = r.foreign_eez_pct >= 75 ? T.orange : T.muted;
        ctx.font = `${r.foreign_eez_pct >= 75 ? "600" : "400"} ${VAL_SIZE}px ${FONT}`;
        ctx.textAlign = "left";
        ctx.fillText(`${r.foreign_eez_pct.toFixed(0)}% foreign`, plotX + plotW + 10, cy);
      } else {
        ctx.fillStyle = r.rival_eez_pct >= 30 ? T.red : T.muted;
        ctx.font = `${r.rival_eez_pct >= 30 ? "600" : "400"} ${VAL_SIZE}px ${FONT}`;
        ctx.textAlign = "left";
        ctx.fillText(`${r.rival_eez_pct.toFixed(0)}% rival`, plotX + plotW + 10, cy);
      }

      api.addHitRect(
        [rect[0], cy - rowH / 2, rect[2], rowH],
        `<b>${r.c} (${r.bloc === "US" ? "U.S.-aligned" : "China-aligned"} UN bloc)</b>` +
          `Foreign EEZ share: <strong>${r.foreign_eez_pct.toFixed(1)}%</strong> · Opposing-bloc EEZ: <strong>${r.rival_eez_pct.toFixed(1)}%</strong><br>` +
          `Full route: Own ${r.own.toFixed(0)}% · Same-bloc ${r.same.toFixed(0)}% · Rival ${r.rival.toFixed(0)}% · High seas ${r.high.toFixed(0)}%`
      );
    });

    // Global 73-country median summary callout on top-right
    const medText =
      stage === 1
        ? `73-country median (EEZ share):  Foreign waters = ${ch.median_foreign_pct.toFixed(1)}%`
        : `73-country medians (EEZ share):  Foreign = ${ch.median_foreign_pct.toFixed(1)}%   ·   Opposing UN bloc = ${ch.median_rival_pct.toFixed(1)}%`;
    ctx.fillStyle = T.blue;
    ctx.font = `600 15px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(medText, plotX + plotW, plotY - 12);

    // Legend top-left
    drawLegendRow(
      ctx,
      stage === 1
        ? [
            { label: "Own EEZ", color: cOwn },
            { label: "Foreign EEZ (all sovereigns)", color: cForeign },
            { label: "High seas", color: cHigh },
          ]
        : [
            { label: "Own EEZ", color: cOwn },
            { label: "Foreign · same UN bloc", color: cSame },
            { label: "Foreign · opposing UN bloc", color: cRival },
            { label: "High seas", color: cHigh },
          ],
      plotX + (stage === 1 ? 215 : 275),
      plotY - 19,
      T,
      13.5
    );

    ctx.restore();
  }

  /* ========================================================================
     2. FACT 3 SCATTER (Left half of detour_hybrid — 2,225 ocean cells, clickable!)
     ======================================================================== */
  function drawFact3Scatter(api, state, meta, rect) {
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.fact3_cells) return;
    const { ctx, theme: T } = api;
    const cells = rm.fact3_cells;
    const prog = easeOut(meta.progress);
    const activeFocus = state.detourFocus || "global_risk";

    const xMin = 0, xMax = 3.5; // log10(val_bn): $1B to ~$3,160B
    const yMin = 0, yMax = 2.95; // log10(1 + detour_pct): 0% to ~890% (separates Panama/Gibraltar/Malacca/BaM!)
    const yMap = (pct) => clamp(Math.log10(1 + Math.max(0, pct)), yMin, yMax);

    const ax = api.drawAxes(rect, {
      xRange: [xMin, xMax],
      yRange: [yMin, yMax],
      xTicks: [
        { v: 0, label: "$1B" },
        { v: 1, label: "$10B" },
        { v: 2, label: "$100B" },
        { v: 3, label: "$1T" },
      ],
      yTicks: [
        { v: 0, label: "0%" },
        { v: Math.log10(11), label: "+10%" },
        { v: Math.log10(51), label: "+50%" },
        { v: Math.log10(201), label: "+200%" },
        { v: Math.log10(651), label: "+650%" },
      ],
      xLabel: "Baseline routed trade through cell (log scale)",
      yLabel: "TEU-weighted detour if closed (log scale)",
      pad: { left: 92, right: 18, top: 34, bottom: 52 },
    });

    const [ix, iy, iw, ih] = ax.innerRect;
    drawPanelTitle(ctx, "(a) 2,225 ocean cells: trade vs. detour", ix + iw / 2, rect[1] + 22, T.blue, TITLE_SIZE);

    // Click mapping from named Fact 3 cells to live Dijkstra detour views
    const CLICK_MAP = {
      "Bab el-Mandeb": "hex_31929",
      "Malacca": "hex_40348",
      "Panama": "hex_14594",
      "Taiwan Strait": "taiwan",
    };

    ctx.save();
    api.resetScreen();

    // Subtle horizontal guide: +30% detour threshold
    const [, y30] = ax.toPx(0, yMap(30));
    ctx.strokeStyle = T.faint;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ix, y30);
    ctx.lineTo(ix + iw, y30);
    ctx.stroke();
    ctx.setLineDash([]);

    const colFor = (pct) => {
      if (pct >= 100) return T.red;
      if (pct >= 30) return T.amber;
      if (pct >= 8) return T.teal;
      return T.isDark ? "#475569" : "#94a3b8";
    };

    // Draw points sorted low-to-high detour so chokepoints pop on top
    const isFocused = activeFocus !== "global_risk";
    const sorted = cells.slice().sort((a, b) => a[3] - b[3]);
    for (let i = 0; i < sorted.length; i++) {
      const c = sorted[i];
      const val = Math.max(1.0, c[2]);
      const lx = clamp(Math.log10(val), xMin, xMax);
      const ly = yMap(c[3]) * (isFocused ? 1 : prog);
      const [px, py] = ax.toPx(lx, ly);
      const isNamed = !!c[5];
      const clickView = CLICK_MAP[c[5]];
      const isSel = clickView && clickView === activeFocus;
      const isContrast = activeFocus === "hex_40348" && c[5] === "Taiwan Strait";
      const r = isSel ? 7.8 : isContrast ? 6.0 : isNamed ? 5.6 : c[3] >= 30 ? 3.5 : 2.3;

      // Animated spotlight halo ring around the focused chokepoint on the scatter!
      if (isSel) {
        const pulse = meta.motionPaused ? 0.35 : (meta.time * 0.8) % 1;
        ctx.beginPath();
        ctx.arc(px, py, 9 + pulse * 13, 0, Math.PI * 2);
        ctx.strokeStyle = T.blue;
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = (1 - pulse) * 0.72;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = colFor(c[3]);
      ctx.globalAlpha = isSel
        ? 1
        : isContrast
        ? 0.92
        : isFocused
        ? (isNamed ? 0.48 : 0.14)
        : (isNamed ? 0.96 : c[3] >= 30 ? 0.78 : 0.42);
      ctx.fill();
      if (isNamed || isSel) {
        ctx.strokeStyle = isSel ? T.blue : T.strokeContrast;
        ctx.lineWidth = isSel ? 2.6 : 1.3;
        ctx.globalAlpha = isFocused && !isSel && !isContrast ? 0.5 : 1;
        ctx.stroke();
      }

      if (isNamed || c[3] >= 45 || c[2] >= 650) {
        const title = c[5] || `Ocean cell (${c[1].toFixed(1)}°, ${c[0].toFixed(1)}°)`;
        const hint = clickView ? `<br><i>Click to animate live Dijkstra bypass →</i>` : "";
        api.addHitScreenCircle(
          [px, py],
          Math.max(r + 5, 10),
          `<b>${title}</b>Routed trade: <strong>$${c[2].toFixed(0)}B/yr</strong><br>TEU-weighted detour: <strong>+${c[3].toFixed(1)}%</strong>${hint}`,
          clickView ? () => meta.setView(clickView) : null
        );
      }
    }

    // Crisp non-overlapping callouts for headline chokepoints
    const callouts = [
      { name: "Panama",          dx: -10, dy: -6,  align: "right" },
      { name: "Gibraltar",       dx: -10, dy: 12,  align: "right" },
      { name: "Malacca",         dx: -10, dy: -13, align: "right" },
      { name: "Bab el-Mandeb",   dx: -10, dy: 15,  align: "right" },
      { name: "W. Eng. Channel", dx: -10, dy: -10, align: "right", short: "Eng. Channel" },
      { name: "Taiwan Strait",   dx: -10, dy: -12, align: "right", short: "Taiwan" },
    ];
    callouts.forEach((co) => {
      const rec = cells.find((c) => c[5] === co.name);
      if (!rec) return;
      const [px, py] = ax.toPx(clamp(Math.log10(Math.max(1, rec[2])), xMin, xMax), yMap(rec[3]) * (isFocused ? 1 : prog));
      const clickView = CLICK_MAP[co.name];
      const isSel = clickView === activeFocus;
      const isContrast = activeFocus === "hex_40348" && co.name === "Taiwan Strait";
      ctx.globalAlpha = isFocused && !isSel && !isContrast ? 0.36 : 1;
      const lbl = `${co.short || co.name} (+${Math.round(rec[3])}%)`;
      api.drawScreenLabel(lbl, [px, py], {
        dx: co.dx,
        dy: co.dy,
        align: co.align,
        size: isSel ? 13 : 12.5,
        weight: isSel ? "700" : "600",
        color: isSel ? T.blue : colFor(rec[3]),
        pill: true,
      });
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  /* ========================================================================
     3. FACT 4 HOP BARS (Left half of loops_hybrid — clickable chokepoints!)
     ======================================================================== */
  function drawFact4HopBars(api, state, meta, rect) {
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.hop_summary) return;
    const { ctx, theme: T } = api;
    const prog = easeOut(meta.progress);
    const activeChoke = state.hopChoke || "suez";
    const hopMax = state.hopMax != null ? Number(state.hopMax) : 3;

    const rows = [
      { key: "taiwan",    label: "Taiwan Strait",     clickable: true },
      { key: "malacca",   label: "Malacca Strait",    clickable: true },
      { key: "suez",      label: "Suez–Bab el-Mandeb",clickable: true },
      { key: "gibraltar", label: "Gibraltar",         clickable: false },
      { key: "dover",     label: "English Channel",   clickable: false },
      { key: "hormuz",    label: "Strait of Hormuz",  clickable: false },
      { key: "panama",    label: "Panama Canal",      clickable: true },
      { key: "__med__",   label: "Non-chokepoint\nmedian", clickable: false, h0: 0.04, h1: 0.09, h2: 0.16, h3: 0.24, services: 2 },
    ];

    const hopCols = T.isDark
      ? ["#f87171", "#fb923c", "#38bdf8", "#7dd3fc"]
      : ["#B84F49", "#D67E2C", "#1C7392", "#5C97B8"];

    const plotX = rect[0] + 158;
    const plotY = rect[1] + 34;
    const plotW = rect[2] - 222;
    const plotH = rect[3] - 86;
    const rowH = plotH / rows.length;
    const barH = Math.min(25, rowH * 0.56);
    const maxPct = 46;

    ctx.save();
    api.resetScreen();

    drawPanelTitle(ctx, "(a) World slots within 0–3 port calls (%)", plotX + plotW / 2, rect[1] + 22, T.blue, TITLE_SIZE);

    // Unified shared legend row along bottom (serves both bars AND right-hand map!)
    drawLegendRow(
      ctx,
      [
        { label: "Direct crossing (0)", color: hopCols[0] },
        { label: "+1 port call", color: hopCols[1] },
        { label: "+2 port calls", color: hopCols[2] },
        { label: "+3 port calls", color: hopCols[3] },
      ],
      800,
      LEG_Y,
      T,
      LEG_SIZE
    );

    // Gridlines
    [0, 10, 20, 30, 40].forEach((v) => {
      const x = plotX + (v / maxPct) * plotW;
      ctx.strokeStyle = v === 0 ? T.axis : T.gridLine;
      ctx.lineWidth = v === 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(x, plotY);
      ctx.lineTo(x, plotY + plotH);
      ctx.stroke();

      ctx.fillStyle = T.muted;
      ctx.font = `400 ${TICK_SIZE}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(`${v}%`, x, plotY + plotH + 8);
    });

    ctx.fillStyle = T.inkSoft;
    ctx.font = `600 ${AXIS_SIZE}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Share of global offered TEU slots (%)", plotX + plotW / 2, plotY + plotH + 30);

    rows.forEach((row, i) => {
      const rec = row.key === "__med__" ? row : rm.hop_summary[row.key];
      if (!rec) return;
      const cy = plotY + (i + 0.5) * rowH;
      const by = cy - barH / 2;
      const isSel = row.clickable && row.key === activeChoke;

      if (isSel) {
        ctx.fillStyle = T.shadeBlue;
        ctx.fillRect(rect[0] + 6, cy - rowH * 0.45, rect[2] - 12, rowH * 0.9);
      }

      const d0 = rec.h0;
      const d1 = Math.max(0, rec.h1 - rec.h0);
      const d2 = Math.max(0, rec.h2 - rec.h1);
      const d3 = Math.max(0, rec.h3 - rec.h2);
      const parts = [d0, d1, d2, d3];

      let curX = plotX;
      parts.forEach((val, hIdx) => {
        const w = (val / maxPct) * plotW * prog;
        if (w > 0.4) {
          ctx.fillStyle = hopCols[hIdx];
          ctx.globalAlpha = hIdx <= hopMax ? 0.96 : 0.22;
          ctx.fillRect(curX, by, w, barH);
          curX += w;
        }
      });
      ctx.globalAlpha = 1;

      const shownTot = hopMax === 0 ? rec.h0 : hopMax === 1 ? rec.h1 : hopMax === 2 ? rec.h2 : rec.h3;
      const totX = plotX + (shownTot / maxPct) * plotW * prog;
      ctx.fillStyle = isSel ? T.blue : T.ink;
      ctx.font = `${isSel ? "700" : "600"} ${VAL_SIZE}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(row.key === "__med__" ? "0.24%" : `${shownTot.toFixed(1)}%`, Math.max(curX, totX) + 7, cy);

      // Row label
      ctx.fillStyle = isSel ? T.blue : row.clickable ? T.ink : T.muted;
      ctx.font = `${isSel ? "700" : row.clickable ? "500" : "400"} ${ROW_SIZE}px ${FONT}`;
      drawMultiline(ctx, row.label, plotX - 10, cy, 16, "right", "middle");

      const hint = row.clickable ? `<br><i>Click bar to highlight rotation wave on map →</i>` : "";
      api.addHitRect(
        [rect[0] + 6, cy - rowH * 0.45, rect[2] - 12, rowH * 0.9],
        `<b>${rec.name || row.label}</b>Direct (0 calls): <strong>${rec.h0}%</strong> · ≤1 call: <strong>${rec.h1}%</strong> · ≤2 calls: <strong>${rec.h2}%</strong> · ≤3 calls: <strong>${rec.h3}%</strong>${rec.services ? `<br>Transiting services: <strong>${rec.services}</strong>` : ""}${hint}`,
        row.clickable ? () => meta.setView(row.key) : null
      );
    });

    ctx.restore();
  }

  /* ========================================================================
     4. PROPOSITION 2 DIAGNOSTIC TRIO (1,031 Markovian lanes — stepped 1->2->3)
     ======================================================================== */
  function drawProp2Trio(api, state, meta) {
    const p2 = window.FLW_CHARTS && window.FLW_CHARTS.prop2;
    if (!p2) return;
    const { ctx, theme: T } = api;
    const revealed = state.revealed != null ? Number(state.revealed) : 3;
    const prog = easeOut(meta.progress);

    const panels = [
      { idx: 0, title: "(a) Direct exposure only",       stat: p2.stats.exog, xLbl: "Direct exposure term (pp)",      accent: T.teal },
      { idx: 1, title: "(b) + Endogenous fleet & loops", stat: p2.stats.cap,  xLbl: "Exposure + shipping repricing", accent: T.blue },
      { idx: 2, title: "(c) + Terms of trade (Prop. 2)", stat: p2.stats.full, xLbl: "Full Prop. 2 sufficient stat",  accent: T.red },
    ];

    const grpCols = T.isDark
      ? ["#64748b", "#60a5fa", "#f87171", "#c084fc"]
      : ["#94a3b8", "#1d4ed8", "#c22b2b", "#7c3aed"];

    const [lo, hi] = p2.limits;
    const padGap = 28;
    const panelW = (FULL_RECT[2] - 2 * padGap) / 3;
    const topY = FULL_RECT[1];
    const panelH = FULL_RECT[3];

    ctx.save();
    api.resetScreen();

    panels.forEach((pan, pIdx) => {
      const rx = FULL_RECT[0] + pIdx * (panelW + padGap);
      const isDim = pIdx + 1 > revealed;
      const isNew = pIdx + 1 === revealed;
      const pAnim = isNew ? prog : 1;

      ctx.save();
      if (isDim) ctx.globalAlpha = 0.14;

      const ax = api.drawAxes([rx, topY, panelW, panelH], {
        xRange: [lo, hi],
        yRange: [lo, hi],
        xTicks: [
          { v: 0, label: "0" },
          { v: 0.02, label: "+0.02" },
          { v: 0.04, label: "+0.04" },
        ],
        yTicks: [
          { v: 0, label: "0" },
          { v: 0.02, label: "+0.02" },
          { v: 0.04, label: "+0.04" },
        ],
        xLabel: pan.xLbl,
        yLabel: pIdx === 0 ? "Exact GE gap (China − U.S., pp)" : "",
        pad: { left: pIdx === 0 ? 90 : 54, right: 16, top: 34, bottom: 52 },
      });

      const [ix, iy, iw, ih] = ax.innerRect;
      drawPanelTitle(ctx, pan.title, ix + iw / 2, topY + 22, pan.accent, TITLE_SIZE);

      // Zero axes & 45-degree exact-fit diagonal
      const [zx, zy] = ax.toPx(0, 0);
      ctx.strokeStyle = T.gridLine;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ix, zy); ctx.lineTo(ix + iw, zy);
      ctx.moveTo(zx, iy); ctx.lineTo(zx, iy + ih);
      ctx.stroke();

      const [d0x, d0y] = ax.toPx(lo, lo);
      const [d1x, d1y] = ax.toPx(hi, hi);
      ctx.strokeStyle = T.muted;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(d0x, d0y);
      ctx.lineTo(d1x, d1y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw all 1,031 Markovian lanes (third-party first, China/US on top)
      const pts = p2.pts;
      for (let g = 0; g <= 3; g++) {
        for (let i = 0; i < pts.length; i++) {
          const pt = pts[i];
          if (pt[4] !== g) continue;
          const xVal = clamp(pt[pan.idx], lo, hi);
          const yVal = clamp(pt[3], lo, hi);
          const curX = lo + (xVal - lo) * pAnim;
          const [px, py] = ax.toPx(curX, yVal);
          const r = 1.8 + pt[5] * 4.4;

          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fillStyle = grpCols[g];
          ctx.globalAlpha = isDim ? 0.14 : g === 0 ? 0.36 : 0.78;
          ctx.fill();

          if (!isDim && (pt[5] > 0.32 || i === p2.idx_shekou || i === p2.idx_felix || Math.abs(pt[3]) > 0.012)) {
            api.addHitScreenCircle(
              [px, py],
              Math.max(r + 4, 8),
              `<b>${pt[6]}</b>Exact GE gap (CN − US): <strong>${fmtSign(pt[3], 4)} pp</strong><br>` +
                `Direct exposure: ${fmtSign(pt[0], 4)} · +Fleet: ${fmtSign(pt[1], 4)} · Full Prop. 2: <strong>${fmtSign(pt[2], 4)}</strong>`
            );
          }
        }
      }

      // Highlight landmark lanes (Shekou->Singapore & Singapore->Felixstowe) + residual drop to 45°
      if (!isDim) {
        ctx.globalAlpha = 1;
        [
          { idx: p2.idx_shekou, name: "Shekou → Singapore", dx: pIdx === 0 ? 10 : -10, dy: -14, align: pIdx === 0 ? "left" : "right" },
          { idx: p2.idx_felix,  name: "Singapore → Felixstowe", dx: pIdx === 0 ? 10 : -10, dy: 16, align: pIdx === 0 ? "left" : "right" },
        ].forEach((lm) => {
          const pt = pts[lm.idx];
          if (!pt) return;
          const xv = clamp(pt[pan.idx], lo, hi);
          const yv = clamp(pt[3], lo, hi);
          const [px, py] = ax.toPx(xv, yv);
          const [diagX] = ax.toPx(yv, yv);
          // Subtle horizontal residual dashed guide to 45° exact-fit line on panels (a) & (b)
          if (Math.abs(diagX - px) > 12 && pIdx < 2) {
            ctx.save();
            ctx.strokeStyle = T.red;
            ctx.globalAlpha = 0.42;
            ctx.lineWidth = 1.3;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(diagX, py);
            ctx.stroke();
            ctx.restore();
          }
          ctx.beginPath();
          ctx.arc(px, py, 6.2, 0, Math.PI * 2);
          ctx.strokeStyle = T.ink;
          ctx.lineWidth = 2.0;
          ctx.stroke();
          if (pIdx === 0 || pIdx === 2) {
            api.drawScreenLabel(lm.name, [px, py], {
              dx: lm.dx, dy: lm.dy, align: lm.align, size: 12, weight: "600", color: T.ink, pill: true,
            });
          }
        });
      }

      // Crisp R^2 / slope metric badge in top-left of panel
      ctx.globalAlpha = isDim ? 0.25 : 1;
      ctx.fillStyle = pan.accent;
      ctx.font = `700 17.5px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`R² = ${pan.stat.r2.toFixed(1)}%`, ix + 12, iy + 8);
      ctx.fillStyle = T.muted;
      ctx.font = `500 13.5px ${FONT}`;
      ctx.fillText(`slope = ${pan.stat.slope.toFixed(2)}`, ix + 12, iy + 30);

      ctx.restore();
    });

    // Shared clean legend below all 3 panels
    drawLegendRow(
      ctx,
      [
        { label: "China–U.S. lane", color: grpCols[3], kind: "dot" },
        { label: "China-linked lane", color: grpCols[2], kind: "dot" },
        { label: "U.S.-linked lane", color: grpCols[1], kind: "dot" },
        { label: "Third-country lane", color: grpCols[0], kind: "dot" },
        { label: "45° exact fit", color: T.muted, kind: "line", dash: [5, 4], width: 1.5 },
      ],
      800,
      LEG_Y,
      T,
      LEG_SIZE
    );

    ctx.restore();
  }

  /* ========================================================================
     5. RED SEA MONTHLY EVENT STUDIES (Panjiva & U.S. Census — live 95% CIs!)
     ======================================================================== */
  function drawEventPanel(api, rect, series, opts, prog, isDim) {
    const { ctx, theme: T } = api;
    ctx.save();
    if (isDim) ctx.globalAlpha = 0.14;

    const ax = api.drawAxes(rect, {
      xRange: [-5.4, 8.4],
      yRange: opts.yRange,
      xTicks: [
        { v: -5, label: "−5" },
        { v: -3, label: "−3" },
        { v: -1, label: "−1" },
        { v: 1, label: "+1" },
        { v: 3, label: "+3" },
        { v: 5, label: "+5" },
        { v: 7, label: "+7" },
      ],
      yTicks: opts.yTicks,
      xLabel: "Months relative to Dec 2023 attacks (Nov 2023 = 0)",
      yLabel: opts.yLabel,
      pad: { left: 88, right: 20, top: 34, bottom: 52 },
    });

    const [ix, iy, iw, ih] = ax.innerRect;
    drawPanelTitle(ctx, opts.title, ix + iw / 2, rect[1] + 22, T.blue, TITLE_SIZE);

    // Zero baseline & shock onset line (m = 0)
    const [, y0] = ax.toPx(0, 0);
    const [xShock] = ax.toPx(0, 0);
    ctx.strokeStyle = T.muted;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(ix, y0);
    ctx.lineTo(ix + iw, y0);
    ctx.stroke();

    ctx.strokeStyle = T.red;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(xShock, iy);
    ctx.lineTo(xShock, iy + ih);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = T.red;
    ctx.font = `600 12.5px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Red Sea crisis (Dec 2023)", xShock + 6, iy + 6);

    const nShow = Math.max(2, Math.round(series.length * prog));
    const vis = series.slice(0, nShow);

    // 95% CI shaded ribbon
    if (vis.length >= 2) {
      const upper = vis.map((d) => ax.toPx(d.m, clamp(d.hi, opts.yRange[0], opts.yRange[1])));
      const lower = vis.slice().reverse().map((d) => ax.toPx(d.m, clamp(d.lo, opts.yRange[0], opts.yRange[1])));
      api.drawPolygon([...upper, ...lower], {
        fill: T.isDark ? "rgba(148, 163, 184, 0.18)" : "rgba(30, 41, 59, 0.11)",
        stroke: null,
      });
    }

    // Observed Data series (slate/ink solid line + error bars + dots)
    const dataCol = T.isDark ? "#e2e8f0" : "#1e293b";
    const dataPts = vis.map((d) => ax.toPx(d.m, d.d));
    api.drawCurve(dataPts, { color: dataCol, width: 2.8, frac: 1 });

    // Model prediction curve (crimson dashed line + open squares)
    const modVis = vis.filter((d) => d.mod != null);
    if (modVis.length >= 2) {
      const modPts = modVis.map((d) => ax.toPx(d.m, d.mod));
      api.drawCurve(modPts, { color: T.red, width: 2.8, dash: [7, 5], frac: 1 });
    }

    // Points & interactive hover tooltips
    vis.forEach((d) => {
      const [px, py] = ax.toPx(d.m, d.d);
      const [, yLo] = ax.toPx(d.m, clamp(d.lo, opts.yRange[0], opts.yRange[1]));
      const [, yHi] = ax.toPx(d.m, clamp(d.hi, opts.yRange[0], opts.yRange[1]));
      ctx.strokeStyle = dataCol;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = isDim ? 0.14 : 0.45;
      ctx.beginPath();
      ctx.moveTo(px, yLo);
      ctx.lineTo(px, yHi);
      ctx.stroke();

      ctx.globalAlpha = isDim ? 0.14 : 1;
      ctx.fillStyle = dataCol;
      ctx.beginPath();
      ctx.arc(px, py, 4.4, 0, Math.PI * 2);
      ctx.fill();

      if (d.mod != null) {
        const [, mpy] = ax.toPx(d.m, d.mod);
        ctx.fillStyle = T.red;
        ctx.fillRect(px - 3.6, mpy - 3.6, 7.2, 7.2);
      }

      if (!isDim) {
        const u = opts.unit;
        const mLabel = d.m < 0 ? `t = ${d.m}` : d.m === 0 ? "Dec 2023" : `t = +${d.m}`;
        api.addHitScreenCircle(
          [px, py],
          12,
          `<b>${opts.short} (${mLabel})</b>Data DiD: <strong>${fmtSign(d.d, opts.dec)}${u}</strong> (95% CI [${fmtSign(d.lo, opts.dec)}, ${fmtSign(d.hi, opts.dec)}])` +
            (d.mod != null ? `<br>Recursive model: <strong>${fmtSign(d.mod, opts.dec)}${u}</strong>` : "")
        );
      }
    });

    ctx.restore();
  }

  function drawRedSeaEvents(api, state, meta) {
    const ev = window.FLW_CHARTS && window.FLW_CHARTS.red_sea_events;
    if (!ev) return;
    const { ctx, theme: T } = api;
    const revealed = state.revealed != null ? Number(state.revealed) : 2;
    const pair = state.evPair || "main";
    const prog = easeOut(meta.progress);

    const configs = {
      main: [
        {
          series: ev.suez_share,
          title: "(a) U.S. imports via Suez Canal (Panjiva)",
          short: "Suez share",
          yLabel: "DiD slope on Suez exposure (pp)",
          yRange: [-115, 20],
          yTicks: [
            { v: -100, label: "−100" },
            { v: -75, label: "−75" },
            { v: -50, label: "−50" },
            { v: -25, label: "−25" },
            { v: 0, label: "0" },
          ],
          unit: " pp",
          dec: 1,
        },
        {
          series: ev.freight_unit,
          title: "(b) Unit freight cost (U.S. Census HTS-10)",
          short: "Unit freight",
          yLabel: "DiD slope (log points)",
          yRange: [-0.25, 0.88],
          yTicks: [
            { v: -0.2, label: "−0.2" },
            { v: 0, label: "0" },
            { v: 0.2, label: "+0.2" },
            { v: 0.4, label: "+0.4" },
            { v: 0.6, label: "+0.6" },
            { v: 0.8, label: "+0.8" },
          ],
          unit: " log pts",
          dec: 2,
        },
      ],
      backup: [
        {
          series: ev.cape_share,
          title: "(a) U.S. imports via Cape of Good Hope (Panjiva)",
          short: "Cape share",
          yLabel: "DiD slope on Suez exposure (pp)",
          yRange: [-20, 115],
          yTicks: [
            { v: 0, label: "0" },
            { v: 25, label: "+25" },
            { v: 50, label: "+50" },
            { v: 75, label: "+75" },
            { v: 100, label: "+100" },
          ],
          unit: " pp",
          dec: 1,
        },
        {
          series: ev.log_teu,
          title: "(b) Matched container cargo volume (Panjiva log TEU)",
          short: "Matched cargo",
          yLabel: "DiD slope (log TEU)",
          yRange: [-0.95, 0.45],
          yTicks: [
            { v: -0.8, label: "−0.8" },
            { v: -0.4, label: "−0.4" },
            { v: 0, label: "0" },
            { v: 0.4, label: "+0.4" },
          ],
          unit: " log pts",
          dec: 2,
        },
      ],
      adval: [
        {
          series: ev.freight_adval,
          title: "(a) Ad-valorem freight rate (U.S. Census CIF / value)",
          short: "Ad-valorem freight",
          yLabel: "DiD slope (log points)",
          yRange: [-0.25, 0.88],
          yTicks: [
            { v: -0.2, label: "−0.2" },
            { v: 0, label: "0" },
            { v: 0.2, label: "+0.2" },
            { v: 0.4, label: "+0.4" },
            { v: 0.6, label: "+0.6" },
            { v: 0.8, label: "+0.8" },
          ],
          unit: " log pts",
          dec: 2,
        },
        {
          series: ev.freight_unit,
          title: "(b) Unit freight cost (U.S. Census HTS-10)",
          short: "Unit freight",
          yLabel: "DiD slope (log points)",
          yRange: [-0.25, 0.88],
          yTicks: [
            { v: -0.2, label: "−0.2" },
            { v: 0, label: "0" },
            { v: 0.2, label: "+0.2" },
            { v: 0.4, label: "+0.4" },
            { v: 0.6, label: "+0.6" },
            { v: 0.8, label: "+0.8" },
          ],
          unit: " log pts",
          dec: 2,
        },
      ],
    };

    const chosen = configs[pair] || configs.main;
    drawEventPanel(api, DUAL_LEFT, chosen[0].series, chosen[0], revealed === 1 ? prog : 1, false);
    drawEventPanel(api, DUAL_RIGHT, chosen[1].series, chosen[1], revealed >= 2 ? prog : 0.01, revealed < 2);

    ctx.save();
    api.resetScreen();
    drawLegendRow(
      ctx,
      [
        { label: "Data (95% CI shaded)", color: T.isDark ? "#e2e8f0" : "#1e293b", kind: "line", width: 2.8 },
        { label: "Full recursive model", color: T.red, kind: "line", dash: [7, 5], width: 2.8 },
      ],
      800,
      LEG_Y,
      T,
      LEG_SIZE
    );
    ctx.restore();
  }

  /* ========================================================================
     6. RED SEA 4-MARGIN HORSE-RACE BARS (Stepped: 1 Data -> 2 +Full -> 3 All)
     ======================================================================== */
  function drawRedSeaHorserace(api, state, meta) {
    const hr = window.FLW_CHARTS && window.FLW_CHARTS.red_sea_horserace;
    if (!hr) return;
    const { ctx, theme: T } = api;
    const stage = state.stage != null ? Number(state.stage) : 3;
    const prog = easeOut(meta.progress);

    const seriesDefs = [
      { key: "data",    label: "Data (±1 SE)",                 color: T.isDark ? "#cbd5e1" : "#334155", minStage: 1 },
      { key: "full",    label: "Full model (ε̄ˢ = 3)",          color: T.red,                            minStage: 2 },
      { key: "elastic", label: "Elastic Markovian (ε̄ˢ = 19)",  color: T.amber,                          minStage: 3 },
      { key: "fixed",   label: "Fixed link qₑ",                color: T.teal,                           minStage: 3 },
    ];

    function drawSub(rect, rows, cfg) {
      const plotX = rect[0] + 152;
      const plotY = rect[1] + 34;
      const plotW = rect[2] - 208;
      const plotH = rect[3] - 86;
      const [xLo, xHi] = cfg.xRange;
      const toX = (v) => plotX + ((v - xLo) / (xHi - xLo)) * plotW;

      ctx.save();
      api.resetScreen();
      drawPanelTitle(ctx, cfg.title, plotX + plotW / 2, rect[1] + 22, T.blue, TITLE_SIZE);

      // Vertical gridlines
      cfg.ticks.forEach((t) => {
        const x = toX(t.v);
        ctx.strokeStyle = t.v === 0 ? T.axis : T.gridLine;
        ctx.lineWidth = t.v === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x, plotY);
        ctx.lineTo(x, plotY + plotH);
        ctx.stroke();

        ctx.fillStyle = T.muted;
        ctx.font = `400 ${TICK_SIZE}px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(t.label, x, plotY + plotH + 8);
      });

      // Bottom x-axis rule & label
      ctx.strokeStyle = T.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(plotX, plotY + plotH);
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.stroke();

      ctx.fillStyle = T.inkSoft;
      ctx.font = `600 ${AXIS_SIZE}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText(cfg.xLabel, plotX + plotW / 2, plotY + plotH + 30);

      const groupH = plotH / rows.length;
      const barH = 26;
      const barGap = 5;
      const zeroX = toX(0);

      rows.forEach((row, rIdx) => {
        const cy = plotY + (rIdx + 0.5) * groupH;
        const startY = cy - (4 * barH + 3 * barGap) / 2;

        ctx.fillStyle = T.ink;
        ctx.font = `500 ${ROW_SIZE}px ${FONT}`;
        drawMultiline(ctx, row.label, plotX - 14, cy, 18, "right", "middle");

        seriesDefs.forEach((sd, sIdx) => {
          if (stage < sd.minStage) return;
          const by = startY + sIdx * (barH + barGap);
          const isNew = stage === sd.minStage;
          const anim = isNew ? prog : 1;
          const rawVal = row[sd.key];
          const val = rawVal * anim;
          const xVal = toX(val);
          const xLeft = Math.min(zeroX, xVal);
          const w = Math.abs(xVal - zeroX);

          if (Math.abs(rawVal) < 0.001 && sd.key === "fixed") {
            ctx.fillStyle = sd.color;
            ctx.beginPath();
            ctx.arc(zeroX, by + barH / 2, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = `700 ${VAL_SIZE}px ${FONT}`;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText("0.00 (fixed)", zeroX + 12, by + barH / 2);
          } else {
            ctx.fillStyle = sd.color;
            ctx.fillRect(xLeft, by, Math.max(2, w), barH);

            // ±1 SE whisker on Data bar
            if (sd.key === "data" && row.se) {
              const xLoErr = toX(rawVal - row.se);
              const xHiErr = toX(rawVal + row.se);
              const ey = by + barH / 2;
              ctx.strokeStyle = T.ink;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(xLoErr, ey);
              ctx.lineTo(xHiErr, ey);
              ctx.moveTo(xLoErr, ey - 5); ctx.lineTo(xLoErr, ey + 5);
              ctx.moveTo(xHiErr, ey - 5); ctx.lineTo(xHiErr, ey + 5);
              ctx.stroke();
            }

            // Direct numeric label
            const lblStr = row.unit === "pp" ? `${Math.round(rawVal)} pp` : fmtSign(rawVal, 2);
            const anchorX =
              sd.key === "data" && row.se && rawVal >= 0
                ? toX(rawVal + row.se) + 8
                : rawVal >= 0
                ? xVal + 8
                : zeroX + 8;
            ctx.fillStyle = sd.color;
            ctx.font = `700 ${VAL_SIZE}px ${FONT}`;
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(lblStr, anchorX, by + barH / 2);
          }

          const jp = row[`${sd.key}_jp`];
          const jpTxt = jp ? `<br>ACD J-test vs. data: <strong>p = ${jp}</strong>` : `<br>Standard error: ±${row.se}`;
          api.addHitRect(
            [plotX, by, plotW, barH],
            `<b>${row.label.replace("\n", " ")} · ${sd.label}</b>DiD slope on Suez exposure: <strong>${row.unit === "pp" ? `${rawVal} pp` : fmtSign(rawVal, 2)}</strong>${jpTxt}`
          );
        });
      });

      ctx.restore();
    }

    drawSub(DUAL_LEFT, hr.rerouting, {
      title: "(a) U.S. import rerouting (Panjiva)",
      xRange: [0, 124],
      ticks: [
        { v: 0, label: "0" },
        { v: 25, label: "25" },
        { v: 50, label: "50" },
        { v: 75, label: "75" },
        { v: 100, label: "100" },
      ],
      xLabel: "DiD slope on Suez exposure (pp)",
    });

    drawSub(DUAL_RIGHT, hr.freight_cargo, {
      title: "(b) Freight & cargo response",
      xRange: [-0.66, 0.78],
      ticks: [
        { v: -0.5, label: "−0.5" },
        { v: -0.25, label: "−0.25" },
        { v: 0, label: "0" },
        { v: 0.25, label: "+0.25" },
        { v: 0.5, label: "+0.5" },
      ],
      xLabel: "DiD slope on Suez exposure (log points)",
    });

    ctx.save();
    api.resetScreen();
    drawLegendRow(
      ctx,
      seriesDefs.filter((s) => stage >= s.minStage).map((s) => ({ label: s.label, color: s.color })),
      800,
      LEG_Y,
      T,
      LEG_SIZE
    );
    ctx.restore();
  }

  /* ========================================================================
     7. 912 CLOSURES SCATTER & RANK TAIL DISTRIBUTION (#24/global-closures)
     ======================================================================== */
  function drawClosures912Charts(api, state, meta) {
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.closures_912) return;
    const { ctx, theme: T } = api;
    const rows = rm.closures_912;
    const revealed = state.revealed != null ? Number(state.revealed) : 2;
    const prog = easeOut(meta.progress);

    // LEFT PANEL: Direct PE (S) vs. Full GE (unified DUAL_LEFT)
    const rLeft = DUAL_LEFT;
    const axL = api.drawAxes(rLeft, {
      xRange: [0, 3.15], // log10(1 + bn): $0 to $1,400B
      yRange: [0, 3.15],
      xTicks: [
        { v: 0, label: "$0" },
        { v: 1, label: "$10B" },
        { v: 2, label: "$100B" },
        { v: 3, label: "$1T" },
      ],
      yTicks: [
        { v: 0, label: "$0" },
        { v: 1, label: "$10B" },
        { v: 2, label: "$100B" },
        { v: 3, label: "$1T" },
      ],
      xLabel: "Direct detour loss S (exogenous freight, log scale)",
      yLabel: "Full multi-stop GE loss (log scale)",
      pad: { left: 90, right: 20, top: 34, bottom: 52 },
    });

    const [ixL, iyL, iwL, ihL] = axL.innerRect;
    drawPanelTitle(ctx, "(a) Direct PE vs. Full GE across all 912 closures", ixL + iwL / 2, rLeft[1] + 22, T.blue, TITLE_SIZE);

    ctx.save();
    api.resetScreen();

    // 45° (1x) and 5x amplification guide lines
    const [a0x, a0y] = axL.toPx(0, 0);
    const [a1x, a1y] = axL.toPx(3.15, 3.15);
    ctx.strokeStyle = T.muted;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(a0x, a0y);
    ctx.lineTo(a1x, a1y);
    ctx.stroke();

    const [m0x, m0y] = axL.toPx(0.3, 1.0);
    const [m1x, m1y] = axL.toPx(2.45, 3.15);
    ctx.strokeStyle = T.red;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(m0x, m0y);
    ctx.lineTo(m1x, m1y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    ctx.fillStyle = T.muted;
    ctx.font = `500 12.5px ${FONT}`;
    ctx.textAlign = "right";
    const [gx1, gy1] = axL.toPx(2.96, 2.54);
    ctx.fillText("1× (PE = GE)", gx1, gy1);
    ctx.fillStyle = T.red;
    const [gx5, gy5] = axL.toPx(1.52, 2.40);
    ctx.fillText("5× amplification", gx5, gy5);

    const pL = revealed === 1 ? prog : 1;
    const sorted = rows.slice().sort((a, b) => a[3] - b[3]);
    sorted.forEach((r) => {
      const lx = Math.log10(1 + Math.max(0, r[4]));
      const ly = Math.log10(1 + Math.max(0, r[3]));
      const curY = lx + (ly - lx) * pL;
      const [px, py] = axL.toPx(lx, curY);
      const isNamed = !!r[9];
      const rad = isNamed ? 6.2 : r[3] >= 100 ? 4.2 : 2.6;
      const col = r[3] >= 300 ? T.red : r[3] >= 60 ? T.amber : r[3] >= 15 ? T.blue : T.faint;

      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = isNamed ? 0.96 : r[3] >= 30 ? 0.72 : 0.42;
      ctx.fill();
      if (isNamed) {
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }

      if (isNamed || r[3] >= 35) {
        const mult = r[4] > 0.5 ? `${(r[3] / r[4]).toFixed(1)}×` : "—";
        api.addHitScreenCircle(
          [px, py],
          Math.max(rad + 4, 9),
          `<b>${r[9] || `Ocean hex #${r[0]}`}</b>Full GE loss: <strong>${fmtBn(r[3])}</strong> (${mult} direct)<br>Direct detour S: <strong>${fmtBn(r[4])}</strong> · Freight F: +${fmtBn(r[5])}`
        );
      }
    });

    ctx.globalAlpha = 1;
    const namedPts = [
      { tid: 31929, short: "Bab el-Mandeb", dx: -12, dy: -12, align: "right" },
      { tid: 40348, short: "Malacca",       dx: 12,  dy: -10, align: "left" },
      { tid: 25344, short: "Gibraltar",     dx: 12,  dy: 14,  align: "left" },
      { tid: 14594, short: "Panama",        dx: -12, dy: 14,  align: "right" },
    ];
    namedPts.forEach((np) => {
      const rec = rows.find((x) => x[0] === np.tid);
      if (!rec) return;
      const lx = Math.log10(1 + Math.max(0, rec[4]));
      const ly = Math.log10(1 + Math.max(0, rec[3]));
      const [px, py] = axL.toPx(lx, lx + (ly - lx) * pL);
      api.drawScreenLabel(`${np.short} (${fmtBn(rec[3])})`, [px, py], {
        dx: np.dx, dy: np.dy, align: np.align, size: 12.5, weight: "600", color: T.red, pill: true,
      });
    });

    // RIGHT PANEL: Rank-loss tail distribution (Direct PE vs Full GE)
    const rRight = DUAL_RIGHT;
    ctx.save();
    if (revealed < 2) ctx.globalAlpha = 0.14;

    const axR = api.drawAxes(rRight, {
      xRange: [0, 3.0], // log10(rank): 1 to 912
      yRange: [0, 1180],
      xTicks: [
        { v: 0, label: "#1" },
        { v: 1, label: "#10" },
        { v: 2, label: "#100" },
        { v: 2.96, label: "#912" },
      ],
      yTicks: [
        { v: 0, label: "$0" },
        { v: 250, label: "$250B" },
        { v: 500, label: "$500B" },
        { v: 750, label: "$750B" },
        { v: 1000, label: "$1.0T" },
      ],
      xLabel: "Ocean cell rank by global welfare loss (log rank)",
      yLabel: "Global EV welfare loss ($B / yr)",
      pad: { left: 94, right: 20, top: 34, bottom: 52 },
    });

    const [ixR, iyR, iwR] = axR.innerRect;
    drawPanelTitle(ctx, "(b) Extreme tail concentration across 912 closures", ixR + iwR / 2, rRight[1] + 22, T.blue, TITLE_SIZE);

    const geSorted = rows.map((r) => Math.max(0, r[3])).sort((a, b) => b - a);
    const peSorted = rows.map((r) => Math.max(0, r[4])).sort((a, b) => b - a);

    // Sample smooth rank curve points (1..30 densely + log-spaced up to 912)
    const sampleRanks = [];
    for (let k = 1; k <= 30; k++) sampleRanks.push(k);
    for (let k = 35; k <= 120; k += 5) sampleRanks.push(k);
    for (let k = 140; k <= rows.length; k += 20) sampleRanks.push(k);
    if (sampleRanks[sampleRanks.length - 1] !== rows.length) sampleRanks.push(rows.length);

    const gePts = sampleRanks.map((rk) => axR.toPx(Math.log10(rk), geSorted[rk - 1]));
    const pePts = sampleRanks.map((rk) => axR.toPx(Math.log10(rk), peSorted[rk - 1]));

    const pR = revealed >= 2 ? prog : 0.05;
    // Shaded amplification gap between Full GE and Direct PE
    if (revealed >= 2) {
      const cut = Math.max(2, Math.floor(gePts.length * pR));
      api.drawPolygon([...gePts.slice(0, cut), ...pePts.slice(0, cut).reverse()], {
        fill: T.shadeRed,
        stroke: null,
      });
    }
    api.drawCurve(gePts, { color: T.red, width: 3.0, frac: pR });
    api.drawCurve(pePts, { color: T.teal, width: 2.6, dash: [7, 5], frac: pR });

    if (revealed >= 2 && pR > 0.7) {
      const [x1, y1] = axR.toPx(0, geSorted[0]);
      api.drawScreenLabel("Full multi-stop GE (top = $1.08T)", [x1, y1], {
        dx: 14, dy: 4, align: "left", size: 13.5, weight: "600", color: T.red, pill: true,
      });
      const [xp1, yp1] = axR.toPx(0, peSorted[0]);
      api.drawScreenLabel("Direct PE only (top = $153B)", [xp1, yp1], {
        dx: 14, dy: -2, align: "left", size: 13.5, weight: "600", color: T.teal, pill: true,
      });
    }

    ctx.restore();
    ctx.restore();
  }

  /* ========================================================================
     8. SHAPLEY CHANNEL DECOMPOSITION (#26/decomposition — World / China / U.S.)
     ======================================================================== */
  function drawShapleyChart(api, state, meta) {
    const sh = window.FLW_CHARTS && window.FLW_CHARTS.shapley;
    if (!sh) return;
    const { ctx, theme: T } = api;
    const region = state.shapleyRegion || "world";
    const stage = state.shapleyStage != null ? Number(state.shapleyStage) : 3; // 1=S+C, 2=+Fleet pool, 3=+Loops+ToT+Net
    const rows = sh[region] || sh.world;
    const prog = easeOut(meta.progress);

    const channels = [
      { key: "direct",      label: "Direct detour (S)",    color: T.isDark ? "#94a3b8" : "#475569", minStage: 1 },
      { key: "reroute",     label: "Rerouting relief (C)", color: T.teal,                            minStage: 1 },
      { key: "local_fleet", label: "Local fleet",          color: T.blue,                            minStage: 2 },
      { key: "shared_pool", label: "Shared fleet pool",    color: T.amber,                           minStage: 2 },
      { key: "loops",       label: "Multi-stop loops",     color: T.red,                             minStage: 3 },
      { key: "tot",         label: "Terms of trade (P)",   color: T.isDark ? "#c084fc" : "#7c3aed",  minStage: 3 },
    ];

    // Lock x-axis bounds across ALL 6 channels so axis NEVER jumps between stages 1 → 2 → 3!
    let minNeg = 0, maxPos = 0;
    rows.forEach((r) => {
      let neg = 0, pos = 0;
      channels.forEach((c) => {
        if (r[c.key] < 0) neg += r[c.key];
        else pos += r[c.key];
      });
      minNeg = Math.min(minNeg, neg, r.total);
      maxPos = Math.max(maxPos, pos, r.total);
    });
    const xLo = Math.min(-0.2, Math.floor((minNeg * 1.15) * 10) / 10);
    const xHi = Math.max(0.4, Math.ceil((maxPos * 1.15) * 10) / 10);

    const rect = FULL_RECT;
    const plotX = rect[0] + 178;
    const plotY = rect[1] + 34;
    const plotW = rect[2] - 274;
    const plotH = rect[3] - 86;
    const toX = (v) => plotX + ((v - xLo) / (xHi - xLo)) * plotW;

    ctx.save();
    api.resetScreen();

    const stageSub =
      stage === 1
        ? " · Step 1: Direct detour & rerouting relief"
        : stage === 2
        ? " · Step 2: + Local & shared global fleet"
        : "";
    const regionTitles = {
      world: `Shapley channel decomposition · World (GDP-weighted, pp EV loss)${stageSub}`,
      china: `Shapley channel decomposition · China (pp EV welfare loss)${stageSub}`,
      us:    `Shapley channel decomposition · United States (pp EV welfare loss)${stageSub}`,
    };
    drawPanelTitle(ctx, regionTitles[region] || regionTitles.world, plotX + plotW / 2, rect[1] + 22, T.blue, TITLE_SIZE);

    // Nice tick spacing
    const span = xHi - xLo;
    const step = span > 2.5 ? 0.5 : span > 1.0 ? 0.25 : 0.1;
    const tStart = Math.ceil(xLo / step) * step;
    for (let v = tStart; v <= xHi + 1e-6; v += step) {
      const rv = Math.round(v * 100) / 100;
      const x = toX(rv);
      ctx.strokeStyle = Math.abs(rv) < 1e-4 ? T.axis : T.gridLine;
      ctx.lineWidth = Math.abs(rv) < 1e-4 ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(x, plotY);
      ctx.lineTo(x, plotY + plotH);
      ctx.stroke();

      ctx.fillStyle = T.muted;
      ctx.font = `400 ${TICK_SIZE}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(Math.abs(rv) < 1e-4 ? "0" : fmtSign(rv, step < 0.25 ? 1 : 2), x, plotY + plotH + 8);
    }

    ctx.fillStyle = T.inkSoft;
    ctx.font = `600 ${AXIS_SIZE}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Contribution to welfare loss (percentage points; negative = relief / gain)", plotX + plotW / 2, plotY + plotH + 30);

    const rowH = plotH / rows.length;
    const barH = Math.min(34, rowH * 0.54);

    rows.forEach((r, i) => {
      const cy = plotY + (i + 0.5) * rowH;
      const by = cy - barH / 2;

      let posAcc = 0;
      let negAcc = 0;
      let subSum = 0;
      channels.forEach((chItem) => {
        if (stage < chItem.minStage) return;
        const anim = stage === chItem.minStage ? prog : 1;
        const val = r[chItem.key] * anim;
        subSum += r[chItem.key];
        if (val >= 0) {
          const x0 = toX(posAcc);
          const x1 = toX(posAcc + val);
          if (x1 - x0 > 0.5) {
            ctx.fillStyle = chItem.color;
            ctx.fillRect(x0, by, x1 - x0, barH);
          }
          posAcc += val;
        } else {
          const x0 = toX(negAcc + val);
          const x1 = toX(negAcc);
          if (x1 - x0 > 0.5) {
            ctx.fillStyle = chItem.color;
            ctx.fillRect(x0, by, x1 - x0, barH);
          }
          negAcc += val;
        }
      });

      // Net GE diamond marker appears cleanly on stage 3
      if (stage >= 3) {
        const netX = toX(r.total);
        ctx.fillStyle = T.ink;
        ctx.beginPath();
        ctx.moveTo(netX, cy - 8);
        ctx.lineTo(netX + 8, cy);
        ctx.lineTo(netX, cy + 8);
        ctx.lineTo(netX - 8, cy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Right-margin readout (subtotal on stages 1–2, exact net GE on stage 3)
      ctx.fillStyle = stage >= 3 ? T.ink : T.muted;
      ctx.font = `${stage >= 3 ? "700" : "500"} ${VAL_SIZE}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const dispVal = stage >= 3 ? r.total : subSum;
      ctx.fillText(`${stage < 3 ? fmtSign(dispVal, 2) : dispVal.toFixed(2)} pp`, plotX + plotW + 14, cy);

      // Left corridor label
      ctx.fillStyle = T.ink;
      ctx.font = `600 ${ROW_SIZE}px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText(r.corridor, plotX - 14, cy);

      api.addHitRect(
        [rect[0], cy - rowH / 2, rect[2], rowH],
        `<b>${r.corridor} (${region.toUpperCase()}) · Net loss: ${r.total.toFixed(2)} pp</b>` +
          `Direct detour S: ${fmtSign(r.direct, 2)} · Rerouting C: ${fmtSign(r.reroute, 2)}<br>` +
          `Local fleet: ${fmtSign(r.local_fleet, 2)} · Shared pool: ${fmtSign(r.shared_pool, 2)} · Multi-stop loops: <strong>${fmtSign(r.loops, 2)}</strong> · ToT: ${fmtSign(r.tot, 2)}`
      );
    });

    // Unified shared legend row along bottom
    const legendItems = channels
      .filter((c) => stage >= c.minStage)
      .map((c) => ({ label: c.label, color: c.color }));
    if (stage >= 3) legendItems.push({ label: "Net GE loss", color: T.ink, kind: "diamond" });
    drawLegendRow(ctx, legendItems, 800, LEG_Y, T, LEG_SIZE);

    ctx.restore();
  }

  /* ========================================================================
     9. TAIWAN BLOCKADE COUNTRY LOSS BARS (Left half of taiwan_blockade_hybrid)
     ======================================================================== */
  function drawTaiwanCountries(api, state, meta, rect) {
    const tw = window.FLW_CHARTS && window.FLW_CHARTS.taiwan;
    if (!tw || !tw.countries) return;
    const { ctx, theme: T } = api;
    const rows = tw.countries;
    const stage = state.twStage != null ? Number(state.twStage) : 2; // 1 = Taiwan spotlight, 2 = Full spillovers & China
    const prog = easeOut(meta.progress);

    const plotX = rect[0] + 138;
    const plotY = rect[1] + 34;
    const plotW = rect[2] - 212;
    const plotH = rect[3] - 86;
    const xLo = -1.2, xHi = 11.8;
    const toX = (v) => plotX + ((v - xLo) / (xHi - xLo)) * plotW;
    const zeroX = toX(0);

    ctx.save();
    api.resetScreen();
    drawPanelTitle(ctx, "(a) Welfare loss under Taiwan blockade (pp)", plotX + plotW / 2 - 12, rect[1] + 22, T.blue, TITLE_SIZE);

    [0, 2, 4, 6, 8, 10].forEach((v) => {
      const x = toX(v);
      ctx.strokeStyle = v === 0 ? T.axis : T.gridLine;
      ctx.lineWidth = v === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, plotY);
      ctx.lineTo(x, plotY + plotH);
      ctx.stroke();

      ctx.fillStyle = T.muted;
      ctx.font = `400 ${TICK_SIZE}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(v === 0 ? "0" : `+${v}`, x, plotY + plotH + 8);
    });

    ctx.fillStyle = T.inkSoft;
    ctx.font = `600 ${AXIS_SIZE}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Equivalent-variation welfare loss (percentage points)", plotX + plotW / 2, plotY + plotH + 30);

    const rowH = plotH / rows.length;
    const barH = Math.min(20, rowH * 0.64);

    rows.forEach((r, i) => {
      const cy = plotY + (i + 0.5) * rowH;
      const by = cy - barH / 2;
      const isTwn = r.c === "Taiwan";
      const isDim = stage === 1 && !isTwn;
      const anim = isTwn ? (stage === 1 ? prog : 1) : (stage === 2 ? prog : 1);
      const val = r.total * anim;
      const xv = toX(val);
      const col = isTwn ? T.red : r.c === "China" ? T.teal : r.c === "United States" ? T.blue : r.total > 1.5 ? T.amber : T.isDark ? "#94a3b8" : "#64748b";

      ctx.globalAlpha = isDim ? 0.14 : 1;
      ctx.fillStyle = col;
      ctx.fillRect(Math.min(zeroX, xv), by, Math.max(2, Math.abs(xv - zeroX)), barH);

      ctx.fillStyle = (isTwn || r.c === "China" || r.c === "United States") ? col : T.ink;
      ctx.font = `${(isTwn || r.c === "China" || r.c === "United States") ? "700" : "400"} ${ROW_SIZE}px ${FONT}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.c, plotX - 10, cy);

      if (!isDim) {
        ctx.fillStyle = col;
        ctx.font = `600 ${VAL_SIZE}px ${FONT}`;
        ctx.textAlign = "left";
        ctx.fillText(r.total >= 0 ? `+${r.total.toFixed(2)} pp` : `${r.total.toFixed(2)} pp`, Math.max(zeroX, xv) + 7, cy);
      }
      ctx.globalAlpha = 1;

      api.addHitRect(
        [rect[0], cy - rowH / 2, rect[2], rowH],
        `<b>${r.c} · Net loss: ${fmtSign(r.total, 2)} pp</b>` +
          `Direct detour: ${fmtSign(r.direct, 2)} · Rerouting: ${fmtSign(r.reroute, 2)}<br>` +
          `Fleet & loops: ${fmtSign(r.fleet, 2)} · Terms of trade: ${fmtSign(r.tot, 2)}`
      );
    });

    ctx.restore();
  }

  /* ========================================================================
     10. TAIWAN COUNTERBLOCKADE LEFT PANEL (256-coalition frontier OR Sunda 8x)
     ======================================================================== */
  function drawTaiwanCounterLeft(api, state, meta, rect) {
    const tw = window.FLW_CHARTS && window.FLW_CHARTS.taiwan;
    if (!tw) return;
    const { ctx, theme: T } = api;
    const view = state.cbView || "frontier";
    const prog = easeOut(meta.progress);

    if (view === "frontier") {
      const pts = tw.frontier_256 || [];
      const ax = api.drawAxes(rect, {
        xRange: [-0.25, 1.05],
        yRange: [0, 0.72],
        xTicks: [
          { v: -0.2, label: "−0.2" },
          { v: 0, label: "0" },
          { v: 0.2, label: "+0.2" },
          { v: 0.4, label: "+0.4" },
          { v: 0.6, label: "+0.6" },
          { v: 0.8, label: "+0.8" },
          { v: 1.0, label: "+1.0" },
        ],
        yTicks: [
          { v: 0, label: "0" },
          { v: 0.2, label: "+0.2" },
          { v: 0.4, label: "+0.4" },
          { v: 0.6, label: "+0.6" },
        ],
        xLabel: "China welfare loss (percentage points)",
        yLabel: "U.S. welfare loss (percentage points)",
        pad: { left: 86, right: 20, top: 34, bottom: 52 },
      });

      const [ix, iy, iw, ih] = ax.innerRect;
      drawPanelTitle(ctx, "(a) All 256 strait-coalition counterblockades", ix + iw / 2, rect[1] + 22, T.blue, TITLE_SIZE);

      ctx.save();
      api.resetScreen();

      // Zero China line (flips sign of China welfare!)
      const [zx] = ax.toPx(0, 0);
      ctx.strokeStyle = T.muted;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(zx, iy);
      ctx.lineTo(zx, iy + ih);
      ctx.stroke();

      // 45° China = U.S. parity line
      const [e0x, e0y] = ax.toPx(0, 0);
      const [e1x, e1y] = ax.toPx(0.72, 0.72);
      ctx.strokeStyle = T.faint;
      ctx.beginPath();
      ctx.moveTo(e0x, e0y);
      ctx.lineTo(e1x, e1y);
      ctx.stroke();
      ctx.setLineDash([]);

      const highlights = {
        initial:    { lbl: "Taiwan only",          dx: 10, dy: -12, align: "left",  col: T.teal },
        "10010000": { lbl: "Taiwan + Malacca",     dx: -8, dy: -14, align: "right", col: T.amber },
        "10011000": { lbl: "+ Sunda (+0.18 pp)",   dx: 10, dy: 14,  align: "left",  col: T.red },
        "11111111": { lbl: "All 8 straits",        dx: -8, dy: -12, align: "right", col: T.red },
      };

      pts.forEach((p) => {
        const [code, usPP, cnPP, twPP, nStr, hasMal, hasSun, desc] = p;
        const [px, py] = ax.toPx(cnPP * prog, usPP * prog);
        const hi = highlights[code];
        const col = hi ? hi.col : (hasMal && hasSun) ? T.red : hasMal ? T.amber : T.blue;
        const r = hi ? 6.6 : 3.4;

        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.globalAlpha = hi ? 1 : 0.58;
        ctx.fill();
        if (hi) {
          ctx.strokeStyle = T.strokeContrast;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          api.drawScreenLabel(hi.lbl, [px, py], {
            dx: hi.dx, dy: hi.dy, align: hi.align, size: 12.5, weight: "700", color: hi.col, pill: true,
          });
        }

        api.addHitScreenCircle(
          [px, py],
          hi ? 12 : 7,
          `<b>${desc}</b>China loss: <strong>${fmtSign(cnPP, 2)} pp</strong> · U.S. loss: <strong>${fmtSign(usPP, 2)} pp</strong><br>Taiwan loss: <strong>+${twPP.toFixed(1)} pp</strong> (${nStr} closed straits)`
        );
      });

      drawLegendRow(
        ctx,
        [
          { label: "No Malacca", color: T.blue, kind: "dot", r: 4 },
          { label: "Includes Malacca", color: T.amber, kind: "dot", r: 4 },
          { label: "Malacca + Sunda", color: T.red, kind: "dot", r: 4 },
        ],
        ix + iw / 2,
        iy + 16,
        T,
        12
      );
      ctx.restore();
    } else {
      // Animated Sunda 8.1x conditional waterfall!
      const wf = tw.sunda_waterfall;
      const ax = api.drawAxes(rect, {
        xRange: [-0.5, 5.5],
        yRange: [0, 0.70],
        xTicks: [],
        yTicks: [
          { v: 0, label: "0" },
          { v: 0.2, label: "+0.2" },
          { v: 0.4, label: "+0.4" },
          { v: 0.6, label: "+0.6" },
        ],
        xLabel: "",
        yLabel: "China welfare loss (percentage points)",
        pad: { left: 86, right: 16, top: 34, bottom: 58 },
      });

      const [ix, iy, iw] = ax.innerRect;
      drawPanelTitle(ctx, `(a) Conditional Sunda jump: +${wf.delta_pp.toFixed(2)} pp (${wf.ratio_x}×)`, ix + iw / 2, rect[1] + 22, T.red, TITLE_SIZE);

      const bars = [
        { x: 0, lo: 0, hi: wf.start_pp, val: wf.start_pp, label: wf.start_label, col: T.amber, total: true },
      ];
      let cur = wf.start_pp;
      const kindCol = { direct: T.slate, reroute: T.teal, fleet: T.blue, tot: T.red };
      wf.steps.forEach((st, idx) => {
        const next = cur + st.val;
        bars.push({
          x: idx + 1,
          lo: Math.min(cur, next),
          hi: Math.max(cur, next),
          val: st.val,
          label: st.label,
          col: kindCol[st.kind] || T.blue,
          total: false,
        });
        cur = next;
      });
      bars.push({ x: 5, lo: 0, hi: wf.end_pp, val: wf.end_pp, label: wf.end_label, col: T.red, total: true });

      ctx.save();
      api.resetScreen();
      const bw = Math.min(62, iw / 7.8);

      bars.forEach((b, idx) => {
        const [cx, yHi] = ax.toPx(b.x, b.lo + (b.hi - b.lo) * prog);
        const [, yLo] = ax.toPx(b.x, b.lo);
        const h = Math.max(3, Math.abs(yLo - yHi));

        ctx.fillStyle = b.col;
        ctx.fillRect(cx - bw / 2, Math.min(yHi, yLo), bw, h);

        // Connector dashed line to next waterfall bar
        if (idx < bars.length - 1) {
          const endLevel = b.total ? b.hi : b.val >= 0 ? b.hi : b.lo;
          const [nx] = ax.toPx(bars[idx + 1].x, endLevel);
          const [, ny] = ax.toPx(b.x, endLevel);
          ctx.strokeStyle = T.faint;
          ctx.lineWidth = 1.1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(cx + bw / 2, ny);
          ctx.lineTo(nx - bw / 2, ny);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Value label above bar
        ctx.fillStyle = b.col;
        ctx.font = `700 13.5px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        const vStr = b.total ? `${b.val.toFixed(2)}` : fmtSign(b.val, 3);
        ctx.fillText(vStr, cx, Math.min(yHi, yLo) - 5);

        // Category x-label
        ctx.fillStyle = T.inkSoft;
        ctx.font = `500 12.5px ${FONT}`;
        drawMultiline(ctx, b.label, cx, ax.innerRect[1] + ax.innerRect[3] + 24, 15, "center", "middle");

        api.addHitRect(
          [cx - bw / 2, Math.min(yHi, yLo) - 16, bw, h + 32],
          `<b>${b.label.replace("\n", " ")}</b>China welfare effect: <strong>${b.total ? `+${b.val.toFixed(3)} pp` : `${fmtSign(b.val, 3)} pp`}</strong>`
        );
      });

      // Standalone benchmark note inside plot
      ctx.fillStyle = T.muted;
      ctx.font = `500 13px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`Unconditional Sunda alone: +${wf.standalone_sunda_pp.toFixed(3)} pp`, ix + 12, iy + 8);
      ctx.restore();
    }
  }

  /* ========================================================================
     11. EMPIRICAL SERVICE DISTRIBUTION MINI-INSET (for #6/rotations freq/ships)
     ======================================================================== */
  function drawServiceDistInset(api, rm, rect, metric) {
    const sh = rm && rm.service_hist;
    if (!sh) return;
    const { ctx, theme: T } = api;
    const isFreq = metric === "freq";
    const bins = isFreq ? sh.freq_bins : sh.vessel_bins;
    const title = isFreq
      ? "Sailing frequency across 1,606 services"
      : "Ships deployed per rotation (5,246 total)";
    const maxV = Math.max(...bins.map((b) => b[1]), 1);

    ctx.save();
    api.resetScreen();
    api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], 4);
    ctx.fillStyle = T.isDark ? "rgba(14, 19, 29, 0.90)" : "rgba(255, 255, 255, 0.92)";
    ctx.fill();
    ctx.strokeStyle = T.isDark ? "rgba(148, 163, 184, 0.25)" : "rgba(15, 23, 42, 0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = T.blue;
    ctx.font = `600 12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(title, rect[0] + 10, rect[1] + 8);

    const bx0 = rect[0] + 12;
    const by0 = rect[1] + 40;
    const bwTot = rect[2] - 24;
    const bhTot = rect[3] - 68;
    const colW = bwTot / bins.length;
    const barW = colW * 0.68;

    bins.forEach((b, i) => {
      const h = (b[1] / maxV) * bhTot;
      const x = bx0 + i * colW + (colW - barW) / 2;
      const y = by0 + bhTot - h;
      const highlight = isFreq ? i === 2 : i >= 3;
      ctx.fillStyle = highlight ? (isFreq ? T.teal : T.red) : T.blue;
      ctx.globalAlpha = highlight ? 0.92 : 0.65;
      ctx.fillRect(x, y, barW, Math.max(2, h));
      ctx.globalAlpha = 1;

      ctx.fillStyle = T.ink;
      ctx.font = `600 10.5px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(b[1]), x + barW / 2, y - 2);

      ctx.fillStyle = T.muted;
      ctx.font = `400 10px ${FONT}`;
      drawMultiline(ctx, b[0], x + barW / 2, by0 + bhTot + 13, 11, "center", "middle");
    });

    ctx.restore();
  }

  function draw(api, state, meta) {
    const mode = state.mode;
    if (mode === "eez_bars") return drawEezBars(api, state, meta);
    if (mode === "prop2_trio") return drawProp2Trio(api, state, meta);
    if (mode === "redsea_events") return drawRedSeaEvents(api, state, meta);
    if (mode === "redsea_horserace") return drawRedSeaHorserace(api, state, meta);
    if (mode === "closures_912_charts") return drawClosures912Charts(api, state, meta);
    if (mode === "shapley_chart") return drawShapleyChart(api, state, meta);
    return false;
  }

  window.GEA_CHARTS_LAYER = {
    draw,
    drawFact3Scatter,
    drawFact4HopBars,
    drawTaiwanCountries,
    drawTaiwanCounterLeft,
    drawServiceDistInset,
  };
})();
