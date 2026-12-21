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
  // Exact global equal-area 100-km hexagonal ocean lattice (pointy-top, contiguous edge-to-edge tiling)
  const HEX_W = 1.113731;
  const HEX_LON0 = 0.973532;
  const HEX_DSIN = 0.0127137;
  const HEX_SIN0 = 0.0015735;

  function hexCellIndex(lon, lat) {
    const k = Math.round((Math.sin((lat * Math.PI) / 180) - HEX_SIN0) / HEX_DSIN);
    const m = Math.round((lon - HEX_LON0 - 0.5 * HEX_W * (k & 1)) / HEX_W);
    return [k, m];
  }

  function hexCellCenter(k, m) {
    const lonC = HEX_LON0 + (m + 0.5 * (k & 1)) * HEX_W;
    const sinC = Math.max(-0.999, Math.min(0.999, HEX_SIN0 + k * HEX_DSIN));
    return [lonC, (Math.asin(sinC) * 180) / Math.PI];
  }

  function hexCellVertices(k, m) {
    const lonC = HEX_LON0 + (m + 0.5 * (k & 1)) * HEX_W;
    const sinC = HEX_SIN0 + k * HEX_DSIN;
    const toLat = (s) => (Math.asin(Math.max(-0.999, Math.min(0.999, s))) * 180) / Math.PI;
    const hw = HEX_W * 0.5;
    const sTop = sinC + (2 / 3) * HEX_DSIN;
    const sUp = sinC + (1 / 3) * HEX_DSIN;
    const sDn = sinC - (1 / 3) * HEX_DSIN;
    const sBot = sinC - (2 / 3) * HEX_DSIN;
    return [
      [lonC, toLat(sTop)],
      [lonC + hw, toLat(sUp)],
      [lonC + hw, toLat(sDn)],
      [lonC, toLat(sBot)],
      [lonC - hw, toLat(sDn)],
      [lonC - hw, toLat(sUp)],
    ];
  }

  function traceHexCellProj(ctx, k, m, projFn) {
    const verts = hexCellVertices(k, m);
    const p0 = projFn(verts[0]);
    ctx.moveTo(p0[0], p0[1]);
    for (let i = 1; i < 6; i++) {
      const pi = projFn(verts[i]);
      ctx.lineTo(pi[0], pi[1]);
    }
    ctx.closePath();
  }

  function drawContiguousHexGrid(ctx, bounds, projFn, { fill = null, stroke = null, lineWidth = 0.8 } = {}) {
    const [minLon, minLat, maxLon, maxLat] = bounds;
    const kMin = Math.floor((Math.sin((minLat * Math.PI) / 180) - HEX_SIN0) / HEX_DSIN) - 2;
    const kMax = Math.ceil((Math.sin((maxLat * Math.PI) / 180) - HEX_SIN0) / HEX_DSIN) + 2;
    const mMin = Math.floor((minLon - HEX_LON0) / HEX_W) - 2;
    const mMax = Math.ceil((maxLon - HEX_LON0) / HEX_W) + 2;
    ctx.beginPath();
    for (let k = kMin; k <= kMax; k++) {
      for (let m = mMin; m <= mMax; m++) {
        traceHexCellProj(ctx, k, m, projFn);
      }
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }

  // Canonical exhibit geometry grid (exact pixel lock with gea-charts-layer.js & BQCanvasStage.GRID)
  const MAP_RECT        = [648, 174, 896, 598];
  const HYBRID_LEFT     = [56, 128, 650, 562];
  const HYBRID_RIGHT    = [734, 162, 810, 528];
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

    // Pre-project water-consistent multi-point waypoints for coastal & canal edges
    const EW_raw = rm.EW || {};
    const EW = {};
    const ewKeys = Object.keys(EW_raw);
    for (let k = 0; k < ewKeys.length; k++) {
      const key = ewKeys[k];
      const arr = EW_raw[key];
      if (!arr || arr.length < 4) continue;
      const proj = new Float32Array(arr.length);
      for (let j = 0; j < arr.length; j += 2) {
        const p = api.worldProject([arr[j], arr[j + 1]]);
        proj[j] = p[0];
        proj[j + 1] = p[1];
      }
      EW[key] = proj;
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

    // Per-hub edge buckets (dynamic N hubs x { reachLo, reachHi, directLo, directHi })
    const nHubs = (rm.hubs && rm.hubs.length) || 7;
    const hubBuckets = Array.from({ length: nHubs }, () => ({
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
        for (let h = 0; h < nHubs; h++) {
          if (hMask & (1 << (h + nHubs))) {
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

    function buildLoopTrack(segs, { smoothStride = 0 } = {}) {
      if (!segs || !segs.length) return null;
      const edges = [];
      let totalLen = 0;
      for (let s = 0; s < segs.length; s++) {
        const rawPts = segs[s];
        if (!rawPts || rawPts.length < 2) continue;
        const pts = smoothStride > 1 ? gentleSmoothPts(rawPts, smoothStride) : rawPts;
        let prev = api.worldProject(pts[0]);
        for (let i = 1; i < pts.length; i++) {
          const cur = api.worldProject(pts[i]);
          const dx = cur[0] - prev[0];
          const dy = cur[1] - prev[1];
          const len = Math.hypot(dx, dy);
          if (len > 1e-4) {
            edges.push({
              x1: prev[0],
              y1: prev[1],
              dx,
              dy,
              ux: dx / len,
              uy: dy / len,
              len,
              c0: totalLen,
              c1: totalLen + len,
            });
            totalLen += len;
          }
          prev = cur;
        }
      }
      return totalLen > 1e-4 && edges.length ? { edges, totalLen } : null;
    }

    const fleetTracks = (rm.fleet_rotations || [])
      .map((rot, idx) => {
        const track = buildLoopTrack(rot.segs);
        return track ? { rot, track, phase0: (idx * 0.61803398875) % 1 } : null;
      })
      .filter(Boolean);

    const irinaTrack = rm.irina_loop && rm.irina_loop.segs ? buildLoopTrack(rm.irina_loop.segs, { smoothStride: 2 }) : null;
    const topRotTracks = (rm.top_rotations || []).map((rot) =>
      rot && rot.segs ? buildLoopTrack(rot.segs, { smoothStride: 2 }) : null
    );

    // Precompute projected Path2D objects for all 123 underlying 200-nm coastal EEZ zones (excluding high seas)
    const eezAreaPaths = { 0: new Path2D(), 1: new Path2D(), 2: new Path2D(), 4: new Path2D(), all: new Path2D() };
    const rawAreas = (rm.irina_eez && rm.irina_eez.areas) || [];
    for (let i = 0; i < rawAreas.length; i++) {
      const cat = rawAreas[i][0];
      const rings = rawAreas[i][2];
      const targetPath = eezAreaPaths[cat] || eezAreaPaths[4];
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        if (!ring || ring.length < 3) continue;
        const p0 = api.worldProject(ring[0]);
        targetPath.moveTo(p0[0], p0[1]);
        eezAreaPaths.all.moveTo(p0[0], p0[1]);
        for (let k = 1; k < ring.length; k++) {
          const pk = api.worldProject(ring[k]);
          targetPath.lineTo(pk[0], pk[1]);
          eezAreaPaths.all.lineTo(pk[0], pk[1]);
        }
        targetPath.closePath();
        eezAreaPaths.all.closePath();
      }
    }

    netCache = {
      W,
      EW,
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
      fleetTracks,
      irinaTrack,
      topRotTracks,
      eezAreaPaths,
    };
    return netCache;
  }

  function drawEezUnderlyingAreas(ctx, cam, cache, T, isBlocs) {
    const ep = cache && cache.eezAreaPaths;
    if (!ep) return;
    ctx.save();
    ctx.lineJoin = "round";
    if (!isBlocs) {
      // Own EEZ (Spain) = cool slate-gray; all Foreign EEZs = soft coastal teal-blue; High Seas = unshaded ocean
      ctx.fillStyle = T.isDark ? "rgba(56, 189, 248, 0.22)" : "#cde1ea";
      ctx.fill(ep[1]);
      ctx.fill(ep[2]);
      ctx.fill(ep[4]);
      ctx.fillStyle = T.isDark ? "rgba(148, 163, 184, 0.34)" : "#b9c2c9";
      ctx.fill(ep[0]);
    } else {
      // UN Political Blocs: Own = slate-gray, Same bloc = teal-blue, Opposing bloc = rose-coral, High Seas = unshaded
      ctx.fillStyle = T.isDark ? "rgba(148, 163, 184, 0.14)" : "#dce2e6";
      ctx.fill(ep[4]);
      ctx.fillStyle = T.isDark ? "rgba(56, 189, 248, 0.24)" : "#cde1ea";
      ctx.fill(ep[1]);
      ctx.fillStyle = T.isDark ? "rgba(248, 113, 113, 0.25)" : "#efcecb";
      ctx.fill(ep[2]);
      ctx.fillStyle = T.isDark ? "rgba(148, 163, 184, 0.34)" : "#b9c2c9";
      ctx.fill(ep[0]);
    }
    ctx.strokeStyle = T.isDark ? "rgba(148, 163, 184, 0.30)" : "#9fb0b8";
    ctx.lineWidth = 0.72 / cam.k;
    ctx.stroke(ep.all);
    ctx.restore();
  }

  function sampleLoopTrack(track, phase01) {
    const p = ((phase01 % 1) + 1) % 1;
    const target = p * track.totalLen;
    const edges = track.edges;
    let lo = 0;
    let hi = edges.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (edges[mid].c1 < target) lo = mid + 1;
      else hi = mid;
    }
    const e = edges[lo];
    const frac = e.len > 1e-6 ? (target - e.c0) / e.len : 0;
    return {
      wx: e.x1 + e.dx * frac,
      wy: e.y1 + e.dy * frac,
      ux: e.ux,
      uy: e.uy,
    };
  }

  function drawDirectionalShip(ctx, sx, sy, ux, uy, r, fillCol, strokeCol, alpha) {
    const nx = -uy;
    const ny = ux;
    // Soft luminous halo for legibility over dense sea lanes
    ctx.globalAlpha = alpha * 0.24;
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.arc(sx, sy, r + 1.85, 0, Math.PI * 2);
    ctx.fill();

    // Sleek pointed vessel silhouette aligned with route tangent (ux, uy)
    const bow = r * 1.48;
    const mid = r * 0.22;
    const stern = -r * 1.05;
    const beam = r * 0.78;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(sx + ux * bow, sy + uy * bow);
    ctx.lineTo(sx + ux * mid + nx * beam, sy + uy * mid + ny * beam);
    ctx.lineTo(sx + ux * stern + nx * (beam * 0.58), sy + uy * stern + ny * (beam * 0.58));
    ctx.lineTo(sx + ux * (stern * 0.76), sy + uy * (stern * 0.76));
    ctx.lineTo(sx + ux * stern - nx * (beam * 0.58), sy + uy * stern - ny * (beam * 0.58));
    ctx.lineTo(sx + ux * mid - nx * beam, sy + uy * mid - ny * beam);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawClosedLoopShips(api, track, { count, loopDays, time, color, radius = 3.4, simDaysPerSec = 0.72, phase0 = 0, alpha = 0.95 } = {}) {
    if (!track || !count || count < 1) return;
    const { ctx, theme: T } = api;
    const cam = api.getCamera();
    const omega = simDaysPerSec / Math.max(12, loopDays || 45);
    ctx.save();
    api.resetScreen();
    for (let j = 0; j < count; j++) {
      const ph = phase0 + j / count + time * omega;
      const pt = sampleLoopTrack(track, ph);
      const sx = pt.wx * cam.k + cam.x;
      const sy = pt.wy * cam.k + cam.y;
      drawDirectionalShip(ctx, sx, sy, pt.ux, pt.uy, radius, color, T.strokeContrast, alpha);
    }
    ctx.restore();
  }

  function allocateDotsHamilton(items, weightFn, totalDots) {
    const n = items.length;
    const out = new Int32Array(n);
    if (!n || totalDots <= 0) return out;
    const weights = new Float64Array(n);
    let wSum = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.max(0, Number(weightFn(items[i])) || 0);
      weights[i] = w;
      wSum += w;
    }
    if (wSum <= 0) return out;
    let assigned = 0;
    const rem = [];
    for (let i = 0; i < n; i++) {
      const exact = (totalDots * weights[i]) / wSum;
      const fl = Math.floor(exact);
      out[i] = fl;
      assigned += fl;
      rem.push([exact - fl, i]);
    }
    rem.sort((a, b) => b[0] - a[0]);
    const left = totalDots - assigned;
    for (let k = 0; k < left && k < rem.length; k++) {
      out[rem[k][1]] += 1;
    }
    return out;
  }

  function drawFleetVessels(api, cache, { mode = "slots", hubBit = null, hubVessels = null, time = 0, color = null, simDaysPerSec = 0.85, alpha = 0.92 } = {}) {
    const cam = api.getCamera();
    const isRob = !!(cam && cam.isRob && cam.rc && cam.rc.robFleetTracks);
    const list = isRob ? cam.rc.robFleetTracks : (cache && cache.fleetTracks);
    if (!list || !list.length) return;
    const { ctx, theme: T } = api;
    const fillCol = color || T.red;

    // Cache exact Largest-Remainder (Hamilton) dot allocation per (proj, mode, hubBit) so 100% of
    // moving ship markers strictly match the empirical 1,606-service / 5,246-ship / 82,772-sailing distribution!
    if (!cache._dotAlloc) cache._dotAlloc = {};
    const allocKey = `${isRob ? "rob" : "merc"}|${mode}|${hubBit == null ? "all" : hubBit}|${hubVessels || 0}`;
    let alloc = cache._dotAlloc[allocKey];
    if (!alloc) {
      let targetTotal = 340;
      let weightFn = (it) => it.rot.ts || ((it.rot.f || 52) * (it.rot.teu || 4) / 1000);
      if (mode === "ships") {
        // 1 dot = 15 real active ships (5,246 / 15 ≈ 350)
        targetTotal = 350;
        weightFn = (it) => it.rot.tv || it.rot.v || 1;
      } else if (mode === "freq") {
        // 1 dot ≈ 230 annual sailings across all 1,606 services (82,772 / 230 ≈ 360)
        targetTotal = 360;
        weightFn = (it) => it.rot.tf || it.rot.f || 52;
      } else if (mode === "flows") {
        // Proportional to represented routed container trade ($5.8T)
        targetTotal = 320;
        weightFn = (it) => it.rot.val || 1;
      } else if (mode === "hub") {
        // Proportional to this hub's real active vessel fleet (~1 dot per 12 active ships calling at hub)
        targetTotal = Math.max(16, Math.min(155, Math.round((hubVessels || 400) / 12)));
        weightFn = (it) => it.rot.tv || it.rot.v || 1;
      }
      const subset = [];
      const subIdx = [];
      for (let i = 0; i < list.length; i++) {
        if (hubBit != null && (list[i].rot.hm & (1 << hubBit)) === 0) continue;
        subset.push(list[i]);
        subIdx.push(i);
      }
      const counts = allocateDotsHamilton(subset, weightFn, targetTotal);
      alloc = [];
      for (let k = 0; k < subset.length; k++) {
        if (counts[k] > 0) alloc.push([subIdx[k], counts[k]]);
      }
      cache._dotAlloc[allocKey] = alloc;
    }

    ctx.save();
    api.resetScreen();
    const uniformRadius = mode === "freq" || mode === "ships";
    for (let a = 0; a < alloc.length; a++) {
      const item = list[alloc[a][0]];
      const nShips = alloc[a][1];
      const rot = item.rot;
      const days = Math.max(14, rot.d || 35);
      const omega = simDaysPerSec / days;
      const r = uniformRadius
        ? (mode === "freq" ? 2.15 : 2.25)
        : (1.72 + Math.min(1.50, Math.sqrt(Math.max(0.5, rot.teu || 2)) * 0.28));

      for (let j = 0; j < nShips; j++) {
        const ph = item.phase0 + j / nShips + time * omega;
        const pt = sampleLoopTrack(item.track, ph);
        const sx = pt.wx * cam.k + cam.x;
        const sy = pt.wy * cam.k + cam.y;
        drawDirectionalShip(ctx, sx, sy, pt.ux, pt.uy, r, fillCol, T.strokeContrast, alpha);
      }
    }
    ctx.restore();
  }

  function portRecFromArray(p, rank) {
    return {
      rank: rank || null,
      name: p[0],
      cty: p[1],
      lon: p[2],
      lat: p[3],
      slots_m: p[4] || 0,
      val_bn: p[5] || 0,
      sailings_yr: p[6] || 0,
      vessels: p[7] || 0,
      services: p[8] || 0,
      avg_teu_k: p[9] || 0,
      max_teu_k: p[10] || 0,
      direct_ports: p[11] || 0,
      direct_ctys: p[12] || 0,
      reach_pct: p[13] || 0,
      chokes: p[14] || [0, 0, 0, 0],
      top_links: p[15] || [],
      top_svcs: p[16] || [],
      avg_stops: p[17] || 0,
    };
  }

  function findPortRec(ports, name, cty) {
    if (!ports || !ports.length || !name) return null;
    const nl = name.toLowerCase();
    for (let i = 0; i < ports.length; i++) {
      const p = ports[i];
      if (p[0].toLowerCase() === nl && (!cty || p[1].toLowerCase().indexOf(cty.toLowerCase().slice(0, 4)) !== -1)) {
        return portRecFromArray(p, i + 1);
      }
    }
    for (let i = 0; i < ports.length; i++) {
      if (ports[i][0].toLowerCase().indexOf(nl) !== -1) return portRecFromArray(ports[i], i + 1);
    }
    return null;
  }

  function fmtValBn(v) {
    if (v >= 1000) return `$${(v / 1000).toFixed(2)}T`;
    if (v >= 10) return `$${Math.round(v)}B`;
    return `$${v.toFixed(1)}B`;
  }

  function formatPortTooltip(rec, { titleSuffix = "", extraTop = "", clickHint = "" } = {}) {
    const rankStr = rec.rank ? `#${rec.rank} ` : "";
    const perDay = rec.sailings_yr >= 365 ? `~${Math.round(rec.sailings_yr / 365)}/day` : `~${Math.max(1, Math.round(rec.sailings_yr / 52))}/wk`;
    const chNames = ["Suez", "Malacca", "Taiwan", "Panama"];
    const ch = rec.chokes || [0, 0, 0, 0];
    const chParts = [];
    for (let i = 0; i < 4; i++) {
      if (ch[i] >= 5) chParts.push(`${chNames[i]} ${ch[i]}%`);
    }
    const links = (rec.top_links || []).map((l) => `${l[0]} (${l[3]}M)`).join(", ");
    let html = `<b>${rankStr}${rec.name} (${rec.cty})${titleSuffix}</b>`;
    if (extraTop) html += `${extraTop}<span class="tt-sep"></span>`;
    html += `<strong>${rec.slots_m.toFixed(1)}M TEU/yr</strong> · <strong>${fmtValBn(rec.val_bn)}</strong> routed · <strong>${rec.sailings_yr.toLocaleString()}/yr</strong> (${perDay})<br>`;
    html += `<strong>${rec.services}</strong> services · <strong>${rec.vessels.toLocaleString()}</strong> ships`;
    if (rec.avg_teu_k > 0) {
      html += ` · avg <strong>${rec.avg_teu_k.toFixed(1)}k</strong> (max ${rec.max_teu_k.toFixed(1)}k TEU)`;
    }
    if (rec.direct_ports > 0) {
      html += `<br><strong>${rec.direct_ports}</strong> direct ports (${rec.direct_ctys} ctys) · <strong>${rec.reach_pct.toFixed(1)}%</strong> world slots`;
      if (rec.avg_stops > 0) html += ` · ${rec.avg_stops.toFixed(1)} stops/loop`;
    }
    if (links) {
      html += `<span class="tt-sep"></span><span class="tt-muted">Top direct legs: ${links}</span>`;
    }
    if (chParts.length) {
      html += `<br><span class="tt-muted">Chokepoint-linked slots: ${chParts.join(" · ")}</span>`;
    }
    if (clickHint) {
      html += `<br><i>${clickHint}</i>`;
    }
    return html;
  }

  function truncateText(ctx, text, maxW) {
    if (!text) return "";
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 6 && ctx.measureText(s + "…").width > maxW) {
      s = s.slice(0, -1);
    }
    return s + "…";
  }

  function drawPortDirectLinks(api, rec, accentCol) {
    const T = api.theme;
    const links = rec && rec.top_links ? rec.top_links : [];
    const orig = [rec.lon, rec.lat];
    const [ox, oy] = api.project(orig);
    const placed = [[ox, oy]];
    links.forEach((lk, idx) => {
      const dst = [lk[1], lk[2]];
      // Skip straight-line draw if leg wraps >180 deg across antimeridian
      if (Math.abs(dst[0] - orig[0]) <= 170) {
        const midLon = (orig[0] + dst[0]) * 0.5;
        const dist = Math.hypot(dst[0] - orig[0], dst[1] - orig[1]);
        const midLat = (orig[1] + dst[1]) * 0.5 + Math.min(8, dist * 0.14) * (idx % 2 === 0 ? 1 : -0.6);
        api.drawPolyline([orig, [midLon, midLat], dst], {
          color: accentCol,
          width: 2.3 - idx * 0.35,
          alpha: 0.92,
          dash: [5, 3],
          smooth: true,
        });
      }
      api.drawDot(dst, 4.4, { fill: accentCol, stroke: T.strokeContrast, strokeWidth: 1.5, alpha: 0.96 });
      const [dxS, dyS] = api.project(dst);
      const tooClose = placed.some(([px, py]) => Math.hypot(dxS - px, dyS - py) < 48);
      if (!tooClose) {
        placed.push([dxS, dyS]);
        api.drawLabel(`${lk[0]} (${lk[3]}M)`, dst, {
          dx: dst[0] >= orig[0] ? 9 : -9,
          dy: idx === 0 ? -10 : idx === 1 ? 13 : 0,
          align: dst[0] >= orig[0] ? "left" : "right",
          size: 11.2,
          weight: "600",
          color: accentCol,
          pill: true,
        });
      }
    });
  }

  function drawPortProfileCard(api, rec, rect, { onClose = null, accent = null, tag = "" } = {}) {
    if (!rec) return;
    const { ctx, theme: T } = api;
    const [x, y, w, h] = rect;
    const acc = accent || T.blue;
    ctx.save();
    api.resetScreen();

    // Crisp BQ-minimalist card shell
    ctx.shadowColor = T.isDark ? "rgba(0,0,0,0.45)" : "rgba(15,23,42,0.12)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    api.roundedRectPath(ctx, x, y, w, h, 4);
    ctx.fillStyle = T.isDark ? "rgba(15, 22, 34, 0.95)" : "rgba(255, 255, 255, 0.96)";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.30)" : "rgba(15,23,42,0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Accent top bar
    ctx.fillStyle = acc;
    ctx.fillRect(x + 1, y + 1, w - 2, 3);

    // Header: rank + port name + country + close button
    const padX = 12;
    const rankTxt = rec.rank ? `#${rec.rank} ` : "";
    const titleStr = `${rankTxt}${rec.name} · ${rec.cty}`;
    ctx.font = `700 13.5px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(truncateText(ctx, titleStr, w - (onClose ? 44 : 24)), x + padX, y + 10);

    const subStr = tag || `${rec.reach_pct.toFixed(1)}% world slot reach · avg ${rec.avg_stops.toFixed(1)} stops/loop`;
    ctx.font = `500 10.8px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.fillText(truncateText(ctx, subStr, w - (onClose ? 44 : 24)), x + padX, y + 27);

    if (onClose) {
      const bx = x + w - 26;
      const by = y + 9;
      api.roundedRectPath(ctx, bx, by, 18, 18, 3);
      ctx.fillStyle = T.isDark ? "rgba(148,163,184,0.16)" : "rgba(15,23,42,0.06)";
      ctx.fill();
      ctx.fillStyle = T.muted;
      ctx.font = `600 12px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("×", bx + 9, by + 9.5);
      api.addHitRect([bx - 2, by - 2, 22, 22], "<b>Close port profile</b>", onClose);
    }

    // 4-column compact KPI strip
    const kpiY = y + 46;
    const kpiH = 34;
    ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.18)" : "rgba(15,23,42,0.10)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + padX, kpiY);
    ctx.lineTo(x + w - padX, kpiY);
    ctx.moveTo(x + padX, kpiY + kpiH);
    ctx.lineTo(x + w - padX, kpiY + kpiH);
    ctx.stroke();

    const kpis = [
      { lbl: "CAPACITY",     val: `${rec.slots_m.toFixed(1)}M TEU`, col: acc },
      { lbl: "ROUTED TRADE", val: `${fmtValBn(rec.val_bn)}/yr`,     col: T.ink },
      { lbl: "SVCS · SHIPS", val: `${rec.services} · ${rec.vessels.toLocaleString()}`, col: T.ink },
      { lbl: "AVG / MAX TEU", val: `${rec.avg_teu_k.toFixed(1)}k / ${rec.max_teu_k.toFixed(1)}k`, col: T.teal },
    ];
    const colW = (w - padX * 2) / 4;
    kpis.forEach((k, idx) => {
      const cx = x + padX + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)";
        ctx.beginPath();
        ctx.moveTo(cx - 4, kpiY + 5);
        ctx.lineTo(cx - 4, kpiY + kpiH - 5);
        ctx.stroke();
      }
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `600 8.8px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.fillText(k.lbl, cx + (idx > 0 ? 3 : 0), kpiY + 4);
      ctx.font = `700 12px ${FONT}`;
      ctx.fillStyle = k.col;
      ctx.fillText(k.val, cx + (idx > 0 ? 3 : 0), kpiY + 16);
    });

    // Connectivity + top legs + flagship services
    const perDay = rec.sailings_yr >= 365 ? `~${Math.round(rec.sailings_yr / 365)}/day` : `~${Math.max(1, Math.round(rec.sailings_yr / 52))}/wk`;
    const rowY0 = kpiY + kpiH + 7;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `500 10.8px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.fillText(
      truncateText(ctx, `Direct: ${rec.direct_ports} ports (${rec.direct_ctys} ctys) · ${rec.sailings_yr.toLocaleString()} sailings/yr (${perDay})`, w - padX * 2),
      x + padX,
      rowY0
    );

    const linksTxt = (rec.top_links || []).map((l) => `${l[0]} (${l[3]}M)`).join(" · ") || "—";
    ctx.fillStyle = T.muted;
    ctx.fillText(truncateText(ctx, `Top legs: ${linksTxt}`, w - padX * 2), x + padX, rowY0 + 15);

    const svcsTxt = (rec.top_svcs || []).join("  |  ") || "—";
    ctx.fillText(truncateText(ctx, `Top services: ${svcsTxt}`, w - padX * 2), x + padX, rowY0 + 30);

    // Chokepoint-linked slots mini-bars (4 inline meters)
    const chY = rowY0 + 48;
    const chMeta = [
      { lbl: "Suez",    pct: (rec.chokes && rec.chokes[0]) || 0, col: T.red },
      { lbl: "Malacca", pct: (rec.chokes && rec.chokes[1]) || 0, col: T.amber },
      { lbl: "Taiwan",  pct: (rec.chokes && rec.chokes[2]) || 0, col: T.teal },
      { lbl: "Panama",  pct: (rec.chokes && rec.chokes[3]) || 0, col: T.blue },
    ];
    ctx.font = `600 9.4px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.fillText("Chokepoint-linked slots:", x + padX, chY);
    const barRowY = chY + 13;
    const cellW = (w - padX * 2) / 4;
    chMeta.forEach((cm, idx) => {
      const bx = x + padX + idx * cellW;
      const bw = cellW - 10;
      ctx.font = `600 9.8px ${FONT}`;
      ctx.fillStyle = cm.pct >= 25 ? T.ink : T.muted;
      ctx.textAlign = "left";
      ctx.fillText(`${cm.lbl} ${cm.pct}%`, bx, barRowY);
      // Track
      const ty = barRowY + 12;
      ctx.fillStyle = T.isDark ? "rgba(148,163,184,0.18)" : "rgba(15,23,42,0.09)";
      ctx.fillRect(bx, ty, bw, 4);
      if (cm.pct > 0) {
        ctx.fillStyle = cm.col;
        ctx.fillRect(bx, ty, Math.max(2, bw * Math.min(1, cm.pct / 100)), 4);
      }
    });

    ctx.restore();
  }

  function strokeEdgeBucketWithCam(ctx, dpr, cam, cache, indices, color, pxWidth, alpha, dashPx = null) {
    if (!indices || !indices.length) return;
    const isRob = !!(cam && cam.isRob && cam.rc);
    const W = isRob ? cam.rc.R : cache.W;
    const EW = isRob ? cam.rc.EW_rob : cache.EW;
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
      const edgeIdx = indices[i];
      const wp = EW && EW[edgeIdx];
      if (wp && wp.length >= 4) {
        ctx.moveTo(wp[0], wp[1]);
        let px = wp[0];
        for (let j = 2; j < wp.length; j += 2) {
          const nx = wp[j], ny = wp[j + 1];
          if (isRob && Math.abs(nx - px) > 2.2) ctx.moveTo(nx, ny);
          else ctx.lineTo(nx, ny);
          px = nx;
        }
      } else {
        const e = E[edgeIdx];
        const u2 = e[0] * 2;
        const v2 = e[1] * 2;
        const x1 = W[u2], y1 = W[u2 + 1], x2 = W[v2], y2 = W[v2 + 1];
        if (isRob && Math.abs(x2 - x1) > 2.2) continue;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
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
    // Preserve every water-aligned vertex (never skip coastal waypoints via stride subsampling)
    segs.forEach((pts) => {
      api.drawPolyline(pts, opts);
    });
  }

  function drawSegmentedPulses(api, segs, opts) {
    if (!segs || !segs.length) return;
    segs.forEach((pts) => {
      api.drawFlowPulses(pts, opts);
    });
  }

  function drawSubMap(
    api,
    rect,
    bounds,
    drawOverlayFn,
    { choropleth = null, dim = false, oceanFill = null, graticule = null, borderStroke = null, radius = 5 } = {}
  ) {
    const { ctx, dpr, theme: T, landCache } = api;
    const cam = api.fitBounds(bounds, rect);
    const projectLocal = (pt) => {
      const [wx, wy] = api.worldProject(pt);
      return [wx * cam.k + cam.x, wy * cam.k + cam.y];
    };

    ctx.save();
    api.resetScreen();
    if (dim) ctx.globalAlpha = 0.16;
    api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], radius);
    if (oceanFill) {
      ctx.fillStyle = oceanFill;
      ctx.fill();
    }
    ctx.clip();

    ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
    if (graticule) {
      const step = cam.k > 10 ? 10 : 15;
      ctx.strokeStyle = graticule;
      ctx.lineWidth = 0.6 / cam.k;
      for (let lon = -180; lon <= 180; lon += step) {
        ctx.beginPath();
        ctx.moveTo(lon, window.BQCanvasStage.mercY(75));
        ctx.lineTo(lon, window.BQCanvasStage.mercY(-58));
        ctx.stroke();
      }
      for (let lat = -60; lat <= 75; lat += step) {
        ctx.beginPath();
        ctx.moveTo(-180, window.BQCanvasStage.mercY(lat));
        ctx.lineTo(180, window.BQCanvasStage.mercY(lat));
        ctx.stroke();
      }
    }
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

    if (borderStroke) {
      ctx.save();
      api.resetScreen();
      if (dim) ctx.globalAlpha = 0.25;
      api.roundedRectPath(ctx, rect[0] + 0.5, rect[1] + 0.5, rect[2] - 1, rect[3] - 1, radius);
      ctx.strokeStyle = borderStroke;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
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

    if (mode === "global_network" && (state.netView === "hubs") && state.hubFocus && state.hubFocus !== "all" && state.hubFocus !== "grid") {
      const hRec = rm && rm.hubs && rm.hubs.find((h) => h.id === state.hubFocus);
      if (hRec && hRec.bounds) return api.fitBounds(hRec.bounds, rect);
    }
    if (mode === "irina_rotation") return api.fitBounds([-22, -8, 146, 48], rect);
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
    if (mode === "taiwan_blockade" || mode === "taiwan_blockade_hybrid") {
      const twView = state.twView || ((state.twStage != null ? Number(state.twStage) : 2) < 2 ? "zones" : "reroute");
      return twView === "zones"
        ? api.fitBounds([106, 6.5, 134, 30.5], rect)
        : api.fitBounds([94, -8, 144, 36], rect);
    }
    if (mode === "taiwan_counterblockade" || mode === "taiwan_counter_hybrid") return api.fitBounds([76, -16, 138, 36], rect);
    return api.fitBounds([-168, -50, 176, 66], rect);
  }

  /* ==========================================================================
     THEORY INTUITION: 2-LINK NETWORK (c, b + R) & PAIRED S&D MARKETS (DUAL-THEME)
     Panel (a): Two-link network O -> {c, b} -> D (+ return leg R when fixed K)
     Panel (b): Chokepoint c freight market (S_c^D vs. S_c^S)
     Panel (c): Bypass b freight market (S_b^D vs. S_b^S)
     ========================================================================== */
  function drawSimpleNetworkScene(api, state, { progress }) {
    const { ctx, theme: T } = api;
    const isEndog = state.mode === "simple_endog";
    const stage = state.stage != null ? Number(state.stage) : 3;
    const shock = state.shockSize != null ? state.shockSize : 1.0;
    const hasShock = isEndog ? stage >= 2 : stage >= 3;
    const p = Math.max(0, Math.min(1, progress));

    ctx.save();
    api.resetScreen();

    // Helper: clean directional arrow between two node centers (with node radius inset)
    function arrow(a, b, color, width, dash = [], rA = 23, rB = 25) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const sx = a[0] + ux * rA, sy = a[1] + uy * rA;
      const ex = b[0] - ux * rB, ey = b[1] - uy * rB;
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
      ctx.lineTo(ex - 9.5 * Math.cos(ang - 0.38), ey - 9.5 * Math.sin(ang - 0.38));
      ctx.lineTo(ex - 9.5 * Math.cos(ang + 0.38), ey - 9.5 * Math.sin(ang + 0.38));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function shiftArrow(x1, y1, x2, y2, color) {
      if (Math.hypot(x2 - x1, y2 - y1) < 12) return;
      arrow([x1, y1], [x2, y2], color, 2.0, [], 2, 2);
    }

    // -------------------------------------------------------------------------
    // PANEL (a): COMPACT 2-LINK NETWORK (O -> {c, b} -> D, + return R)
    // -------------------------------------------------------------------------
    const lx = 56, ly = 178, lw = 440;
    ctx.font = `600 18.5px ${FONT}`;
    ctx.fillStyle = isEndog ? T.red : T.blue;
    ctx.textAlign = "center";
    ctx.fillText(
      isEndog ? "(a) Fixed closed-loop fleet K" : "(a) Two-link maritime network",
      lx + lw / 2,
      ly + 24
    );

    const O = [lx + 84,  ly + 206];
    const D = [lx + 368, ly + 206];
    const C = [lx + 226, ly + 132];
    const B = [lx + 226, ly + 278];

    // Bypass route O -> b -> D
    const bypassCol = isEndog && hasShock ? T.amber : T.teal;
    const bypassW = hasShock ? (isEndog ? 2.4 + shock * 0.8 : 2.9) : 2.1;
    arrow(O, B, bypassCol, bypassW);
    arrow(B, D, bypassCol, bypassW);

    // Chokepoint route O -> c -> D (with curved detour arc when shocked)
    if (hasShock) {
      const dxOC = C[0] - O[0], dyOC = C[1] - O[1];
      const lenOC = Math.hypot(dxOC, dyOC) || 1;
      const ux = dxOC / lenOC, uy = dyOC / lenOC;
      const sx = O[0] + ux * 23, sy = O[1] + uy * 23;
      const ex = C[0] - ux * 25, ey = C[1] - uy * 25;
      const mx = (sx + ex) / 2, my = (sy + ey) / 2;
      // Normal pointing up-left (away from chord O->C)
      const nx = uy, ny = -ux;
      const bow = (34 + 16 * shock) * Math.max(0.25, p);
      const cx = mx + nx * bow, cy = my + ny * bow;
      const detourCol = isEndog ? T.red : T.blue;

      ctx.save();
      ctx.strokeStyle = T.muted;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Disruption hazard dot on original chord
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = detourCol;
      ctx.beginPath();
      ctx.arc(mx, my, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Active longer detour arc bowing around the disruption
      ctx.globalAlpha = 1;
      ctx.strokeStyle = detourCol;
      ctx.fillStyle = detourCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();

      const ang = Math.atan2(ey - cy, ex - cx);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 9.5 * Math.cos(ang - 0.38), ey - 9.5 * Math.sin(ang - 0.38));
      ctx.lineTo(ex - 9.5 * Math.cos(ang + 0.38), ey - 9.5 * Math.sin(ang + 0.38));
      ctx.closePath();
      ctx.fill();

      const detourLbl = isEndog && Math.abs(shock - 1.0) > 0.02
        ? `+${shock.toFixed(1)}× Δd`
        : "detour (+Δd)";
      ctx.font = `600 12.5px ${FONT}`;
      const tw = ctx.measureText(detourLbl).width + 12;
      const pillX = cx - 16, pillY = cy - 15;
      ctx.fillStyle = T.bg;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.roundRect(pillX - tw / 2, pillY - 10, tw, 20, 4);
      ctx.fill();
      ctx.strokeStyle = detourCol;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = detourCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(detourLbl, pillX, pillY);
      ctx.restore();
    } else {
      arrow(O, C, T.blue, 3.6);
    }
    arrow(C, D, T.blue, 3.4);

    // Closed-loop return leg R (D -> O) on endogenous clicks
    if (isEndog) {
      ctx.save();
      ctx.strokeStyle = T.red;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(D[0], D[1] + 24);
      ctx.bezierCurveTo(D[0] - 42, ly + 416, O[0] + 42, ly + 416, O[0] + 4, O[1] + 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = T.red;
      ctx.beginPath();
      ctx.moveTo(O[0] + 3, O[1] + 23);
      ctx.lineTo(O[0] + 14, O[1] + 32);
      ctx.lineTo(O[0] + 1, O[1] + 36);
      ctx.closePath();
      ctx.fill();

      ctx.font = `500 14px ${FONT}`;
      if (stage >= 3) {
        ctx.textAlign = "right";
        ctx.fillText("Return leg R: turnaround ⇒", lx + 306, ly + 410);
        drawMathSym(ctx, lx + 314, ly + 410, "q", { sub: "R", size: 15, color: T.red, bold: true });
        ctx.textAlign = "left";
        ctx.fillText("↑", lx + 334, ly + 410);
      } else {
        ctx.textAlign = "center";
        ctx.fillText("Return leg R (vessels return home)", lx + lw / 2, ly + 410);
      }
      ctx.restore();
    }

    function node(pt, base, sub, { fill = T.bg, stroke = T.ink, text = T.ink, r = 21, dbl = false } = {}) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.1;
      ctx.stroke();
      if (dbl) {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], r - 4, 0, Math.PI * 2);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      drawMathSym(ctx, pt[0], pt[1], base, { sub, size: 17.5, color: text, align: "center", bold: true });
      ctx.restore();
    }

    node(O, "O", "", { dbl: isEndog });
    node(D, "D", "");
    node(C, "c", "", { fill: T.shadeBlue, stroke: T.blue, text: T.blue, r: 22 });
    node(B, "b", "", { fill: isEndog && hasShock ? T.shadeAmber : T.bg, stroke: bypassCol, text: bypassCol, r: 20 });

    ctx.font = `500 14px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = "right";
    ctx.fillText(isEndog ? "home hub" : "origin", O[0] - 26, O[1] - (isEndog ? 9 : 0));
    if (isEndog) {
      ctx.font = `italic 500 14px ${FONT}`;
      ctx.fillText("(K, ρ)", O[0] - 26, O[1] + 11);
    }
    ctx.font = `500 14.5px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText("dest.", D[0] + 26, D[1]);

    // Corridor labels above c and below b
    ctx.textAlign = "center";
    if (hasShock) {
      const sCol = isEndog ? T.red : T.blue;
      ctx.fillStyle = sCol;
      ctx.font = `600 14px ${FONT}`;
      ctx.fillText(isEndog ? "chokepoint c (d↑, q↑)" : "chokepoint c (d↑, q̄ flat)", C[0] + 34, C[1] - 32);
    } else {
      ctx.fillStyle = T.blue;
      ctx.font = `600 14px ${FONT}`;
      ctx.fillText("chokepoint c (preferred)", C[0], C[1] - 32);
    }

    ctx.fillStyle = bypassCol;
    ctx.font = `600 14px ${FONT}`;
    if (isEndog && hasShock) {
      ctx.fillText("bypass b (diverted + ρ↑)", B[0], B[1] + 32);
    } else if (!isEndog && hasShock) {
      ctx.fillText("bypass b (diverted, q̄ flat)", B[0], B[1] + 32);
    } else {
      ctx.fillText("longer bypass b", B[0], B[1] + 32);
    }

    // -------------------------------------------------------------------------
    // REUSABLE ANALYTIC S&D PANEL RENDERER (EXACT INTERSECTIONS FOR c AND b!)
    // -------------------------------------------------------------------------
    function drawMarketPanel({ px, py, pw, title, subtitle, titleCol, subCol, linkSub, s0, q0, mD, mS, dDemand, dSupply, shockColor }) {
      const ax0 = px + 68, ay0 = py + 374, axW = pw - 96, ayH = 290;
      const sx = (s) => ax0 + s * axW;
      const qy = (q) => ay0 - q * ayH;

      // Panel title + uncluttered mechanism subtitle above the axes
      ctx.font = `600 18.5px ${FONT}`;
      ctx.fillStyle = titleCol;
      ctx.textAlign = "center";
      ctx.fillText(title, px + pw / 2, py + 22);
      if (subtitle) {
        ctx.font = `500 13.5px ${FONT}`;
        ctx.fillStyle = subCol || T.muted;
        ctx.fillText(subtitle, px + pw / 2, py + 45);
      }

      // Axes
      ctx.strokeStyle = T.axis;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(ax0, ay0 - ayH);
      ctx.lineTo(ax0, ay0);
      ctx.lineTo(ax0 + axW, ay0);
      ctx.stroke();

      // Axis labels
      ctx.font = `600 13.5px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.textAlign = "right";
      ctx.fillText("Volume", ax0 + axW / 2 + 24, ay0 + 42);
      drawMathSym(ctx, ax0 + axW / 2 + 30, ay0 + 42, "S", { sub: linkSub, size: 14, color: T.inkSoft });

      ctx.save();
      ctx.translate(ax0 - 48, ay0 - ayH / 2 + 8);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "right";
      ctx.fillText("Freight", 26, 0);
      drawMathSym(ctx, 32, 0, "q", { sub: linkSub, size: 14, color: T.inkSoft });
      ctx.restore();

      // Helper: clip a line q = a + slope * s to [0.04..0.96] x [0.05..0.88]
      function drawClippedLine(a, slope, color, width, dash = []) {
        const pts = [];
        [0.04, 0.96].forEach((x) => {
          const y = a + slope * x;
          if (y >= 0.05 && y <= 0.88) pts.push([x, y]);
        });
        if (Math.abs(slope) > 1e-6) {
          [0.05, 0.88].forEach((y) => {
            const x = (y - a) / slope;
            if (x > 0.04 && x < 0.96) pts.push([x, y]);
          });
        }
        if (pts.length < 2) return null;
        pts.sort((u, v) => u[0] - v[0]);
        const pA = pts[0], pB = pts[pts.length - 1];
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(sx(pA[0]), qy(pA[1]));
        ctx.lineTo(sx(pB[0]), qy(pB[1]));
        ctx.stroke();
        ctx.restore();
        return { pA, pB };
      }

      // Baseline demand line: q = (q0 + mD * s0) - mD * s
      const aD0 = q0 + mD * s0;
      const d0Seg = drawClippedLine(aD0, -mD, T.blue, 2.6);

      if (!isEndog) {
        // Exogenous flat supply at q0
        ctx.strokeStyle = T.red;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(sx(0), qy(q0));
        ctx.lineTo(sx(0.95), qy(q0));
        ctx.stroke();

        // Baseline guide + E0 dot
        ctx.strokeStyle = T.faint;
        ctx.lineWidth = 1.05;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(sx(s0), qy(q0));
        ctx.lineTo(sx(s0), ay0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = T.ink;
        ctx.beginPath();
        ctx.arc(sx(s0), qy(q0), 5.0, 0, Math.PI * 2);
        ctx.fill();

        drawMathSym(ctx, ax0 - 8, qy(q0), "q̄", { sub: linkSub, size: 14.5, color: T.ink, align: "right" });
        drawMathSym(ctx, sx(0.95), qy(q0) - 13, "S", { sub: linkSub, sup: "S", size: 13.5, color: T.red, align: "right" });
        if (d0Seg) {
          drawMathSym(ctx, sx(d0Seg.pA[0]), qy(d0Seg.pA[1]) - 13, "S", { sub: linkSub, sup: "D,0", size: 13.5, color: T.blue, align: "center" });
        }

        if (!hasShock) {
          drawMathSym(ctx, sx(s0), ay0 + 18, "S", { sub: linkSub, sup: "0", size: 14, color: T.ink, align: "center" });
        } else {
          // Demand shifts by dDemand (<0 on c, >0 on b)
          const s1 = s0 + dDemand;
          const aD1 = q0 + mD * s1;
          const d1Seg = drawClippedLine(aD1, -mD, T.blue, 2.6, [6, 4]);

          ctx.strokeStyle = T.faint;
          ctx.lineWidth = 1.05;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sx(s1), qy(q0));
          ctx.lineTo(sx(s1), ay0);
          ctx.stroke();
          ctx.setLineDash([]);

          // Shift arrow
          const arrQ = 0.62;
          const xStart = (aD0 - arrQ) / mD;
          const xEnd = (aD1 - arrQ) / mD;
          shiftArrow(sx(xStart), qy(arrQ), sx(xEnd), qy(arrQ), T.blue);

          ctx.fillStyle = T.blue;
          ctx.beginPath();
          ctx.arc(sx(s1), qy(q0), 5.5, 0, Math.PI * 2);
          ctx.fill();

          // Non-colliding x-axis labels
          let x0Lbl = sx(s0), x1Lbl = sx(s1);
          if (Math.abs(x1Lbl - x0Lbl) < 28) {
            const dir = x1Lbl >= x0Lbl ? 1 : -1;
            const mid = (x0Lbl + x1Lbl) / 2;
            x0Lbl = mid - dir * 15;
            x1Lbl = mid + dir * 15;
          }
          drawMathSym(ctx, x0Lbl, ay0 + 18, "S", { sub: linkSub, sup: "0", size: 14, color: T.ink, align: "center" });
          drawMathSym(ctx, x1Lbl, ay0 + 18, "S", { sub: linkSub, sup: "PE", size: 14, color: T.blue, align: "center" });
          if (d1Seg) {
            drawMathSym(ctx, sx(d1Seg.pA[0]), qy(d1Seg.pA[1]) - 13, "S", { sub: linkSub, sup: "D,1", size: 13.5, color: T.blue, align: "center" });
          }
        }
      } else {
        // Endogenous upward-sloping supply: q = (q0 - mS * s0) + mS * s
        const aS0 = q0 - mS * s0;
        const s0Seg = drawClippedLine(aS0, mS, T.red, 2.7);

        // Baseline guides + E0 dot
        ctx.strokeStyle = T.faint;
        ctx.lineWidth = 1.05;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax0, qy(q0));
        ctx.lineTo(sx(s0), qy(q0));
        ctx.lineTo(sx(s0), ay0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = T.ink;
        ctx.beginPath();
        ctx.arc(sx(s0), qy(q0), 5.0, 0, Math.PI * 2);
        ctx.fill();

        drawMathSym(ctx, ax0 - 8, qy(q0), "q", { sub: linkSub, sup: "0", size: 14, color: T.ink, align: "right" });
        if (d0Seg) {
          drawMathSym(ctx, sx(d0Seg.pA[0]), qy(d0Seg.pA[1]) - 13, "S", { sub: linkSub, sup: "D,0", size: 13.5, color: T.blue, align: "center" });
        }
        if (s0Seg) {
          drawMathSym(ctx, sx(s0Seg.pB[0]) - 2, qy(s0Seg.pB[1]) - 12, "S", { sub: linkSub, sup: "S,0", size: 13.5, color: T.red, align: "right" });
        }

        if (!hasShock) {
          drawMathSym(ctx, sx(s0), ay0 + 18, "S", { sub: linkSub, sup: "0", size: 14, color: T.ink, align: "center" });
        } else {
          // Exact analytic post-shock intersection
          const aD1 = q0 + mD * (s0 + dDemand);
          const aS1 = q0 - mS * (s0 + dSupply);
          const s1 = (aD1 - aS1) / (mD + mS);
          const q1 = aS1 + mS * s1;

          // Subtle excess-demand wedge at q0
          const sDAtQ0 = s0 + dDemand;
          const sSAtQ0 = s0 + dSupply;
          ctx.save();
          ctx.fillStyle = shockColor === T.amber ? T.shadeAmber : T.shadeRed;
          ctx.beginPath();
          ctx.moveTo(sx(sSAtQ0), qy(q0));
          ctx.lineTo(sx(s1), qy(q1));
          ctx.lineTo(sx(sDAtQ0), qy(q0));
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Shifted demand & supply lines
          const d1Seg = drawClippedLine(aD1, -mD, T.blue, 2.5, [6, 4]);
          const s1Seg = drawClippedLine(aS1, mS, shockColor, 2.7, [6, 4]);

          // Horizontal shift arrows
          const arrQD = 0.72;
          shiftArrow(sx((aD0 - arrQD) / mD), qy(arrQD), sx((aD1 - arrQD) / mD), qy(arrQD), T.blue);
          const arrQS = Math.min(0.45, q0 + 0.12);
          shiftArrow(sx((arrQS - aS0) / mS), qy(arrQS), sx((arrQS - aS1) / mS), qy(arrQS), shockColor);

          // Guides to new equilibrium (s1, q1)
          ctx.save();
          ctx.strokeStyle = shockColor;
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 1.05;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(ax0, qy(q1));
          ctx.lineTo(sx(s1), qy(q1));
          ctx.lineTo(sx(s1), ay0);
          ctx.stroke();
          ctx.restore();

          // Vertical price jump arrow on y-axis
          if (q1 - q0 > 0.06) {
            shiftArrow(ax0 + 10, qy(q0) - 2, ax0 + 10, qy(q1) + 4, shockColor);
          }

          // New equilibrium dot E1
          ctx.fillStyle = shockColor;
          ctx.beginPath();
          ctx.arc(sx(s1), qy(q1), 5.8, 0, Math.PI * 2);
          ctx.fill();

          drawMathSym(ctx, ax0 - 8, qy(q1), "q", { sub: linkSub, sup: "1", size: 14.5, color: shockColor, align: "right", bold: true });

          // Non-colliding x-axis labels S^0 and S^1
          let x0Lbl = sx(s0), x1Lbl = sx(s1);
          if (Math.abs(x1Lbl - x0Lbl) < 28) {
            const dir = x1Lbl >= x0Lbl ? 1 : -1;
            const mid = (x0Lbl + x1Lbl) / 2;
            x0Lbl = mid - dir * 15;
            x1Lbl = mid + dir * 15;
          }
          drawMathSym(ctx, x0Lbl, ay0 + 18, "S", { sub: linkSub, sup: "0", size: 14, color: T.ink, align: "center" });
          drawMathSym(ctx, x1Lbl, ay0 + 18, "S", { sub: linkSub, sup: "1", size: 14, color: shockColor, align: "center", bold: true });

          if (d1Seg) {
            drawMathSym(ctx, sx(d1Seg.pA[0]), qy(d1Seg.pA[1]) - 13, "S", { sub: linkSub, sup: "D,1", size: 13.5, color: T.blue, align: "center" });
          }
          if (s1Seg) {
            drawMathSym(ctx, sx(s1Seg.pB[0]) - 2, qy(s1Seg.pB[1]) - 12, "S", { sub: linkSub, sup: "S,1", size: 13.5, color: shockColor, align: "right" });
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // PANEL (b): CHOKEPOINT c  &  PANEL (c): BYPASS b
    // -------------------------------------------------------------------------
    drawMarketPanel({
      px: 526,
      py: 178,
      pw: 492,
      title: isEndog && hasShock ? "(b) Chokepoint c: supply squeeze" : "(b) Chokepoint c freight market",
      subtitle: !isEndog
        ? (hasShock ? "Detour shifts demand left; freight stays flat" : "Flat exogenous supply (dq = 0)")
        : (hasShock ? "Supply contracts faster than demand ⇒ q↑" : "Upward-sloping supply (shared fixed fleet K)"),
      titleCol: isEndog ? T.red : T.blue,
      subCol: isEndog ? T.red : (hasShock ? T.blue : T.muted),
      linkSub: "c",
      s0: 0.70,
      q0: 0.28,
      mD: 3.1,
      mS: 1.35,
      dDemand: -0.14 * shock * p,
      dSupply: -0.38 * shock * p,
      shockColor: T.red,
    });

    drawMarketPanel({
      px: 1052,
      py: 178,
      pw: 492,
      title: isEndog && hasShock ? "(c) Bypass b: diversion + shared rent" : "(c) Bypass b freight market",
      subtitle: !isEndog
        ? (hasShock ? "Diverted cargo shifts demand right; freight flat" : "Flat exogenous supply (dq = 0)")
        : (hasShock ? "Diversion + higher rent ρ↑ squeeze bypass ⇒ q↑" : "Upward-sloping supply (shared fixed fleet K)"),
      titleCol: isEndog && hasShock ? T.amber : T.teal,
      subCol: isEndog && hasShock ? T.amber : (hasShock ? T.blue : (isEndog ? T.red : T.muted)),
      linkSub: "b",
      s0: 0.48,
      q0: 0.28,
      mD: 2.7,
      mS: 1.15,
      dDemand: +0.20 * shock * p,
      dSupply: -0.12 * shock * p,
      shockColor: T.amber,
    });

    ctx.restore();
  }


  /* ==========================================================================
     UNIFIED PERSISTENT EQUILIBRIUM CHART FOR MECHANISM (1/2) (#18)
     One anchored supply-demand diagram across 3 assumptions + live right-hand
     assumptions checklist & global welfare multiplier ladder.
     ========================================================================== */
  function drawMechanismEqScene(api, state, meta) {
    const { ctx, theme: T } = api;
    const stage = state.mechStage || 3;
    const easeOut = (t) => {
      const u = Math.max(0, Math.min(1, t));
      return 1 - Math.pow(1 - u, 3);
    };
    const prog = easeOut(meta.progress);

    ctx.save();
    api.resetScreen();

    const shadeAmber = T.isDark ? "rgba(251, 191, 36, 0.16)" : "rgba(180, 83, 9, 0.12)";
    const pillBg = T.isDark ? "rgba(30, 41, 59, 0.88)" : "rgba(248, 250, 252, 0.94)";

    function drawArrow(a, b, color, width = 2.0, dash = []) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 6) return;
      const ux = dx / len, uy = dy / len;
      const head = 8.5;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0] - ux * (head - 1.5), b[1] - uy * (head - 1.5));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(b[0], b[1]);
      ctx.lineTo(b[0] - ux * head - uy * 4.2, b[1] - uy * head + ux * 4.2);
      ctx.lineTo(b[0] - ux * head + uy * 4.2, b[1] - uy * head - ux * 4.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // LEFT HERO PANEL: Single anchored equilibrium chart (x = 56..1000)
    // ------------------------------------------------------------------------
    const ax0 = 158, ay0 = 566, ax1 = 948, ay1 = 176;
    const titleText =
      stage === 1
        ? "(a) Equilibrium under fixed ocean freight (A&A)"
        : stage === 2
        ? "(a) Equilibrium under local 1-leg fleet (outside fleets fixed)"
        : "(a) Equilibrium under shared global fleets & multi-stop loops (FLW)";
    const titleCol = stage === 1 ? T.teal : stage === 2 ? T.blue : T.red;

    ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
    ctx.fillStyle = titleCol;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(titleText, (ax0 + ax1) / 2, 152);

    // Anchored steep demand curve D passing through E0 = (610, 488)
    const x0 = 610, y0 = 488;
    const xD = (y) => x0 - 0.36 * (y0 - y);
    const sSlope = 0.32; // upward supply slope: y = yEq - sSlope * (x - xEq)

    // 1. Shaded left-axis bands (drawn underneath axes & curves)
    if (stage === 1) {
      const yK1 = y0 - 56 * prog;
      ctx.fillStyle = T.shadeTeal;
      ctx.fillRect(ax0, yK1, x0 - ax0, y0 - yK1);
      if (prog > 0.35) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (prog - 0.35) / 0.45);
        ctx.fillStyle = T.teal;
        ctx.font = `700 14.5px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Envelope loss (direct detour)", (ax0 + x0) / 2 - 22, (yK1 + y0) / 2);
        ctx.restore();
      }
    } else if (stage === 2) {
      const y1 = y0 - 62 * prog;
      const bandW = 266;
      ctx.fillStyle = T.shadeBlue;
      ctx.fillRect(ax0, y1, bandW, y0 - y1);
      if (prog > 0.3) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (prog - 0.3) / 0.45);
        ctx.fillStyle = T.blue;
        ctx.font = `700 14.5px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Local freight (Round 0)", ax0 + bandW / 2, (y1 + y0) / 2);
        ctx.restore();
      }
    } else {
      const p1 = easeOut(Math.min(1, meta.progress / 0.55));
      const p2 = easeOut(Math.max(0, Math.min(1, (meta.progress - 0.32) / 0.68)));
      const y1 = 426;
      const yR2 = y1 - 122 * p1; // -> 304
      const yStar = 304 - 76 * p2; // -> 228
      const bandW = 266;

      // Local band
      ctx.fillStyle = T.shadeBlue;
      ctx.fillRect(ax0, y1, bandW, y0 - y1);
      ctx.fillStyle = T.blue;
      ctx.font = `700 14px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Local freight (Round 0)", ax0 + bandW / 2, (y1 + y0) / 2);

      // + Shared-fleet ripples band
      if (p1 > 0.08) {
        ctx.fillStyle = shadeAmber;
        ctx.fillRect(ax0, yR2, bandW, y1 - yR2);
        ctx.save();
        ctx.globalAlpha = Math.min(1, p1 * 1.4);
        ctx.fillStyle = T.amber;
        ctx.font = `700 14.5px ${FONT}`;
        ctx.fillText("+ Shared-fleet ripples", ax0 + bandW / 2, (yR2 + y1) / 2 - 9);
        ctx.font = `500 12.5px ${FONT}`;
        ctx.fillText("global rental ρₕ ↑ across oceans", ax0 + bandW / 2, (yR2 + y1) / 2 + 11);
        ctx.restore();
      }

      // + Multi-stop loops band
      if (p2 > 0.08) {
        ctx.fillStyle = T.shadeRed;
        ctx.fillRect(ax0, yStar, bandW, 304 - yStar);
        ctx.save();
        ctx.globalAlpha = Math.min(1, p2 * 1.4);
        ctx.fillStyle = T.red;
        ctx.font = `700 14.5px ${FONT}`;
        ctx.fillText("+ Multi-stop loops", ax0 + bandW / 2, (yStar + 304) / 2 - 9);
        ctx.font = `500 12.5px ${FONT}`;
        ctx.fillText("round-trip turnaround delays", ax0 + bandW / 2, (yStar + 304) / 2 + 11);
        ctx.restore();
      }
    }

    // 2. Clean L-shaped axes with subtle arrowheads
    drawArrow([ax0, ay0], [ax0, ay1 - 4], T.axis, 1.6);
    drawArrow([ax0, ay0], [ax1 + 4, ay0], T.axis, 1.6);

    // Axis titles
    ctx.save();
    ctx.translate(82, (ay0 + ay1) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = `600 14.5px ${FONT}`;
    ctx.fillStyle = T.inkSoft;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    if (stage === 1) {
      ctx.fillText("Shipping cost", 42, 0);
      drawMathSym(ctx, 49, 0, "κ", { sub: "e", size: 15.5, color: T.inkSoft });
    } else {
      ctx.fillText("Freight rate", 36, 0);
      drawMathSym(ctx, 43, 0, "q", { sub: "e", size: 15.5, color: T.inkSoft });
    }
    ctx.restore();

    ctx.font = `600 14.5px ${FONT}`;
    ctx.fillStyle = T.inkSoft;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("Shipping volume on disrupted lane", (ax0 + ax1) / 2 + 108, ay0 + 46);
    drawMathSym(ctx, (ax0 + ax1) / 2 + 115, ay0 + 46, "S", { sub: "e", size: 15.5, color: T.inkSoft });

    // Baseline dotted projections for E0 = (x0, y0)
    ctx.strokeStyle = T.faint;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax0, y0); ctx.lineTo(x0, y0);
    ctx.moveTo(x0, y0); ctx.lineTo(x0, ay0);
    ctx.stroke();
    ctx.setLineDash([]);

    drawMathSym(ctx, ax0 - 12, y0, stage === 1 ? "κ" : "q", { sub: "0", size: 15.5, color: T.inkSoft, align: "right" });
    drawMathSym(ctx, x0, ay0 + 20, "S", { sub: "0", size: 15.5, color: T.inkSoft, align: "center" });

    // 3. Stage-specific supply curves & shift arrows
    if (stage === 1) {
      const yK1 = y0 - 56 * prog;
      const xK1 = xD(yK1);

      // Baseline flat cost line κ0
      ctx.strokeStyle = T.inkSoft;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ax0, y0); ctx.lineTo(902, y0); ctx.stroke();
      ctx.font = `500 13.5px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("Baseline cost κ₀ (fixed freight q̄)", 900, y0 + 8);

      // Shifted flat cost line κ1 (teal)
      ctx.strokeStyle = T.teal;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(ax0, yK1); ctx.lineTo(902, yK1); ctx.stroke();
      drawMathSym(ctx, ax0 - 12, yK1, "κ", { sub: "1", size: 15.5, color: T.teal, align: "right", bold: true });
      ctx.font = `600 13.5px ${FONT}`;
      ctx.fillStyle = T.teal;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("κ₁ = κ₀ + direct detour", 900, yK1 - 7);

      // Upward detour arrow (left of relief zone — zero overlap!)
      if (prog > 0.25) {
        drawArrow([642, y0 - 3], [642, yK1 + 3], T.teal, 2.2);
        ctx.font = `600 13px ${FONT}`;
        ctx.fillStyle = T.teal;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("+ detour", 650, (y0 + yK1) / 2);
      }

      // Dashed port queue relief line below κ1 (starts clear of + detour)
      if (prog > 0.45) {
        const aRel = Math.min(1, (prog - 0.45) / 0.45);
        const yRel = yK1 + 25;
        ctx.save();
        ctx.globalAlpha = aRel;
        ctx.strokeStyle = T.teal;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.moveTo(732, yRel); ctx.lineTo(902, yRel); ctx.stroke();
        ctx.setLineDash([]);
        drawArrow([788, yK1 + 3], [788, yRel - 2], T.teal, 2.0);
        ctx.font = `600 13px ${FONT}`;
        ctx.fillStyle = T.teal;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("− port relief", 798, (yK1 + yRel) / 2);
        ctx.restore();
      }

      // Open-space crisp assumption note
      ctx.save();
      ctx.fillStyle = pillBg;
      ctx.strokeStyle = T.gridLine;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(606, 224, 306, 62, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 14.5px ${FONT}`;
      ctx.fillStyle = T.teal;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("Fixed ocean freight (dq = 0)", 622, 236);
      ctx.font = `400 13px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText("Lower volume eases port queues → 0.53–0.60×", 622, 258);
      ctx.restore();

      // Steep Demand curve D (drawn on top of bands/lines)
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(xD(186), 186); ctx.lineTo(xD(548), 548); ctx.stroke();

      // Equilibrium dots E0 & E1^PE
      ctx.fillStyle = T.inkSoft;
      ctx.beginPath(); ctx.arc(x0, y0, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = T.strokeContrast; ctx.lineWidth = 1.6; ctx.stroke();
      drawMathSym(ctx, x0 + 14, y0 + 16, "E", { sub: "0", size: 15, color: T.inkSoft, bold: true });

      ctx.fillStyle = T.teal;
      ctx.beginPath(); ctx.arc(xK1, yK1, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = T.strokeContrast; ctx.lineWidth = 1.8; ctx.stroke();
      drawMathSym(ctx, xK1 - 16, yK1 - 15, "E", { sub: "1", sup: "PE", size: 15, color: T.teal, align: "right", bold: true });

      api.addHitScreenCircle([xK1, yK1], 14, "<b>Fixed freight equilibrium (A&amp;A)</b>Freight rate fixed (dq = 0); direct sailing detour partially offset by lower port congestion → <strong>0.53–0.60×</strong> direct exposure.");
    } else if (stage === 2) {
      const y1 = y0 - 62 * prog;
      const x1 = xD(y1);
      const yS0 = (x) => y0 - sSlope * (x - x0);
      const yS1 = (x) => y1 - sSlope * (x - x1);

      // Baseline upward-sloping supply S0
      ctx.strokeStyle = T.inkSoft;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(436, yS0(436)); ctx.lineTo(868, yS0(868)); ctx.stroke();
      drawMathSym(ctx, 876, yS0(868), "S", { sub: "0", size: 15.5, color: T.inkSoft, bold: true });
      ctx.font = `400 13px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("elastic local supply", 872, yS0(868) + 40);

      // Shifted blue local supply S1
      ctx.strokeStyle = T.blue;
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(432, yS1(432)); ctx.lineTo(852, yS1(852)); ctx.stroke();
      drawMathSym(ctx, 860, yS1(852), "S", { sub: "1", size: 15.5, color: T.blue, bold: true });

      // Dashed horizontal guide to q1 & vertical drop to S1
      ctx.strokeStyle = T.blue;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax0, y1); ctx.lineTo(x1, y1);
      ctx.moveTo(x1, y1); ctx.lineTo(x1, ay0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      drawMathSym(ctx, ax0 - 12, y1, "q", { sub: "1", size: 15.5, color: T.blue, align: "right", bold: true });
      drawMathSym(ctx, x1, ay0 + 20, "S", { sub: "1", size: 15.5, color: T.blue, align: "center", bold: true });

      // Leftward shock arrow from S0 to S1 at y1
      const xS0AtY1 = x0 + (y0 - y1) / sSlope;
      if (prog > 0.2 && xS0AtY1 - x1 > 28) {
        drawArrow([Math.min(840, xS0AtY1 - 6), y1], [x1 + 14, y1], T.blue, 2.2);
        ctx.font = `700 13.5px ${FONT}`;
        ctx.fillStyle = T.blue;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText("detour shock", (Math.min(840, xS0AtY1 - 6) + x1 + 14) / 2, y1 - 6);
      }

      // Open-space crisp assumption note
      ctx.save();
      ctx.fillStyle = pillBg;
      ctx.strokeStyle = T.gridLine;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(606, 224, 306, 62, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 14.5px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("Stops locally (outside fleets fixed)", 622, 236);
      ctx.font = `400 13px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText("Global rental ρₕ = 1; other oceans stay insulated", 622, 258);
      ctx.restore();

      // Steep Demand curve D
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(xD(186), 186); ctx.lineTo(xD(548), 548); ctx.stroke();

      // Equilibrium dots E0 & E1
      ctx.fillStyle = T.inkSoft;
      ctx.beginPath(); ctx.arc(x0, y0, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = T.strokeContrast; ctx.lineWidth = 1.6; ctx.stroke();
      drawMathSym(ctx, x0 + 14, y0 + 16, "E", { sub: "0", size: 15, color: T.inkSoft, bold: true });

      ctx.fillStyle = T.blue;
      ctx.beginPath(); ctx.arc(x1, y1, 6.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = T.strokeContrast; ctx.lineWidth = 1.8; ctx.stroke();
      drawMathSym(ctx, x1 - 16, y1 - 14, "E", { sub: "1", size: 15.5, color: T.blue, align: "right", bold: true });

      api.addHitScreenCircle([x1, y1], 14, "<b>Local 1-leg fleet equilibrium</b>Freight rises locally on the disrupted lane (q₀ → q₁), while fixed external fleet rentals (ρₕ = 1) keep unaffected oceans insulated → <strong>0.68–0.70×</strong>.");
    } else {
      const p1 = easeOut(Math.min(1, meta.progress / 0.55));
      const p2 = easeOut(Math.max(0, Math.min(1, (meta.progress - 0.32) / 0.68)));
      const y1 = 426, x1 = xD(y1);
      const yR1 = y1 - 68 * p1, xR1 = xD(yR1);      // -> 358
      const yR2 = y1 - 122 * p1, xR2 = xD(yR2);     // -> 304
      const yStar = 304 - 76 * p2, xStar = xD(yStar); // -> 228

      const yLine = (x, xe, ye) => ye - sSlope * (x - xe);

      // Base S0 (slate) & Local S1 (blue) anchored from Stage 2
      ctx.strokeStyle = T.inkSoft;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(436, yLine(436, x0, y0)); ctx.lineTo(766, yLine(766, x0, y0)); ctx.stroke();
      drawMathSym(ctx, 774, yLine(766, x0, y0) + 10, "S", { sub: "0", size: 15, color: T.inkSoft, bold: true });

      ctx.strokeStyle = T.blue;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(432, yLine(432, x1, y1)); ctx.lineTo(754, yLine(754, x1, y1)); ctx.stroke();
      drawArrow([762, y1], [x1 + 13, y1], T.blue, 2.0);
      ctx.font = `700 13px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("local shock", 772, y1 - 2);

      // Dashed guide for q1
      ctx.strokeStyle = T.blue;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ax0, y1); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      drawMathSym(ctx, ax0 - 12, y1, "q", { sub: "1", size: 15, color: T.blue, align: "right", bold: true });

      // Round 1 & Round 2... (Shared-fleet ripples, amber)
      if (p1 > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, p1 * 1.4);
        ctx.strokeStyle = T.amber;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(432, yLine(432, xR1, yR1)); ctx.lineTo(696, yLine(696, xR1, yR1)); ctx.stroke();
        drawArrow([754, yR1], [xR1 + 13, yR1], T.amber, 2.0);
        ctx.font = `700 13px ${FONT}`;
        ctx.fillStyle = T.amber;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("round 1 (ρₕ ↑)", 764, yR1);

        ctx.strokeStyle = T.amber;
        ctx.lineWidth = 2.3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(432, yLine(432, xR2, yR2)); ctx.lineTo(718, yLine(718, xR2, yR2)); ctx.stroke();
        ctx.setLineDash([]);
        drawArrow([730, yR2], [xR2 + 13, yR2], T.amber, 2.0);
        ctx.fillText("round 2…", 740, yR2);

        ctx.strokeStyle = T.amber;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(ax0, yR2); ctx.lineTo(xR2, yR2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Final full-GE multi-stop loop shift S* (crimson)
      if (p2 > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, p2 * 1.4);
        ctx.strokeStyle = T.red;
        ctx.lineWidth = 3.1;
        ctx.beginPath(); ctx.moveTo(432, yLine(432, xStar, yStar)); ctx.lineTo(662, yLine(662, xStar, yStar)); ctx.stroke();
        drawMathSym(ctx, 670, yLine(662, xStar, yStar), "S", { sup: "*", size: 16, color: T.red, bold: true });

        drawArrow([704, yStar], [xStar + 14, yStar], T.red, 2.2);
        ctx.font = `700 13.5px ${FONT}`;
        ctx.fillStyle = T.red;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("+ multi-stop loops", 712, yStar);

        // Dashed projections to q* and S*
        ctx.strokeStyle = T.red;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ax0, yStar); ctx.lineTo(xStar, yStar);
        ctx.moveTo(xStar, yStar); ctx.lineTo(xStar, ay0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        drawMathSym(ctx, ax0 - 12, yStar, "q", { sup: "*", size: 16, color: T.red, align: "right", bold: true });
        drawMathSym(ctx, xStar, ay0 + 20, "S", { sup: "*", size: 15.5, color: T.red, align: "center", bold: true });
        ctx.restore();
      }

      // Steep Demand curve D (drawn cleanly on top)
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(xD(186), 186); ctx.lineTo(xD(548), 548); ctx.stroke();

      // All progression dots along D
      [
        { x: x0, y: y0, r: 5.2, col: T.inkSoft },
        { x: x1, y: y1, r: 5.2, col: T.blue },
        ...(p1 > 0.1 ? [{ x: xR1, y: yR1, r: 4.8, col: T.amber }, { x: xR2, y: yR2, r: 4.8, col: T.amber }] : []),
        ...(p2 > 0.1 ? [{ x: xStar, y: yStar, r: 6.8, col: T.red }] : []),
      ].forEach((pt) => {
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = T.strokeContrast; ctx.lineWidth = 1.6; ctx.stroke();
      });

      drawMathSym(ctx, x0 + 14, y0 + 16, "E", { sub: "0", size: 15, color: T.inkSoft, bold: true });
      if (p2 > 0.25) {
        drawMathSym(ctx, xStar - 16, yStar - 6, "E", { sup: "*", size: 16, color: T.red, align: "right", bold: true });
        api.addHitScreenCircle([xStar, yStar], 15, "<b>Full multi-stop GE equilibrium (FLW)</b>Shared global vessel rentals (ρₕ ↑) and multi-stop loop delays amplify the freight jump across steep cargo demand → <strong>4.3–6.1×</strong> direct exposure worldwide.");
      }
    }

    // Anchored Demand curve annotation (always crisp above q*, zero overlap!)
    ctx.font = `700 15px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("Steep cargo demand D", xD(186) - 14, 178);
    ctx.font = `400 13px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.fillText("freight = 4% of value (εᴅ ≪ 1)", xD(186) - 14, 197);

    // ------------------------------------------------------------------------
    // RIGHT COMPANION PANEL: Active assumptions + global welfare multiplier
    // ------------------------------------------------------------------------
    ctx.strokeStyle = T.gridLine;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(1018, 166); ctx.lineTo(1018, 608); ctx.stroke();

    const rx0 = 1042, rx1 = 1520, rMid = (rx0 + rx1) / 2;

    ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
    ctx.fillStyle = T.blue;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("(b) Assumptions & welfare multiplier", rMid, 152);

    const aRows = [
      {
        label: "Endogenous freight",
        sym: { base: "q", sub: "e" },
        status: stage === 1 ? "— Fixed (dq = 0)" : stage === 2 ? "✓ Local lane only" : "✓ Global clearing",
        col: stage === 1 ? T.muted : stage === 2 ? T.blue : T.red,
        active: stage >= 2,
      },
      {
        label: "Shared global fleet",
        sym: { base: "ρ", sub: "h" },
        status: stage < 3 ? "— Fixed (ρₕ = 1)" : "✓ Clears worldwide",
        col: stage < 3 ? T.muted : T.amber,
        active: stage >= 3,
      },
      {
        label: "Multi-stop vessel loops",
        sym: null,
        status: stage < 3 ? "— Off (single-leg)" : "✓ Round-trip delays",
        col: stage < 3 ? T.muted : T.red,
        active: stage >= 3,
      },
    ];

    aRows.forEach((row, idx) => {
      const ry = 198 + idx * 48;
      if (idx > 0) {
        ctx.strokeStyle = T.gridLine;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(rx0, ry - 24); ctx.lineTo(rx1, ry - 24); ctx.stroke();
      }
      ctx.font = `${row.active ? "600" : "500"} 14.5px ${FONT}`;
      ctx.fillStyle = row.active ? T.ink : T.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(row.label, rx0, ry);
      if (row.sym) {
        const lw = ctx.measureText(row.label).width;
        drawMathSym(ctx, rx0 + lw + 7, ry, row.sym.base, { sub: row.sym.sub, size: 14.5, color: row.active ? T.ink : T.muted, bold: row.active });
      }

      ctx.font = `${row.active ? "700" : "500"} 14px ${FONT}`;
      ctx.fillStyle = row.col;
      ctx.textAlign = "right";
      ctx.fillText(row.status, rx1, ry);
    });

    // Bottom sub-block: Shared-scale Tufte Welfare Multiplier Bars (0x to 6.5x)
    const mTop = 356;
    ctx.strokeStyle = T.gridLine;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(rx0, mTop - 18); ctx.lineTo(rx1, mTop - 18); ctx.stroke();

    ctx.font = `600 15px ${FONT}`;
    ctx.fillStyle = T.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Implied global welfare loss / direct exposure", rx0, mTop);
    ctx.font = `400 12.5px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.fillText("Major chokepoint closures (shared scale)", rx0, mTop + 21);

    const bx0 = rx0, bw = 352, maxMult = 6.5;
    const toBX = (v) => bx0 + (v / maxMult) * bw;
    const barsTop = 416, barsBot = 584;
    const x1x = toBX(1.0);

    const mBars = [
      { id: 1, title: "1. Fixed freight (A&A)",        lo: 0.53, hi: 0.60, mid: 0.57, lbl: "0.53–0.60×", col: T.teal },
      { id: 2, title: "2. Local 1-leg fleet",          lo: 0.68, hi: 0.70, mid: 0.69, lbl: "0.68–0.70×", col: T.blue },
      { id: 3, title: "3. Shared fleets & loops (FLW)",lo: 4.3,  hi: 6.1,  mid: 5.2,  lbl: "4.3–6.1×",   col: T.red  },
    ];

    mBars.forEach((mb, i) => {
      const yLbl = barsTop + i * 56;
      const yBar = yLbl + 20;
      const barH = 18;
      const isCur = stage === mb.id;
      const isRevealed = stage >= mb.id;
      const alpha = isCur ? 1.0 : isRevealed ? 0.56 : 0.16;
      const animFrac = isCur ? prog : isRevealed ? 1 : 1;

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.font = `${isCur ? "700" : "500"} 13.5px ${FONT}`;
      ctx.fillStyle = isCur ? mb.col : T.inkSoft;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(mb.title, bx0, yLbl);

      // Light track
      ctx.fillStyle = T.isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.06)";
      ctx.fillRect(bx0, yBar, bw, barH);

      // Filled bar to midpoint + translucent range whisker up to hi
      const curMid = mb.mid * animFrac;
      const curHi = mb.hi * animFrac;
      ctx.fillStyle = mb.col;
      ctx.fillRect(bx0, yBar, Math.max(3, toBX(curMid) - bx0), barH);
      if (mb.hi - mb.lo > 0.2) {
        ctx.globalAlpha = alpha * 0.34;
        ctx.fillRect(toBX(mb.lo * animFrac), yBar, Math.max(2, toBX(curHi) - toBX(mb.lo * animFrac)), barH);
        ctx.globalAlpha = alpha;
      }

      // Value label on right
      ctx.font = `${isCur ? "700" : "600"} 14px ${FONT}`;
      ctx.fillStyle = isCur ? mb.col : T.inkSoft;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(mb.lbl, bx0 + bw + 12, yBar + barH / 2);

      ctx.restore();

      // Clean 1x reference dash strictly across bar track (never crosses row title text!)
      ctx.strokeStyle = T.muted;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x1x, yBar - 3);
      ctx.lineTo(x1x, yBar + barH + (i === mBars.length - 1 ? 10 : 4));
      ctx.stroke();
      ctx.setLineDash([]);

      api.addHitRect(
        [rx0, yLbl, rx1 - rx0, 48],
        `<b>${mb.title}</b>Implied global welfare loss: <strong>${mb.lbl}</strong> direct exposure.`
      );
    });

    ctx.font = `600 12px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("1× (direct)", x1x, barsBot + 4);

    ctx.restore();
  }

  /* ==========================================================================
     FULL-WIDTH DUAL EXPOSURE MAPS (#7: U.S. vs China / Ratio / Germany & Japan)
     Publication-grade Robinson globe projection, 9-tier ribbon-glow sea lanes,
     real country-specific port trade bubbles, and exact China/U.S. log-ratio.
     ========================================================================== */
  const ROB_X = [
    1.0000, 0.9986, 0.9954, 0.9900, 0.9822, 0.9730, 0.9600, 0.9427, 0.9216,
    0.8962, 0.8679, 0.8350, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322,
  ];
  const ROB_Y = [
    0.0000, 0.0620, 0.1240, 0.1860, 0.2480, 0.3100, 0.3720, 0.4340, 0.4958,
    0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1.0000,
  ];
  const ROB_LAT_MIN = -58;
  const ROB_LAT_MAX = 74;

  function robProject(lon, lat) {
    const clat = Math.max(-89.5, Math.min(89.5, lat));
    const alat = Math.abs(clat);
    const i = Math.min(17, Math.floor(alat / 5));
    const f = (alat - i * 5) / 5;
    const rx = ROB_X[i] + (ROB_X[i + 1] - ROB_X[i]) * f;
    const ry = ROB_Y[i] + (ROB_Y[i + 1] - ROB_Y[i]) * f;
    const x = 0.8487 * ((lon * Math.PI) / 180) * rx;
    const y = -1.3523 * ry * (clat < 0 ? -1 : 1);
    return [x, y];
  }

  let robCache = null;

  function ensureRobCache() {
    if (robCache) return robCache;
    const rm = window.REAL_MARITIME;
    if (!rm || !rm.T || !rm.E) return null;

    // 1. Clipped Robinson globe outline (-58°S to +74°N, matching TeX exposure maps)
    const outline = new Path2D();
    for (let la = ROB_LAT_MIN; la <= ROB_LAT_MAX; la += 2) {
      const [x, y] = robProject(-180, la);
      if (la === ROB_LAT_MIN) outline.moveTo(x, y);
      else outline.lineTo(x, y);
    }
    for (let lo = -180; lo <= 180; lo += 10) {
      const [x, y] = robProject(lo, ROB_LAT_MAX);
      outline.lineTo(x, y);
    }
    for (let la = ROB_LAT_MAX; la >= ROB_LAT_MIN; la -= 2) {
      const [x, y] = robProject(180, la);
      outline.lineTo(x, y);
    }
    for (let lo = 180; lo >= -180; lo -= 10) {
      const [x, y] = robProject(lo, ROB_LAT_MIN);
      outline.lineTo(x, y);
    }
    outline.closePath();

    const [, yTop] = robProject(0, ROB_LAT_MAX);
    const [, yBot] = robProject(0, ROB_LAT_MIN);
    const [xMin] = robProject(-180, 0);
    const [xMax] = robProject(180, 0);

    // 2. Subtle curved graticule (parallels at -30, 0, 30, 60; meridians every 60°)
    const graticule = new Path2D();
    [-30, 0, 30, 60].forEach((la) => {
      for (let lo = -180; lo <= 180; lo += 6) {
        const [x, y] = robProject(lo, la);
        if (lo === -180) graticule.moveTo(x, y);
        else graticule.lineTo(x, y);
      }
    });
    [-120, -60, 0, 60, 120].forEach((lo) => {
      for (let la = ROB_LAT_MIN; la <= ROB_LAT_MAX; la += 4) {
        const [x, y] = robProject(lo, la);
        if (la === ROB_LAT_MIN) graticule.moveTo(x, y);
        else graticule.lineTo(x, y);
      }
    });

    // 3. Project all world country polygons + home-country highlight masks + per-country Robinson paths
    const landAll = new Path2D();
    const robCountries = [];
    const homePaths = { us: new Path2D(), cn: new Path2D(), de: new Path2D(), jp: new Path2D() };
    const idToKey = { USA: "us", CHN: "cn", DEU: "de", JPN: "jp" };
    (window.WORLD_LAND || []).forEach((c) => {
      const hk = idToKey[c.id] || null;
      const cPaths = [];
      (c.rings || []).forEach((ring) => {
        if (!ring || ring.length < 3) return;
        const cp = new Path2D();
        let prevLon = ring[0][0];
        const [x0, y0] = robProject(ring[0][0], ring[0][1]);
        landAll.moveTo(x0, y0);
        cp.moveTo(x0, y0);
        if (hk) homePaths[hk].moveTo(x0, y0);
        for (let i = 1; i < ring.length; i++) {
          const lo = ring[i][0];
          const la = ring[i][1];
          const [x, y] = robProject(lo, la);
          if (Math.abs(lo - prevLon) > 180) {
            landAll.moveTo(x, y);
            cp.moveTo(x, y);
            if (hk) homePaths[hk].moveTo(x, y);
          } else {
            landAll.lineTo(x, y);
            cp.lineTo(x, y);
            if (hk) homePaths[hk].lineTo(x, y);
          }
          prevLon = lo;
        }
        landAll.closePath();
        cp.closePath();
        if (hk) homePaths[hk].closePath();
        cPaths.push(cp);
      });
      robCountries.push({ id: c.id, name: c.name, paths: cPaths });
    });

    // 4. Project all ocean vertices & coastal/canal waypoints into Robinson space
    const T_raw = rm.T;
    const E = rm.E;
    const nV = T_raw.length / 2;
    const R = new Float32Array(T_raw.length);
    for (let i = 0; i < nV; i++) {
      const [rx, ry] = robProject(T_raw[i * 2], T_raw[i * 2 + 1]);
      R[i * 2] = rx;
      R[i * 2 + 1] = ry;
    }

    const EW_raw_rob = rm.EW || {};
    const EW_rob = {};
    const ewRobKeys = Object.keys(EW_raw_rob);
    for (let k = 0; k < ewRobKeys.length; k++) {
      const key = ewRobKeys[k];
      const arr = EW_raw_rob[key];
      if (!arr || arr.length < 4) continue;
      const proj = new Float32Array(arr.length);
      for (let j = 0; j < arr.length; j += 2) {
        const [rx, ry] = robProject(arr[j], arr[j + 1]);
        proj[j] = rx;
        proj[j + 1] = ry;
      }
      EW_rob[key] = proj;
    }

    const baseNet = new Path2D();
    const nHubsRob = (rm.hubs && rm.hubs.length) || 7;
    const hubReachPaths = Array.from({ length: nHubsRob }, () => new Path2D());
    const hubDirectPaths = Array.from({ length: nHubsRob }, () => new Path2D());
    const expPaths = {
      us: Array.from({ length: 9 }, () => new Path2D()),
      cn: Array.from({ length: 9 }, () => new Path2D()),
      de: Array.from({ length: 9 }, () => new Path2D()),
      jp: Array.from({ length: 9 }, () => new Path2D()),
    };
    // 7 ratio color classes x 3 combined-volume width tiers (0=low, 1=mid, 2=high)
    const ratioPaths = Array.from({ length: 7 }, () => [new Path2D(), new Path2D(), new Path2D()]);
    const ratioGlow = Array.from({ length: 7 }, () => new Path2D());

    const tierForPct = (p) =>
      p < 18 ? 0 : p < 34 ? 1 : p < 48 ? 2 : p < 62 ? 3 : p < 74 ? 4 : p < 83 ? 5 : p < 90 ? 6 : p < 95 ? 7 : 8;

    const addRobEdge = (pth, edgeIdx, x1, y1, x2, y2) => {
      const wp = EW_rob[edgeIdx];
      if (wp && wp.length >= 4) {
        pth.moveTo(wp[0], wp[1]);
        let px = wp[0];
        for (let j = 2; j < wp.length; j += 2) {
          const rx = wp[j], ry = wp[j + 1];
          if (Math.abs(rx - px) > 2.2) pth.moveTo(rx, ry);
          else pth.lineTo(rx, ry);
          px = rx;
        }
      } else {
        pth.moveTo(x1, y1);
        pth.lineTo(x2, y2);
      }
    };

    for (let idx = 0; idx < E.length; idx++) {
      const e = E[idx];
      const u2 = e[0] * 2;
      const v2 = e[1] * 2;
      const x1 = R[u2], y1 = R[u2 + 1], x2 = R[v2], y2 = R[v2 + 1];
      if (Math.abs(x2 - x1) > 2.2) continue;

      if (e[2] >= 1.5) {
        addRobEdge(baseNet, idx, x1, y1, x2, y2);
      }

      const hMaskRob = e[13] || 0;
      if (hMaskRob) {
        for (let h = 0; h < nHubsRob; h++) {
          if (hMaskRob & (1 << (h + nHubsRob))) {
            addRobEdge(hubDirectPaths[h], idx, x1, y1, x2, y2);
          } else if (hMaskRob & (1 << h)) {
            addRobEdge(hubReachPaths[h], idx, x1, y1, x2, y2);
          }
        }
      }

      const pVals = [
        ["us", e[9] || 0],
        ["cn", e[10] || 0],
        ["de", e[11] || 0],
        ["jp", e[12] || 0],
      ];
      for (let c = 0; c < 4; c++) {
        const pct = pVals[c][1];
        if (pct < 5) continue;
        const pth = expPaths[pVals[c][0]][tierForPct(pct)];
        addRobEdge(pth, idx, x1, y1, x2, y2);
      }

      const rCls = e[14] != null ? e[14] : 3;
      const combP = e[15] != null ? e[15] : Math.max(e[9] || 0, e[10] || 0);
      if (combP >= 6) {
        const wt = combP < 48 ? 0 : combP < 80 ? 1 : 2;
        const rp = ratioPaths[Math.max(0, Math.min(6, rCls))][wt];
        addRobEdge(rp, idx, x1, y1, x2, y2);
        if (combP >= 90 && (rCls <= 1 || rCls >= 5)) {
          const gp = ratioGlow[rCls];
          addRobEdge(gp, idx, x1, y1, x2, y2);
        }
      }
    }

    function buildRobTrack(segs) {
      if (!segs || !segs.length) return null;
      const edges = [];
      let totalLen = 0;
      for (let s = 0; s < segs.length; s++) {
        const pts = segs[s];
        if (!pts || pts.length < 2) continue;
        let prev = robProject(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const cur = robProject(pts[i][0], pts[i][1]);
          const dx = cur[0] - prev[0];
          const dy = cur[1] - prev[1];
          const len = Math.hypot(dx, dy);
          if (len > 1e-4 && len < 2.2) {
            edges.push({ x1: prev[0], y1: prev[1], dx, dy, ux: dx / len, uy: dy / len, len, c0: totalLen, c1: totalLen + len });
            totalLen += len;
          }
          prev = cur;
        }
      }
      return totalLen > 1e-4 && edges.length ? { edges, totalLen } : null;
    }

    // Precompute Robinson-space fleet tracks for animated global & 2x2 Hub Portfolio maps
    const robFleetTracks = (rm.fleet_rotations || [])
      .map((rot, idx) => {
        const track = buildRobTrack(rot.segs);
        return track ? { rot, track, phase0: (idx * 0.61803398875) % 1 } : null;
      })
      .filter(Boolean);

    const robTopRotTracks = (rm.top_rotations || []).map((rot) =>
      rot && rot.segs ? buildRobTrack(rot.segs) : null
    );

    robCache = {
      outline,
      graticule,
      landAll,
      robCountries,
      homePaths,
      R,
      EW_rob,
      baseNet,
      hubReachPaths,
      hubDirectPaths,
      robFleetTracks,
      robTopRotTracks,
      expPaths,
      ratioPaths,
      ratioGlow,
      xMin,
      xMax,
      yTop,
      yBot,
    };
    return robCache;
  }

  function fitRobinsonRect(rc, rect, pad = 4) {
    const spanX = rc.xMax - rc.xMin;
    const spanY = rc.yBot - rc.yTop;
    const availW = Math.max(40, rect[2] - pad * 2);
    const availH = Math.max(40, rect[3] - pad * 2);
    const k = Math.min(availW / spanX, availH / spanY);
    const x = rect[0] + rect[2] / 2 - ((rc.xMin + rc.xMax) / 2) * k;
    const y = rect[1] + rect[3] / 2 - ((rc.yTop + rc.yBot) / 2) * k;
    return {
      k,
      x,
      y,
      isRob: true,
      rc,
      project: (lonLat) => {
        const [rx, ry] = robProject(lonLat[0], lonLat[1]);
        return [rx * k + x, ry * k + y];
      },
    };
  }

  function makeRobApi(api, rc, robCam) {
    const { ctx, theme: T } = api;
    const wrap = Object.create(api);
    wrap.getCamera = () => robCam;
    wrap.project = (lonLat) => robCam.project(lonLat);
    wrap.drawDot = (lonLat, radius, opts = {}) => {
      const { fill = T.blue, stroke = T.strokeContrast, strokeWidth = 2, alpha = 1 } = opts;
      const [sx, sy] = robCam.project(lonLat);
      ctx.save();
      api.resetScreen();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke && strokeWidth > 0) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
      }
      ctx.restore();
      return [sx, sy];
    };
    wrap.drawPulseRing = (lonLat, baseRadius, opts = {}) => {
      const { color = T.red, time = 0, active = true } = opts;
      const [sx, sy] = robCam.project(lonLat);
      const phase = active ? (time * 0.65) % 1 : 0.35;
      ctx.save();
      api.resetScreen();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = (1 - phase) * 0.72;
      ctx.beginPath();
      ctx.arc(sx, sy, baseRadius + phase * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    wrap.drawCrossMarker = (lonLat, size, opts = {}) => {
      const { color = T.red, width = 3.0, fill = T.crossFill } = opts;
      const [sx, sy] = robCam.project(lonLat);
      ctx.save();
      api.resetScreen();
      ctx.beginPath();
      ctx.arc(sx, sy, size + 5, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - size * 0.62, sy - size * 0.62);
      ctx.lineTo(sx + size * 0.62, sy + size * 0.62);
      ctx.moveTo(sx + size * 0.62, sy - size * 0.62);
      ctx.lineTo(sx - size * 0.62, sy + size * 0.62);
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    };
    wrap.drawLabel = (text, lonLat, opts = {}) => {
      api.drawScreenLabel(text, robCam.project(lonLat), opts);
    };
    wrap.addHitCircle = (lonLat, radiusPx, html, onClick = null) => {
      api.addHitScreenCircle(robCam.project(lonLat), radiusPx, html, onClick);
    };
    wrap.drawPolyline = (pts, opts = {}) => {
      const { color = T.blue, width = 2.2, alpha = 1, dash = [], frac = 1, halo = false, arrows = [] } = opts;
      if (!pts || pts.length < 2 || frac <= 0) return;
      const subRuns = [];
      let curRun = [robCam.project(pts[0])];
      for (let i = 1; i < pts.length; i++) {
        const p = robCam.project(pts[i]);
        if (Math.abs(pts[i][0] - pts[i - 1][0]) > 180 || Math.abs(p[0] - curRun[curRun.length - 1][0]) > robCam.k * 2.1) {
          if (curRun.length >= 2) subRuns.push(curRun);
          curRun = [p];
        } else {
          curRun.push(p);
        }
      }
      if (curRun.length >= 2) subRuns.push(curRun);

      ctx.save();
      api.resetScreen();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let r = 0; r < subRuns.length; r++) {
        const scr = subRuns[r];
        const lens = [0];
        for (let i = 1; i < scr.length; i++) {
          lens.push(lens[i - 1] + Math.hypot(scr[i][0] - scr[i - 1][0], scr[i][1] - scr[i - 1][1]));
        }
        const total = lens[lens.length - 1];
        if (total < 1) continue;
        const limit = total * Math.max(0, Math.min(1, frac));
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(scr[0][0], scr[0][1]);
          for (let i = 1; i < scr.length; i++) {
            if (lens[i] <= limit) {
              ctx.lineTo(scr[i][0], scr[i][1]);
            } else {
              const seg = Math.max(1e-6, lens[i] - lens[i - 1]);
              const t = (limit - lens[i - 1]) / seg;
              ctx.lineTo(scr[i - 1][0] + (scr[i][0] - scr[i - 1][0]) * t, scr[i - 1][1] + (scr[i][1] - scr[i - 1][1]) * t);
              break;
            }
          }
        };
        if (halo) {
          ctx.strokeStyle = typeof halo === "string" ? halo : T.halo;
          ctx.lineWidth = width + 2.6;
          ctx.globalAlpha = alpha * 0.9;
          ctx.setLineDash([]);
          trace();
          ctx.stroke();
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.setLineDash(dash);
        trace();
        ctx.stroke();
        ctx.setLineDash([]);
        if (arrows && arrows.length && total > 35 && r === 0) {
          ctx.fillStyle = color;
          const sz = Math.max(6, width * 2.1);
          for (const u of arrows) {
            const d = u * total;
            if (d > limit - 4 || d < 8) continue;
            for (let i = 1; i < lens.length; i++) {
              if (lens[i] >= d) {
                const seg = Math.max(1e-6, lens[i] - lens[i - 1]);
                const t = (d - lens[i - 1]) / seg;
                const ax = scr[i - 1][0] + (scr[i][0] - scr[i - 1][0]) * t;
                const ay = scr[i - 1][1] + (scr[i][1] - scr[i - 1][1]) * t;
                const ang = Math.atan2(scr[i][1] - scr[i - 1][1], scr[i][0] - scr[i - 1][0]);
                ctx.beginPath();
                ctx.moveTo(ax + sz * 0.55 * Math.cos(ang), ay + sz * 0.55 * Math.sin(ang));
                ctx.lineTo(ax - sz * 0.65 * Math.cos(ang - 0.52), ay - sz * 0.65 * Math.sin(ang - 0.52));
                ctx.lineTo(ax - sz * 0.65 * Math.cos(ang + 0.52), ay - sz * 0.65 * Math.sin(ang + 0.52));
                ctx.closePath();
                ctx.fill();
                break;
              }
            }
          }
        }
      }
      ctx.restore();
    };
    wrap.drawFlowPulses = (pts, opts = {}) => {
      const { color = T.blue, count = 3, speed = 0.08, time = 0, radius = 3.2, alpha = 0.85 } = opts;
      if (!pts || pts.length < 2) return;
      const scr = pts.map((p) => robCam.project(p));
      const lens = [0];
      for (let i = 1; i < scr.length; i++) {
        const jump = Math.abs(pts[i][0] - pts[i - 1][0]) > 180;
        lens.push(lens[i - 1] + (jump ? 0 : Math.hypot(scr[i][0] - scr[i - 1][0], scr[i][1] - scr[i - 1][1])));
      }
      const total = lens[lens.length - 1];
      if (total < 10) return;
      ctx.save();
      api.resetScreen();
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      for (let k = 0; k < count; k++) {
        const u = (((time * speed + k / count) % 1) + 1) % 1;
        const d = u * total;
        for (let i = 1; i < lens.length; i++) {
          if (lens[i] >= d && lens[i] > lens[i - 1]) {
            const t = (d - lens[i - 1]) / (lens[i] - lens[i - 1]);
            const px = scr[i - 1][0] + (scr[i][0] - scr[i - 1][0]) * t;
            const py = scr[i - 1][1] + (scr[i][1] - scr[i - 1][1]) * t;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
        }
      }
      ctx.restore();
    };
    return wrap;
  }

  function drawHubPortfolioGrid(api, mapRect, time, motionPaused, frameInfo) {
    const { ctx, dpr, theme: T } = api;
    const rm = window.REAL_MARITIME;
    const rc = ensureRobCache();
    if (!rc || !rm || !rm.hubs) return;

    // 4 signature hubs matching TeX hub_portfolios.pdf: Singapore, Rotterdam, Busan, Balboa
    const portfolioSpec = [
      { id: "singapore", col: T.isDark ? "#2dd4bf" : "#137a72" },
      { id: "rotterdam", col: T.isDark ? "#fb7185" : "#ba563d" },
      { id: "busan",     col: T.isDark ? "#818cf8" : "#3333b2" },
      { id: "balboa",    col: T.isDark ? "#fbbf24" : "#a78032" },
    ];

    const padX = 10;
    const padTop = 8;
    const padBot = 36; // space for bottom hub chip bar
    const gapX = 18;
    const gapY = 12;
    const cellW = (mapRect[2] - padX * 2 - gapX) / 2;
    const cellH = (mapRect[3] - padTop - padBot - gapY) / 2;
    const spanX = rc.xMax - rc.xMin;
    const spanY = rc.yBot - rc.yTop;

    portfolioSpec.forEach((spec, idx) => {
      const hRec = rm.hubs.find((h) => h.id === spec.id);
      if (!hRec) return;
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const cellX = mapRect[0] + padX + colIdx * (cellW + gapX);
      const cellY = mapRect[1] + padTop + rowIdx * (cellH + gapY);

      const headerH = 22;
      const globeRect = [cellX, cellY + headerH, cellW, cellH - headerH - 2];
      const k = Math.min(globeRect[2] / spanX, globeRect[3] / spanY);
      const tx = globeRect[0] + globeRect[2] / 2 - ((rc.xMin + rc.xMax) / 2) * k;
      const ty = globeRect[1] + globeRect[3] / 2 - ((rc.yTop + rc.yBot) / 2) * k;

      // Crisp panel header: Hub Name + empirical services & world slot reach
      ctx.save();
      api.resetScreen();
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `700 14.5px ${FONT}`;
      ctx.fillStyle = spec.col;
      ctx.fillText(hRec.name, cellX + 4, cellY + 2);
      ctx.font = `500 11.5px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "right";
      ctx.fillText(
        `${hRec.services} svcs · ${hRec.vessels.toLocaleString()} ships · ${Math.round(hRec.reach_pct)}% slots`,
        cellX + cellW - 4,
        cellY + 4
      );
      ctx.restore();

      // Robinson globe base + hub multi-stop rotation network
      ctx.save();
      ctx.setTransform(k * dpr, 0, 0, k * dpr, tx * dpr, ty * dpr);
      ctx.clip(rc.outline);

      ctx.fillStyle = T.isDark ? "#0e1726" : "#f2f7fa";
      ctx.fill(rc.outline);

      ctx.fillStyle = T.isDark ? "#1a2436" : "#e8edf0";
      ctx.fill(rc.landAll);
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.22)" : "#c5cfd7";
      ctx.lineWidth = 0.5 / k;
      ctx.stroke(rc.landAll);

      // Full rotation reach legs of all services calling at this hub
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = spec.col;
      ctx.globalAlpha = T.isDark ? 0.66 : 0.62;
      ctx.lineWidth = 0.95 / k;
      ctx.stroke(rc.hubReachPaths[hRec.bit]);

      // Direct spokes arriving/departing hub slightly bolder
      ctx.globalAlpha = T.isDark ? 0.92 : 0.88;
      ctx.lineWidth = 1.45 / k;
      ctx.stroke(rc.hubDirectPaths[hRec.bit]);

      // Called ports along every rotation touching this hub
      ctx.fillStyle = spec.col;
      ctx.globalAlpha = 0.72;
      const cpts = hRec.called_pts || [];
      const pr = 1.75 / k;
      ctx.beginPath();
      for (let i = 0; i < cpts.length; i++) {
        const [rx, ry] = robProject(cpts[i][0], cpts[i][1]);
        ctx.moveTo(rx + pr, ry);
        ctx.arc(rx, ry, pr, 0, Math.PI * 2);
      }
      ctx.fill();

      // Subtly moving fleet dots scaled strictly to this hub's real vessel count
      if (!motionPaused && rc.robFleetTracks) {
        if (!rc._hubDotAlloc) rc._hubDotAlloc = {};
        let hAlloc = rc._hubDotAlloc[hRec.bit];
        if (!hAlloc) {
          const subset = [];
          const subIdx = [];
          for (let i = 0; i < rc.robFleetTracks.length; i++) {
            if ((rc.robFleetTracks[i].rot.hm & (1 << hRec.bit)) !== 0) {
              subset.push(rc.robFleetTracks[i]);
              subIdx.push(i);
            }
          }
          const nDots = Math.max(8, Math.min(48, Math.round(hRec.vessels / 32)));
          const cts = allocateDotsHamilton(subset, (it) => it.rot.tv || it.rot.v || 1, nDots);
          hAlloc = [];
          for (let j = 0; j < subset.length; j++) if (cts[j] > 0) hAlloc.push([subIdx[j], cts[j]]);
          rc._hubDotAlloc[hRec.bit] = hAlloc;
        }
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = T.isDark ? "#ffffff" : spec.col;
        ctx.strokeStyle = T.isDark ? spec.col : "#ffffff";
        ctx.lineWidth = 0.75 / k;
        const dr = 2.05 / k;
        for (let a = 0; a < hAlloc.length; a++) {
          const item = rc.robFleetTracks[hAlloc[a][0]];
          const cnt = hAlloc[a][1];
          const days = Math.max(14, item.rot.d || 35);
          const omega = 0.72 / days;
          for (let j = 0; j < cnt; j++) {
            const pt = sampleLoopTrack(item.track, item.phase0 + j / cnt + time * omega);
            ctx.beginPath();
            ctx.arc(pt.wx, pt.wy, dr, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      // Hub focal marker (crisp white-ringed circle)
      const [hrx, hry] = robProject(hRec.lon, hRec.lat);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(hrx, hry, 5.4 / k, 0, Math.PI * 2);
      ctx.fillStyle = spec.col;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.65 / k;
      ctx.stroke();

      ctx.restore();

      // Delicate outer Robinson rim
      ctx.save();
      ctx.setTransform(k * dpr, 0, 0, k * dpr, tx * dpr, ty * dpr);
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.28)" : "#cbd5de";
      ctx.lineWidth = 0.85 / k;
      ctx.stroke(rc.outline);
      ctx.restore();

      // Click anywhere on this mini-globe to zoom into the hub's full interactive map!
      api.addHitRect(
        [cellX, cellY, cellW, cellH],
        formatPortTooltip(hRec, {
          titleSuffix: " · Hub Portfolio",
          clickHint: "Click globe to zoom into direct spokes, fleet flow & full profile →",
        }),
        () => frameInfo.updateInteractive({ hubFocus: hRec.id })
      );
    });
  }

  function drawExposureDual(api, state, meta, cache) {
    const { ctx, dpr, theme: T } = api;
    const rm = window.REAL_MARITIME;
    const rc = ensureRobCache();
    if (!rc) return;

    const expView = state.expView || "us_cn";
    const dimSecond = !!state.dimSecond;

    // 9-tier publication-grade sequential ramps (rich, vivid in Dark — never blown out to white)
    const blueRamp = T.isDark
      ? ["#12253a", "#163858", "#1a4e78", "#1e679b", "#2483bf", "#2fa0e0", "#4bbcf7", "#74d1ff", "#9ce0ff"]
      : ["#dce9f0", "#bfd8e6", "#9ac2d9", "#72a8c8", "#498bb4", "#286e9b", "#14537c", "#0a3b5d", "#05253d"];
    const redRamp = T.isDark
      ? ["#2d1420", "#47192b", "#661e37", "#872444", "#ab2c52", "#cf3862", "#eb4f76", "#ff7092", "#ff96ae"]
      : ["#f3e0e5", "#e8c4ce", "#daa1b2", "#c97b92", "#b55572", "#9e3353", "#841939", "#690d28", "#4b0519"];
    const tealRamp = T.isDark
      ? ["#102829", "#133f3f", "#165855", "#19736c", "#1d9085", "#24aea0", "#34cbb9", "#5ce1d2", "#8ef0e5"]
      : ["#d9f0ea", "#b8e2d8", "#8fd0c2", "#62bba9", "#37a290", "#198876", "#0d6e5e", "#085548", "#043c32"];

    // Convex perceptual width & opacity: whisper-soft feeders, bold painterly trunk highways
    const tierW = [0.32, 0.44, 0.60, 0.84, 1.18, 1.65, 2.25, 3.05, 3.95];
    const tierA = [0.14, 0.22, 0.32, 0.44, 0.58, 0.72, 0.84, 0.93, 0.98];

    const divCols = T.isDark
      ? ["#38bdf8", "#56a8d8", "#7eaec4", "#64748b", "#df8a9e", "#f05875", "#fb3358"]
      : ["#0a5878", "#357fa0", "#7eafc5", "#c4ccd2", "#d2899a", "#b5425f", "#8a1332"];

    const CORRIDOR_CALLOUTS = {
      us: [
        { lon: -148, lat: 31, label: "Trans-Pacific" },
        { lon: -86,  lat: 3,  label: "Panama" },
        { lon: -38,  lat: 43, label: "N. Atlantic" },
      ],
      cn: [
        { lon: 136,  lat: 16, label: "Intra-Asia" },
        { lon: 93,   lat: -7, label: "Malacca" },
        { lon: 56,   lat: 9,  label: "Suez–Europe" },
      ],
      de: [
        { lon: -38,  lat: 43, label: "N. Atlantic" },
        { lon: 57,   lat: 9,  label: "Suez–Red Sea" },
        { lon: 92,   lat: -7, label: "Malacca" },
      ],
      jp: [
        { lon: -148, lat: 32, label: "Trans-Pacific" },
        { lon: 92,   lat: -7, label: "Malacca" },
        { lon: 142,  lat: 17, label: "East Asia" },
      ],
    };

    function fitRobinson(rect) {
      const spanX = rc.xMax - rc.xMin;
      const spanY = rc.yBot - rc.yTop;
      const k = Math.min(rect[2] / spanX, rect[3] / spanY);
      const tx = rect[0] + rect[2] / 2 - ((rc.xMin + rc.xMax) / 2) * k;
      const ty = rect[1] + rect[3] / 2 - ((rc.yTop + rc.yBot) / 2) * k;
      return {
        k,
        tx,
        ty,
        project: (lon, lat) => {
          const [rx, ry] = robProject(lon, lat);
          return [rx * k + tx, ry * k + ty];
        },
      };
    }

    function drawRobinsonGlobe(
      rect,
      { dim = false, homeKeys = null, drawRoutesFn = null } = {}
    ) {
      const cam = fitRobinson(rect);
      ctx.save();
      api.resetScreen();
      if (dim) ctx.globalAlpha = 0.16;

      // Apply Robinson world-to-screen transform & clip to smooth oval globe
      ctx.save();
      ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.tx * dpr, cam.ty * dpr);
      ctx.clip(rc.outline);

      // Soft ocean wash with subtle depth gradient
      const oceanGrad = ctx.createLinearGradient(0, rc.yTop, 0, rc.yBot);
      if (T.isDark) {
        oceanGrad.addColorStop(0, "#0b1322");
        oceanGrad.addColorStop(0.5, "#0f1a2d");
        oceanGrad.addColorStop(1, "#0b1322");
      } else {
        oceanGrad.addColorStop(0, "#eef5f9");
        oceanGrad.addColorStop(0.5, "#f5f9fc");
        oceanGrad.addColorStop(1, "#edf4f8");
      }
      ctx.fillStyle = oceanGrad;
      ctx.fill(rc.outline);

      // Whisper-soft graticule
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.09)" : "rgba(100,116,139,0.10)";
      ctx.lineWidth = 0.55 / cam.k;
      ctx.stroke(rc.graticule);

      // Base land polygons underneath routes
      ctx.fillStyle = T.isDark ? "#1a2538" : "#e6ecef";
      ctx.fill(rc.landAll);

      // Faint baseline maritime network underlay
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.08)" : "rgba(100,116,139,0.08)";
      ctx.lineWidth = 0.36 / cam.k;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke(rc.baseNet);

      // Country-specific ocean shipping corridors
      if (drawRoutesFn) drawRoutesFn(cam);

      // Semi-opaque land mask over route overshoots so coastlines slice cleanly (while keeping canal corridors visible)
      ctx.save();
      ctx.globalAlpha = T.isDark ? 0.84 : 0.86;
      ctx.fillStyle = T.isDark ? "#1a2538" : "#e7ecef";
      ctx.fill(rc.landAll);
      ctx.restore();

      // Focal home-country tint + crisp accent border
      if (homeKeys && homeKeys.length) {
        homeKeys.forEach(({ key, fill, stroke }) => {
          if (!rc.homePaths[key]) return;
          ctx.fillStyle = fill;
          ctx.fill(rc.homePaths[key]);
          if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.15 / cam.k;
            ctx.stroke(rc.homePaths[key]);
          }
        });
      }

      // Crisp coastlines on top
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.28)" : "#bcc8d2";
      ctx.lineWidth = 0.65 / cam.k;
      ctx.stroke(rc.landAll);

      ctx.restore();

      // Delicate outer globe rim
      ctx.save();
      ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.tx * dpr, cam.ty * dpr);
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.34)" : "#c2ced8";
      ctx.lineWidth = 1.0 / cam.k;
      ctx.stroke(rc.outline);
      ctx.restore();

      ctx.restore();
      return cam;
    }

    function drawCorridorPills(cam, ctyKey, accentCol) {
      const items = CORRIDOR_CALLOUTS[ctyKey] || [];
      if (!items.length) return;
      ctx.save();
      api.resetScreen();
      ctx.font = `600 11px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      items.forEach(({ lon, lat, label }) => {
        const [sx, sy] = cam.project(lon, lat);
        const tw = ctx.measureText(label).width;
        const pw = tw + 12;
        const ph = 18;
        api.roundedRectPath(ctx, sx - pw / 2, sy - ph / 2, pw, ph, 9);
        ctx.fillStyle = T.isDark ? "rgba(11,18,32,0.84)" : "rgba(255,255,255,0.88)";
        ctx.fill();
        ctx.strokeStyle = accentCol;
        ctx.globalAlpha = T.isDark ? 0.55 : 0.42;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = accentCol;
        ctx.fillText(label, sx, sy + 0.5);
      });
      ctx.restore();
    }

    function drawVerticalBar(x, y, w, h, ramp, title, ticks, { pointed = false } = {}) {
      ctx.save();
      api.resetScreen();
      ctx.font = `600 12.5px ${FONT}`;
      ctx.fillStyle = T.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(title, x + w / 2, y - (pointed ? 16 : 8));

      const grad = ctx.createLinearGradient(0, y + h, 0, y);
      ramp.forEach((col, i) => grad.addColorStop(i / (ramp.length - 1), col));
      ctx.fillStyle = grad;
      if (pointed) {
        const tip = 10;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y - tip);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w / 2, y + h + tip);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = T.pillStroke;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      } else {
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = T.pillStroke;
        ctx.lineWidth = 0.7;
        ctx.strokeRect(x, y, w, h);
      }

      ctx.font = `500 12px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ticks.forEach((tk) => {
        const ty = y + h * (1 - tk.t);
        ctx.fillText(tk.label, x + w + 7, ty);
      });
      ctx.restore();
    }

    // Integrated full-width horizontal colorbar + width/port legend + top-3 routed ports fact bar
    function drawIntegratedPanelFooter(globeRect, ctyKey, ctyShort, ramp, portCol, accentCol) {
      const x0 = globeRect[0] + 10;
      const w = globeRect[2] - 20;
      const cx = globeRect[0] + globeRect[2] / 2;
      const yBar = globeRect[1] + globeRect[3] + 22;

      ctx.save();
      api.resetScreen();

      // Row 1 (centered symmetrically under globe): Horizontal colorbar + Width + Port bubbles
      const totalLegendW = 632;
      const startX = cx - totalLegendW / 2;
      const barW = 148;
      const barH = 10;
      const barX = startX + 68;
      ctx.font = `600 12px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("Percentile", barX - 9, yBar);

      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      ramp.forEach((col, i) => grad.addColorStop(i / (ramp.length - 1), col));
      api.roundedRectPath(ctx, barX, yBar - barH / 2, barW, barH, 3);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = T.pillStroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();

      ctx.font = `500 11px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textBaseline = "top";
      [
        { t: 0,   lbl: "0",   align: "left" },
        { t: 0.5, lbl: "50",  align: "center" },
        { t: 1,   lbl: "100", align: "right" },
      ].forEach((tk) => {
        ctx.textAlign = tk.align;
        ctx.fillText(tk.lbl, barX + barW * tk.t, yBar + 8);
      });

      // Middle: Line width samples
      let lx = barX + barW + 28;
      ctx.font = `600 12px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("Width:", lx, yBar);
      lx += 44;
      [
        { lbl: "10", col: ramp[1], lw: 0.7 },
        { lbl: "50", col: ramp[4], lw: 1.5 },
        { lbl: "90", col: ramp[7], lw: 3.2 },
      ].forEach((s) => {
        ctx.strokeStyle = s.col;
        ctx.lineWidth = s.lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(lx, yBar);
        ctx.lineTo(lx + 16, yBar);
        ctx.stroke();
        ctx.font = `500 11.5px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText(s.lbl, lx + 20, yBar);
        lx += 44;
      });

      // Right: Port trade bubbles ($B)
      let bx = lx + 14;
      ctx.font = `600 12px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText("Ports ($B):", bx, yBar);
      bx += 68;
      [
        { lbl: "100", r: 2.8 },
        { lbl: "500", r: 5.0 },
        { lbl: "1k",  r: 6.8 },
      ].forEach((b) => {
        ctx.beginPath();
        ctx.arc(bx + b.r, yBar, b.r, 0, Math.PI * 2);
        ctx.fillStyle = portCol;
        ctx.fill();
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.font = `500 11.5px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText(b.lbl, bx + b.r * 2 + 5, yBar);
        bx += b.r * 2 + 34;
      });

      // Row 2: Compact real top-3 routed ports pill strip (anchors asymmetric geography!)
      const ePorts = (rm.exp_ports && rm.exp_ports[ctyKey]) || [];
      if (ePorts.length >= 3) {
        const yRow2 = yBar + 42;
        const shortName = (n) =>
          n.replace("New York/New Jersey", "NY/NJ").replace("Los Angeles", "LA");
        const top3 = ePorts.slice(0, 3).map(
          (p) => `${shortName(p[0])} ($${Math.round(p[4]).toLocaleString()}B)`
        );
        const prefix = `Top ${ctyShort} routed ports:  `;
        const body = top3.join("  ·  ");
        ctx.font = `600 12.5px ${FONT}`;
        const wPre = ctx.measureText(prefix).width;
        ctx.font = `500 12.5px ${FONT}`;
        const wBody = ctx.measureText(body).width;
        const pillW = Math.min(w, wPre + wBody + 28);
        const pillH = 28;
        const px = cx - pillW / 2;
        const py = yRow2 - pillH / 2;

        api.roundedRectPath(ctx, px, py, pillW, pillH, 4);
        ctx.fillStyle = T.isDark ? "rgba(21,28,41,0.85)" : "#f6f8fb";
        ctx.fill();
        ctx.strokeStyle = T.hairline;
        ctx.lineWidth = 1;
        ctx.stroke();

        const txStart = cx - (wPre + wBody) / 2;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.font = `600 12.5px ${FONT}`;
        ctx.fillStyle = accentCol;
        ctx.fillText(prefix, txStart, yRow2);
        ctx.font = `500 12.5px ${FONT}`;
        ctx.fillStyle = T.inkSoft;
        ctx.fillText(body, txStart + wPre, yRow2);
      }

      ctx.restore();
    }

    function renderExposurePanel(rect, ctyKey, ctyShort, title, ramp, dim) {
      const globeW = rect[2];
      const globeH = Math.round(globeW / 2.18);
      const globeY = rect[1] + 34;
      const globeRect = [rect[0], globeY, globeW, globeH];
      const accentCol = ctyKey === "cn" ? T.red : ctyKey === "de" ? T.teal : T.blue;

      ctx.save();
      api.resetScreen();
      if (dim) ctx.globalAlpha = 0.16;
      ctx.font = `600 18.5px ${FONT}`;
      ctx.fillStyle = accentCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(title, globeRect[0] + globeRect[2] / 2, globeRect[1] - 10);
      ctx.restore();

      const homeSpec =
        ctyKey === "cn"
          ? {
              key: "cn",
              fill: T.isDark ? "rgba(244, 63, 94, 0.24)" : "rgba(163, 43, 71, 0.14)",
              stroke: T.isDark ? "rgba(251, 113, 133, 0.72)" : "rgba(141, 28, 58, 0.58)",
            }
          : ctyKey === "de"
          ? {
              key: "de",
              fill: T.isDark ? "rgba(45, 212, 191, 0.26)" : "rgba(15, 120, 102, 0.16)",
              stroke: T.isDark ? "rgba(94, 234, 212, 0.75)" : "rgba(15, 120, 102, 0.62)",
            }
          : {
              key: ctyKey,
              fill: T.isDark ? "rgba(56, 189, 248, 0.22)" : "rgba(20, 83, 124, 0.14)",
              stroke: T.isDark ? "rgba(125, 211, 252, 0.72)" : "rgba(20, 83, 124, 0.58)",
            };

      const cam = drawRobinsonGlobe(globeRect, {
        dim,
        homeKeys: [homeSpec],
        drawRoutesFn: (localCam) => {
          const paths = rc.expPaths[ctyKey];
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          // Painterly soft ribbon glow underneath top 3 tiers
          for (let b = 6; b <= 8; b++) {
            ctx.strokeStyle = ramp[b];
            ctx.lineWidth = (tierW[b] + (b === 8 ? 4.4 : 3.2)) / localCam.k;
            ctx.globalAlpha = T.isDark ? (b === 8 ? 0.26 : 0.16) : (b === 8 ? 0.20 : 0.12);
            ctx.stroke(paths[b]);
          }
          // Crisp 9-tier progressive sea lanes
          for (let b = 0; b < 9; b++) {
            ctx.strokeStyle = ramp[b];
            ctx.lineWidth = tierW[b] / localCam.k;
            ctx.globalAlpha = tierA[b];
            ctx.stroke(paths[b]);
          }
          ctx.globalAlpha = 1;
        },
      });

      // Subtle open-ocean corridor labels
      if (!dim) {
        drawCorridorPills(cam, ctyKey, accentCol);
      }

      // Country-specific emerald port trade bubbles ($B in + out) — hoverable!
      const portCol = T.isDark ? "#34d399" : "#157a4c";
      const ePorts = (rm.exp_ports && rm.exp_ports[ctyKey]) || [];
      if (!dim && ePorts.length) {
        ctx.save();
        api.resetScreen();
        for (let i = ePorts.length - 1; i >= 0; i--) {
          const ep = ePorts[i];
          const [sx, sy] = cam.project(ep[2], ep[3]);
          const rad = Math.max(2.2, Math.min(10.5, 1.2 + Math.sqrt(Math.max(1, ep[4])) * 0.25));
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = portCol;
          ctx.globalAlpha = i < 12 ? 0.95 : 0.80;
          ctx.fill();
          ctx.strokeStyle = T.strokeContrast;
          ctx.lineWidth = i < 12 ? 1.15 : 0.7;
          ctx.stroke();
          if (i < 40) {
            api.addHitScreenCircle(
              [sx, sy],
              Math.max(rad + 3.5, 8.5),
              `<b>${ep[0]} (${ep[1]})</b>${ctyShort} routed trade: <strong>$${ep[4] >= 100 ? Math.round(ep[4]).toLocaleString() : ep[4].toFixed(1)}B/yr</strong> (in + out)`
            );
          }
        }
        ctx.restore();
      }

      if (!dim) {
        drawIntegratedPanelFooter(globeRect, ctyKey, ctyShort, ramp, portCol, accentCol);
      }
    }

    if (expView === "ratio") {
      const globeRect = [48, 174, 1344, 514];
      ctx.save();
      api.resetScreen();
      ctx.font = `600 19px ${FONT}`;
      ctx.fillStyle = T.blue;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("China vs. U.S. relative maritime exposure", globeRect[0] + globeRect[2] / 2, globeRect[1] - 10);
      ctx.restore();

      const cam = drawRobinsonGlobe(globeRect, {
        homeKeys: [
          {
            key: "us",
            fill: T.isDark ? "rgba(56, 189, 248, 0.20)" : "rgba(10, 88, 120, 0.12)",
            stroke: T.isDark ? "rgba(125, 211, 252, 0.65)" : "rgba(10, 88, 120, 0.50)",
          },
          {
            key: "cn",
            fill: T.isDark ? "rgba(244, 63, 94, 0.22)" : "rgba(138, 19, 50, 0.13)",
            stroke: T.isDark ? "rgba(251, 113, 133, 0.68)" : "rgba(138, 19, 50, 0.52)",
          },
        ],
        drawRoutesFn: (localCam) => {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          const wArr = [0.45, 1.25, 3.05];
          const aArr = [0.22, 0.64, 0.96];
          [0, 1, 5, 6].forEach((c) => {
            ctx.strokeStyle = divCols[c];
            ctx.lineWidth = 6.2 / localCam.k;
            ctx.globalAlpha = T.isDark ? 0.22 : 0.15;
            ctx.stroke(rc.ratioGlow[c]);
          });
          const drawOrder = [3, 2, 4, 1, 5, 0, 6];
          for (let wt = 0; wt < 3; wt++) {
            ctx.lineWidth = wArr[wt] / localCam.k;
            ctx.globalAlpha = aArr[wt];
            for (let k = 0; k < drawOrder.length; k++) {
              const c = drawOrder[k];
              ctx.strokeStyle = divCols[c];
              ctx.stroke(rc.ratioPaths[c][wt]);
            }
          }
          ctx.globalAlpha = 1;
        },
      });

      const rPorts = (rm.exp_ports && rm.exp_ports.ratio) || [];
      ctx.save();
      api.resetScreen();
      for (let i = rPorts.length - 1; i >= 0; i--) {
        const rp = rPorts[i];
        const ub = rp[4], cb = rp[5], tot = ub + cb;
        const lr = Math.log2((cb + 1) / (ub + 1));
        const ci = lr <= -2.5 ? 0 : lr <= -1.5 ? 1 : lr <= -0.5 ? 2 : lr < 0.5 ? 3 : lr < 1.5 ? 4 : lr < 2.5 ? 5 : 6;
        const [sx, sy] = cam.project(rp[2], rp[3]);
        const rad = Math.max(2.4, Math.min(11.5, 1.3 + Math.sqrt(Math.max(1, tot)) * 0.23));
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = divCols[ci];
        ctx.globalAlpha = 0.93;
        ctx.fill();
        ctx.strokeStyle = T.strokeContrast;
        ctx.lineWidth = i < 14 ? 1.15 : 0.75;
        ctx.stroke();
        const ratioTxt =
          cb >= ub
            ? `${(cb / Math.max(0.5, ub)).toFixed(1)}× China-heavy`
            : `${(ub / Math.max(0.5, cb)).toFixed(1)}× U.S.-heavy`;
        api.addHitScreenCircle(
          [sx, sy],
          Math.max(rad + 3.5, 8.5),
          `<b>${rp[0]} (${rp[1]})</b>China: <strong>$${Math.round(cb).toLocaleString()}B</strong> · U.S.: <strong>$${Math.round(ub).toLocaleString()}B</strong><br>${ratioTxt}`
        );
      }
      ctx.restore();

      drawVerticalBar(
        1436,
        232,
        14,
        384,
        divCols,
        "China / U.S.",
        [
          { t: 0,     label: "≤ 1/8" },
          { t: 1 / 6, label: "1/4" },
          { t: 2 / 6, label: "1/2" },
          { t: 0.5,   label: "1" },
          { t: 4 / 6, label: "2" },
          { t: 5 / 6, label: "4" },
          { t: 1,     label: "≥ 8" },
        ],
        { pointed: true }
      );

      ctx.save();
      api.resetScreen();
      const ly = globeRect[1] + globeRect[3] + 22;
      const cx = globeRect[0] + globeRect[2] / 2;
      ctx.font = `600 12.5px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.textBaseline = "middle";
      ctx.textAlign = "right";
      ctx.fillText("Routes: combined percentile", cx - 175, ly);
      let lx = cx - 160;
      ctx.textAlign = "left";
      [{ lbl: "10", w: 0.7 }, { lbl: "50", w: 1.5 }, { lbl: "90", w: 3.0 }].forEach((s) => {
        ctx.strokeStyle = T.inkSoft;
        ctx.lineWidth = s.w;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 18, ly);
        ctx.stroke();
        ctx.font = `500 12px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText(s.lbl, lx + 23, ly);
        lx += 54;
      });
      ctx.font = `600 12.5px ${FONT}`;
      ctx.fillStyle = T.inkSoft;
      ctx.fillText("Ports: combined USD bn", lx + 26, ly);
      let bx = lx + 196;
      [{ lbl: "100", r: 3.0 }, { lbl: "500", r: 5.2 }, { lbl: "1,000", r: 7.4 }].forEach((b) => {
        ctx.beginPath();
        ctx.arc(bx + b.r, ly, b.r, 0, Math.PI * 2);
        ctx.fillStyle = T.inkSoft;
        ctx.globalAlpha = 0.72;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.font = `500 12px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText(b.lbl, bx + b.r * 2 + 6, ly);
        bx += b.r * 2 + 48;
      });
      ctx.restore();
    } else if (expView === "de_jp") {
      const leftBox  = [24, 192, 764, 512];
      const rightBox = [812, 192, 764, 512];
      renderExposurePanel(leftBox,  "de", "Germany", "(a) Germany · routed container trade exposure", tealRamp, false);
      renderExposurePanel(rightBox, "jp", "Japan",   "(b) Japan · routed container trade exposure",   blueRamp, false);
    } else {
      const leftBox  = [24, 192, 764, 512];
      const rightBox = [812, 192, 764, 512];
      renderExposurePanel(leftBox,  "us", "U.S.",  "(a) United States · routed container trade exposure", blueRamp, false);
      renderExposurePanel(rightBox, "cn", "China", "(b) China · routed container trade exposure",         redRamp,  dimSecond);
    }
  }

  /* ==========================================================================
     FULL-WIDTH DUAL RED SEA VESSEL REALLOCATION MAPS (#21: Observed vs Model)
     ========================================================================== */
  // =========================================================================
  // FACT 3a: CONSTRUCTING SEA-ROUTE DETOURS (Dual-Panel Corridor + 100-km Hex Inset)
  // =========================================================================
  function drawDetourConstruct(api, state, meta, cache) {
    const rm = window.REAL_MARITIME;
    const demos = rm && rm.detour_demo;
    if (!demos) return;
    const caseKey = state.demoCase || "malacca";
    const showDetour = state.showDetour !== false;
    const d = demos[caseKey] || demos.malacca;
    if (!d) return;

    const { ctx, dpr, theme: T, landCache } = api;
    const { progress, time, motionPaused } = meta;

    const colBase = T.isDark ? "#38bdf8" : "#0d6b80";
    const colDetour = T.isDark ? "#fb7185" : "#b22c2c";
    const oceanWash = T.isDark ? "#0e1726" : "#f2f7fa";
    const frameStroke = T.isDark ? "rgba(148,163,184,0.24)" : "#cfd8e3";
    const hexStroke = T.isDark ? "rgba(148,163,184,0.18)" : "rgba(71,85,105,0.18)";
    const hexFill = T.isDark ? "rgba(56,189,248,0.035)" : "rgba(13,107,128,0.03)";

    const leftRect = [56, 186, 948, 434];
    const rightRect = [1032, 186, 512, 434];

    function hexPath(cx, cy, rad) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k + Math.PI / 6;
        const px = cx + rad * Math.cos(ang);
        const py = cy + rad * Math.sin(ang);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    function drawScreenPolyline(pts, projectFn, { color, width, dash = null, alpha = 0.96, halo = true, frac = 1 } = {}) {
      if (!pts || pts.length < 2) return [];
      const screenPts = pts.map(projectFn);
      // Cumulative screen lengths for smooth fractional reveal + moving vessel interpolation
      const cum = [0];
      for (let i = 1; i < screenPts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(screenPts[i][0] - screenPts[i - 1][0], screenPts[i][1] - screenPts[i - 1][1]));
      }
      const total = cum[cum.length - 1];
      if (total <= 1e-3) return screenPts;
      const limit = Math.max(0, Math.min(1, frac)) * total;

      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(screenPts[0][0], screenPts[0][1]);
        for (let i = 1; i < screenPts.length; i++) {
          if (cum[i] <= limit) {
            ctx.lineTo(screenPts[i][0], screenPts[i][1]);
          } else {
            const seg = cum[i] - cum[i - 1];
            const t = seg > 1e-6 ? (limit - cum[i - 1]) / seg : 0;
            ctx.lineTo(
              screenPts[i - 1][0] + t * (screenPts[i][0] - screenPts[i - 1][0]),
              screenPts[i - 1][1] + t * (screenPts[i][1] - screenPts[i - 1][1])
            );
            break;
          }
        }
      };

      ctx.save();
      api.resetScreen();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (halo) {
        ctx.strokeStyle = T.isDark ? "rgba(11,17,28,0.88)" : "rgba(255,255,255,0.92)";
        ctx.lineWidth = width + 2.6;
        ctx.setLineDash([]);
        ctx.globalAlpha = alpha * 0.9;
        trace();
        ctx.stroke();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      ctx.setLineDash(dash || []);
      trace();
      ctx.stroke();
      ctx.restore();
      return { screenPts, cum, total };
    }

    function sampleScreenPoly(info, frac) {
      if (!info || !info.screenPts || info.screenPts.length < 2) return null;
      const target = ((frac % 1) + 1) % 1 * info.total;
      const { screenPts, cum } = info;
      for (let i = 1; i < cum.length; i++) {
        if (cum[i] >= target) {
          const seg = Math.max(1e-6, cum[i] - cum[i - 1]);
          const t = (target - cum[i - 1]) / seg;
          const x = screenPts[i - 1][0] + t * (screenPts[i][0] - screenPts[i - 1][0]);
          const y = screenPts[i - 1][1] + t * (screenPts[i][1] - screenPts[i - 1][1]);
          const dx = screenPts[i][0] - screenPts[i - 1][0];
          const dy = screenPts[i][1] - screenPts[i - 1][1];
          const len = Math.max(1e-6, Math.hypot(dx, dy));
          return { x, y, ux: dx / len, uy: dy / len };
        }
      }
      return null;
    }

    function drawPortPin(sx, sy, kind, label, off, color) {
      ctx.save();
      api.resetScreen();
      if (kind === "tri") {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 6.5);
        ctx.lineTo(sx + 6, sy + 5);
        ctx.lineTo(sx - 6, sy + 5);
        ctx.closePath();
        ctx.fillStyle = T.bg;
        ctx.fill();
        ctx.strokeStyle = color || T.ink;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = T.bg;
        ctx.fill();
        ctx.strokeStyle = color || T.ink;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.font = `600 13px ${FONT}`;
      const tw = ctx.measureText(label).width;
      const lx = sx + off.dx;
      const ly = sy + off.dy;
      const rx = off.align === "right" ? lx - tw - 10 : off.align === "center" ? lx - tw / 2 - 5 : lx - 4;
      api.roundedRectPath(ctx, rx, ly - 10, tw + 10, 20, 3);
      ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.88)" : "rgba(255,255,255,0.92)";
      ctx.fill();
      ctx.fillStyle = T.ink;
      ctx.textAlign = off.align;
      ctx.textBaseline = "middle";
      ctx.fillText(label, lx, ly);
      ctx.restore();
    }

    // Paired panel titles
    ctx.save();
    api.resetScreen();
    ctx.font = `600 ${PANEL_TITLE_SZ}px ${FONT}`;
    ctx.fillStyle = T.blue;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(`(a) Same port pair: ${d.orig.name} – ${d.dst.name}`, leftRect[0] + leftRect[2] / 2, PANEL_TITLE_Y);
    ctx.fillText(`(b) Zoom: ${d.inset_title} (100-km ocean hexes)`, rightRect[0] + rightRect[2] / 2, PANEL_TITLE_Y);
    ctx.restore();

    const baseSmooth = d.base_pts;
    const detourSmooth = d.detour_pts;

    // -----------------------------------------------------------------------
    // PANEL (a): Full Corridor Map
    // -----------------------------------------------------------------------
    let zoomBoxScreen = null;
    drawSubMap(
      api,
      leftRect,
      d.main_bounds,
      (cam, projectLocal) => {
        // Faint global network underlay masked cleanly by 50m coastlines
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.09 : 0.06, scale: 0.56, cam });
        ctx.save();
        ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
        ctx.globalAlpha = T.isDark ? 0.85 : 0.88;
        ctx.fillStyle = T.land;
        for (const c of landCache) for (const p of c.paths) ctx.fill(p);
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = T.coast;
        ctx.lineWidth = 0.72 / cam.k;
        for (const c of landCache) for (const p of c.paths) ctx.stroke(p);
        ctx.restore();

        // Smooth baseline + optional dashed crimson detour
      const bInfo = drawScreenPolyline(baseSmooth, projectLocal, {
        color: colBase, width: 2.8, alpha: 0.94, halo: true, frac: Math.min(1, progress * 1.4),
      });
      const detInfo = showDetour
        ? drawScreenPolyline(detourSmooth, projectLocal, {
            color: colDetour, width: 3.1, dash: [8, 5], alpha: 0.96, halo: true, frac: Math.max(0, Math.min(1, (progress - 0.12) * 1.3)),
          })
        : null;

      // Subtle animated baseline & detour ships
      if (!motionPaused && progress > 0.85) {
        const sb = sampleScreenPoly(bInfo, (time * 0.045) % 1);
        const sd = showDetour ? sampleScreenPoly(detInfo, (time * 0.045 * (d.base_km / d.detour_km)) % 1) : null;
        ctx.save();
        api.resetScreen();
        if (sb) drawDirectionalShip(ctx, sb.x, sb.y, sb.ux, sb.uy, 4.0, colBase, T.strokeContrast, 0.96);
        if (sd) drawDirectionalShip(ctx, sd.x, sd.y, sd.ux, sd.uy, 4.2, colDetour, T.strokeContrast, 0.98);
        ctx.restore();
      }

      // Zoom bounding box matching right inset
      const [ibx0, iby1] = projectLocal([d.inset_bounds[0], d.inset_bounds[1]]);
      const [ibx1, iby0] = projectLocal([d.inset_bounds[2], d.inset_bounds[3]]);
      zoomBoxScreen = [ibx0, iby0, ibx1 - ibx0, iby1 - iby0];
      ctx.save();
      api.resetScreen();
      ctx.strokeStyle = T.isDark ? "rgba(226,232,240,0.72)" : "#334155";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(zoomBoxScreen[0], zoomBoxScreen[1], zoomBoxScreen[2], zoomBoxScreen[3]);
      ctx.restore();

      // Removed 100-km cell marker on corridor map
      if (showDetour) {
        const [rx, ry] = projectLocal([d.removed.lon, d.removed.lat]);
        ctx.save();
        api.resetScreen();
        hexPath(rx, ry, 6.2);
        ctx.fillStyle = T.isDark ? "#f8fafc" : "#1e293b";
        ctx.fill();
        ctx.strokeStyle = colDetour;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      // Origin & Destination port markers
      const [ox, oy] = projectLocal([d.orig.lon, d.orig.lat]);
      const [dx, dy] = projectLocal([d.dst.lon, d.dst.lat]);
      const origOff = caseKey === "panama" ? { dx: -12, dy: -6, align: "right" } : { dx: 11, dy: -2, align: "left" };
      const dstOff = caseKey === "suez" ? { dx: -12, dy: 14, align: "right" } : caseKey === "panama" ? { dx: 11, dy: -6, align: "left" } : { dx: -12, dy: -12, align: "right" };
      drawPortPin(ox, oy, "circ", d.orig.name, origOff, colBase);
      drawPortPin(dx, dy, "tri", d.dst.name, dstOff, colBase);

      // Compact auto-sized KPI strip bottom-left of Panel (a)
      ctx.save();
      api.resetScreen();
      const sBase = `Baseline d⁰: ${d.base_km.toLocaleString()} km`;
      const sDet = `Detour dᵍ: ${d.detour_km.toLocaleString()} km (+${d.pct.toFixed(0)}%)`;
      const sVia = `via ${d.via}`;
      ctx.font = `600 12.5px ${FONT}`;
      const wBase = ctx.measureText(sBase).width;
      const wDet = showDetour ? ctx.measureText(sDet).width : 0;
      ctx.font = `500 11.5px ${FONT}`;
      const wVia = showDetour ? ctx.measureText(sVia).width : ctx.measureText("100-km ocean hex graph").width;

      const pad = 12;
      const sep = 18;
      const bx = leftRect[0] + 12;
      const by = leftRect[1] + leftRect[3] - 46;
      const bw = showDetour
        ? Math.ceil(pad + wBase + sep + wDet + sep + wVia + pad)
        : Math.ceil(pad + wBase + sep + wVia + pad);
      const bh = 34;
      api.roundedRectPath(ctx, bx, by, bw, bh, 4);
      ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.94)";
      ctx.fill();
      ctx.strokeStyle = frameStroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      let cxK = bx + pad;
      ctx.font = `600 12.5px ${FONT}`;
      ctx.fillStyle = colBase;
      ctx.fillText(sBase, cxK, by + bh / 2);
      cxK += wBase + sep / 2;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "center";
      ctx.fillText("·", cxK, by + bh / 2);
      cxK += sep / 2;
      ctx.textAlign = "left";
      if (showDetour) {
        ctx.fillStyle = colDetour;
        ctx.fillText(sDet, cxK, by + bh / 2);
        cxK += wDet + sep / 2;
        ctx.fillStyle = T.muted;
        ctx.textAlign = "center";
        ctx.fillText("·", cxK, by + bh / 2);
        cxK += sep / 2;
        ctx.textAlign = "left";
        ctx.font = `500 11.5px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText(sVia, cxK, by + bh / 2);
      } else {
        ctx.font = `500 11.5px ${FONT}`;
        ctx.fillStyle = T.muted;
        ctx.fillText("100-km ocean hex graph", cxK, by + bh / 2);
      }
      ctx.restore();
    }, { oceanFill: oceanWash, graticule: T.graticuleSoft, borderStroke: frameStroke, radius: 5 });

    // Subtle connector lines from zoom box on Panel (a) to Panel (b)
    if (zoomBoxScreen) {
      ctx.save();
      api.resetScreen();
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.34)" : "rgba(51,65,85,0.28)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(zoomBoxScreen[0] + zoomBoxScreen[2], zoomBoxScreen[1]);
      ctx.lineTo(rightRect[0], rightRect[1]);
      ctx.moveTo(zoomBoxScreen[0] + zoomBoxScreen[2], zoomBoxScreen[1] + zoomBoxScreen[3]);
      ctx.lineTo(rightRect[0], rightRect[1] + rightRect[3]);
      ctx.stroke();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // PANEL (b): High-Resolution Zoomed 100-km Ocean Hex Mesh Inset
    // -----------------------------------------------------------------------
    const camIn = api.fitBounds(d.inset_bounds, rightRect);
    const projIn = (pt) => {
      const [wx, wy] = api.worldProject(pt);
      return [wx * camIn.k + camIn.x, wy * camIn.k + camIn.y];
    };

    ctx.save();
    api.resetScreen();
    api.roundedRectPath(ctx, rightRect[0], rightRect[1], rightRect[2], rightRect[3], 4);
    ctx.clip();

    // 1. Soft ocean wash
    ctx.fillStyle = oceanWash;
    ctx.fillRect(rightRect[0], rightRect[1], rightRect[2], rightRect[3]);

    // 2. Full contiguous edge-to-edge 100-km ocean hex honeycomb mesh UNDER coastlines!
    drawContiguousHexGrid(ctx, d.inset_bounds, projIn, {
      fill: hexFill,
      stroke: hexStroke,
      lineWidth: 0.85,
    });

    // 3. Crisp land polygons on top of ocean hex mesh so coastlines slice cleanly
    ctx.save();
    ctx.setTransform(camIn.k * dpr, 0, 0, camIn.k * dpr, camIn.x * dpr, camIn.y * dpr);
    ctx.lineJoin = "round";
    for (const c of landCache) {
      ctx.fillStyle = T.land;
      ctx.strokeStyle = T.coast;
      ctx.lineWidth = 0.85 / camIn.k;
      for (const p of c.paths) {
        ctx.fill(p);
        ctx.stroke(p);
      }
    }
    ctx.restore();

    // 4. Baseline (teal-blue) & optional Detour (dashed crimson) paths cleanly traversing the hex mesh
    drawScreenPolyline(baseSmooth, projIn, { color: colBase, width: 3.4, alpha: 0.94, halo: true });
    if (showDetour) {
      drawScreenPolyline(detourSmooth, projIn, { color: colDetour, width: 3.6, dash: [9, 5], alpha: 0.98, halo: true });
    }

    // 5. Highlighted SINGLE removed 100-km ocean hex cell (locked flush to exact lattice cell!)
    const [rk, rmIdx] = hexCellIndex(d.removed.lon, d.removed.lat);
    const [rmx, rmy] = projIn(hexCellCenter(rk, rmIdx));
    const rmVerts = hexCellVertices(rk, rmIdx).map(projIn);
    const hexRad = Math.hypot(rmVerts[0][0] - rmx, rmVerts[0][1] - rmy);
    const traceRemovedHex = (scale = 1) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const vx = rmx + (rmVerts[i][0] - rmx) * scale;
        const vy = rmy + (rmVerts[i][1] - rmy) * scale;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
    };
    if (showDetour) {
      if (!motionPaused) {
        const pulse = (time * 0.45) % 1;
        traceRemovedHex(1.04 + pulse * 0.85);
        ctx.strokeStyle = colDetour;
        ctx.globalAlpha = (1 - pulse) * 0.55;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      traceRemovedHex(1.0);
      ctx.fillStyle = T.isDark ? "#991b1b" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = colDetour;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Crisp white X inside removed hex
      const xArm = Math.max(4.5, hexRad * 0.34);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rmx - xArm, rmy - xArm);
      ctx.lineTo(rmx + xArm, rmy + xArm);
      ctx.moveTo(rmx + xArm, rmy - xArm);
      ctx.lineTo(rmx - xArm, rmy + xArm);
      ctx.stroke();

      // Clean callout pill inside inset pointing to removed cell
      const pillLbl = `Removed cell (~100 km)`;
      ctx.font = `600 12px ${FONT}`;
      const ptw = ctx.measureText(pillLbl).width + 14;
      const plx = Math.min(rightRect[0] + rightRect[2] - ptw - 10, Math.max(rightRect[0] + 10, rmx + hexRad + 12));
      const ply = Math.max(rightRect[1] + 14, rmy - 26);
      ctx.strokeStyle = colDetour;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rmx + hexRad * 0.65, rmy - hexRad * 0.45);
      ctx.lineTo(plx, ply + 11);
      ctx.stroke();
      api.roundedRectPath(ctx, plx, ply, ptw, 22, 3);
      ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.94)" : "rgba(255,255,255,0.95)";
      ctx.fill();
      ctx.strokeStyle = colDetour;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = colDetour;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pillLbl, plx + ptw / 2, ply + 11);

      // Label bypass strait inside inset (for Malacca -> Sunda Strait)
      if (caseKey === "malacca") {
        const [sx, sy] = projIn([105.7, -6.0]);
        ctx.font = `600 12px ${FONT}`;
        const sw = ctx.measureText("Sunda Strait bypass").width + 12;
        api.roundedRectPath(ctx, sx - sw - 12, sy - 10, sw, 20, 3);
        ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.90)" : "rgba(255,255,255,0.92)";
        ctx.fill();
        ctx.fillStyle = colDetour;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Sunda Strait bypass", sx - sw / 2 - 12, sy);
      }
    } else {
      // Subtle highlight of target cell g before removal
      traceRemovedHex(1.0);
      ctx.fillStyle = T.isDark ? "rgba(56,189,248,0.22)" : "rgba(13,107,128,0.16)";
      ctx.fill();
      ctx.strokeStyle = colBase;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore(); // end clip rightRect

    // Interactive hover tooltip on removed hex cell
    api.addHitScreenCircle(
      [rmx, rmy],
      Math.max(16, hexRad + 6),
      `<b>Removed 100-km ocean cell (#${d.removed.tid})</b>`
        + `Port pair: <strong>${d.orig.name} – ${d.dst.name}</strong><br>`
        + `Baseline d⁰: <strong>${d.base_km.toLocaleString()} km</strong> · Detour dᵍ: <strong>${d.detour_km.toLocaleString()} km</strong><br>`
        + `Detour Δᵍᵉᵒ: <strong>+${d.pct.toFixed(1)}%</strong> (+${d.extra_km.toLocaleString()} km via ${d.via})`
    );

    // Outer border on Panel (b)
    ctx.save();
    api.resetScreen();
    api.roundedRectPath(ctx, rightRect[0], rightRect[1], rightRect[2], rightRect[3], 4);
    ctx.strokeStyle = frameStroke;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Shared horizontal legend centered under both panels
    ctx.save();
    api.resetScreen();
    const ly = leftRect[1] + leftRect[3] + 20;
    const midX = (leftRect[0] + rightRect[0] + rightRect[2]) / 2;
    ctx.font = `500 12.5px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const items = [
      { kind: "line", col: colBase, dash: [], text: `Baseline shortest path d⁰ (${d.base_km.toLocaleString()} km)` },
      { kind: "line", col: colDetour, dash: [6, 4], text: `Detour with 1 cell removed dᵍ (${d.detour_km.toLocaleString()} km, +${d.pct.toFixed(0)}%)` },
      { kind: "hex", col: colDetour, text: "Removed 100-km ocean hex cell (g)" },
    ];
    const gap = 26;
    const widths = items.map((it) => 28 + ctx.measureText(it.text).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let lx = midX - totalW / 2;
    items.forEach((it, idx) => {
      if (it.kind === "line") {
        ctx.save();
        ctx.strokeStyle = it.col;
        ctx.lineWidth = 2.8;
        ctx.setLineDash(it.dash);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 22, ly);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        hexPath(lx + 11, ly, 6.2);
        ctx.fillStyle = T.isDark ? "#991b1b" : "#1e293b";
        ctx.fill();
        ctx.strokeStyle = it.col;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = T.ink;
      ctx.fillText(it.text, lx + 28, ly);
      lx += widths[idx] + gap;
    });
    ctx.restore();
  }

  function drawRedSeaVesselsDual(api, state, meta, cache) {
    const rs = window.FLW_CHARTS && window.FLW_CHARTS.red_sea_vessels;
    if (!rs) return;
    const { ctx, dpr, theme: T } = api;
    const { progress, time, motionPaused } = meta;
    const dimModel = !!state.dimModel;
    const isGlobal = (state.rsZoom || "regional") === "global";
    const bounds = isGlobal ? [-168, -50, 176, 66] : [-22, -40, 116, 47];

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
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.10 : 0.065, scale: 0.58, cam });

        // Batch segments by sign & magnitude tier for crisp 60 FPS rendering
        ctx.save();
        ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const tiers = [
          { min: 0.04, max: 0.25, w: 0.65, a: 0.36 },
          { min: 0.25, max: 0.80, w: 1.25, a: 0.68 },
          { min: 0.80, max: 1.80, w: 1.95, a: 0.86 },
          { min: 1.80, max: 999,  w: 2.75, a: 0.95 },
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

        // Semi-opaque 50m coastline mask so thick strokes slice crisply at shorelines while keeping Suez visible
        ctx.save();
        ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
        ctx.lineJoin = "round";
        ctx.globalAlpha = T.isDark ? 0.84 : 0.86;
        ctx.fillStyle = T.land;
        for (const c of api.landCache) {
          for (const p of c.paths) ctx.fill(p);
        }
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = T.coast;
        ctx.lineWidth = 0.72 / cam.k;
        for (const c of api.landCache) {
          for (const p of c.paths) ctx.stroke(p);
        }
        ctx.restore();
      }, { dim, oceanFill: T.oceanMap, graticule: T.graticuleSoft, borderStroke: T.frameBorder, radius: 5 });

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

    const rsLeft  = [DUAL_MAP_LEFT[0],  162, DUAL_MAP_LEFT[2],  524];
    const rsRight = [DUAL_MAP_RIGHT[0], 162, DUAL_MAP_RIGHT[2], 524];
    drawHexChangePanel(rsLeft,  rs.observed, "(a) Observed AIS vessel shifts (GFW, pre vs. Jun 2024)", false);
    drawHexChangePanel(rsRight, rs.model, "(b) Model predicted vessel reallocation (full recursive GE)", dimModel);

    // Shared crisp bottom legend (matching TeX p30: Route use rises, Route use falls, + line-width scale)
    ctx.save();
    api.resetScreen();
    ctx.font = `500 13.5px ${FONT}`;
    ctx.textBaseline = "middle";
    const ly = 720;
    ctx.fillStyle = colSurge;
    ctx.fillRect(280, ly - 2.5, 22, 4.5);
    ctx.fillStyle = T.inkSoft;
    ctx.textAlign = "left";
    ctx.fillText("Route use rises (Cape)", 310, ly);

    ctx.fillStyle = colDrop;
    ctx.fillRect(496, ly - 2.5, 22, 4.5);
    ctx.fillStyle = T.inkSoft;
    ctx.fillText("Route use falls (Suez / Med)", 526, ly);

    // Inline width scale (Change in route use pp: 0.1 · 0.5 · 1 · 2.7+)
    ctx.fillStyle = T.muted;
    ctx.font = `500 12.5px ${FONT}`;
    ctx.fillText("Change (pp):", 776, ly);
    const wSpecs = [
      { lbl: "0.1",  w: 0.9 },
      { lbl: "0.5",  w: 1.7 },
      { lbl: "1",    w: 2.6 },
      { lbl: "2.7+", w: 3.6 },
    ];
    let wx = 866;
    wSpecs.forEach((ws) => {
      ctx.fillStyle = T.inkSoft;
      ctx.fillRect(wx, ly - ws.w / 2, 22, ws.w);
      ctx.fillStyle = T.muted;
      ctx.fillText(ws.lbl, wx + 27, ly);
      wx += 72;
    });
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

    // 2. Theory Intuition simple network + S&D, and Mechanism unified equilibrium chart
    if (mode === "simple_exog" || mode === "simple_endog") {
      drawSimpleNetworkScene(api, state, frameInfo);
      return;
    }
    if (mode === "mechanism_eq") {
      drawMechanismEqScene(api, state, frameInfo);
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
    if (mode === "detour_construct") {
      drawDetourConstruct(api, state, frameInfo, cache);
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
          ? ((state.twView || ((state.twStage != null ? Number(state.twStage) : 2) < 2 ? "zones" : "reroute")) === "zones"
              ? "(b) Restricted waters (2022 PLA exercise zones & 71 cut cells)"
              : "(b) Equilibrium cargo rerouting east of the Philippines")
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
            fill: mapMode === "taiwan_counterblockade"
              ? (T.isDark ? "#6b2630" : "#f4c8c8")
              : (T.isDark ? "#19332b" : "#dcebe0"),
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
            fill: T.isDark ? "#2d222b" : "#f6e5e5",
            stroke: T.coast,
            width: 0.8,
            tooltip: `<b>${country.name}</b>Exposed via shared East Asian feeder & trunk loops.`,
          };
        }
        return null;
      };
    }

    const twActiveView =
      mapMode === "taiwan_blockade"
        ? state.twView || ((state.twStage != null ? Number(state.twStage) : 2) < 2 ? "zones" : "reroute")
        : null;

    const underLand =
      mapMode === "irina_eez_live"
        ? (uCtx, uCam) => drawEezUnderlyingAreas(uCtx, uCam, cache, T, (state.eezView || "own_foreign") === "blocs")
        : mapMode === "taiwan_blockade" && twActiveView === "zones" && window.TAIWAN_BLOCKADE_DATA
        ? (uCtx, uCam) => {
            const tw = window.TAIWAN_BLOCKADE_DATA;
            uCtx.save();
            // 1. Subtle contiguous 100-km ocean hex honeycomb covering the East/South China Sea
            drawContiguousHexGrid(uCtx, [100, 3, 140, 35], api.worldProject, {
              fill: null,
              stroke: T.isDark ? "rgba(148,163,184,0.14)" : "rgba(71,85,105,0.14)",
              lineWidth: 0.72 / uCam.k,
            });
            // 2. All 71 restricted 100-km ocean hexes tiled edge-to-edge under 50m coastlines!
            uCtx.beginPath();
            (tw.cut_cells || []).forEach((pt) => {
              const [k, m] = hexCellIndex(pt[0], pt[1]);
              traceHexCellProj(uCtx, k, m, api.worldProject);
            });
            uCtx.fillStyle = T.isDark ? "rgba(248,113,113,0.44)" : "rgba(178,44,44,0.38)";
            uCtx.fill();
            uCtx.strokeStyle = T.isDark ? "rgba(252,165,165,0.88)" : "rgba(153,27,27,0.80)";
            uCtx.lineWidth = 0.95 / uCam.k;
            uCtx.lineJoin = "round";
            uCtx.stroke();
            uCtx.restore();
          }
        : mapMode === "taiwan_blockade" && twActiveView !== "zones" && window.TAIWAN_BLOCKADE_DATA
        ? (uCtx, uCam) => {
            const tw = window.TAIWAN_BLOCKADE_DATA;
            const bnd = tw.bound_bn || 200;
            const tealCol = T.isDark ? "#2dd4bf" : "#007a72";
            const redCol = T.isDark ? "#f87171" : "#b22c2c";
            uCtx.save();
            uCtx.strokeStyle = T.isDark ? "rgba(148,163,184,0.22)" : "rgba(148,163,184,0.42)";
            uCtx.lineWidth = 0.7 / uCam.k;
            uCtx.beginPath();
            (tw.arcs_faint || []).forEach((a) => {
              const p1 = api.worldProject([a[0], a[1]]), p2 = api.worldProject([a[2], a[3]]);
              uCtx.moveTo(p1[0], p1[1]);
              uCtx.lineTo(p2[0], p2[1]);
            });
            uCtx.stroke();

            uCtx.lineCap = "round";
            uCtx.lineJoin = "round";
            (tw.arcs_shown || []).forEach((a) => {
              const val = a[4];
              const p1 = api.worldProject([a[0], a[1]]), p2 = api.worldProject([a[2], a[3]]);
              const w = 0.60 + 2.85 * Math.sqrt(Math.min(Math.abs(val) / bnd, 1.0));
              uCtx.strokeStyle = val >= 0 ? tealCol : redCol;
              uCtx.globalAlpha = val >= 0 ? 0.90 : 0.82;
              uCtx.lineWidth = w / uCam.k;
              uCtx.beginPath();
              uCtx.moveTo(p1[0], p1[1]);
              uCtx.lineTo(p2[0], p2[1]);
              uCtx.stroke();
            });
            uCtx.restore();
          }
        : null;

    const isHubGrid =
      mapMode === "global_network" &&
      (state.netView || "slots") === "hubs" &&
      (state.hubFocus || "grid") === "grid";
    const isSingleHub =
      mapMode === "global_network" &&
      (state.netView || "slots") === "hubs" &&
      (state.hubFocus || "grid") !== "grid" &&
      (state.hubFocus || "grid") !== "all";
    const rc = ensureRobCache();
    const useRobinson =
      !!rc &&
      !isHubGrid &&
      !isSingleHub &&
      (mapMode === "global_network" ||
        mapMode === "chokepoint_flows" ||
        (mapMode === "detour_lab" && (state.detourFocus || "global_risk") === "global_risk") ||
        mapMode === "loops_hops" ||
        mapMode === "route_spread" ||
        mapMode === "welfare_choropleth" ||
        mapMode === "closures_912_map");

    const rawApi = api;
    let robCam = null;
    let globeFinished = false;

    function finishGlobe() {
      if (!useRobinson || globeFinished) return;
      globeFinished = true;
      const dpr = rawApi.dpr;
      // 1. Crisp 50m coastline mask over thick route overshoots (preserves canals & choropleths)
      ctx.setTransform(robCam.k * dpr, 0, 0, robCam.k * dpr, robCam.x * dpr, robCam.y * dpr);
      ctx.lineJoin = "round";
      if (!choropleth) {
        ctx.save();
        ctx.globalAlpha = T.isDark ? 0.84 : 0.86;
        ctx.fillStyle = T.land;
        ctx.fill(rc.landAll);
        ctx.restore();
      }
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.28)" : "#b5c2ce";
      ctx.lineWidth = 0.65 / robCam.k;
      ctx.stroke(rc.landAll);
      ctx.restore(); // exit rc.outline clip

      // 2. Delicate outer Robinson globe rim
      ctx.save();
      ctx.setTransform(robCam.k * dpr, 0, 0, robCam.k * dpr, robCam.x * dpr, robCam.y * dpr);
      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.34)" : "#bfcbd6";
      ctx.lineWidth = 1.0 / robCam.k;
      ctx.stroke(rc.outline);
      ctx.restore();
    }

    function finishRegionalMask(alphaVal) {
      if (useRobinson || isHubGrid) return;
      const cam = rawApi.getCamera();
      const dpr = rawApi.dpr;
      ctx.save();
      ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, cam.x * dpr, cam.y * dpr);
      ctx.lineJoin = "round";
      if (!choropleth) {
        ctx.globalAlpha = alphaVal != null ? alphaVal : (T.isDark ? 0.84 : 0.86);
        ctx.fillStyle = T.land;
        for (const c of rawApi.landCache) {
          for (const p of c.paths) ctx.fill(p);
        }
      }
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = T.coast;
      ctx.lineWidth = 0.72 / cam.k;
      for (const c of rawApi.landCache) {
        for (const p of c.paths) ctx.stroke(p);
      }
      ctx.restore();
    }

    if (useRobinson) {
      const isSplitMap = mapRect === MAP_RECT;
      const robPadBot =
        (mapMode === "global_network" && (state.netView === "hubs" || state.netView === "rotations")) ||
        mapMode === "loops_hops"
          ? 42
          : 12;
      const robRect = isSplitMap
        ? [mapRect[0] - 10, mapRect[1] + 2, mapRect[2] + 20, mapRect[3] - robPadBot - 4]
        : [mapRect[0] - 6, mapRect[1] + 2, mapRect[2] + 12, mapRect[3] - robPadBot - 4];
      robCam = fitRobinsonRect(rc, robRect, 3);
      api = makeRobApi(rawApi, rc, robCam);

      ctx.save();
      rawApi.resetScreen();
      ctx.beginPath();
      ctx.rect(robRect[0] - 4, mapRect[1], robRect[2] + 8, mapRect[3]);
      ctx.clip();

      // Open Robinson oval clip for ocean + base land + route layers (closed by finishGlobe)
      ctx.save();
      ctx.setTransform(robCam.k * rawApi.dpr, 0, 0, robCam.k * rawApi.dpr, robCam.x * rawApi.dpr, robCam.y * rawApi.dpr);
      ctx.clip(rc.outline);

      const oceanGrad = ctx.createLinearGradient(0, rc.yTop, 0, rc.yBot);
      if (T.isDark) {
        oceanGrad.addColorStop(0, "#0a1220");
        oceanGrad.addColorStop(0.5, "#0f1b2e");
        oceanGrad.addColorStop(1, "#0a1220");
      } else {
        oceanGrad.addColorStop(0, "#ebf3f8");
        oceanGrad.addColorStop(0.5, "#f6fafd");
        oceanGrad.addColorStop(1, "#ebf3f8");
      }
      ctx.fillStyle = oceanGrad;
      ctx.fill(rc.outline);

      ctx.strokeStyle = T.isDark ? "rgba(148,163,184,0.085)" : "rgba(100,116,139,0.095)";
      ctx.lineWidth = 0.55 / robCam.k;
      ctx.stroke(rc.graticule);

      if (choropleth) {
        ctx.lineJoin = "round";
        for (const c of rc.robCountries) {
          const ov = choropleth(c);
          ctx.fillStyle = ov && ov.fill ? ov.fill : T.land;
          ctx.strokeStyle = ov && ov.stroke ? ov.stroke : T.coast;
          ctx.lineWidth = (ov && ov.width ? ov.width : 0.7) / robCam.k;
          for (const p of c.paths) {
            ctx.fill(p);
            ctx.stroke(p);
          }
          if (ov && ov.tooltip) {
            rawApi.addHitCountryWithCam(c.paths, robCam, ov.tooltip, ov.onClick || null);
          }
        }
      } else {
        ctx.fillStyle = T.land;
        ctx.fill(rc.landAll);
      }
    } else if (!isHubGrid) {
      rawApi.drawBaseMap({
        oceanFill: mapMode === "irina_eez_live" ? T.oceanHighSeas : T.oceanMap,
        landFill: T.land,
        coastStroke: T.coast,
        graticule: T.graticuleSoft,
        choropleth,
        underLand,
        clipRect: mapRect,
        radius: 5,
      });
      ctx.save();
      rawApi.resetScreen();
      rawApi.roundedRectPath(ctx, mapRect[0], mapRect[1], mapRect[2], mapRect[3], 5);
      ctx.clip();
    } else {
      ctx.save();
      rawApi.resetScreen();
      ctx.beginPath();
      ctx.rect(mapRect[0], mapRect[1], mapRect[2], mapRect[3]);
      ctx.clip();
    }

    const corridors = data.corridors || [];

    // =========================================================================
    // A. GLOBAL LINER NETWORK (#6/rotations): SLOTS / FREQ / SHIPS / HUBS / LOOPS
    // =========================================================================
    if (mapMode === "global_network") {
      const netView = state.netView || "slots";
      const ports = rm.P || [];

      if (netView === "hubs") {
        // Interactive Hub Views: 2x2 Robinson Portfolio Grid (Singapore/Rotterdam/Busan/Balboa),
        // All 7 Hubs overview, or individual zoomed hub spokes + multi-stop reach + live fleet!
        const hubFocus = state.hubFocus || "grid";
        const hubs = rm.hubs || [];

        if (hubFocus === "grid") {
          drawHubPortfolioGrid(api, mapRect, time, motionPaused, frameInfo);
        } else if (hubFocus === "all") {
          drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.20 : 0.14, scale: 0.78 });
          finishGlobe();
          // Draw all 140 ports sized by active ships & color-coded by service count (hoverable!)
          const hubCoords = hubs.map((h) => [h.lon, h.lat]);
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
            const nearHub = hubCoords.some((hc) => Math.hypot(hc[0] - pt[0], hc[1] - pt[1]) < 1.2);
            if (!nearHub) {
              api.addHitCircle(pt, Math.max(rad + 3.5, 8), formatPortTooltip(portRecFromArray(p, i + 1)));
            }
          }
          // Spotlight all 7 clickable mega-hubs with pulse rings & click-to-zoom!
          const lblOff = {
            singapore:   { dx: 12,  dy: 17,  align: "left" },
            shanghai:    { dx: -14, dy: -16, align: "right" },
            rotterdam:   { dx: -12, dy: -12, align: "right" },
            busan:       { dx: 12,  dy: -12, align: "left" },
            balboa:      { dx: 12,  dy: 14,  align: "left" },
            jebel_ali:   { dx: -12, dy: 14,  align: "right" },
            los_angeles: { dx: -12, dy: -12, align: "right" },
          };
          hubs.forEach((h) => {
            const pt = [h.lon, h.lat];
            api.drawPulseRing(pt, 10, { color: T.red, time, active: !motionPaused });
            api.drawDot(pt, 6.2, { fill: T.red, stroke: T.strokeContrast, strokeWidth: 2 });
            const o = lblOff[h.id] || { dx: 10, dy: -10, align: "left" };
            api.drawLabel(`${h.name} (${Math.round(h.reach_pct)}%)`, pt, {
              dx: o.dx, dy: o.dy, align: o.align, size: 12, weight: "600", color: T.red, pill: true,
            });
            api.addHitCircle(
              pt,
              16,
              formatPortTooltip(h, {
                titleSuffix: " · Mega-Hub",
                clickHint: "Click hub to isolate its exact spokes, loops & profile →",
              }),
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
          strokeEdgeBucket(api, cache, hb.directHi, T.red, 3.2, 0.96);
          finishRegionalMask(0.84);

          if (!motionPaused) {
            drawFleetVessels(api, cache, {
              mode: "hub",
              hubBit: hRec.bit,
              hubVessels: hRec.vessels,
              time,
              color: T.isDark ? "#fb7185" : "#b22c2c",
              simDaysPerSec: 0.80,
              alpha: 0.92,
            });
          }

          const pt = [hRec.lon, hRec.lat];
          api.drawPulseRing(pt, 12, { color: T.red, time, active: !motionPaused });
          api.drawDot(pt, 7.2, { fill: T.red, stroke: T.strokeContrast, strokeWidth: 2.2 });
          api.drawLabel(hRec.name, pt, {
            dx: -18, dy: -18, align: "right", size: 13.5, weight: "700", color: T.red, pill: true,
          });
          api.addHitCircle(
            pt,
            18,
            formatPortTooltip(hRec, {
              titleSuffix: " · Mega-Hub",
              clickHint: "Click to return to 4-hub portfolio grid",
            }),
            () => frameInfo.updateInteractive({ hubFocus: "grid" })
          );
          // Rich Hub Profile Card: auto-places in top-left when hub lies in lower half (e.g. Singapore) so hub & Malacca stay 100% clear!
          const cardW = Math.min(426, mapRect[2] - 24);
          const cardH = 172;
          const [hsx, hsy] = api.project(pt);
          const hubInBottomRight = hsy > mapRect[1] + mapRect[3] * 0.48 && hsx > mapRect[0] + mapRect[2] * 0.42;
          const cardX = hubInBottomRight ? mapRect[0] + 12 : mapRect[0] + mapRect[2] - cardW - 12;
          const cardY = hubInBottomRight ? mapRect[1] + 12 : mapRect[1] + mapRect[3] - cardH - 38;
          drawPortProfileCard(
            api,
            hRec,
            [cardX, cardY, cardW, cardH],
            {
              accent: T.red,
              tag: `Mega-Hub · ${hRec.reach_pct}% world slot reach · ${hRec.direct_arcs} direct arcs`,
              onClose: () => frameInfo.updateInteractive({ hubFocus: "grid" }),
            }
          );
        }

        // Clickable hub selector chips along bottom of map canvas (4-hub grid, All 7, and every individual hub)
        ctx.save();
        api.resetScreen();
        const chipOrder = ["singapore", "rotterdam", "busan", "balboa", "shanghai", "jebel_ali", "los_angeles"];
        const orderedHubs = chipOrder.map((id) => hubs.find((h) => h.id === id)).filter(Boolean);
        const chips = [
          { id: "grid", name: "4-hub grid" },
          { id: "all", name: "All 7" },
          ...orderedHubs.map((h) => ({ id: h.id, name: h.name })),
        ];
        let cx = mapRect[0] + 10;
        const cy = mapRect[1] + mapRect[3] - 27;
        ctx.font = `600 11.5px ${FONT}`;
        chips.forEach((chItem) => {
          const w = ctx.measureText(chItem.name).width + 13;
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
          cx += w + 5;
        });
        ctx.restore();

      } else if (netView === "rotations") {
        // Top 12 named global trunk rotations with real paths & clickable service selector!
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.10, scale: 0.68 });
        const rots = rm.top_rotations || [];
        const selIdx = state.rotIdx != null ? Number(state.rotIdx) : 0;
        const rotCols = [T.red, T.blue, T.teal, T.amber, "#7c3aed", "#0284c7"];

        rots.forEach((rot, idx) => {
          const isSel = selIdx === -1 || selIdx === idx;
          const col = rotCols[idx % rotCols.length];
          drawSegmentedPolyline(api, rot.segs, {
            color: col,
            width: selIdx === idx ? 3.4 : isSel ? 1.9 : 0.8,
            alpha: selIdx === idx ? 0.96 : isSel ? 0.62 : 0.12,
            frac: selIdx === idx ? progress : 1,
            smooth: true,
            gentleSmooth: true,
            stride: 2,
            halo: selIdx === idx,
            arrows: selIdx === idx ? [0.22, 0.55, 0.82] : [],
          });
        });
        finishGlobe();

        if (selIdx >= 0 && selIdx < rots.length && !motionPaused && progress > 0.7) {
          const rot = rots[selIdx];
          const trk = useRobinson ? (rc.robTopRotTracks && rc.robTopRotTracks[selIdx]) : (cache.topRotTracks && cache.topRotTracks[selIdx]);
          if (trk) {
            drawClosedLoopShips(api, trk, {
              count: Math.max(3, Math.min(20, rot.vessels || 10)),
              loopDays: rot.days || 60,
              time,
              color: rotCols[selIdx % rotCols.length],
              radius: 3.5,
              simDaysPerSec: 0.72,
              alpha: 0.96,
            });
          }
        }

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
          strokeEdgeBucket(api, cache, buckets[b], styles[b].color, styles[b].w * 0.88, styles[b].a);
        }
        finishGlobe();

        if (!motionPaused) {
          drawFleetVessels(api, cache, {
            mode: isFreq ? "freq" : isShips ? "ships" : "slots",
            time,
            color: isFreq
              ? (T.isDark ? "#5eead4" : "#0d9488")
              : isShips
              ? (T.isDark ? "#fb7185" : "#b91c1c")
              : (T.isDark ? "#fb7185" : "#b22c2c"),
            simDaysPerSec: isFreq ? 1.00 : 0.85,
            alpha: 0.92,
          });
        }

        const portFillDefault = T.isDark ? "#34d399" : "#157a4c";
        const selPortIdx = state.portFocus != null && state.portFocus >= 0 && state.portFocus < ports.length
          ? Number(state.portFocus)
          : null;
        const portAccent = isFreq ? T.teal : isShips ? T.red : portFillDefault;
        for (let i = Math.min(159, ports.length - 1); i >= 0; i--) {
          const p = ports[i];
          const pt = [p[2], p[3]];
          const metricVal = isFreq ? p[6] / 180 : isShips ? p[7] / 15 : p[4];
          const rad = i < 12 ? 3.5 + Math.sqrt(Math.max(1, metricVal)) * 0.34 : 1.7 + Math.sqrt(Math.max(1, metricVal)) * 0.20;
          const isSelP = selPortIdx === i;
          api.drawDot(pt, isSelP ? Math.max(rad + 2.0, 6.2) : rad, {
            fill: isSelP ? T.blue : portAccent,
            stroke: T.strokeContrast,
            strokeWidth: isSelP ? 2.2 : (i < 12 ? 1.4 : 0.7),
            alpha: isSelP ? 1.0 : (i < 25 ? 0.95 : 0.78),
          });
          const rec = portRecFromArray(p, i + 1);
          api.addHitCircle(
            pt,
            Math.max(rad + 4, 8.5),
            formatPortTooltip(rec, {
              clickHint: isSelP ? "Click to close port profile" : "Click port for profile card & top direct links",
            }),
            () => frameInfo.updateInteractive({ portFocus: isSelP ? null : i })
          );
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
        if (selPortIdx == null) {
          anchorLabels.forEach((a) => {
            const rec = ports.find((p) => p[0].indexOf(a.match) !== -1);
            if (rec) {
              const sub = isFreq ? ` (${Math.round(rec[6] / 1000)}k/yr)` : isShips ? ` (${rec[7].toLocaleString()} ships)` : "";
              api.drawLabel(a.match + sub, [rec[2], rec[3]], {
                dx: a.dx, dy: a.dy, align: a.align, size: 12, weight: "600", color: T.ink,
              });
            }
          });
        } else {
          // Highlight clicked port, draw top-3 direct partner arcs & show compact Port Profile Card!
          const selRec = portRecFromArray(ports[selPortIdx], selPortIdx + 1);
          drawPortDirectLinks(api, selRec, T.blue);
          api.drawPulseRing([selRec.lon, selRec.lat], 11, { color: T.blue, time, active: !motionPaused });
          api.drawDot([selRec.lon, selRec.lat], 6.4, { fill: T.blue, stroke: T.strokeContrast, strokeWidth: 2.2 });
          api.drawLabel(`#${selRec.rank} ${selRec.name}`, [selRec.lon, selRec.lat], {
            dx: 12, dy: -14, align: selRec.lon > 100 ? "right" : "left", size: 13, weight: "700", color: T.blue, pill: true,
          });
          const cardW = Math.min(426, mapRect[2] - 24);
          const cardH = 172;
          const [psx, psy] = api.project([selRec.lon, selRec.lat]);
          const portInBottomRight = psy > mapRect[1] + mapRect[3] - cardH - 36 && psx > mapRect[0] + mapRect[2] - cardW - 36;
          const cardX = portInBottomRight ? mapRect[0] + 12 : mapRect[0] + mapRect[2] - cardW - 12;
          const cardY = portInBottomRight ? mapRect[1] + 12 : mapRect[1] + mapRect[3] - cardH - 12;
          drawPortProfileCard(
            api,
            selRec,
            [cardX, cardY, cardW, cardH],
            {
              accent: T.blue,
              onClose: () => frameInfo.updateInteractive({ portFocus: null }),
            }
          );
        }

        // Service percentage histogram now renders cleanly in the left Tufte panel (keeping the map unobstructed)
      }

    // =========================================================================
    // B. REAL COMPLETE 13-LEG MSC IRINA (MD5/JADE) LOOP (#6/irina — matches TeX p09!)
    // =========================================================================
    } else if (mapMode === "irina_rotation") {
      drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.11, scale: 0.72 });
      finishRegionalMask(0.86);
      const loop = rm.irina_loop;
      const irinaCol = T.isDark ? "#22d3ee" : "#008ca8";
      if (loop && loop.segs) {
        drawSegmentedPolyline(api, loop.segs, {
          color: irinaCol, width: 3.5, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.10, 0.26, 0.44, 0.66, 0.86],
        });
        if (!motionPaused && progress > 0.85) {
          if (cache.irinaTrack) {
            drawClosedLoopShips(api, cache.irinaTrack, {
              count: Math.max(6, Math.min(20, loop.vessels || 17)),
              loopDays: loop.loop_days || 64,
              time,
              color: irinaCol,
              radius: 3.8,
              simDaysPerSec: 0.65,
              alpha: 0.96,
            });
          }
        }
        const labelOffsets = {
          Qingdao:       { dx: -10, dy: -13, align: "right" },
          Busan:         { dx: 11,  dy: -7,  align: "left" },
          Ningbo:        { dx: 11,  dy: 13,  align: "left" },
          Shanghai:      { dx: -11, dy: 2,   align: "right" },
          Yantian:       { dx: 11,  dy: 12,  align: "left" },
          Singapore:     { dx: 11,  dy: 14,  align: "left" },
          Vizhinjam:     { dx: -10, dy: 14,  align: "right" },
          Sines:         { dx: -10, dy: 12,  align: "right" },
          Valencia:      { dx: -10, dy: -5,  align: "right" },
          Barcelona:     { dx: 8,   dy: -18, align: "left" },
          "Gioia Tauro": { dx: 11,  dy: 14,  align: "left" },
        };
        (loop.calls || []).forEach((c, idx) => {
          const pt = [c.lon, c.lat];
          api.drawDot(pt, 4.6, { fill: T.ink, stroke: T.strokeContrast, strokeWidth: 1.8 });
          const lo = labelOffsets[c.name];
          const badge = c.badge || String(idx + 1);
          if (lo) {
            const lblTxt = `${badge} · ${c.name}`;
            api.drawLabel(lblTxt, pt, {
              dx: lo.dx, dy: lo.dy, align: lo.align, size: 12.0, weight: "600", color: T.ink, pill: true,
            });
          }
          const pRec = findPortRec(rm.P, c.name, c.cty);
          const stopTop = `Stop ${badge} · <i>${loop.service}</i> (${loop.sailings_yr}/yr · ${loop.vessels} ships · ${(loop.avg_teu / 1000).toFixed(1)}k TEU)`;
          const stopTip = pRec
            ? formatPortTooltip(pRec, { extraTop: stopTop })
            : `<b>Stop ${badge}: ${c.name} (${c.cty})</b>${stopTop}`;
          api.addHitCircle(pt, 12, stopTip);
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
        strokeEdgeBucket(api, cache, cache.valBuckets[b], valStyles[b].color, valStyles[b].w * 0.88, valStyles[b].a);
      }
      finishGlobe();
      if (!motionPaused) {
        drawFleetVessels(api, cache, {
          mode: "flows",
          time,
          color: T.isDark ? "#93c5fd" : "#1d4ed8",
          simDaysPerSec: 0.85,
          alpha: 0.88,
        });
      }

      if (flowView === "hubs") {
        // Alternative Hub View on Slide 6/flows: top transshipment hubs by routed trade value ($B) + top 30 hoverable ports
        const hubs = rm.hubs || [];
        const ports = rm.P || [];
        const hubPts = hubs.map((h) => [h.lon, h.lat]);
        for (let i = Math.min(29, ports.length - 1); i >= 0; i--) {
          const p = ports[i];
          const pt = [p[2], p[3]];
          if (hubPts.some((hp) => Math.hypot(hp[0] - pt[0], hp[1] - pt[1]) < 1.2)) continue;
          const r = 2.6 + Math.min(2.4, Math.sqrt(Math.max(1, p[5]) / 200));
          api.drawDot(pt, r, { fill: T.teal, stroke: T.strokeContrast, strokeWidth: 1.0, alpha: 0.82 });
          api.addHitCircle(pt, Math.max(r + 4, 9), formatPortTooltip(portRecFromArray(p, i + 1)));
        }
        const hPos = {
          singapore:   { dx: 11,  dy: 16,  align: "left" },
          shanghai:    { dx: -11, dy: 15,  align: "right" },
          rotterdam:   { dx: -11, dy: -12, align: "right" },
          busan:       { dx: 11,  dy: -14, align: "left" },
          balboa:      { dx: 11,  dy: 14,  align: "left" },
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
            dx: pos.dx, dy: pos.dy, align: pos.align, size: 12.2, weight: "600", color: T.amber, pill: true,
          });
          api.addHitCircle(
            pt,
            15,
            formatPortTooltip(h, {
              titleSuffix: " · Mega-Hub",
              clickHint: "Click to open this hub's full rotation reach map →",
            }),
            () => frameInfo.updateInteractive({ mode: "global_network", netView: "hubs", hubFocus: h.id })
          );
        });
      } else {
        const cpLabelPos = {
          hex_42987: { dx: 11,  dy: -14, align: "left" },
          hex_40348: { dx: 11,  dy: 16,  align: "left" },
          hex_31929: { dx: -12, dy: 18,  align: "right" },
          hex_30903: { dx: 8,   dy: -28, align: "left" },
          hex_25344: { dx: -11, dy: 14,  align: "right" },
          hex_25510: { dx: -11, dy: -13, align: "right" },
          hex_14594: { dx: 11,  dy: 12,  align: "left" },
          hex_33606: { dx: 12,  dy: 12,  align: "left" },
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
    // D. FACT 2 LIVE MSC IRINA COASTAL EEZ & UN BLOC OVERLAY (#8/eez-irina)
    //    Shades all 123 underlying 200-nm EEZ areas; excludes open high seas
    // =========================================================================
    } else if (mapMode === "irina_eez_live") {
      const eez = rm.irina_eez;
      if (eez && eez.cells) {
        const isBlocs = (state.eezView || "own_foreign") === "blocs";
        const pathPts = eez.cells.map((c) => [c[0], c[1]]);
        // Subtle dashed track line bridges open-ocean high-seas stretches cleanly without coloring them
        api.drawPolyline(pathPts, {
          color: T.isDark ? "#94a3b8" : "#465e67",
          width: 1.45,
          alpha: 0.62,
          dash: [4, 4],
          smooth: false,
        });

        const colorForCat = (cat) => {
          if (!isBlocs) {
            if (cat === 0) return T.isDark ? "#94a3b8" : "#4b5563";
            return T.isDark ? "#38bdf8" : "#156d8c";
          } else {
            if (cat === 0) return T.isDark ? "#cbd5e1" : "#4b5563";
            if (cat === 1) return T.isDark ? "#38bdf8" : "#156d8c";
            return T.isDark ? "#f87171" : "#b22c2c";
          }
        };
        const labelForCat = (cat) => {
          if (!isBlocs) {
            return cat === 0 ? "Own EEZ (Spain)" : "Foreign EEZ (coastal waters)";
          }
          if (cat === 0) return "Own EEZ (Spain)";
          if (cat === 1) return "Foreign EEZ · Same UN voting bloc";
          return "Foreign EEZ · Opposing UN voting bloc";
        };

        // Sleek continuous color-coded ocean ribbon grouped by contiguous jurisdiction runs (high seas stay dashed)
        const nShow = Math.max(1, Math.round(eez.cells.length * Math.min(1, progress * 1.15)));
        const runs = [];
        let curRun = null;
        for (let i = 0; i < nShow; i++) {
          const c = eez.cells[i];
          const pt = [c[0], c[1]];
          if (c[2] === 3) {
            curRun = null;
            continue;
          }
          const col = colorForCat(c[2]);
          if (curRun && curRun.col === col && Math.hypot(c[0] - curRun.lastLon, c[1] - curRun.lastLat) < 3.2) {
            curRun.pts.push(pt);
            curRun.lastLon = c[0];
            curRun.lastLat = c[1];
          } else {
            // Bridge smoothly from previous adjacent non-high-seas cell so color transitions have zero gap
            const seedPts =
              curRun && Math.hypot(c[0] - curRun.lastLon, c[1] - curRun.lastLat) < 2.2
                ? [[curRun.lastLon, curRun.lastLat], pt]
                : [pt];
            curRun = { col, pts: seedPts, lastLon: c[0], lastLat: c[1] };
            runs.push(curRun);
          }
          const sovText = c[3] ? `${c[3]} EEZ` : "Coastal EEZ";
          api.addHitCircle(pt, 9, `<b>Cell ${i + 1}/162: ${sovText}</b>${labelForCat(c[2])}`);
        }
        runs.forEach((run) => {
          if (run.pts.length >= 2) {
            api.drawPolyline(run.pts, {
              color: run.col,
              width: 4.3,
              alpha: 0.96,
              smooth: false,
              halo: T.isDark ? "rgba(12,20,34,0.88)" : "rgba(255,255,255,0.90)",
            });
          } else if (run.pts.length === 1) {
            api.drawDot(run.pts[0], 3.0, { fill: run.col, stroke: T.strokeContrast, strokeWidth: 1.0, alpha: 0.96 });
          }
        });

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
          const pRec = findPortRec(rm.P, s.name);
          if (pRec) {
            api.addHitCircle(pt, 12, formatPortTooltip(pRec, { extraTop: "MSC Irina (MD5/Jade) scheduled port call" }));
          } else {
            api.addHitCircle(pt, 12, `<b>${s.name}</b>MSC Irina (MD5/Jade) deep-water transshipment call`);
          }
        });
      }

    // =========================================================================
    // E. FACT 3 GLOBAL DETOUR RISK & SILKY DIJKSTRA BYPASSES (#9/detours)
    // =========================================================================
    } else if (mapMode === "detour_lab") {
      const f = state.detourFocus || "global_risk";
      if (f === "global_risk") {
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.10, scale: 0.68 });
        finishGlobe();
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
          const isLow = c[3] < 8 && !c[5];
          const rad = isLow
            ? Math.max(1.2, Math.min(2.3, 1.0 + Math.sqrt(Math.max(1, c[2])) * 0.06))
            : Math.max(2.4, Math.min(8.2, 1.6 + Math.sqrt(Math.max(1, c[2])) * 0.16));
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fillStyle = detourCellColor(c[3], T);
          ctx.globalAlpha = c[3] >= 30 ? 0.92 : c[3] >= 8 ? 0.72 : 0.24;
          ctx.fill();
          if (c[3] >= 40 || c[5]) {
            ctx.strokeStyle = T.strokeContrast;
            ctx.lineWidth = c[5] ? 1.4 : 0.95;
            ctx.globalAlpha = 0.95;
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
          { name: "Panama",          dx: -12, dy: 16,  align: "right", col: T.red },
          { name: "Gibraltar",       dx: -12, dy: 14,  align: "right", col: T.red },
          { name: "Bab el-Mandeb",   dx: -12, dy: 18,  align: "right", col: T.red },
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
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.11, scale: 0.72 });
        finishRegionalMask(0.86);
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
              color: T.teal, count: 4, speed: 0.022, time, radius: 3.9, alpha: 0.95, smooth: true, gentleSmooth: true, stride: 2,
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
      drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.15 : 0.12, scale: 0.68 });

      const hopColors = T.isDark
        ? ["#f87171", "#fb923c", "#38bdf8", "#7dd3fc"]
        : ["#B84F49", "#D67E2C", "#1C7392", "#5C97B8"];
      const hopAlphas = [0.96, 0.88, 0.82, 0.74];
      const hopWidths = [
        { thin: 1.25, med: 2.15, thick: 3.10 },
        { thin: 1.10, med: 1.90, thick: 2.75 },
        { thin: 0.98, med: 1.68, thick: 2.40 },
        { thin: 0.85, med: 1.50, thick: 2.10 },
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
      finishGlobe();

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
            color: T.teal, count: 5, speed: 0.022 * sp, time, radius: 4.1, alpha: 0.96, smooth: true, gentleSmooth: true, stride: 3,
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
      drawAllEdgesSubtle(api, cache, { baseAlpha: 0.12, scale: 0.68 });
      finishGlobe();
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
          color: T.teal, width: 2.2, alpha: 0.78, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 3,
        });
      }
      finishGlobe();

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
          strokeEdgeBucket(api, cache, sb.tiers[t].lo, stp.col, stp.loW * 0.78, stp.loA * 0.92);
          strokeEdgeBucket(api, cache, sb.tiers[t].hi, stp.col, stp.hiW * 0.78, stp.hiA);
        });
        if (sb.closed.length) {
          strokeEdgeBucket(api, cache, sb.closed, T.red, 2.0, 0.88, [5, 4]);
        }

        // Bypass polyline inside clipped Robinson globe, then 50m coastline mask & oval rim
        const det = rm.detours && rm.detours[scen];
        if (det) {
          drawSegmentedPolyline(api, det.bypass_segs, {
            color: T.teal, width: 2.4, alpha: 0.88, dash: [6, 5], smooth: true, gentleSmooth: true, stride: 3, halo: true,
          });
        }
        finishGlobe();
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

        // Live floating ocean-corridor callout pills on unexposed oceans (exact % change)
        const lpToPct = (lp) => (Math.exp(lp / 100) - 1) * 100;
        const callouts = rs.callouts || {};
        const corrs = sb.arrs.corridors || {};
        Object.keys(callouts).forEach((ck) => {
          if (ck === "intra_asia" && scen === "hex_40348") return;
          const anchor = callouts[ck];
          const cRec = corrs[ck];
          if (!cRec) return;
          const val = cRec[metric];
          const valPct = lpToPct(val);
          const dec = metric === "k" ? 1 : 0;
          const sign = valPct > 0.05 ? "+" : valPct < -0.05 ? "−" : "";
          const txt = `${anchor.label}: ${sign}${Math.abs(valPct).toFixed(dec)}%`;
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
            const vq = lpToPct(rq / scQ), vk = lpToPct(rk / scK), vx = lpToPct(rx / scX);
            const fmt = (v, d) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(d)}%`;
            const multQ = Math.exp((rq / scQ) / 100).toFixed(2);
            tip = `<b>${lbl}</b>Freight Δq: <strong>${fmt(vq, 0)} (${multQ}×)</strong> · Cost Δκ: <strong>${fmt(vk, 2)}</strong><br>Cargo ΔΞ: <strong>${fmt(vx, 0)}</strong> · Baseline: ${sp.slots.toFixed(1)}M TEU`;
          }
          api.addHitCircle([sp.lo, sp.la], 11, tip);
        }
      }

    // =========================================================================
    // J. REAL EAST & SE ASIAN NETWORK: TAIWAN BLOCKADE & COUNTERBLOCKADE (#27)
    // =========================================================================
    } else if (mapMode === "taiwan_blockade" || mapMode === "taiwan_counterblockade") {
      const isCounter = mapMode === "taiwan_counterblockade";
      const twData = window.TAIWAN_BLOCKADE_DATA || null;
      const twStage = state.twStage != null ? Number(state.twStage) : 2;
      const twView = state.twView || (twStage < 2 ? "zones" : "reroute");

      function drawPolyRing(pts, { fill, stroke, lineWidth = 1.1, dash = null, alpha = 1.0, hatch = false }) {
        if (!pts || pts.length < 3) return;
        const scr = pts.map((pt) => api.project(pt));
        ctx.save();
        api.resetScreen();
        ctx.beginPath();
        ctx.moveTo(scr[0][0], scr[0][1]);
        for (let k = 1; k < scr.length; k++) ctx.lineTo(scr[k][0], scr[k][1]);
        ctx.closePath();
        if (fill) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (hatch) {
          ctx.save();
          ctx.clip();
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          scr.forEach(([x, y]) => {
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
          });
          ctx.globalAlpha = T.isDark ? 0.42 : 0.32;
          ctx.strokeStyle = stroke || T.amber;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          const h = maxY - minY;
          for (let x = minX - h; x <= maxX + h; x += 7) {
            ctx.moveTo(x, minY);
            ctx.lineTo(x + h, maxY);
          }
          ctx.stroke();
          ctx.restore();
        }
        if (stroke) {
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          if (dash) ctx.setLineDash(dash);
          ctx.stroke();
        }
        ctx.restore();
      }

      function drawHexMarker(pt, radius, { fill, stroke, lineWidth = 0.85, alpha = 0.95 }) {
        const [cx, cy] = api.project(pt);
        ctx.save();
        api.resetScreen();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i - Math.PI / 6;
          const x = cx + radius * Math.cos(ang);
          const y = cy + radius * Math.sin(ang);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
        ctx.restore();
      }

      if (!isCounter && twData) {
        if (twView === "zones") {
          // VIEW 1: Restricted waters — Campaign & gate polygons, 71 cut hex cells, and 6 Aug 2022 PLA drill zones
          drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.14 : 0.10, scale: 0.72 });

          // 71 certified restricted 100-km sea hex cells are tiled edge-to-edge cleanly under 50m coastlines above.
          // Add subtle campaign & gate outlines on top for geographic grouping.
          (twData.campaign_zone || []).forEach((z) => {
            drawPolyRing(z.pts, {
              fill: null, stroke: T.red, lineWidth: 1.0, dash: [4, 3], alpha: T.isDark ? 0.65 : 0.55,
            });
          });
          (twData.gate_zones || []).forEach((z) => {
            drawPolyRing(z.pts, {
              fill: null, stroke: T.red, lineWidth: 1.1, dash: [4, 3], alpha: T.isDark ? 0.72 : 0.62,
            });
          });

          // 6 official August 2022 PLA military exercise exclusion zones (crisp amber-crimson hatched boxes)
          (twData.exercise_2022 || []).forEach((z, idx) => {
            drawPolyRing(z.pts, {
              fill: T.amber,
              stroke: T.isDark ? "#fbbf24" : "#9a3412",
              lineWidth: 1.85,
              alpha: T.isDark ? 0.30 : 0.24,
              hatch: true,
            });
            const cx = z.pts.reduce((a, p) => a + p[0], 0) / z.pts.length;
            const cy = z.pts.reduce((a, p) => a + p[1], 0) / z.pts.length;
            api.addHitCircle(
              [cx, cy],
              14,
              `<b>2022 PLA Military Exercise Zone #${idx + 1}</b>Official Aug. 4–7, 2022 live-fire notice encircling Taiwan.<br>Model blockade extends these zones across <strong>71 restricted sea cells</strong> (Taiwan + Luzon &amp; Mindoro gates).`
            );
          });

          // Geographic & campaign annotations
          api.drawLabel("Mainland China", [113.5, 27.6], { dx: 0, dy: 0, align: "center", size: 12.5, weight: "600", color: T.ink });
          api.drawLabel("Taiwan Strait", [118.4, 24.4], { dx: -8, dy: 0, align: "right", size: 12, weight: "500", color: T.muted });
          api.drawLabel("Taiwan (−10.8 pp)", [120.9, 23.7], { dx: 0, dy: 0, align: "center", size: 12.5, weight: "700", color: T.red, pill: true });
          api.drawLabel("Aug. 2022 PLA military exercise zones (6)", [123.3, 25.8], {
            dx: 10, dy: -6, align: "left", size: 12.2, weight: "600", color: T.isDark ? "#fbbf24" : "#9a3412", pill: true,
          });
          api.drawLabel("Luzon Strait gate", [121.3, 19.8], { dx: 14, dy: 0, align: "left", size: 12, weight: "600", color: T.red, pill: true });
          api.drawLabel("Mindoro / PH gates", [122.4, 12.2], { dx: 12, dy: 2, align: "left", size: 12, weight: "600", color: T.red, pill: true });
          api.drawLabel("South China Sea", [113.2, 14.5], { dx: 0, dy: 0, align: "center", size: 12, weight: "500", color: T.muted });
          api.drawLabel("Philippine Sea", [129.6, 18.2], { dx: 0, dy: 0, align: "center", size: 12, weight: "500", color: T.muted });

          // Compact inline map legend (auto-sized, soft border)
          const legItems = [
            { kind: "box", color: T.isDark ? "#fbbf24" : "#9a3412", fill: T.amber, label: "2022 PLA exercise zones (6)" },
            { kind: "hex", color: T.red, label: "Restricted sea cells (71)" },
            { kind: "zone", color: T.red, label: "Campaign / gate zone" },
          ];
          ctx.save();
          api.resetScreen();
          ctx.font = `500 12px ${FONT}`;
          const legW = Math.ceil(20 + legItems.reduce((acc, it) => acc + ctx.measureText(it.label).width + 32, 0));
          const lx = mapRect[0] + 10, ly = mapRect[1] + mapRect[3] - 28;
          ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.94)";
          ctx.strokeStyle = T.frameBorder || T.pillStroke;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx, ly - 8, legW, 28, 4);
          ctx.fill();
          ctx.stroke();
          let cx = lx + 12;
          ctx.textBaseline = "middle";
          ctx.textAlign = "left";
          legItems.forEach((it) => {
            if (it.kind === "hex") {
              ctx.fillStyle = it.color;
              ctx.beginPath();
              for (let i = 0; i < 6; i++) {
                const a = (Math.PI / 3) * i - Math.PI / 6;
                const px = cx + 6 + 5.2 * Math.cos(a), py = ly + 6 + 5.2 * Math.sin(a);
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.fillStyle = it.kind === "box" ? (T.isDark ? "rgba(251,191,36,0.32)" : "rgba(217,119,6,0.25)") : "rgba(178,44,44,0.18)";
              ctx.strokeStyle = it.color;
              ctx.lineWidth = it.kind === "box" ? 1.5 : 1.0;
              ctx.fillRect(cx, ly + 1, 13, 10);
              ctx.strokeRect(cx, ly + 1, 13, 10);
            }
            ctx.fillStyle = T.ink;
            ctx.fillText(it.label, cx + 19, ly + 6);
            cx += ctx.measureText(it.label).width + 32;
          });
          ctx.restore();
        } else {
          // VIEW 2: Certified equilibrium cargo rerouting (crimson drops vs. teal diversion east of the Philippines)
          // 1. Campaign & gate exclusion zones + crisp hatched 2022 PLA military exercise zones on top of arcs
          (twData.campaign_zone || []).forEach((z) => {
            drawPolyRing(z.pts, {
              fill: T.red, stroke: T.red, lineWidth: 0.9, dash: [3, 3], alpha: T.isDark ? 0.18 : 0.14,
            });
          });
          (twData.gate_zones || []).forEach((z) => {
            drawPolyRing(z.pts, {
              fill: T.red, stroke: T.red, lineWidth: 0.95, dash: [3, 3], alpha: T.isDark ? 0.22 : 0.18,
            });
          });
          (twData.exercise_2022 || []).forEach((z) => {
            drawPolyRing(z.pts, {
              fill: T.amber,
              stroke: T.isDark ? "#fbbf24" : "#9a3412",
              lineWidth: 1.5,
              alpha: T.isDark ? 0.28 : 0.24,
              hatch: true,
            });
          });

          // 2–3. Certified equilibrium cargo adjustment arcs already rendered cleanly under 50m land polygons above
          const tealCol = T.isDark ? "#2dd4bf" : "#007a72";
          const redCol = T.isDark ? "#f87171" : "#b22c2c";

          // 4. Subtle animated vessel pulses along real eastern-Philippines rerouting corridors
          if (!motionPaused && twData.pulse_paths && twData.pulse_paths.length) {
            twData.pulse_paths.forEach((pts, idx) => {
              drawSegmentedPulses(api, [pts], {
                color: tealCol, count: 2, speed: 0.024 + idx * 0.002, time: time + idx * 3.1, radius: 3.3, smooth: false, stride: 1,
              });
            });
          }

          // 5. Certified proportional regional port change circles (hoverable!)
          const pBnd = twData.port_bound_bn || 150;
          (twData.ports || []).forEach((p) => {
            const r = Math.max(2.4, Math.min(9.5, 2.0 + 7.6 * Math.sqrt(Math.abs(p.delta_bn) / pBnd)));
            const fill = p.delta_bn >= 0 ? tealCol : redCol;
            api.drawDot([p.lon, p.lat], r, { fill, stroke: T.strokeContrast, strokeWidth: 1.0, alpha: 0.92 });
            const sign = p.delta_bn >= 0 ? "+" : "−";
            api.addHitCircle(
              [p.lon, p.lat],
              Math.max(r + 4, 9),
              `<b>${p.name}</b>Equilibrium cargo shift: <strong>${sign}$${Math.abs(p.delta_bn).toFixed(1)}B</strong><br>Baseline routed cargo: $${p.base_bn.toFixed(1)}B`
            );
          });

          // Clean labels (explicitly identify sage-tinted China so figure-ground stays crystal clear)
          api.drawLabel("China (+0.16 pp gain)", [108.5, 29.8], {
            dx: 0, dy: 0, align: "center", size: 11.8, weight: "600", color: tealCol,
          });
          api.drawLabel("Blockade & 2022 drill zones", [122.4, 24.6], {
            dx: 16, dy: -6, align: "left", size: 12.2, weight: "600", color: redCol, pill: true,
          });
          api.drawLabel("Cargo diverts east of Philippines ↑", [127.0, 14.5], {
            dx: 8, dy: 0, align: "left", size: 12.2, weight: "600", color: tealCol, pill: true,
          });
          api.drawLabel("Malacca", [100.8, 2.8], { dx: -8, dy: 2, align: "right", size: 12, weight: "600", color: T.ink });

          // Compact auto-sized inline map legend (soft border)
          const rLegItems = [
            { kind: "line", color: tealCol, label: "Cargo rises (rerouted)" },
            { kind: "line", color: redCol, label: "Cargo falls" },
            { kind: "zone", color: T.isDark ? "#fbbf24" : "#9a3412", label: "2022 drill / blockade zone" },
            { kind: "dot",  color: T.muted, label: "Port Δ$" },
          ];
          ctx.save();
          api.resetScreen();
          ctx.font = `500 12px ${FONT}`;
          const rLegW = Math.ceil(18 + rLegItems.reduce((acc, it) => acc + ctx.measureText(it.label).width + 30, 0));
          const lx = mapRect[0] + 10, ly = mapRect[1] + mapRect[3] - 28;
          ctx.fillStyle = T.isDark ? "rgba(15,23,42,0.92)" : "rgba(255,255,255,0.94)";
          ctx.strokeStyle = T.frameBorder || T.pillStroke;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx, ly - 8, rLegW, 28, 4);
          ctx.fill();
          ctx.stroke();
          let cx = lx + 12;
          ctx.textBaseline = "middle";
          ctx.textAlign = "left";
          rLegItems.forEach((it) => {
            if (it.kind === "line") {
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 3.0;
              ctx.beginPath();
              ctx.moveTo(cx, ly + 6);
              ctx.lineTo(cx + 15, ly + 6);
              ctx.stroke();
            } else if (it.kind === "zone") {
              ctx.fillStyle = "rgba(217,119,6,0.22)";
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 1.3;
              ctx.fillRect(cx, ly + 1, 13, 10);
              ctx.strokeRect(cx, ly + 1, 13, 10);
            } else {
              ctx.fillStyle = it.color;
              ctx.beginPath();
              ctx.arc(cx + 6, ly + 6, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = T.ink;
            ctx.fillText(it.label, cx + 20, ly + 6);
            cx += ctx.measureText(it.label).width + 30;
          });
          ctx.restore();
        }
      } else {
        drawAllEdgesSubtle(api, cache, { baseAlpha: T.isDark ? 0.12 : 0.09, scale: 0.68 });
        strokeEdgeBucket(api, cache, cache.malaccaDirect.lo, T.red, 0.65, 0.20, [4, 4]);
        strokeEdgeBucket(api, cache, cache.malaccaDirect.hi, T.red, 1.55, 0.44, [5, 5]);
        finishRegionalMask(0.84);
        const showBypasses = state.showBypasses !== false;
        if (twData) {
          (twData.campaign_zone || []).forEach((z) => {
            drawPolyRing(z.pts, { fill: T.red, stroke: T.red, lineWidth: 0.85, dash: [3, 3], alpha: T.isDark ? 0.18 : 0.14 });
          });
          (twData.gate_zones || []).forEach((z) => {
            drawPolyRing(z.pts, { fill: T.red, stroke: T.red, lineWidth: 0.85, dash: [3, 3], alpha: T.isDark ? 0.22 : 0.18 });
          });
        }
        const malDet = rm.detours && rm.detours.hex_40348;
        if (showBypasses && malDet) {
          drawSegmentedPolyline(api, malDet.bypass_segs, {
            color: T.amber, width: 4.0, alpha: 0.96, frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true, arrows: [0.35, 0.72],
          });
          if (malDet.bypass2_segs) {
            drawSegmentedPolyline(api, malDet.bypass2_segs, {
              color: T.teal, width: 2.6, alpha: 0.88, dash: [5, 4], frac: progress, smooth: true, gentleSmooth: true, stride: 2, halo: true,
            });
          }
          if (!motionPaused && progress > 0.85) {
            drawSegmentedPulses(api, malDet.bypass_segs, {
              color: T.amber, count: 4, speed: 0.026, time, radius: 4.1, smooth: true, gentleSmooth: true, stride: 2,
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
        api.drawPulseRing([120.8, 23.8], 12, { color: T.red, time, active: !motionPaused });
        api.drawCrossMarker([120.8, 23.8], 6.5, { color: T.red });
        api.drawLabel("Taiwan blockade (−10.8 pp)", [120.8, 23.8], {
          dx: 16, dy: -16, size: 13.5, weight: "600", color: T.red, pill: true,
        });

        const regHubs = {
          Shanghai:  { dx: -9,  dy: -9,  align: "right" },
          Singapore: { dx: -9,  dy: 12,  align: "right" },
        };
        (rm.P || []).forEach((p) => {
          const lbl = regHubs[p[0]];
          if (!lbl && p[0] !== "Ningbo" && p[0] !== "Kaohsiung") return;
          api.drawDot([p[2], p[3]], 4.0, { fill: T.ink, stroke: T.strokeContrast, strokeWidth: 1.5 });
          if (lbl) {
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
    }

    finishGlobe();
    ctx.restore();

    // Delicate 1px editorial border around framed regional maps (drawn cleanly on top of clip)
    if (!useRobinson && !isHubGrid) {
      ctx.save();
      rawApi.resetScreen();
      rawApi.roundedRectPath(ctx, mapRect[0] + 0.5, mapRect[1] + 0.5, mapRect[2] - 1, mapRect[3] - 1, 5);
      ctx.strokeStyle = T.frameBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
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
