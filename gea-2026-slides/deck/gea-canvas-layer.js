/* ==========================================================================
   GEA 2026 Persistent HTML5 Canvas Layer Plugin (Full-Fidelity Dual-Theme v5)
   Renders ALL 13 empirical visuals live from window.REAL_MARITIME,
   window.FLW_CHARTS, and window.SHIPPING_DATA at 60 FPS:
     - Global Liner Atlas (#6/rotations): Offered TEU slots, Sailing frequency
       (sailings/yr + 1,606-service histogram), Active ships deployed (5,246
       ships + fleet histogram), Interactive Hub Views (Singapore, Shanghai,
       Rotterdam, Busan, Jebel Ali, Los Angeles — direct spokes + multi-stop
       rotation reach), and Top 12 named trunk rotations
     - Dual Country Exposure Maps (#7): Live U.S. vs. China, China/U.S. ratio,
       and Germany vs. Japan backup exposure across all 10,457 real hex edges
     - Live Linked Hybrid Chart+Map Views (#9 detours, #10 loops, #27 Taiwan
       blockade & 256-coalition counterblockade / Sunda 8x waterfall)
     - Live Red Sea Observed AIS (GFW, 1,244 hexes) vs. Model (4,066 hexes)
     - Frameless Light (BQ Beamer) + Dark (Obsidian Slate) theme adaptation
   ========================================================================== */
