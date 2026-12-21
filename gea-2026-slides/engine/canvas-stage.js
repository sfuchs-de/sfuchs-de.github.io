/* ==========================================================================
   BQCanvasStage — Persistent HiDPI HTML5 Canvas Engine (Light + Dark Aware)
   Supports:
     1. Geographic cartography: Web Mercator projection, smooth eased camera
        pan/zoom, centripetal Catmull-Rom splines, arrows, flow pulses,
        markers, choropleths, and country/point hover tooltips.
     2. General-purpose 2D academic diagrams & plots: panel frames, coordinate
        axes, animated curves, curved arrows, graph nodes, and screen-space
        hover tooltips + click handlers (works with zero map data).
     3. Live Light/Dark theme palette exposed to plugins via api.theme & api.isDark.
   ========================================================================== */
(function () {
  const LOGICAL_W = 1600;
  const LOGICAL_H = 900;

  // Canonical exhibit geometry rails shared across full, dual, hybrid, and split views
  const GRID = {
    FULL:         [56, 124, 1488, 508],
    DUAL_LEFT:    [56, 124, 726, 508],
    DUAL_RIGHT:   [818, 124, 726, 508],
    HYBRID_LEFT:  [56, 124, 650, 508],
    HYBRID_RIGHT: [734, 124, 810, 508],
    SPLIT_MAP:    [648, 174, 896, 598],
    TITLE_Y:      146,
    CONTENT_Y:    158,
    CONTENT_H:    474,
    LEGEND_Y:     650,
  };

  const FIG_TYPE = {
    TITLE: 20.5,
    AXIS:  16.5,
    TICK:  15,
    LABEL: 15,
    LEGEND: 15.5,
  };

  const THEMES = {
    light: {
      name: "light",
      isDark: false,
      bg: "#ffffff",
      panelBg: "#ffffff",
      panelBorder: "transparent",
      ocean: "#ffffff",        /* Seamless frameless TeX canvas */
      oceanMap: "#f1f6fa",     /* Editorial cool-pale ocean wash for framed maps */
      oceanHighSeas: "#f6fafd",/* Whisper-soft high-seas tint under shaded EEZs */
      frameBorder: "#d2dce6",  /* Crisp soft map frame */
      hairline: "#cbd5e1",     /* Subtle legend / divider stroke */
      land: "#e8ecef",         /* Clean warm-stone Beamer map land */
      landMuted: "#f2f4f7",
      coast: "#bcc7d3",
      graticule: null,         /* Zero noisy grid unless explicitly opted in */
      graticuleSoft: "rgba(100, 116, 139, 0.095)",
      ink: "#000000",
      inkSoft: "#1f2937",
      muted: "#666666",
      faint: "#94a3b8",
      halo: "rgba(255, 255, 255, 0.94)",
      strokeContrast: "#ffffff",
      pillFill: "rgba(255, 255, 255, 0.96)",
      pillStroke: "rgba(51, 51, 178, 0.30)",
      crossFill: "#fdf2f2",
      blue: "#3333b2",
      red: "#b22c2c",
      teal: "#007a72",
      amber: "#b45309",
      orange: "#c2410c",
      slate: "#64748b",
      gridLine: "#eceff4",
      axis: "#333333",
      shadeRed: "rgba(178, 44, 44, 0.13)",
      shadeBlue: "rgba(51, 51, 178, 0.11)",
      shadeTeal: "rgba(0, 122, 114, 0.12)",
      shadeAmber: "rgba(180, 83, 9, 0.14)",
      rampNeg: "#d5f0ed",
      rampPos: ["#f0f1f4", "#fee2e2", "#fca5a5", "#ef4444", "#b91c1c", "#7f1d1d"],
    },
    dark: {
      name: "dark",
      isDark: true,
      bg: "#0e131d",
      panelBg: "#0e131d",
      panelBorder: "transparent",
      ocean: "#0e131d",        /* Seamless frameless dark canvas */
      oceanMap: "#0c1423",     /* Deep slate ocean wash for framed dark maps */
      oceanHighSeas: "#0b1220",/* Subtle dark high-seas tint under shaded EEZs */
      frameBorder: "rgba(148, 163, 184, 0.24)",
      hairline: "rgba(148, 163, 184, 0.28)",
      land: "#1b2638",
      landMuted: "#151d2b",
      coast: "#3b4e6b",
      graticule: null,
      graticuleSoft: "rgba(148, 163, 184, 0.085)",
      ink: "#f1f5f9",
      inkSoft: "#cbd5e1",
      muted: "#94a3b8",
      faint: "#64748b",
      halo: "rgba(14, 19, 29, 0.94)",
      strokeContrast: "#0e131d",
      pillFill: "rgba(18, 25, 38, 0.96)",
      pillStroke: "rgba(142, 162, 255, 0.36)",
      crossFill: "rgba(248, 113, 113, 0.22)",
      blue: "#8ea2ff",
      red: "#f87171",
      teal: "#2dd4bf",
      amber: "#fbbf24",
      orange: "#fb923c",
      slate: "#94a3b8",
      gridLine: "#1c2638",
      axis: "#94a3b8",
      shadeRed: "rgba(248, 113, 113, 0.17)",
      shadeBlue: "rgba(142, 162, 255, 0.15)",
      shadeTeal: "rgba(45, 212, 191, 0.15)",
      shadeAmber: "rgba(251, 191, 36, 0.18)",
      rampNeg: "#134e4a",
      rampPos: ["#1f293b", "#4c1d24", "#7f1d28", "#b91c1c", "#ef4444", "#fca5a5"],
    },
  };

  function getThemePalette(name) {
    return name === "dark" ? THEMES.dark : THEMES.light;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function mercY(lat) {
    const clamped = clamp(lat, -64, 78);
    const rad = (clamped * Math.PI) / 180;
    return -(180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + rad / 2));
  }

  function worldProject(pt) {
    return [pt[0], mercY(pt[1])];
  }

  function smoothScreenPts(pts, samplesPerSeg = 8) {
    if (!pts || pts.length < 3) return pts || [];
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(n - 1, i + 2)];
      const segDist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (segDist < 2) {
        out.push(p1);
        continue;
      }
      for (let s = 0; s < samplesPerSeg; s++) {
        const t = s / samplesPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          p1[0] +
          (-0.42 * p0[0] + 0.42 * p2[0]) * t +
          (0.84 * p0[0] - 2.16 * p1[0] + 1.74 * p2[0] - 0.42 * p3[0]) * t2 +
          (-0.42 * p0[0] + 1.16 * p1[0] - 1.16 * p2[0] + 0.42 * p3[0]) * t3;
        const y =
          p1[1] +
          (-0.42 * p0[1] + 0.42 * p2[1]) * t +
          (0.84 * p0[1] - 2.16 * p1[1] + 1.74 * p2[1] - 0.42 * p3[1]) * t2 +
          (-0.42 * p0[1] + 1.16 * p1[1] - 1.16 * p2[1] + 0.42 * p3[1]) * t3;
        out.push([x, y]);
      }
    }
    out.push(pts[n - 1]);
    return out;
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function fitBounds(bounds, rect) {
    const [minLon, minLat, maxLon, maxLat] = bounds;
    const p0 = worldProject([minLon, maxLat]);
    const p1 = worldProject([maxLon, minLat]);
    const spanX = Math.max(1e-4, p1[0] - p0[0]);
    const spanY = Math.max(1e-4, p1[1] - p0[1]);
    const k = Math.min(rect[2] / spanX, rect[3] / spanY);
    return {
      k,
      x: rect[0] + (rect[2] - spanX * k) / 2 - p0[0] * k,
      y: rect[1] + (rect[3] - spanY * k) / 2 - p0[1] * k,
    };
  }

  function createStage(canvas, tooltipEl, layerPlugin, { theme = "light" } = {}) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    let currentTheme = getThemePalette(theme);
    let camera = fitBounds([-168, -54, 178, 72], [664, 194, 884, 532]);
    let camFrom = { ...camera };
    let camTo = { ...camera };
    let camStart = 0;
    let camDuration = 820;

    let stepState = {};
    let transitionStart = 0;
    let transitionDuration = 950;
    let motionPaused = false;
    let rafId = null;
    let hits = [];
    let actions = {
      setView: () => {},
      updateInteractive: () => {},
      goToKey: () => {},
    };

    // Prebuild Path2D polygons once if window.WORLD_LAND is loaded
    const landCache = (window.WORLD_LAND || []).map((c) => {
      const paths = c.rings.map((ring) => {
        const p = new Path2D();
        ring.forEach((pt, i) => {
          const [wx, wy] = worldProject(pt);
          if (i === 0) p.moveTo(wx, wy);
          else p.lineTo(wx, wy);
        });
        p.closePath();
        return p;
      });
      return { id: c.id, name: c.name, paths };
    });

    function projectToScreen(lonLat) {
      const [wx, wy] = worldProject(lonLat);
      return [wx * camera.k + camera.x, wy * camera.k + camera.y];
    }

    function applyCameraTransform() {
      ctx.setTransform(
        camera.k * dpr,
        0,
        0,
        camera.k * dpr,
        camera.x * dpr,
        camera.y * dpr
      );
    }

    function resetScreenTransform() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const api = {
      ctx,
      dpr,
      width: LOGICAL_W,
      height: LOGICAL_H,
      theme: currentTheme,
      isDark: currentTheme.isDark,
      landCache,
      worldProject,
      fitBounds,
      project: projectToScreen,
      getCamera: () => camera,
      applyCamera: applyCameraTransform,
      resetScreen: resetScreenTransform,
      roundedRectPath,
      setView: (...args) => actions.setView(...args),
      updateInteractive: (...args) => actions.updateInteractive(...args),
      goToKey: (...args) => actions.goToKey(...args),

      clearHits() {
        hits = [];
      },

      addHitCircle(lonLat, radiusPx, html, onClick = null) {
        const [x, y] = projectToScreen(lonLat);
        hits.push({ kind: "circle", x, y, r: Math.max(radiusPx, 11), html, onClick });
      },

      addHitScreenCircle(xy, radiusPx, html, onClick = null) {
        hits.push({ kind: "circle", x: xy[0], y: xy[1], r: Math.max(radiusPx, 11), html, onClick });
      },

      addHitRect(rect, html, onClick = null) {
        hits.push({ kind: "rect", rect, html, onClick });
      },

      addHitCountry(country, html, onClick = null) {
        hits.push({ kind: "country", paths: country.paths, html, onClick });
      },

      addHitCountryWithCam(paths, cam, html, onClick = null) {
        hits.push({ kind: "country", paths, cam, html, onClick });
      },

      /* --------------------------------------------------------------------
         Geographic Cartography Primitives
         -------------------------------------------------------------------- */
      drawBaseMap(opts = {}) {
        const T = currentTheme;
        const {
          oceanFill = T.ocean,
          landFill = T.land,
          coastStroke = T.coast,
          graticule = T.graticule,
          graticuleStep = null,
          choropleth = null,
          underLand = null,
          clipRect = null,
          radius = 6,
          borderStroke = null,
        } = opts;

        ctx.save();
        resetScreenTransform();
        if (clipRect) {
          roundedRectPath(ctx, clipRect[0], clipRect[1], clipRect[2], clipRect[3], radius);
          if (oceanFill) {
            ctx.fillStyle = oceanFill;
            ctx.fill();
          }
          ctx.clip();
        }
        applyCameraTransform();

        if (graticule) {
          const stepLon = graticuleStep || (camera.k > 10 ? 10 : 30);
          const stepLat = graticuleStep || (camera.k > 10 ? 10 : 15);
          ctx.strokeStyle = graticule;
          ctx.lineWidth = 0.6 / camera.k;
          for (let lon = -180; lon <= 180; lon += stepLon) {
            ctx.beginPath();
            ctx.moveTo(lon, mercY(75));
            ctx.lineTo(lon, mercY(-58));
            ctx.stroke();
          }
          for (let lat = -60; lat <= 75; lat += stepLat) {
            ctx.beginPath();
            ctx.moveTo(-180, mercY(lat));
            ctx.lineTo(180, mercY(lat));
            ctx.stroke();
          }
        }

        if (typeof underLand === "function") {
          underLand(ctx, camera);
        }

        ctx.lineJoin = "round";
        for (const c of landCache) {
          const override = choropleth ? choropleth(c) : null;
          ctx.fillStyle = override && override.fill ? override.fill : landFill;
          ctx.strokeStyle = override && override.stroke ? override.stroke : coastStroke;
          ctx.lineWidth = (override && override.width ? override.width : 0.8) / camera.k;
          for (const p of c.paths) {
            ctx.fill(p);
            ctx.stroke(p);
          }
          if (override && override.tooltip) {
            api.addHitCountry(c, override.tooltip, override.onClick || null);
          }
        }
        ctx.restore();

        if (clipRect && borderStroke) {
          ctx.save();
          resetScreenTransform();
          roundedRectPath(ctx, clipRect[0] + 0.5, clipRect[1] + 0.5, clipRect[2] - 1, clipRect[3] - 1, radius);
          ctx.strokeStyle = borderStroke;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      },

      drawPolyline(pts, opts = {}) {
        const T = currentTheme;
        const {
          color = T.blue,
          width = 2.2,
          alpha = 1,
          dash = [],
          frac = 1,
          smooth = true,
          arrows = [],
          halo = false,
        } = opts;

        if (!pts || pts.length < 2 || frac <= 0) return;
        const rawScreen = pts.map(projectToScreen);
        const screenPts = smooth ? smoothScreenPts(rawScreen, 7) : rawScreen;

        const lens = [0];
        for (let i = 1; i < screenPts.length; i++) {
          const dx = screenPts[i][0] - screenPts[i - 1][0];
          const dy = screenPts[i][1] - screenPts[i - 1][1];
          lens.push(lens[i - 1] + Math.hypot(dx, dy));
        }
        const total = lens[lens.length - 1];
        const targetLen = total * clamp(frac, 0, 1);

        ctx.save();
        resetScreenTransform();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        function tracePartial() {
          ctx.beginPath();
          ctx.moveTo(screenPts[0][0], screenPts[0][1]);
          for (let i = 1; i < screenPts.length; i++) {
            if (lens[i] <= targetLen) {
              ctx.lineTo(screenPts[i][0], screenPts[i][1]);
            } else {
              const seg = lens[i] - lens[i - 1];
              const t = seg > 0 ? (targetLen - lens[i - 1]) / seg : 0;
              const x = screenPts[i - 1][0] + (screenPts[i][0] - screenPts[i - 1][0]) * t;
              const y = screenPts[i - 1][1] + (screenPts[i][1] - screenPts[i - 1][1]) * t;
              ctx.lineTo(x, y);
              break;
            }
          }
        }

        if (halo) {
          ctx.strokeStyle = typeof halo === "string" ? halo : T.halo;
          ctx.lineWidth = width + 2.8;
          ctx.globalAlpha = alpha * 0.9;
          ctx.setLineDash([]);
          tracePartial();
          ctx.stroke();
        }

        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.setLineDash(dash);
        tracePartial();
        ctx.stroke();
        ctx.setLineDash([]);

        if (arrows && arrows.length && total > 30) {
          ctx.fillStyle = color;
          ctx.globalAlpha = alpha;
          const sz = Math.max(6.5, width * 2.2);
          for (const u of arrows) {
            const d = u * total;
            if (d > targetLen - 4 || d < 8) continue;
            for (let i = 1; i < lens.length; i++) {
              if (lens[i] >= d) {
                const seg = Math.max(1e-6, lens[i] - lens[i - 1]);
                const t = (d - lens[i - 1]) / seg;
                const x = screenPts[i - 1][0] + (screenPts[i][0] - screenPts[i - 1][0]) * t;
                const y = screenPts[i - 1][1] + (screenPts[i][1] - screenPts[i - 1][1]) * t;
                const ang = Math.atan2(
                  screenPts[i][1] - screenPts[i - 1][1],
                  screenPts[i][0] - screenPts[i - 1][0]
                );
                ctx.beginPath();
                ctx.moveTo(x + sz * 0.55 * Math.cos(ang), y + sz * 0.55 * Math.sin(ang));
                ctx.lineTo(x - sz * 0.65 * Math.cos(ang - 0.52), y - sz * 0.65 * Math.sin(ang - 0.52));
                ctx.lineTo(x - sz * 0.65 * Math.cos(ang + 0.52), y - sz * 0.65 * Math.sin(ang + 0.52));
                ctx.closePath();
                ctx.fill();
                break;
              }
            }
          }
        }

        ctx.restore();
        return { screenPts, lens, total };
      },

      drawFlowPulses(pts, opts = {}) {
        const T = currentTheme;
        const {
          color = T.blue,
          count = 3,
          speed = 0.08,
          time = 0,
          radius = 3.2,
          alpha = 0.85,
          smooth = true,
        } = opts;

        if (!pts || pts.length < 2) return;
        const raw = pts.map(projectToScreen);
        const screenPts = smooth ? smoothScreenPts(raw, 6) : raw;
        const lens = [0];
        for (let i = 1; i < screenPts.length; i++) {
          lens.push(
            lens[i - 1] +
              Math.hypot(screenPts[i][0] - screenPts[i - 1][0], screenPts[i][1] - screenPts[i - 1][1])
          );
        }
        const total = lens[lens.length - 1];
        if (total < 10) return;

        ctx.save();
        resetScreenTransform();
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        for (let k = 0; k < count; k++) {
          const u = ((time * speed + k / count) % 1 + 1) % 1;
          const d = u * total;
          for (let i = 1; i < lens.length; i++) {
            if (lens[i] >= d) {
              const t = (d - lens[i - 1]) / Math.max(1e-6, lens[i] - lens[i - 1]);
              const x = screenPts[i - 1][0] + (screenPts[i][0] - screenPts[i - 1][0]) * t;
              const y = screenPts[i - 1][1] + (screenPts[i][1] - screenPts[i - 1][1]) * t;
              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fill();
              break;
            }
          }
        }
        ctx.restore();
      },

      drawDot(lonLat, radius, opts = {}) {
        const T = currentTheme;
        const {
          fill = T.blue,
          stroke = T.strokeContrast,
          strokeWidth = 2,
          alpha = 1,
        } = opts;
        const [x, y] = projectToScreen(lonLat);
        ctx.save();
        resetScreenTransform();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke && strokeWidth > 0) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = strokeWidth;
          ctx.stroke();
        }
        ctx.restore();
        return [x, y];
      },

      drawPulseRing(lonLat, baseRadius, opts = {}) {
        const T = currentTheme;
        const { color = T.red, time = 0, active = true } = opts;
        const [x, y] = projectToScreen(lonLat);
        const phase = active ? (time * 0.65) % 1 : 0.35;
        ctx.save();
        resetScreenTransform();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = (1 - phase) * 0.72;
        ctx.beginPath();
        ctx.arc(x, y, baseRadius + phase * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      },

      drawCrossMarker(lonLat, size, opts = {}) {
        const T = currentTheme;
        const { color = T.red, width = 3.0, fill = T.crossFill } = opts;
        const [x, y] = projectToScreen(lonLat);
        ctx.save();
        resetScreenTransform();
        ctx.beginPath();
        ctx.arc(x, y, size + 5, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - size * 0.62, y - size * 0.62);
        ctx.lineTo(x + size * 0.62, y + size * 0.62);
        ctx.moveTo(x + size * 0.62, y - size * 0.62);
        ctx.lineTo(x - size * 0.62, y + size * 0.62);
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      },

      drawScreenLabel(text, xy, opts = {}) {
        const T = currentTheme;
        const {
          dx = 0,
          dy = 0,
          align = "left",
          size = 14.5,
          weight = "500",
          color = T.ink,
          halo = T.halo,
          pill = false,
          pillStroke = T.pillStroke,
          pillFill = T.pillFill,
        } = opts;
        ctx.save();
        resetScreenTransform();
        ctx.font = `${weight} ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        const tx = xy[0] + dx;
        const ty = xy[1] + dy;
        if (pill) {
          const w = ctx.measureText(text).width + 14;
          const h = size + 9;
          const px = align === "right" ? tx - w + 7 : align === "center" ? tx - w / 2 : tx - 7;
          roundedRectPath(ctx, px, ty - h / 2, w, h, 4);
          ctx.fillStyle = pillFill;
          ctx.fill();
          ctx.strokeStyle = pillStroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (halo) {
          ctx.lineWidth = 4.6;
          ctx.lineJoin = "round";
          ctx.strokeStyle = halo;
          ctx.strokeText(text, tx, ty);
        }
        ctx.fillStyle = color;
        ctx.fillText(text, tx, ty);
        ctx.restore();
      },

      drawLabel(text, lonLat, opts = {}) {
        api.drawScreenLabel(text, projectToScreen(lonLat), opts);
      },

      /* --------------------------------------------------------------------
         General-Purpose 2D Diagram, Network & Economic Plot Primitives
         -------------------------------------------------------------------- */
      drawPanelFrame(rect, opts = {}) {
        const T = currentTheme;
        const { fill = T.panelBg, stroke = T.panelBorder, radius = 8, lineWidth = 1 } = opts;
        ctx.save();
        resetScreenTransform();
        roundedRectPath(ctx, rect[0], rect[1], rect[2], rect[3], radius);
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke && lineWidth > 0) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
        ctx.restore();
      },

      drawArrow(fromPx, toPx, opts = {}) {
        const T = currentTheme;
        const {
          color = T.blue,
          width = 2.4,
          dash = [],
          alpha = 1,
          headSize = 10,
          curve = 0, // perpendicular control-point offset in px
        } = opts;
        const [x1, y1] = fromPx;
        const [x2, y2] = toPx;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.max(1e-6, Math.hypot(dx, dy));
        const cx = mx - (dy / len) * curve;
        const cy = my + (dx / len) * curve;

        const ang = curve !== 0 ? Math.atan2(y2 - cy, x2 - cx) : Math.atan2(dy, dx);
        const endX = x2 - Math.cos(ang) * (headSize * 0.55);
        const endY = y2 - Math.sin(ang) * (headSize * 0.55);

        ctx.save();
        resetScreenTransform();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        if (curve !== 0) ctx.quadraticCurveTo(cx, cy, endX, endY);
        else ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headSize * Math.cos(ang - 0.42), y2 - headSize * Math.sin(ang - 0.42));
        ctx.lineTo(x2 - headSize * Math.cos(ang + 0.42), y2 - headSize * Math.sin(ang + 0.42));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },

      drawNode(xy, radius, opts = {}) {
        const T = currentTheme;
        const {
          fill = T.bg,
          stroke = T.blue,
          strokeWidth = 2.5,
          label = "",
          sublabel = "",
          labelColor = T.ink,
          size = 16,
        } = opts;
        const [x, y] = xy;
        ctx.save();
        resetScreenTransform();
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke && strokeWidth > 0) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = strokeWidth;
          ctx.stroke();
        }
        if (label) {
          ctx.font = `600 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
          ctx.fillStyle = labelColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, x, sublabel ? y - 6 : y);
        }
        if (sublabel) {
          ctx.font = `400 ${Math.max(12, size - 3)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
          ctx.fillStyle = T.muted;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(sublabel, x, y + 11);
        }
        ctx.restore();
      },

      drawAxes(rect, opts = {}) {
        const T = currentTheme;
        const {
          xRange = [0, 10],
          yRange = [0, 10],
          xLabel = "",
          yLabel = "",
          xTicks = [],
          yTicks = [],
          grid = true,
          pad = { left: 86, right: 20, top: 34, bottom: 52 },
        } = opts;

        const pL = pad.left != null ? pad.left : (pad.l != null ? pad.l : 86);
        const pR = pad.right != null ? pad.right : (pad.r != null ? pad.r : 20);
        const pT = pad.top != null ? pad.top : (pad.t != null ? pad.t : 34);
        const pB = pad.bottom != null ? pad.bottom : (pad.b != null ? pad.b : 52);

        const ix = rect[0] + pL;
        const iy = rect[1] + pT;
        const iw = rect[2] - pL - pR;
        const ih = rect[3] - pT - pB;

        const toPx = (x, y) => [
          ix + ((x - xRange[0]) / Math.max(1e-9, xRange[1] - xRange[0])) * iw,
          iy + ih - ((y - yRange[0]) / Math.max(1e-9, yRange[1] - yRange[0])) * ih,
        ];
        const toData = (px, py) => [
          xRange[0] + ((px - ix) / iw) * (xRange[1] - xRange[0]),
          yRange[0] + ((iy + ih - py) / ih) * (yRange[1] - yRange[0]),
        ];

        ctx.save();
        resetScreenTransform();
        ctx.font = `400 ${FIG_TYPE.TICK}px "Helvetica Neue", Helvetica, Arial, sans-serif`;

        if (grid) {
          ctx.strokeStyle = T.gridLine;
          ctx.lineWidth = 1;
          xTicks.forEach((t) => {
            const v = typeof t === "object" ? t.v : t;
            const [gx] = toPx(v, yRange[0]);
            ctx.beginPath();
            ctx.moveTo(gx, iy);
            ctx.lineTo(gx, iy + ih);
            ctx.stroke();
          });
          yTicks.forEach((t) => {
            const v = typeof t === "object" ? t.v : t;
            const [, gy] = toPx(xRange[0], v);
            ctx.beginPath();
            ctx.moveTo(ix, gy);
            ctx.lineTo(ix + iw, gy);
            ctx.stroke();
          });
        }

        // L-shaped Tufte axes
        ctx.strokeStyle = T.axis;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix, iy + ih);
        ctx.lineTo(ix + iw, iy + ih);
        ctx.stroke();

        // Ticks & tick labels
        ctx.fillStyle = T.muted;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        xTicks.forEach((t) => {
          const v = typeof t === "object" ? t.v : t;
          const lbl = typeof t === "object" ? t.label : String(t);
          const [gx] = toPx(v, yRange[0]);
          ctx.beginPath();
          ctx.moveTo(gx, iy + ih);
          ctx.lineTo(gx, iy + ih + 5);
          ctx.stroke();
          ctx.fillText(lbl, gx, iy + ih + 8);
        });

        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        yTicks.forEach((t) => {
          const v = typeof t === "object" ? t.v : t;
          const lbl = typeof t === "object" ? t.label : String(t);
          const [, gy] = toPx(xRange[0], v);
          ctx.beginPath();
          ctx.moveTo(ix - 5, gy);
          ctx.lineTo(ix, gy);
          ctx.stroke();
          ctx.fillText(lbl, ix - 10, gy);
        });

        // Axis titles (positioned safely outside tick labels so they never collide)
        ctx.fillStyle = T.inkSoft;
        ctx.font = `600 ${FIG_TYPE.AXIS}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        if (xLabel) {
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(xLabel, ix + iw / 2, rect[1] + rect[3] - 4);
        }
        if (yLabel) {
          ctx.save();
          ctx.translate(rect[0] + 6, iy + ih / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(yLabel, 0, 0);
          ctx.restore();
        }

        ctx.restore();
        return { toPx, toData, innerRect: [ix, iy, iw, ih] };
      },

      drawPolygon(ptsPx, opts = {}) {
        const T = currentTheme;
        const { fill = T.shadeRed, stroke = null, lineWidth = 1.2, alpha = 1 } = opts;
        if (!ptsPx || ptsPx.length < 3) return;
        ctx.save();
        resetScreenTransform();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(ptsPx[0][0], ptsPx[0][1]);
        for (let i = 1; i < ptsPx.length; i++) ctx.lineTo(ptsPx[i][0], ptsPx[i][1]);
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke && lineWidth > 0) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
        ctx.restore();
      },

      drawCurve(ptsPx, opts = {}) {
        const T = currentTheme;
        const {
          color = T.blue,
          width = 3,
          dash = [],
          alpha = 1,
          frac = 1,
          label = "",
          labelDx = 8,
          labelDy = 0,
        } = opts;
        if (!ptsPx || ptsPx.length < 2 || frac <= 0) return;

        const maxIdx = Math.max(1, Math.floor((ptsPx.length - 1) * clamp(frac, 0, 1)));
        ctx.save();
        resetScreenTransform();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(ptsPx[0][0], ptsPx[0][1]);
        for (let i = 1; i <= maxIdx; i++) {
          ctx.lineTo(ptsPx[i][0], ptsPx[i][1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        if (label && frac > 0.85) {
          const last = ptsPx[maxIdx];
          api.drawScreenLabel(label, last, {
            dx: labelDx,
            dy: labelDy,
            size: 15,
            weight: "600",
            color,
          });
        }
      },
    };

    let lastDrawMs = 0;
    let dirty = true;

    function renderFrame(nowMs, { settled = false } = {}) {
      const camT = settled || motionPaused
        ? 1
        : clamp((nowMs - camStart) / Math.max(1, camDuration), 0, 1);
      if (!settled) {
        const e = easeInOutCubic(camT);
        camera = {
          k: camFrom.k + (camTo.k - camFrom.k) * e,
          x: camFrom.x + (camTo.x - camFrom.x) * e,
          y: camFrom.y + (camTo.y - camFrom.y) * e,
        };
      } else {
        camera = { ...camTo };
      }

      const animProgress = settled || motionPaused
        ? 1
        : clamp((nowMs - transitionStart) / Math.max(1, transitionDuration), 0, 1);
      const timeSec = motionPaused || settled ? 0.25 : nowMs / 1000;

      api.theme = currentTheme;
      api.isDark = currentTheme.isDark;

      resetScreenTransform();
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      api.clearHits();

      if (layerPlugin && typeof layerPlugin.draw === "function") {
        layerPlugin.draw(api, stepState, {
          progress: easeInOutCubic(animProgress),
          time: timeSec,
          motionPaused: motionPaused || settled,
          theme: currentTheme,
          isDark: currentTheme.isDark,
          setView: actions.setView,
          updateInteractive: actions.updateInteractive,
          goToKey: actions.goToKey,
        });
      }
      lastDrawMs = nowMs;
      dirty = !(camT >= 1 && animProgress >= 1);
    }

    function loop(nowMs) {
      const continuous =
        !motionPaused &&
        (!layerPlugin ||
          typeof layerPlugin.needsContinuousFrame !== "function" ||
          layerPlugin.needsContinuousFrame(stepState));
      if (dirty) {
        renderFrame(nowMs);
      } else if (continuous && nowMs - lastDrawMs >= 32) {
        // 30 FPS steady-state cap for live flow/pulse maps (slashes idle CPU)
        renderFrame(nowMs);
      }
      rafId = requestAnimationFrame(loop);
    }

    function setTheme(themeName) {
      currentTheme = getThemePalette(themeName);
      api.theme = currentTheme;
      api.isDark = currentTheme.isDark;
      dirty = true;
      renderFrame(performance.now(), { settled: motionPaused });
    }

    function setState(nextState, { immediate = false } = {}) {
      stepState = { ...nextState };
      const target =
        layerPlugin && typeof layerPlugin.cameraFor === "function"
          ? layerPlugin.cameraFor(api, stepState)
          : null;
      if (target) {
        camFrom = immediate ? { ...target } : { ...camera };
        camTo = { ...target };
        camStart = performance.now();
        camDuration = immediate || motionPaused ? 0 : 840;
      }
      transitionStart = performance.now();
      transitionDuration = immediate || motionPaused ? 0 : 1050;
      dirty = true;
      if (immediate) {
        renderFrame(performance.now(), { settled: true });
      }
    }

    function setMotionPaused(paused) {
      motionPaused = !!paused;
      dirty = true;
      renderFrame(performance.now(), { settled: paused });
    }

    function findHitAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return { hit: null, sx: 0, sy: 0 };
      const sx = ((clientX - rect.left) / rect.width) * LOGICAL_W;
      const sy = ((clientY - rect.top) / rect.height) * LOGICAL_H;

      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (h.kind === "circle" && Math.hypot(sx - h.x, sy - h.y) <= h.r) {
          return { hit: h, sx, sy };
        }
        if (
          h.kind === "rect" &&
          sx >= h.rect[0] &&
          sx <= h.rect[0] + h.rect[2] &&
          sy >= h.rect[1] &&
          sy <= h.rect[1] + h.rect[3]
        ) {
          return { hit: h, sx, sy };
        }
      }

      const px = sx * dpr;
      const py = sy * dpr;
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (h.kind === "country") {
          if (h.cam) {
            ctx.setTransform(h.cam.k * dpr, 0, 0, h.cam.k * dpr, h.cam.x * dpr, h.cam.y * dpr);
          } else {
            applyCameraTransform();
          }
          for (const p of h.paths) {
            if (ctx.isPointInPath(p, px, py)) {
              return { hit: h, sx, sy };
            }
          }
        }
      }
      return { hit: null, sx, sy };
    }

    function updateTooltip(clientX, clientY) {
      if (!tooltipEl) return;
      const { hit, sx, sy } = findHitAt(clientX, clientY);
      if (hit && hit.html) {
        tooltipEl.innerHTML = hit.html;
        const tw = Math.min(400, Math.max(260, tooltipEl.offsetWidth || 350));
        const th = Math.min(280, Math.max(84, tooltipEl.offsetHeight || 120));
        const prefLeft = sx + 18 + tw > LOGICAL_W - 18 ? sx - tw - 22 : sx + 18;
        const left = clamp(prefLeft, 16, LOGICAL_W - tw - 18);
        const top = clamp(sy - 14, 16, LOGICAL_H - th - 18);
        tooltipEl.style.left = left + "px";
        tooltipEl.style.top = top + "px";
        tooltipEl.classList.add("visible");
        canvas.style.cursor = "pointer";
      } else {
        tooltipEl.classList.remove("visible");
        canvas.style.cursor = hit && hit.onClick ? "pointer" : "default";
      }
    }

    canvas.addEventListener("mousemove", (e) => updateTooltip(e.clientX, e.clientY));
    canvas.addEventListener("mouseleave", () => {
      if (tooltipEl) tooltipEl.classList.remove("visible");
      canvas.style.cursor = "default";
    });
    canvas.addEventListener("click", (e) => {
      const { hit } = findHitAt(e.clientX, e.clientY);
      if (hit && typeof hit.onClick === "function") {
        if (tooltipEl) tooltipEl.classList.remove("visible");
        hit.onClick(hit);
      }
    });

    function snapshotForState(state, opts = {}) {
      if (opts.theme) currentTheme = getThemePalette(opts.theme);
      setState(state, { immediate: true });
      renderFrame(performance.now(), { settled: true });
      return canvas.toDataURL("image/png");
    }

    function start() {
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function setActions(nextActions) {
      actions = { ...actions, ...(nextActions || {}) };
    }

    return { setState, setTheme, setActions, setMotionPaused, snapshotForState, start, stop };
  }

  window.BQCanvasStage = {
    createStage,
    fitBounds,
    worldProject,
    mercY,
    THEMES,
    GRID,
    FIG_TYPE,
    getThemePalette,
  };
})();
