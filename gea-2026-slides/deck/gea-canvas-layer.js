/* ==========================================================================
   GEA 2026 Persistent HTML5 Canvas Layer Plugin (Visual Polish v2)
   - Silky Catmull-Rom smooth ocean routes + directional arrowheads
   - Pale alabaster-sky ocean backdrop & crisp coastlines
   - Textbook serif sub/sup typography + shaded excess-demand wedge on Intuition
   - Pill-backed chokepoint tags over crimson welfare choropleths
   ========================================================================== */
(function () {
  const MAP_RECT = [664, 194, 884, 532];

  const PAL = {
    blue: "#3333b3",
    red: "#b22c2c",
    teal: "#007a72",
    amber: "#b45309",
    ink: "#111827",
    slate: "#64748b",
    ocean: "#f7f9fc",
    land: "#eaedf2",
    coast: "#b8c5d6",
    grat: "#e6ecf4",
  };

  // Accurate MSC Irina Asia -> Europe port calls (China -> Spain)
  const IRINA_CALLS = [
    { name: "Shanghai",  lon: 121.5, lat: 31.2, dx: -10, dy: -11, align: "right" },
    { name: "Ningbo",    lon: 121.6, lat: 29.8, dx: -10, dy: 9,   align: "right" },
    { name: "Yantian",   lon: 114.2, lat: 22.2, dx: -10, dy: -10, align: "right" },
    { name: "Singapore", lon: 103.8, lat: 1.2,  dx: 10,  dy: 13,  align: "left" },
    { name: "Suez",      lon: 32.5,  lat: 30.0, dx: 11,  dy: -10, align: "left" },
    { name: "Algeciras", lon: -5.4,  lat: 36.1, dx: 8,   dy: 15,  align: "left" },
    { name: "Valencia",  lon: -0.3,  lat: 39.4, dx: 10,  dy: -10, align: "left" },
  ];

  // Ocean-verified smooth bypass polylines for Fact 3 & Taiwan/Malacca counterblockades
  const DETOUR_PATHS = {
    hex_40348: {
      closed: [
        [110.2, 12.2], [107.2, 6.4], [104.6, 2.0], [103.8, 1.2],
        [101.4, 2.8], [98.2, 5.4], [93.5, 6.2], [85.0, 5.8], [80.2, 5.6],
      ],
      bypass: [
        [110.2, 12.2], [108.5, 6.2], [107.2, 0.5], [106.8, -3.5],
        [105.7, -6.1], [103.8, -7.2], [99.0, -5.8], [93.5, -2.5],
        [87.0, 1.8], [80.2, 5.6],
      ],
      bypass2: [
        [110.2, 12.2], [114.5, 6.5], [118.2, 1.2], [117.5, -4.5],
        [115.7, -8.8], [111.0, -10.0], [104.5, -9.8], [96.5, -6.4],
        [88.0, -0.5], [80.2, 5.6],
      ],
      marker: [101.4, 2.6],
      markerLabel: "Malacca closed",
      bypassLabel: "Sunda Strait (+1,150 nm)",
      bypassLabelPt: [104.0, -7.5],
      bounds: [74, -16, 128, 28],
    },
    hex_14594: {
      closed: [
        [-118.2, 33.7], [-115.0, 26.5], [-108.5, 19.2], [-99.5, 14.2],
        [-89.0, 10.6], [-82.5, 8.2], [-79.8, 8.8], [-79.5, 9.5],
        [-77.2, 14.5], [-74.8, 20.5], [-76.8, 27.2], [-75.5, 34.0], [-74.0, 40.7],
      ],
      bypass: [
        [-118.2, 33.7], [-115.5, 21.0], [-107.0, 6.0], [-95.0, -10.0],
        [-86.0, -26.0], [-81.5, -42.0], [-76.5, -54.0], [-67.5, -57.6],
        [-60.5, -50.0], [-54.5, -36.0], [-46.0, -24.5], [-35.0, -10.0],
        [-34.0, 1.5], [-46.0, 12.0], [-60.5, 22.0], [-70.0, 32.0], [-74.0, 40.7],
      ],
      marker: [-79.7, 9.1],
      markerLabel: "Panama Canal closed",
      bypassLabel: "Cape Horn detour (+4,900 nm)",
      bypassLabelPt: [-67.5, -57.6],
      bounds: [-130, -62, -26, 48],
    },
    taiwan: {
      closed: [
        [121.5, 31.2], [122.4, 28.2], [120.2, 24.4], [117.6, 22.4], [114.2, 22.2],
      ],
      bypass: [
        [121.5, 31.2], [123.6, 28.4], [124.5, 25.0], [124.2, 22.2],
        [121.8, 20.4], [118.2, 20.4], [114.2, 22.2],
      ],
      marker: [119.6, 24.2],
      markerLabel: "Taiwan Strait",
      bypassLabel: "East-of-Taiwan bypass (+420 nm)",
      bypassLabelPt: [124.5, 24.0],
      bounds: [106, 12, 134, 36],
    },
  };

  function welfareColor(wpp) {
    if (wpp == null || isNaN(wpp)) return PAL.land;
    if (wpp < -0.04) return "#d5f0ed";
    if (wpp < 0.08) return PAL.land;
    if (wpp < 0.25) return "#fee2e2";
    if (wpp < 0.55) return "#fca5a5";
    if (wpp < 1.00) return "#ef4444";
    if (wpp < 1.80) return "#b91c1c";
    return "#7f1d1d";
  }

  // Typographical Canvas math symbol helper: draws italic serif base + crisp sub/sup
  function drawMathSym(ctx, x, y, base, { sub = "", sup = "", size = 16, color = PAL.ink, align = "left", italic = true, bold = false } = {}) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    const baseFont = `${italic ? "italic " : ""}${bold ? "600 " : "500 "}${size}px Georgia, "Times New Roman", serif`;
    const scriptSize = Math.round(size * 0.70);
    const scriptFont = `${italic ? "italic " : ""}${bold ? "600 " : "500 "}${scriptSize}px Georgia, "Times New Roman", serif`;

    ctx.font = baseFont;
    const bw = ctx.measureText(base).width;
    ctx.font = scriptFont;
    const sw = Math.max(sub ? ctx.measureText(sub).width : 0, sup ? ctx.measureText(sup).width : 0);
    const totalW = bw + (sw ? sw + 1 : 0);

    let startX = x;
    if (align === "center") startX = x - totalW / 2;
    else if (align === "right") startX = x - totalW;

    ctx.textAlign = "left";
    ctx.font = baseFont;
    ctx.fillText(base, startX, y);

    ctx.font = scriptFont;
    if (sub) ctx.fillText(sub, startX + bw + 0.5, y + size * 0.30);
    if (sup) ctx.fillText(sup, startX + bw + 0.5, y - size * 0.34);
    ctx.restore();
    return totalW;
  }

  function cameraFor(api, state) {
    const mode = state.mode || "global_network";
    if (mode === "irina_rotation") return api.fitBounds([-18, -6, 134, 54], MAP_RECT);
    if (mode === "detour_lab") {
      const f = state.detourFocus || "hex_31929";
      if (f === "hex_31929") return api.fitBounds([-22, -40, 124, 56], MAP_RECT);
      const spec = DETOUR_PATHS[f];
      return api.fitBounds(spec ? spec.bounds : [-168, -48, 174, 68], MAP_RECT);
    }
    if (mode === "suez_cape_live") return api.fitBounds([-22, -40, 124, 56], MAP_RECT);
    if (mode === "taiwan_blockade") return api.fitBounds([102, 4, 144, 42], MAP_RECT);
    if (mode === "taiwan_counterblockade") return api.fitBounds([80, -16, 140, 38], MAP_RECT);
    return api.fitBounds([-168, -48, 174, 68], MAP_RECT);
  }

  // Textbook-grade Canvas Intuition 1/2 & 2/2 simple network + Supply/Demand diagram
  function drawSimpleNetworkScene(api, state, { progress }) {
    const { ctx } = api;
    const isEndog = state.mode === "simple_endog";
    const shock = state.shockSize != null ? state.shockSize : 1.0;

    ctx.save();
    api.resetScreen();

    // Left panel: Maritime Network O -> {b1, c, b2} -> D
    const lx = 86, ly = 186, lw = 640;
    ctx.font = '600 19.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = isEndog ? PAL.red : PAL.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog
        ? "Closed-loop fleet K (round-trip constraint)"
        : "Maritime network (one-way cargo)",
      lx + lw / 2,
      ly + 20
    );

    const O = [lx + 118, ly + 190];
    const D = [lx + 528, ly + 190];
    const B1 = [lx + 323, ly + 86];
    const C = [lx + 323, ly + 190];
    const B2 = [lx + 323, ly + 286];

    function arrow(a, b, color, width, dash = []) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const sx = a[0] + ux * 26, sy = a[1] + uy * 26;
      const ex = b[0] - ux * 28, ey = b[1] - uy * 28;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 11 * Math.cos(ang - 0.38), ey - 11 * Math.sin(ang - 0.38));
      ctx.lineTo(ex - 11 * Math.cos(ang + 0.38), ey - 11 * Math.sin(ang + 0.38));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const bypassW = isEndog ? 2.2 + shock * 0.9 : 2.0;
    arrow(O, B1, PAL.teal, bypassW);
    arrow(B1, D, PAL.teal, bypassW);
    arrow(O, B2, PAL.teal, bypassW);
    arrow(B2, D, PAL.teal, bypassW);
    arrow(O, C, PAL.blue, 3.8);
    arrow(C, D, PAL.blue, 3.8);

    if (isEndog) {
      ctx.save();
      ctx.strokeStyle = PAL.red;
      ctx.lineWidth = 2.7;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(D[0], D[1] + 26);
      ctx.bezierCurveTo(D[0] - 80, ly + 368, O[0] + 80, ly + 368, O[0] + 6, O[1] + 28);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PAL.red;
      ctx.beginPath();
      ctx.moveTo(O[0] + 4, O[1] + 25);
      ctx.lineTo(O[0] + 15, O[1] + 34);
      ctx.lineTo(O[0] + 2, O[1] + 38);
      ctx.closePath();
      ctx.fill();

      ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("Return leg R: slower turnaround  ⇒", lx + 432, ly + 368);
      drawMathSym(ctx, lx + 440, ly + 368, "q", { sub: "R", size: 16, color: PAL.red, bold: true });
      ctx.textAlign = "left";
      ctx.fillText("↑", lx + 462, ly + 368);
      ctx.restore();

      const mx = (O[0] + C[0]) / 2, my = O[1];
      ctx.beginPath();
      ctx.arc(mx, my, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = PAL.red;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.font = '700 14px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillStyle = PAL.red;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("×", mx, my);
    }

    function node(pt, base, sub, { fill = "#ffffff", stroke = "#1e293b", text = "#111827", r = 22, dbl = false } = {}) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (dbl) {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], r - 4, 0, Math.PI * 2);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      drawMathSym(ctx, pt[0], pt[1], base, { sub, size: 18, color: text, align: "center", bold: true });
      ctx.restore();
    }

    node(O, "O", "", { dbl: isEndog });
    node(D, "D", "");
    node(C, "c", "", { fill: "#eef0fb", stroke: PAL.blue, text: PAL.blue, r: 24 });
    node(B1, "b", "1", { stroke: PAL.teal, text: PAL.teal, r: 20 });
    node(B2, "b", "2", { stroke: PAL.teal, text: PAL.teal, r: 20 });

    ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#475569";
    ctx.textAlign = "right";
    ctx.fillText(isEndog ? "home hub" : "origin", O[0] - 30, O[1] - (isEndog ? 9 : 0));
    if (isEndog) {
      ctx.font = 'italic 500 15px Georgia, serif';
      ctx.fillText("(K, ρ)", O[0] - 30, O[1] + 12);
    }
    ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("dest.", D[0] + 30, D[1]);

    ctx.textAlign = "center";
    ctx.fillStyle = PAL.teal;
    ctx.fillText(isEndog ? "diverted cargo" : "bypass", B1[0], B1[1] - 32);
    if (!isEndog) ctx.fillText("bypass", B2[0], B2[1] + 32);

    if (isEndog) {
      drawMathSym(ctx, C[0] - 18, C[1] - 38, "dd", { sub: "c", size: 16, color: PAL.blue, bold: true, align: "center" });
      ctx.fillStyle = PAL.blue;
      ctx.font = '600 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("> 0", C[0] + 2, C[1] - 38);
    } else {
      ctx.fillStyle = PAL.blue;
      ctx.font = '600 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("preferred (high", C[0] + 28, C[1] - 38);
      drawMathSym(ctx, C[0] + 33, C[1] - 38, "π", { sub: "c", size: 15.5, color: PAL.blue, bold: true });
      ctx.textAlign = "left";
      ctx.fillText(")", C[0] + 51, C[1] - 38);
    }

    // Right panel: Supply & Demand clearing on chokepoint c
    const rx = 816, ry = 186, rw = 664;
    const ax0 = rx + 96, ay0 = ry + 332, axW = 504, ayH = 274;

    ctx.font = '600 19.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = isEndog ? PAL.red : PAL.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog
        ? "Supply contracts faster than demand"
        : "Market clearing on chokepoint c",
      rx + rw / 2,
      ry + 20
    );

    // Axes with subtle arrowheads
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax0, ay0 - ayH);
    ctx.lineTo(ax0, ay0);
    ctx.lineTo(ax0 + axW, ay0);
    ctx.stroke();

    // Axis labels with real math symbols
    ctx.font = '500 15.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = "right";
    ctx.fillText("Shipping volume", ax0 + axW / 2 + 50, ay0 + 44);
    drawMathSym(ctx, ax0 + axW / 2 + 57, ay0 + 44, "S", { sub: "c", size: 16, color: PAL.ink });

    ctx.save();
    ctx.translate(ax0 - 54, ay0 - ayH / 2 + 10);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "right";
    ctx.fillText("Freight rate", 36, 0);
    drawMathSym(ctx, 43, 0, "q", { sub: "c", size: 16, color: PAL.ink });
    ctx.restore();

    const dShift = 92 * shock * progress;
    const d0Top = [ax0 + 338, ay0 - 255], d0Bot = [ax0 + 408, ay0 - 18];
    const d1Top = [d0Top[0] - dShift, d0Top[1]], d1Bot = [d0Bot[0] - dShift, d0Bot[1]];
    const q0Y = ay0 - 94;
    const s0X = ax0 + 385;

    if (!isEndog) {
      ctx.strokeStyle = PAL.red;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(ax0, q0Y);
      ctx.lineTo(ax0 + 476, q0Y);
      ctx.stroke();
      ctx.fillStyle = PAL.red;
      ctx.textAlign = "left";
      ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText("Exogenous supply (fixed freight)", ax0 + 16, q0Y - 14);

      const s1X = s0X - dShift;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.moveTo(s1X, q0Y); ctx.lineTo(s1X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = PAL.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(...d1Top); ctx.lineTo(...d1Bot); ctx.stroke();
      ctx.setLineDash([]);

      if (dShift > 18) {
        arrow([s0X - 18, ay0 - 185], [s1X - 18, ay0 - 185], PAL.blue, 2.0);
        const mx = (s0X + s1X) / 2 - 28;
        drawMathSym(ctx, mx, ay0 - 204, "Δ", { sub: "D", size: 15, color: PAL.blue, italic: false, bold: true });
        ctx.fillStyle = PAL.blue;
        ctx.font = '600 14.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText("< 0", mx + 24, ay0 - 204);
      }

      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.blue;
      ctx.beginPath(); ctx.arc(s1X, q0Y, 5.8, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q̄", { sub: "c", size: 16, color: PAL.ink, align: "right" });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "center" });
      drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "PE", size: 15.5, color: PAL.blue, align: "center" });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: PAL.blue, align: "center" });
      drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: PAL.blue, align: "center" });

      ctx.textAlign = "left";
      ctx.fillStyle = "#475569";
      ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText("Steep demand", ax0 + 18, ay0 - 238);
      ctx.font = 'italic 500 14.5px Georgia, serif';
      ctx.fillText("(ε = θξ ≪ 1)", ax0 + 18, ay0 - 218);
    } else {
      const sShift = 215 * shock * progress;
      const qJump = 104 * shock * progress;
      const q1Y = q0Y - qJump;
      const s1X = s0X - dShift - 30 * shock * progress;

      // Soft crimson excess-demand wedge (matching LaTeX TikZ figure!)
      const s1BaseX = Math.max(ax0 + 54, s0X - sShift);
      ctx.save();
      ctx.fillStyle = "rgba(178, 44, 44, 0.10)";
      ctx.beginPath();
      ctx.moveTo(s1BaseX, q0Y);
      ctx.quadraticCurveTo((s1BaseX + s1X) / 2, (q0Y + q1Y) / 2 + 10, s1X, q1Y);
      ctx.lineTo(s1X + 26, q0Y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Supply 0 curve
      ctx.strokeStyle = PAL.red;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(ax0 + 135, ay0 - 26);
      ctx.quadraticCurveTo(ax0 + 300, ay0 - 68, ax0 + 474, ay0 - 126);
      ctx.stroke();

      // Shifted Supply 1 curve
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(Math.max(ax0 + 14, ax0 + 135 - sShift * 0.55), ay0 - 60);
      ctx.quadraticCurveTo(s1X - 42, q1Y + 46, Math.min(ax0 + 448, s1X + 95), Math.max(ay0 - 260, q1Y - 62));
      ctx.stroke();
      ctx.setLineDash([]);

      // Demand 0 & 1
      ctx.strokeStyle = PAL.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(...d1Top); ctx.lineTo(...d1Bot); ctx.stroke();
      ctx.setLineDash([]);

      // Dotted guides
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax0, q0Y); ctx.lineTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(178,44,44,0.55)";
      ctx.beginPath();
      ctx.moveTo(ax0, q1Y); ctx.lineTo(s1X, q1Y); ctx.lineTo(s1X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      if (sShift > 30) {
        arrow([s0X - 10, q0Y], [s1BaseX, q0Y], PAL.red, 2.2);
        const midX = (s0X + s1BaseX) / 2 - 42;
        drawMathSym(ctx, midX, q0Y - 14, "Δ", { sub: "S", size: 14.5, color: PAL.red, italic: false, bold: true });
        ctx.fillStyle = PAL.red;
        ctx.font = '600 14.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText("<", midX + 22, q0Y - 14);
        drawMathSym(ctx, midX + 35, q0Y - 14, "Δ", { sub: "D", size: 14.5, color: PAL.red, italic: false, bold: true });
        ctx.fillText("< 0", midX + 58, q0Y - 14);
      }

      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.red;
      ctx.beginPath(); ctx.arc(s1X, q1Y, 6.2, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "right" });
      drawMathSym(ctx, ax0 - 10, q1Y, "q", { sub: "c", sup: "1", size: 15.5, color: PAL.red, align: "right", bold: true });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "center" });
      drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "1", size: 15.5, color: PAL.red, align: "center", bold: true });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: PAL.blue, align: "center" });
      drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: PAL.blue, align: "center" });
      drawMathSym(ctx, ax0 + 478, ay0 - 134, "S", { sub: "c", sup: "S,0", size: 15, color: PAL.red, align: "right" });

      // Crisp E1 callout
      drawMathSym(ctx, s1X - 46, q1Y - 10, "E", { sub: "1", size: 15.5, color: PAL.red, bold: true });
      ctx.fillStyle = PAL.red;
      ctx.font = '600 14px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("(q↑)", s1X - 28, q1Y - 10);

      // Right-hand annotation well clear of demand curve
      ctx.font = '500 14.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillStyle = PAL.red;
      ctx.fillText("Excess demand", ax0 + 402, q1Y + 4);
      ctx.fillText("bids up freight", ax0 + 402, q1Y + 23);
    }

    ctx.restore();
  }

  function draw(api, state, frameInfo) {
    const mode = state.mode || "global_network";
    if (mode === "simple_exog" || mode === "simple_endog") {
      drawSimpleNetworkScene(api, state, frameInfo);
      return;
    }

    const data = window.SHIPPING_DATA;
    if (!data) return;
    const { progress, time, motionPaused } = frameInfo;

    let choropleth = null;
    if (mode === "welfare_choropleth") {
      const scen = state.scenario || "hex_31929";
      const rung = state.rung || "flw_full_ge";
      const cmap =
        (data.country_welfare[scen] && data.country_welfare[scen][rung]) || {};
      choropleth = (country) => {
        const rec = cmap[country.id];
        if (!rec) return null;
        const sign = rec.w >= 0 ? `−${rec.w.toFixed(2)} pp` : `+${Math.abs(rec.w).toFixed(2)} pp`;
        const evTxt = rec.e >= 0 ? `$${rec.e.toFixed(1)}B loss` : `$${Math.abs(rec.e).toFixed(1)}B gain`;
        return {
          fill: welfareColor(rec.w),
          stroke: "#cbd5e1",
          width: 0.75,
          tooltip: `<b>${rec.n}</b>Welfare change: <strong>${sign}</strong><br>EV impact: ${evTxt} · GDP $${rec.g.toFixed(0)}B`,
        };
      };
    } else if (mode === "taiwan_blockade" || mode === "taiwan_counterblockade") {
      choropleth = (country) => {
        if (country.id === "TWN") {
          return {
            fill: "#b91c1c",
            stroke: "#7f1d1d",
            width: 1.2,
            tooltip: "<b>Taiwan</b>Selective blockade loss: <strong>−10.8 pp</strong>",
          };
        }
        if (country.id === "CHN") {
          return {
            fill: mode === "taiwan_counterblockade" ? "#fca5a5" : "#d5f0ed",
            stroke: "#94a3b8",
            width: 0.9,
            tooltip:
              mode === "taiwan_counterblockade"
                ? "<b>China</b>Taiwan + Malacca counterblockade flips China welfare <strong>negative</strong>."
                : "<b>China</b>Exempt from Taiwan blockade: modest positive substitution gain.",
          };
        }
        if (["JPN", "KOR", "PHL", "VNM", "MYS", "IDN"].includes(country.id)) {
          return {
            fill: "#fee2e2",
            stroke: "#cbd5e1",
            width: 0.8,
            tooltip: `<b>${country.name}</b>Exposed via shared East Asian feeder & trunk loops.`,
          };
        }
        return null;
      };
    }

    // Light academic atlas base map with soft pale-sky ocean tint & rounded frame
    api.drawBaseMap({
      oceanFill: PAL.ocean,
      landFill: PAL.land,
      coastStroke: PAL.coast,
      graticule: PAL.grat,
      choropleth,
      clipRect: MAP_RECT,
      radius: 6,
    });

    const { ctx } = api;
    ctx.save();
    api.resetScreen();
    api.roundedRectPath(ctx, MAP_RECT[0], MAP_RECT[1], MAP_RECT[2], MAP_RECT[3], 6);
    ctx.strokeStyle = "#dce3ec";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.clip();

    const corridors = data.corridors || [];

    if (mode === "global_network" || mode === "chokepoint_flows" || mode === "loops_hops") {
      // Draw secondary feeders first for realistic global liner density
      corridors.forEach((c) => {
        if (c.group === "cape_detour" || c.tier !== "secondary") return;
        api.drawPolyline(c.pts, {
          color: PAL.blue,
          width: 1.25,
          alpha: mode === "global_network" ? 0.36 : 0.24,
          smooth: true,
        });
      });
      // Draw primary East-West trunk corridors smoothly on top
      corridors.forEach((c) => {
        if (c.group === "cape_detour" || c.tier === "secondary") return;
        const isMajor = c.group === "suez_primary" || c.group === "pacific";
        api.drawPolyline(c.pts, {
          color: PAL.blue,
          width: isMajor ? 2.8 : 1.9,
          alpha: mode === "global_network" ? 0.84 : 0.56,
          smooth: true,
          halo: mode === "global_network" && isMajor,
        });
        if (!motionPaused) {
          api.drawFlowPulses(c.pts, {
            color: PAL.blue,
            count: isMajor ? 3 : 2,
            speed: 0.055,
            time,
            radius: isMajor ? 3.1 : 2.3,
            alpha: mode === "global_network" ? 0.88 : 0.45,
          });
        }
      });

      if (mode === "chokepoint_flows" || mode === "loops_hops") {
        (data.chokepoints || []).forEach((cp) => {
          const pt = [cp.lon, cp.lat];
          api.drawPulseRing(pt, 8, { color: PAL.red, time, active: !motionPaused });
          api.drawDot(pt, 5.5, { fill: PAL.red, stroke: "#ffffff", strokeWidth: 2 });
          const dy = cp.id === "hex_40348" ? 17 : cp.id === "taiwan" ? -14 : -13;
          const dx = cp.id === "hex_25344" ? -10 : 10;
          const align = cp.id === "hex_25344" ? "right" : "left";
          const lbl = mode === "loops_hops" ? `${cp.short} (${cp.slots_3call})` : cp.short;
          api.drawLabel(lbl, pt, { dx, dy, align, size: 14, weight: "600", color: PAL.red });
          api.addHitCircle(
            pt,
            15,
            `<b>${cp.name}</b>${cp.slots_3call} of global slots within 3 calls.<br>${cp.note}`
          );
        });
      }
    } else if (mode === "irina_rotation") {
      corridors.forEach((c) => {
        if (c.group === "cape_detour" || c.group === "suez_primary") return;
        api.drawPolyline(c.pts, { color: "#94a3b8", width: 1.2, alpha: 0.28, smooth: true });
      });
      const suez = corridors.find((c) => c.id === "asia_suez_eu");
      if (suez) {
        // Coastal Mediterranean path up to Algeciras -> Valencia (no overland cut across Spain)
        const irinaPts = suez.pts.slice(0, 33).concat([
          [-5.4, 36.1], [-2.2, 36.4], [-0.2, 38.0], [-0.3, 39.4],
        ]);
        api.drawPolyline(irinaPts, {
          color: PAL.red,
          width: 3.6,
          alpha: 0.94,
          frac: progress,
          smooth: true,
          halo: true,
          arrows: [0.22, 0.52, 0.80],
        });
        if (!motionPaused && progress > 0.9) {
          api.drawFlowPulses(irinaPts, {
            color: PAL.red,
            count: 4,
            speed: 0.068,
            time,
            radius: 4.0,
            alpha: 0.95,
          });
        }
      }
      IRINA_CALLS.forEach((p, idx) => {
        const pt = [p.lon, p.lat];
        api.drawDot(pt, 5.2, { fill: PAL.blue, stroke: "#ffffff", strokeWidth: 2 });
        api.drawLabel(`${idx + 1}. ${p.name}`, pt, {
          dx: p.dx,
          dy: p.dy,
          align: p.align,
          size: 13.5,
          weight: "600",
          color: PAL.ink,
        });
        api.addHitCircle(pt, 13, `<b>Stop ${idx + 1}: ${p.name}</b>Scheduled call on the <i>MSC Irina</i> Asia–Mediterranean rotation.`);
      });
    } else if (mode === "detour_lab" || mode === "suez_cape_live") {
      const f = mode === "suez_cape_live" ? "hex_31929" : state.detourFocus || "hex_31929";
      if (f === "hex_31929") {
        const suez = corridors.find((c) => c.id === "asia_suez_eu");
        const cape = corridors.find((c) => c.id === "asia_cape_eu");
        if (suez) {
          api.drawPolyline(suez.pts, { color: PAL.red, width: 2.2, alpha: 0.50, dash: [6, 6], smooth: true });
        }
        if (cape) {
          api.drawPolyline(cape.pts, {
            color: PAL.teal,
            width: 3.8,
            alpha: 0.96,
            frac: progress,
            smooth: true,
            halo: true,
            arrows: [0.35, 0.62, 0.85],
          });
          if (!motionPaused && progress > 0.9) {
            const sp = (state.vesselKnots || 18) / 18;
            api.drawFlowPulses(cape.pts, { color: PAL.teal, count: 4, speed: 0.062 * sp, time, radius: 4.0 });
          }
        }
        api.drawPulseRing([43.3, 12.6], 10, { color: PAL.red, time, active: !motionPaused });
        api.drawCrossMarker([43.3, 12.6], 7, { color: PAL.red });
        const bamLabel =
          mode === "suez_cape_live"
            ? "Bab el-Mandeb (−82% transits)"
            : "Bab el-Mandeb closed";
        api.drawLabel(bamLabel, [43.3, 12.6], {
          dx: 16, dy: -10, size: 14.5, weight: "600", color: PAL.red,
        });
        api.drawLabel("Cape of Good Hope (+3,500 nm)", [19.8, -35.4], {
          dx: 16, dy: 16, size: 14.5, weight: "600", color: PAL.teal,
        });
      } else {
        const spec = DETOUR_PATHS[f];
        if (spec) {
          api.drawPolyline(spec.closed, { color: PAL.red, width: 2.3, alpha: 0.50, dash: [6, 6], smooth: true });
          api.drawPolyline(spec.bypass, {
            color: PAL.teal,
            width: 3.8,
            alpha: 0.96,
            frac: progress,
            smooth: true,
            halo: true,
            arrows: [0.45, 0.78],
          });
          if (spec.bypass2) {
            api.drawPolyline(spec.bypass2, { color: PAL.amber, width: 2.2, alpha: 0.72, dash: [4, 4], frac: progress, smooth: true });
          }
          if (!motionPaused && progress > 0.9) {
            api.drawFlowPulses(spec.bypass, { color: PAL.teal, count: 3, speed: 0.07, time, radius: 3.8 });
          }
          api.drawPulseRing(spec.marker, 10, { color: PAL.red, time, active: !motionPaused });
          api.drawCrossMarker(spec.marker, 7, { color: PAL.red });
          api.drawLabel(spec.markerLabel, spec.marker, { dx: 15, dy: -12, size: 14.5, weight: "600", color: PAL.red });
          api.drawLabel(spec.bypassLabel, spec.bypassLabelPt, { dx: 12, dy: 16, size: 14.5, weight: "600", color: PAL.teal });
        }
      }
    } else if (mode === "welfare_choropleth") {
      corridors.forEach((c) => {
        if (c.group === "cape_detour" || c.tier === "secondary") return;
        api.drawPolyline(c.pts, { color: "#475569", width: 1.0, alpha: 0.22, smooth: true });
      });
      const activeCp = (data.chokepoints || []).find((cp) => cp.id === state.scenario);
      if (activeCp) {
        const pt = [activeCp.lon, activeCp.lat];
        api.drawPulseRing(pt, 10, { color: PAL.red, time, active: !motionPaused });
        api.drawCrossMarker(pt, 6.5, { color: PAL.red });
        const dy = activeCp.id === "hex_31929" ? 22 : activeCp.id === "hex_40348" ? 20 : -18;
        const dx = activeCp.id === "hex_31929" ? 16 : 14;
        api.drawLabel(activeCp.short + " closed", pt, {
          dx, dy, size: 14, weight: "600", color: PAL.red, pill: true,
        });
      }
    } else if (mode === "taiwan_blockade" || mode === "taiwan_counterblockade") {
      const isCounter = mode === "taiwan_counterblockade";
      api.drawPolyline(DETOUR_PATHS.taiwan.bypass, {
        color: PAL.blue, width: 3.2, alpha: 0.90, frac: progress, smooth: true, halo: true, arrows: [0.55],
      });
      if (!motionPaused && progress > 0.85) {
        api.drawFlowPulses(DETOUR_PATHS.taiwan.bypass, { color: PAL.blue, count: 2, speed: 0.08, time, radius: 3.3 });
      }
      api.drawPulseRing([120.8, 23.8], 13, { color: PAL.red, time, active: !motionPaused });
      api.drawCrossMarker([120.8, 23.8], 7, { color: PAL.red });
      api.drawLabel("Taiwan blockade (−10.8 pp)", [120.8, 23.8], {
        dx: 18, dy: -14, size: 14, weight: "600", color: PAL.red, pill: true,
      });

      if (!isCounter) {
        // Stay cleanly over ocean in South China Sea
        const chnOpen = [
          [121.5, 31.2], [122.2, 27.6], [119.8, 24.4], [116.5, 21.6],
          [113.5, 19.2], [111.5, 13.5], [108.5, 7.2], [105.0, 2.5], [103.8, 1.2],
        ];
        api.drawPolyline(chnOpen, {
          color: PAL.teal, width: 3.4, alpha: 0.92, smooth: true, halo: true, arrows: [0.58],
        });
        if (!motionPaused) {
          api.drawFlowPulses(chnOpen, { color: PAL.teal, count: 3, speed: 0.07, time, radius: 3.6 });
        }
        api.drawLabel("China-exempt corridor", [112.0, 14.0], {
          dx: 14, dy: 8, align: "left", size: 14, weight: "600", color: PAL.teal,
        });
      } else {
        const spec = DETOUR_PATHS.hex_40348;
        api.drawPolyline(spec.closed, { color: PAL.red, width: 2.3, alpha: 0.50, dash: [6, 6], smooth: true });
        api.drawPolyline(spec.bypass, {
          color: PAL.amber, width: 4.0, alpha: 0.96, frac: progress, smooth: true, halo: true, arrows: [0.32, 0.72],
        });
        api.drawPolyline(spec.bypass2, { color: PAL.teal, width: 2.3, alpha: 0.76, dash: [5, 5], frac: progress, smooth: true });
        if (!motionPaused && progress > 0.85) {
          api.drawFlowPulses(spec.bypass, { color: PAL.amber, count: 4, speed: 0.072, time, radius: 4.0 });
        }
        api.drawPulseRing(spec.marker, 10, { color: PAL.red, time, active: !motionPaused });
        api.drawCrossMarker(spec.marker, 7, { color: PAL.red });
        api.drawLabel("Malacca closed", spec.marker, { dx: -14, dy: -12, align: "right", size: 14, weight: "600", color: PAL.red, pill: true });
        api.drawDot([105.7, -6.1], 6, { fill: PAL.amber, stroke: "#ffffff", strokeWidth: 2 });
        api.drawLabel("Sunda Strait activates (~8×)", [105.7, -6.1], {
          dx: -16, dy: 24, align: "right", size: 14, weight: "600", color: PAL.amber, pill: true,
        });
        api.drawLabel("Lombok bypass", [115.7, -8.8], {
          dx: 12, dy: 14, size: 13.5, weight: "500", color: PAL.teal,
        });
      }
    }

    if (["global_network", "chokepoint_flows", "loops_hops", "suez_cape_live"].includes(mode)) {
      const visiblePorts =
        mode === "suez_cape_live"
          ? ["SHA", "SGP", "CMB", "JED", "RTM", "ALG", "DUR"]
          : mode === "global_network"
            ? ["SHA", "SGP", "RTM", "LAX", "NYC", "DXB", "PTY", "SAN"]
            : ["SHA", "RTM", "LAX", "NYC", "DXB", "SAN"];

      (data.ports || []).forEach((p) => {
        if (!visiblePorts.includes(p.id)) return;
        const pt = [p.lon, p.lat];
        api.drawDot(pt, p.hub ? 4.6 : 3.6, { fill: PAL.blue, stroke: "#ffffff", strokeWidth: 1.8 });
        const align = ["RTM", "NYC", "ALG", "SHA"].includes(p.id) ? "right" : "left";
        const dx = align === "right" ? -9 : 9;
        const dy = p.id === "SGP" ? 13 : p.id === "DUR" ? 11 : p.id === "SHA" ? -10 : -7;
        api.drawLabel(p.name, pt, { dx, dy, align, size: 13.5, weight: "500", color: "#1e293b" });
        api.addHitCircle(pt, 12, `<b>${p.name}</b>Major container hub · ~${p.teu.toFixed(1)}M TEU/yr`);
      });
    }

    ctx.restore();
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw };
})();