(function () {
  // Canonical exhibit geometry grid (exact pixel lock with gea-charts-layer.js & BQCanvasStage.GRID)
  const MAP_RECT        = [648, 174, 896, 598];
  const HYBRID_LEFT     = [56, 124, 650, 508];
  const HYBRID_RIGHT    = [734, 158, 810, 474];
  const DUAL_MAP_LEFT   = [56, 158, 726, 474];
  const DUAL_MAP_RIGHT  = [818, 158, 726, 474];
  const FULL_MAP_RECT   = [56, 158, 1488, 474];
  const PANEL_TITLE_Y   = 146;
  const PANEL_TITLE_SZ  = 18;
  const LEGEND_Y        = 650;
  const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

  let netCache = null;
  const spreadDecCache = {};
  const spreadBucketCache = {};

  function decodeI8B64(b64) {
    const bin = atob(b64);
    const out = new Int8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      const u = bin.charCodeAt(i);
      out[i] = u > 127 ? u - 256 : u;
    }
    return out;
  }

  function getSpreadArrays(scen, rung) {
    const key = `${scen}|${rung}`;
    if (spreadDecCache[key]) return spreadDecCache[key];
    const rs = window.ROUTE_SPREAD;
    const rec = rs && rs.scenarios && rs.scenarios[scen] && rs.scenarios[scen].rungs && rs.scenarios[scen].rungs[rung];
    if (!rec) return null;
    const out = {
      q: decodeI8B64(rec.q_b64),
      k: decodeI8B64(rec.k_b64),
      x: decodeI8B64(rec.x_b64),
      stats: rec.stats,
      corridors: rec.corridors,
    };
    spreadDecCache[key] = out;
    return out;
  }

  function getSpreadBuckets(cache, scen, rung, metric) {
    const key = `${scen}|${rung}|${metric}`;
    if (spreadBucketCache[key]) return spreadBucketCache[key];
    const rs = window.ROUTE_SPREAD;
    const arrs = getSpreadArrays(scen, rung);
    if (!rs || !arrs) return null;
    const vals = arrs[metric];
    const scale = (rs.scales && rs.scales[metric]) || 1.0;
    const sentCl = (rs.sentinels && rs.sentinels.closed) || -128;
    const sentUn = (rs.sentinels && rs.sentinels.unmodeled) || -127;
    const nTiers = metric === "q" ? 7 : 6;
    const tiers = Array.from({ length: nTiers }, () => ({ lo: [], hi: [] }));
    const unmodeled = [];
    const closed = [];
    const E = cache.E;

    for (let i = 0; i < E.length; i++) {
      const raw = vals[i];
      if (raw === sentUn) {
        unmodeled.push(i);
        continue;
      }
      if (raw === sentCl) {
        closed.push(i);
        continue;
      }
      const v = raw / scale;
      let t = 1;
      if (metric === "q") {
        if (v < -2.0) t = 0;
        else if (v < 3.0) t = 1;
        else if (v < 18.0) t = 2;
        else if (v < 40.0) t = 3;
        else if (v < 75.0) t = 4;
        else if (v < 115.0) t = 5;
        else t = 6;
      } else if (metric === "k") {
        if (v < -0.5) t = 0;
        else if (v < 0.35) t = 1;
        else if (v < 1.2) t = 2;
        else if (v < 3.0) t = 3;
        else if (v < 7.0) t = 4;
        else t = 5;
      } else {
        if (v < -25.0) t = 0;
        else if (v < -8.0) t = 1;
        else if (v < -2.0) t = 2;
        else if (v < 2.0) t = 3;
        else if (v < 10.0) t = 4;
        else t = 5;
      }
      const isHi = E[i][2] >= 8.0;
      tiers[t][isHi ? "hi" : "lo"].push(i);
    }

    const res = { unmodeled, closed, tiers, arrs };
    spreadBucketCache[key] = res;
    return res;
  }

  let spreadHitSamples = null;
  function getSpreadHitSamples(cache) {
    if (spreadHitSamples) return spreadHitSamples;
    const rm = window.REAL_MARITIME;
    const rs = window.ROUTE_SPREAD;
    if (!rm || !rs || !rm.T || !rm.E) return [];
    const Tcoords = rm.T;
    const E = rm.E;
    const lblIds = rs.seg_lbl_ids || [];
    const cands = [];
    for (let i = 0; i < E.length; i++) {
      if (!lblIds[i]) continue;
      const slots = E[i][2];
      if (slots < 1.5) continue;
      const u2 = E[i][0] * 2;
      const v2 = E[i][1] * 2;
      const lo = 0.5 * (Tcoords[u2] + Tcoords[v2]);
      const la = 0.5 * (Tcoords[u2 + 1] + Tcoords[v2 + 1]);
      cands.push({ idx: i, lo, la, slots, lid: lblIds[i] });
    }
    cands.sort((a, b) => b.slots - a.slots);
    const picked = [];
    for (let i = 0; i < cands.length && picked.length < 180; i++) {
      const c = cands[i];
      let tooClose = false;
      for (let j = 0; j < picked.length; j++) {
        const p = picked[j];
        const d2 = (c.lo - p.lo) * (c.lo - p.lo) + (c.la - p.la) * (c.la - p.la);
        if (d2 < 9.5) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) picked.push(c);
    }
    spreadHitSamples = picked;
    return picked;
  }

  function ensureNetCache(api) {
    if (netCache) return netCache;
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.T || !rm.E) return null;

    const Tcoords = rm.T;
    const nVerts = Tcoords.length / 2;
    const W = new Float32Array(Tcoords.length);
    for (let i = 0; i < nVerts; i++) {
      const p = api.worldProject([Tcoords[2 * i], Tcoords[2 * i + 1]]);
      W[2 * i] = p[0];
      W[2 * i + 1] = p[1];
    }

    const E = rm.E;
    const slotBuckets = [[], [], [], [], [], []];
    const valBuckets = [[], [], [], [], [], []];
    const freqBuckets = [[], [], [], [], [], []];
    const shipBuckets = [[], [], [], [], [], []];
    const svcBuckets = [[], [], [], [], [], []];

    const suezDirect = { hi: [], lo: [] };
    const malaccaDirect = { hi: [], lo: [] };
    const taiwanDirect = { hi: [], lo: [] };
    const chinaLanes = { hi: [], lo: [] };

    // Per-hub edge buckets (6 hubs x { reachLo, reachHi, directLo, directHi })
    const hubBuckets = Array.from({ length: 6 }, () => ({
      reachLo: [], reachHi: [], directLo: [], directHi: [],
    }));

    // Country exposure percentile buckets (5 tiers per country: us=9, cn=10, de=11, jp=12)
    const expBuckets = {
      us: [[], [], [], [], []],
      cn: [[], [], [], [], []],
      de: [[], [], [], [], []],
      jp: [[], [], [], [], []],
    };
    // China vs U.S. relative ratio buckets (0=strong US, 1=mod US, 2=bal, 3=mod CN, 4=strong CN)
    const ratioBuckets = [[], [], [], [], []];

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
      const sail = e[6] || 0;
      const ves = e[7] || 0;
      const nsvc = e[8] || 0;
      const usP = e[9] || 0;
      const cnP = e[10] || 0;
      const deP = e[11] || 0;
      const jpP = e[12] || 0;
      const hMask = e[13] || 0;

      const sb = slots < 0.8 ? 0 : slots < 2.4 ? 1 : slots < 6.5 ? 2 : slots < 16 ? 3 : slots < 40 ? 4 : 5;
      slotBuckets[sb].push(idx);

      const vb = val < 8 ? 0 : val < 26 ? 1 : val < 75 ? 2 : val < 185 ? 3 : val < 460 ? 4 : 5;
      valBuckets[vb].push(idx);

      const fb = sail < 160 ? 0 : sail < 500 ? 1 : sail < 1400 ? 2 : sail < 3600 ? 3 : sail < 9000 ? 4 : 5;
      freqBuckets[fb].push(idx);

      const shb = ves < 8 ? 0 : ves < 25 ? 1 : ves < 75 ? 2 : ves < 200 ? 3 : ves < 550 ? 4 : 5;
      shipBuckets[shb].push(idx);

      const svb = nsvc < 3 ? 0 : nsvc < 8 ? 1 : nsvc < 20 ? 2 : nsvc < 50 ? 3 : nsvc < 120 ? 4 : 5;
      svcBuckets[svb].push(idx);

      const tier = slots >= 12 ? "hi" : "lo";
      if (fl & 1) suezDirect[tier].push(idx);
      if (fl & 2) malaccaDirect[tier].push(idx);
      if (fl & (4 | 256)) taiwanDirect[tier].push(idx);
      if (fl & 128) chinaLanes[tier].push(idx);

      if (hMask) {
        for (let h = 0; h < 6; h++) {
          if (hMask & (1 << (h + 6))) {
            hubBuckets[h][slots >= 6 ? "directHi" : "directLo"].push(idx);
          } else if (hMask & (1 << h)) {
            hubBuckets[h][slots >= 8 ? "reachHi" : "reachLo"].push(idx);
          }
        }
      }

      const pushExp = (arr, pct) => {
        if (pct < 12) return;
        const b = pct < 35 ? 0 : pct < 60 ? 1 : pct < 80 ? 2 : pct < 93 ? 3 : 4;
        arr[b].push(idx);
      };
      pushExp(expBuckets.us, usP);
      pushExp(expBuckets.cn, cnP);
      pushExp(expBuckets.de, deP);
      pushExp(expBuckets.jp, jpP);

      if (usP >= 18 || cnP >= 18) {
        const diff = cnP - usP;
        const rb = diff <= -28 ? 0 : diff <= -9 ? 1 : diff < 9 ? 2 : diff < 28 ? 3 : 4;
        ratioBuckets[rb].push(idx);
      }

      const hs = [hp % 5, Math.floor(hp / 5) % 5, Math.floor(hp / 25) % 5, Math.floor(hp / 125) % 5];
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
      freqBuckets,
      shipBuckets,
      svcBuckets,
      suezDirect,
      malaccaDirect,
      taiwanDirect,
      chinaLanes,
      hubBuckets,
      expBuckets,
      ratioBuckets,
      hops,
    };
    return netCache;
  }

  function strokeEdgeBucketWithCam(ctx, dpr, cam, cache, indices, color, pxWidth, alpha, dashPx = null) {
    if (!indices || !indices.length) return;
    const W = cache.W;
    const E = cache.E;
    ctx.save();
    ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
    ctx.strokeStyle = color;
    ctx.lineWidth = pxWidth / cam.k;
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashPx && dashPx.length) {
      ctx.setLineDash(dashPx.map((d) => d / cam.k));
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

  function strokeEdgeBucket(api, cache, indices, color, pxWidth, alpha, dashPx = null) {
    strokeEdgeBucketWithCam(api.ctx, api.dpr, api.getCamera(), cache, indices, color, pxWidth, alpha, dashPx);
  }

  function drawAllEdgesSubtle(api, cache, { color = null, baseAlpha = null, scale = 0.85, cam = null } = {}) {
    const T = api.theme;
    const col = color || (T.isDark ? "#64748b" : "#64748b");
    const ba = baseAlpha != null ? baseAlpha : (T.isDark ? 0.22 : 0.16);
    const useCam = cam || api.getCamera();
    const widths = [0.48, 0.70, 0.98, 1.35, 1.82, 2.35];
    const alphas = [ba * 0.55, ba * 0.78, ba * 1.05, ba * 1.35, ba * 1.65, ba * 1.95];
    for (let b = 0; b < 6; b++) {
      strokeEdgeBucketWithCam(api.ctx, api.dpr, useCam, cache, cache.slotBuckets[b], col, widths[b] * scale, Math.min(0.62, alphas[b]));
    }
  }

  function gentleSmoothPts(pts, stride = 2) {
    if (!pts || pts.length <= 6) return pts;
    const out = [pts[0]];
    for (let i = stride; i < pts.length - 1; i += stride) out.push(pts[i]);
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

  function drawSubMap(api, rect, bounds, drawOverlayFn, { choropleth = null, dim = false } = {}) {
    const { ctx, dpr, theme: T, landCache } = api;
    const cam = api.fitBounds(bounds, rect);
    const projectLocal = (pt) => {
      const [wx, wy] = api.worldProject(pt);
      return [wx * cam.k + cam.x, wy * cam.k + cam.y];
    };

    ctx.save();
    api.resetScreen();
    if (dim) ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.rect(rect[0], rect[1], rect[2], rect[3]);
    ctx.clip();

    ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
    ctx.lineJoin = "round";
    for (const c of landCache) {
      const ov = choropleth ? choropleth(c) : null;
      ctx.fillStyle = ov && ov.fill ? ov.fill : T.land;
      ctx.strokeStyle = ov && ov.stroke ? ov.stroke : T.coast;
      ctx.lineWidth = (ov && ov.width ? ov.width : 0.72) / cam.k;
      for (const p of c.paths) {
        ctx.fill(p);
        ctx.stroke(p);
      }
    }
    if (drawOverlayFn) drawOverlayFn(cam, projectLocal);
    ctx.restore();
    return { cam, projectLocal };
  }

  function welfareColor(wpp, T) {
    if (wpp == null || isNaN(wpp)) return T.land;
    if (wpp < -0.04) return T.rampNeg;
    if (wpp < 0.08) return T.land;
    if (wpp < 0.25) return T.rampPos[1];
    if (wpp < 0.55) return T.rampPos[2];
    if (wpp < 1.00) return T.rampPos[3];
    if (wpp < 1.80) return T.rampPos[4];
    return T.rampPos[5];
  }

  function detourCellColor(pct, T) {
    if (pct >= 100) return T.red;
    if (pct >= 30) return T.amber;
    if (pct >= 8) return T.teal;
    return T.faint;
  }

  function closureLossColor(bn, T) {
    if (bn >= 800) return T.isDark ? "#fca5a5" : "#991b1b";
    if (bn >= 350) return T.red;
    if (bn >= 150) return T.orange;
    if (bn >= 50) return T.amber;
    if (bn >= 15) return T.blue;
    return T.faint;
  }

  function drawMathSym(ctx, x, y, base, { sub = "", sup = "", size = 15.5, color = "#000", align = "left", italic = true, bold = false } = {}) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    // Match KaTeX_SansSerif Beamer math typography across canvas diagrams
    const baseFont = `${italic ? "italic " : ""}${bold ? "600 " : "500 "}${size}px ${FONT}`;
    const scriptSize = Math.round(size * 0.70);
    const scriptFont = `${italic ? "italic " : ""}${bold ? "600 " : "500 "}${scriptSize}px ${FONT}`;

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

  function activeMapRectFor(mode) {
    if (mode === "detour_hybrid" || mode === "loops_hybrid" || mode === "taiwan_blockade_hybrid" || mode === "taiwan_counter_hybrid") {
      return HYBRID_RIGHT;
    }
    return MAP_RECT;
  }

  function cameraFor(api, state) {
    const mode = state.mode || "global_network";
    const rect = activeMapRectFor(mode);
    const rm = window.REAL_MARITIME;

    if (mode === "global_network" && (state.netView === "hubs") && state.hubFocus && state.hubFocus !== "all") {
      const hRec = rm && rm.hubs && rm.hubs.find((h) => h.id === state.hubFocus);
      if (hRec && hRec.bounds) return api.fitBounds(hRec.bounds, rect);
    }
    if (mode === "irina_rotation") return api.fitBounds([-22, -8, 138, 48], rect);
    if (mode === "irina_eez_live") return api.fitBounds([-24, -6, 126, 46], rect);
    if (mode === "detour_lab" || mode === "detour_hybrid") {
      const f = state.detourFocus || "global_risk";
      if (f === "global_risk") return api.fitBounds([-168, -50, 176, 66], rect);
      if (f === "hex_31929") return api.fitBounds([-22, -46, 126, 56], rect);
      if (f === "hex_40348") return api.fitBounds([72, -16, 126, 28], rect);
      if (f === "hex_14594") return api.fitBounds([-132, -62, -26, 48], rect);
      if (f === "taiwan") return api.fitBounds([108, 16, 132, 36], rect);
      if (f === "hex_25344") return api.fitBounds([-24, -44, 62, 56], rect);
    }
    if (mode === "suez_cape_live") return api.fitBounds([-22, -46, 126, 56], rect);
    if (mode === "taiwan_blockade" || mode === "taiwan_blockade_hybrid") return api.fitBounds([102, 2, 144, 42], rect);
    if (mode === "taiwan_counterblockade" || mode === "taiwan_counter_hybrid") return api.fitBounds([76, -16, 138, 36], rect);
    return api.fitBounds([-168, -50, 176, 66], rect);
  }

  /* ==========================================================================
     THEORY INTUITION 1/2 & 2/2: SIMPLE NETWORK + S&D (FULLY DUAL-THEME)
     ========================================================================== */
  function drawSimpleNetworkScene(api, state, { progress }) {
    const { ctx, theme: T } = api;
    const isEndog = state.mode === "simple_endog";
    const stage = state.stage != null ? Number(state.stage) : 3;
    const shock = state.shockSize != null ? state.shockSize : 1.0;

    ctx.save();
    api.resetScreen();

    const lx = 56, ly = 152, lw = 726;
    ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
    ctx.fillStyle = isEndog ? T.red : T.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog ? "(a) Closed-loop fleet K (round-trip constraint)" : "(a) Maritime network (one-way cargo)",
      lx + lw / 2,
      ly + 24
    );

    const O = [lx + 158, ly + 206];
    const D = [lx + 572, ly + 206];
    const B1 = [lx + 365, ly + 102];
    const C = [lx + 365, ly + 206];
    const B2 = [lx + 365, ly + 302];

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
    arrow(O, B1, T.teal, bypassW);
    arrow(B1, D, T.teal, bypassW);
    arrow(O, B2, T.teal, bypassW);
    arrow(B2, D, T.teal, bypassW);
    arrow(O, C, T.blue, 3.8);
    arrow(C, D, T.blue, 3.8);

    if (isEndog) {
      ctx.save();
      ctx.strokeStyle = T.red;
      ctx.lineWidth = 2.7;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(D[0], D[1] + 26);
      ctx.bezierCurveTo(D[0] - 80, ly + 388, O[0] + 80, ly + 388, O[0] + 6, O[1] + 28);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = T.red;
      ctx.beginPath();
      ctx.moveTo(O[0] + 4, O[1] + 25);
      ctx.lineTo(O[0] + 15, O[1] + 34);
      ctx.lineTo(O[0] + 2, O[1] + 38);
      ctx.closePath();
      ctx.fill();

      ctx.font = `500 15.5px ${FONT}`;
      if (stage >= 3) {
        ctx.textAlign = "right";
        ctx.fillText("Return leg R: slower turnaround  ⇒", lx + 474, ly + 388);
        drawMathSym(ctx, lx + 482, ly + 388, "q", { sub: "R", size: 16.5, color: T.red, bold: true });
        ctx.textAlign = "left";
        ctx.fillText("↑", lx + 504, ly + 388);
      } else {
        ctx.textAlign = "center";
        ctx.fillText("Return leg R (vessels must return home)", lx + lw / 2, ly + 388);
      }
      ctx.restore();

      if (stage >= 2) {
        const mx = (O[0] + C[0]) / 2, my = O[1];
        ctx.beginPath();
        ctx.arc(mx, my, 10, 0, Math.PI * 2);
        ctx.fillStyle = T.bg;
        ctx.fill();
        ctx.strokeStyle = T.red;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.font = `700 14px ${FONT}`;
        ctx.fillStyle = T.red;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("×", mx, my);
      }
    }

    function node(pt, base, sub, { fill = T.bg, stroke = T.ink, text = T.ink, r = 22, dbl = false } = {}) {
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
    node(C, "c", "", { fill: T.shadeBlue, stroke: T.blue, text: T.blue, r: 24 });
    node(B1, "b", "1", { stroke: T.teal, text: T.teal, r: 20 });
    node(B2, "b", "2", { stroke: T.teal, text: T.teal, r: 20 });

    ctx.font = `500 15.5px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = "right";
    ctx.fillText(isEndog ? "home hub" : "origin", O[0] - 30, O[1] - (isEndog ? 10 : 0));
    if (isEndog) {
      ctx.font = `italic 500 15.5px ${FONT}`;
      ctx.fillText("(K, ρ)", O[0] - 30, O[1] + 13);
    }
    ctx.font = `500 16px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText("dest.", D[0] + 30, D[1]);

    ctx.textAlign = "center";
    ctx.fillStyle = T.teal;
    ctx.fillText(isEndog && stage >= 3 ? "diverted cargo" : "bypass", B1[0], B1[1] - 32);
    if (!isEndog || stage < 3) ctx.fillText("bypass", B2[0], B2[1] + 32);

    if (isEndog && stage >= 2) {
      drawMathSym(ctx, C[0] - 18, C[1] - 38, "dd", { sub: "c", size: 16, color: T.blue, bold: true, align: "center" });
      ctx.fillStyle = T.blue;
      ctx.font = `600 15px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText("> 0", C[0] + 2, C[1] - 38);
    } else {
      ctx.fillStyle = T.blue;
      ctx.font = `600 15px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText("preferred (high", C[0] + 28, C[1] - 38);
      drawMathSym(ctx, C[0] + 33, C[1] - 38, "π", { sub: "c", size: 15.5, color: T.blue, bold: true });
      ctx.textAlign = "left";
      ctx.fillText(")", C[0] + 51, C[1] - 38);
    }

    const rx = 818, ry = 152, rw = 726;
    const ax0 = rx + 106, ay0 = ry + 350, axW = 540, ayH = 290;

    ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
    ctx.fillStyle = isEndog ? T.red : T.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog
        ? (stage === 1 ? "(b) Baseline clearing with fixed fleet K" : "(b) Supply contracts faster than demand")
        : (stage === 1 ? "(b) Freight market on chokepoint c" : "(b) Market clearing on chokepoint c"),
      rx + rw / 2,
      ry + 24
    );

    ctx.strokeStyle = T.axis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ax0, ay0 - ayH);
    ctx.lineTo(ax0, ay0);
    ctx.lineTo(ax0 + axW, ay0);
    ctx.stroke();

    ctx.font = `600 14.5px ${FONT}`;
    ctx.fillStyle = T.inkSoft;
    ctx.textAlign = "right";
    ctx.fillText("Shipping volume", ax0 + axW / 2 + 48, ay0 + 44);
    drawMathSym(ctx, ax0 + axW / 2 + 54, ay0 + 44, "S", { sub: "c", size: 15, color: T.inkSoft });

    ctx.save();
    ctx.translate(ax0 - 58, ay0 - ayH / 2 + 10);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "right";
    ctx.fillText("Freight rate", 36, 0);
    drawMathSym(ctx, 43, 0, "q", { sub: "c", size: 15, color: T.inkSoft });
    ctx.restore();

    const dShift = 92 * shock * progress;
    const d0Top = [ax0 + 338, ay0 - 255], d0Bot = [ax0 + 408, ay0 - 18];
    const d1Top = [d0Top[0] - dShift, d0Top[1]], d1Bot = [d0Bot[0] - dShift, d0Bot[1]];
    const q0Y = ay0 - 94;
    const s0X = ax0 + 385;

    if (!isEndog) {
      if (stage === 1) {
        ctx.fillStyle = T.faint;
        ctx.font = `500 15px ${FONT}`;
        ctx.textAlign = "center";
        ctx.fillText("Press → to add flat freight supply & cargo demand", ax0 + axW / 2, ay0 - ayH / 2);
        ctx.restore();
        return;
      }

      ctx.strokeStyle = T.red;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(ax0, q0Y);
      ctx.lineTo(ax0 + 476, q0Y);
      ctx.stroke();
      ctx.fillStyle = T.red;
      ctx.textAlign = "left";
      ctx.font = `500 15px ${FONT}`;
      ctx.fillText("Exogenous supply (fixed freight)", ax0 + 16, q0Y - 14);

      ctx.strokeStyle = T.faint;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = T.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();

      ctx.fillStyle = T.ink;
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q̄", { sub: "c", size: 16, color: T.ink, align: "right" });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: T.ink, align: "center" });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: T.blue, align: "center" });

      ctx.textAlign = "left";
      ctx.fillStyle = T.muted;
      ctx.font = `500 14.5px ${FONT}`;
      ctx.fillText("Steep demand", ax0 + 18, ay0 - 246);
      ctx.font = `italic 500 14px ${FONT}`;
      ctx.fillText("(ε = θξ ≪ 1)", ax0 + 18, ay0 - 226);

      if (stage >= 3) {
        const s1X = s0X - dShift;
        ctx.strokeStyle = T.faint;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(s1X, q0Y); ctx.lineTo(s1X, ay0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = T.blue;
        ctx.lineWidth = 2.8;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.moveTo(...d1Top); ctx.lineTo(...d1Bot); ctx.stroke();
        ctx.setLineDash([]);

        if (dShift > 18) {
          arrow([s0X - 18, ay0 - 185], [s1X - 18, ay0 - 185], T.blue, 2.0);
          const mx = (s0X + s1X) / 2 - 42;
          ctx.save();
          ctx.fillStyle = T.bg;
          ctx.globalAlpha = 0.88;
          ctx.fillRect(mx - 6, ay0 - 216, 62, 22);
          ctx.restore();
          drawMathSym(ctx, mx, ay0 - 204, "Δ", { sub: "D", size: 15, color: T.blue, italic: false, bold: true });
          ctx.fillStyle = T.blue;
          ctx.font = `600 14.5px ${FONT}`;
          ctx.textAlign = "left";
          ctx.fillText("< 0", mx + 24, ay0 - 204);
        }

        ctx.fillStyle = T.blue;
        ctx.beginPath(); ctx.arc(s1X, q0Y, 5.8, 0, Math.PI * 2); ctx.fill();
        drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "PE", size: 15.5, color: T.blue, align: "center" });
        drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: T.blue, align: "center" });
      }
    } else {
      const sShift = 215 * shock * progress;
      const qJump = 104 * shock * progress;
      const q1Y = q0Y - qJump;
      const s1X = s0X - dShift - 30 * shock * progress;
      const s1BaseX = Math.max(ax0 + 54, s0X - sShift);

      if (stage >= 2) {
        ctx.save();
        ctx.fillStyle = T.shadeRed;
        ctx.beginPath();
        ctx.moveTo(s1BaseX, q0Y);
        ctx.quadraticCurveTo((s1BaseX + s1X) / 2, (q0Y + q1Y) / 2 + 10, s1X, q1Y);
        ctx.lineTo(s1X + 26, q0Y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = T.red;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(ax0 + 135, ay0 - 26);
      ctx.quadraticCurveTo(ax0 + 300, ay0 - 68, ax0 + 474, ay0 - 126);
      ctx.stroke();

      ctx.strokeStyle = T.blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(...d0Top); ctx.lineTo(...d0Bot); ctx.stroke();

      ctx.strokeStyle = T.faint;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax0, q0Y); ctx.lineTo(s0X, q0Y); ctx.lineTo(s0X, ay0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = T.ink;
      ctx.beginPath(); ctx.arc(s0X, q0Y, 5.5, 0, Math.PI * 2); ctx.fill();

      drawMathSym(ctx, ax0 - 10, q0Y, "q", { sub: "c", sup: "0", size: 15.5, color: T.ink, align: "right" });
      drawMathSym(ctx, s0X, ay0 + 20, "S", { sub: "c", sup: "0", size: 15.5, color: T.ink, align: "center" });
      drawMathSym(ctx, d0Top[0], d0Top[1] - 14, "S", { sub: "c", sup: "D,0", size: 15, color: T.blue, align: "center" });
      drawMathSym(ctx, ax0 + 478, ay0 - 134, "S", { sub: "c", sup: "S,0", size: 15, color: T.red, align: "right" });

      if (stage === 1) {
        ctx.textAlign = "left";
        ctx.fillStyle = T.red;
        ctx.font = `500 15px ${FONT}`;
        ctx.fillText("Upward-sloping supply", ax0 + 16, ay0 - 238);
        ctx.fillText("(fixed fleet K)", ax0 + 16, ay0 - 218);
      }

      if (stage >= 2) {
        ctx.strokeStyle = T.red;
        ctx.lineWidth = 3.0;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(Math.max(ax0 + 14, ax0 + 135 - sShift * 0.55), ay0 - 60);
        ctx.quadraticCurveTo(s1X - 42, q1Y + 46, Math.min(ax0 + 448, s1X + 95), Math.max(ay0 - 260, q1Y - 62));
        ctx.stroke();

        ctx.strokeStyle = T.blue;
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(...d1Top); ctx.lineTo(...d1Bot); ctx.stroke();
        ctx.setLineDash([]);

        if (sShift > 30) {
          arrow([s0X - 10, q0Y], [s1BaseX, q0Y], T.red, 2.2);
          const lxWedge = (s0X + s1BaseX) / 2 - 4;
          const lyWedge = q0Y - 16;
          // Crisp background pill so Δ_S < Δ_D < 0 never clashes with dashed S_c^{D,1}
          ctx.save();
          ctx.fillStyle = T.bg;
          ctx.globalAlpha = 0.88;
          ctx.fillRect(lxWedge - 52, lyWedge - 12, 104, 22);
          ctx.restore();
          let cxW = lxWedge - 46;
          cxW += drawMathSym(ctx, cxW, lyWedge, "Δ", { sub: "S", size: 15, color: T.red, italic: false, bold: true }) + 4;
          ctx.font = `700 14.5px ${FONT}`;
          ctx.fillStyle = T.red;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText("<", cxW, lyWedge);
          cxW += 13;
          cxW += drawMathSym(ctx, cxW, lyWedge, "Δ", { sub: "D", size: 15, color: T.red, italic: false, bold: true }) + 4;
          ctx.font = `700 14.5px ${FONT}`;
          ctx.fillStyle = T.red;
          ctx.fillText("< 0", cxW, lyWedge);
        }
        drawMathSym(ctx, d1Top[0], d1Top[1] - 14, "S", { sub: "c", sup: "D,1", size: 15, color: T.blue, align: "center" });
      }

      if (stage >= 3) {
        ctx.strokeStyle = T.red;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax0, q1Y); ctx.lineTo(s1X, q1Y); ctx.lineTo(s1X, ay0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        ctx.fillStyle = T.red;
        ctx.beginPath(); ctx.arc(s1X, q1Y, 6.2, 0, Math.PI * 2); ctx.fill();

        drawMathSym(ctx, ax0 - 10, q1Y, "q", { sub: "c", sup: "1", size: 15.5, color: T.red, align: "right", bold: true });
        drawMathSym(ctx, s1X, ay0 + 20, "S", { sub: "c", sup: "1", size: 15.5, color: T.red, align: "center", bold: true });

        api.drawScreenLabel("E₁ (q↑)", [s1X, q1Y], {
          dx: -14, dy: -14, align: "right", size: 13.5, weight: "700", color: T.red,
        });

        ctx.font = `500 14.5px ${FONT}`;
        ctx.fillStyle = T.red;
        ctx.textAlign = "left";
        ctx.fillText("Excess demand", ax0 + 412, q1Y + 4);
        ctx.fillText("bids up freight", ax0 + 412, q1Y + 23);
      }
    }

    ctx.restore();
  }

  /* ==========================================================================
     FULL-WIDTH DUAL EXPOSURE MAPS (#7: U.S. vs China / Ratio / Germany & Japan)
     ========================================================================== */
  function drawExposureDual(api, state, meta, cache) {
    const { ctx, dpr, theme: T } = api;
    const rm = window.REAL_MARITIME;
    const expView = state.expView || "us_cn";
    const dimSecond = !!state.dimSecond;
    const bounds = [-168, -50, 176, 66];

    const blueRamp = T.isDark
      ? ["#334155", "#60a5fa", "#818cf8", "#a5b4fc", "#e0e7ff"]
      : ["#93c5fd", "#60a5fa", "#3b82f6", "#1d4ed8", "#1e3a8a"];
    const redRamp = T.isDark
      ? ["#475569", "#fb923c", "#f87171", "#ef4444", "#fecaca"]
      : ["#fed7aa", "#fb923c", "#ef4444", "#b91c1c", "#7f1d1d"];
    const tealRamp = T.isDark
      ? ["#334155", "#5eead4", "#2dd4bf", "#14b8a6", "#ccfbf1"]
      : ["#99f6e4", "#2dd4bf", "#0d9488", "#0f766e", "#115e59"];
    const widths = [0.65, 1.15, 1.85, 2.65, 3.55];
    const alphas = [0.35, 0.56, 0.76, 0.90, 0.98];

    function renderExposurePanel(rect, ctyKey, title, ramp, dim, highlightHubs) {
      ctx.save();
      api.resetScreen();
      if (dim) ctx.globalAlpha = 0.16;
      ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
      ctx.fillStyle = ctyKey === "cn" ? T.red : ctyKey === "de" ? T.teal : T.blue;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(title, rect[0] + rect[2] / 2, PANEL_TITLE_Y);
      ctx.restore();

      const { cam, projectLocal } = drawSubMap(api, rect, bounds, (localCam) => {
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.10, scale: 0.72, cam: localCam });
        const bkts = cache.expBuckets[ctyKey];
        for (let b = 0; b < 5; b++) {
          strokeEdgeBucketWithCam(ctx, dpr, localCam, cache, bkts[b], ramp[b], widths[b], alphas[b]);
        }
      }, { dim });

      if (!dim) {
        ctx.save();
        api.resetScreen();
        highlightHubs.forEach((h) => {
          const [sx, sy] = projectLocal(h.pt);
          ctx.beginPath();
          ctx.arc(sx, sy, 4.4, 0, Math.PI * 2);
          ctx.fillStyle = ramp[4];
          ctx.fill();
          ctx.strokeStyle = T.strokeContrast;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          api.drawScreenLabel(h.label, [sx, sy], {
            dx: h.dx, dy: h.dy, align: h.align, size: 12, weight: "600", color: T.ink, pill: true,
          });
          api.addHitScreenCircle([sx, sy], 11, `<b>${h.label}</b>${h.tip}`);
        });
        ctx.restore();
      }
    }

    if (expView === "ratio") {
      const fullRect = FULL_MAP_RECT;
      ctx.save();
      api.resetScreen();
      ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("China vs. U.S. relative maritime exposure across 10,457 ocean segments", fullRect[0] + fullRect[2] / 2, PANEL_TITLE_Y);
      ctx.restore();

      const divCols = T.isDark
        ? ["#60a5fa", "#93c5fd", "#64748b", "#fca5a5", "#f87171"]
        : ["#1e3a8a", "#3b82f6", "#94a3b8", "#ef4444", "#991b1b"];
      const divW = [3.2, 2.0, 1.15, 2.0, 3.2];
      const divA = [0.95, 0.78, 0.45, 0.78, 0.95];

      const { projectLocal } = drawSubMap(api, fullRect, bounds, (localCam) => {
        drawAllEdgesSubtle(api, cache, { baseAlpha: 0.10, scale: 0.7, cam: localCam });
        [2, 1, 3, 0, 4].forEach((b) => {
          strokeEdgeBucketWithCam(ctx, dpr, localCam, cache, cache.ratioBuckets[b], divCols[b], divW[b], divA[b]);
        });
      });

      ctx.save();
      api.resetScreen();
      const spots = [
        { pt: [101.4, 2.6],   lbl: "Malacca (China-heavy)",      col: divCols[4], dx: 12, dy: 16, align: "left" },
        { pt: [43.3, 12.6],   lbl: "Bab el-Mandeb (China-EU)",   col: divCols[4], dx: -12, dy: 18, align: "right" },
        { pt: [-79.7, 9.1],   lbl: "Panama (U.S.-heavy)",        col: divCols[0], dx: 12, dy: 14, align: "left" },
        { pt: [-42.0, 40.5],  lbl: "North Atlantic (U.S.-heavy)",col: divCols[0], dx: 0, dy: -16, align: "center" },
        { pt: [-150.0, 34.0], lbl: "Trans-Pacific (shared)",     col: T.muted,    dx: 0, dy: -16, align: "center" },
      ];
      spots.forEach((s) => {
        const [sx, sy] = projectLocal(s.pt);
        api.drawScreenLabel(s.lbl, [sx, sy], {
          dx: s.dx, dy: s.dy, align: s.align, size: 13, weight: "600", color: s.col, pill: true,
        });
      });
      ctx.restore();
    } else if (expView === "de_jp") {
      renderExposurePanel(
        DUAL_MAP_LEFT,
        "de",
        "(a) Germany · routed container trade exposure",
        tealRamp,
        false,
        [
          { pt: [4.5, 51.9],   label: "North Sea / Rotterdam", dx: -10, dy: -14, align: "right", tip: "Primary maritime gateway for German container trade." },
          { pt: [43.3, 12.6],  label: "Suez–Red Sea",          dx: 10,  dy: 14,  align: "left",  tip: "Core Europe–Asia trunk carrying German machinery & auto parts." },
          { pt: [-50.0, 41.0], label: "Trans-Atlantic",        dx: 0,   dy: -14, align: "center",tip: "Secondary North Atlantic corridor to U.S. East Coast." },
        ]
      );
      renderExposurePanel(
        DUAL_MAP_RIGHT,
        "jp",
        "(b) Japan · routed container trade exposure",
        blueRamp,
        false,
        [
          { pt: [139.8, 35.5], label: "Tokyo–Yokohama",        dx: 10,  dy: -14, align: "left",  tip: "East Asian maritime anchor." },
          { pt: [101.4, 2.6],  label: "Malacca Strait",        dx: -10, dy: 16,  align: "right", tip: "High exposure to Indian Ocean & Middle East energy/cargo lanes." },
          { pt: [-145.0, 38.0],label: "Trans-Pacific",         dx: 0,   dy: -14, align: "center",tip: "Major container link to U.S. West Coast." },
        ]
      );
    } else {
      renderExposurePanel(
        DUAL_MAP_LEFT,
        "us",
        "(a) United States · routed container trade exposure",
        blueRamp,
        false,
        [
          { pt: [-118.2, 33.7], label: "Los Angeles / LB",  dx: 10,  dy: 14,  align: "left",  tip: "Primary U.S. trans-Pacific gateway (302 ships, 46 services)." },
          { pt: [-79.7, 9.1],   label: "Panama Canal",      dx: 10,  dy: 14,  align: "left",  tip: "Critical U.S. East Coast ↔ East Asia chokepoint." },
          { pt: [-42.0, 40.5],  label: "Trans-Atlantic",    dx: 0,   dy: -14, align: "center",tip: "Direct U.S.–Europe maritime artery." },
        ]
      );
      renderExposurePanel(
        DUAL_MAP_RIGHT,
        "cn",
        "(b) China · routed container trade exposure",
        redRamp,
        dimSecond,
        [
          { pt: [121.5, 31.2],  label: "Shanghai–Ningbo",   dx: -10, dy: -14, align: "right", tip: "World's largest liner cluster (Shanghai: 340 services, 1,862 ships)." },
          { pt: [101.4, 2.6],   label: "Malacca Strait",    dx: -10, dy: 16,  align: "right", tip: "Dominant chokepoint for China–Europe & China–Indian Ocean trade." },
          { pt: [43.3, 12.6],   label: "Bab el-Mandeb",     dx: -10, dy: 16,  align: "right", tip: "Primary maritime gateway between China and Europe." },
        ]
      );
    }
  }

  /* ==========================================================================
     FULL-WIDTH DUAL RED SEA VESSEL REALLOCATION MAPS (#21: Observed vs Model)
     ========================================================================== */
  function drawRedSeaVesselsDual(api, state, meta, cache) {
    const rs = window.FLW_CHARTS && window.FLW_CHARTS.red_sea_vessels;
    if (!rs) return;
    const { ctx, dpr, theme: T } = api;
    const { progress, time, motionPaused } = meta;
    const dimModel = !!state.dimModel;
    const isGlobal = (state.rsZoom || "regional") === "global";
    const bounds = isGlobal ? [-168, -50, 176, 66] : [-24, -44, 118, 48];

    const colDrop = T.isDark ? "#fb923c" : "#c2410c";   // Orange-red drop (Suez/Red Sea)
    const colSurge = T.isDark ? "#38bdf8" : "#005f99";  // Deep blue surge (Cape of Good Hope)

    function drawHexChangePanel(rect, segs, title, dim) {
      ctx.save();
      api.resetScreen();
      if (dim) ctx.globalAlpha = 0.16;
      ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(title, rect[0] + rect[2] / 2, PANEL_TITLE_Y);
      ctx.restore();

      const { projectLocal } = drawSubMap(api, rect, bounds, (cam) => {
        // Subtle ocean baseline
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.12 : 0.08, scale: 0.62, cam });

        // Batch segments by sign & magnitude tier for crisp 60 FPS rendering
        ctx.save();
        ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
        ctx.lineCap = "round";
        const tiers = [
          { min: 0.04, max: 0.25, w: 0.9,  a: 0.42 },
          { min: 0.25, max: 0.80, w: 1.85, a: 0.72 },
          { min: 0.80, max: 1.80, w: 2.85, a: 0.90 },
          { min: 1.80, max: 999,  w: 3.95, a: 0.98 },
        ];
        [-1, 1].forEach((sgn) => {
          tiers.forEach((tr) => {
            ctx.strokeStyle = sgn < 0 ? colDrop : colSurge;
            ctx.lineWidth = tr.w / cam.k;
            ctx.globalAlpha = tr.a * Math.min(1, progress * 1.25);
            ctx.beginPath();
            for (let i = 0; i < segs.length; i++) {
              const s = segs[i];
              const v = s[4];
              if ((sgn < 0 && v >= 0) || (sgn > 0 && v <= 0)) continue;
              const av = Math.abs(v);
              if (av < tr.min || av >= tr.max) continue;
              const p1 = api.worldProject([s[0], s[1]]);
              const p2 = api.worldProject([s[2], s[3]]);
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
            }
            ctx.stroke();
          });
        });
        ctx.restore();
      }, { dim });

      if (!dim) {
        ctx.save();
        api.resetScreen();
        // Bab el-Mandeb & Cape callouts
        const [bx, by] = projectLocal([43.3, 12.6]);
        ctx.fillStyle = colDrop;
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        api.drawScreenLabel("Red Sea / Suez (−)", [bx, by], {
          dx: 12, dy: -12, align: "left", size: 12.5, weight: "600", color: colDrop, pill: true,
        });

        const [cx, cy] = projectLocal([19.8, -35.6]);
        if (!motionPaused) {
          const pulse = (time * 0.7) % 1;
          ctx.beginPath();
          ctx.arc(cx, cy, 5 + pulse * 14, 0, Math.PI * 2);
          ctx.strokeStyle = colSurge;
          ctx.globalAlpha = (1 - pulse) * 0.7;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = colSurge;
        ctx.beginPath();
        ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        api.drawScreenLabel("Cape of Good Hope (+)", [cx, cy], {
          dx: 12, dy: 14, align: "left", size: 12.5, weight: "600", color: colSurge, pill: true,
        });
        ctx.restore();
      }
    }

    drawHexChangePanel(DUAL_MAP_LEFT, rs.observed, "(a) Observed AIS vessel shifts (GFW, pre vs. Jun 2024)", false);
    drawHexChangePanel(DUAL_MAP_RIGHT, rs.model, "(b) Model predicted vessel reallocation (full recursive GE)", dimModel);

    // Shared crisp bottom legend aligned to unified LEGEND_Y
    ctx.save();
    api.resetScreen();
    ctx.font = `500 14px ${FONT}`;
    ctx.textBaseline = "middle";
    const ly = LEGEND_Y;
    ctx.fillStyle = colDrop;
    ctx.fillRect(460, ly - 3, 24, 5);
    ctx.fillStyle = T.inkSoft;
    ctx.textAlign = "left";
    ctx.fillText("Decline in route use (Suez / Red Sea / Med)", 492, ly);

    ctx.fillStyle = colSurge;
    ctx.fillRect(844, ly - 3, 24, 5);
    ctx.fillStyle = T.inkSoft;
    ctx.fillText("Surge in route use (Cape of Good Hope diversion)", 876, ly);
    ctx.restore();
  }

  /* ==========================================================================
     MAIN DISPATCHER
     ========================================================================== */
  function draw(api, state, frameInfo) {
    const mode = state.mode || "global_network";

    // 1. Pure dynamic chart exhibits delegated to window.GEA_CHARTS_LAYER
    if (
      mode === "eez_bars" ||
      mode === "prop2_trio" ||
      mode === "redsea_events" ||
      mode === "redsea_horserace" ||
      mode === "closures_912_charts" ||
      mode === "shapley_chart"
    ) {
      if (window.GEA_CHARTS_LAYER) window.GEA_CHARTS_LAYER.draw(api, state, frameInfo);
      return;
    }

    // 2. Theory Intuition simple network + S&D
    if (mode === "simple_exog" || mode === "simple_endog") {
      drawSimpleNetworkScene(api, state, frameInfo);
      return;
    }

    const data = window.SHIPPING_DATA;
    const rm = window.REAL_MARITIME;
    if (!data || !rm) return;
    const cache = ensureNetCache(api);
    const { ctx, theme: T } = api;
    const { progress, time, motionPaused } = frameInfo;

    // 3. Full-width dual-map exhibits
    if (mode === "exposure_dual") {
      drawExposureDual(api, state, frameInfo, cache);
      return;
    }
    if (mode === "redsea_vessels_dual") {
      drawRedSeaVesselsDual(api, state, frameInfo, cache);
      return;
    }

    // 4. Linked Hybrid Chart (left) + Live Map (right) exhibits
    const isHybrid =
      mode === "detour_hybrid" ||
      mode === "loops_hybrid" ||
      mode === "taiwan_blockade_hybrid" ||
      mode === "taiwan_counter_hybrid";
    const mapRect = activeMapRectFor(mode);

    if (isHybrid && window.GEA_CHARTS_LAYER) {
      if (mode === "detour_hybrid") window.GEA_CHARTS_LAYER.drawFact3Scatter(api, state, frameInfo, HYBRID_LEFT);
      else if (mode === "loops_hybrid") window.GEA_CHARTS_LAYER.drawFact4HopBars(api, state, frameInfo, HYBRID_LEFT);
      else if (mode === "taiwan_blockade_hybrid") window.GEA_CHARTS_LAYER.drawTaiwanCountries(api, state, frameInfo, HYBRID_LEFT);
      else if (mode === "taiwan_counter_hybrid") window.GEA_CHARTS_LAYER.drawTaiwanCounterLeft(api, state, frameInfo, HYBRID_LEFT);

      // Paired (b) panel title over the right-hand hybrid map at the exact same baseline as (a)
      const rightTitle =
        mode === "detour_hybrid"
          ? ((state.detourFocus || "global_risk") === "global_risk"
              ? "(b) Global detour map (click any chokepoint)"
              : "(b) Exact Dijkstra bypass route")
          : mode === "loops_hybrid"
          ? "(b) Multi-stop rotation wave across world lanes"
          : mode === "taiwan_blockade_hybrid"
          ? "(b) East Asian shipping network & Taiwan bypass"
          : "(b) Malacca counterblockade & Sunda/Lombok bypasses";
      ctx.save();
      api.resetScreen();
      ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(rightTitle, HYBRID_RIGHT[0] + HYBRID_RIGHT[2] / 2, PANEL_TITLE_Y);
      ctx.restore();
    }

    const mapMode =
      mode === "detour_hybrid" ? "detour_lab" :
      mode === "loops_hybrid" ? "loops_hops" :
      mode === "taiwan_blockade_hybrid" ? "taiwan_blockade" :
      mode === "taiwan_counter_hybrid" ? "taiwan_counterblockade" :
      mode;

    let choropleth = null;
    if (mapMode === "welfare_choropleth") {
      const scen = state.scenario || "hex_31929";
      const rung = state.rung || "flw_full_ge";
      const cmap = (data.country_welfare[scen] && data.country_welfare[scen][rung]) || {};
      choropleth = (country) => {
        const rec = cmap[country.id];
        if (!rec) return null;
        const sign = rec.w >= 0 ? `−${rec.w.toFixed(2)} pp` : `+${Math.abs(rec.w).toFixed(2)} pp`;
        const evTxt = rec.e >= 0 ? `$${rec.e.toFixed(1)}B loss` : `$${Math.abs(rec.e).toFixed(1)}B gain`;
        return {
          fill: welfareColor(rec.w, T),
          stroke: T.coast,
          width: 0.75,
          tooltip: `<b>${rec.n}</b>Welfare change: <strong>${sign}</strong><br>EV impact: ${evTxt} · GDP $${rec.g.toFixed(0)}B`,
        };
      };
    } else if (mapMode === "taiwan_blockade" || mapMode === "taiwan_counterblockade") {
      const twStage = state.twStage != null ? Number(state.twStage) : 2;
      choropleth = (country) => {
        if (country.id === "TWN") {
          return {
            fill: T.red,
            stroke: T.strokeContrast,
            width: 1.2,
            tooltip: "<b>Taiwan</b>Selective blockade loss: <strong>−10.83 pp</strong>",
          };
        }
        if (country.id === "CHN") {
          if (mapMode === "taiwan_blockade" && twStage < 2) return null;
          return {
            fill: mapMode === "taiwan_counterblockade" ? T.rampPos[2] : T.rampNeg,
            stroke: T.coast,
            width: 0.9,
            tooltip:
              mapMode === "taiwan_counterblockade"
                ? "<b>China</b>Taiwan + Malacca counterblockade flips China welfare <strong>negative (+0.41 pp loss)</strong>."
                : "<b>China</b>Exempt from Taiwan blockade: modest substitution gain (<strong>−0.16 pp</strong>).",
          };
        }
        if (["JPN", "KOR", "PHL", "VNM", "MYS", "IDN"].includes(country.id)) {
          if (mapMode === "taiwan_blockade" && twStage < 2) return null;
          return {
            fill: T.rampPos[1],
            stroke: T.coast,
            width: 0.8,
            tooltip: `<b>${country.name}</b>Exposed via shared East Asian feeder & trunk loops.`,
          };
        }
        return null;
      };
    }

    // Frameless TeX-faithful ocean canvas (blends seamlessly into pure white / obsidian slide bg)
    api.drawBaseMap({
      oceanFill: T.ocean,
      landFill: T.land,
      coastStroke: T.coast,
      graticule: null,
      choropleth,
      clipRect: mapRect,
      radius: 0,
    });

    ctx.save();
    api.resetScreen();
    ctx.beginPath();
    ctx.rect(mapRect[0], mapRect[1], mapRect[2], mapRect[3]);
    ctx.clip();

    const corridors = data.corridors || [];

    // =========================================================================
    // A. GLOBAL LINER NETWORK (#6/rotations): SLOTS / FREQ / SHIPS / HUBS / LOOPS
    // =========================================================================
    if (mapMode === "global_network") {
      const netView = state.netView || "slots";
      const ports = rm.P || [];

      if (netView === "hubs") {
        // Interactive Hub Views! Direct hub spokes vs. full multi-stop rotation reach
        const hubFocus = state.hubFocus || "all";
        const hubs = rm.hubs || [];

        if (hubFocus === "all") {
          drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.24 : 0.18, scale: 0.88 });
          // Draw all 160 ports sized by active ships & color-coded by service count
          for (let i = Math.min(139, ports.length - 1); i >= 0; i--) {
            const p = ports[i];
            const pt = [p[2], p[3]];
            const rad = 1.8 + Math.sqrt(Math.max(1, p[7])) * 0.19;
            api.drawDot(pt, rad, {
              fill: p[8] >= 120 ? T.red : p[8] >= 40 ? T.amber : T.blue,
              stroke: T.strokeContrast,
              strokeWidth: 0.8,
              alpha: 0.84,
            });
          }
          // Spotlight all 6 clickable mega-hubs with pulse rings & click-to-zoom!
          const lblOff = {
            singapore:   { dx: 12,  dy: 17,  align: "left" },
            shanghai:    { dx: -14, dy: -16, align: "right" },
            rotterdam:   { dx: -12, dy: -12, align: "right" },
            busan:       { dx: -14, dy: 18,  align: "right" },
            jebel_ali:   { dx: -12, dy: 14,  align: "right" },
            los_angeles: { dx: 12,  dy: 14,  align: "left" },
          };
          hubs.forEach((h) => {
            const pt = [h.lon, h.lat];
            api.drawPulseRing(pt, 10, { color: T.red, time, active: !motionPaused });
            api.drawDot(pt, 6.2, { fill: T.red, stroke: T.strokeContrast, strokeWidth: 2 });
            const o = lblOff[h.id] || { dx: 10, dy: -10, align: "left" };
            api.drawLabel(`${h.name} (${Math.round(h.reach_pct)}%)`, pt, {
              dx: o.dx, dy: o.dy, align: o.align, size: 12.5, weight: "600", color: T.red, pill: true,
            });
            api.addHitCircle(
              pt,
              16,
              `<b>${h.name} (${h.cty}) · Mega-Hub</b>` +
                `Services calling: <strong>${h.services}</strong> · Active ships: <strong>${h.vessels.toLocaleString()}</strong><br>` +
                `Annual sailings: <strong>${h.sailings_yr.toLocaleString()}/yr</strong> · Capacity: <strong>${h.slots_m}M TEU</strong><br>` +
                `Multi-stop rotation reach: <strong>${h.reach_pct}% of world slots</strong><br><i>Click hub to isolate its exact spokes & loops →</i>`,
              () => frameInfo.updateInteractive({ hubFocus: h.id })
            );
          });
        } else {
          const hRec = hubs.find((h) => h.id === hubFocus) || hubs[0];
          const hb = cache.hubBuckets[hRec.bit];
          drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.10, scale: 0.70 });
          // Full multi-stop rotation reach of every service calling at this hub (teal/indigo)
          strokeEdgeBucket(api, cache, hb.reachLo, T.teal, 1.1, 0.42);
          strokeEdgeBucket(api, cache, hb.reachHi, T.teal, 2.35, 0.76);
          // Direct legs arriving/departing this hub (crimson/blue bold)
          strokeEdgeBucket(api, cache, hb.directLo, T.red, 1.8, 0.72);
          strokeEdgeBucket(api, cache, hb.directHi, T.red, 3.4, 0.96);

          const pt = [hRec.lon, hRec.lat];
          api.drawPulseRing(pt, 12, { color: T.red, time, active: !motionPaused });
          api.drawDot(pt, 7.2, { fill: T.red, stroke: T.strokeContrast, strokeWidth: 2.2 });
          api.drawLabel(`${hRec.name}: ${hRec.services} svcs · ${hRec.vessels.toLocaleString()} ships · ${hRec.reach_pct}% world slots`, pt, {
            dx: 14, dy: -16, align: hRec.lon > 90 ? "right" : "left", size: 13.5, weight: "700", color: T.red, pill: true,
          });
          api.addHitCircle(
            pt,
            18,
            `<b>${hRec.name} (${hRec.cty})</b>` +
              `Services: <strong>${hRec.services}</strong> · Active ships: <strong>${hRec.vessels.toLocaleString()}</strong><br>` +
              `Sailings: <strong>${hRec.sailings_yr.toLocaleString()}/yr</strong> · Direct arcs: <strong>${hRec.direct_arcs}</strong><br>` +
              `Multi-stop reach: <strong>${hRec.reach_pct}% of world container slots</strong><br><i>Click to return to all 6 hubs</i>`,
            () => frameInfo.updateInteractive({ hubFocus: "all" })
          );
        }

        // Clickable mini hub selector chips along bottom-left of map canvas
        ctx.save();
        api.resetScreen();
        const chips = [{ id: "all", name: "All 6 hubs" }, ...hubs.map((h) => ({ id: h.id, name: h.name }))];
        let cx = mapRect[0] + 12;
        const cy = mapRect[1] + mapRect[3] - 28;
        ctx.font = `600 12px ${FONT}`;
        chips.forEach((chItem) => {
          const w = ctx.measureText(chItem.name).width + 16;
          const active = hubFocus === chItem.id;
          api.roundedRectPath(ctx, cx, cy, w, 22, 3);
          ctx.fillStyle = active ? T.blue : (T.isDark ? "rgba(18,25,38,0.88)" : "rgba(255,255,255,0.92)");
          ctx.fill();
          ctx.strokeStyle = active ? T.blue : T.pillStroke;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = active ? "#ffffff" : T.ink;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(chItem.name, cx + w / 2, cy + 11);
          api.addHitRect([cx, cy, w, 22], `<b>Hub view: ${chItem.name}</b>Click to focus`, () =>
            frameInfo.updateInteractive({ hubFocus: chItem.id })
          );
          cx += w + 6;
        });
        ctx.restore();

      } else if (netView === "rotations") {
        // Top 12 named global trunk rotations with real paths & clickable service selector!
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.16 : 0.12, scale: 0.72 });
        const rots = rm.top_rotations || [];
        const selIdx = state.rotIdx != null ? Number(state.rotIdx) : 0;
        const rotCols = [T.red, T.blue, T.teal, T.amber, "#7c3aed", "#0284c7"];

        rots.forEach((rot, idx) => {
          const isSel = selIdx === -1 || selIdx === idx;
          const col = rotCols[idx % rotCols.length];
          drawSegmentedPolyline(api, rot.segs, {
            color: col,
            width: selIdx === idx ? 3.8 : isSel ? 2.1 : 0.9,
            alpha: selIdx === idx ? 0.96 : isSel ? 0.65 : 0.14,
            frac: selIdx === idx ? progress : 1,
            smooth: true,
            gentleSmooth: true,
            stride: 2,
            halo: selIdx === idx,
            arrows: selIdx === idx ? [0.22, 0.55, 0.82] : [],
          });
          if (selIdx === idx && !motionPaused && progress > 0.7) {
            drawSegmentedPulses(api, rot.segs, {
              color: col, count: Math.min(8, Math.max(3, Math.round((rot.vessels || 10) / 2.5))), speed: 0.045, time, radius: 4.0, alpha: 0.95, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
        });

        // Clean empirical service card in bottom-left of map canvas + clickable Prev/Next/All controls
        const activeRot = selIdx >= 0 ? rots[selIdx] : null;
        ctx.save();
        api.resetScreen();
        const cardRect = [mapRect[0] + 12, mapRect[1] + mapRect[3] - 94, 466, 84];
        api.roundedRectPath(ctx, cardRect[0], cardRect[1], cardRect[2], cardRect[3], 4);
        ctx.fillStyle = T.isDark ? "rgba(14,19,29,0.92)" : "rgba(255,255,255,0.94)";
        ctx.fill();
        ctx.strokeStyle = T.pillStroke;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        if (activeRot) {
          ctx.fillStyle = T.blue;
          ctx.font = `700 13.5px ${FONT}`;
          ctx.fillText(`#${selIdx + 1}/12 · ${activeRot.name}`, cardRect[0] + 12, cardRect[1] + 10);
          ctx.fillStyle = T.ink;
          ctx.font = `500 13px ${FONT}`;
          ctx.fillText(
            `${activeRot.sailings_yr} sailings/yr (weekly) · ${activeRot.vessels} ships · ${(activeRot.avg_teu / 1000).toFixed(1)}k TEU avg`,
            cardRect[0] + 12,
            cardRect[1] + 32
          );
          ctx.fillStyle = T.muted;
          ctx.font = `400 12.5px ${FONT}`;
          ctx.fillText(`${activeRot.calls} port calls per rotation · ${activeRot.days}-day round trip`, cardRect[0] + 12, cardRect[1] + 52);
        } else {
          ctx.fillStyle = T.blue;
          ctx.font = `700 13.5px ${FONT}`;
          ctx.fillText("Top 12 global mega-container rotations (all 12 shown)", cardRect[0] + 12, cardRect[1] + 10);
          ctx.fillStyle = T.ink;
          ctx.font = `400 12.5px ${FONT}`;
          ctx.fillText("Weekly loops deploying 11–18 ultra-large ships (18k–24k TEU) each.", cardRect[0] + 12, cardRect[1] + 34);
        }

        // Clickable Prev / Next / All buttons inside card right edge
        const btns = [
          { lbl: "◀", act: () => frameInfo.updateInteractive({ rotIdx: selIdx <= 0 ? rots.length - 1 : selIdx - 1 }) },
          { lbl: "▶", act: () => frameInfo.updateInteractive({ rotIdx: (selIdx + 1) % rots.length }) },
          { lbl: selIdx === -1 ? "1 loop" : "All 12", act: () => frameInfo.updateInteractive({ rotIdx: selIdx === -1 ? 0 : -1 }) },
        ];
        let bx = cardRect[0] + cardRect[2] - 124;
        const by = cardRect[1] + 52;
        ctx.font = `600 11.5px ${FONT}`;
        btns.forEach((b) => {
          const bw = b.lbl.length > 2 ? 54 : 26;
          api.roundedRectPath(ctx, bx, by, bw, 22, 3);
          ctx.fillStyle = T.shadeBlue;
          ctx.fill();
          ctx.fillStyle = T.blue;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(b.lbl, bx + bw / 2, by + 11);
          api.addHitRect([bx, by, bw, 22], `<b>Switch featured trunk rotation</b>`, b.act);
          bx += bw + 6;
        });
        ctx.restore();

      } else {
        // Offered TEU slots (`slots`), Sailing frequency (`freq`), or Active ships (`ships`)
        const isFreq = netView === "freq";
        const isShips = netView === "ships";
        const buckets = isFreq ? cache.freqBuckets : isShips ? cache.shipBuckets : cache.slotBuckets;
        const styles = isFreq
          ? (T.isDark
              ? [
                  { color: "#475569", w: 0.55, a: 0.28 },
                  { color: "#2dd4bf", w: 0.90, a: 0.44 },
                  { color: "#14b8a6", w: 1.38, a: 0.62 },
                  { color: "#5eead4", w: 1.95, a: 0.80 },
                  { color: "#99f6e4", w: 2.65, a: 0.90 },
                  { color: "#f0fdfa", w: 3.55, a: 0.98 },
                ]
              : [
                  { color: "#94a3b8", w: 0.55, a: 0.22 },
                  { color: "#5eead4", w: 0.90, a: 0.40 },
                  { color: "#14b8a6", w: 1.38, a: 0.58 },
                  { color: "#0d9488", w: 1.95, a: 0.76 },
                  { color: "#0f766e", w: 2.65, a: 0.88 },
                  { color: "#115e59", w: 3.55, a: 0.98 },
                ])
          : isShips
          ? (T.isDark
              ? [
                  { color: "#475569", w: 0.55, a: 0.28 },
                  { color: "#fdba74", w: 0.90, a: 0.44 },
                  { color: "#fb923c", w: 1.38, a: 0.62 },
                  { color: "#f87171", w: 1.95, a: 0.80 },
                  { color: "#ef4444", w: 2.65, a: 0.90 },
                  { color: "#fecaca", w: 3.55, a: 0.98 },
                ]
              : [
                  { color: "#94a3b8", w: 0.55, a: 0.22 },
                  { color: "#fdba74", w: 0.90, a: 0.40 },
                  { color: "#f97316", w: 1.38, a: 0.58 },
                  { color: "#dc2626", w: 1.95, a: 0.76 },
                  { color: "#b91c1c", w: 2.65, a: 0.88 },
                  { color: "#7f1d1d", w: 3.55, a: 0.98 },
                ])
          : (T.isDark
              ? [
                  { color: "#475569", w: 0.55, a: 0.26 },
                  { color: "#6366f1", w: 0.90, a: 0.42 },
                  { color: "#818cf8", w: 1.35, a: 0.60 },
                  { color: "#a5b4fc", w: 1.90, a: 0.78 },
                  { color: "#c7d2fe", w: 2.55, a: 0.90 },
                  { color: "#eef2ff", w: 3.45, a: 0.98 },
                ]
              : [
                  { color: "#7d8fa8", w: 0.55, a: 0.22 },
                  { color: "#5c6ed1", w: 0.90, a: 0.36 },
                  { color: "#434dc4", w: 1.35, a: 0.54 },
                  { color: "#2e35b3", w: 1.90, a: 0.72 },
                  { color: "#212699", w: 2.55, a: 0.86 },
                  { color: "#151870", w: 3.45, a: 0.96 },
                ]);

        for (let b = 0; b < 6; b++) {
          strokeEdgeBucket(api, cache, buckets[b], styles[b].color, styles[b].w, styles[b].a);
        }

        if (!motionPaused) {
          const pulseCol = styles[5].color;
          const pulseCnt = isFreq ? 5 : isShips ? 4 : 3;
          const pulseSpd = isFreq ? 0.072 : 0.048;
          corridors.forEach((c) => {
            if (c.group === "suez_primary" || c.group === "pacific" || c.id === "transatlantic") {
              api.drawFlowPulses(c.pts, { color: pulseCol, count: pulseCnt, speed: pulseSpd, time, radius: 2.9, alpha: 0.86 });
            }
          });
        }

        for (let i = Math.min(119, ports.length - 1); i >= 0; i--) {
          const p = ports[i];
          const pt = [p[2], p[3]];
          const metricVal = isFreq ? p[6] / 180 : isShips ? p[7] / 15 : p[4];
          const rad = i < 12 ? 3.2 + Math.sqrt(Math.max(1, metricVal)) * 0.28 : 1.7 + Math.sqrt(Math.max(1, metricVal)) * 0.18;
          api.drawDot(pt, rad, {
            fill: i < 12 ? (isFreq ? T.teal : isShips ? T.red : T.amber) : T.blue,
            stroke: T.strokeContrast,
            strokeWidth: i < 12 ? 1.4 : 0.7,
            alpha: i < 25 ? 0.95 : 0.74,
          });
          if (i < 80) {
            api.addHitCircle(
              pt,
              Math.max(rad + 4, 9),
              `<b>${p[0]} (${p[1]})</b>` +
                `Sailings: <strong>${p[6].toLocaleString()}/yr</strong> · Active ships: <strong>${p[7].toLocaleString()}</strong> · Services: <strong>${p[8]}</strong><br>` +
                `Offered capacity: <strong>${p[4].toFixed(1)}M TEU/yr</strong> · Routed trade: <strong>$${p[5].toFixed(0)}B/yr</strong>`
            );
          }
        }

        const anchorLabels = [
          { match: "Shanghai",    dx: -10, dy: -12, align: "right" },
          { match: "Singapore",   dx: 10,  dy: 13,  align: "left" },
          { match: "Rotterdam",   dx: -9,  dy: -11, align: "right" },
          { match: "Los Angeles", dx: 10,  dy: 12,  align: "left" },
          { match: "New York",    dx: 9,   dy: -9,  align: "left" },
          { match: "Jebel Ali",   dx: 9,   dy: 9,   align: "left" },
          { match: "Santos",      dx: 9,   dy: 6,   align: "left" },
        ];
        anchorLabels.forEach((a) => {
          const rec = ports.find((p) => p[0].indexOf(a.match) !== -1);
          if (rec) {
            const sub = isFreq ? ` (${Math.round(rec[6] / 1000)}k/yr)` : isShips ? ` (${rec[7].toLocaleString()} ships)` : "";
            api.drawLabel(a.match + sub, [rec[2], rec[3]], {
              dx: a.dx, dy: a.dy, align: a.align, size: 12, weight: "600", color: T.ink,
            });
          }
        });

        // Empirical 1,606-service distribution mini-inset on Frequency & Active Ships views!
        if ((isFreq || isShips) && window.GEA_CHARTS_LAYER) {
          window.GEA_CHARTS_LAYER.drawServiceDistInset(
            api,
            rm,
            [mapRect[0] + 12, mapRect[1] + mapRect[3] - 134, 276, 124],
            isFreq ? "freq" : "ships"
          );
        }
      }

    // =========================================================================
    // B. REAL COMPLETE 13-LEG MSC IRINA (MD5/JADE) LOOP (#6/irina)
    // =========================================================================
    } else if (mapMode === "irina_rotation") {
      drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.24 : 0.20, scale: 0.9 });
      const loop = rm.irina_loop;
      if (loop && loop.segs) {
        drawSegmentedPolyline(api, loop.segs, {
          color: T.red, width: 3.6, alpha: 0.94, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.10, 0.26, 0.44, 0.66, 0.86],
        });
        if (!motionPaused && progress > 0.85) {
          drawSegmentedPulses(api, loop.segs, {
            color: T.red, count: 6, speed: 0.042, time, radius: 3.9, alpha: 0.96, smooth: true, gentleSmooth: true, stride: 2,
          });
        }
        const labelOffsets = {
          Qingdao:       { dx: -9,  dy: -12, align: "right" },
          Busan:         { dx: 10,  dy: -6,  align: "left" },
          Shanghai:      { dx: 10,  dy: 7,   align: "left" },
          Yantian:       { dx: -10, dy: 9,   align: "right" },
          Singapore:     { dx: 10,  dy: 13,  align: "left" },
          Vizhinjam:     { dx: -10, dy: 12,  align: "right" },
          Sines:         { dx: -10, dy: 11,  align: "right" },
          Valencia:      { dx: -9,  dy: -12, align: "right" },
          "Gioia Tauro": { dx: 10,  dy: 11,  align: "left" },
        };
        (loop.calls || []).forEach((c, idx) => {
          const pt = [c.lon, c.lat];
          api.drawDot(pt, 4.8, { fill: T.blue, stroke: T.strokeContrast, strokeWidth: 1.8 });
          const lo = labelOffsets[c.name];
          if (lo) {
            api.drawLabel(c.name, pt, {
              dx: lo.dx, dy: lo.dy, align: lo.align, size: 13, weight: "600", color: T.ink,
            });
          }
          api.addHitCircle(
            pt,
            12,
            `<b>Stop ${idx + 1}: ${c.name} (${c.cty})</b>Service: <i>${loop.service}</i><br>${loop.sailings_yr} sailings/yr · ${loop.vessels} ships · ${(loop.avg_teu / 1000).toFixed(1)}k TEU avg (${loop.loop_days}d loop)`
          );
        });
      }

    // =========================================================================
    // C. REAL ROUTED TRADE VALUE ($5.8T) & CHOKEPOINTS / HUBS (#6/flows)
    // =========================================================================
    } else if (mapMode === "chokepoint_flows") {
      const flowView = state.flowView || "chokepoints";
      const valStyles = T.isDark
        ? [
            { color: "#475569", w: 0.55, a: 0.24 },
            { color: "#60a5fa", w: 0.90, a: 0.40 },
            { color: "#3b82f6", w: 1.38, a: 0.58 },
            { color: "#818cf8", w: 1.95, a: 0.76 },
            { color: "#a5b4fc", w: 2.65, a: 0.88 },
            { color: "#e0e7ff", w: 3.55, a: 0.98 },
          ]
        : [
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
            api.drawFlowPulses(c.pts, { color: valStyles[5].color, count: 3, speed: 0.052, time, radius: 2.8, alpha: 0.82 });
          }
        });
      }

      if (flowView === "hubs") {
        // Alternative Hub View on Slide 6/flows: top transshipment hubs by routed trade value ($B)
        const hubs = rm.hubs || [];
        const hPos = {
          singapore:   { dx: 11,  dy: 16,  align: "left" },
          shanghai:    { dx: 11,  dy: -12, align: "left" },
          rotterdam:   { dx: -11, dy: -12, align: "right" },
          busan:       { dx: 11,  dy: 10,  align: "left" },
          jebel_ali:   { dx: -11, dy: 14,  align: "right" },
          los_angeles: { dx: -11, dy: 12,  align: "right" },
        };
        hubs.forEach((h) => {
          const pt = [h.lon, h.lat];
          const rad = 4.6 + Math.min(4.2, Math.sqrt(h.val_bn / 140));
          api.drawPulseRing(pt, rad + 3, { color: T.amber, time, active: !motionPaused });
          api.drawDot(pt, rad, { fill: T.amber, stroke: T.strokeContrast, strokeWidth: 2 });
          const pos = hPos[h.id] || { dx: 10, dy: -10, align: "left" };
          const valStr = h.val_bn >= 1000 ? `$${(h.val_bn / 1000).toFixed(2)}T` : `$${Math.round(h.val_bn)}B`;
          api.drawLabel(`${h.name} (${valStr})`, pt, {
            dx: pos.dx, dy: pos.dy, align: pos.align, size: 12.5, weight: "600", color: T.amber, pill: true,
          });
          api.addHitCircle(
            pt,
            15,
            `<b>${h.name} (${h.cty})</b>Routed trade: <strong>${valStr}/yr</strong> (${h.slots_m}M TEU)<br>Services: <strong>${h.services}</strong> · Active ships: <strong>${h.vessels.toLocaleString()}</strong> · Reach: <strong>${h.reach_pct}%</strong>`
          );
        });
      } else {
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
          api.drawPulseRing(pt, rad + 3, { color: T.red, time, active: !motionPaused });
          api.drawDot(pt, rad, { fill: T.red, stroke: T.strokeContrast, strokeWidth: 2 });
          const pos = cpLabelPos[cp.id] || { dx: 10, dy: -10, align: "left" };
          const valStr = cp.val_bn >= 1000 ? `$${(cp.val_bn / 1000).toFixed(2)}T` : `$${Math.round(cp.val_bn)}B`;
          api.drawLabel(`${cp.short} (${valStr})`, pt, {
            dx: pos.dx, dy: pos.dy, align: pos.align, size: 12.5, weight: "600", color: T.red, pill: true,
          });
          api.addHitCircle(
            pt,
            15,
            `<b>${cp.name}</b>Routed trade: <strong>${valStr}/yr</strong> (${cp.teu_m.toFixed(0)}M TEU)<br>3-call loop slots: <strong>${cp.h3.toFixed(1)}%</strong> (${cp.services} services)<br>TEU-weighted detour: <strong>+${cp.detour_pct.toFixed(0)}%</strong>`
          );
        });
      }

    // =========================================================================
    // D. FACT 2 LIVE 162-CELL MSC IRINA EEZ & UN BLOC OVERLAY (#8/eez-irina)
    // =========================================================================
    } else if (mapMode === "irina_eez_live") {
      drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.24 : 0.20, scale: 0.8 });
      const eez = rm.irina_eez;
      if (eez && eez.cells) {
        const isBlocs = (state.eezView || "own_foreign") === "blocs";
        const pathPts = eez.cells.map((c) => [c[0], c[1]]);
        api.drawPolyline(pathPts, { color: T.muted, width: 1.5, alpha: 0.42, smooth: false });

        const colorForCat = (cat) => {
          if (!isBlocs) {
            if (cat === 0) return T.blue;
            if (cat === 3) return T.faint;
            return T.orange;
          } else {
            if (cat === 0) return T.blue;
            if (cat === 1) return T.teal;
            if (cat === 2) return T.red;
            return T.faint;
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
          api.drawDot(pt, 4.2, { fill: colorForCat(c[2]), stroke: T.strokeContrast, strokeWidth: 0.9, alpha: 0.95 });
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
          api.drawDot(pt, 5.6, { fill: T.ink, stroke: T.strokeContrast, strokeWidth: 2.2 });
          const p = stopPos[s.name] || { dx: 10, dy: -10, align: "left" };
          api.drawLabel(s.name, pt, {
            dx: p.dx, dy: p.dy, align: p.align, size: 13, weight: "600", color: T.ink, pill: true,
          });
        });
      }

    // =========================================================================
    // E. FACT 3 GLOBAL DETOUR RISK & SILKY DIJKSTRA BYPASSES (#9/detours)
    // =========================================================================
    } else if (mapMode === "detour_lab") {
      const f = state.detourFocus || "global_risk";
      if (f === "global_risk") {
        drawAllEdgesSubtle(api, cache, { baseAlpha: 0.16, scale: 0.8 });
        const cells = rm.fact3_cells || [];
        const sorted = cells.slice().sort((a, b) => a[3] - b[3]);
        const CLICK_MAP = {
          "Bab el-Mandeb": "hex_31929",
          "Malacca": "hex_40348",
          "Panama": "hex_14594",
          "Taiwan Strait": "taiwan",
        };
        ctx.save();
        api.resetScreen();
        for (let i = 0; i < sorted.length; i++) {
          const c = sorted[i];
          const [sx, sy] = api.project([c[0], c[1]]);
          const rad = Math.max(1.8, Math.min(8.5, 1.3 + Math.sqrt(Math.max(1, c[2])) * 0.16));
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = detourCellColor(c[3], T);
          ctx.globalAlpha = c[3] >= 30 ? 0.88 : c[3] >= 8 ? 0.72 : 0.42;
          ctx.fill();
          if (c[3] >= 80 || c[5]) {
            ctx.strokeStyle = T.strokeContrast;
            ctx.lineWidth = 1.0;
            ctx.globalAlpha = 0.92;
            ctx.stroke();
          }
          if (c[5] || c[3] >= 40 || c[2] >= 380) {
            const title = c[5] ? c[5] : `Ocean cell (${c[1].toFixed(1)}°, ${c[0].toFixed(1)}°)`;
            const cv = CLICK_MAP[c[5]];
            api.addHitCircle(
              [c[0], c[1]],
              Math.max(rad + 4, 10),
              `<b>${title}</b>Routed trade: <strong>$${c[2].toFixed(0)}B/yr</strong><br>TEU-weighted detour if closed: <strong>+${c[3].toFixed(1)}%</strong>${cv ? "<br><i>Click to animate live bypass →</i>" : ""}`,
              cv ? () => frameInfo.setView(cv) : null
            );
          }
        }
        ctx.restore();

        const namedLabels = [
          { name: "Panama",          dx: 12,  dy: 14,  align: "left",  col: T.red },
          { name: "Gibraltar",       dx: -12, dy: 14,  align: "right", col: T.red },
          { name: "Bab el-Mandeb",   dx: 12,  dy: 14,  align: "left",  col: T.red },
          { name: "Malacca",         dx: 12,  dy: 16,  align: "left",  col: T.red },
          { name: "W. Eng. Channel", dx: -12, dy: -14, align: "right", col: T.amber },
          { name: "Taiwan Strait",   dx: 12,  dy: -12, align: "left",  col: T.teal },
        ];
        namedLabels.forEach((nl) => {
          const rec = cells.find((c) => c[5] === nl.name);
          if (!rec) return;
          const shortName = nl.name === "W. Eng. Channel" ? "Eng. Channel" : nl.name === "Taiwan Strait" ? "Taiwan" : nl.name;
          api.drawLabel(`${shortName} (+${Math.round(rec[3])}%)`, [rec[0], rec[1]], {
            dx: nl.dx, dy: nl.dy, align: nl.align, size: 12.5, weight: "600", color: nl.col, pill: true,
          });
        });
      } else {
        drawAllEdgesSubtle(api, cache, { baseAlpha: 0.22, scale: 0.85 });
        const det = rm.detours && rm.detours[f];
        const cpMeta = {
          hex_31929: { marker: [43.3, 12.6],  mLabel: "Bab el-Mandeb closed", bPt: [20.5, -35.8],  bLabel: `Cape of Good Hope (+${det ? det.extra_nm.toLocaleString() : "4,256"} nm)` },
          hex_40348: { marker: [101.4, 2.6],  mLabel: "Malacca closed",       bPt: [104.0, -7.8],  bLabel: `Sunda (+${det ? det.extra_nm.toLocaleString() : "1,102"} nm) · Lombok (+${det && det.bypass2_extra_nm ? det.bypass2_extra_nm.toLocaleString() : "1,973"} nm)` },
          hex_14594: { marker: [-79.7, 9.1],  mLabel: "Panama Canal closed",  bPt: [-67.5, -56.5], bLabel: `Cape Horn detour (+${det ? det.extra_nm.toLocaleString() : "8,645"} nm)` },
          taiwan:    { marker: [119.6, 24.2], mLabel: "Taiwan Strait closed", bPt: [124.2, 23.8],  bLabel: `East of Taiwan (+${det ? det.extra_nm : "174"} nm)` },
        }[f];

        if (det && cpMeta) {
          drawSegmentedPolyline(api, det.base_segs, {
            color: T.red, width: 2.5, alpha: 0.58, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 2,
          });
          drawSegmentedPolyline(api, det.bypass_segs, {
            color: T.teal, width: 3.8, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.32, 0.62, 0.84],
          });
          if (det.bypass2_segs) {
            drawSegmentedPolyline(api, det.bypass2_segs, {
              color: T.amber, width: 2.4, alpha: 0.84, dash: [5, 4], frac: progress, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, det.bypass_segs, {
              color: T.teal, count: 4, speed: 0.058, time, radius: 3.9, alpha: 0.95, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          api.drawPulseRing(cpMeta.marker, 10, { color: T.red, time, active: !motionPaused });
          api.drawCrossMarker(cpMeta.marker, 7, { color: T.red });
          api.drawLabel(cpMeta.mLabel, cpMeta.marker, {
            dx: 16, dy: -12, size: 13.5, weight: "600", color: T.red, pill: true,
          });
          api.drawLabel(cpMeta.bLabel, cpMeta.bPt, {
            dx: f === "hex_40348" ? -10 : 12,
            dy: f === "hex_40348" ? 18 : 16,
            align: f === "hex_40348" ? "center" : "left",
            size: 13.5,
            weight: "600",
            color: T.teal,
            pill: true,
          });
        }
      }

    // =========================================================================
    // F. FACT 4 REAL 0/1/2/3-CALL ROTATION HOP WAVES (#10/loops)
    // =========================================================================
    } else if (mapMode === "loops_hops") {
      const hKey = state.hopChoke || "suez";
      const hopMax = state.hopMax != null ? Number(state.hopMax) : 3;
      drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.22 : 0.20, scale: 0.78 });

      const hopColors = T.isDark
        ? ["#f87171", "#fb923c", "#38bdf8", "#7dd3fc"]
        : ["#B84F49", "#D67E2C", "#1C7392", "#5C97B8"];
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
      api.drawPulseRing(sel.pt, 10, { color: hopColors[0], time, active: !motionPaused });
      api.drawDot(sel.pt, 6.2, { fill: hopColors[0], stroke: T.strokeContrast, strokeWidth: 2.2 });
      api.drawLabel(`${sel.name} (${pct.toFixed(1)}% slots)`, sel.pt, {
        dx: sel.dx, dy: sel.dy, align: sel.align, size: 13, weight: "600", color: hopColors[0], pill: true,
      });

      // Clickable hop-depth chips (0 / ≤1 / ≤2 / ≤3 calls) along bottom-right of map
      ctx.save();
      api.resetScreen();
      let hx = mapRect[0] + mapRect[2] - 252;
      const hy = mapRect[1] + mapRect[3] - 28;
      ctx.font = `600 11.5px ${FONT}`;
      [0, 1, 2, 3].forEach((d) => {
        const lbl = d === 0 ? "Direct" : `≤${d} call${d > 1 ? "s" : ""}`;
        const bw = 58;
        const act = hopMax === d;
        api.roundedRectPath(ctx, hx, hy, bw, 22, 3);
        ctx.fillStyle = act ? hopColors[d] : (T.isDark ? "rgba(18,25,38,0.88)" : "rgba(255,255,255,0.92)");
        ctx.fill();
        ctx.strokeStyle = hopColors[d];
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = act ? "#ffffff" : T.ink;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(lbl, hx + bw / 2, hy + 11);
        api.addHitRect([hx, hy, bw, 22], `<b>Show ${lbl} rotation reach</b>`, () =>
          frameInfo.updateInteractive({ hopMax: d })
        );
        hx += bw + 4;
      });
      ctx.restore();

    // =========================================================================
    // G. RED SEA LIVE CAPE DIVERSION (#21/redsea-cape-live)
    // =========================================================================
    } else if (mapMode === "suez_cape_live") {
      drawAllEdgesSubtle(api, cache, { baseAlpha: 0.22, scale: 0.85 });
      strokeEdgeBucket(api, cache, cache.suezDirect.lo, T.red, 1.05, 0.34, [4, 4]);
      strokeEdgeBucket(api, cache, cache.suezDirect.hi, T.red, 2.30, 0.62, [5, 5]);

      const dRot = rm.detours && rm.detours.hex_31929;
      const dMed = rm.detours && rm.detours.hex_31929_med;
      const sp = (state.vesselKnots || 18) / 18;
      if (dMed) {
        drawSegmentedPolyline(api, dMed.bypass_segs, {
          color: T.teal, width: 2.6, alpha: 0.68, frac: progress, smooth: true, gentleSmooth: true, stride: 3,
        });
      }
      if (dRot) {
        drawSegmentedPolyline(api, dRot.bypass_segs, {
          color: T.teal, width: 4.0, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 3, halo: true, arrows: [0.30, 0.58, 0.82],
        });
        if (!motionPaused && progress > 0.85) {
          drawSegmentedPulses(api, dRot.bypass_segs, {
            color: T.teal, count: 5, speed: 0.056 * sp, time, radius: 4.1, alpha: 0.96, smooth: true, gentleSmooth: true, stride: 3,
          });
        }
      }
      api.drawPulseRing([43.3, 12.6], 11, { color: T.red, time, active: !motionPaused });
      api.drawCrossMarker([43.3, 12.6], 7, { color: T.red });
      api.drawLabel("Bab el-Mandeb (−82% transits)", [43.3, 12.6], {
        dx: 16, dy: -12, size: 13.5, weight: "600", color: T.red, pill: true,
      });
      api.drawLabel("Cape of Good Hope (+3,500–4,250 nm)", [19.8, -35.4], {
        dx: 14, dy: 16, size: 13.5, weight: "600", color: T.teal, pill: true,
      });

    // =========================================================================
    // H. ALL 912 SOLVED OCEAN HEX CLOSURES: PE DIRECT <-> FULL GE (#24/closure-map)
    // =========================================================================
    } else if (mapMode === "closures_912_map") {
      drawAllEdgesSubtle(api, cache, { baseAlpha: 0.16, scale: 0.78 });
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
        ctx.fillStyle = closureLossColor(val, T);
        ctx.globalAlpha = val >= 150 ? 0.86 : val >= 30 ? 0.72 : 0.45;
        ctx.fill();
        if (val >= 80 || r[9]) {
          ctx.strokeStyle = T.strokeContrast;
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
        const col = isGE ? T.red : T.teal;
        api.drawLabel(`${t.short} (${vStr})`, [rec[1], rec[2]], {
          dx: t.dx, dy: t.dy, align: t.align, size: 13, weight: "600", color: col, pill: true,
        });
      });

    // =========================================================================
    // I. CERTIFIED 4-CHOKEPOINT x 4-RUNG CHOROPLETH (#25/chokepoint-ladder)
    // =========================================================================
    } else if (mapMode === "welfare_choropleth") {
      const laneCol = T.isDark ? "#94a3b8" : "#1e293b";
      strokeEdgeBucket(api, cache, cache.slotBuckets[3], laneCol, 0.90, 0.20);
      strokeEdgeBucket(api, cache, cache.slotBuckets[4], laneCol, 1.30, 0.30);
      strokeEdgeBucket(api, cache, cache.slotBuckets[5], laneCol, 1.85, 0.42);

      const scen = state.scenario || "hex_31929";
      const det = rm.detours && rm.detours[scen];
      if (det) {
        drawSegmentedPolyline(api, det.bypass_segs, {
          color: T.teal, width: 2.4, alpha: 0.78, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 3,
        });
      }

      const activeCp = (data.chokepoints || []).find((cp) => cp.id === scen);
      if (activeCp) {
        const pt = [activeCp.lon, activeCp.lat];
        api.drawPulseRing(pt, 10, { color: T.red, time, active: !motionPaused });
        api.drawCrossMarker(pt, 6.5, { color: T.red });
        const dy = activeCp.id === "hex_31929" ? 22 : activeCp.id === "hex_40348" ? 20 : -18;
        const dx = activeCp.id === "hex_31929" ? 16 : 14;
        api.drawLabel(activeCp.short + " closed", pt, {
          dx, dy, size: 13.5, weight: "600", color: T.red, pill: true,
        });
      }

    // =========================================================================
    // I2. GLOBAL SPREAD ACROSS MARITIME ROUTES (4 CHOKEPOINTS x 4 MODELS, #25b)
    // =========================================================================
    } else if (mapMode === "route_spread") {
      const scen = state.scenario || "hex_31929";
      const rung = state.rung || "flw_full_ge";
      const metric = state.spreadMetric || "q";
      const rs = window.ROUTE_SPREAD;
      const sb = getSpreadBuckets(cache, scen, rung, metric);

      if (sb && rs) {
        const neutralCol = T.isDark ? "#475569" : "#94a3b8";
        // Subtle background hairlines for minor feeder segments outside the 200-port structural graph
        strokeEdgeBucket(api, cache, sb.unmodeled, neutralCol, 0.50, T.isDark ? 0.16 : 0.14);

        let palette;
        let order;
        if (metric === "q") {
          palette = T.isDark
            ? [
                { col: "#2dd4bf", loW: 0.95, hiW: 2.25, loA: 0.70, hiA: 0.90 }, // 0: relief < -2 lp
                { col: "#475569", loW: 0.72, hiW: 1.45, loA: 0.34, hiA: 0.50 }, // 1: flat -2..+3 lp
                { col: "#fde047", loW: 0.95, hiW: 2.25, loA: 0.74, hiA: 0.90 }, // 2: +3..+18 lp (soft gold)
                { col: "#f59e0b", loW: 1.08, hiW: 2.55, loA: 0.80, hiA: 0.94 }, // 3: +18..+40 lp (amber)
                { col: "#f97316", loW: 1.22, hiW: 2.90, loA: 0.86, hiA: 0.96 }, // 4: +40..+75 lp (vivid orange — shared fleet!)
                { col: "#ef4444", loW: 1.38, hiW: 3.30, loA: 0.92, hiA: 0.99 }, // 5: +75..+115 lp (crimson — multi-stop loops!)
                { col: "#fca5a5", loW: 1.55, hiW: 3.70, loA: 0.96, hiA: 1.00 }, // 6: > +115 lp (hot pink-white extreme)
              ]
            : [
                { col: "#0d9488", loW: 0.95, hiW: 2.25, loA: 0.70, hiA: 0.90 }, // 0: relief < -2 lp
                { col: "#94a3b8", loW: 0.72, hiW: 1.45, loA: 0.34, hiA: 0.48 }, // 1: flat -2..+3 lp (insulated slate)
                { col: "#eab308", loW: 0.95, hiW: 2.25, loA: 0.74, hiA: 0.90 }, // 2: +3..+18 lp (gold)
                { col: "#d97706", loW: 1.08, hiW: 2.55, loA: 0.80, hiA: 0.94 }, // 3: +18..+40 lp (amber)
                { col: "#ea580c", loW: 1.22, hiW: 2.90, loA: 0.86, hiA: 0.96 }, // 4: +40..+75 lp (vivid orange — shared fleet!)
                { col: "#b91c1c", loW: 1.38, hiW: 3.35, loA: 0.94, hiA: 0.99 }, // 5: +75..+115 lp (deep crimson — loops!)
                { col: "#5c0a16", loW: 1.55, hiW: 3.75, loA: 0.97, hiA: 1.00 }, // 6: > +115 lp (dark carmine extreme)
              ];
          order = [1, 0, 2, 3, 4, 5, 6];
        } else if (metric === "k") {
          palette = T.isDark
            ? [
                { col: "#2dd4bf", loW: 0.95, hiW: 2.25, loA: 0.74, hiA: 0.92 }, // 0: congestion relief < -0.5%
                { col: "#475569", loW: 0.72, hiW: 1.45, loA: 0.32, hiA: 0.48 }, // 1: flat -0.5..+0.35%
                { col: "#facc15", loW: 0.95, hiW: 2.30, loA: 0.74, hiA: 0.92 }, // 2: +0.35..+1.2%
                { col: "#fb923c", loW: 1.15, hiW: 2.70, loA: 0.84, hiA: 0.96 }, // 3: +1.2..+3.0%
                { col: "#f87171", loW: 1.30, hiW: 3.10, loA: 0.90, hiA: 0.98 }, // 4: +3.0..+7.0%
                { col: "#fca5a5", loW: 1.50, hiW: 3.55, loA: 0.95, hiA: 1.00 }, // 5: > +7.0%
              ]
            : [
                { col: "#0d9488", loW: 0.95, hiW: 2.25, loA: 0.74, hiA: 0.92 }, // 0: relief < -0.5%
                { col: "#94a3b8", loW: 0.72, hiW: 1.45, loA: 0.32, hiA: 0.46 }, // 1: flat -0.5..+0.35%
                { col: "#ca8a04", loW: 0.95, hiW: 2.30, loA: 0.74, hiA: 0.92 }, // 2: +0.35..+1.2%
                { col: "#ea580c", loW: 1.15, hiW: 2.70, loA: 0.84, hiA: 0.96 }, // 3: +1.2..+3.0%
                { col: "#dc2626", loW: 1.30, hiW: 3.10, loA: 0.90, hiA: 0.98 }, // 4: +3.0..+7.0%
                { col: "#7f1d1d", loW: 1.50, hiW: 3.55, loA: 0.96, hiA: 1.00 }, // 5: > +7.0%
              ];
          order = [1, 0, 2, 3, 4, 5];
        } else {
          palette = T.isDark
            ? [
                { col: "#f87171", loW: 1.35, hiW: 3.15, loA: 0.92, hiA: 0.98 }, // 0: < -25%
                { col: "#fb7185", loW: 1.10, hiW: 2.65, loA: 0.80, hiA: 0.94 }, // 1: -25..-8%
                { col: "#fbbf24", loW: 0.90, hiW: 2.15, loA: 0.65, hiA: 0.84 }, // 2: -8..-2%
                { col: "#475569", loW: 0.72, hiW: 1.40, loA: 0.30, hiA: 0.44 }, // 3: -2..+2%
                { col: "#2dd4bf", loW: 1.05, hiW: 2.55, loA: 0.80, hiA: 0.94 }, // 4: +2..+10%
                { col: "#60a5fa", loW: 1.35, hiW: 3.25, loA: 0.92, hiA: 0.99 }, // 5: > +10%
              ]
            : [
                { col: "#991b1b", loW: 1.35, hiW: 3.15, loA: 0.92, hiA: 0.98 }, // 0: < -25%
                { col: "#dc2626", loW: 1.10, hiW: 2.65, loA: 0.80, hiA: 0.94 }, // 1: -25..-8%
                { col: "#d97706", loW: 0.90, hiW: 2.15, loA: 0.66, hiA: 0.84 }, // 2: -8..-2%
                { col: "#94a3b8", loW: 0.72, hiW: 1.40, loA: 0.30, hiA: 0.44 }, // 3: -2..+2%
                { col: "#0d9488", loW: 1.05, hiW: 2.55, loA: 0.82, hiA: 0.95 }, // 4: +2..+10%
                { col: "#1d4ed8", loW: 1.35, hiW: 3.25, loA: 0.92, hiA: 0.99 }, // 5: > +10%
              ];
          order = [3, 2, 1, 4, 0, 5];
        }

        order.forEach((t) => {
          const stp = palette[t];
          strokeEdgeBucket(api, cache, sb.tiers[t].lo, stp.col, stp.loW, stp.loA);
          strokeEdgeBucket(api, cache, sb.tiers[t].hi, stp.col, stp.hiW, stp.hiA);
        });
        if (sb.closed.length) {
          strokeEdgeBucket(api, cache, sb.closed, T.red, 2.3, 0.88, [5, 4]);
        }

        // Bypass polyline & chokepoint marker
        const det = rm.detours && rm.detours[scen];
        if (det) {
          drawSegmentedPolyline(api, det.bypass_segs, {
            color: T.teal, width: 2.5, alpha: 0.84, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 3,
          });
        }
        const activeCp = (data.chokepoints || []).find((cp) => cp.id === scen);
        if (activeCp) {
          const pt = [activeCp.lon, activeCp.lat];
          api.drawPulseRing(pt, 10, { color: T.red, time, active: !motionPaused });
          api.drawCrossMarker(pt, 6.5, { color: T.red });
          const dy = activeCp.id === "hex_31929" ? 22 : activeCp.id === "hex_40348" ? 20 : -18;
          const dx = activeCp.id === "hex_31929" ? 16 : 14;
          api.drawLabel(activeCp.short + " closed", pt, {
            dx, dy, size: 13, weight: "600", color: T.red, pill: true,
          });
        }

        // Live floating ocean-corridor callout pills on unexposed oceans
        const callouts = rs.callouts || {};
        const corrs = sb.arrs.corridors || {};
        Object.keys(callouts).forEach((ck) => {
          if (ck === "intra_asia" && scen === "hex_40348") return;
          const anchor = callouts[ck];
          const cRec = corrs[ck];
          if (!cRec) return;
          const val = cRec[metric];
          const dec = metric === "k" ? 1 : 0;
          const sign = val > 0.05 ? "+" : val < -0.05 ? "−" : "";
          const txt = `${anchor.label}: ${sign}${Math.abs(val).toFixed(dec)} lp`;
          let pCol = T.muted;
          if (metric === "q") {
            pCol = val >= 65 ? T.red : val >= 15 ? T.amber : val < -2 ? T.teal : T.muted;
          } else if (metric === "k") {
            pCol = val >= 3.0 ? T.red : val >= 0.8 ? T.amber : val < -0.35 ? T.teal : T.muted;
          } else {
            pCol = val <= -8 ? T.red : val >= 2 ? T.blue : T.muted;
          }
          const lo = ck === "amer_eur" && scen === "hex_14594" ? anchor.lon + 8 : anchor.lon;
          const [rawX, rawY] = api.project([lo, anchor.lat]);
          ctx.save();
          ctx.font = `600 12.5px "Helvetica Neue", Helvetica, Arial, sans-serif`;
          const halfW = ctx.measureText(txt).width / 2 + 10;
          ctx.restore();
          const minX = mapRect[0] + halfW + 6;
          const maxX = mapRect[0] + mapRect[2] - halfW - 6;
          const clampedX = Math.max(minX, Math.min(maxX, rawX));
          api.drawScreenLabel(txt, [clampedX, rawY], {
            dx: 0, dy: 0, align: "center", size: 12.5, weight: "600", color: pCol, pill: true,
          });
        });

        // Route hover hit-testing across ~180 representative global trunk waypoints
        const samples = getSpreadHitSamples(cache);
        const segLabels = rs.seg_labels || [];
        const sentCl = rs.sentinels.closed;
        const sentUn = rs.sentinels.unmodeled;
        const scQ = rs.scales.q, scK = rs.scales.k, scX = rs.scales.x;
        const aQ = sb.arrs.q, aK = sb.arrs.k, aX = sb.arrs.x;
        for (let i = 0; i < samples.length; i++) {
          const sp = samples[i];
          const rq = aQ[sp.idx], rk = aK[sp.idx], rx = aX[sp.idx];
          if (rq === sentUn) continue;
          const lbl = segLabels[sp.lid - 1] || "Shipping lane";
          let tip;
          if (rq === sentCl) {
            tip = `<b>${lbl}</b>Status: <strong style="color:#b22c2c">Direct lane closed / rerouted</strong>`;
          } else {
            const vq = rq / scQ, vk = rk / scK, vx = rx / scX;
            const fmt = (v, d) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(d)} lp`;
            const multQ = Math.exp(vq / 100).toFixed(2);
            tip = `<b>${lbl}</b>Freight Δlog q: <strong>${fmt(vq, 0)} (${multQ}×)</strong> · Cost Δlog κ: <strong>${fmt(vk, 2)}</strong><br>Cargo Δlog Ξ: <strong>${fmt(vx, 0)}</strong> · Baseline: ${sp.slots.toFixed(1)}M TEU`;
          }
          api.addHitCircle([sp.lo, sp.la], 11, tip);
        }
      }

    // =========================================================================
    // J. REAL EAST & SE ASIAN NETWORK: TAIWAN BLOCKADE & COUNTERBLOCKADE (#27)
    // =========================================================================
    } else if (mapMode === "taiwan_blockade" || mapMode === "taiwan_counterblockade") {
      const isCounter = mapMode === "taiwan_counterblockade";
      drawAllEdgesSubtle(api, cache, { baseAlpha: 0.20, scale: 0.85 });

      const twnDet = rm.detours && rm.detours.taiwan;
      const twStage = state.twStage != null ? Number(state.twStage) : 2;
      if (!isCounter) {
        if (twStage >= 2) {
          strokeEdgeBucket(api, cache, cache.chinaLanes.lo, T.teal, 0.85, 0.24);
          strokeEdgeBucket(api, cache, cache.chinaLanes.hi, T.teal, 2.35, 0.66);
        } else {
          strokeEdgeBucket(api, cache, cache.chinaLanes.hi, T.teal, 1.5, 0.16);
        }
        strokeEdgeBucket(api, cache, cache.taiwanDirect.lo, T.red, 0.95, 0.30, [4, 4]);
        strokeEdgeBucket(api, cache, cache.taiwanDirect.hi, T.red, 2.50, 0.74, [5, 4]);
        if (twnDet) {
          drawSegmentedPolyline(api, twnDet.bypass_segs, {
            color: T.blue, width: 3.8, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 1, halo: true, arrows: [0.55],
          });
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, twnDet.bypass_segs, {
              color: T.blue, count: 3, speed: 0.08, time, radius: 3.7, smooth: true, gentleSmooth: true, stride: 1,
            });
          }
        }
        if (twStage >= 2) {
          api.drawLabel("China-exempt corridors", [112.0, 14.5], {
            dx: 10, dy: 8, align: "left", size: 13.5, weight: "600", color: T.teal, pill: true,
          });
        }
      } else {
        const showBypasses = state.showBypasses !== false;
        strokeEdgeBucket(api, cache, cache.malaccaDirect.lo, T.red, 0.85, 0.24, [4, 4]);
        strokeEdgeBucket(api, cache, cache.malaccaDirect.hi, T.red, 2.40, 0.64, [5, 5]);
        const malDet = rm.detours && rm.detours.hex_40348;
        if (showBypasses && malDet) {
          drawSegmentedPolyline(api, malDet.bypass_segs, {
            color: T.amber, width: 4.2, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.35, 0.72],
          });
          if (malDet.bypass2_segs) {
            drawSegmentedPolyline(api, malDet.bypass2_segs, {
              color: T.teal, width: 2.6, alpha: 0.84, dash: [5, 4], frac: progress, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, malDet.bypass_segs, {
              color: T.amber, count: 4, speed: 0.068, time, radius: 4.1, smooth: true, gentleSmooth: true, stride: 2,
            });
          }
        }
        api.drawPulseRing([101.4, 2.6], 11, { color: T.red, time, active: !motionPaused });
        api.drawCrossMarker([101.4, 2.6], 7, { color: T.red });
        api.drawLabel("Malacca closed", [101.4, 2.6], {
          dx: 15, dy: -14, size: 13.5, weight: "600", color: T.red, pill: true,
        });
        if (!showBypasses) {
          api.drawLabel("China flips negative (+0.41 pp)", [109.5, 29.0], {
            dx: 0, dy: 0, align: "center", size: 13, weight: "600", color: T.red, pill: true,
          });
        }
        if (showBypasses) {
          api.drawPulseRing([105.7, -6.1], 11, { color: T.amber, time, active: !motionPaused });
          api.drawDot([105.7, -6.1], 5.5, { fill: T.amber, stroke: T.strokeContrast, strokeWidth: 2 });
          api.drawLabel("Sunda Strait (~8× jump)", [105.7, -6.1], {
            dx: -12, dy: 20, align: "right", size: 13.5, weight: "600", color: T.amber, pill: true,
          });
          api.drawLabel("Lombok bypass", [115.7, -8.8], {
            dx: 10, dy: 14, size: 13, weight: "600", color: T.teal, pill: true,
          });
        }
      }

      api.drawPulseRing([120.8, 23.8], 12, { color: T.red, time, active: !motionPaused });
      api.drawCrossMarker([120.8, 23.8], 6.5, { color: T.red });
      api.drawLabel("Taiwan blockade (−10.8 pp)", [120.8, 23.8], {
        dx: 16, dy: -16, size: 13.5, weight: "600", color: T.red, pill: true,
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
        api.drawDot([p[2], p[3]], 4.0, { fill: T.ink, stroke: T.strokeContrast, strokeWidth: 1.5 });
        if (lbl && (!isCounter || p[0] === "Shanghai" || p[0] === "Singapore")) {
          api.drawLabel(p[0], [p[2], p[3]], {
            dx: lbl.dx, dy: lbl.dy, align: lbl.align, size: 12, weight: "600", color: T.ink,
          });
        }
        api.addHitCircle(
          [p[2], p[3]],
          11,
          `<b>${p[0]} (${p[1]})</b>Sailings: <strong>${p[6].toLocaleString()}/yr</strong> · Ships: <strong>${p[7].toLocaleString()}</strong><br>Capacity: <strong>${p[4].toFixed(1)}M TEU/yr</strong> · Trade: <strong>$${p[5].toFixed(0)}B/yr</strong>`
        );
      });
    }

    ctx.restore();
  }

  function needsContinuousFrame(state) {
    const mode = (state && state.mode) || "global_network";
    // Pure data charts, dual static exposure maps, and theory diagrams idle at 0% CPU once settled
    if (
      mode === "eez_bars" ||
      mode === "prop2_trio" ||
      mode === "redsea_events" ||
      mode === "redsea_horserace" ||
      mode === "closures_912_charts" ||
      mode === "shapley_chart" ||
      mode === "simple_exog" ||
      mode === "simple_endog" ||
      mode === "exposure_dual" ||
      mode === "irina_eez_live" ||
      mode === "closures_912_map"
    ) {
      return false;
    }
    return true;
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw, needsContinuousFrame };
})();
