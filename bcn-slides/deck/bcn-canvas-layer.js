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

  function fmtSignedNum(v, dec = 2, showPlus = false) {
    const absStr = Math.abs(v).toFixed(dec);
    if (v < -1e-9) return `−${absStr}`;
    if (showPlus && v > 1e-9) return `+${absStr}`;
    return absStr;
  }

  function drawHaloLabel(ctx, text, x, y, opts, T) {
    const size = opts.size || 14;
    const weight = opts.weight || "600";
    const color = opts.color || T.ink;
    const align = opts.align || "left";
    const baseline = opts.baseline || "middle";
    const dx = opts.dx || 0;
    const dy = opts.dy || 0;
    const px = x + dx;
    const py = y + dy;
    ctx.save();
    ctx.font = `${weight} ${size}px ${opts.font || FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.strokeStyle = T.bg;
    ctx.lineWidth = opts.haloWidth || 4.6;
    ctx.strokeText(text, px, py);
    ctx.fillStyle = color;
    ctx.fillText(text, px, py);
    ctx.restore();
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

  // Palette definitions matching V27 paper blue/red (7-stop stretched upper blue for crisp Inset A detail)
  const PAL_DIV_LIGHT = [
    [166, 46, 56],   // strong loss red (-2.0)
    [224, 146, 142], // mild loss (-0.5)
    [245, 246, 248], // zero neutral (0.0)
    [168, 202, 228], // mild gain (+1.3)
    [82, 138, 192],  // medium gain (+2.8)
    [35, 76, 146],   // strong gain (+4.8)
    [18, 36, 98],    // peak hub gain (+7.8)
  ];
  const PAL_DIV_DARK = [
    [220, 72, 82],
    [194, 114, 118],
    [44, 53, 70],
    [72, 112, 166],
    [86, 138, 218],
    [122, 164, 246],
    [178, 202, 255],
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
      items.push({ ti, t, path, cx, cy, rad });
    }

    // Project the 10 unmodeled official Barcelona tracts so 0 interior holes remain
    const unmodeledItems = [];
    const unmodList = data.unmodeled || [];
    for (let ui = 0; ui < unmodList.length; ui++) {
      const t = unmodList[ui];
      if (customBbox) {
        if (t.c[0] < minLon - 0.035 || t.c[0] > maxLon + 0.035 || t.c[1] < minLat - 0.035 || t.c[1] > maxLat + 0.035) {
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
      unmodeledItems.push({ t, path, cx, cy, rad });
    }

    // Project 10 official Barcelona district boundaries (exact WGS84 shared arcs)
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

    // Project real Catalan landmass, surrounding metro municipalities, outer city silhouette & 20 survey areas
    const spRoot = window.BCN_SPATIAL || {};
    const sp = spRoot.basemap;
    const buildPathFromRings = (rings) => {
      if (!rings || !rings.length) return null;
      const p = new Path2D();
      rings.forEach((ring) => {
        if (!ring || ring.length < 3) return;
        const [x0, y0] = proj(ring[0][0], ring[0][1]);
        p.moveTo(x0, y0);
        for (let i = 1; i < ring.length; i++) {
          const [xi, yi] = proj(ring[i][0], ring[i][1]);
          p.lineTo(xi, yi);
        }
        p.closePath();
      });
      return p;
    };
    const landPath = sp ? buildPathFromRings(sp.landRings) : null;
    const metroPath = sp ? buildPathFromRings(sp.metroRings) : null;
    const cityOutlinePath = sp ? buildPathFromRings(sp.cityOutline) : null;
    let survey20Path = null;
    if (spRoot.surveyAreas20 && spRoot.surveyAreas20.length) {
      survey20Path = new Path2D();
      spRoot.surveyAreas20.forEach((a) => {
        (a.r || []).forEach((ring) => {
          if (!ring || ring.length < 3) return;
          const [x0, y0] = proj(ring[0][0], ring[0][1]);
          survey20Path.moveTo(x0, y0);
          for (let i = 1; i < ring.length; i++) {
            const [xi, yi] = proj(ring[i][0], ring[i][1]);
            survey20Path.lineTo(xi, yi);
          }
          survey20Path.closePath();
        });
      });
    }

    const pxPerKm = scale / 111.32;
    const entry = { key, items, unmodeledItems, distPath, landPath, metroPath, cityOutlinePath, survey20Path, proj, pxPerKm };
    tractProjMap.set(key, entry);
    return entry;
  }

  // Cached diagonal hatch pattern for non-residential industrial/port polygons
  let hatchLight = null;
  let hatchDark = null;
  function getPortHatch(ctx, isDark) {
    if (isDark && hatchDark) return hatchDark;
    if (!isDark && hatchLight) return hatchLight;
    const pc = document.createElement("canvas");
    pc.width = 10; pc.height = 10;
    const pctx = pc.getContext("2d");
    pctx.fillStyle = isDark ? "#1e293b" : "#dfe5ec";
    pctx.fillRect(0, 0, 10, 10);
    pctx.strokeStyle = isDark ? "rgba(148,163,184,0.32)" : "rgba(100,116,139,0.34)";
    pctx.lineWidth = 1.4;
    pctx.beginPath();
    pctx.moveTo(-2, 10); pctx.lineTo(10, -2);
    pctx.moveTo(0, 12); pctx.lineTo(12, 0);
    pctx.stroke();
    const pat = ctx.createPattern(pc, "repeat");
    if (isDark) hatchDark = pat; else hatchLight = pat;
    return pat;
  }

  function drawBcnChoropleth(api, rect, colorFn, opts = {}) {
    const ctx = api.ctx;
    const T = api.theme;
    const cache = getTractProjections(rect, opts.bbox || null, opts.pad || null);
    if (!cache) return null;

    const useBasemap = opts.basemap !== false;
    const useFrame = opts.frame || useBasemap;
    const sp = window.BCN_SPATIAL && window.BCN_SPATIAL.basemap;
    const nonResSet = opts.maskPort && sp && sp.nonResIds ? new Set(sp.nonResIds.map(String)) : null;

    ctx.save();
    if (useFrame) {
      api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], 5);
      // Real Mediterranean Sea water fills entire frame (zero aspect-ratio sea cliffs!)
      ctx.fillStyle = useBasemap
        ? (api.isDark ? "#0b1e33" : "#cfe4f4")
        : (api.isDark ? "#0d1424" : "#f7f9fc");
      ctx.fill();
      ctx.clip();
    }

    // Real official Catalan metropolitan landmass & surrounding municipal context
    if (useBasemap && cache.landPath) {
      ctx.fillStyle = api.isDark ? "#141e30" : "#eef0f3";
      ctx.fill(cache.landPath, "evenodd");
      // Subtle surrounding municipal boundaries (L'Hospitalet, Badalona, El Prat, Esplugues, Sant Cugat...)
      if (cache.metroPath) {
        ctx.strokeStyle = api.isDark ? "rgba(148,163,184,0.14)" : "rgba(100,116,139,0.20)";
        ctx.lineWidth = opts.bbox ? 0.9 : 0.55;
        ctx.stroke(cache.metroPath);
      }
      // Crisp subtle real Catalan coastline stroke
      ctx.strokeStyle = api.isDark ? "rgba(125,211,252,0.22)" : "rgba(56,112,158,0.28)";
      ctx.lineWidth = opts.bbox ? 1.15 : 0.75;
      ctx.stroke(cache.landPath);
    }

    // Subtle cartographic watermarks on full-city maps
    if (useBasemap && !opts.bbox && opts.showGeoLabels !== false) {
      const [seaX, seaY] = cache.proj(2.214, 41.352);
      ctx.save();
      ctx.translate(seaX, seaY);
      ctx.rotate(-0.62);
      ctx.font = `italic 500 12px ${FONT}`;
      ctx.fillStyle = api.isDark ? "rgba(125,211,252,0.44)" : "rgba(38,94,142,0.52)";
      ctx.textAlign = "center";
      ctx.fillText("Mediterranean Sea", 0, 0);
      ctx.restore();

      const ctxPlaces = [
        { txt: "Collserola",    lon: 2.096, lat: 41.436, align: "left" },
        { txt: "L'Hospitalet",  lon: 2.114, lat: 41.366, align: "right" },
        { txt: "Badalona",      lon: 2.238, lat: 41.448, align: "right" },
      ];
      ctx.save();
      ctx.font = `italic 500 10.6px ${FONT}`;
      ctx.fillStyle = api.isDark ? "rgba(148,163,184,0.38)" : "rgba(100,116,139,0.52)";
      ctxPlaces.forEach((pl) => {
        const [px, py] = cache.proj(pl.lon, pl.lat);
        const padL = pl.align === "right" ? 64 : 14;
        const padR = pl.align === "left" ? 64 : 12;
        if (px > rect[0] + padL && px < rect[0] + rect[2] - padR && py > rect[1] + 18 && py < rect[1] + rect[3] - 18) {
          ctx.textAlign = pl.align;
          ctx.fillText(pl.txt, px, py);
        }
      });
      ctx.restore();
    }

    ctx.globalAlpha = opts.alpha != null ? opts.alpha : 1.0;
    ctx.lineJoin = "round";
    const isDarkRamp = !!opts.darkRamp;
    const seamCol = isDarkRamp
      ? "rgba(255,255,255,0.18)"
      : (api.isDark ? "rgba(10,16,28,0.30)" : "rgba(15,23,42,0.13)");
    const seamW = opts.bbox ? 0.38 : 0.18;

    // 1. Render the 10 unmodeled official Barcelona tracts first so 0 interior holes remain
    const unmodFill = isDarkRamp
      ? (opts.unmodFill || "#252038")
      : (api.isDark ? "#232e42" : "#dde3ec");
    for (let i = 0; i < (cache.unmodeledItems || []).length; i++) {
      const it = cache.unmodeledItems[i];
      ctx.fillStyle = unmodFill;
      ctx.fill(it.path, "evenodd");
      ctx.strokeStyle = unmodFill;
      ctx.lineWidth = 0.55;
      ctx.stroke(it.path);
    }

    let highlightedItem = null;
    const hlId = opts.highlightId != null ? String(opts.highlightId) : null;

    // 2. Fill all 1,051 modeled tracts with same-color subpixel seam sealing
    for (let i = 0; i < cache.items.length; i++) {
      const it = cache.items[i];
      if (hlId && String(it.t.id) === hlId) highlightedItem = it;
      if (nonResSet && nonResSet.has(String(it.t.id))) {
        ctx.fillStyle = getPortHatch(ctx, api.isDark);
        ctx.fill(it.path, "evenodd");
      } else {
        const fc = colorFn(it.t, it.ti);
        ctx.fillStyle = fc;
        ctx.fill(it.path, "evenodd");
        ctx.strokeStyle = fc;
        ctx.lineWidth = 0.55;
        ctx.stroke(it.path);
      }
    }

    // 3. Crisp uniform hairline borders across all 1,061 contiguous tracts
    ctx.strokeStyle = seamCol;
    ctx.lineWidth = seamW;
    for (let i = 0; i < (cache.unmodeledItems || []).length; i++) {
      ctx.stroke(cache.unmodeledItems[i].path);
    }
    for (let i = 0; i < cache.items.length; i++) {
      ctx.stroke(cache.items[i].path);
    }

    // Subtle muted label inside masked Port / Zona Franca peninsula
    if (nonResSet && !opts.bbox && opts.showGeoLabels !== false) {
      const [px, py] = cache.proj(2.138, 41.342);
      ctx.save();
      ctx.font = `600 10.5px ${FONT}`;
      ctx.fillStyle = api.isDark ? "rgba(203,213,225,0.75)" : "rgba(71,85,105,0.82)";
      ctx.textAlign = "center";
      ctx.fillText("Port / Zona Franca", px, py);
      ctx.font = `500 9.6px ${FONT}`;
      ctx.fillText("(0.07% pop.)", px, py + 11.5);
      ctx.restore();
    }

    // Crisp 10-district boundaries (or exact 20 survey-area boundaries when requested)
    if (opts.surveyAreas20 && cache.survey20Path) {
      ctx.lineWidth = opts.bbox ? 1.65 : 1.05;
      ctx.strokeStyle = api.isDark ? "rgba(241,245,249,0.52)" : "rgba(15,23,42,0.46)";
      ctx.stroke(cache.survey20Path);
    } else if (opts.districts !== false) {
      ctx.lineWidth = opts.bbox ? 1.40 : 0.82;
      ctx.strokeStyle = isDarkRamp
        ? "rgba(255,255,255,0.44)"
        : (api.isDark ? "rgba(241,245,249,0.34)" : "rgba(15,23,42,0.30)");
      ctx.stroke(cache.distPath);
    }

    // Crisp outer Barcelona municipal perimeter so city silhouette pops cleanly off surrounding metro land
    if (useBasemap && cache.cityOutlinePath) {
      ctx.lineWidth = opts.bbox ? 1.55 : 1.05;
      ctx.strokeStyle = isDarkRamp
        ? "rgba(255,255,255,0.52)"
        : (api.isDark ? "rgba(203,213,225,0.46)" : "rgba(30,41,59,0.42)");
      ctx.stroke(cache.cityOutlinePath);
    }

    // Active click-selected tract highlight glow
    if (highlightedItem) {
      ctx.save();
      ctx.strokeStyle = api.isDark ? "#fbbf24" : "#f59e0b";
      ctx.lineWidth = opts.bbox ? 3.4 : 2.6;
      ctx.stroke(highlightedItem.path);
      ctx.beginPath();
      ctx.arc(highlightedItem.cx, highlightedItem.cy, opts.bbox ? 9 : 6.5, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.restore();
    }

    // Compact 2 km scale bar + N mark in bottom-right Mediterranean Sea corner (or 500 m micro-scalebar in zoom insets!)
    if (opts.scaleBar && !opts.bbox && cache.pxPerKm > 8) {
      const barKm = cache.pxPerKm * 2 > 110 ? 1 : 2;
      const barPx = cache.pxPerKm * barKm;
      const sx = rect[0] + rect[2] - barPx - 16;
      const sy = rect[1] + rect[3] - 18;
      ctx.save();
      ctx.strokeStyle = api.isDark ? "rgba(203,213,225,0.74)" : "rgba(30,41,59,0.68)";
      ctx.fillStyle = api.isDark ? "rgba(203,213,225,0.80)" : "rgba(30,41,59,0.76)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4); ctx.lineTo(sx, sy); ctx.lineTo(sx + barPx, sy); ctx.lineTo(sx + barPx, sy - 4);
      ctx.stroke();
      ctx.font = `600 11.5px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText(`${barKm} km`, sx + barPx * 0.5, sy - 7);
      const nx = sx - 16, ny = sy - 2;
      ctx.beginPath();
      ctx.moveTo(nx, ny - 13); ctx.lineTo(nx + 4, ny); ctx.lineTo(nx, ny - 3); ctx.lineTo(nx - 4, ny); ctx.closePath();
      ctx.fill();
      ctx.font = `700 9.5px ${FONT}`;
      ctx.fillText("N", nx, ny - 16);
      ctx.restore();
    } else if (opts.miniScaleBar && opts.bbox && cache.pxPerKm > 24) {
      const barKm = cache.pxPerKm * 0.5 > 36 ? 0.5 : 1.0;
      const barLbl = barKm < 1 ? "500 m" : "1 km";
      const barPx = cache.pxPerKm * barKm;
      const pillW = Math.max(barPx + 18, 56);
      const bx = rect[0] + rect[2] - pillW - 8;
      const by = rect[1] + rect[3] - 26;
      ctx.save();
      api.roundedRectPath(ctx, bx, by, pillW, 20, 3);
      ctx.fillStyle = api.isDark ? "rgba(13,20,36,0.76)" : "rgba(255,255,255,0.82)";
      ctx.fill();
      const sx = bx + (pillW - barPx) * 0.5;
      const sy = by + 15.5;
      ctx.strokeStyle = api.isDark ? "#e2e8f0" : "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3); ctx.lineTo(sx, sy); ctx.lineTo(sx + barPx, sy); ctx.lineTo(sx + barPx, sy - 3);
      ctx.stroke();
      ctx.font = `600 9.8px ${FONT}`;
      ctx.fillStyle = api.isDark ? "#e2e8f0" : "#1e293b";
      ctx.textAlign = "center";
      ctx.fillText(barLbl, sx + barPx * 0.5, sy - 5);
      ctx.restore();
    }
    ctx.restore();

    if (useFrame) {
      ctx.save();
      api.roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], 5);
      ctx.strokeStyle = T.borderStrong || T.gridLine;
      ctx.lineWidth = 1.15;
      ctx.stroke();
      ctx.restore();
    }

    if (opts.tooltipFn || opts.onClickTract) {
      const [rx, ry, rw, rh] = rect;
      for (let i = 0; i < cache.items.length; i++) {
        const it = cache.items[i];
        if (it.cx >= rx && it.cx <= rx + rw && it.cy >= ry && it.cy <= ry + rh) {
          const tip = opts.tooltipFn ? opts.tooltipFn(it.t, it.ti) : "";
          const clickCb = opts.onClickTract ? () => opts.onClickTract(it.t, it.ti) : null;
          api.addHitScreenCircle([it.cx, it.cy], it.rad, tip, clickCb);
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
     1. TOURISM SCALE & SHORT-RUN FRICTION BENCHMARK (Slide 3)
     ======================================================================== */
  function drawTourismScale(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.tourismScale) || [];
    const rectTop = [648, 148, 896, 250];
    api.resetScreen();

    // TOP PANEL: Tourism share of economic activity (%)
    drawTitleText(ctx, "Tourism share of economic activity (%)", rectTop[0] + 18, rectTop[1] + 22, T, "left", 20);
    drawSubText(ctx, "Official Tourism Satellite Account / GVA benchmark (hover bars)", rectTop[0] + 18, rectTop[1] + 44, T, "left", 14);

    const x0 = rectTop[0] + 195;
    const x1 = rectTop[0] + rectTop[2] - 88;
    const y0 = rectTop[1] + 74;
    const rowH = 54;
    const maxVal = 15.0;

    ctx.save();
    [0, 5, 10, 15].forEach((v) => {
      const gx = x0 + (v / maxVal) * (x1 - x0);
      ctx.strokeStyle = v === 0 ? T.axis : T.gridLine;
      ctx.lineWidth = v === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(gx, y0 - 8);
      ctx.lineTo(gx, y0 + rows.length * rowH - 8);
      ctx.stroke();
      ctx.font = `400 13.5px ${FONT}`;
      ctx.fillStyle = T.muted;
      ctx.textAlign = "center";
      ctx.fillText(`${v}%`, gx, y0 + rows.length * rowH + 10);
    });
    ctx.restore();

    rows.forEach((r, idx) => {
      const cy = y0 + idx * rowH + 20;
      const barH = r.highlight ? 20 : 17;
      const bw = ((r.val / maxVal) * (x1 - x0)) * progress;
      const fill = r.highlight ? T.red : (idx === 0 ? (api.isDark ? "#6b82c4" : "#64748b") : T.blue);

      ctx.save();
      ctx.font = `${r.highlight ? "700" : "500"} 17.5px ${FONT}`;
      ctx.fillStyle = r.highlight ? T.red : T.ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.label, x0 - 14, cy);

      api.roundedRectPath(ctx, x0, cy - barH / 2, Math.max(4, bw), barH, 1.5);
      if (r.highlight) {
        ctx.fillStyle = fill;
        ctx.fill();
      } else {
        ctx.save();
        ctx.globalAlpha = api.isDark ? 0.28 : 0.18;
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 1.9;
        ctx.stroke();
      }

      ctx.font = `700 18px ${FONT}`;
      ctx.fillStyle = fill;
      ctx.textAlign = "left";
      ctx.fillText(`${r.val.toFixed(1)}%`, x0 + bw + 12, cy);
      ctx.restore();

      const details = [
        "World GDP share (WTTC Economic Impact Research, 2026).",
        "Spain GDP share (INE Tourism Satellite Account, 2025).",
        "Barcelona GVA share (Institut Metròpoli, 2026) · 16.0M city tourists & €10.4bn direct impact in 2025.",
      ];
      api.addHitRect([x0, cy - barH / 2 - 4, Math.max(40, bw + 74), barH + 8], `<b>${r.label}: ${r.val.toFixed(1)}%</b>${details[idx]}`);
    });

    // Subtle divider between top GVA benchmark and bottom Short-Run Puzzle
    ctx.save();
    ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(666, 418); ctx.lineTo(1526, 418); ctx.stroke();
    ctx.restore();

    // BOTTOM-LEFT: Rising resident backlash — clean Tufte 2-point slopegraph (41% -> 59%)
    const rectBL = [664, 456, 396, 224];
    drawTitleText(ctx, "Residents seeing city near limit (%)", rectBL[0] + 4, rectBL[1] - 10, T, "left", 17.5);
    const axBL = api.drawAxes(rectBL, {
      xRange: [-0.38, 1.38],
      yRange: [0, 74],
      xTicks: [{ v: 0, label: "2007" }, { v: 1, label: "2018" }],
      yTicks: [0, 25, 50, 75],
      pad: { left: 46, right: 20, top: 14, bottom: 34 },
    });
    const capPts = [
      { x: 0, v: 41, col: api.isDark ? "#94a3b8" : "#64748b", solid: false, tip: "2007 Municipal Survey: 41% of residents saw Barcelona nearing its tourist capacity." },
      { x: 1, v: 59, col: T.red, solid: true, tip: "2018 Municipal Survey: 59% saw Barcelona nearing its limit (+18 pp rise; up to 55% in Barri Gòtic wanting fewer tourists locally)." },
    ];
    const pStart = axBL.toPx(0, 41);
    const pEnd = axBL.toPx(1, lerp(41, 59, progress));
    ctx.save();
    // Subtle vertical guides at 2007 and 2018
    ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1.2;
    [0, 1].forEach((xv) => {
      const [gx, gy0] = axBL.toPx(xv, 0);
      const [, gy1] = axBL.toPx(xv, 72);
      ctx.beginPath(); ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy1); ctx.stroke();
    });
    // Subtle shaded wedge under slope
    ctx.beginPath();
    ctx.moveTo(pStart[0], axBL.toPx(0, 0)[1]);
    ctx.lineTo(pStart[0], pStart[1]);
    ctx.lineTo(pEnd[0], pEnd[1]);
    ctx.lineTo(pEnd[0], axBL.toPx(1, 0)[1]);
    ctx.closePath();
    ctx.fillStyle = T.red; ctx.globalAlpha = api.isDark ? 0.10 : 0.06; ctx.fill();
    ctx.globalAlpha = 1;
    // Crisp slope segment
    ctx.strokeStyle = T.red; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(pStart[0], pStart[1]); ctx.lineTo(pEnd[0], pEnd[1]); ctx.stroke();
    ctx.restore();

    capPts.forEach((b, idx) => {
      const [bx, by] = idx === 0 ? pStart : pEnd;
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = b.solid ? b.col : T.bg; ctx.fill();
      ctx.strokeStyle = b.solid ? T.bg : b.col; ctx.lineWidth = b.solid ? 2.0 : 2.6; ctx.stroke();
      ctx.font = `700 17.5px ${MONO}`; ctx.fillStyle = b.col; ctx.textAlign = "center";
      ctx.fillText(`${b.v}%`, bx, by - 13);
      ctx.restore();
      api.addHitScreenCircle([bx, by], 18, `<b>${b.v}% near capacity</b>${b.tip}`);
    });
    api.drawScreenLabel("+18 pp ↗", [(pStart[0] + pEnd[0]) * 0.5 - 2, (pStart[1] + pEnd[1]) * 0.5 - 16], { align: "center", size: 14.5, weight: "700", color: T.red });

    // BOTTOM-RIGHT: Short-run basket vs. sticky housing contrast — sleek Tufte bullet bars
    const rectBR = [1096, 456, 444, 224];
    drawTitleText(ctx, "Why the short-run basket channel matters", rectBR[0] + 4, rectBR[1] - 10, T, "left", 17.5);
    const fricRows = [
      { lbl: "Cross-tract shopping", val: 91.5, txt: "91.5%", col: T.blue, tip: "91.5% of resident local card spending takes place outside the home census tract." },
      { lbl: "Jan→Jul tourist surge", val: 47.0, txt: "+47%", col: T.red,  tip: "Median Barcelona tract sees a +47% tourist spending surge from January to July (+41–55% IQR)." },
      { lbl: "Quarterly lease reset", val: 10.0, txt: "~10%", col: T.teal, tip: "Only ~10% of rental leases turn over per quarter (Incasòl), keeping incumbent within-year rent shifts tiny (<0.01 lp)." },
    ];
    const fx0 = rectBR[0] + 178, fx1 = rectBR[0] + rectBR[2] - 66;
    fricRows.forEach((fr, idx) => {
      const cy = rectBR[1] + 40 + idx * 60;
      const bw = (fr.val / 100) * (fx1 - fx0) * progress;
      const barH = 12;
      ctx.save();
      ctx.font = `500 15.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(fr.lbl, fx0 - 12, cy);
      // Hairline reference track
      ctx.strokeStyle = T.gridLine; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(fx0, cy); ctx.lineTo(fx1, cy); ctx.stroke();
      // Slim sharp bullet bar
      api.roundedRectPath(ctx, fx0, cy - barH / 2, Math.max(4, bw), barH, 1.5);
      ctx.fillStyle = fr.col; ctx.globalAlpha = 0.85; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = `700 16px ${MONO}`; ctx.fillStyle = fr.col; ctx.textAlign = "left";
      ctx.fillText(fr.txt, fx0 + bw + 9, cy + 0.5);
      ctx.restore();
      api.addHitRect([rectBR[0], cy - 22, rectBR[2], 44], `<b>${fr.lbl}: ${fr.txt}</b>${fr.tip}`);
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
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg;
      ctx.lineWidth = 4.2;
      ctx.fillStyle = col;
      ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
      ctx.strokeText(base, cx, y); ctx.fillText(base, cx, y); cx += wBase;
      ctx.font = `${italic}${wt} ${subSz}px ${FONT}`;
      ctx.strokeText(sub, cx, y + 4.5); ctx.fillText(sub, cx, y + 4.5); cx += wSub;
      if (suffix) {
        ctx.font = `${italic}${wt} ${sz}px ${FONT}`;
        ctx.strokeText(suffix, cx + 1, y); ctx.fillText(suffix, cx + 1, y); cx += wSuf + 1;
      }
      if (sub2) {
        ctx.font = `${wt} ${subSz}px ${FONT}`;
        ctx.strokeText(sub2, cx, y + 4.5); ctx.fillText(sub2, cx, y + 4.5);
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
      drawSubTag("E", P.subChar + "0", xPiv - 12, yPiv + (isGain ? 21 : 22), {
        align: "right",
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

    // Left: LIVE 1,051-TRACT BARCELONA PERCOLATION WAVE MAP (Real July–Jan 2018 exposures!)
    const data = window.BCN_TRACTS;
    const pw = window.BCN_SPATIAL && window.BCN_SPATIAL.percWave;
    const waveCfg = [
      { key: "r0",   title: "Round 0 (Direct d): Tourist shock hits central commercial hubs", pal: [[245,244,248],[252,202,164],[242,118,86],[198,46,62],[122,18,46]], darkPal: [[28,36,52],[112,48,54],[186,66,68],[238,108,82],[253,196,136]], col: T.red,  unit: "Direct tourist injection dᵢ" },
      { key: "r1",   title: "Round 1 (Γᵥ d): Commuting & ownership carry income to residential tracts", pal: [[242,246,252],[188,214,244],[116,162,222],[54,104,186],[24,48,136]], darkPal: [[26,38,58],[52,82,136],[82,126,204],[124,168,246],[186,214,255]], col: T.blue, unit: "Round-1 income wave (Γᵥ d)ₙ" },
      { key: "r2",   title: "Round 2 (M d): Workers re-spend locally across neighborhood shops", pal: [[240,250,248],[172,228,218],[86,188,174],[18,134,124],[8,78,76]], darkPal: [[24,42,46],[36,96,94],[52,158,148],[84,212,196],[168,244,234]], col: T.teal, unit: "Round-2 induced sales (M d)ⱼ" },
      { key: "full", title: "Full (I − M)⁻¹ d: Citywide sales exposure (€1 direct → €1.32 total)", pal: PAL_MAGMA, darkPal: PAL_MAGMA, col: T.blue, unit: "Full exposure [(I − M)⁻¹ d]ᵢ" },
    ];
    const wc = waveCfg[Math.min(maxR, 3)];
    drawTitleText(ctx, wc.title, rectL[0] + 4, rectL[1] - 10, T, "left", 18.5);

    if (data && pw) {
      const vec = pw[wc.key] || pw.full;
      const cap = (pw.q95 && pw.q95[wc.key]) || 12;
      const pal = api.isDark ? wc.darkPal : wc.pal;
      const stops = [0, cap * 0.12, cap * 0.34, cap * 0.68, cap * 1.15];
      const mapRect = [rectL[0], rectL[1] + 2, rectL[2], rectL[3] - 4];

      const cacheP = drawBcnChoropleth(
        api,
        mapRect,
        (_t, ti) => rampColor(vec[ti] || 0, stops, pal),
        {
          alpha: clamp(0.35 + 0.65 * progress, 0, 1),
          maskPort: true,
          scaleBar: true,
          tooltipFn: (t, ti) => {
            const barri = data.barris[t.b] || "Barcelona";
            const distri = data.distris[t.d] || "";
            return `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
              + `Round 0 direct shock d: <strong>+${(pw.r0[ti] || 0).toFixed(2)} lp</strong><br>`
              + `Round 1 income Γᵥ d: <strong>+${(pw.r1[ti] || 0).toFixed(2)} lp</strong><br>`
              + `Round 2 re-spending M d: <strong>+${(pw.r2[ti] || 0).toFixed(2)} lp</strong><br>`
              + `Full (I−M)⁻¹ d: <strong>+${(pw.full[ti] || 0).toFixed(2)} lp</strong>`;
          },
        }
      );

      // Animated expanding pulse waves + curved percolation spokes radiating from Barri Gòtic
      if (cacheP) {
        const core = cacheP.proj(2.176, 41.383); // Barri Gòtic / Ciutat Vella hub
        const spokes = [
          [2.138, 41.387], // Les Corts
          [2.156, 41.404], // Vila de Gràcia
          [2.202, 41.400], // Poblenou
          [2.189, 41.441], // Sant Andreu / Trinitat
          [2.142, 41.425], // Horta / Guinardó
          [2.154, 41.375], // Poble-sec / Sants
        ];
        ctx.save();
        api.roundedRectPath(ctx, mapRect[0], mapRect[1], mapRect[2], mapRect[3], 5);
        ctx.clip();

        // Expanding ripple rings from tourist core
        for (let k = 0; k < 2; k++) {
          const ph = (time * 0.45 + k * 0.5) % 1;
          const maxRad = maxR === 0 ? 52 : (maxR === 1 ? 150 : 210);
          ctx.beginPath();
          ctx.arc(core[0], core[1], 10 + ph * maxRad, 0, Math.PI * 2);
          ctx.strokeStyle = wc.col;
          ctx.globalAlpha = (1 - ph) * 0.55;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (maxR >= 1) {
          spokes.forEach((ll, si) => {
            const dst = cacheP.proj(ll[0], ll[1]);
            const mx = (core[0] + dst[0]) * 0.5 + (si % 2 === 0 ? -18 : 18);
            const my = (core[1] + dst[1]) * 0.5 - 16;
            ctx.beginPath();
            ctx.moveTo(core[0], core[1]);
            ctx.quadraticCurveTo(mx, my, dst[0], dst[1]);
            ctx.strokeStyle = maxR === 1 ? T.blue : (maxR === 2 ? T.teal : "#f59e0b");
            ctx.globalAlpha = 0.58;
            ctx.lineWidth = 2.0;
            ctx.stroke();

            const u = (time * 0.48 + si * 0.17) % 1;
            const px = (1 - u) * (1 - u) * core[0] + 2 * (1 - u) * u * mx + u * u * dst[0];
            const py = (1 - u) * (1 - u) * core[1] + 2 * (1 - u) * u * my + u * u * dst[1];
            ctx.globalAlpha = 0.95;
            ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff"; ctx.fill();
            ctx.strokeStyle = maxR === 1 ? T.blue : (maxR === 2 ? T.teal : T.red);
            ctx.lineWidth = 2.0; ctx.stroke();
          });
        }
        // Core hub marker
        ctx.beginPath(); ctx.arc(core[0], core[1], 6.8, 0, Math.PI * 2);
        ctx.fillStyle = T.red; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.0; ctx.stroke();
        ctx.restore();

        // Compact legend pill top-left inside map (generous 316 px width so text never clips!)
        ctx.save();
        api.roundedRectPath(ctx, mapRect[0] + 12, mapRect[1] + 12, 316, 54, 5);
        ctx.fillStyle = T.pillFill; ctx.fill();
        ctx.strokeStyle = T.borderStrong || T.gridLine; ctx.lineWidth = 1.1; ctx.stroke();
        ctx.font = `700 13.5px ${FONT}`; ctx.fillStyle = wc.col; ctx.textAlign = "left";
        ctx.fillText(wc.unit, mapRect[0] + 22, mapRect[1] + 31);
        const cg = ctx.createLinearGradient(mapRect[0] + 22, 0, mapRect[0] + 214, 0);
        pal.forEach((rgb, i) => cg.addColorStop(i / (pal.length - 1), `rgb(${rgb.join(",")})`));
        ctx.fillStyle = cg;
        ctx.fillRect(mapRect[0] + 22, mapRect[1] + 40, 192, 10);
        ctx.font = `500 11.8px ${MONO}`; ctx.fillStyle = T.muted;
        ctx.fillText(`0 → ${cap.toFixed(1)}+ lp`, mapRect[0] + 222, mapRect[1] + 49);
        ctx.restore();
      }
    }

    // Right: Cumulative €100 Neumann sum bars — slim Tufte styling (click any bar to step wave!)
    drawTitleText(ctx, "Cumulative city sales per €100 tourist inflow", rectR[0] + 68, rectR[1] - 10, T, "left", 19.5);
    const ax = api.drawAxes(rectR, {
      xRange: [-0.6, 3.6],
      yRange: [0, 150],
      xLabel: "Click any bar to step Barcelona percolation wave",
      yLabel: "Cumulative sales (€)",
      xTicks: [{ v: 0, label: "h = 0" }, { v: 1, label: "h ≤ 1" }, { v: 2, label: "h ≤ 2" }, { v: 3, label: "h → ∞" }],
      yTicks: [0, 50, 100, 132],
      pad: { left: 72, right: 20, top: 20, bottom: 54 },
    });

    const cumVals = [100.0, 124.5, 130.5, 132.4];
    const labels = ["Direct only (d)", "+ Round 1 (Md)", "+ Round 2 (M²d)", "Full (I−M)⁻¹d"];
    cumVals.forEach((v, idx) => {
      const active = idx <= maxR;
      const isCur = idx === maxR;
      const [bx, by] = ax.toPx(idx, v * progress);
      const [, yBase] = ax.toPx(idx, 0);
      const barW = 52;
      ctx.save();
      api.roundedRectPath(ctx, bx - barW / 2, by, barW, Math.max(2, yBase - by), 1.5);
      if (isCur) {
        ctx.fillStyle = T.blue; ctx.fill();
      } else if (active) {
        ctx.save(); ctx.globalAlpha = api.isDark ? 0.28 : 0.18; ctx.fillStyle = T.blue; ctx.fill(); ctx.restore();
        ctx.strokeStyle = T.blue; ctx.lineWidth = 1.9; ctx.stroke();
      } else {
        ctx.fillStyle = T.gridLine; ctx.fill();
      }
      ctx.font = `${isCur ? "700" : "500"} 15.8px ${MONO}`;
      ctx.fillStyle = isCur ? T.blue : (active ? T.ink : T.muted);
      ctx.textAlign = "center";
      ctx.fillText(`€${v.toFixed(1)}`, bx, by - 10);
      ctx.restore();
      api.addHitRect(
        [bx - barW / 2, by - 20, barW, yBase - by + 24],
        `<b>${labels[idx]}</b>Cumulative sales: <strong>€${v.toFixed(1)}</strong> per €100 shock<br>Added by this round: +€${rounds[idx].toFixed(1)}<br><span class="tt-muted">Click to show wave on Barcelona map</span>`,
        () => api.updateInteractive({ percRound: idx })
      );
    });
  }

  /* ========================================================================
     5. SPATIAL COVARIANCE PHASE PLANE & COUPLED WATERFALL (Slide 12, Eq. 2.16)
     ======================================================================== */
  function drawSpatialCov(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const reg = state.covRegime || "bcn";
    const rectL = [56, 166, 718, 456];
    const rectR = [824, 166, 720, 456];
    const sc = (window.BCN_CHARTS && window.BCN_CHARTS.spatialCov) || { uniform: 1.07, incCov: 0, shopCov: 0.59, totalIncWt: 1.65 };

    // Exact Corollary A.1 two-district calibration matching V27 Barcelona aggregate benchmark:
    //   Homogeneous gain W0 = (Y0/VR0)*(Hbar - Omegabar)*pbar = +1.07 lp
    //   Price-spread scale  S = (Y0/VR0)*Delta_p = 3.61 lp per unit tilt (delta^H - delta^Omega)
    //   Zero-welfare frontier: delta^H - delta^Omega = -W0/S = -0.2964
    const W0 = sc.uniform; // 1.07
    const cZero = W0 / 3.61; // 0.2964

    // ------------------------------------------------------------------------
    // LEFT PANEL: 2D Spatial Overlap Phase Plane (delta^Omega vs. delta^H)
    // ------------------------------------------------------------------------
    drawTitleText(ctx, "Spatial overlap phase plane (fixed aggregate net exports)", rectL[0] + 74, rectL[1] - 10, T, "left", 19.2);
    const xMin = -0.54, xMax = 0.36;
    const yMin = -0.42, yMax = 0.36;
    const axL = api.drawAxes(rectL, {
      xRange: [xMin, xMax],
      yRange: [yMin, yMax],
      xLabel: "Shopping tilt toward Core  δΩ  (← separated | shared →)",
      yLabel: "Earning tilt toward Core  δH",
      xTicks: [
        { v: -0.4, label: "−0.4" },
        { v: -0.2, label: "−0.2" },
        { v: 0.0,  label: "0" },
        { v: 0.2,  label: "+0.2" },
      ],
      yTicks: [
        { v: -0.4, label: "−0.4" },
        { v: -0.2, label: "−0.2" },
        { v: 0.0,  label: "0" },
        { v: 0.2,  label: "+0.2" },
      ],
      pad: { left: 74, right: 18, top: 18, bottom: 52 },
    });

    const [pxL, pyT] = axL.toPx(xMin, yMax);
    const [pxR, pyB] = axL.toPx(xMax, yMin);

    // Clipped interior shading & diagonal iso-welfare frontiers
    ctx.save();
    ctx.beginPath();
    ctx.rect(pxL, pyT, pxR - pxL, pyB - pyT);
    ctx.clip();

    // Soft blue zone: geography amplifies gain (delta^H > delta^Omega)
    ctx.beginPath();
    let pA = axL.toPx(xMin, yMax);
    ctx.moveTo(pA[0], pA[1]);
    pA = axL.toPx(xMax, yMax); ctx.lineTo(pA[0], pA[1]);
    pA = axL.toPx(yMax, yMax); ctx.lineTo(pA[0], pA[1]);
    pA = axL.toPx(yMin, yMin); ctx.lineTo(pA[0], pA[1]);
    pA = axL.toPx(xMin, yMin); ctx.lineTo(pA[0], pA[1]);
    ctx.closePath();
    ctx.fillStyle = T.blue;
    ctx.globalAlpha = api.isDark ? 0.11 : 0.06;
    ctx.fill();

    // Soft crimson zone: aggregate welfare turns negative (delta^H - delta^Omega < -cZero)
    ctx.beginPath();
    pA = axL.toPx(xMax, xMax - cZero); ctx.moveTo(pA[0], pA[1]);
    pA = axL.toPx(xMax, yMin);         ctx.lineTo(pA[0], pA[1]);
    pA = axL.toPx(yMin + cZero, yMin); ctx.lineTo(pA[0], pA[1]);
    ctx.closePath();
    ctx.fillStyle = T.red;
    ctx.globalAlpha = api.isDark ? 0.16 : 0.09;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Subtle origin crosshairs (delta^Omega = 0, delta^H = 0)
    const [ox, oy] = axL.toPx(0, 0);
    ctx.strokeStyle = T.muted; ctx.lineWidth = 1.0; ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(ox, pyT); ctx.lineTo(ox, pyB);
    ctx.moveTo(pxL, oy); ctx.lineTo(pxR, oy);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Diagonal 1: Zero spatial overlap iso-welfare line (delta^H = delta^Omega, W = +1.07 lp)
    const z0 = axL.toPx(-0.42, -0.42);
    const z1 = axL.toPx(0.36, 0.36);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(z0[0], z0[1]); ctx.lineTo(z1[0], z1[1]); ctx.stroke();

    // Diagonal 2: Sign-reversal frontier (delta^H - delta^Omega = -cZero, W = 0)
    const f0 = axL.toPx(yMin + cZero, yMin);
    const f1 = axL.toPx(xMax, xMax - cZero);
    ctx.setLineDash([6, 4]); ctx.strokeStyle = T.red; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.stroke();
    ctx.setLineDash([]);

    // Parallel angled labels riding cleanly along the two diagonal frontiers
    const diagAngle = Math.atan2(z1[1] - z0[1], z1[0] - z0[0]);
    const drawAngledLabel = (txt, xData, yData, col, dyOff, sz = 13.2) => {
      const [lx, ly] = axL.toPx(xData, yData);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(diagAngle);
      ctx.font = `600 ${sz}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 4.5;
      ctx.strokeText(txt, 0, dyOff);
      ctx.fillStyle = col;
      ctx.fillText(txt, 0, dyOff);
      ctx.restore();
    };
    drawAngledLabel("Zero overlap (+1.07 lp)", 0.16, 0.16, T.muted, -11, 13.0);
    drawAngledLabel("W = 0 frontier", 0.14, 0.14 - cZero, T.red, -11, 13.5);

    // Subtle unboxed corner region tags
    ctx.font = `600 13.8px ${FONT}`;
    ctx.textAlign = "left"; ctx.fillStyle = T.blue; ctx.globalAlpha = 0.85;
    const [tlx, tly] = axL.toPx(xMin + 0.025, yMax - 0.045);
    ctx.fillText("Geography amplifies gain (W > 1.07)", tlx, tly);
    ctx.textAlign = "right"; ctx.fillStyle = T.red; ctx.globalAlpha = 0.90;
    const [brx, bry] = axL.toPx(xMax - 0.02, yMin + 0.04);
    ctx.fillText("Aggregate loss (W < 0)", brx, bry);
    ctx.globalAlpha = 1;

    // Helper for clean halo text on the phase plane
    const drawPlaneTag = (txt, px, py, col, opts = {}) => {
      ctx.save();
      ctx.font = `${opts.weight || "700"} ${opts.size || 14.2}px ${FONT}`;
      ctx.textAlign = opts.align || "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 5.0;
      ctx.strokeText(txt, px, py);
      ctx.fillStyle = col;
      ctx.fillText(txt, px, py);
      ctx.restore();
    };

    // Active regime vectors & overlays
    const ptHom = axL.toPx(0, 0);
    const ptBcn = axL.toPx(-0.163, 0);
    const ptRes = axL.toPx(0.10, -0.30);

    if (reg === "bcn") {
      // Teal shift arrow from Homogeneous (0,0) -> Barcelona (-0.163, 0)
      const tipX = lerp(ptHom[0], ptBcn[0], progress);
      api.drawArrow([ptHom[0] - 7, ptHom[1]], [tipX + 9, ptBcn[1]], {
        color: T.teal, width: 2.8, headSize: 9,
      });
      drawPlaneTag("−Cov(Ω, Δp) = +0.59", (ptHom[0] + ptBcn[0]) * 0.5 - 8, ptBcn[1] - 20, T.teal, { size: 13.5 });
    } else if (reg === "resort") {
      // Crimson leakage + shopping vector from Homogeneous (0,0) -> Isolated Resort (+0.10, -0.30)
      const tx = lerp(ptHom[0], ptRes[0], progress);
      const ty = lerp(ptHom[1], ptRes[1], progress);
      api.drawArrow([ptHom[0] + 4, ptHom[1] + 6], [tx - 4, ty - 7], {
        color: T.red, width: 2.8, headSize: 9,
      });
      drawPlaneTag("Leakage −1.08", (ptHom[0] + ptRes[0]) * 0.5 - 12, (ptHom[1] + ptRes[1]) * 0.5 - 6, T.red, { align: "right", size: 13.2 });
      drawPlaneTag("Core shop −0.36", (ptHom[0] + ptRes[0]) * 0.5 - 12, (ptHom[1] + ptRes[1]) * 0.5 + 11, T.red, { align: "right", size: 13.0, weight: "600" });
    } else if (reg === "nonwork") {
      // Polarization dumbbell: Periphery (-0.486, +0.28) <-> Aggregate (-0.163, 0) <-> Core (+0.16, -0.28)
      const ptPer = axL.toPx(-0.486, 0.28);
      const ptCor = axL.toPx(0.16, -0.28);
      const p1 = [lerp(ptBcn[0], ptPer[0], progress), lerp(ptBcn[1], ptPer[1], progress)];
      const p2 = [lerp(ptBcn[0], ptCor[0], progress), lerp(ptBcn[1], ptCor[1], progress)];
      ctx.save();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = T.teal; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(ptBcn[0], ptBcn[1]); ctx.stroke();
      ctx.strokeStyle = T.red;
      ctx.beginPath(); ctx.moveTo(ptBcn[0], ptBcn[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Periphery commuter endpoint (+3.84 lp)
      ctx.beginPath(); ctx.arc(p1[0], p1[1], 7.8, 0, Math.PI * 2);
      ctx.fillStyle = T.teal; ctx.fill();
      ctx.strokeStyle = T.bg; ctx.lineWidth = 2.2; ctx.stroke();
      drawPlaneTag("Periphery commuters (+3.84 lp)", p1[0] + 13, p1[1] + 1, T.teal, { align: "left", size: 14 });
      api.addHitScreenCircle(p1, 16, `<b>Periphery commuters (n = 2): +3.84 lp</b>Commute to Core jobs (2δ₂ᴴ = +0.28) while shopping locally (2δ₂Ω = −0.49).`);

      // Core non-working endpoint (−0.52 lp, cleanly inside W < 0 zone!)
      ctx.beginPath(); ctx.arc(p2[0], p2[1], 7.8, 0, Math.PI * 2);
      ctx.fillStyle = T.red; ctx.fill();
      ctx.strokeStyle = T.bg; ctx.lineWidth = 2.2; ctx.stroke();
      drawPlaneTag("Core residents", p2[0] + 13, p2[1] - 7, T.red, { align: "left", size: 13.8 });
      drawPlaneTag("(−0.52 lp)", p2[0] + 13, p2[1] + 10, T.red, { align: "left", size: 13.4, weight: "600" });
      api.addHitScreenCircle(p2, 16, `<b>Core residents (n = 1): −0.52 lp</b>Work outside tourist Core (2δ₁ᴴ = −0.28) while facing high Core prices (2δ₁Ω = +0.16).`);
    }

    // Homogeneous benchmark marker (0, 0) — label tucked cleanly below-right in open whitespace
    ctx.beginPath(); ctx.arc(ptHom[0], ptHom[1], 5.2, 0, Math.PI * 2);
    ctx.fillStyle = T.bg; ctx.fill();
    ctx.strokeStyle = T.muted; ctx.lineWidth = 2.2; ctx.stroke();
    drawPlaneTag("Homogeneous (+1.07)", ptHom[0] + 11, ptHom[1] + 15, T.muted, { align: "left", weight: "600", size: 13.2 });
    api.addHitScreenCircle(ptHom, 13, `<b>Homogeneous benchmark: +1.07 lp</b>Uniform price rise with zero spatial overlap (H̄ᴿ = 95.7%, Ω̄ᴿ = 73.9%, Δp̄ = 6.12 lp).`);

    // Barcelona marker (-0.163, 0) — clickable!
    const bcnActive = reg === "bcn";
    ctx.beginPath(); ctx.arc(ptBcn[0], ptBcn[1], bcnActive ? 8.5 : 6.4, 0, Math.PI * 2);
    ctx.fillStyle = bcnActive ? T.blue : T.bg; ctx.fill();
    ctx.strokeStyle = bcnActive ? T.bg : T.blue; ctx.lineWidth = bcnActive ? 2.2 : 2.6; ctx.stroke();
    if (bcnActive) {
      ctx.beginPath(); ctx.arc(ptBcn[0], ptBcn[1], 11.5, 0, Math.PI * 2);
      ctx.strokeStyle = T.blue; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;
    }
    drawPlaneTag(
      reg === "nonwork" ? "Aggregate midpoint (+1.65)" : "Barcelona (+1.65 lp)",
      ptBcn[0],
      ptBcn[1] + 23,
      T.blue,
      { size: bcnActive ? 14.8 : 13.5, weight: bcnActive ? "700" : "600" }
    );
    api.addHitScreenCircle(
      ptBcn,
      18,
      `<b>Barcelona (Integrated City): +1.65 lp</b>Uniform resident factor claims (δᴴ ≈ 0) + separated local shopping (δΩ = −0.16) add +0.59 lp (+35%) above the homogeneous gain.<br><span class="tt-muted">Click to select Barcelona view</span>`,
      () => api.updateInteractive({ covRegime: "bcn" })
    );

    // Isolated Resort marker (+0.10, -0.30) — 2-line label cleanly inside crimson W < 0 zone!
    const resActive = reg === "resort";
    ctx.save();
    if (reg === "nonwork") ctx.globalAlpha = 0.30;
    ctx.beginPath(); ctx.arc(ptRes[0], ptRes[1], resActive ? 8.5 : 6.2, 0, Math.PI * 2);
    ctx.fillStyle = resActive ? T.red : T.bg; ctx.fill();
    ctx.strokeStyle = resActive ? T.bg : T.red; ctx.lineWidth = resActive ? 2.2 : 2.5; ctx.stroke();
    if (resActive) {
      ctx.beginPath(); ctx.arc(ptRes[0], ptRes[1], 11.5, 0, Math.PI * 2);
      ctx.strokeStyle = T.red; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (reg !== "nonwork") {
      drawPlaneTag("Isolated resort", ptRes[0] + 13, ptRes[1] - 7, T.red, {
        align: "left", size: resActive ? 14.4 : 13.4, weight: resActive ? "700" : "600",
      });
      drawPlaneTag("(−0.37 lp)", ptRes[0] + 13, ptRes[1] + 10, T.red, {
        align: "left", size: resActive ? 13.8 : 13.0, weight: "600",
      });
    }
    ctx.restore();
    api.addHitScreenCircle(
      ptRes,
      18,
      `<b>Isolated Resort (Enclave): −0.37 lp</b>Identical aggregate net exports (+1.07 lp benchmark), but external Core ownership (δᴴ = −0.30) and local Core shopping (δΩ = +0.10) flip aggregate welfare negative!<br><span class="tt-muted">Click to select Isolated Resort view</span>`,
      () => api.updateInteractive({ covRegime: "resort" })
    );

    ctx.restore(); // end interior clip

    // ------------------------------------------------------------------------
    // RIGHT PANEL: Coupled Live Spatial Covariance Waterfall / District Split
    // ------------------------------------------------------------------------
    const barW = 54;
    if (reg === "bcn") {
      drawTitleText(ctx, "2018 Barcelona welfare decomposition (income-weighted)", rectR[0] + 72, rectR[1] - 10, T, "left", 19.2);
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
        { lo: sc.uniform, hi: sc.uniform + sc.incCov, val: "0.00", col: T.muted, desc: "Income–shock spatial covariance: near zero because Barcelona residents hold ~96% of local factor claims uniformly across destinations" },
        { lo: sc.uniform, hi: sc.uniform + sc.shopCov, val: "+0.59 (35%)", col: T.teal, desc: "Negative shopping–shock covariance (−Cov(Ωᴿ, Δp) > 0): price spikes hit tourist hubs where residents shop less — 35% of total gain!" },
        { lo: 0, hi: sc.totalIncWt, val: "1.65 lp", col: T.blue, desc: "Income-weighted aggregate gain = 1.65 lp (population-weighted = 1.73 lp); tract income–cost correlation r = 0.91 offsets 74% of combined variance" },
      ];
      ctx.save();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.65;
      [[0, 1, sc.uniform], [1, 2, sc.uniform], [2, 3, sc.totalIncWt]].forEach(([i0, i1, yv]) => {
        const [xA, yPx] = ax.toPx(i0, yv * progress);
        const [xB] = ax.toPx(i1, yv * progress);
        ctx.beginPath(); ctx.moveTo(xA + barW / 2, yPx); ctx.lineTo(xB - barW / 2, yPx); ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();

      bars.forEach((b, idx) => {
        const isFinal = idx === bars.length - 1;
        const isZero = Math.abs(b.hi - b.lo) < 0.005;
        const [bx, yTop] = ax.toPx(idx, Math.max(b.lo, b.hi) * progress);
        const [, yBot] = ax.toPx(idx, Math.min(b.lo, b.hi) * progress);
        const h = Math.max(4, yBot - yTop);
        ctx.save();
        if (isZero) {
          ctx.strokeStyle = T.muted; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(bx - barW / 2, yTop); ctx.lineTo(bx + barW / 2, yTop); ctx.stroke();
        } else {
          api.roundedRectPath(ctx, bx - barW / 2, yTop, barW, h, 1.5);
          if (isFinal) {
            ctx.fillStyle = b.col; ctx.fill();
          } else {
            ctx.save(); ctx.globalAlpha = api.isDark ? 0.28 : 0.20; ctx.fillStyle = b.col; ctx.fill(); ctx.restore();
            ctx.strokeStyle = b.col; ctx.lineWidth = 2.0; ctx.stroke();
          }
        }
        ctx.font = `700 16px ${FONT}`; ctx.fillStyle = b.col === T.muted ? T.muted : b.col; ctx.textAlign = "center";
        ctx.fillText(b.val, bx, yTop - 11);
        ctx.restore();
        api.addHitRect([bx - barW / 2, yTop - 22, barW, h + 26], `<b>${b.val}</b>${b.desc}`);
      });
    } else if (reg === "resort") {
      drawTitleText(ctx, "Isolated resort: same aggregate exports, negative welfare", rectR[0] + 72, rectR[1] - 10, T, "left", 19.2);
      const ax = api.drawAxes(rectR, {
        xRange: [-0.6, 3.6],
        yRange: [-0.68, 1.48],
        xLabel: "Spatial covariance component",
        yLabel: "Aggregate welfare (log points)",
        xTicks: [
          { v: 0, label: "Homogeneous" },
          { v: 1, label: "+Income Cov" },
          { v: 2, label: "−Shopping Cov" },
          { v: 3, label: "Aggregate" },
        ],
        yTicks: [-0.5, 0.0, 0.5, 1.0],
        pad: { left: 68, right: 20, top: 20, bottom: 52 },
      });
      // Bold zero axis
      const [zx0, zy0] = ax.toPx(-0.6, 0);
      const [zx1] = ax.toPx(3.6, 0);
      ctx.save(); ctx.strokeStyle = T.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(zx0, zy0); ctx.lineTo(zx1, zy0); ctx.stroke(); ctx.restore();

      const bars = [
        { lo: 0,     hi: 1.07,  val: "+1.07",    col: api.isDark ? "#5d73b8" : "#6b79c2", below: false, desc: "Identical citywide homogeneous net-seller benchmark (+1.07 lp)!" },
        { lo: -0.01, hi: 1.07,  val: "−1.08",    col: T.red,  below: false, desc: "Negative income overlap (δᴴ = −0.30): outside owners & commuters capture Core price spikes." },
        { lo: -0.37, hi: -0.01, val: "−0.36",    col: T.red,  below: true,  desc: "Positive shopping overlap (δΩ = +0.10): residents still pay inflated Core prices." },
        { lo: -0.37, hi: 0,     val: "−0.37 lp", col: T.red,  below: true,  desc: "Aggregate resident welfare turns strictly negative (−0.37 lp) despite positive citywide tourist net exports!" },
      ];
      ctx.save();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.65;
      [[0, 1, 1.07], [1, 2, -0.01], [2, 3, -0.37]].forEach(([i0, i1, yv]) => {
        const [xA, yPx] = ax.toPx(i0, yv * progress);
        const [xB] = ax.toPx(i1, yv * progress);
        ctx.beginPath(); ctx.moveTo(xA + barW / 2, yPx); ctx.lineTo(xB - barW / 2, yPx); ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();

      bars.forEach((b, idx) => {
        const isFinal = idx === bars.length - 1;
        const [bx, yTop] = ax.toPx(idx, b.hi * progress);
        const [, yBot] = ax.toPx(idx, b.lo * progress);
        const h = Math.max(4, yBot - yTop);
        ctx.save();
        api.roundedRectPath(ctx, bx - barW / 2, yTop, barW, h, 1.5);
        if (isFinal) {
          ctx.fillStyle = b.col; ctx.fill();
        } else {
          ctx.save(); ctx.globalAlpha = api.isDark ? 0.28 : 0.20; ctx.fillStyle = b.col; ctx.fill(); ctx.restore();
          ctx.strokeStyle = b.col; ctx.lineWidth = 2.0; ctx.stroke();
        }
        ctx.font = `700 16px ${FONT}`; ctx.fillStyle = b.col; ctx.textAlign = "center";
        ctx.fillText(b.val, bx, b.below ? yBot + 19 : yTop - 11);
        ctx.restore();
        api.addHitRect([bx - barW / 2, yTop - 22, barW, h + 44], `<b>${b.val}</b>${b.desc}`);
      });
    } else {
      // Tab 3: Non-Working Core — identical aggregate (+1.65 lp), sharp district polarization
      drawTitleText(ctx, "Non-working Core: positive aggregate hides sharp polarization", rectR[0] + 72, rectR[1] - 10, T, "left", 19.2);
      const ax = api.drawAxes(rectR, {
        xRange: [-0.6, 3.6],
        yRange: [-1.1, 4.45],
        xLabel: "City aggregate vs. district-level incidence",
        yLabel: "Resident welfare (log points)",
        xTicks: [
          { v: 0, label: "Homogeneous" },
          { v: 1, label: "Aggregate" },
          { v: 2, label: "Core (n=1)" },
          { v: 3, label: "Periphery (n=2)" },
        ],
        yTicks: [-1, 0, 1, 2, 3, 4],
        pad: { left: 68, right: 20, top: 20, bottom: 52 },
      });
      // Bold zero line & subtle vertical separator between Aggregate and District Split
      const [zx0, zy0] = ax.toPx(-0.6, 0);
      const [zx1] = ax.toPx(3.6, 0);
      const [sx, syT] = ax.toPx(1.5, 4.3);
      const [, syB] = ax.toPx(1.5, -1.05);
      const [mx0, myA] = ax.toPx(1, 1.65);
      const [mx1] = ax.toPx(3.45, 1.65);
      ctx.save();
      ctx.strokeStyle = T.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(zx0, zy0); ctx.lineTo(zx1, zy0); ctx.stroke();
      ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(sx, syT); ctx.lineTo(sx, syB); ctx.stroke();
      // Dashed Aggregate = +1.65 reference extending across Core & Periphery
      ctx.strokeStyle = T.blue; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.moveTo(mx0 + barW / 2, myA); ctx.lineTo(mx1, myA); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      api.drawScreenLabel("Mean = +1.65", [ax.toPx(2.0, 1.65)[0], myA - 12], { align: "center", size: 13.5, weight: "600", color: T.blue });

      const bars = [
        { lo: 0,     hi: 1.07, val: "+1.07",    col: api.isDark ? "#5d73b8" : "#6b79c2", solid: false, below: false, desc: "Homogeneous net-seller benchmark (+1.07 lp)." },
        { lo: 0,     hi: 1.65, val: "+1.65 lp", col: T.blue, solid: true,  below: false, desc: "Aggregate welfare matches Barcelona (+1.65 lp), because citywide earning & shopping shares are unchanged." },
        { lo: -0.52, hi: 0,    val: "−0.52 lp", col: T.red,  solid: true,  below: true,  desc: "Core residents work outside the tourist sector while paying Core prices — strictly worse off (−0.52 lp)!" },
        { lo: 0,     hi: 3.84, val: "+3.84 lp", col: T.teal, solid: true,  below: false, desc: "Periphery commuters earn Core payroll while shopping in the low-price periphery (+3.84 lp)!" },
      ];
      bars.forEach((b, idx) => {
        const [bx, yTop] = ax.toPx(idx, b.hi * progress);
        const [, yBot] = ax.toPx(idx, b.lo * progress);
        const h = Math.max(4, yBot - yTop);
        ctx.save();
        api.roundedRectPath(ctx, bx - barW / 2, yTop, barW, h, 1.5);
        if (b.solid) {
          ctx.fillStyle = b.col; ctx.fill();
        } else {
          ctx.save(); ctx.globalAlpha = api.isDark ? 0.28 : 0.20; ctx.fillStyle = b.col; ctx.fill(); ctx.restore();
          ctx.strokeStyle = b.col; ctx.lineWidth = 2.0; ctx.stroke();
        }
        ctx.font = `700 16px ${FONT}`; ctx.fillStyle = b.col; ctx.textAlign = "center";
        ctx.fillText(b.val, bx, b.below ? yBot + 19 : yTop - 11);
        ctx.restore();
        api.addHitRect([bx - barW / 2, yTop - 22, barW, h + 44], `<b>${b.val}</b>${b.desc}`);
      });
    }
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
    api.drawCurve(pts1, { color: T.blue, width: 2.5, progress });
    rows.forEach((r, i) => {
      const [px, py] = ax1.toPx(i, r.bv);
      const [, yLo] = ax1.toPx(i, Math.max(0, r.bv - 1.96 * r.bv_se));
      const [, yHi] = ax1.toPx(i, Math.min(2.58, r.bv + 1.96 * r.bv_se));
      const isLast = i === rows.length - 1;
      ctx.save();
      ctx.strokeStyle = T.blue; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(px, yLo); ctx.lineTo(px, yHi);
      ctx.moveTo(px - 4, yLo); ctx.lineTo(px + 4, yLo);
      ctx.moveTo(px - 4, yHi); ctx.lineTo(px + 4, yHi);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? T.blue : T.bg; ctx.fill();
      ctx.strokeStyle = isLast ? T.bg : T.blue; ctx.lineWidth = isLast ? 1.8 : 2.4; ctx.stroke();
      // Offset number cleanly off the vertical CI bar with crisp bg halo
      ctx.font = `600 14.5px ${MONO}`;
      ctx.textAlign = isLast ? "right" : "left";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 4.8;
      const lx = isLast ? px - 10 : px + 10;
      const ly = py - 9;
      ctx.strokeText(r.bv.toFixed(3), lx, ly);
      ctx.fillStyle = T.blue;
      ctx.fillText(r.bv.toFixed(3), lx, ly);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Income slope bᵥ = <strong>${r.bv.toFixed(3)}</strong> (SE ${r.bv_se.toFixed(3)})<br>Destination slope b<sub>D</sub> = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})`);
    });

    // Crisp panel-2 title with true lowered subscript D (no raw ASCII underscore)
    ctx.save();
    let tx2 = rectBot[0] + 74;
    const ty2 = rectBot[1] - 8;
    ctx.fillStyle = T.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.font = `600 19.5px ${FONT}`;
    const pre2 = "Destination substitution slope ";
    ctx.fillText(pre2, tx2, ty2); tx2 += ctx.measureText(pre2).width;
    ctx.font = `italic 600 19.5px ${FONT}`;
    ctx.fillText("b", tx2, ty2); tx2 += ctx.measureText("b").width;
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText("D", tx2, ty2 + 4); tx2 += ctx.measureText("D").width + 5;
    ctx.font = `600 19.5px ${FONT}`;
    ctx.fillText("across exposure rounds", tx2, ty2);
    ctx.restore();

    const ax2 = api.drawAxes(rectBot, {
      xRange: [-0.4, 5.4],
      yRange: [-0.60, 0.05],
      xTicks: rows.map((r, i) => ({ v: i, label: r.h })),
      yTicks: [-0.5, -0.3, 0.0],
      xLabel: "Cumulative Neumann round h (Full = (I − M)⁻¹)",
      yLabel: "Dest. slope",
      pad: { left: 74, right: 20, top: 14, bottom: 52 },
    });

    const pts2 = rows.map((r, i) => ax2.toPx(i, r.bD));
    api.drawCurve(pts2, { color: T.red, width: 2.5, progress });
    rows.forEach((r, i) => {
      const [px, py] = ax2.toPx(i, r.bD);
      const [, yLo] = ax2.toPx(i, r.bD - 1.96 * r.bD_se);
      const [, yHi] = ax2.toPx(i, Math.min(0.04, r.bD + 1.96 * r.bD_se));
      const isLast = i === rows.length - 1;
      ctx.save();
      ctx.strokeStyle = T.red; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(px, yLo); ctx.lineTo(px, yHi);
      ctx.moveTo(px - 4, yLo); ctx.lineTo(px + 4, yLo);
      ctx.moveTo(px - 4, yHi); ctx.lineTo(px + 4, yHi);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? T.red : T.bg; ctx.fill();
      ctx.strokeStyle = isLast ? T.bg : T.red; ctx.lineWidth = isLast ? 1.8 : 2.4; ctx.stroke();
      ctx.font = `600 14.5px ${MONO}`;
      ctx.textAlign = isLast ? "right" : "left";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 4.8;
      const lx = isLast ? px - 10 : px + 10;
      const ly = py - 9;
      ctx.strokeText(r.bD.toFixed(3), lx, ly);
      ctx.fillStyle = T.red;
      ctx.fillText(r.bD.toFixed(3), lx, ly);
      ctx.restore();
      api.addHitScreenCircle([px, py], 14, `<b>Horizon h = ${r.h}</b>Destination slope b<sub>D</sub> = <strong>${r.bD.toFixed(3)}</strong> (SE ${r.bD_se.toFixed(3)})<br>Direct destination a<sub>D</sub> = <strong>${r.aD.toFixed(3)}</strong> (SE ${r.aD_se.toFixed(3)})`);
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
      if (layer === "welfare") return rampColor(t.v[0], [-2.0, -0.5, 0.0, 1.3, 2.8, 4.8, 7.8], divPal);
      if (layer === "income")  return rampColor(t.v[1], [1.5, 3.5, 5.5, 8.5, 13.0], incPal);
      if (layer === "cost")    return rampColor(t.v[2], [1.0, 2.2, 3.6, 5.8, 9.0], costPal);
      if (layer === "naive")   return rampColor(t.v[3], [-4.5, -1.8, 0.0, 1.3, 2.6, 4.0, 5.5], divPal);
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
        + `<span class="tt-sep"></span><span class="tt-muted">Tract ${t.id} · ${secLbl} · click to pin &amp; zoom</span>`;
    }

    const selId = state.selectedTractId != null ? String(state.selectedTractId) : null;
    const selTract = selId ? data.tracts.find((t) => String(t.id) === selId) : null;
    const onSelectTract = (t) => {
      const next = selId === String(t.id) ? null : String(t.id);
      api.updateInteractive({ selectedTractId: next });
    };
    const maskPort = state.maskPort !== false;

    api.resetScreen();

    // Split sector-map mode (Slide 23 tab 2)
    if (isSplit) {
      const rect = state.mapRect;
      drawBcnChoropleth(api, rect, colorForTract, {
        alpha: 0.96,
        tooltipFn: tooltipFor,
        maskPort: true,
        scaleBar: true,
      });
      let sy = rect[1] + 16;
      const lx = rect[0] + rect[2] - 246;
      ctx.save();
      api.roundedRectPath(ctx, lx - 10, sy - 8, 240, data.sectors.length * 22 + 14, 5);
      ctx.fillStyle = T.pillFill; ctx.fill();
      ctx.strokeStyle = T.borderStrong || T.gridLine; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      data.sectors.forEach((s, i) => {
        ctx.save();
        ctx.fillStyle = secPal[i];
        api.roundedRectPath(ctx, lx, sy, 13, 13, 2); ctx.fill();
        ctx.font = `600 13.2px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left";
        ctx.fillText(`${s.short} (κ=${s.kappa.toFixed(2)})`, lx + 19, sy + 10.5);
        ctx.restore();
        sy += 22;
      });
      return;
    }

    // FULL V27 FIGURE 3 NATIVE ATLAS LAYOUT + CLICK-TO-INSPECT:
    const rectMain = [56, 128, 590, 550];
    const cacheMain = drawBcnChoropleth(api, rectMain, colorForTract, {
      alpha: clamp(0.3 + 0.7 * progress, 0, 1),
      tooltipFn: tooltipFor,
      onClickTract: onSelectTract,
      highlightId: selId,
      maskPort,
      scaleBar: true,
    });
    if (!cacheMain) return;

    const lmA = (data.landmarks || []).find((x) => x.key === "A");
    const lmB = (data.landmarks || []).find((x) => x.key === "B");
    const boxA = lmA ? [lmA.lon - 0.022, lmA.lat - 0.014, lmA.lon + 0.022, lmA.lat + 0.014] : [2.154, 41.368, 2.200, 41.397];
    const boxB = selTract
      ? [selTract.c[0] - 0.022, selTract.c[1] - 0.014, selTract.c[0] + 0.022, selTract.c[1] + 0.014]
      : (lmB ? [lmB.lon - 0.022, lmB.lat - 0.014, lmB.lon + 0.022, lmB.lat + 0.014] : [2.167, 41.436, 2.213, 41.465]);

    // North-to-North (B top) and South-to-South (A bottom), matching SEA_25min so callout lines never cross!
    const rectInTop = [676, 146, 368, 244];
    const rectInBot = [676, 430, 368, 244];

    // Draw crisp inset locator frames, dashed callout connectors, and A/B/★ badges on main map
    const drawBadge = (px, py, key, col) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 9.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.font = `700 12px ${FONT}`; ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(key, px, py + 0.5);
      ctx.restore();
    };

    const callouts = [
      { bb: boxB, pt: selTract ? selTract.c : (lmB ? [lmB.lon, lmB.lat] : null), key: selTract ? "★" : "B", col: selTract ? T.amber : T.blue, targetRect: rectInTop },
      { bb: boxA, pt: lmA ? [lmA.lon, lmA.lat] : null, key: "A", col: T.red, targetRect: rectInBot },
    ];
    callouts.forEach(({ bb, pt, key, col, targetRect }) => {
      const [x0, y0] = cacheMain.proj(bb[0], bb[3]);
      const [x1, y1] = cacheMain.proj(bb[2], bb[1]);
      ctx.save();
      ctx.strokeStyle = key === "★" ? T.amber : (api.isDark ? "rgba(226,232,240,0.72)" : "rgba(30,41,59,0.62)");
      ctx.lineWidth = key === "★" ? 1.8 : 1.3;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      // Subtle parallel dashed connector from right edge of zoom box to left edge of 2.5× inset
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = key === "★" ? T.amber : (api.isDark ? "rgba(148,163,184,0.45)" : "rgba(100,116,139,0.42)");
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, (y0 + y1) * 0.5);
      ctx.lineTo(targetRect[0] - 2, targetRect[1] + targetRect[3] * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (pt) {
        const [px, py] = cacheMain.proj(pt[0], pt[1]);
        drawBadge(px, py, key, col);
      }
    });

    // MIDDLE COLUMN: TWO 2.5x LIVE VECTOR ZOOM INSETS (Top: B/Selected north, Bottom: A south)
    const inBTitle = selTract
      ? `★ ${data.barris[selTract.b] || "Selected"} — Detail (2.5×)`
      : "B: la Trinitat Vella — Detail (2.5×)";
    drawTitleText(ctx, inBTitle, rectInTop[0] + rectInTop[2] * 0.5, rectInTop[1] - 9, T, "center", 16.5);
    const cacheB = drawBcnChoropleth(api, rectInTop, colorForTract, {
      bbox: boxB, frame: true, maskPort, highlightId: selId, miniScaleBar: true,
      alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tooltipFor, onClickTract: onSelectTract,
    });
    if (cacheB) {
      const pt = selTract ? selTract.c : (lmB ? [lmB.lon, lmB.lat] : null);
      if (pt) {
        const [px, py] = cacheB.proj(pt[0], pt[1]);
        drawBadge(px, py, selTract ? "★" : "B", selTract ? T.amber : T.blue);
      }
      if (!selTract) {
        const [bx, by] = cacheB.proj(2.198, 41.448);
        ctx.save();
        ctx.font = `italic 500 10.2px ${FONT}`;
        ctx.fillStyle = api.isDark ? "rgba(148,163,184,0.65)" : "rgba(71,85,105,0.68)";
        ctx.textAlign = "center";
        ctx.fillText("Riu Besòs", bx, by);
        ctx.restore();
      }
    }
    if (selTract) {
      const rx = rectInTop[0] + rectInTop[2] - 74, ry = rectInTop[1] + 8;
      ctx.save();
      api.roundedRectPath(ctx, rx, ry, 66, 22, 4);
      ctx.fillStyle = T.pillFill; ctx.fill();
      ctx.strokeStyle = T.amber; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.font = `700 11.5px ${FONT}`; ctx.fillStyle = T.amber; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("Reset B", rx + 33, ry + 11.5);
      ctx.restore();
      api.addHitRect([rx, ry, 66, 22], "Reset Inset B to la Trinitat Vella", () => api.updateInteractive({ selectedTractId: null }));
    }

    drawTitleText(ctx, "A: el Barri Gòtic — Detail (2.5×)", rectInBot[0] + rectInBot[2] * 0.5, rectInBot[1] - 9, T, "center", 16.5);
    const cacheA = drawBcnChoropleth(api, rectInBot, colorForTract, {
      bbox: boxA, frame: true, maskPort, highlightId: selId, miniScaleBar: true,
      alpha: clamp(0.3 + 0.7 * progress, 0, 1), tooltipFn: tooltipFor, onClickTract: onSelectTract,
    });
    if (cacheA && lmA) {
      // Subtle neighborhood orientation tags inside 2.5× Barri Gòtic inset
      const microLbls = [
        { txt: "Eixample",    lon: 2.164, lat: 41.391 },
        { txt: "El Raval",    lon: 2.168, lat: 41.379 },
        { txt: "Barceloneta", lon: 2.189, lat: 41.379 },
      ];
      ctx.save();
      ctx.font = `italic 600 10.2px ${FONT}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = 3.2;
      ctx.strokeStyle = api.isDark ? "rgba(13,20,36,0.75)" : "rgba(255,255,255,0.78)";
      ctx.fillStyle = api.isDark ? "rgba(241,245,249,0.88)" : "rgba(15,23,42,0.78)";
      microLbls.forEach((m) => {
        const [mx, my] = cacheA.proj(m.lon, m.lat);
        ctx.strokeText(m.txt, mx, my);
        ctx.fillText(m.txt, mx, my);
      });
      ctx.restore();
      const [px, py] = cacheA.proj(lmA.lon, lmA.lat);
      drawBadge(px, py, "A", T.red);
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

      // Continuous SEA_25min step-polygon silhouette (soft translucent fill + crisp top stroke, zero internal walls)
      const [, yBaseH] = axH.toPx(xLo, 0);
      const drawMiniStep = (filterFn, fillCol, strokeCol) => {
        const segs = [];
        mainBins.forEach((pct, idx) => {
          const b0 = H.lo + idx * H.step;
          const b1 = b0 + H.step;
          if (b1 < xLo || b0 > xHi || !filterFn(b0)) return;
          const [px0, py] = axH.toPx(Math.max(xLo, b0), Math.min(yMax, pct * progress));
          const [px1] = axH.toPx(Math.min(xHi, b1), 0);
          segs.push([px0, px1, py]);
        });
        if (!segs.length) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(segs[0][0], yBaseH);
        segs.forEach(([x0p, x1p, yp]) => { ctx.lineTo(x0p, yp); ctx.lineTo(x1p, yp); });
        ctx.lineTo(segs[segs.length - 1][1], yBaseH);
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.globalAlpha = api.isDark ? 0.22 : 0.14;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        segs.forEach(([x0p, x1p, yp], si) => {
          if (si === 0) ctx.moveTo(x0p, yp); else ctx.lineTo(x0p, yp);
          ctx.lineTo(x1p, yp);
        });
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.restore();
      };
      if (hKey === "cost") {
        drawMiniStep(() => true, T.red, T.red);
      } else if (hKey === "welfare" || isNaive) {
        drawMiniStep((b0) => b0 < 0, T.red, T.red);
        drawMiniStep((b0) => b0 >= 0, T.blue, T.blue);
      } else {
        drawMiniStep(() => true, T.blue, T.blue);
      }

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

      // Live clicked-tract pin dropped straight onto histogram!
      if (selTract) {
        const sVal = layer === "income" ? selTract.v[1] : (layer === "cost" ? selTract.v[2] : (layer === "naive" ? selTract.v[3] : selTract.v[0]));
        const [sx, syt] = axH.toPx(clamp(sVal, xLo, xHi), yMax * 0.92);
        const [, syb] = axH.toPx(clamp(sVal, xLo, xHi), 0);
        ctx.strokeStyle = T.amber; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(sx, syt); ctx.lineTo(sx, syb); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, syt, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = T.amber; ctx.fill();
        ctx.strokeStyle = T.bg; ctx.lineWidth = 1.4; ctx.stroke();
      }

      ctx.font = `700 15px ${FONT}`; ctx.textAlign = "right";
      ctx.fillStyle = hKey === "cost" ? T.red : T.blue;
      ctx.fillText(isNaive ? `Naive (r = −0.61)` : `Full network: ${meanA.toFixed(2)}`, rightX + rightW - 14, histRect[1] + 24);
      ctx.font = `500 14.2px ${FONT}`;
      ctx.fillStyle = api.isDark ? "#cbd5e1" : "#475569";
      ctx.fillText(isNaive ? `Full network: ${meanB.toFixed(2)}` : `Direct round: ${meanB.toFixed(2)}`, rightX + rightW - 14, histRect[1] + 45);
      ctx.restore();
    }

    // Colorbar directly below histogram — gradient stops aligned EXACTLY to numeric stops with crisp 0.0 tick
    const legY = 410;
    const barW = rightW - 16;
    const barH = 14;
    const pal = layer === "income" ? incPal : (layer === "cost" ? costPal : divPal);
    const numStops = layer === "income" ? [1.5, 3.5, 5.5, 8.5, 13.0]
      : layer === "cost" ? [1.0, 2.2, 3.6, 5.8, 9.0]
      : layer === "naive" ? [-4.5, -1.8, 0.0, 1.3, 2.6, 4.0, 5.5]
      : [-2.0, -0.5, 0.0, 1.3, 2.8, 4.8, 7.8];
    const sMin = numStops[0], sMax = numStops[numStops.length - 1];
    ctx.save();
    const grad = ctx.createLinearGradient(rightX + 8, 0, rightX + 8 + barW, 0);
    pal.forEach((rgb, i) => {
      const frac = clamp((numStops[i] - sMin) / Math.max(1e-6, sMax - sMin), 0, 1);
      grad.addColorStop(frac, `rgb(${rgb.join(",")})`);
    });
    api.roundedRectPath(ctx, rightX + 8, legY, barW, barH, 3);
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 1; ctx.stroke();

    const zeroFrac = (layer === "welfare" || layer === "naive") ? clamp((0 - sMin) / (sMax - sMin), 0.1, 0.9) : 0.5;
    if (layer === "welfare" || layer === "naive") {
      const zx = rightX + 8 + barW * zeroFrac;
      ctx.strokeStyle = T.ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(zx, legY - 2); ctx.lineTo(zx, legY + barH + 3); ctx.stroke();
    }
    const ticks = layer === "income" ? ["+1.5", "+5.5", "+13.0 lp"]
      : layer === "cost" ? ["+1.0", "+3.6", "+9.0 lp"]
      : layer === "naive" ? ["−4.5", "0.0", "+5.5 lp"]
      : ["−2.0", "0.0", "+7.8 lp"];
    ctx.font = `500 14px ${MONO}`; ctx.fillStyle = T.muted;
    ctx.textAlign = "left";   ctx.fillText(ticks[0], rightX + 8, legY + 30);
    ctx.textAlign = "center"; ctx.fillText(ticks[1], rightX + 8 + barW * zeroFrac, legY + 30);
    ctx.textAlign = "right";  ctx.fillText(ticks[2], rightX + 8 + barW, legY + 30);

    // Compact A / B (or ★ Selected) / Mean comparison table card (bottom-right)
    const boxY = 454;
    const boxH = 220;
    api.roundedRectPath(ctx, rightX, boxY, rightW, boxH, 6);
    ctx.fillStyle = T.pillFill; ctx.fill();
    ctx.strokeStyle = T.borderStrong || T.gridLine; ctx.lineWidth = 1.2; ctx.stroke();

    const cols = [rightX + 14, rightX + 236, rightX + 306, rightX + 378, rightX + 456];
    ctx.font = `600 14.2px ${FONT}`; ctx.fillStyle = T.muted;
    ctx.textAlign = "left";  ctx.fillText("July vs. Jan 2018 (lp)", cols[0], boxY + 28);
    ctx.textAlign = "right"; ctx.fillText("Inc.", cols[1], boxY + 28);
    ctx.fillText("Cost", cols[2], boxY + 28);
    ctx.fillText("Net", cols[3], boxY + 28);
    ctx.fillText("Naive", cols[4], boxY + 28);

    ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(rightX + 14, boxY + 38); ctx.lineTo(rightX + rightW - 14, boxY + 38); ctx.stroke();

    const rowB = selTract
      ? {
          lbl: `★ ${(data.barris[selTract.b] || "Tract").slice(0, 19)}`,
          inc: `+${selTract.v[1].toFixed(2)}`,
          cost: selTract.v[2].toFixed(2),
          net: `${selTract.v[0] >= 0 ? "+" : ""}${selTract.v[0].toFixed(2)}`,
          naive: `${selTract.v[3] >= 0 ? "+" : "−"}${Math.abs(selTract.v[3]).toFixed(2)}`,
          accent: true,
        }
      : { lbl: "B · la Trinitat Vella", inc: "+3.46", cost: "1.76", net: "+1.69", naive: "+3.11" };

    const tblRows = [
      { lbl: "A · el Barri Gòtic",    inc: "+13.23", cost: "8.73", net: "+4.50", naive: "−4.21" },
      rowB,
      { lbl: "Barcelona Mean",        inc: "+4.74",  cost: "3.02", net: "+1.73", naive: "+1.79", bold: true },
      { lbl: "Median (98.5% gain)",   inc: "+4.42",  cost: "2.89", net: "+1.45", naive: "r=−.61" },
    ];
    tblRows.forEach((r, idx) => {
      const ry = boxY + 66 + idx * 34;
      if (idx === 2) {
        ctx.strokeStyle = T.gridLine;
        ctx.beginPath(); ctx.moveTo(rightX + 14, ry - 18); ctx.lineTo(rightX + rightW - 14, ry - 18); ctx.stroke();
      }
      if (r.accent) {
        ctx.fillStyle = api.isDark ? "rgba(251,191,36,0.12)" : "rgba(245,158,11,0.11)";
        ctx.fillRect(rightX + 8, ry - 16, rightW - 16, 26);
      }
      ctx.font = `${r.bold || r.accent ? "700" : "500"} 15px ${FONT}`;
      ctx.fillStyle = r.accent ? T.amber : (r.bold ? T.blue : T.ink);
      ctx.textAlign = "left"; ctx.fillText(r.lbl, cols[0], ry);
      ctx.font = `${r.bold || r.accent ? "700" : "500"} 14.5px ${MONO}`;
      ctx.textAlign = "right";
      ctx.fillStyle = T.blue; ctx.fillText(r.inc, cols[1], ry);
      ctx.fillStyle = T.red;  ctx.fillText(r.cost, cols[2], ry);
      ctx.fillStyle = r.bold ? T.blue : T.ink; ctx.fillText(r.net, cols[3], ry);
      ctx.fillStyle = r.naive.startsWith("−") || r.naive.startsWith("r=") ? T.red : T.muted;
      ctx.fillText(r.naive, cols[4], ry);
    });
    ctx.font = `500 13.5px ${FONT}`; ctx.fillStyle = T.muted; ctx.textAlign = "left";
    ctx.fillText("95% CI [0.05, 3.67] · €27/mo · click any tract on map to zoom & pin", rightX + 14, boxY + 202);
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
    // Centered ~74% frame matching SEA_25min histogram proportions, with clean inline legend underneath
    const rect = [208, 138, 1184, 468];

    const xLo = isNaiveCmp ? -4.0 : (hKey === "welfare" ? -1.8 : (hKey === "cost" ? 0.0 : -0.5));
    const xHi = isNaiveCmp ? 7.0 : (hKey === "welfare" ? 7.5 : (hKey === "cost" ? 10.0 : 13.5));
    const yMax = hKey === "income" ? 30 : 21;
    const mainCol = hKey === "cost" ? T.red : T.blue;
    const subMap = {
      welfare:   "Net resident welfare: 98.5% gain under Full Network vs. 81.4% under Direct Round (h = 0)",
      naive_cmp: "Omitting urban networks reverses the spatial distribution (r = −0.61 across 1,053 tracts)",
      income:    "Resident income growth: network spillovers add +1.27 lp above the direct round",
      cost:      "Living-cost growth: shopping links diffuse price spikes across residential tracts",
    };
    ctx.save();
    ctx.font = `500 16.5px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = "left";
    ctx.fillText(subMap[met] || subMap.welfare, rect[0] + 74, rect[1] - 10);
    ctx.restore();

    const ax = api.drawAxes(rect, {
      xRange: [xLo, xHi],
      yRange: [0, yMax],
      xLabel: "July vs. January 2018 change (log points, 0.25-lp bins)",
      yLabel: "Population share (%)",
      xTicks: isNaiveCmp ? [-4, -2, 0, 2, 4, 6] : (hKey === "welfare" ? [-1, 0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 4, 6, 8, 10, 12]),
      yTicks: hKey === "income" ? [0, 10, 20, 30] : [0, 5, 10, 15, 20],
      pad: { left: 74, right: 24, top: 20, bottom: 52 },
    });

    if (xLo < 0) {
      const [xz, yt] = ax.toPx(0, yMax);
      const [, yb] = ax.toPx(0, 0);
      ctx.save(); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.65;
      ctx.beginPath(); ctx.moveTo(xz, yt); ctx.lineTo(xz, yb); ctx.stroke(); ctx.restore();
    }

    const bins = series.full;
    const compBins = isNaiveCmp ? series.naive : (series.direct && series.direct.length ? series.direct : series.naive);
    const compLbl = isNaiveCmp ? "Naive Col (2)" : "Direct round (h = 0)";
    const compCol = isNaiveCmp ? T.red : (api.isDark ? "#cbd5e1" : "#334155");
    const [, yBase] = ax.toPx(xLo, 0);

    // Continuous SEA_25min step-polygon silhouette for Full Network (no internal vertical bar walls)
    const drawStepSilhouette = (filterFn, fillCol, strokeCol) => {
      const segs = [];
      bins.forEach((pct, idx) => {
        const b0 = H.lo + idx * H.step;
        const b1 = b0 + H.step;
        if (b1 < xLo || b0 > xHi || !filterFn(b0)) return;
        const [px0, py] = ax.toPx(Math.max(xLo, b0), Math.min(yMax, pct * progress));
        const [px1] = ax.toPx(Math.min(xHi, b1), 0);
        segs.push([px0, px1, py]);
      });
      if (!segs.length) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(segs[0][0], yBase);
      segs.forEach(([x0p, x1p, yp]) => { ctx.lineTo(x0p, yp); ctx.lineTo(x1p, yp); });
      ctx.lineTo(segs[segs.length - 1][1], yBase);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.globalAlpha = api.isDark ? 0.21 : 0.13;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      segs.forEach(([x0p, x1p, yp], si) => {
        if (si === 0) ctx.moveTo(x0p, yp); else ctx.lineTo(x0p, yp);
        ctx.lineTo(x1p, yp);
      });
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    };

    if (hKey === "cost") {
      drawStepSilhouette(() => true, T.red, T.red);
    } else if (hKey === "welfare" && xLo < 0) {
      drawStepSilhouette((b0) => b0 < 0, T.red, T.red);
      drawStepSilhouette((b0) => b0 >= 0, T.blue, T.blue);
    } else {
      drawStepSilhouette(() => true, T.blue, T.blue);
    }

    // Invisible interactive hit rectangles per bin so hover tooltips remain 100% live
    bins.forEach((pct, idx) => {
      const b0 = H.lo + idx * H.step;
      const b1 = b0 + H.step;
      if (b1 < xLo || b0 > xHi) return;
      const topPct = Math.max(pct, compBins[idx] || 0);
      if (topPct > 0.08) {
        const [px0, py] = ax.toPx(b0, Math.min(yMax, topPct * progress));
        const [px1] = ax.toPx(b1, 0);
        api.addHitRect(
          [px0, py, Math.max(8, px1 - px0), Math.max(12, yBase - py)],
          `<b>Bin [${b0.toFixed(2)}, ${b1.toFixed(2)}] lp</b>Full network pop. share: <strong>${pct.toFixed(2)}%</strong><br>${compLbl} pop. share: <strong>${(compBins[idx] || 0).toFixed(2)}%</strong>`
        );
      }
    });

    // Crisp comparison step outline (Direct round h=0 or Naive Col 2)
    ctx.save();
    ctx.strokeStyle = compCol;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    let started = false;
    compBins.forEach((pct, idx) => {
      const b0 = H.lo + idx * H.step;
      const b1 = b0 + H.step;
      if (b1 < xLo || b0 > xHi) return;
      const [px0, py] = ax.toPx(Math.max(xLo, b0), Math.min(yMax - 0.3, pct * progress));
      const [px1] = ax.toPx(Math.min(xHi, b1), 0);
      if (!started) { ctx.moveTo(px0, py); started = true; } else { ctx.lineTo(px0, py); }
      ctx.lineTo(px1, py);
    });
    ctx.stroke();
    ctx.restore();

    // Delicate vertical mean guides with non-overlapping unboxed top callouts
    const meanFull = series.meanFull;
    const meanComp = isNaiveCmp ? series.meanNaive : series.meanDirect;
    const fullRight = meanFull >= meanComp;

    const drawMeanGuide = (v, lbl, col, dash, alignRight) => {
      const [mx, yt] = ax.toPx(v, yMax);
      const [, yb] = ax.toPx(v, 0);
      ctx.save();
      ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(mx, yt); ctx.lineTo(mx, yb); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `700 15.5px ${FONT}`;
      ctx.textAlign = alignRight ? "left" : "right";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 5;
      const lx = mx + (alignRight ? 9 : -9);
      const ly = yt + 14;
      ctx.strokeText(lbl, lx, ly);
      ctx.fillStyle = col;
      ctx.fillText(lbl, lx, ly);
      ctx.restore();
    };

    drawMeanGuide(meanFull, `Full: ${meanFull.toFixed(2)} lp`, mainCol, [6, 4], fullRight);
    drawMeanGuide(
      meanComp,
      isNaiveCmp ? `Naive: ${meanComp.toFixed(2)} lp` : `Direct: ${meanComp.toFixed(2)} lp`,
      compCol,
      [2.5, 3],
      !fullRight
    );

    // Centered inline legend below x-axis (matching SEA_25min sea_p22-22.png)
    const legY = rect[1] + rect[3] + 24;
    const legItems = [
      { kind: "filled", col: mainCol, txt: `Full Network (mean ${meanFull.toFixed(2)} lp)` },
      { kind: "outline", col: compCol, txt: isNaiveCmp ? `Naive Col (2) no-network (mean ${meanComp.toFixed(2)} lp, r = −0.61)` : `Direct Round h = 0 (mean ${meanComp.toFixed(2)} lp)` },
    ];
    ctx.save();
    ctx.font = `500 16px ${FONT}`;
    const widths = legItems.map((it) => 28 + ctx.measureText(it.txt).width);
    const gap = 36;
    const totalW = widths.reduce((a, b) => a + b, 0) + gap;
    let lx = rect[0] + 74 + (rect[2] - 98 - totalW) * 0.5;
    legItems.forEach((it, idx) => {
      if (it.kind === "filled") {
        ctx.save();
        ctx.fillStyle = it.col; ctx.globalAlpha = api.isDark ? 0.24 : 0.16;
        ctx.fillRect(lx, legY - 7, 18, 13);
        ctx.restore();
        ctx.strokeStyle = it.col; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(lx, legY - 7); ctx.lineTo(lx + 18, legY - 7); ctx.stroke();
      } else {
        ctx.strokeStyle = it.col; ctx.lineWidth = 2.2;
        ctx.strokeRect(lx + 0.5, legY - 6.5, 17, 12);
      }
      ctx.fillStyle = T.ink; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(it.txt, lx + 26, legY);
      lx += widths[idx] + gap;
    });
    ctx.restore();
  }

  /* ========================================================================
     10. INCOME DECILES — TUFTE CONNECTED LOLLIPOP / DOT-STEM PROFILE (Slide 27)
     ======================================================================== */
  function drawDeciles(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const dec = window.BCN_CHARTS && window.BCN_CHARTS.deciles;
    if (!dec) return;
    const mode = state.decileMode || "boom_lp";
    const rect = [188, 144, 1224, 496];

    const isEur = mode === "boom_eur";
    const isTax = mode === "tax_lp";
    const rows = isTax ? dec.taxFixed : dec.boom;
    const sub = isTax
      ? "Optimal 35% tourist tax + equal rebate: strongly progressive (+2.56 lp in D1 vs. +0.23 lp in D10)"
      : isEur
      ? "Seasonal tourism boom in euros per resident per month (€18 in D1 → €40 in D10)"
      : "Seasonal tourism boom by residence-income decile (+2.07 lp in D1 vs. +1.39 lp in D10)";

    ctx.save();
    ctx.font = `500 16.5px ${FONT}`;
    ctx.fillStyle = T.muted;
    ctx.textAlign = "left";
    ctx.fillText(sub, rect[0] + 74, rect[1] - 10);
    ctx.restore();

    const ax = api.drawAxes(rect, {
      xRange: [0.35, 10.65],
      yRange: [0, isEur ? 46 : 2.95],
      xLabel: "Residential tract income decile (1 = €10.6k/yr · 10 = €37.6k/yr)",
      yLabel: isEur ? "EUR / resident / month" : "Resident welfare gain (log points)",
      xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => ({ v: d, label: `D${d}` })),
      yTicks: isEur ? [0, 10, 20, 30, 40] : [0, 0.5, 1.0, 1.5, 2.0, 2.5],
      pad: { left: 74, right: 24, top: 18, bottom: 52 },
    });

    const accentCol = isTax ? T.teal : T.blue;
    const meanVal = isTax ? 1.14 : (isEur ? 27.0 : 1.73);
    const [mx0, my] = ax.toPx(0.35, meanVal);
    const [mx1] = ax.toPx(10.65, meanVal);
    ctx.save();
    ctx.setLineDash([6, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(mx0, my); ctx.lineTo(mx1, my); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.font = `600 15px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.lineJoin = "round";
    ctx.strokeStyle = T.bg; ctx.lineWidth = 4.5;
    const meanTxt = `City mean: ${isEur ? "€27/mo" : meanVal.toFixed(2) + " lp"}`;
    ctx.strokeText(meanTxt, mx1 - 6, my - 7);
    ctx.fillStyle = T.muted;
    ctx.fillText(meanTxt, mx1 - 6, my - 7);
    ctx.restore();

    // Compute screen coordinates for stems + connecting profile line
    const pts = rows.map((r) => {
      const val = isEur ? r.eur_mo : r.welf_lp;
      const [bx, by] = ax.toPx(r.d, val * progress);
      const [, yBase] = ax.toPx(r.d, 0);
      return { r, val, bx, by, yBase };
    });

    // Subtle connecting trend line across deciles
    ctx.save();
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.bx, p.by); else ctx.lineTo(p.bx, p.by);
    });
    ctx.stroke();
    ctx.restore();

    pts.forEach((p, idx) => {
      const { r, val, bx, by, yBase } = p;
      const boomR = dec.boom[idx];
      const isEnd = r.d === 1 || r.d === 10;

      ctx.save();
      // Slender honest-zero vertical stem
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = isEnd ? 3.2 : 2.2;
      ctx.globalAlpha = isEnd ? 0.52 : 0.28;
      ctx.beginPath(); ctx.moveTo(bx, yBase); ctx.lineTo(bx, by); ctx.stroke();
      ctx.globalAlpha = 1;

      // Clean lollipop node (solid at D1 & D10 endpoints, hollow T.bg-filled in D2–D9)
      ctx.beginPath(); ctx.arc(bx, by, isEnd ? 7.4 : 6.2, 0, Math.PI * 2);
      ctx.fillStyle = isEnd ? accentCol : T.bg; ctx.fill();
      ctx.strokeStyle = isEnd ? T.bg : accentCol; ctx.lineWidth = isEnd ? 2.2 : 2.8; ctx.stroke();

      // Collision-free direct value label (flips cleanly below dot whenever close beneath mean line)
      const putBelow = (val < meanVal) && (Math.abs(by - my) < 38);
      const ly = putBelow ? by + 23 : by - 16;
      const valTxt = isEur ? `€${val.toFixed(0)}` : val.toFixed(2);
      ctx.font = `${isEnd ? "700" : "600"} 15.8px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = T.bg; ctx.lineWidth = 5.2;
      ctx.strokeText(valTxt, bx, ly);
      ctx.fillStyle = isEnd ? accentCol : T.ink;
      ctx.fillText(valTxt, bx, ly);
      ctx.restore();

      api.addHitRect(
        [bx - 28, Math.min(by, ly) - 14, 56, yBase - Math.min(by, ly) + 18],
        `<b>Income Decile ${r.d} (€${boomR.inc_pc.toLocaleString()}/yr)</b>Seasonal boom: <strong>+${boomR.welf_lp.toFixed(2)} lp</strong> (+${boomR.inc_lp.toFixed(2)} inc − ${boomR.cost_lp.toFixed(2)} cost · €${boomR.eur_mo.toFixed(1)}/mo)<br>Optimal 35% tax + rebate: <strong>+${dec.taxFixed[idx].welf_lp.toFixed(2)} lp</strong> (€${dec.taxFixed[idx].eur_mo.toFixed(1)}/mo)`
      );
    });
  }

  /* ========================================================================
     11. LIVE 20-AREA MUNICIPAL TOURISM SURVEY VALIDATION (Slide 28, Fig 6)
         Aligned to crisp unboxed Political-Economy grammar + 20-Area Map Tab
     ======================================================================== */
  function drawSurvey20(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const rows = (window.BCN_CHARTS && window.BCN_CHARTS.survey20) || [];
    if (!rows.length) return;
    const view = state.surveyView || "both";

    // View 5 ("map"): Live 20-area Barcelona choropleth + ranked lollipop chart
    if (view === "map") {
      const data = window.BCN_TRACTS;
      const areaIdx = window.BCN_SPATIAL && window.BCN_SPATIAL.surveyAreaByTract;
      const tpAreas = (window.BCN_CHARTS && window.BCN_CHARTS.taxPreferences && window.BCN_CHARTS.taxPreferences.areas) || [];
      if (data && areaIdx && tpAreas.length) {
        const palOpp = api.isDark
          ? [[36, 46, 66], [108, 62, 74], [176, 68, 72], [228, 92, 78], [252, 168, 128]]
          : [[246, 244, 240], [248, 208, 184], [234, 134, 112], [194, 58, 66], [126, 20, 40]];
        const oppStops = [6, 15, 28, 42, 55];

        const mapRect = [56, 142, 650, 476];
        const selAreaId = state.selectedSurveyAreaId || null;
        drawTitleText(ctx, "(a) 2018 Municipal Survey: Share wanting less tourism (%)", mapRect[0] + 6, mapRect[1] - 10, T, "left", 18.5);
        drawBcnChoropleth(
          api,
          mapRect,
          (_t, ti) => {
            const ai = areaIdx[ti];
            const a = tpAreas[ai];
            if (!a) return T.land;
            const c = rampColor(a.opp, oppStops, palOpp);
            if (selAreaId && a.id !== selAreaId) return api.isDark ? "#252f42" : "#e6e9ef";
            return c;
          },
          {
            alpha: 1.0,
            maskPort: true,
            scaleBar: true,
            surveyAreas20: true,
            onClickTract: (_t, ti) => {
              const a = tpAreas[areaIdx[ti]];
              if (a) api.updateInteractive({ selectedSurveyAreaId: selAreaId === a.id ? null : a.id });
            },
            tooltipFn: (t, ti) => {
              const a = tpAreas[areaIdx[ti]];
              const barri = data.barris[t.b] || "Barcelona";
              if (!a) return `<b>${barri}</b>`;
              const sr = rows.find((r) => r.id === a.id);
              return `<b>${a.name} (${a.id})</b>`
                + `Want less local tourism (2018): <strong>${a.opp.toFixed(1)}%</strong><br>`
                + (sr ? `Living costs: <strong>+${sr.cost.toFixed(2)} lp</strong> · Income: <strong>+${sr.inc.toFixed(2)} lp</strong><br>` : "")
                + `<span class="tt-muted">Tract: ${barri} · click to highlight area</span>`;
            },
          }
        );

        // Compact colorbar beneath Map (a)
        const cbX = mapRect[0] + 28, cbW = mapRect[2] - 56, cbY = mapRect[1] + mapRect[3] + 14, cbH = 12;
        ctx.save();
        const gradS = ctx.createLinearGradient(cbX, 0, cbX + cbW, 0);
        palOpp.forEach((rgb, i) => gradS.addColorStop(i / (palOpp.length - 1), `rgb(${rgb.join(",")})`));
        api.roundedRectPath(ctx, cbX, cbY, cbW, cbH, 2.5);
        ctx.fillStyle = gradS; ctx.fill();
        ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.font = `500 13px ${MONO}`; ctx.fillStyle = T.muted;
        ctx.textAlign = "left";   ctx.fillText("6.7% (Sant Andreu)", cbX, cbY + 26);
        ctx.textAlign = "center"; ctx.fillText("28%", cbX + cbW * 0.45, cbY + 26);
        ctx.textAlign = "right";  ctx.fillText("54.8% (Barri Gòtic)", cbX + cbW, cbY + 26);
        ctx.restore();

        // Right: Ranked 20-area slim horizontal Tufte bar chart (click to cross-highlight map!)
        const sorted = [...tpAreas].sort((a, b) => b.opp - a.opp);
        const rRect = [742, 142, 802, 514];
        drawTitleText(ctx, "(b) Opposition across all 20 reporting areas (click to highlight)", rRect[0] + 190, rRect[1] - 10, T, "left", 18.5);
        const axR = api.drawAxes(rRect, {
          xRange: [0, 62],
          yRange: [-0.6, sorted.length - 0.4],
          xLabel: "Share wanting less tourism locally (%)",
          xTicks: [0, 15, 30, 45, 60],
          yTicks: [],
          pad: { left: 192, right: 44, top: 10, bottom: 48 },
        });
        sorted.forEach((a, idx) => {
          const yIdx = sorted.length - 1 - idx;
          const [px, py] = axR.toPx(a.opp, yIdx);
          const [x0] = axR.toPx(0, yIdx);
          const isSel = selAreaId === a.id;
          const dimmed = selAreaId && !isSel;
          const col = rampColor(a.opp, oppStops, palOpp);
          ctx.save();
          if (dimmed) ctx.globalAlpha = 0.32;
          ctx.font = `${isSel || idx < 4 ? "700" : "500"} 13.5px ${FONT}`;
          ctx.fillStyle = isSel ? T.blue : (idx < 4 ? T.red : T.ink);
          ctx.textAlign = "right"; ctx.textBaseline = "middle";
          ctx.fillText(a.name, x0 - 10, py);
          api.roundedRectPath(ctx, x0, py - 5.5, Math.max(3, px - x0), 11, 1.5);
          ctx.fillStyle = col; ctx.fill();
          if (isSel) { ctx.strokeStyle = T.blue; ctx.lineWidth = 1.6; ctx.stroke(); }
          ctx.font = `${isSel ? "700" : "600"} 13px ${MONO}`; ctx.fillStyle = isSel ? T.blue : T.inkSoft; ctx.textAlign = "left";
          ctx.fillText(`${a.opp.toFixed(1)}%`, px + 7, py + 0.5);
          ctx.restore();
          api.addHitRect(
            [rRect[0], py - 10, rRect[2], 20],
            `<b>${a.name} (${a.id})</b>Opposition share: <strong>${a.opp.toFixed(1)}%</strong><br><span class="tt-muted">Click to highlight on map</span>`,
            () => api.updateInteractive({ selectedSurveyAreaId: isSel ? null : a.id })
          );
        });
        return;
      }
    }

    const panels = view === "welfare_flip"
      ? [
          { rect: [56, 142, 720, 520], title: "(a) Full-network welfare vs. opposition (r = +0.82)", yKey: "welf", loKey: null, hiKey: null, col: T.teal, yRange: [-5.5, 5.5], xKey: "fewer18", stats: ["r = +0.82 (positive gains everywhere)"] },
          { rect: [824, 142, 720, 520], title: "(b) Naive no-network welfare (r = −0.82)", yKey: "naive_welf_a", loKey: null, hiKey: null, col: T.red, yRange: [-5.5, 5.5], xKey: "fewer18", stats: ["r = −0.82 (omitting networks flips sign)"] },
        ]
      : view === "naive_compare"
      ? [
          { rect: [56, 142, 720, 520], title: "(a) Full-network income growth (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [-2, 14.5], xKey: "fewer18", stats: ["r = +0.84 (income > cost everywhere)"] },
          { rect: [824, 142, 720, 520], title: "(b) Naive no-network income (r = −0.78)", yKey: "naive_inc_u", loKey: null, hiKey: null, col: T.red, yRange: [-2, 14.5], xKey: "fewer18", stats: ["r = −0.78 (flat −0.2 lp flips welfare)"] },
        ]
      : view === "years"
      ? [
          { rect: [56, 142, 720, 520], title: "(a) 2018 Survey vs. Living Costs (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", stats: ["2018 wave · R² = 0.71 alone", "R² = 0.77 with asking rent"] },
          { rect: [824, 142, 720, 520], title: "(b) 2019 Survey vs. Living Costs (r = +0.80)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.amber, yRange: [0, 14.5], xKey: "fewer19", stats: ["2019 wave · r = +0.80", "Same spatial opposition gradient"] },
        ]
      : [
          { rect: [56, 142, 720, 520], title: "(a) Living-cost growth vs. opposition (r = +0.84)", yKey: "cost", loKey: "cost_p10", hiKey: "cost_p90", col: T.red, yRange: [0, 14.5], xKey: "fewer18", stats: ["r = +0.84 (R² = 0.71 alone)", "R² = 0.77 with asking rent"] },
          { rect: [824, 142, 720, 520], title: "(b) Income growth vs. opposition (r = +0.84)", yKey: "inc", loKey: "inc_p10", hiKey: "inc_p90", col: T.blue, yRange: [0, 14.5], xKey: "fewer18", stats: ["r = +0.84 (R² = 0.71)", "Exceeds living costs in all 20 areas"] },
        ];

    // Collision-free direct label placement calibrated per area & panel
    const lblPlacement = {
      "El Barri Gòtic":     { dx: -10, dy: -10, align: "right" },
      "La Barceloneta":     { dx: 10,  dy: 20,  align: "left" },
      "La Sagrada Família": { dx: -2,  dy: 46,  align: "center", leader: true },
      "Nou Barris":         { dx: 14,  dy: 22,  align: "left",   leader: true },
      "Sant Andreu":        { dx: 14,  dy: -50, align: "left",   leader: true },
    };

    panels.forEach((P, pi) => {
      drawTitleText(ctx, P.title, P.rect[0] + 74, P.rect[1] - 10, T, "left", 19);
      const ax = api.drawAxes(P.rect, {
        xRange: [0, 62],
        yRange: P.yRange,
        xLabel: "Survey share wanting less local tourism (%)",
        yLabel: "Log points (July vs. Jan 2018)",
        xTicks: [0, 15, 30, 45, 60],
        yTicks: P.yRange[0] < -3
          ? [
              { v: -4, label: "−4" },
              { v: -2, label: "−2" },
              { v: 0,  label: "0" },
              { v: 2,  label: "2" },
              { v: 4,  label: "4" },
            ]
          : [0, 4, 8, 12],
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

      const xs = rows.map((r) => r[P.xKey]);
      const ys = rows.map((r) => r[P.yKey]);
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
      const my = ys.reduce((a, b) => a + b, 0) / ys.length;
      const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
      const den = xs.reduce((s, x) => s + (x - mx) * (x - mx), 0) || 1;
      const slope = num / den;
      const icpt = my - slope * mx;
      api.drawCurve([ax.toPx(5, icpt + slope * 5), ax.toPx(58, icpt + slope * 58)], {
        color: P.col, width: 2.3, dash: [6, 5], alpha: 0.78, progress,
      });

      rows.forEach((r) => {
        const xv = r[P.xKey];
        const yv = r[P.yKey];
        const [px, py] = ax.toPx(xv, yv);

        ctx.save();
        if (P.loKey && P.hiKey) {
          const [, yLo] = ax.toPx(xv, clamp(r[P.loKey], P.yRange[0], P.yRange[1]));
          const [, yHi] = ax.toPx(xv, clamp(r[P.hiKey], P.yRange[0], P.yRange[1]));
          ctx.strokeStyle = P.col;
          ctx.globalAlpha = 0.50;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(px, yLo); ctx.lineTo(px, yHi); ctx.stroke();
        }
        ctx.globalAlpha = clamp(0.25 + 0.75 * progress, 0, 1);
        ctx.beginPath(); ctx.arc(px, py, 5.6, 0, Math.PI * 2);
        ctx.fillStyle = T.bg; ctx.fill();
        ctx.strokeStyle = P.col; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.restore();

        if (lblPlacement[r.name]) {
          const cfg = lblPlacement[r.name];
          let dxAdj = cfg.dx;
          let dyAdj = cfg.dy;
          let alignAdj = cfg.align;
          const isNegSlope = (view === "welfare_flip" && pi === 1) || (view === "naive_compare" && pi === 1);
          if (isNegSlope && r.name === "La Sagrada Família") {
            dyAdj = -34;
          } else if (isNegSlope && r.name === "Sant Andreu") {
            dyAdj = -24;
          } else if (view === "costs" || !view) {
            if (pi === 1 && r.name === "La Sagrada Família") dyAdj = 52;
            if (pi === 1 && r.name === "Sant Andreu") dyAdj = -54;
          }
          if (cfg.leader) {
            ctx.save();
            ctx.strokeStyle = T.muted;
            ctx.globalAlpha = 0.65;
            ctx.lineWidth = 1.1;
            const lxEnd = px + dxAdj + (alignAdj === "left" ? -3 : alignAdj === "right" ? 3 : 0);
            const lyEnd = py + dyAdj + (dyAdj > 0 ? -9 : 9);
            const ang = Math.atan2(lyEnd - py, lxEnd - px);
            ctx.beginPath();
            ctx.moveTo(px + Math.cos(ang) * 7.5, py + Math.sin(ang) * 7.5);
            ctx.lineTo(lxEnd, lyEnd);
            ctx.stroke();
            ctx.restore();
          }
          drawHaloLabel(ctx, r.name, px, py, {
            dx: dxAdj, dy: dyAdj, align: alignAdj,
            size: 14, weight: "600", color: T.ink, haloWidth: 4.8,
          }, T);
        }

        api.addHitScreenCircle(
          [px, py],
          12,
          `<b>${r.name} (${r.id})</b>Prefer less local tourism: <strong>${r.fewer18}%</strong> (2018) · ${r.fewer19}% (2019)<br>Living costs: <strong>+${r.cost.toFixed(2)} lp</strong> [P10–P90: ${r.cost_p10.toFixed(1)}–${r.cost_p90.toFixed(1)}]<br>Full-network income: <strong>+${r.inc.toFixed(2)} lp</strong> · Net welfare: <strong>+${r.welf.toFixed(2)} lp</strong><br><span class="tt-muted">Naive Col (2) anchored welfare: ${r.naive_welf_a >= 0 ? "+" : ""}${r.naive_welf_a.toFixed(2)} lp</span>`
        );
      });

      // Clean unboxed upper-left stats matching 38/political-econ
      ctx.save();
      ctx.font = `600 15.5px ${FONT}`; ctx.fillStyle = P.col; ctx.textAlign = "left";
      (P.stats || []).forEach((line, li) => {
        ctx.fillStyle = li === 0 ? P.col : T.inkSoft;
        ctx.fillText(line, P.rect[0] + 84, P.rect[1] + 38 + li * 22);
      });
      ctx.restore();
    });
  }

  /* ========================================================================
     12. PROPOSITION 5.1 TWO-SIDED GE LE CHATELIER BOUNDS (Slide 33)
     ======================================================================== */
  function drawLeChatelierBounds(api, state, { progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const sig = state.boundSigma != null ? state.boundSigma : 3.46;
    const eps = state.boundEps != null ? state.boundEps : 3.30;
    const rectL = [56, 166, 788, 458];
    const rectR1 = [878, 166, 356, 458];
    const rectR2 = [1252, 166, 292, 458];

    // Left: Exact GE Le Chatelier hump curve Q(t) / (z' S_0^+ z) = t / (2 (1 + t)^2) <= 1/8!
    drawTitleText(ctx, "Why second-order bias cannot blow up: exact GE 1/8 ceiling", rectL[0] + 92, rectL[1] - 10, T, "left", 19);
    const ax = api.drawAxes(rectL, {
      xRange: [0, 6.2],
      yRange: [0, 0.17],
      xLabel: "Relative household flexibility t = H / S₀ (grows with σ and ε)",
      yLabel: "Aggregate 2nd-order gap / (Δz' S₀⁺ Δz)",
      xTicks: [0, 1, 2, 3, 4, 5, 6],
      yTicks: [{ v: 0, label: "0" }, { v: 0.0625, label: "1/16" }, { v: 0.125, label: "1/8" }],
      pad: { left: 96, right: 20, top: 18, bottom: 54 },
    });

    const pePts = [];
    for (let t = 0; t <= 0.34; t += 0.02) pePts.push(ax.toPx(t, t * 0.5));
    api.drawCurve(pePts, { color: T.red, width: 2.2, dash: [5, 4] });
    api.drawScreenLabel("PE threat (fixed p): grows linearly", ax.toPx(0.45, 0.157), { size: 14.8, weight: "600", color: T.red });

    const [cx0, cy8] = ax.toPx(0, 0.125);
    const [cx1] = ax.toPx(6.2, 0.125);
    ctx.save();
    ctx.setLineDash([7, 4]); ctx.strokeStyle = T.teal; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(cx0, cy8); ctx.lineTo(cx1, cy8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    api.drawScreenLabel("Elasticity-free GE ceiling = 1/8", [cx1 - 8, cy8 - 13], { align: "right", size: 15, weight: "700", color: T.teal });

    const gePts = [];
    for (let t = 0; t <= 6.1; t += 0.06) {
      gePts.push(ax.toPx(t, t / (2 * (1 + t) * (1 + t))));
    }
    api.drawCurve(gePts, { color: T.blue, width: 3.4, progress });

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
      api.drawScreenLabel(lbl, [px, py], { dx, dy, size: 14.5, weight: "700", color: col, pill: true });
    });

    // Right 1: Tourism Boom Ordering (mobility lowers untaxed gain: 2.10 -> 2.02 -> 1.82 ↓)
    drawTitleText(ctx, "Tourism boom (mobility ↓)", rectR1[0] + 54, rectR1[1] - 10, T, "left", 17.5);
    const ax2 = api.drawAxes(rectR1, {
      xRange: [-0.5, 2.5],
      yRange: [0, 2.55],
      xLabel: "Workplace closure",
      yLabel: "Welfare gain (lp)",
      xTicks: [{ v: 0, label: "Fixed" }, { v: 1, label: "ε=3.3" }, { v: 2, label: "Perf." }],
      yTicks: [0, 0.5, 1.0, 1.5, 2.0],
      pad: { left: 56, right: 12, top: 18, bottom: 54 },
    });
    const boomRows = [
      { v: 2.10, lbl: "2.10", col: T.blue,  solid: true,  sub: "Fixed workplaces: upper bound across closures under an untaxed tourism boom." },
      { v: 2.02, lbl: "2.02", col: T.teal,  solid: false, sub: "Finite mobility (ε = 3.3): labor reallocation compresses core prices, lowering boom windfall." },
      { v: 1.82, lbl: "1.82", col: T.amber, solid: false, sub: "Perfect mobility (ε → ∞): leaks more terms-of-trade rents to tourists." },
    ];
    boomRows.forEach((m, i) => {
      const [bx, by] = ax2.toPx(i, m.v * progress);
      const [, yb] = ax2.toPx(i, 0);
      const w = 40;
      ctx.save();
      api.roundedRectPath(ctx, bx - w / 2, by, w, Math.max(2, yb - by), 1.5);
      if (m.solid) {
        ctx.fillStyle = m.col; ctx.fill();
      } else {
        ctx.save(); ctx.globalAlpha = api.isDark ? 0.28 : 0.20; ctx.fillStyle = m.col; ctx.fill(); ctx.restore();
        ctx.strokeStyle = m.col; ctx.lineWidth = 2.0; ctx.stroke();
      }
      ctx.font = `700 15px ${MONO}`; ctx.fillStyle = m.col; ctx.textAlign = "center";
      ctx.fillText(m.lbl, bx, by - 10);
      ctx.restore();
      api.addHitRect([bx - w / 2, by - 22, w, yb - by + 24], `<b>Boom welfare: ${m.lbl} lp</b>${m.sub}`);
    });

    // Right 2: Optimal 35% Tourist Tax Reversal — crisp Tufte 2-point slopegraph (honest zoomed scale)
    drawTitleText(ctx, "35% Tax (mobility ↑)", rectR2[0] + 54, rectR2[1] - 10, T, "left", 17.5);
    const ax3 = api.drawAxes(rectR2, {
      xRange: [-0.38, 1.38],
      yRange: [1.02, 1.24],
      xLabel: "Tax closure",
      yLabel: "Tax gain (%)",
      xTicks: [{ v: 0, label: "Fixed" }, { v: 1, label: "ε=3.3" }],
      yTicks: [1.05, 1.10, 1.15, 1.20],
      pad: { left: 56, right: 16, top: 18, bottom: 54 },
    });
    const taxPts = [
      { x: 0, v: 1.139, lbl: "+1.14%", col: T.blue, solid: false, sub: "Fixed workplaces: optimal uniform 35.2% tax raises resident welfare +1.14%." },
      { x: 1, v: 1.169, lbl: "+1.17%", col: T.teal, solid: true,  sub: "Mobile workplaces (ε = 3.3): workers reallocate out of taxed hubs, cushioning earnings losses and raising tax gain to +1.17%!" },
    ];
    const tp0 = ax3.toPx(0, 1.139);
    const tp1 = ax3.toPx(1, lerp(1.139, 1.169, progress));
    ctx.save();
    ctx.strokeStyle = T.gridLine; ctx.lineWidth = 1.2;
    [0, 1].forEach((xv) => {
      const [gx, gy0] = ax3.toPx(xv, 1.02);
      const [, gy1] = ax3.toPx(xv, 1.235);
      ctx.beginPath(); ctx.moveTo(gx, gy0); ctx.lineTo(gx, gy1); ctx.stroke();
    });
    ctx.strokeStyle = T.teal; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(tp0[0], tp0[1]); ctx.lineTo(tp1[0], tp1[1]); ctx.stroke();
    ctx.restore();
    taxPts.forEach((m, i) => {
      const [bx, by] = i === 0 ? tp0 : tp1;
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = m.solid ? m.col : T.bg; ctx.fill();
      ctx.strokeStyle = m.solid ? T.bg : m.col; ctx.lineWidth = m.solid ? 2.0 : 2.6; ctx.stroke();
      ctx.font = `700 14.8px ${MONO}`; ctx.fillStyle = m.col; ctx.textAlign = "center";
      ctx.fillText(m.lbl, bx, by - 14);
      ctx.restore();
      api.addHitScreenCircle([bx, by], 18, `<b>35% Tax gain: ${m.lbl}</b>${m.sub}`);
    });
    api.drawScreenLabel("+0.03 pp ↗", [(tp0[0] + tp1[0]) * 0.5, (tp0[1] + tp1[1]) * 0.5 + 24], {
      align: "center", size: 13.8, weight: "700", color: T.teal,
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
        fmt: (v) => fmtSignedNum(v, 2),
        mode: "clean",
      },
      {
        rect: rectR,
        title: "(b) Convergence with sampling noise",
        xLabel: "Welfare error with sampling noise (log points)",
        xRange: [-0.34, 0.34],
        ticks: [-0.3, -0.2, -0.1, 0.0, 0.1, 0.2, 0.3],
        fmt: (v) => fmtSignedNum(v, 1),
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
    const wBar = 56;
    const endLevels = [];
    RT.steps.forEach((st) => {
      if (st.kind !== "total") running += st.val;
      endLevels.push(st.kind === "total" ? st.val : running);
    });

    // Subtle horizontal dashed waterfall connectors linking consecutive staircase bars
    ctx.save();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = T.muted; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.65;
    for (let idx = 0; idx < RT.steps.length - 1; idx++) {
      const yv = endLevels[idx];
      const [xA, yPx] = ax.toPx(idx, yv * progress);
      const [xB] = ax.toPx(idx + 1, yv * progress);
      ctx.beginPath(); ctx.moveTo(xA + wBar / 2, yPx); ctx.lineTo(xB - wBar / 2, yPx); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    running = 0;
    RT.steps.forEach((st, idx) => {
      const lo = st.kind === "total" ? 0 : Math.min(running, running + st.val);
      const hi = st.kind === "total" ? st.val : Math.max(running, running + st.val);
      if (st.kind !== "total") running += st.val;

      const [bx, yTop] = ax.toPx(idx, hi * progress);
      const [, yBot] = ax.toPx(idx, lo * progress);
      const w = wBar;
      const isFinal = st.kind === "total";
      const col = isFinal ? T.blue : (st.kind === "neg" ? T.red : T.teal);

      ctx.save();
      api.roundedRectPath(ctx, bx - w / 2, yTop, w, Math.max(4, yBot - yTop), 1.5);
      if (isFinal) {
        ctx.fillStyle = col;
        ctx.fill();
      } else {
        ctx.save();
        ctx.globalAlpha = api.isDark ? 0.28 : 0.20;
        ctx.fillStyle = col;
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
      ctx.font = `700 16px ${MONO}`;
      ctx.fillStyle = col;
      ctx.textAlign = "center";
      const valStr = isFinal ? `${st.val.toFixed(1)}%` : `${st.val >= 0 ? "+" : ""}${st.val.toFixed(1)}%`;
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
    ctx.save();
    ctx.font = `700 14.8px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = T.bg; ctx.lineWidth = 5;
    const statLbl = "Barcelona reform stay fee (~8.2% on €180 room)";
    const statX = ax.toPx(1.9, 0)[0];
    ctx.strokeText(statLbl, statX, syStat + 22);
    ctx.fillStyle = T.amber;
    ctx.fillText(statLbl, statX, syStat + 22);
    ctx.restore();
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
      yRange: [4.28, 5.28],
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
    const [psiX, psiY] = ax.toPx(0.02, 4.945);
    drawHaloLabel(ctx, "ψ = +0.15 lp (p = 0.93)", psiX, psiY, {
      align: "left", size: 15.5, weight: "700", color: T.red, haloWidth: 5.0,
    }, T);

    // Dashed projection lines to intersection (-0.22, 4.74)
    const [xStar, yStar] = ax.toPx(-0.22, 4.74);
    const [xAxisL, yAxisB] = ax.toPx(-0.62, 4.28);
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

    drawHaloLabel(ctx, "Crossing: ĉ = −0.22 ⇒ Income = 4.74 lp", xStar - 16, yStar - 22, {
      align: "right", size: 15.5, weight: "700", color: T.ink, haloWidth: 5.0,
    }, T);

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

    const unmodFact1 = api.isDark ? "#232e42" : "#cfd7e2";
    const cMain = drawBcnChoropleth(api, rectMap, colorDensity, {
      alpha: clamp(0.35 + 0.65 * progress, 0, 1), tooltipFn: tipDensity, scaleBar: true, darkRamp: true, unmodFill: unmodFact1,
    });
    if (cMain) {
      const [x0, y0] = cMain.proj(centerBox[0], centerBox[3]);
      const [x1, y1] = cMain.proj(centerBox[2], centerBox[1]);
      ctx.save();
      ctx.strokeStyle = api.isDark ? "rgba(255,255,255,0.88)" : "rgba(15,23,42,0.82)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      // Clean dashed zoom connectors linking locator frame to 2× City center frame
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = api.isDark ? "rgba(148,163,184,0.45)" : "rgba(71,85,105,0.42)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y0); ctx.lineTo(rectZoom[0], rectZoom[1]);
      ctx.moveTo(x1, y1); ctx.lineTo(rectZoom[0], rectZoom[1] + rectZoom[3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawTitleText(ctx, "City center (2×)", rectZoom[0] + rectZoom[2] * 0.5, rectZoom[1] - 10, T, "center", 19);
    const cZoom = drawBcnChoropleth(api, rectZoom, colorDensity, {
      bbox: centerBox, frame: true, miniScaleBar: true, alpha: clamp(0.35 + 0.65 * progress, 0, 1), tooltipFn: tipDensity, darkRamp: true, unmodFill: unmodFact1,
    });
    if (cZoom) {
      const labelCfg = {
        "Sagrada Família": { dx: -10, dy: -16, align: "right" },
        "Casa Batlló":     { dx: -12, dy: -12, align: "right" },
        "La Rambla":       { dx: -12, dy: 4,   align: "right" },
        "Glòries":         { dx: 12,  dy: 12,  align: "left" },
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

    // Crisp right vertical discrete decile legend (exact Barcelona tract deciles + unmodeled swatch)
    const legX = 1280, legY = 166;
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
      const sy = legY + 54 + i * 30;
      const rgb = magma10[i];
      ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      ctx.fillRect(legX, sy, 24, 21);
      ctx.strokeStyle = T.hairline || T.gridLine;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(legX, sy, 24, 21);
      ctx.font = `500 15px ${MONO}`;
      ctx.fillStyle = T.ink;
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, legX + 34, sy + 11);
    });
    // Subtle unmodeled tract swatch right below deciles
    const uSy = legY + 54 + binLabels.length * 30 + 6;
    ctx.fillStyle = unmodFact1;
    ctx.fillRect(legX, uSy, 24, 18);
    ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 0.8; ctx.strokeRect(legX, uSy, 24, 18);
    ctx.font = `500 14px ${FONT}`; ctx.fillStyle = T.muted; ctx.textBaseline = "middle";
    ctx.fillText("Unmodeled", legX + 34, uSy + 9.5);

    // Landmark pin legend beneath swatches
    const pinY = uSy + 38;
    [
      { col: "#f59e0b", lbl: "Shopping mall" },
      { col: "#3b82f6", lbl: "Tourist site" },
    ].forEach((p, i) => {
      const py = pinY + i * 28;
      ctx.beginPath(); ctx.arc(legX + 12, py, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = p.col; ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.font = `500 15.5px ${FONT}`;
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
      xTicks: [{ v: -2.5, label: "−2.5" }, 0, 2.5, 5, 7.5, 10],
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
      { key: "cost",    title: "(b) Origin living costs (lp)", range: [1.1, 8.2],  ticks: [2, 4, 6, 8] },
      { key: "welfare", title: "(c) Origin welfare (lp)",      range: [-0.55, 6.4], ticks: [0, 2, 4, 6] },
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

    const selTaxId = state.selectedTaxId != null ? String(state.selectedTaxId) : null;
    const onSelectTax = (t) => {
      const next = selTaxId === String(t.id) ? null : String(t.id);
      api.updateInteractive({ selectedTaxId: next });
    };
    const maskPort = state.maskPort !== false;

    const tipTax = (t) => {
      const barri = data.barris[t.b] || "Barcelona";
      const distri = data.distris[t.d] || "";
      const tx = t.tx || [];
      return `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
        + `Empirical index: <strong>${tx[0] != null ? tx[0].toFixed(1) + "%" : "—"}</strong> · QSM index: <strong>${tx[1] != null ? tx[1].toFixed(1) + "%" : "—"}</strong><br>`
        + `Nonlinear QSM: Fixed <strong>${tx[2] != null ? tx[2].toFixed(1) + "%" : "—"}</strong> · Mobile <strong>${tx[3] != null ? tx[3].toFixed(1) + "%" : "—"}</strong><br>`
        + `<span class="tt-muted">Annual tourist spending: €${(tx[4] || 0).toFixed(2)}M · click to cross-highlight</span>`;
    };

    const rectMapA = [56, 146, 456, 456];
    const rectMapB = [534, 146, 456, 456];
    const rectScat = [1018, 146, 526, 456];

    drawTitleText(ctx, lblA, rectMapA[0] + rectMapA[2] * 0.5, rectMapA[1] - 10, T, "center", 17.5);
    drawBcnChoropleth(api, rectMapA, (t) => taxColor(t.tx && t.tx[idxA]), {
      alpha: clamp(0.3 + 0.7 * progress, 0, 1),
      tooltipFn: tipTax,
      onClickTract: onSelectTax,
      highlightId: selTaxId,
      maskPort,
      scaleBar: true,
    });

    drawTitleText(ctx, lblB, rectMapB[0] + rectMapB[2] * 0.5, rectMapB[1] - 10, T, "center", 17.5);
    drawBcnChoropleth(api, rectMapB, (t) => taxColor(t.tx && t.tx[idxB]), {
      alpha: clamp(0.3 + 0.7 * progress, 0, 1),
      tooltipFn: tipTax,
      onClickTract: onSelectTax,
      highlightId: selTaxId,
      maskPort,
      showGeoLabels: false,
    });

    // Shared colorbar under maps (a) & (b) + clean Unmodeled swatch
    const cbX = 112, cbW = 668, cbY = 618, cbH = 13;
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
    // Unmodeled tract swatch to right of colorbar
    const ux = cbX + cbW + 26;
    ctx.fillStyle = api.isDark ? "#232e42" : "#dde3ec";
    api.roundedRectPath(ctx, ux, cbY, 16, cbH, 2); ctx.fill();
    ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.font = `500 13px ${FONT}`; ctx.fillStyle = T.muted; ctx.textAlign = "left";
    ctx.fillText("Unmodeled", ux + 22, cbY + 11);
    ctx.restore();

    // Panel (c): Live Spatial Alignment Bubble Scatter with extended ceiling & size legend
    const ts = data.taxStats || { spearman: 0.719, weightedPearson: 0.893 };
    const scatTitle = isMobCmp
      ? "(c) Fixed vs. Mobile nonlinear QSM (r = 0.985)"
      : `(c) Spatial alignment (wt. r = ${ts.weightedPearson.toFixed(2)}, rank ${ts.spearman.toFixed(2)})`;
    drawTitleText(ctx, scatTitle, rectScat[0] + 64, rectScat[1] - 10, T, "left", 17.5);

    const axS = api.drawAxes(rectScat, {
      xRange: [20, 56],
      yRange: [20, 56],
      xLabel: isMobCmp ? "QSM Mobile optimal rate (%)" : "QSM local tax index (%)",
      yLabel: isMobCmp ? "QSM Fixed optimal rate (%)" : "Empirical local tax index (%)",
      xTicks: [25, 35, 45, 55],
      yTicks: [25, 35, 45, 55],
      pad: { left: 60, right: 16, top: 14, bottom: 48 },
    });

    api.drawCurve([axS.toPx(20, 20), axS.toPx(56, 56)], { color: T.muted, width: 1.5, dash: [6, 4], alpha: 0.75 });

    // Sort smallest-to-largest tourist spending so big hubs render crisply on top
    const activeT = data.tracts
      .filter((t) => t.tx && t.tx[idxA] != null && t.tx[idxB] != null && t.tx[idxA] >= 18 && t.tx[idxB] >= 18)
      .sort((a, b) => (a.tx[4] || 0) - (b.tx[4] || 0));

    let selBubblePt = null;
    let selTractObj = null;
    activeT.forEach((t) => {
      const rawX = t.tx[idxB], rawY = t.tx[idxA];
      if (rawX > 55.6 || rawY > 55.6 || rawX < 20.4 || rawY < 20.4) return;
      const [px, py] = axS.toPx(rawX, rawY);
      const spend = t.tx[4] || 0;
      const rad = clamp(2.1 + Math.sqrt(spend) * 0.80, 2.2, 11.2);
      const isHub = spend > 18;
      const isSel = selTaxId && String(t.id) === selTaxId;
      if (isSel) { selBubblePt = [px, py, rad]; selTractObj = t; }
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? "#f59e0b" : (isHub ? T.amber : T.blue);
      ctx.globalAlpha = isSel ? 0.95 : (isHub ? 0.72 : (api.isDark ? 0.36 : 0.28));
      ctx.fill();
      if (isHub || isSel) {
        ctx.strokeStyle = isSel ? T.ink : T.bg;
        ctx.lineWidth = isSel ? 2.4 : 1.2;
        ctx.globalAlpha = 0.95;
        ctx.stroke();
      }
      ctx.restore();
      if (spend > 4 || rad > 3.8 || isSel) {
        api.addHitScreenCircle([px, py], Math.max(8, rad + 2), tipTax(t), () => onSelectTax(t));
      }
    });

    // Cross-highlighted bubble callout tag on Panel (c)
    if (selBubblePt && selTractObj) {
      const [bx, by, br] = selBubblePt;
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, br + 4.5, 0, Math.PI * 2);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.restore();
      const bName = data.barris[selTractObj.b] || "Tract";
      api.drawScreenLabel(
        `${bName}: ${selTractObj.tx[idxA].toFixed(1)}% / ${selTractObj.tx[idxB].toFixed(1)}%`,
        [bx, by],
        { dx: bx > 1340 ? -12 : 12, dy: -14, align: bx > 1340 ? "right" : "left", size: 13.5, weight: "700", color: T.amber, pill: true }
      );
    }

    // Crisp bubble-size legend in lower-right corner of Panel (c)
    ctx.save();
    const slX = rectScat[0] + 228, slY = rectScat[1] + 382;
    ctx.font = `600 12px ${FONT}`; ctx.fillStyle = T.muted; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("Tourist spend:", slX, slY);
    [
      { lbl: "€10M",  r: clamp(2.1 + Math.sqrt(10) * 0.80, 2.2, 11.2),  x: slX + 94,  col: T.blue },
      { lbl: "€50M",  r: clamp(2.1 + Math.sqrt(50) * 0.80, 2.2, 11.2),  x: slX + 150, col: T.amber },
      { lbl: "€150M", r: clamp(2.1 + Math.sqrt(150) * 0.80, 2.2, 11.2), x: slX + 216, col: T.amber },
    ].forEach((b) => {
      ctx.beginPath(); ctx.arc(b.x, slY, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.col; ctx.globalAlpha = 0.65; ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = T.muted;
      ctx.font = `500 11.5px ${MONO}`; ctx.fillText(b.lbl, b.x + b.r + 4, slY + 0.5);
    });
    ctx.restore();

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
      ctx.fillStyle = T.ink; ctx.fillText(`Fixed (r = ${fmtSignedNum(st.r_fix ?? -0.25, 2)})`, lx + 12, ly + 1);

      ctx.beginPath(); ctx.moveTo(lx, ly + 22 - 5); ctx.lineTo(lx + 4.6, ly + 22 + 4); ctx.lineTo(lx - 4.6, ly + 22 + 4); ctx.closePath();
      ctx.fillStyle = T.bg; ctx.fill(); ctx.strokeStyle = colGreen; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = T.ink; ctx.fillText(`Mobile (r = ${fmtSignedNum(st.r_mob ?? -0.24, 2)})`, lx + 12, ly + 23);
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
          drawHaloLabel(ctx, a.name, px, py, { dx: cfg.dx, dy: cfg.dy, align: cfg.align, size: 13.5, weight: "600", color: T.ink, haloWidth: 4.5 }, T);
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
        "Nou Barris":   { dx: 0,   dy: -24, align: "left" },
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
          drawHaloLabel(ctx, a.name, px, py, { dx: cfg.dx, dy: cfg.dy, align: cfg.align, size: 13.5, weight: "600", color: T.ink, haloWidth: 4.8 }, T);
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
     21. FACT 2: LIVE 6-ORIGIN INTERACTIVE SHOPPING vs. COMMUTING EXPLORER
         (Slide 18 — Replaces Static WebPs with Native Dual Maps, 2× Zooms & Arcs)
     ======================================================================== */
  function drawFact2Explorer(api, state, { time, progress }) {
    const ctx = api.ctx;
    const T = api.theme;
    const data = window.BCN_TRACTS;
    const origins = (window.BCN_SPATIAL && window.BCN_SPATIAL.fact2Origins) || [];
    if (!data || !origins.length) return;

    const origKey = state.fact2Origin || "les_corts";
    const orig = origins.find((o) => o.key === origKey) || origins[0];

    // Hydrate sparse destination share maps for fast O(1) lookup across all 1,051 tracts
    const shopMap = new Map();
    (orig.shopSp || []).forEach(([idx, v]) => shopMap.set(idx, v));
    const commMap = new Map();
    (orig.commSp || []).forEach(([idx, v]) => commMap.set(idx, v));

    const breaks = [0.05, 0.10, 0.50, 1.00, 1.50, 2.00, 2.50, 3.50];
    const binLabels = [
      "0.00 – 0.05", "0.05 – 0.10", "0.10 – 0.50", "0.50 – 1.00",
      "1.00 – 1.50", "1.50 – 2.00", "2.00 – 2.50", "2.50 – 3.50", "3.50 – 18.0",
    ];
    // 9-bin Magma (Shopping) & Viridis (Commuting) matching SEA_25min Fact 2
    const palShop = [
      [36, 36, 44], [62, 42, 92], [104, 44, 126], [152, 50, 126],
      [198, 66, 112], [232, 102, 96], [248, 152, 106], [253, 200, 140], [253, 244, 186],
    ];
    const palComm = [
      [68, 22, 86], [70, 52, 126], [56, 86, 140], [42, 118, 142],
      [32, 148, 140], [54, 178, 122], [114, 206, 88], [184, 224, 54], [246, 232, 48],
    ];
    const binColor = (val, pal) => {
      let b = 0;
      while (b < breaks.length && val > breaks[b]) b++;
      const rgb = pal[clamp(b, 0, pal.length - 1)];
      return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    };

    const panels = [
      {
        title: `CaixaBank Card Spending — ${orig.label} (${orig.homeShopPct.toFixed(1)}% home)`,
        titleCol: T.red,
        legendHead: "Spending share (%)",
        mapRect: [48, 176, 534, 482],
        legX: 596,
        zoomRect: [594, 468, 190, 190],
        valMap: shopMap,
        pal: palShop,
        arcs: orig.shopTop || [],
        arcCol: "#fbbf24",
        homeCol: "#ef4444",
      },
      {
        title: `INE Commuting — ${orig.label} (${orig.homeCommPct.toFixed(1)}% home)`,
        titleCol: T.blue,
        legendHead: "Commuting share (%)",
        mapRect: [816, 176, 534, 482],
        legX: 1364,
        zoomRect: [1362, 468, 190, 190],
        valMap: commMap,
        pal: palComm,
        arcs: orig.commTop || [],
        arcCol: "#38bdf8",
        homeCol: "#ef4444",
      },
    ];

    panels.forEach((P, pi) => {
      // Crisp colored panel title
      ctx.save();
      ctx.font = `700 18px ${FONT}`;
      ctx.fillStyle = P.titleCol;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(P.title, P.mapRect[0] + P.mapRect[2] * 0.5 + 80, P.mapRect[1] - 10);
      ctx.restore();

      const tipFn = (t, ti) => {
        const barri = data.barris[t.b] || "Barcelona";
        const distri = data.distris[t.d] || "";
        const sPct = shopMap.get(ti) || 0;
        const cPct = commMap.get(ti) || 0;
        return `<b>${barri} <span class="tt-muted">(${distri})</span></b>`
          + `From <strong>${orig.label}</strong>:<br>`
          + `Card shopping share: <strong>${sPct.toFixed(2)}%</strong><br>`
          + `Workplace commuting share: <strong>${cPct.toFixed(2)}%</strong>`;
      };

      const unmodCss = `rgb(${P.pal[0][0]},${P.pal[0][1]},${P.pal[0][2]})`;
      const cacheM = drawBcnChoropleth(
        api,
        P.mapRect,
        (_t, ti) => binColor(P.valMap.get(ti) || 0, P.pal),
        {
          alpha: clamp(0.35 + 0.65 * progress, 0, 1),
          tooltipFn: tipFn,
          scaleBar: pi === 0,
          showGeoLabels: pi === 0,
          darkRamp: true,
          unmodFill: unmodCss,
        }
      );

      if (cacheM) {
        // Zoom box outline + home marker + animated curved flow arcs to top 6 hubs
        const zb = orig.zoomBox;
        const [zx0, zy0] = cacheM.proj(zb[0], zb[3]);
        const [zx1, zy1] = cacheM.proj(zb[2], zb[1]);
        const [hx, hy] = cacheM.proj(orig.homeLonLat[0], orig.homeLonLat[1]);

        ctx.save();
        api.roundedRectPath(ctx, P.mapRect[0], P.mapRect[1], P.mapRect[2], P.mapRect[3], 5);
        ctx.clip();

        // Subtle zoom box around home neighborhood
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(zx0, zy0, zx1 - zx0, zy1 - zy0);

        // Animated curved flow arcs from home tract to top 6 destinations (with dark contrast halo!)
        P.arcs.forEach((a, ai) => {
          const dt = data.tracts[a.idx];
          if (!dt) return;
          const [dx, dy] = cacheM.proj(dt.c[0], dt.c[1]);
          const dist = Math.hypot(dx - hx, dy - hy);
          const bend = (ai % 2 === 0 ? -1 : 1) * clamp(dist * 0.24, 14, 36);
          const mx = (hx + dx) * 0.5 + (-(dy - hy) / Math.max(dist, 1)) * bend;
          const my = (hy + dy) * 0.5 + ((dx - hx) / Math.max(dist, 1)) * bend;
          const lw = clamp(1.4 + Math.sqrt(a.pct) * 0.95, 1.5, 3.6);

          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.quadraticCurveTo(mx, my, dx, dy);
          ctx.strokeStyle = "rgba(10,15,28,0.45)";
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = lw + 2.0;
          ctx.stroke();

          ctx.strokeStyle = P.arcCol;
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = lw;
          ctx.stroke();

          // Travelling glowing packet along each flow arc
          const u = (time * 0.36 + ai * 0.19) % 1;
          const px = (1 - u) * (1 - u) * hx + 2 * (1 - u) * u * mx + u * u * dx;
          const py = (1 - u) * (1 - u) * hy + 2 * (1 - u) * u * my + u * u * dy;
          ctx.globalAlpha = 0.98;
          ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff"; ctx.fill();
          ctx.strokeStyle = P.arcCol; ctx.lineWidth = 1.6; ctx.stroke();

          // Destination endpoint dot
          ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = P.arcCol; ctx.fill();
          ctx.strokeStyle = "rgba(10,15,28,0.55)"; ctx.lineWidth = 1.0; ctx.stroke();
        });

        // Glowing home origin beacon + red tag matching SEA_25min Fact 2
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = P.homeCol; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.0; ctx.stroke();
        ctx.restore();

        // Crisp subtle dashed connector from zoom box right edge to Detail (2×) left edge
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = api.isDark ? "rgba(148,163,184,0.48)" : "rgba(71,85,105,0.44)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(zx1, (zy0 + zy1) * 0.5);
        ctx.lineTo(P.zoomRect[0] - 2, P.zoomRect[1] + P.zoomRect[3] * 0.45);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Crisp home pill tag
        api.drawScreenLabel(`${orig.label}`, [hx, hy], {
          dx: hx > P.mapRect[0] + P.mapRect[2] * 0.62 ? -10 : 10,
          dy: -14,
          align: hx > P.mapRect[0] + P.mapRect[2] * 0.62 ? "right" : "left",
          size: 13.5, weight: "700", color: T.red, pill: true,
        });
      }

      // Discrete vertical legend (top-right of each half)
      ctx.save();
      ctx.font = `600 14.5px ${FONT}`; ctx.fillStyle = T.ink; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText(P.legendHead, P.legX, P.mapRect[1] + 2);
      binLabels.forEach((lbl, i) => {
        const sy = P.mapRect[1] + 28 + i * 25;
        const rgb = P.pal[i];
        ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        ctx.fillRect(P.legX, sy, 18, 17);
        ctx.strokeStyle = T.hairline || T.gridLine; ctx.lineWidth = 0.7; ctx.strokeRect(P.legX, sy, 18, 17);
        ctx.font = `500 13px ${MONO}`; ctx.fillStyle = T.inkSoft; ctx.textBaseline = "middle";
        ctx.fillText(lbl, P.legX + 25, sy + 9);
      });
      ctx.restore();

      // Embedded 2× native vector zoom inset (bottom-right of each half) with live arcs & 500 m scalebar
      drawTitleText(ctx, "Detail (2×)", P.zoomRect[0] + P.zoomRect[2] * 0.5, P.zoomRect[1] - 7, T, "center", 14.5);
      const cacheZ = drawBcnChoropleth(
        api,
        P.zoomRect,
        (_t, ti) => binColor(P.valMap.get(ti) || 0, P.pal),
        { bbox: orig.zoomBox, frame: true, miniScaleBar: true, alpha: 1.0, tooltipFn: tipFn, darkRamp: true, unmodFill: unmodCss }
      );
      if (cacheZ) {
        const [hx, hy] = cacheZ.proj(orig.homeLonLat[0], orig.homeLonLat[1]);
        ctx.save();
        api.roundedRectPath(ctx, P.zoomRect[0], P.zoomRect[1], P.zoomRect[2], P.zoomRect[3], 5);
        ctx.clip();
        // Draw local flow arcs right inside the 2× detail inset
        P.arcs.forEach((a, ai) => {
          const dt = data.tracts[a.idx];
          if (!dt) return;
          const [dx, dy] = cacheZ.proj(dt.c[0], dt.c[1]);
          const dist = Math.hypot(dx - hx, dy - hy);
          const bend = (ai % 2 === 0 ? -1 : 1) * clamp(dist * 0.22, 10, 26);
          const mx = (hx + dx) * 0.5 + (-(dy - hy) / Math.max(dist, 1)) * bend;
          const my = (hy + dy) * 0.5 + ((dx - hx) / Math.max(dist, 1)) * bend;
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, dx, dy);
          ctx.strokeStyle = P.arcCol; ctx.globalAlpha = 0.72; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.beginPath(); ctx.arc(dx, dy, 3.0, 0, Math.PI * 2);
          ctx.fillStyle = P.arcCol; ctx.globalAlpha = 0.9; ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = P.homeCol; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.restore();
      }
    });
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
      case "fact2_explorer":        return drawFact2Explorer(api, state, ctxObj);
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
    return !!(state && (state.mode === "percolation_loop" || state.mode === "fact2_explorer"));
  }

  window.DECK_CANVAS_LAYER = { cameraFor, draw, needsContinuousFrame };
})();
