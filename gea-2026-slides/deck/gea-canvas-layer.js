/* ==========================================================================
   GEA 2026 Persistent HTML5 Canvas Layer Plugin (Full-Fidelity Empirical v4)
   Renders the true underlying FLW (2026) empirical maritime database at 60 FPS:
   - All 10,457 real 100-km ocean hex segments across 4,817 legs & 1,606 loops
     with 6-tier log-scaled density matching the paper's Robinson atlas
   - Top 160 real ports (offered TEU & routed BACI trade USD)
   - Complete 13-leg MSC Irina (MD5/Jade) loop + 162 exact EEZ/UN-bloc cells
   - Real Fact 3 ocean detour-risk cells + silky Dijkstra 100-km hex bypasses
   - Real Fact 4 0/1/2/3-call rotation wave networks (Suez/Malacca/Taiwan/Panama)
   - All 912 solved ocean-hex closure counterfactuals (Direct PE <-> Full GE)
   - Certified 4-chokepoint x 4-rung FLW 241-country welfare choropleth
   ========================================================================== */
(function () {
  const MAP_RECT = [664, 194, 884, 532];

  const PAL = {
    blue: "#3333b3",
    blueDeep: "#1e1f85",
    red: "#b22c2c",
    teal: "#007a72",
    amber: "#b45309",
    ink: "#111827",
    slate: "#64748b",
    ocean: "#f5f8fc",
    land: "#eaeef3",
    coast: "#b5c2d4",
    grat: "#e5ebf3",
    // Paper colorblind-safe Fact 4 hop wave palette (build_chokepoint_hop_connectivity.py)
    hop0: "#B84F49",
    hop1: "#D67E2C",
    hop2: "#1C7392",
    hop3: "#5C97B8",
    hopBg: "#cbd5e1",
  };

  let netCache = null;

  function ensureNetCache(api) {
    if (netCache) return netCache;
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.T || !rm.E) return null;

    const T = rm.T;
    const nVerts = T.length / 2;
    const W = new Float32Array(T.length);
    for (let i = 0; i < nVerts; i++) {
      const p = api.worldProject([T[2 * i], T[2 * i + 1]]);
      W[2 * i] = p[0];
      W[2 * i + 1] = p[1];
    }

    const E = rm.E;
    // 6 log-spaced capacity & routed-value buckets (illuminates Pacific/Atlantic parallel trunks!)
    const slotBuckets = [[], [], [], [], [], []];
    const valBuckets = [[], [], [], [], [], []];
    // Capacity-split flag subsets so regional maps keep trunks crisp & feeders delicate
    const suezDirect = { hi: [], lo: [] };
    const malaccaDirect = { hi: [], lo: [] };
    const taiwanDirect = { hi: [], lo: [] };
    const chinaLanes = { hi: [], lo: [] };

    const hopKeys = ["suez", "malacca", "taiwan", "panama"];
    const hops = {};
    hopKeys.forEach((k) => {
      hops[k] = [
        { thin: [], med: [], thick: [] },
        { thin: [], med: [], thick: [] },
        { thin: [], med: [], thick: [] },
        { thin: [], med: [], thick: [] },
      ];
    });

    for (let idx = 0; idx < E.length; idx++) {
      const e = E[idx];
      const slots = e[2];
      const val = e[3];
      const hp = e[4];
      const fl = e[5];

      const sb =
        slots < 0.8 ? 0 :
        slots < 2.4 ? 1 :
        slots < 6.5 ? 2 :
        slots < 16 ? 3 :
        slots < 40 ? 4 : 5;
      slotBuckets[sb].push(idx);

      const vb =
        val < 8 ? 0 :
        val < 26 ? 1 :
        val < 75 ? 2 :
        val < 185 ? 3 :
        val < 460 ? 4 : 5;
      valBuckets[vb].push(idx);

      const tier = slots >= 12 ? "hi" : "lo";
      if (fl & 1) suezDirect[tier].push(idx);
      if (fl & 2) malaccaDirect[tier].push(idx);
      if (fl & (4 | 256)) taiwanDirect[tier].push(idx);
      if (fl & 128) chinaLanes[tier].push(idx);

      const hSuez = hp % 5;
      const hMal = Math.floor(hp / 5) % 5;
      const hTwn = Math.floor(hp / 25) % 5;
      const hPan = Math.floor(hp / 125) % 5;
      const hs = [hSuez, hMal, hTwn, hPan];
      const wTier = slots < 5 ? "thin" : slots < 22 ? "med" : "thick";
      for (let c = 0; c < 4; c++) {
        const h = hs[c];
        if (h <= 3) hops[hopKeys[c]][h][wTier].push(idx);
      }
    }

    netCache = {
      W,
      E,
      slotBuckets,
      valBuckets,
      suezDirect,
      malaccaDirect,
      taiwanDirect,
      chinaLanes,
      hops,
    };
    return netCache;
  }

  function strokeEdgeBucket(api, cache, indices, color, pxWidth, alpha, dashPx = null) {
    if (!indices || !indices.length) return;
    const { ctx } = api;
    const k = api.getCamera().k;
    const W = cache.W;
    const E = cache.E;
    ctx.save();
    api.applyCamera();
    ctx.strokeStyle = color;
    ctx.lineWidth = pxWidth / k;
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashPx && dashPx.length) {
      ctx.setLineDash(dashPx.map((d) => d / k));
    }
    ctx.beginPath();
    for (let i = 0; i < indices.length; i++) {
      const e = E[indices[i]];
      const u2 = e[0] * 2;
      const v2 = e[1] * 2;
      ctx.moveTo(W[u2], W[u2 + 1]);
      ctx.lineTo(W[v2], W[v2 + 1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawAllEdgesSubtle(api, cache, { color = "#64748b", baseAlpha = 0.16, scale = 0.85 } = {}) {
    const widths = [0.50, 0.72, 1.00, 1.38, 1.85, 2.40];
    const alphas = [
      baseAlpha * 0.55,
      baseAlpha * 0.78,
      baseAlpha * 1.05,
      baseAlpha * 1.35,
      baseAlpha * 1.65,
      baseAlpha * 1.95,
    ];
    for (let b = 0; b < 6; b++) {
      strokeEdgeBucket(api, cache, cache.slotBuckets[b], color, widths[b] * scale, Math.min(0.62, alphas[b]));
    }
  }

  // Lightly subsample dense 100-km hex routes before Catmull-Rom smoothing so curves glide smoothly
  // without jagged 1-hex sawtooths while staying strictly in open sea channels
  function gentleSmoothPts(pts, stride = 2) {
    if (!pts || pts.length <= 6) return pts;
    const out = [pts[0]];
    for (let i = stride; i < pts.length - 1; i += stride) {
      out.push(pts[i]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function drawSegmentedPolyline(api, segs, opts) {
    if (!segs || !segs.length) return;
    const useGentle = opts && opts.gentleSmooth;
    segs.forEach((pts) => {
      const p = useGentle ? gentleSmoothPts(pts, opts.stride || 2) : pts;
      api.drawPolyline(p, opts);
    });
  }

  function drawSegmentedPulses(api, segs, opts) {
    if (!segs || !segs.length) return;
    const useGentle = opts && opts.gentleSmooth;
    segs.forEach((pts) => {
      const p = useGentle ? gentleSmoothPts(pts, opts.stride || 2) : pts;
      api.drawFlowPulses(p, opts);
    });
  }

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

  function detourCellColor(pct) {
    if (pct >= 100) return "#b91c1c";
    if (pct >= 30) return "#d97706";
    if (pct >= 8) return "#0d9488";
    return "#64748b";
  }

  function closureLossColor(bn) {
    if (bn >= 800) return "#991b1b";
    if (bn >= 350) return "#dc2626";
    if (bn >= 150) return "#ea580c";
    if (bn >= 50) return "#d97706";
    if (bn >= 15) return "#0284c7";
    return "#64748b";
  }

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
    if (mode === "irina_rotation") return api.fitBounds([-22, -8, 138, 48], MAP_RECT);
    if (mode === "irina_eez_live") return api.fitBounds([-24, -6, 126, 46], MAP_RECT);
    if (mode === "detour_lab") {
      const f = state.detourFocus || "global_risk";
      if (f === "global_risk") return api.fitBounds([-168, -50, 176, 66], MAP_RECT);
      if (f === "hex_31929") return api.fitBounds([-22, -46, 126, 56], MAP_RECT);
      if (f === "hex_40348") return api.fitBounds([72, -16, 126, 28], MAP_RECT);
      if (f === "hex_14594") return api.fitBounds([-132, -62, -26, 48], MAP_RECT);
      if (f === "taiwan") return api.fitBounds([108, 16, 132, 36], MAP_RECT);
      if (f === "hex_25344") return api.fitBounds([-24, -44, 62, 56], MAP_RECT);
    }
    if (mode === "suez_cape_live") return api.fitBounds([-22, -46, 126, 56], MAP_RECT);
    if (mode === "taiwan_blockade") return api.fitBounds([102, 2, 144, 42], MAP_RECT);
    if (mode === "taiwan_counterblockade") return api.fitBounds([76, -16, 138, 36], MAP_RECT);
    return api.fitBounds([-168, -50, 176, 66], MAP_RECT);
  }

  // Textbook-grade Canvas Intuition 1/2 & 2/2 simple network + Supply/Demand diagram
  // Supports progressive qualitative staging: stage = 1 (setting), 2 (clearing/shift), 3 (full shock & eq.)
  function drawSimpleNetworkScene(api, state, { progress }) {
    const { ctx } = api;
    const isEndog = state.mode === "simple_endog";
    const stage = state.stage != null ? Number(state.stage) : 3;
    const shock = state.shockSize != null ? state.shockSize : 1.0;

    ctx.save();
    api.resetScreen();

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

    const bypassW = isEndog && stage >= 3 ? 2.2 + shock * 0.9 : 2.0;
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
      if (stage >= 3) {
        ctx.textAlign = "right";
        ctx.fillText("Return leg R: slower turnaround  ⇒", lx + 432, ly + 368);
        drawMathSym(ctx, lx + 440, ly + 368, "q", { sub: "R", size: 16, color: PAL.red, bold: true });
        ctx.textAlign = "left";
        ctx.fillText("↑", lx + 462, ly + 368);
      } else {
        ctx.textAlign = "center";
        ctx.fillText("Return leg R (vessels must return home)", lx + lw / 2, ly + 368);
      }
      ctx.restore();

      if (stage >= 2) {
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
    ctx.fillText(isEndog && stage >= 3 ? "diverted cargo" : "bypass", B1[0], B1[1] - 32);
    if (!isEndog || stage < 3) ctx.fillText("bypass", B2[0], B2[1] + 32);

    if (isEndog && stage >= 2) {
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

    const rx = 816, ry = 186, rw = 664;
    const ax0 = rx + 96, ay0 = ry + 332, axW = 504, ayH = 274;

    ctx.font = '600 19.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = isEndog ? PAL.red : PAL.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog
        ? (stage === 1 ? "Baseline clearing with fixed fleet K" : "Supply contracts faster than demand")
        : (stage === 1 ? "Freight market on chokepoint c" : "Market clearing on chokepoint c"),
      rx + rw / 2,
      ry + 20
    );

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax0, ay0 - ayH);
    ctx.lineTo(ax0, ay0);
    ctx.lineTo(ax0 + axW, ay0);
    ctx.stroke();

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
      if (stage === 1) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("Press → to add flat freight supply & cargo demand", ax0 + axW / 2, ay0 - ayH / 2);
        ctx.restore();
        return;
      }

      // Stage >= 2: baseline flat supply + steep baseline demand + E0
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

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = PAL.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();

      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q̄", { sub: "c", size: 16, color: PAL.ink, align: "right" });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "center" });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: PAL.blue, align: "center" });

      ctx.textAlign = "left";
      ctx.fillStyle = "#475569";
      ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.fillText("Steep demand", ax0 + 18, ay0 - 238);
      ctx.font = 'italic 500 14.5px Georgia, serif';
      ctx.fillText("(ε = θξ ≪ 1)", ax0 + 18, ay0 - 218);

      // Stage >= 3: detour shock shifts demand left to S^PE at unchanged q-bar
      if (stage >= 3) {
        const s1X = s0X - dShift;
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s1X, q0Y); ctx.lineTo(s1X, ay0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = PAL.blue;
        ctx.lineWidth = 2.8;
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

        ctx.fillStyle = PAL.blue;
        ctx.beginPath(); ctx.arc(s1X, q0Y, 5.8, 0, Math.PI * 2); ctx.fill();
        drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "PE", size: 15.5, color: PAL.blue, align: "center" });
        drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: PAL.blue, align: "center" });
      }
    } else {
      const sShift = 215 * shock * progress;
      const qJump = 104 * shock * progress;
      const q1Y = q0Y - qJump;
      const s1X = s0X - dShift - 30 * shock * progress;
      const s1BaseX = Math.max(ax0 + 54, s0X - sShift);

      // Stage >= 2: shaded crimson excess-demand wedge
      if (stage >= 2) {
        ctx.save();
        ctx.fillStyle = "rgba(178, 44, 44, 0.10)";
        ctx.beginPath();
        ctx.moveTo(s1BaseX, q0Y);
        ctx.quadraticCurveTo((s1BaseX + s1X) / 2, (q0Y + q1Y) / 2 + 10, s1X, q1Y);
        ctx.lineTo(s1X + 26, q0Y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Stage >= 1: Baseline upward-sloping supply S^S,0 & demand S^D,0
      ctx.strokeStyle = PAL.red;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(ax0 + 135, ay0 - 26);
      ctx.quadraticCurveTo(ax0 + 300, ay0 - 68, ax0 + 474, ay0 - 126);
      ctx.stroke();

      ctx.strokeStyle = PAL.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax0, q0Y); ctx.lineTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#111827";
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "right" });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: PAL.ink, align: "center" });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: PAL.blue, align: "center" });
      drawMathSym(ctx, ax0 + 478, ay0 - 134, "S", { sub: "c", sup: "S,0", size: 15, color: PAL.red, align: "right" });

      if (stage === 1) {
        ctx.textAlign = "left";
        ctx.fillStyle = PAL.red;
        ctx.font = '500 15px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.fillText("Upward-sloping supply", ax0 + 16, ay0 - 238);
        ctx.fillText("(fixed fleet K)", ax0 + 16, ay0 - 218);
      }

      // Stage >= 2: Both curves shift left, supply faster than demand
      if (stage >= 2) {
        ctx.strokeStyle = PAL.red;
        ctx.lineWidth = 3.0;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(Math.max(ax0 + 14, ax0 + 135 - sShift * 0.55), ay0 - 60);
        ctx.quadraticCurveTo(s1X - 42, q1Y + 46, Math.min(ax0 + 448, s1X + 95), Math.max(ay0 - 260, q1Y - 62));
        ctx.stroke();

        ctx.strokeStyle = PAL.blue;
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(...d1Top); ctx.lineTo(...d1Bot); ctx.stroke();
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
        drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: PAL.blue, align: "center" });
      }

      // Stage >= 3: New equilibrium E1 (q_c^1 up) + excess-demand callout
      if (stage >= 3) {
        ctx.strokeStyle = "rgba(178,44,44,0.55)";
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax0, q1Y); ctx.lineTo(s1X, q1Y); ctx.lineTo(s1X, ay0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = PAL.red;
        ctx.beginPath(); ctx.arc(s1X, q1Y, 6.2, 0, Math.PI * 2); ctx.fill();

        drawMathSym(ctx, ax0 - 10, q1Y, "q", { sub: "c", sup: "1", size: 15.5, color: PAL.red, align: "right", bold: true });
        drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "1", size: 15.5, color: PAL.red, align: "center", bold: true });

        drawMathSym(ctx, s1X - 46, q1Y - 10, "E", { sub: "1", size: 15.5, color: PAL.red, bold: true });
        ctx.fillStyle = PAL.red;
        ctx.font = '600 14px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText("(q↑)", s1X - 28, q1Y - 10);

        ctx.font = '500 14.5px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.fillStyle = PAL.red;
        ctx.fillText("Excess demand", ax0 + 402, q1Y + 4);
        ctx.fillText("bids up freight", ax0 + 402, q1Y + 23);
      }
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
    const rm = window.REAL_MARITIME;
    if (!data || !rm) return;
    const cache = ensureNetCache(api);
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

    // =========================================================================
    // 1. GLOBAL LINER NETWORK (#6/rotations): 6-TIER LOG-DENSITY REAL NETWORK
    // =========================================================================
    if (mode === "global_network") {
      const slotStyles = [
        { color: "#7d8fa8", w: 0.55, a: 0.22 },
        { color: "#5c6ed1", w: 0.90, a: 0.36 },
        { color: "#434dc4", w: 1.35, a: 0.54 },
        { color: "#2e35b3", w: 1.90, a: 0.72 },
        { color: "#212699", w: 2.55, a: 0.86 },
        { color: "#151870", w: 3.45, a: 0.96 },
      ];
      for (let b = 0; b < 6; b++) {
        strokeEdgeBucket(api, cache, cache.slotBuckets[b], slotStyles[b].color, slotStyles[b].w, slotStyles[b].a);
      }
      if (!motionPaused) {
        corridors.forEach((c) => {
          if (c.group === "suez_primary" || c.group === "pacific" || c.id === "transatlantic") {
            api.drawFlowPulses(c.pts, { color: "#151870", count: 3, speed: 0.048, time, radius: 2.9, alpha: 0.85 });
          }
        });
      }
      const ports = rm.P || [];
      for (let i = Math.min(119, ports.length - 1); i >= 0; i--) {
        const p = ports[i];
        const pt = [p[2], p[3]];
        const rad = i < 12 ? 3.2 + Math.sqrt(p[4]) * 0.28 : 1.7 + Math.sqrt(p[4]) * 0.19;
        api.drawDot(pt, rad, {
          fill: i < 12 ? "#b45309" : "#3333b3",
          stroke: "#ffffff",
          strokeWidth: i < 12 ? 1.4 : 0.7,
          alpha: i < 25 ? 0.95 : 0.74,
        });
        if (i < 80) {
          api.addHitCircle(
            pt,
            Math.max(rad + 4, 9),
            `<b>${p[0]} (${p[1]})</b>Offered capacity: <strong>${p[4].toFixed(1)}M TEU/yr</strong><br>Routed BACI trade: <strong>$${p[5].toFixed(0)}B/yr</strong>`
          );
        }
      }
      const anchorLabels = [
        { match: "Shanghai",    dx: 10,  dy: -10, align: "left" },
        { match: "Singapore",   dx: 10,  dy: 13,  align: "left" },
        { match: "Rotterdam",   dx: -9,  dy: -11, align: "right" },
        { match: "Los Angeles", dx: -9,  dy: 11,  align: "right" },
        { match: "New York",    dx: 9,   dy: -9,  align: "left" },
        { match: "Jebel Ali",   dx: 9,   dy: 9,   align: "left" },
        { match: "Santos",      dx: 9,   dy: 6,   align: "left" },
      ];
      anchorLabels.forEach((a) => {
        const rec = ports.find((p) => p[0].indexOf(a.match) !== -1);
        if (rec) {
          api.drawLabel(a.match, [rec[2], rec[3]], {
            dx: a.dx, dy: a.dy, align: a.align, size: 12.5, weight: "600", color: "#1e293b",
          });
        }
      });

    // =========================================================================
    // 2. REAL COMPLETE 13-LEG MSC IRINA (MD5/JADE) LOOP (#6/irina)
    // =========================================================================
    } else if (mode === "irina_rotation") {
      drawAllEdgesSubtle(api, cache, { color: "#64748b", baseAlpha: 0.22, scale: 0.9 });

      const loop = rm.irina_loop;
      if (loop && loop.segs) {
        drawSegmentedPolyline(api, loop.segs, {
          color: PAL.red,
          width: 3.6,
          alpha: 0.94,
          frac: progress,
          smooth: true,
          gentleSmooth: true,
          stride: 2,
          halo: true,
          arrows: [0.10, 0.26, 0.44, 0.66, 0.86],
        });
        if (!motionPaused && progress > 0.85) {
          drawSegmentedPulses(api, loop.segs, {
            color: PAL.red, count: 5, speed: 0.042, time, radius: 3.9, alpha: 0.96, smooth: true, gentleSmooth: true, stride: 2,
          });
        }
        const labelOffsets = {
          Qingdao:     { dx: -9,  dy: -12, align: "right" },
          Busan:       { dx: 10,  dy: -6,  align: "left" },
          Shanghai:    { dx: 10,  dy: 7,   align: "left" },
          Yantian:     { dx: -10, dy: 9,   align: "right" },
          Singapore:   { dx: 10,  dy: 13,  align: "left" },
          Vizhinjam:   { dx: -10, dy: 12,  align: "right" },
          Sines:       { dx: -10, dy: 11,  align: "right" },
          Valencia:    { dx: -9,  dy: -12, align: "right" },
          "Gioia Tauro": { dx: 10, dy: 11, align: "left" },
        };
        (loop.calls || []).forEach((c, idx) => {
          const pt = [c.lon, c.lat];
          api.drawDot(pt, 4.8, { fill: PAL.blue, stroke: "#ffffff", strokeWidth: 1.8 });
          const lo = labelOffsets[c.name];
          if (lo) {
            api.drawLabel(`${c.name}`, pt, {
              dx: lo.dx, dy: lo.dy, align: lo.align, size: 13, weight: "600", color: PAL.ink,
            });
          }
          api.addHitCircle(
            pt,
            12,
            `<b>Stop ${idx + 1}: ${c.name} (${c.cty})</b>Service: <i>${loop.service}</i><br>Annual loop slots: <strong>${c.slots_m.toFixed(2)}M TEU/yr</strong>`
          );
        });
      }

    // =========================================================================
    // 3. REAL ROUTED TRADE VALUE ($5.8T) & 7+ CHOKEPOINTS (#6/flows)
    // =========================================================================
    } else if (mode === "chokepoint_flows") {
      const valStyles = [
        { color: "#94a3b8", w: 0.55, a: 0.20 },
        { color: "#5882c7", w: 0.90, a: 0.36 },
        { color: "#3464bd", w: 1.38, a: 0.54 },
        { color: "#1e48a8", w: 1.95, a: 0.72 },
        { color: "#143187", w: 2.65, a: 0.86 },
        { color: "#0c1d5e", w: 3.55, a: 0.96 },
      ];
      for (let b = 0; b < 6; b++) {
        strokeEdgeBucket(api, cache, cache.valBuckets[b], valStyles[b].color, valStyles[b].w, valStyles[b].a);
      }
      if (!motionPaused) {
        corridors.forEach((c) => {
          if (c.group === "suez_primary" || c.group === "pacific") {
            api.drawFlowPulses(c.pts, { color: "#143187", count: 3, speed: 0.052, time, radius: 2.8, alpha: 0.82 });
          }
        });
      }
      const cpLabelPos = {
        hex_42987: { dx: 11,  dy: -12, align: "left" },
        hex_40348: { dx: 11,  dy: 16,  align: "left" },
        hex_31929: { dx: 11,  dy: 14,  align: "left" },
        hex_25344: { dx: -11, dy: 14,  align: "right" },
        hex_25510: { dx: -11, dy: -13, align: "right" },
        hex_14594: { dx: 11,  dy: 12,  align: "left" },
        hex_33606: { dx: 11,  dy: -12, align: "left" },
      };
      (rm.chokepoints || []).forEach((cp) => {
        const pt = [cp.lon, cp.lat];
        const rad = 4.2 + Math.min(4.0, Math.sqrt(cp.val_bn / 140));
        api.drawPulseRing(pt, rad + 3, { color: PAL.red, time, active: !motionPaused });
        api.drawDot(pt, rad, { fill: PAL.red, stroke: "#ffffff", strokeWidth: 2 });
        const pos = cpLabelPos[cp.id] || { dx: 10, dy: -10, align: "left" };
        const valStr = cp.val_bn >= 1000 ? `$${(cp.val_bn / 1000).toFixed(2)}T` : `$${Math.round(cp.val_bn)}B`;
        api.drawLabel(`${cp.short} (${valStr})`, pt, {
          dx: pos.dx, dy: pos.dy, align: pos.align, size: 12.5, weight: "600", color: PAL.red, pill: true,
        });
        api.addHitCircle(
          pt,
          15,
          `<b>${cp.name}</b>Routed trade: <strong>${valStr}/yr</strong> (${cp.teu_m.toFixed(0)}M TEU)<br>3-call loop slots: <strong>${cp.h3.toFixed(1)}%</strong> (${cp.services} services)<br>TEU-weighted detour: <strong>+${cp.detour_pct.toFixed(0)}%</strong>`
        );
      });

    // =========================================================================
    // 4. FACT 2 LIVE 162-CELL MSC IRINA EEZ & UN BLOC OVERLAY (#8/eez-irina)
    // =========================================================================
    } else if (mode === "irina_eez_live") {
      drawAllEdgesSubtle(api, cache, { color: "#94a3b8", baseAlpha: 0.24, scale: 0.8 });
      const eez = rm.irina_eez;
      if (eez && eez.cells) {
        const isBlocs = (state.eezView || "own_foreign") === "blocs";
        const pathPts = eez.cells.map((c) => [c[0], c[1]]);
        api.drawPolyline(pathPts, { color: "#475569", width: 1.5, alpha: 0.42, smooth: false });

        const colorForCat = (cat) => {
          if (!isBlocs) {
            if (cat === 0) return "#1e40af";
            if (cat === 3) return "#64748b";
            return "#c2410c";
          } else {
            if (cat === 0) return "#1e40af";
            if (cat === 1) return "#007a72";
            if (cat === 2) return "#b22c2c";
            return "#94a3b8";
          }
        };
        const labelForCat = (cat) => {
          if (!isBlocs) {
            return cat === 0 ? "Own EEZ (China / Spain)" : cat === 3 ? "Open high seas" : "Foreign EEZ";
          }
          if (cat === 0) return "Own EEZ (China / Spain)";
          if (cat === 1) return "Foreign EEZ · Same UN voting bloc";
          if (cat === 2) return "Foreign EEZ · Opposing UN voting bloc";
          return "Open high seas (international waters)";
        };

        const nShow = Math.max(1, Math.round(eez.cells.length * Math.min(1, progress * 1.15)));
        for (let i = 0; i < nShow; i++) {
          const c = eez.cells[i];
          const pt = [c[0], c[1]];
          api.drawDot(pt, 4.2, { fill: colorForCat(c[2]), stroke: "#ffffff", strokeWidth: 0.9, alpha: 0.95 });
          const sovText = c[3] ? `${c[3]} EEZ` : "High seas";
          api.addHitCircle(pt, 9, `<b>Cell ${i + 1}/162: ${sovText}</b>${labelForCat(c[2])}`);
        }

        const stopPos = {
          Yantian:   { dx: -10, dy: -11, align: "right" },
          Singapore: { dx: 10,  dy: 14,  align: "left" },
          Vizhinjam: { dx: -10, dy: 14,  align: "right" },
          Sines:     { dx: -9,  dy: 15,  align: "right" },
          Valencia:  { dx: 10,  dy: -12, align: "left" },
        };
        (eez.stops || []).forEach((s) => {
          const pt = [s.lon, s.lat];
          api.drawDot(pt, 5.6, { fill: "#111827", stroke: "#ffffff", strokeWidth: 2.2 });
          const p = stopPos[s.name] || { dx: 10, dy: -10, align: "left" };
          api.drawLabel(s.name, pt, {
            dx: p.dx, dy: p.dy, align: p.align, size: 13, weight: "600", color: "#111827", pill: true, pillStroke: "rgba(30,41,59,0.28)",
          });
        });
      }

    // =========================================================================
    // 5. FACT 3 GLOBAL DETOUR RISK & SILKY DIJKSTRA BYPASSES (#9/detours)
    // =========================================================================
    } else if (mode === "detour_lab") {
      const f = state.detourFocus || "global_risk";
      if (f === "global_risk") {
        drawAllEdgesSubtle(api, cache, { color: "#64748b", baseAlpha: 0.16, scale: 0.8 });
        const cells = rm.fact3_cells || [];
        const sorted = cells.slice().sort((a, b) => a[3] - b[3]);
        ctx.save();
        api.resetScreen();
        for (let i = 0; i < sorted.length; i++) {
          const c = sorted[i];
          const [sx, sy] = api.project([c[0], c[1]]);
          const rad = Math.max(1.8, Math.min(8.5, 1.3 + Math.sqrt(Math.max(1, c[2])) * 0.16));
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = detourCellColor(c[3]);
          ctx.globalAlpha = c[3] >= 30 ? 0.88 : c[3] >= 8 ? 0.72 : 0.42;
          ctx.fill();
          if (c[3] >= 80 || c[5]) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.0;
            ctx.globalAlpha = 0.92;
            ctx.stroke();
          }
          if (c[5] || c[3] >= 40 || c[2] >= 380) {
            const title = c[5] ? c[5] : `Ocean cell (${c[1].toFixed(1)}°, ${c[0].toFixed(1)}°)`;
            api.addHitCircle(
              [c[0], c[1]],
              Math.max(rad + 4, 10),
              `<b>${title}</b>Routed trade: <strong>$${c[2].toFixed(0)}B/yr</strong><br>TEU-weighted detour if closed: <strong>+${c[3].toFixed(1)}%</strong>`
            );
          }
        }
        ctx.restore();

        const namedLabels = [
          { name: "Panama",         dx: 12,  dy: 14,  align: "left",  col: "#b91c1c" },
          { name: "Gibraltar",      dx: -12, dy: 14,  align: "right", col: "#b91c1c" },
          { name: "Bab el-Mandeb",  dx: 12,  dy: 14,  align: "left",  col: "#b91c1c" },
          { name: "Malacca",        dx: 12,  dy: 16,  align: "left",  col: "#b91c1c" },
          { name: "W. Eng. Channel",dx: -12, dy: -14, align: "right", col: "#d97706" },
          { name: "Taiwan Strait",  dx: 12,  dy: -12, align: "left",  col: "#0d9488" },
        ];
        namedLabels.forEach((nl) => {
          const rec = cells.find((c) => c[5] === nl.name);
          if (!rec) return;
          const shortName = nl.name === "W. Eng. Channel" ? "Eng. Channel" : nl.name === "Taiwan Strait" ? "Taiwan" : nl.name;
          api.drawLabel(`${shortName} (+${Math.round(rec[3])}%)`, [rec[0], rec[1]], {
            dx: nl.dx, dy: nl.dy, align: nl.align, size: 12.5, weight: "600", color: nl.col, pill: true,
            pillStroke: nl.col === "#0d9488" ? "rgba(13,148,136,0.35)" : "rgba(185,28,28,0.32)",
          });
        });
      } else {
        drawAllEdgesSubtle(api, cache, { color: "#64748b", baseAlpha: 0.22, scale: 0.85 });
        const det = rm.detours && rm.detours[f];
        const cpMeta = {
          hex_31929: { marker: [43.3, 12.6],  mLabel: "Bab el-Mandeb closed", bPt: [20.5, -35.8],  bLabel: `Cape of Good Hope (+${det ? det.extra_nm.toLocaleString() : "4,256"} nm)` },
          hex_40348: { marker: [101.4, 2.6],  mLabel: "Malacca closed",       bPt: [104.0, -7.8],  bLabel: `Sunda (+${det ? det.extra_nm.toLocaleString() : "1,102"} nm) · Lombok (+${det && det.bypass2_extra_nm ? det.bypass2_extra_nm.toLocaleString() : "1,973"} nm)` },
          hex_14594: { marker: [-79.7, 9.1],  mLabel: "Panama Canal closed",  bPt: [-67.5, -56.5], bLabel: `Cape Horn detour (+${det ? det.extra_nm.toLocaleString() : "8,645"} nm)` },
          taiwan:    { marker: [119.6, 24.2], mLabel: "Taiwan Strait closed", bPt: [124.2, 23.8],  bLabel: `East of Taiwan (+${det ? det.extra_nm : "174"} nm)` },
        }[f];

        if (det && cpMeta) {
          drawSegmentedPolyline(api, det.base_segs, {
            color: PAL.red, width: 2.5, alpha: 0.58, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 2,
          });
          drawSegmentedPolyline(api, det.bypass_segs, {
            color: PAL.teal, width: 3.8, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.32, 0.62, 0.84],
          });
          if (det.bypass2_segs) {
            drawSegmentedPolyline(api, det.bypass2_segs, {
              color: PAL.amber, width: 2.4, alpha: 0.84, dash: [5, 4], frac: progress, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, det.bypass_segs, {
              color: PAL.teal, count: 4, speed: 0.058, time, radius: 3.9, alpha: 0.95, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          api.drawPulseRing(cpMeta.marker, 10, { color: PAL.red, time, active: !motionPaused });
          api.drawCrossMarker(cpMeta.marker, 7, { color: PAL.red });
          api.drawLabel(cpMeta.mLabel, cpMeta.marker, {
            dx: 16, dy: -12, size: 13.5, weight: "600", color: PAL.red, pill: true,
          });
          api.drawLabel(cpMeta.bLabel, cpMeta.bPt, {
            dx: f === "hex_40348" ? -10 : 12,
            dy: f === "hex_40348" ? 18 : 16,
            align: f === "hex_40348" ? "center" : "left",
            size: 13.5,
            weight: "600",
            color: PAL.teal,
            pill: true,
            pillStroke: "rgba(0,122,114,0.35)",
          });
        }
      }

    // =========================================================================
    // 6. FACT 4 REAL 0/1/2/3-CALL ROTATION HOP WAVES (#10/loops)
    // =========================================================================
    } else if (mode === "loops_hops") {
      const hKey = state.hopChoke || "suez";
      const hopMax = state.hopMax != null ? Number(state.hopMax) : 3;

      drawAllEdgesSubtle(api, cache, { color: "#94a3b8", baseAlpha: 0.24, scale: 0.78 });

      const hopColors = [PAL.hop0, PAL.hop1, PAL.hop2, PAL.hop3];
      const hopAlphas = [0.96, 0.88, 0.82, 0.74];
      const hopWidths = [
        { thin: 1.45, med: 2.45, thick: 3.55 },
        { thin: 1.30, med: 2.20, thick: 3.15 },
        { thin: 1.15, med: 1.95, thick: 2.80 },
        { thin: 1.00, med: 1.75, thick: 2.45 },
      ];
      const hb = cache.hops[hKey] || cache.hops.suez;
      for (let h = hopMax; h >= 0; h--) {
        const col = hopColors[h];
        const a = hopAlphas[h];
        const w = hopWidths[h];
        strokeEdgeBucket(api, cache, hb[h].thin, col, w.thin, a * 0.78);
        strokeEdgeBucket(api, cache, hb[h].med, col, w.med, a * 0.92);
        strokeEdgeBucket(api, cache, hb[h].thick, col, w.thick, a);
      }

      const cpLocs = {
        suez:    { pt: [43.3, 12.6],  name: "Suez–Bab el-Mandeb", dx: -14, dy: 20,  align: "right" },
        malacca: { pt: [101.4, 2.6],  name: "Malacca Strait",     dx: -14, dy: 20,  align: "right" },
        taiwan:  { pt: [119.6, 24.2], name: "Taiwan Strait",      dx: -14, dy: -16, align: "right" },
        panama:  { pt: [-79.7, 9.1],  name: "Panama Canal",       dx: 14,  dy: 16,  align: "left" },
      };
      const sel = cpLocs[hKey] || cpLocs.suez;
      const hs = rm.hop_summary && rm.hop_summary[hKey];
      const pct = hs ? hs[`h${hopMax}`] : 25.1;
      api.drawPulseRing(sel.pt, 10, { color: PAL.hop0, time, active: !motionPaused });
      api.drawDot(sel.pt, 6.2, { fill: PAL.hop0, stroke: "#ffffff", strokeWidth: 2.2 });
      api.drawLabel(`${sel.name} (${pct.toFixed(1)}% slots)`, sel.pt, {
        dx: sel.dx, dy: sel.dy, align: sel.align, size: 13, weight: "600", color: PAL.hop0, pill: true,
      });
      if (hs) {
        api.addHitCircle(
          sel.pt,
          16,
          `<b>${hs.name}</b>Transiting services: <strong>${hs.services}</strong> of 1,606<br>Cumulative world TEU slots:<br>Direct (0): <strong>${hs.h0}%</strong> · ≤1 call: <strong>${hs.h1}%</strong> · ≤2 calls: <strong>${hs.h2}%</strong> · ≤3 calls: <strong>${hs.h3}%</strong>`
        );
      }

    // =========================================================================
    // 7. RED SEA LIVE CAPE DIVERSION ON REAL NETWORK (#21/redsea-cape-live)
    // =========================================================================
    } else if (mode === "suez_cape_live") {
      drawAllEdgesSubtle(api, cache, { color: "#64748b", baseAlpha: 0.22, scale: 0.85 });
      strokeEdgeBucket(api, cache, cache.suezDirect.lo, PAL.red, 1.05, 0.34, [4, 4]);
      strokeEdgeBucket(api, cache, cache.suezDirect.hi, PAL.red, 2.30, 0.62, [5, 5]);

      const dRot = rm.detours && rm.detours.hex_31929;
      const dMed = rm.detours && rm.detours.hex_31929_med;
      const sp = (state.vesselKnots || 18) / 18;
      if (dMed) {
        drawSegmentedPolyline(api, dMed.bypass_segs, {
          color: "#0f766e", width: 2.6, alpha: 0.72, frac: progress, smooth: true, gentleSmooth: true, stride: 3,
        });
      }
      if (dRot) {
        drawSegmentedPolyline(api, dRot.bypass_segs, {
          color: PAL.teal, width: 4.0, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 3, halo: true, arrows: [0.30, 0.58, 0.82],
        });
        if (!motionPaused && progress > 0.85) {
          drawSegmentedPulses(api, dRot.bypass_segs, {
            color: PAL.teal, count: 5, speed: 0.056 * sp, time, radius: 4.1, alpha: 0.96, smooth: true, gentleSmooth: true, stride: 3,
          });
        }
      }
      api.drawPulseRing([43.3, 12.6], 11, { color: PAL.red, time, active: !motionPaused });
      api.drawCrossMarker([43.3, 12.6], 7, { color: PAL.red });
      api.drawLabel("Bab el-Mandeb (−82% transits)", [43.3, 12.6], {
        dx: 16, dy: -12, size: 13.5, weight: "600", color: PAL.red, pill: true,
      });
      api.drawLabel("Cape of Good Hope (+3,500–4,250 nm)", [19.8, -35.4], {
        dx: 14, dy: 16, size: 13.5, weight: "600", color: PAL.teal, pill: true, pillStroke: "rgba(0,122,114,0.35)",
      });

    // =========================================================================
    // 8. ALL 912 SOLVED OCEAN HEX CLOSURES: PE DIRECT <-> FULL GE (#24/closure-map)
    // =========================================================================
    } else if (mode === "closures_912_map") {
      drawAllEdgesSubtle(api, cache, { color: "#64748b", baseAlpha: 0.16, scale: 0.78 });
      const isGE = (state.closureMode || "full_ge") === "full_ge";
      const rows = (rm.closures_912 || []).slice();
      rows.sort((a, b) => (isGE ? a[3] - b[3] : a[4] - b[4]));

      ctx.save();
      api.resetScreen();
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const val = Math.max(0, isGE ? r[3] : r[4]);
        const [sx, sy] = api.project([r[1], r[2]]);
        const rad = Math.max(2.0, Math.min(20.5, 1.4 + Math.sqrt(val) * 0.54));
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = closureLossColor(val);
        ctx.globalAlpha = val >= 150 ? 0.86 : val >= 30 ? 0.72 : 0.45;
        ctx.fill();
        if (val >= 80 || r[9]) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = val >= 400 ? 1.8 : 1.0;
          ctx.globalAlpha = 0.94;
          ctx.stroke();
        }
        if (val >= 15 || r[9]) {
          const title = r[9] ? r[9] : `Ocean hex #${r[0]}`;
          const mult = r[4] > 0.5 ? `${(r[3] / r[4]).toFixed(1)}×` : "—";
          api.addHitCircle(
            [r[1], r[2]],
            Math.max(rad + 4, 10),
            `<b>${title}</b>Full multi-stop GE: <strong>$${r[3].toFixed(0)}B</strong> (${mult} direct)<br>Direct PE detour S: <strong>$${r[4].toFixed(0)}B</strong><br>Freight F: +$${r[5].toFixed(0)}B · Port relief C: $${r[6].toFixed(0)}B`
          );
        }
      }
      ctx.restore();

      const top4 = [
        { tid: 31929, short: "Bab el-Mandeb", dx: -18, dy: 22,  align: "right" },
        { tid: 40348, short: "Malacca",       dx: 16,  dy: 18,  align: "left" },
        { tid: 25344, short: "Gibraltar",     dx: -18, dy: 14,  align: "right" },
        { tid: 14594, short: "Panama",        dx: 16,  dy: 16,  align: "left" },
      ];
      top4.forEach((t) => {
        const rec = (rm.closures_912 || []).find((x) => x[0] === t.tid);
        if (!rec) return;
        const v = isGE ? rec[3] : rec[4];
        const vStr = v >= 1000 ? `$${(v / 1000).toFixed(2)}T` : `$${Math.round(v)}B`;
        const col = isGE ? "#991b1b" : "#0f766e";
        api.drawLabel(`${t.short} (${vStr})`, [rec[1], rec[2]], {
          dx: t.dx, dy: t.dy, align: t.align, size: 13, weight: "600", color: col, pill: true,
          pillStroke: isGE ? "rgba(153,27,27,0.35)" : "rgba(15,118,110,0.35)",
        });
      });

    // =========================================================================
    // 9. CERTIFIED 4-CHOKEPOINT x 4-RUNG CHOROPLETH + REAL SEA LANES (#25)
    // =========================================================================
    } else if (mode === "welfare_choropleth") {
      strokeEdgeBucket(api, cache, cache.slotBuckets[3], "#334155", 0.90, 0.22);
      strokeEdgeBucket(api, cache, cache.slotBuckets[4], "#1e293b", 1.30, 0.32);
      strokeEdgeBucket(api, cache, cache.slotBuckets[5], "#0f172a", 1.85, 0.44);

      const scen = state.scenario || "hex_31929";
      const det = rm.detours && rm.detours[scen];
      if (det) {
        drawSegmentedPolyline(api, det.bypass_segs, {
          color: PAL.teal, width: 2.4, alpha: 0.76, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 3,
        });
      }

      const activeCp = (data.chokepoints || []).find((cp) => cp.id === scen);
      if (activeCp) {
        const pt = [activeCp.lon, activeCp.lat];
        api.drawPulseRing(pt, 10, { color: PAL.red, time, active: !motionPaused });
        api.drawCrossMarker(pt, 6.5, { color: PAL.red });
        const dy = activeCp.id === "hex_31929" ? 22 : activeCp.id === "hex_40348" ? 20 : -18;
        const dx = activeCp.id === "hex_31929" ? 16 : 14;
        api.drawLabel(activeCp.short + " closed", pt, {
          dx, dy, size: 13.5, weight: "600", color: PAL.red, pill: true,
        });
      }

    // =========================================================================
    // 10. REAL EAST & SE ASIAN NETWORK: TAIWAN BLOCKADE & COUNTERBLOCKADE (#27)
    // =========================================================================
    } else if (mode === "taiwan_blockade" || mode === "taiwan_counterblockade") {
      const isCounter = mode === "taiwan_counterblockade";
      drawAllEdgesSubtle(api, cache, { color: "#94a3b8", baseAlpha: 0.20, scale: 0.85 });

      const twnDet = rm.detours && rm.detours.taiwan;
      if (!isCounter) {
        // Capacity-weighted China-exempt (teal) & Taiwan Strait (crimson): trunks crisp, feeders whisper-light
        strokeEdgeBucket(api, cache, cache.chinaLanes.lo, PAL.teal, 0.85, 0.24);
        strokeEdgeBucket(api, cache, cache.chinaLanes.hi, PAL.teal, 2.35, 0.66);
        strokeEdgeBucket(api, cache, cache.taiwanDirect.lo, PAL.red, 0.95, 0.30, [4, 4]);
        strokeEdgeBucket(api, cache, cache.taiwanDirect.hi, PAL.red, 2.50, 0.72, [5, 4]);
        if (twnDet) {
          drawSegmentedPolyline(api, twnDet.bypass_segs, {
            color: PAL.blue, width: 3.8, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 1, halo: true, arrows: [0.55],
          });
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, twnDet.bypass_segs, {
              color: PAL.blue, count: 3, speed: 0.08, time, radius: 3.7, smooth: true, gentleSmooth: true, stride: 1,
            });
          }
        }
        api.drawLabel("China-exempt corridors", [112.0, 14.5], {
          dx: 10, dy: 8, align: "left", size: 13.5, weight: "600", color: PAL.teal, pill: true, pillStroke: "rgba(0,122,114,0.35)",
        });
      } else {
        const showBypasses = state.showBypasses !== false;
        strokeEdgeBucket(api, cache, cache.malaccaDirect.lo, PAL.red, 0.85, 0.24, [4, 4]);
        strokeEdgeBucket(api, cache, cache.malaccaDirect.hi, PAL.red, 2.40, 0.64, [5, 5]);
        const malDet = rm.detours && rm.detours.hex_40348;
        if (showBypasses && malDet) {
          drawSegmentedPolyline(api, malDet.bypass_segs, {
            color: PAL.amber, width: 4.2, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.35, 0.72],
          });
          if (malDet.bypass2_segs) {
            drawSegmentedPolyline(api, malDet.bypass2_segs, {
              color: PAL.teal, width: 2.6, alpha: 0.84, dash: [5, 4], frac: progress, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, malDet.bypass_segs, {
              color: PAL.amber, count: 4, speed: 0.068, time, radius: 4.1, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
        }
        api.drawPulseRing([101.4, 2.6], 11, { color: PAL.red, time, active: !motionPaused });
        api.drawCrossMarker([101.4, 2.6], 7, { color: PAL.red });
        api.drawLabel("Malacca closed", [101.4, 2.6], {
          dx: 15, dy: -14, size: 13.5, weight: "600", color: PAL.red, pill: true,
        });
        if (showBypasses) {
          api.drawLabel("Sunda Strait (~8× jump)", [105.7, -6.1], {
            dx: -10, dy: 20, align: "right", size: 13.5, weight: "600", color: PAL.amber, pill: true, pillStroke: "rgba(180,83,9,0.40)",
          });
          api.drawLabel("Lombok bypass", [115.7, -8.8], {
            dx: 10, dy: 14, size: 13, weight: "600", color: PAL.teal, pill: true, pillStroke: "rgba(0,122,114,0.35)",
          });
        }
      }

      api.drawPulseRing([120.8, 23.8], 12, { color: PAL.red, time, active: !motionPaused });
      api.drawCrossMarker([120.8, 23.8], 6.5, { color: PAL.red });
      api.drawLabel("Taiwan blockade (−10.8 pp)", [120.8, 23.8], {
        dx: 16, dy: -16, size: 13.5, weight: "600", color: PAL.red, pill: true,
      });

      const regHubs = {
        Shanghai:  { dx: -9,  dy: -9,  align: "right" },
        Yantian:   { dx: -9,  dy: 9,   align: "right" },
        Busan:     { dx: 9,   dy: -8,  align: "left" },
        Singapore: { dx: -9,  dy: 12,  align: "right" },
      };
      (rm.P || []).forEach((p) => {
        const lbl = regHubs[p[0]];
        if (!lbl && p[0] !== "Ningbo" && p[0] !== "Kaohsiung") return;
        api.drawDot([p[2], p[3]], 4.0, { fill: "#1e293b", stroke: "#ffffff", strokeWidth: 1.5 });
        if (lbl && (!isCounter || p[0] === "Shanghai" || p[0] === "Singapore")) {
          api.drawLabel(p[0], [p[2], p[3]], {
            dx: lbl.dx, dy: lbl.dy, align: lbl.align, size: 12, weight: "600", color: "#1e293b",
          });
        }
        api.addHitCircle(
          [p[2], p[3]],
          11,
          `<b>${p[0]} (${p[1]})</b>Offered capacity: <strong>${p[4].toFixed(1)}M TEU/yr</strong><br>Routed trade: <strong>$${p[5].toFixed(0)}B/yr</strong>`
        );
      });
    }

    ctx.restore();
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw };
})();
