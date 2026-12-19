/* ==========================================================================
   BQCanvasStage — Persistent HiDPI HTML5 Canvas engine
   Handles geographic projection, smooth cubic-eased camera pan/zoom,
   centripetal Catmull-Rom maritime splines, directional arrowheads,
   hover hit-testing, animated routes, and static PDF snapshots.
   ========================================================================== */
(function () {
  const LOGICAL_W = 1600;
  const LOGICAL_H = 900;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Clean Web Mercator Y (in degree-scaled units so lon & merc(lat) match aspect)
  function mercY(lat) {
    const clamped = clamp(lat, -64, 78);
    const rad = (clamped * Math.PI) / 180;
    return -(180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + rad / 2));
  }

  function worldProject(pt) {
    return [pt[0], mercY(pt[1])];
  }

  // Centripetal Catmull-Rom spline interpolation (prevents overshoot & sharp elbows)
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
        // Mild tension (tau = 0.42) keeps curves silky without overshooting straits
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

  // Fit geographic bounds [minLon, minLat, maxLon, maxLat] inside canvas rect [x, y, w, h]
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

  function createStage(canvas, tooltipEl, layerPlugin) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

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

    // Prebuild Path2D objects for countries once for blazing-fast 60fps redraws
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
      landCache,
      worldProject,
      fitBounds,
      project: projectToScreen,
      getCamera: () => camera,
      applyCamera: applyCameraTransform,
      resetScreen: resetScreenTransform,
      roundedRectPath,

      clearHits() {
        hits = [];
      },

      addHitCircle(lonLat, radiusPx, html) {
        const [x, y] = projectToScreen(lonLat);
        hits.push({ kind: "circle", x, y, r: Math.max(radiusPx, 11), html });
      },

      addHitCountry(country, html) {
        hits.push({ kind: "country", paths: country.paths, html });
      },

      drawBaseMap({
        oceanFill = "#f7f9fc",
        landFill = "#eaedf2",
        coastStroke = "#b8c5d6",
        graticule = "#e6ecf4",
        choropleth = null,
        clipRect = null,
        radius = 6,
      } = {}) {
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

        // Whisper-quiet graticule lines
        if (graticule) {
          ctx.strokeStyle = graticule;
          ctx.lineWidth = 0.65 / camera.k;
          for (let lon = -150; lon <= 180; lon += 30) {
            ctx.beginPath();
            ctx.moveTo(lon, mercY(75));
            ctx.lineTo(lon, mercY(-58));
            ctx.stroke();
          }
          for (let lat = -45; lat <= 60; lat += 15) {
            ctx.beginPath();
            ctx.moveTo(-180, mercY(lat));
            ctx.lineTo(180, mercY(lat));
            ctx.stroke();
          }
        }

        // Countries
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
            api.addHitCountry(c, override.tooltip);
          }
        }
        ctx.restore();
      },

      drawPolyline(
        pts,
        {
          color = "#3333b3",
          width = 2.2,
          alpha = 1,
          dash = [],
          frac = 1,
          smooth = true,
          arrows = [], // array of normalized positions [0..1], e.g. [0.45, 0.78]
          halo = false,
        } = {}
      ) {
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
          ctx.strokeStyle = "rgba(255,255,255,0.82)";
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

        // Optional clean directional chevrons along the drawn portion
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
                ctx.lineTo(
                  x - sz * 0.65 * Math.cos(ang - 0.52),
                  y - sz * 0.65 * Math.sin(ang - 0.52)
                );
                ctx.lineTo(
                  x - sz * 0.65 * Math.cos(ang + 0.52),
                  y - sz * 0.65 * Math.sin(ang + 0.52)
                );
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

      drawFlowPulses(
        pts,
        { color = "#3333b3", count = 3, speed = 0.08, time = 0, radius = 3.2, alpha = 0.85, smooth = true } = {}
      ) {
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

      drawDot(lonLat, radius, { fill = "#3333b3", stroke = "#ffffff", strokeWidth = 2, alpha = 1 } = {}) {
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

      drawPulseRing(lonLat, baseRadius, { color = "#b22c2c", time = 0, active = true } = {}) {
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

      drawCrossMarker(lonLat, size, { color = "#b22c2c", width = 3.0 } = {}) {
        const [x, y] = projectToScreen(lonLat);
        ctx.save();
        resetScreenTransform();
        ctx.beginPath();
        ctx.arc(x, y, size + 5, 0, Math.PI * 2);
        ctx.fillStyle = "#fdf2f2";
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

      drawLabel(text, lonLat, {
        dx = 0,
        dy = 0,
        align = "left",
        size = 14.5,
        weight = "500",
        color = "#111827",
        halo = "#ffffff",
        pill = false,
        pillStroke = "rgba(178,44,44,0.35)",
        pillFill = "rgba(255,255,255,0.95)",
      } = {}) {
        const [x, y] = projectToScreen(lonLat);
        ctx.save();
        resetScreenTransform();
        ctx.font = `${weight} ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        const tx = x + dx;
        const ty = y + dy;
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
    };

    function renderFrame(nowMs, { settled = false } = {}) {
      if (!settled) {
        const camT = motionPaused
          ? 1
          : clamp((nowMs - camStart) / Math.max(1, camDuration), 0, 1);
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

      resetScreenTransform();
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      api.clearHits();

      if (layerPlugin && typeof layerPlugin.draw === "function") {
        layerPlugin.draw(api, stepState, {
          progress: easeInOutCubic(animProgress),
          time: timeSec,
          motionPaused: motionPaused || settled,
        });
      }
    }

    function loop(nowMs) {
      renderFrame(nowMs);
      rafId = requestAnimationFrame(loop);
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
      if (immediate) {
        renderFrame(performance.now(), { settled: true });
      }
    }

    function setMotionPaused(paused) {
      motionPaused = !!paused;
      renderFrame(performance.now(), { settled: paused });
    }

    function updateTooltip(clientX, clientY) {
      if (!tooltipEl) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = ((clientX - rect.left) / rect.width) * LOGICAL_W;
      const sy = ((clientY - rect.top) / rect.height) * LOGICAL_H;

      let found = null;
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (h.kind === "circle") {
          if (Math.hypot(sx - h.x, sy - h.y) <= h.r) {
            found = h;
            break;
          }
        }
      }
      if (!found) {
        applyCameraTransform();
        const px = sx * dpr;
        const py = sy * dpr;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i];
          if (h.kind === "country") {
            for (const p of h.paths) {
              if (ctx.isPointInPath(p, px, py)) {
                found = h;
                break;
              }
            }
            if (found) break;
          }
        }
      }

      if (found) {
        tooltipEl.innerHTML = found.html;
        const left = clamp(sx + 16, 16, LOGICAL_W - 316);
        const top = clamp(sy - 14, 16, LOGICAL_H - 110);
        tooltipEl.style.left = left + "px";
        tooltipEl.style.top = top + "px";
        tooltipEl.classList.add("visible");
        canvas.style.cursor = "pointer";
      } else {
        tooltipEl.classList.remove("visible");
        canvas.style.cursor = "default";
      }
    }

    canvas.addEventListener("mousemove", (e) => {
      updateTooltip(e.clientX, e.clientY);
    });
    canvas.addEventListener("mouseleave", () => {
      if (tooltipEl) tooltipEl.classList.remove("visible");
      canvas.style.cursor = "default";
    });

    function snapshotForState(state) {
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

    return { setState, setMotionPaused, snapshotForState, start, stop };
  }

  window.BQCanvasStage = { createStage, fitBounds, worldProject, mercY };
})();
