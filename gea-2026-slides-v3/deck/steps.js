/* ==========================================================================
   GEA 2026 Interactive Presentation — Streamlined 30-Minute Version (v3, Stepped)
   22 Content Slides + 4 Unnumbered Agenda Dividers · 64 Clicks · 21:55 + Q&A
   Fuchs, Leibovici & Wong — Light BQ / Treb Blue-Dot Aesthetic + Live Canvas
   ========================================================================== */
(function () {
  const RUNGS = [
    { key: "fixed_freight_cong", label: "Fixed freight + cong.", color: "var(--bq-teal)" },
    { key: "single_leg_local",   label: "Local fleet (1-leg)",   color: "var(--bq-blue)" },
    { key: "single_leg_shared",  label: "+ Shared fleets",       color: "var(--bq-amber)" },
    { key: "flw_full_ge",        label: "+ Multi-stop loops",    color: "var(--bq-red)" },
  ];

  const SCENARIOS = [
    { key: "hex_31929", label: "Bab el-Mandeb" },
    { key: "hex_40348", label: "Malacca" },
    { key: "hex_25344", label: "Gibraltar" },
    { key: "hex_14594", label: "Panama" },
  ];

  const DETOURS = [
    { key: "global_risk", short: "Global risk",    label: "Global detour severity across ocean cells" },
    { key: "hex_31929",   short: "Bab el-Mandeb",  label: "Bab el-Mandeb → Cape of Good Hope" },
    { key: "hex_40348",   short: "Malacca",        label: "Malacca → Sunda / Lombok bypass" },
    { key: "hex_14594",   short: "Panama",         label: "Panama → Cape Horn bypass" },
    { key: "taiwan",      short: "Taiwan",         label: "Taiwan → East of Taiwan bypass" },
  ];

  const HOP_CHOKES = [
    { key: "suez",    short: "Suez",    label: "Suez–Bab el-Mandeb" },
    { key: "malacca", short: "Malacca", label: "Malacca Strait" },
    { key: "taiwan",  short: "Taiwan",  label: "Taiwan Strait" },
    { key: "panama",  short: "Panama",  label: "Panama Canal" },
  ];

  function agendaHtml(activeIdx, activeSubIdx = 0) {
    const items = [
      "1. Framework and Empirical Facts",
      "2. Quantitative Model and Mechanism",
      "3. Quantification, Diagnostic, and Validation",
      "4. Quantitative Applications",
    ];
    const appSubs = [
      "4.1 Global Maritime Closures",
      "4.2 Taiwan Blockade and Counterblockades",
    ];
    return `<ul class="agenda-list">${items
      .map((txt, i) => {
        const isAct = i + 1 === activeIdx;
        const subHtml =
          i + 1 === 4 && isAct && activeSubIdx > 0
            ? `<ul class="agenda-sub-list">${appSubs
                .map(
                  (st, j) =>
                    `<li class="agenda-sub-item ${j + 1 === activeSubIdx ? "is-active" : ""}">${st}</li>`
                )
                .join("")}</ul>`
            : "";
        return `<li class="agenda-item ${isAct ? "is-active" : ""}">${txt}${subHtml}</li>`;
      })
      .join("")}</ul>`;
  }

  function svgSym(base, sub = "", sup = "", cls = "ja-math") {
    const b = `<tspan class="${cls}">${base}</tspan>`;
    if (sub && sup) {
      const pull = +(sub.length * 7.2).toFixed(1);
      return `${b}<tspan class="ja-math" dx="1.5" dy="5.5" font-size="70%">${sub}</tspan><tspan class="ja-math" dy="-13" dx="-${pull}" font-size="70%">${sup}</tspan><tspan dy="7.5" dx="1.5">&#8203;</tspan>`;
    }
    if (sub) {
      return `${b}<tspan class="ja-math" dx="0.8" dy="5.5" font-size="70%">${sub}</tspan><tspan dy="-5.5">&#8203;</tspan>`;
    }
    if (sup) {
      return `${b}<tspan class="ja-math" dx="0.8" dy="-7" font-size="70%">${sup}</tspan><tspan dy="7">&#8203;</tspan>`;
    }
    return b;
  }

  function jointArchHtml(stage, compact = false) {
    // Pixel-faithful dual-theme SVG of flw_joint_equilibrium_bq.tex (408pt x 160pt)
    // Stage 1: Trade & routing block | Stage 2: + Vessel supply block
    // Stage 3: + Endogenous freight clearing | Stage 4: + Generalized trade costs & feedback
    const s2 = stage >= 2;
    const s3 = stage >= 3;
    const s4 = stage >= 4;
    const p = `ja${stage}${compact ? "c" : ""}_`;
    const S = 3.6, OX = 6, OY = 4;
    const X = (x) => +(OX + S * x).toFixed(1);
    const Y = (y) => +(OY + S * (160 - y)).toFixed(1);

    function arrowSeg(p1, p2, r1, r2, stroke, width, marker, dash = "") {
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const x1 = +(p1[0] + ux * r1).toFixed(1);
      const y1 = +(p1[1] + uy * r1).toFixed(1);
      const x2 = +(p2[0] - ux * r2).toFixed(1);
      const y2 = +(p2[1] - uy * r2).toFixed(1);
      const dAttr = dash ? ` stroke-dasharray="${dash}"` : "";
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${dAttr} marker-end="url(#${p}${marker})"/>`;
    }

    function diamondPts(cx, cy, rx, ry) {
      return `${cx},${(cy - ry).toFixed(1)} ${(cx + rx).toFixed(1)},${cy} ${cx},${(cy + ry).toFixed(1)} ${(cx - rx).toFixed(1)},${cy}`;
    }

    const origin = [X(20), Y(117)];
    const load   = [X(67), Y(125)];
    const unload = [X(127), Y(125)];
    const dest   = [X(174), Y(117)];
    const altA   = [X(67), Y(104)];
    const altB   = [X(127), Y(104)];

    const homeA   = [X(237), Y(106)], loadA = [X(225), Y(94)], midA = [X(237), Y(85)], unloadA = [X(249), Y(94)];
    const homeB   = [X(311), Y(107)], loadB = [X(283), Y(88)], unloadB = [X(319), Y(88)], retB = [X(342), Y(99)];
    const homeC   = [X(385), Y(106)], loadC = [X(373), Y(94)], midC = [X(385), Y(85)], unloadC = [X(397), Y(94)];

    const calP = `<tspan class="ja-cal">P</tspan><tspan class="ja-math" dy="5" font-size="72%">i</tspan><tspan dy="-5">&#8203;</tspan>`;
    const calQ = `<tspan class="ja-cal">Q</tspan><tspan class="ja-math" dy="5" font-size="72%">i</tspan><tspan dy="-5">&#8203;</tspan>`;

    return `
      <div class="joint-arch-wrap${compact ? " is-compact" : ""}">
        <svg class="joint-arch-svg" viewBox="0 0 1480 584" role="img" aria-label="Two-block joint equilibrium schematic">
          <defs>
            <marker id="${p}slate" viewBox="0 0 10 9" refX="7.8" refY="4.5" markerWidth="6.2" markerHeight="5.6" orient="auto-start-reverse">
              <path d="M0 0.7 L9.4 4.5 L0 8.3 L2.1 4.5 Z" fill="var(--ja-slate-line)"/>
            </marker>
            <marker id="${p}blue" viewBox="0 0 10 9" refX="7.8" refY="4.5" markerWidth="6.2" markerHeight="5.6" orient="auto-start-reverse">
              <path d="M0 0.7 L9.4 4.5 L0 8.3 L2.1 4.5 Z" fill="var(--bq-blue)"/>
            </marker>
            <marker id="${p}red" viewBox="0 0 10 9" refX="7.8" refY="4.5" markerWidth="6.2" markerHeight="5.6" orient="auto-start-reverse">
              <path d="M0 0.7 L9.4 4.5 L0 8.3 L2.1 4.5 Z" fill="var(--bq-red)"/>
            </marker>
            <marker id="${p}teal" viewBox="0 0 10 9" refX="7.8" refY="4.5" markerWidth="6.2" markerHeight="5.6" orient="auto-start-reverse">
              <path d="M0 0.7 L9.4 4.5 L0 8.3 L2.1 4.5 Z" fill="var(--bq-teal)"/>
            </marker>
          </defs>

          <g class="ja-stage" data-eq-svg="demand">
            <rect x="${X(0)}" y="${Y(160)}" width="${(194 * S).toFixed(1)}" height="${(119 * S).toFixed(1)}" rx="11"
                  fill="var(--ja-trade-fill)" stroke="var(--ja-trade-stroke)" stroke-width="2.4"/>
            <text x="${X(8)}" y="${Y(149.2)}" font-size="27.5" font-weight="700" fill="var(--bq-blue)">1. Trade &amp; routing block</text>

            ${arrowSeg(origin, load,   21.5, 22.5, "var(--ja-slate-line)", 2.5, "slate")}
            ${arrowSeg(load,   unload, 22.5, 23.5, "var(--bq-blue)",       4.2, "blue")}
            ${arrowSeg(unload, dest,   22.5, 22.5, "var(--ja-slate-line)", 2.5, "slate")}
            ${arrowSeg(origin, altA,   21.5, 10.5, "var(--ja-slate-line)", 2.2, "slate", "7.5,5.5")}
            ${arrowSeg(altA,   altB,   9.5,  10.5, "var(--ja-slate-line)", 2.2, "slate", "7.5,5.5")}
            ${arrowSeg(altB,   dest,   9.5,  22.5, "var(--ja-slate-line)", 2.2, "slate", "7.5,5.5")}

            <circle cx="${origin[0]}" cy="${origin[1]}" r="20.5" fill="var(--ja-box-fill)" stroke="var(--ja-slate)" stroke-width="2.2"/>
            <text x="${origin[0]}" y="${origin[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">o</text>

            <circle cx="${load[0]}" cy="${load[1]}" r="20.5" fill="var(--ja-node-blue-fill)" stroke="var(--bq-blue)" stroke-width="3.0"/>
            <text x="${load[0]}" y="${load[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">i</text>

            <circle cx="${unload[0]}" cy="${unload[1]}" r="20.5" fill="var(--ja-node-blue-fill)" stroke="var(--bq-blue)" stroke-width="3.0"/>
            <text x="${unload[0]}" y="${unload[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">j</text>

            <circle cx="${dest[0]}" cy="${dest[1]}" r="20.5" fill="var(--ja-box-fill)" stroke="var(--ja-slate)" stroke-width="2.2"/>
            <text x="${dest[0]}" y="${dest[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">d</text>

            <circle cx="${altA[0]}" cy="${altA[1]}" r="8.2" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="2.0"/>
            <circle cx="${altB[0]}" cy="${altB[1]}" r="8.2" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="2.0"/>

            <text x="${X(7)}"   y="${Y(130.2)}" text-anchor="start"  font-size="22.5" fill="var(--ja-ink)">Origin</text>
            <text x="${X(187)}" y="${Y(130.2)}" text-anchor="end"    font-size="22.5" fill="var(--ja-ink)">Destination</text>
            <text x="${X(97)}"  y="${Y(137.4)}" text-anchor="middle" font-size="25" font-weight="700" fill="var(--bq-blue)">Focal leg <tspan class="ja-math" font-weight="500">e = (i, j)</tspan></text>
            <text x="${X(97)}"  y="${Y(112.4)}" text-anchor="middle" font-size="23" fill="var(--bq-blue)">Routed value ${svgSym("&Xi;", "e", "", "ja-math-up")} (<tspan class="ja-math">&theta;</tspan>)</text>
            <text x="${X(97)}"  y="${Y(95.2)}"  text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Alternative route</text>

            <line x1="${X(20)}" y1="${Y(101)}" x2="${X(20)}" y2="${Y(78.6)}" stroke="var(--bq-blue)" stroke-width="2.6" marker-end="url(#${p}blue)"/>
            <text x="${X(23.5)}" y="${Y(84.8)}" text-anchor="start" font-size="21.5" fill="var(--bq-blue)">Access ${calP}, ${calQ}</text>

            <line x1="${X(174)}" y1="${Y(78)}" x2="${X(174)}" y2="${Y(100.4)}" stroke="var(--bq-blue)" stroke-width="2.6" marker-end="url(#${p}blue)"/>
            <text x="${X(170.5)}" y="${Y(84.8)}" text-anchor="end" font-size="21.5" fill="var(--bq-blue)">Output, spend ${svgSym("y", "i")}, ${svgSym("E", "i")}</text>

            <rect x="${X(8)}" y="${Y(76.5)}" width="${(84 * S).toFixed(1)}" height="${(23 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--bq-blue)" stroke-width="2.3"/>
            <text x="${X(50)}" y="${Y(68.2)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ja-ink)">Goods markets</text>
            <text x="${X(50)}" y="${Y(57.8)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Wages ${svgSym("w", "i")}, prices ${svgSym("p", "i")}</text>

            <rect x="${X(102)}" y="${Y(76.5)}" width="${(84 * S).toFixed(1)}" height="${(23 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--bq-blue)" stroke-width="2.3"/>
            <text x="${X(144)}" y="${Y(68.2)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ja-ink)">Labor mobility</text>
            <text x="${X(144)}" y="${Y(57.8)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Within-country ${svgSym("L&#x0304;", "m")}</text>

            <line x1="${X(93.8)}" y1="${Y(65)}" x2="${X(100.2)}" y2="${Y(65)}" stroke="var(--bq-blue)" stroke-width="2.4"
                  marker-start="url(#${p}blue)" marker-end="url(#${p}blue)"/>

            <text x="${X(97)}" y="${Y(45.5)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Sequential cargo routing; port congestion ${svgSym("D", "p")}(${svgSym("&Theta;", "p", "", "ja-math-up")})</text>
          </g>

          <g class="ja-stage ${s2 ? "" : "is-dim"}" data-eq-svg="supply">
            <rect x="${X(214)}" y="${Y(160)}" width="${(194 * S).toFixed(1)}" height="${(119 * S).toFixed(1)}" rx="11"
                  fill="var(--ja-ship-fill)" stroke="var(--ja-ship-stroke)" stroke-width="2.4"/>
            <text x="${X(222)}" y="${Y(149.2)}" font-size="27.5" font-weight="700" fill="var(--bq-red)">2. Vessel supply block</text>

            <rect x="${X(227)}" y="${Y(142.5)}" width="${(168 * S).toFixed(1)}" height="${(21 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="2.2"/>
            <text x="${X(311)}" y="${Y(134.8)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ja-ink)">Fixed carrier fleet ${svgSym("K", "h")}</text>
            <text x="${X(311)}" y="${Y(125.0)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Shared across loops (shadow rent ${svgSym("&rho;", "h")})</text>

            ${arrowSeg([X(268), Y(121.5)], homeA, 0, 24.5, "var(--ja-slate-line)", 2.2, "slate", "7.5,5.5")}
            ${arrowSeg([X(311), Y(121.5)], homeB, 0, 25.5, "var(--bq-red)",        2.6, "red",   "7.5,5.5")}
            ${arrowSeg([X(354), Y(121.5)], homeC, 0, 24.5, "var(--ja-slate-line)", 2.2, "slate", "7.5,5.5")}
            <text x="${X(315.5)}" y="${Y(115.2)}" text-anchor="start" font-size="22" fill="var(--bq-red)">${svgSym("W", "he")}, ${svgSym("u", "he")}</text>

            ${arrowSeg(homeA,   loadA,   20, 10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(loadA,   midA,    9,  10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(midA,    unloadA, 9,  10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(unloadA, homeA,   9,  21, "var(--ja-slate-line)", 2.1, "slate", "6.5,5")}
            <polygon points="${diamondPts(homeA[0], homeA[1], 24, 22)}" fill="var(--ja-box-fill)" stroke="var(--ja-slate)" stroke-width="2.1"/>
            <text x="${homeA[0]}" y="${homeA[1] + 6}" text-anchor="middle" font-size="20" fill="var(--ja-ink)">${svgSym("n", "h")}</text>
            <circle cx="${loadA[0]}"   cy="${loadA[1]}"   r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <circle cx="${midA[0]}"    cy="${midA[1]}"    r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <circle cx="${unloadA[0]}" cy="${unloadA[1]}" r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <text x="${X(237)}" y="${Y(75.5)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Loop 1</text>

            ${arrowSeg(homeB,   loadB,   21, 22.5, "var(--ja-slate-line)", 2.5, "slate")}
            ${arrowSeg(loadB,   unloadB, 22, 23.5, "var(--bq-red)",        4.2, "red")}
            ${arrowSeg(unloadB, retB,    21, 21.5, "var(--bq-red)",        3.0, "red")}
            ${arrowSeg(retB,    homeB,   20, 23.5, "var(--bq-red)",        2.3, "red", "7.5,5.5")}
            <polygon points="${diamondPts(homeB[0], homeB[1], 25, 23)}" fill="var(--ja-node-red-fill)" stroke="var(--bq-red)" stroke-width="2.8"/>
            <text x="${homeB[0]}" y="${homeB[1] + 6}" text-anchor="middle" font-size="20.5" fill="var(--ja-ink)">${svgSym("n", "h")}</text>

            <circle cx="${loadB[0]}" cy="${loadB[1]}" r="20.5" fill="var(--ja-node-red-fill)" stroke="var(--bq-red)" stroke-width="3.0"/>
            <text x="${loadB[0]}" y="${loadB[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">i</text>

            <circle cx="${unloadB[0]}" cy="${unloadB[1]}" r="20.5" fill="var(--ja-node-red-fill)" stroke="var(--bq-red)" stroke-width="3.0"/>
            <text x="${unloadB[0]}" y="${unloadB[1] + 7.5}" text-anchor="middle" font-size="24" class="ja-math" fill="var(--ja-ink)">j</text>

            <circle cx="${retB[0]}" cy="${retB[1]}" r="18.5" fill="var(--ja-node-red-fill)" stroke="var(--bq-red)" stroke-width="2.5"/>
            <text x="${retB[0]}" y="${retB[1] + 7}" text-anchor="middle" font-size="22.5" class="ja-math" fill="var(--ja-ink)">k</text>

            <text x="${X(292)}" y="${Y(99.5)}"  text-anchor="end"    font-size="21" fill="var(--ja-ink)">Out</text>
            <text x="${X(329)}" y="${Y(107.6)}" text-anchor="start"  font-size="21" fill="var(--ja-ink)">Return</text>
            <text x="${X(306)}" y="${Y(75.2)}"  text-anchor="middle" font-size="24.5" font-weight="700" fill="var(--bq-red)">Link <tspan class="ja-math" font-weight="500">e = (i, j)</tspan></text>

            ${arrowSeg(homeC,   loadC,   20, 10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(loadC,   midC,    9,  10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(midC,    unloadC, 9,  10, "var(--ja-slate-line)", 2.3, "slate")}
            ${arrowSeg(unloadC, homeC,   9,  21, "var(--ja-slate-line)", 2.1, "slate", "6.5,5")}
            <polygon points="${diamondPts(homeC[0], homeC[1], 24, 22)}" fill="var(--ja-box-fill)" stroke="var(--ja-slate)" stroke-width="2.1"/>
            <text x="${homeC[0]}" y="${homeC[1] + 6}" text-anchor="middle" font-size="20" fill="var(--ja-ink)">${svgSym("n", "h")}</text>
            <circle cx="${loadC[0]}"   cy="${loadC[1]}"   r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <circle cx="${midC[0]}"    cy="${midC[1]}"    r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <circle cx="${unloadC[0]}" cy="${unloadC[1]}" r="7.8" fill="var(--ja-box-fill)" stroke="var(--ja-slate-line)" stroke-width="1.9"/>
            <text x="${X(385)}" y="${Y(75.5)}" text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Loop 2</text>

            <line x1="${X(311)}" y1="${Y(72.5)}" x2="${X(311)}" y2="${Y(66.4)}" stroke="var(--bq-red)" stroke-width="2.5" marker-end="url(#${p}red)"/>

            <rect x="${X(220)}" y="${Y(66)}" width="${(182 * S).toFixed(1)}" height="${(21 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--bq-red)" stroke-width="2.3"/>
            <text x="${X(311)}" y="${Y(58.4)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--bq-red)">Rotational supply ${svgSym("S", "e", "S")} (trip chaining)</text>
            <text x="${X(311)}" y="${Y(48.6)}" text-anchor="middle" font-size="20.5" fill="var(--ja-slate)">Complements along a loop; substitutes across loops</text>
          </g>

          <g class="ja-stage ${s3 ? "" : "is-dim"}" data-eq-svg="demand supply cost">
            <rect x="${X(228)}" y="${Y(23)}" width="${(180 * S).toFixed(1)}" height="${(23 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--bq-red)" stroke-width="2.3"/>
            <text x="${X(318)}" y="${Y(14.8)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--bq-red)">Endogenous freight ${svgSym("q", "e")}</text>
            <text x="${X(318)}" y="${Y(4.6)}"  text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Link market clearing (${svgSym("S", "e", "D")} = ${svgSym("S", "e", "S")})</text>

            <polyline points="${X(172)},${Y(41)} ${X(172)},${Y(28.5)} ${X(262)},${Y(28.5)} ${X(262)},${Y(23.5)}"
                      fill="none" stroke="var(--bq-blue)" stroke-width="2.6" marker-end="url(#${p}blue)"/>
            <text x="${X(204)}" y="${Y(32.5)}" text-anchor="middle" font-size="22" fill="var(--bq-blue)">Demand ${svgSym("S", "e", "D")}</text>

            <line x1="${X(311)}" y1="${Y(41)}" x2="${X(311)}" y2="${Y(23.5)}" stroke="var(--bq-red)" stroke-width="2.6" marker-end="url(#${p}red)"/>
            <text x="${X(316)}" y="${Y(30.6)}" text-anchor="start" font-size="22" fill="var(--bq-red)">Supply ${svgSym("S", "e", "S")}</text>

            <line x1="${X(386)}" y1="${Y(23)}" x2="${X(386)}" y2="${Y(40.5)}" stroke="var(--bq-red)" stroke-width="2.6" marker-end="url(#${p}red)"/>
            <text x="${X(381)}" y="${Y(30.6)}" text-anchor="end" font-size="22" fill="var(--bq-red)">${svgSym("q", "e")}</text>
          </g>

          <g class="ja-stage ${s4 ? "" : "is-dim"}" data-eq-svg="cost">
            <rect x="${X(0)}" y="${Y(23)}" width="${(180 * S).toFixed(1)}" height="${(23 * S).toFixed(1)}" rx="7"
                  fill="var(--ja-box-fill)" stroke="var(--bq-blue)" stroke-width="2.3"/>
            <text x="${X(90)}" y="${Y(14.8)}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--bq-blue)">Generalized trade costs ${svgSym("&kappa;", "e")}</text>
            <text x="${X(90)}" y="${Y(4.6)}"  text-anchor="middle" font-size="21.5" fill="var(--ja-slate)">Sailing ${svgSym("&kappa;&#x0304;", "e")}, port congestion ${svgSym("D", "p")}, freight ${svgSym("q", "e")}</text>

            <line x1="${X(24)}" y1="${Y(23)}" x2="${X(24)}" y2="${Y(40.5)}" stroke="var(--bq-blue)" stroke-width="2.6" marker-end="url(#${p}blue)"/>
            <text x="${X(29)}" y="${Y(30.6)}" text-anchor="start" font-size="22" fill="var(--bq-blue)">${svgSym("&kappa;", "e")}</text>

            <line x1="${X(105)}" y1="${Y(41)}" x2="${X(105)}" y2="${Y(23.5)}" stroke="var(--bq-teal)" stroke-width="2.6" marker-end="url(#${p}teal)"/>
            <text x="${X(110)}" y="${Y(30.6)}" text-anchor="start" font-size="21.5" fill="var(--bq-teal)">Port traffic ${svgSym("&Theta;", "p", "", "ja-math-up")}</text>

            <line x1="${X(228)}" y1="${Y(11.5)}" x2="${X(180.6)}" y2="${Y(11.5)}" stroke="var(--bq-red)" stroke-width="2.6" marker-end="url(#${p}red)"/>
            <text x="${X(204)}" y="${Y(15.8)}" text-anchor="middle" font-size="22" fill="var(--bq-red)">${svgSym("q", "e")} / ${svgSym("v", "e")}</text>
          </g>
        </svg>
      </div>
    `;
  }

  function makeV3ArchStep({ key, label, start, end, print = false, stage = 4 }) {
    const lead =
      stage === 1
        ? `<strong>1. Trade &amp; routing:</strong> given lane costs <span data-math="\\kappa_e"></span>, sourcing and sequential routing pin down cargo demand <span class="c-blue" data-math="S_e^D"></span>.`
        : stage === 2
        ? `<strong>2. Vessel supply:</strong> fixed fleets <span data-math="K_h"></span> choose closed loops (complements along a loop, substitutes across) &rarr; <span class="c-red" data-math="S_e^S"></span>.`
        : stage === 3
        ? `<strong>3. Freight clearing:</strong> clearing every ocean leg (<span data-math="S_e^D = S_e^S"></span>) pins down freight rates <span class="c-red" data-math="q_e"></span> and fleet rents <span data-math="\\rho_h"></span>.`
        : `<strong>4. Fixed point:</strong> endogenous freight <span class="c-red" data-math="q_e/v_e"></span> and port congestion <span class="c-teal" data-math="D_p(\\Theta_p)"></span> feed back into trade costs <span class="c-blue" data-math="\\kappa_e"></span>.`;
    return {
      key,
      slideId: "model_arch",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model overview: trade, rotations & endogenous freight",
      label,
      start,
      end,
      print,
      copy: `
        <ul class="bq-list tight" style="margin:0 0 12px;min-height:40px">
          <li style="margin:0">${lead}</li>
        </ul>
        ${jointArchHtml(stage, true)}
      `,
    };
  }

  function recursiveRoutingSvg() {
    return `
      <svg class="bq-routing-svg" style="width:410px" viewBox="0 0 500 220" aria-label="Sequential port routing diagram">
        <defs>
          <marker id="rrGrey" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M0 1 L10 5 L0 9 z" fill="var(--bq-muted)"/>
          </marker>
          <marker id="rrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M0 1 L10 5 L0 9 z" fill="var(--bq-blue)"/>
          </marker>
          <marker id="rrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M0 1 L10 5 L0 9 z" fill="var(--bq-teal)"/>
          </marker>
        </defs>
        <polygon points="134,42 308,42 464,88 464,126 308,172 275,172 190,106 134,80"
                 fill="var(--bq-blue-soft)" stroke="var(--bq-blue)" stroke-width="1.35" stroke-dasharray="4,3"/>
        <polygon points="134,178 310,178 468,130 468,84 310,38 278,38 190,110 134,136"
                 fill="var(--bq-teal-soft)" stroke="var(--bq-teal)" stroke-width="1.35" stroke-dasharray="4,3"/>
        <text x="50" y="20" text-anchor="middle" font-size="14.5" font-weight="500" fill="var(--bq-muted)">Current port</text>
        <text x="160" y="20" text-anchor="middle" font-size="14.5" font-weight="500" fill="var(--bq-muted)">Next ports</text>
        <text x="304" y="20" text-anchor="middle" font-size="15.5" font-weight="600" fill="var(--bq-blue)">Continuation ${svgSym("&tau;", "jd")}</text>
        <text x="442" y="20" text-anchor="middle" font-size="14.5" font-weight="500" fill="var(--bq-muted)">Dest.</text>
        <text x="304" y="206" text-anchor="middle" font-size="15.5" font-weight="600" fill="var(--bq-teal)">Continuation ${svgSym("&tau;", "kd")}</text>
        <line x1="316" y1="64" x2="424" y2="102" stroke="var(--bq-muted)" stroke-width="1.6" marker-end="url(#rrGrey)"/>
        <line x1="316" y1="154" x2="424" y2="114" stroke="var(--bq-muted)" stroke-width="1.6" marker-end="url(#rrGrey)"/>
        <line x1="66" y1="101" x2="142" y2="69" stroke="var(--bq-blue)" stroke-width="2.5" marker-end="url(#rrBlue)"/>
        <line x1="177" y1="64" x2="282" y2="64" stroke="var(--bq-blue)" stroke-width="2.0" marker-end="url(#rrBlue)"/>
        <line x1="175" y1="73" x2="284" y2="145" stroke="var(--bq-blue)" stroke-width="1.8" marker-end="url(#rrBlue)"/>
        <text x="96" y="72" text-anchor="middle" font-size="16.5" font-weight="600" fill="var(--bq-blue)">${svgSym("&kappa;", "ij")}</text>
        <line x1="66" y1="115" x2="142" y2="147" stroke="var(--bq-teal)" stroke-width="2.5" marker-end="url(#rrTeal)"/>
        <line x1="175" y1="145" x2="284" y2="73" stroke="var(--bq-teal)" stroke-width="1.8" marker-end="url(#rrTeal)"/>
        <line x1="177" y1="154" x2="282" y2="154" stroke="var(--bq-teal)" stroke-width="2.0" marker-end="url(#rrTeal)"/>
        <text x="96" y="152" text-anchor="middle" font-size="16.5" font-weight="600" fill="var(--bq-teal)">${svgSym("&kappa;", "ik")}</text>
        <circle cx="50"  cy="108" r="16" fill="var(--bq-bg)" stroke="var(--bq-ink)" stroke-width="1.8"/>
        <circle cx="160" cy="64"  r="16" fill="var(--bq-bg)" stroke="var(--bq-blue)" stroke-width="2.0"/>
        <circle cx="160" cy="154" r="16" fill="var(--bq-bg)" stroke="var(--bq-teal)" stroke-width="2.0"/>
        <circle cx="302" cy="64"  r="16" fill="var(--bq-bg)" stroke="var(--bq-muted)" stroke-width="1.6"/>
        <circle cx="302" cy="154" r="16" fill="var(--bq-bg)" stroke="var(--bq-muted)" stroke-width="1.6"/>
        <circle cx="442" cy="108" r="16" fill="var(--bq-bg)" stroke="var(--bq-ink)" stroke-width="1.8"/>
        <text x="50"  y="114" text-anchor="middle" font-size="17" font-style="italic" fill="var(--bq-ink)">i</text>
        <text x="160" y="70"  text-anchor="middle" font-size="17" font-style="italic" font-weight="600" fill="var(--bq-blue)">j</text>
        <text x="160" y="160" text-anchor="middle" font-size="17" font-style="italic" font-weight="600" fill="var(--bq-teal)">k</text>
        <text x="302" y="70"  text-anchor="middle" font-size="17" font-style="italic" fill="var(--bq-ink)">r</text>
        <text x="302" y="160" text-anchor="middle" font-size="17" font-style="italic" fill="var(--bq-ink)">s</text>
        <text x="442" y="114" text-anchor="middle" font-size="17" font-style="italic" fill="var(--bq-ink)">d</text>
      </svg>
    `;
  }

  // Stepped Motivation & Questions (4 clicks)
  function makeQuestionStep({ key, label, start, end, print = false, stage = 4 }) {
    return {
      key,
      slideId: "question",
      layout: "prose",
      canvas: false,
      title: "When does shipping dependence become vulnerability?",
      label,
      start,
      end,
      print,
      copy: `
        <ul class="bq-list">
          <li>
            <strong>Maritime shipping is critical infrastructure for global trade.</strong>
            <ul class="bq-sub">
              <li><strong>&gt;80%</strong> of world trade moves by sea; sea-lane access is <strong>economic power</strong> (Hirschman, 1945).</li>
              <li>Current and prospective <strong>geopolitical disruptions</strong> (Red Sea, Hormuz, Taiwan) have made chokepoints a central policy concern.</li>
            </ul>
          </li>
          <li class="${stage < 2 ? "bq-dim" : ""}">
            <strong>Standard accounts miss the economics of chokepoints.</strong>
            <ul class="bq-sub">
              <li>Commentary counts trade shares and detours; standard models assume unconstrained shipping, confining losses to exposed routes.</li>
              <li class="${stage < 3 ? "bq-dim" : ""}">Chokepoints concentrate <strong class="c-blue">cargo demand</strong> and <strong class="c-red">vessel supply</strong>: <strong>indivisible ships on closed rotations</strong> tie up capacity, lifting freight worldwide (<strong>~5%+</strong> on unexposed U.S. routes in the Red Sea).</li>
            </ul>
          </li>
          <li class="${stage < 4 ? "bq-dim" : ""}">
            <strong>Two questions</strong>
            <ol class="bq-enum">
              <li>What are the economics of maritime disruptions?</li>
              <li>How large are the vulnerabilities, and who bears the cost?</li>
            </ol>
          </li>
        </ul>
      `,
    };
  }

  // Stepped This Paper (4 clicks — 1 item per click!)
  function makePaperStep({ key, label, start, end, print = false, stage = 4 }) {
    return {
      key,
      slideId: "paper",
      layout: "prose",
      canvas: false,
      title: "This paper: when shipping dependence becomes vulnerability",
      label,
      start,
      end,
      print,
      copy: `
        <ol class="bq-enum top-level compact">
          <li>
            Measure <span class="c-blue">exposure</span>, <span class="c-teal">detours</span>, and <span class="c-red">rotations</span> from liner schedules.
            <ul class="bq-sub">
              <li><strong>68%</strong> of trade crosses eight chokepoints (<strong>33% &ge;2</strong>).</li>
              <li>Crosses <strong>foreign (~80%)</strong> and <strong>rival (22%)</strong> waters.</li>
              <li>Rotations link <strong>25–43%</strong> of slots to straits.</li>
            </ul>
          </li>
          <li class="${stage < 2 ? "bq-dim" : ""}">
            Quantitative model of <span class="c-red">containerized shipping</span> and <span class="c-blue">GE trade</span>.
            <ul class="bq-sub">
              <li><strong>Disaggregated freight:</strong> <strong>indivisible fleets</strong> on <strong>rotations</strong> &rarr; <strong>complementarity</strong> &amp; backhauls.</li>
              <li>Recursive gravity solves via <strong>exact hat algebra</strong>.</li>
            </ul>
          </li>
          <li class="${stage < 3 ? "bq-dim" : ""}">
            Validate on <strong>2024 Red Sea crisis</strong>.
            <ul class="bq-sub">
              <li>Matches rerouting, freight, cargo (<strong>rejects fixed freight</strong>).</li>
              <li>Reproduces <strong>off-Suez spillovers</strong> on unexposed lanes.</li>
            </ul>
          </li>
          <li class="${stage < 4 ? "bq-dim" : ""}">
            Quantify <strong>global closures</strong>, <strong>Taiwan</strong>, and <strong>counterblockades</strong>.
            <ul class="bq-sub">
              <li>Supply turns <strong>local shocks into global ripples</strong> (<strong>4–6&times;</strong>, &gt;<strong>$1T</strong>).</li>
              <li><strong>Taiwan</strong> hits hubs; <strong>+ Malacca</strong> flips China, lifts <strong>Sunda ~8&times;</strong>.</li>
            </ul>
          </li>
        </ol>
      `,
    };
  }

  // Stepped Literature Quadrant (2 clicks: existing literature -> our contribution)
  function makeQuadrantStep({ key, label, start, end, print = false, stage = 2 }) {
    const dimUs = stage < 2;
    return {
      key,
      slideId: "lit_quadrant",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Where does this paper sit?",
      label,
      start,
      end,
      print,
      copy: `
        <table class="lit-matrix">
          <thead>
            <tr>
              <th></th>
              <th>Aggregate shipping &amp; macro</th>
              <th class="is-blue">Routes, ports &amp; networks (spatial)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="row-head">Partial /<br>sectoral</td>
              <td class="cell">
                Hummels et al. (2009); Kalouptsidi (2014); Ignatenko (2024)
                <div class="q-line">Greenwood &amp; Hanson (2015); Co&scedil;ar &amp; Demir (2018)</div>
              </td>
              <td class="cell">
                Hummels &amp; Schaur (2013); Wong (2022); Jiao et al. (2026)
                <div class="q-line">Brancaccio et al. (2024, 2025); Baslandze &amp; Fuchs (2026)</div>
              </td>
            </tr>
            <tr>
              <td class="row-head c-blue">General<br>equilibrium</td>
              <td class="cell">
                <strong>Trade &amp; macro:</strong> Asturias (2020);<br>
                Alessandria et al. (2023); Co&scedil;ar et al. (2024);<br>
                Bai, Fern&aacute;ndez-Villaverde et al. (2026, <em>AER</em>)
                <div class="q-sub">
                  <strong class="c-red">+ Fleet supply:</strong> Dunn &amp; Leibovici (2026);<br>
                  Bai, Fern&aacute;ndez-Villaverde, Li, Marto &amp; Zanetti (2026)
                </div>
              </td>
              <td class="cell ${dimUs ? "" : "is-focus"}">
                <strong class="c-blue">Demand &amp; ports:</strong> Allen &amp; Arkolakis (2022);<br>
                Ganapati, Wong &amp; Ziv (2024); Heiland et al. (2025);<br>
                Fuchs &amp; Wong (2026); Astier (2026); Massoni (2026)
                <div class="q-sub ${dimUs ? "q-dim" : ""}">
                  <strong class="c-red">+ Fleet supply:</strong> Brancaccio et al. (2020);<br>
                  Fally &amp; Fosgerau (2026); Chowdhry et al. (2026);<br>
                  <strong class="c-red">This paper: Fuchs, Leibovici &amp; Wong (2026)</strong>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <ul class="bq-list compact">
          <li class="${dimUs ? "bq-dim" : ""}"><strong class="c-red">Our contribution:</strong> combines <strong class="c-blue">multi-stop cargo routing &amp; port congestion</strong> with <strong class="c-red">indivisible, round-trip liner fleets</strong> (flexible loading, empty backhauls, shared rentals) in spatial GE.</li>
        </ul>
      `,
    };
  }

  function detailKickerHtml(label, tone = "") {
    const toneCls = tone ? ` is-${tone}` : "";
    return `
      <div class="detail-kicker">
        <span class="detail-kicker-tag${toneCls}">${label}</span>
        <button class="detail-back-btn" type="button" data-detail-back>&larr; Overview (key 1)</button>
      </div>
    `;
  }

  function bindDetailBack(root, st, { setView }) {
    const btn = root.querySelector("[data-detail-back]");
    if (btn) btn.onclick = () => setView("main");
  }

  // Stepped Framework (6 clicks: setup -> exposure -> × exog detour -> + endog freight -> + producer prices -> data roadmap)
  function makeFrameworkStep({ key, label, start, end, print = false, stage = 6 }) {
    const expTerm =
      stage === 2
        ? `\\hiblue{\\underbrace{\\textcolor{#3333b3}{\\Xi^X_{m,e}}}_{\\text{exposure}}}`
        : `\\eqpart{exp}{\\underbrace{\\textcolor{#3333b3}{\\Xi^X_{m,e}}}_{\\text{exposure}}}`;
    const exogLine =
      stage === 3
        ? `\\hiteal{\\textcolor{#007a72}{\\text{exogenous detour}}}`
        : stage > 3
        ? `\\textcolor{#007a72}{\\text{exogenous detour}}`
        : `\\cdim{\\text{exogenous detour}}`;
    const endogLine =
      stage === 4
        ? `\\hired{+\\,\\textcolor{#b22c2c}{\\text{endog. freight \\& ports}}}`
        : stage > 4
        ? `+\\,\\textcolor{#b22c2c}{\\text{endog. freight \\& ports}}`
        : `\\cdim{+\\,\\textcolor{#b22c2c}{\\text{endog. freight \\& ports}}}`;
    const costTerm =
      stage < 3
        ? `\\;\\cdim{\\times\\; \\underbrace{\\frac{\\partial\\log\\kappa_e}{\\partial\\delta}}_{\\substack{\\text{exogenous detour}\\\\[2pt] +\\,\\text{endog. freight \\& ports}}}}`
        : `\\;\\times\\; \\eqpart{cost}{\\underbrace{\\frac{\\partial\\log\\kappa_e}{\\partial\\delta}}_{\\substack{${exogLine}\\\\[2pt] ${endogLine}}}}`;
    const prodPart =
      stage === 5
        ? `\\;+\\; \\hiblue{\\eqpart{tot}{\\text{producer prices}}}`
        : stage > 5
        ? `\\;+\\; \\eqpart{tot}{\\text{producer prices}}`
        : `\\;\\cdim{+\\; \\text{producer prices}}`;
    return {
      key,
      slideId: "framework",
      layout: "prose",
      canvas: false,
      title: "Framework: what do we need to measure?",
      label,
      start,
      end,
      print,
      defaultView: "main",
      viewsLabel: "Details:",
      views: [
        { id: "main", label: "Overview", state: { detailView: "main" } },
        { id: "pe",   label: "Envelope proof", accent: "blue",  backup: true, state: { detailView: "pe" } },
        { id: "tot",  label: "Terms of trade", accent: "amber", backup: true, state: { detailView: "tot" } },
      ],
      renderCopy: (st, opts) => {
        const dv = opts && opts.isPrint ? "main" : (st.detailView || "main");
        if (dv === "pe") {
          return `
            ${detailKickerHtml("Detail: expenditure envelopes & country aggregation (A14)")}
            <ul class="bq-list deriv">
              <li>
                <strong>CES &amp; routing envelopes</strong> (<span data-math="\\lambda_{od}=X_{od}/y_d"></span>, <span data-math="r_{o,g}=\\partial_g\\log p_o"></span>, <span data-math="\\phi_{e,g}=\\partial_g\\log\\kappa_e"></span>):
                <div class="bq-eq compact" data-display="true" data-math="\\partial_g\\log P_d = \\sum_o \\lambda_{od}\\bigl(r_{o,g} + \\partial_g\\log\\tau_{od}\\bigr), \\qquad \\partial_g\\log\\tau_{od} = \\sum_e \\upsilon_{od,e}\\,\\phi_{e,g}."></div>
              </li>
              <li>
                <strong>Domestic mobility &amp; goods clearing</strong> (<span data-math="\\partial_g\\log W_m = r_{d,g} - \\partial_g\\log P_d"></span>, <span data-math="R_o=y_o=\\sum_d X_{od}"></span>):
                <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="-Y_m\\,\\partial_g\\log W_m \\;=\\; \\sum_e \\underbrace{\\Bigl(\\sum_{d\\in\\mathcal{N}_m}\\sum_o X_{od}\\upsilon_{od,e}\\Bigr)}_{\\textcolor{#3333b3}{\\Xi^X_{m,e}}}\\phi_{e,g} \\;+\\; \\underbrace{\\sum_{d\\in\\mathcal{N}_m}\\sum_o X_{od}r_{o,g} - \\sum_{o\\in\\mathcal{N}_m} R_o r_{o,g}}_{\\mathcal{T}_{m,g}}."></div></div>
              </li>
              <li><strong>Envelope theorem:</strong> optimal sourcing and routing add no first-order term; shipping equilibrium determines <span data-math="\\phi_{e,g}"></span>.</li>
            </ul>
          `;
        }
        if (dv === "tot") {
          return `
            ${detailKickerHtml("Detail: first-order terms-of-trade incidence (A15)", "amber")}
            <ul class="bq-list deriv">
              <li>
                <strong>Domestic sales cancel</strong> (<span data-math="R_o = \\sum_d X_{od}"></span>), leaving import- vs. export-price incidence:
                <div class="bq-eq compact" data-display="true" data-math="\\mathcal{T}_{m,g} \\;=\\; \\underbrace{\\sum_{o\\notin\\mathcal{N}_m}\\sum_{d\\in\\mathcal{N}_m} X_{od}\\,r_{o,g}}_{\\text{import-price effect}} \\;-\\; \\underbrace{\\sum_{o\\in\\mathcal{N}_m}\\sum_{d\\notin\\mathcal{N}_m} X_{od}\\,r_{o,g}}_{\\text{export-price effect}}."></div>
              </li>
              <li>
                <strong>Country-level price responses:</strong> when <span data-math="r_{o,g}=r_{k,g}"></span> within country <span data-math="k"></span>,
                <div class="bq-eq compact" data-display="true" data-math="\\mathcal{T}_{m,g} \\;=\\; \\sum_{k\\neq m} X_{km}\\bigl(r_{k,g} - r_{m,g}\\bigr), \\qquad \\sum_m \\mathcal{T}_{m,g} = 0."></div>
              </li>
              <li><strong>Zero-sum redistribution:</strong> producer-price shifts redistribute losses across countries but never eliminate the aggregate transport-cost loss.</li>
            </ul>
          `;
        }
        return `
          <div data-eq-scope="framework">
            <ul class="bq-list compact">
              <li>
                <strong>Workhorse spatial-routing model (exogenous costs):</strong> importers source and route over ocean network <span data-math="(\\mathcal{N},\\mathcal{E})"></span> taking lane costs <span data-math="\\kappa_e"></span> as given, before we endogenize shipping supply.
                <div class="c-muted" style="font-size:0.84em;margin-top:3px">E.g. Fajgelbaum&nbsp;&amp;&nbsp;Schaal (2020); Allen&nbsp;&amp;&nbsp;Arkolakis (2022); Ganapati, Wong&nbsp;&amp;&nbsp;Ziv (2024); Heiland et&nbsp;al. (2025); Fuchs&nbsp;&amp;&nbsp;Wong (2026).</div>
              </li>
              <li class="${stage < 2 ? "bq-dim" : ""}">
                Building on <strong>Allen &amp; Arkolakis (2022)</strong> and <strong>Allen, Fuchs &amp; Wong (2025)</strong>, country <span data-math="m"></span>'s first-order welfare loss is:
                <div class="bq-eq" data-display="true" data-math="\\sum_{e\\in\\mathcal{E}} ${expTerm} ${costTerm} ${prodPart}"></div>
                <ul class="bq-sub">
                  <li data-eq-target="exp"><span class="c-blue" data-math="\\Xi^X_{m,e}"></span>: value of country <span data-math="m"></span>'s purchases routed via lane <span data-math="e"></span>.</li>
                  <li data-eq-target="cost" class="${stage < 4 ? "bq-dim" : ""}"><strong>Chokepoints:</strong> fleet <strong>indivisibility</strong> &amp; rotation <strong>complementarity</strong> turn local detours into global freight multipliers.</li>
                </ul>
              </li>
              <li data-eq-target="tot" class="${stage < 6 ? "bq-dim" : ""}"><strong>Data roadmap:</strong> measure <span class="c-blue">exposure</span>, <span class="c-teal">geography</span>, and <span class="c-red">shipping supply</span>.</li>
            </ul>
          </div>
        `;
      },
      bindCopy: bindDetailBack,
    };
  }

  function makeFact1Step({ key, label, start, end, print = true, revealStage = 2, resetView = "us_cn" }) {
    const dimCn = revealStage < 2;
    return {
      key,
      slideId: "fact1",
      layout: "exhibit",
      canvas: true,
      title: "Fact 1: Maritime exposure varies sharply",
      label,
      start,
      end,
      print,
      defaultView: resetView,
      viewsLabel: "Exposure:",
      state: { mode: "exposure_dual", dimSecond: dimCn },
      views: [
        {
          id: "us_cn",
          label: "U.S. & China",
          state: { expView: "us_cn" },
          mapHeading: `<span class="map-kicker">Routed container-trade percentiles across global ocean lanes</span>`,
        },
        {
          id: "ratio",
          label: "China / U.S. ratio",
          accent: "red",
          backup: true,
          state: { expView: "ratio" },
          mapHeading: `<span class="map-kicker">Relative maritime exposure: China-dominant (crimson) vs. U.S.-dominant (cobalt)</span>`,
        },
        {
          id: "de_jp",
          label: "Germany & Japan",
          accent: "teal",
          backup: true,
          state: { expView: "de_jp" },
          mapHeading: `<span class="map-kicker">Backup comparison: Germany (teal) vs. Japan (cobalt) routed exposure</span>`,
        },
      ],
      renderCopy: (st) => {
        const v = st.expView || "us_cn";
        if (v === "ratio") {
          return `<div class="exhibit-bottom"><ul class="bq-list tight">
            <li><strong>Crimson lanes:</strong> greater China exposure (Malacca, Bab el-Mandeb, East Asia); &nbsp;<strong>cobalt lanes:</strong> greater U.S. exposure (Panama, North Atlantic).</li>
            <li>Benchmarks <strong>asymmetric dependence</strong>; the model adds endogenous freight and prices to measure welfare.</li>
          </ul></div>`;
        }
        if (v === "de_jp") {
          return `<div class="exhibit-bottom"><ul class="bq-list tight">
            <li><strong>Germany:</strong> concentrated on North Sea gateways, Suez–Red Sea, and the North Atlantic. &nbsp;<strong>Japan:</strong> heavily exposed to Malacca and trans-Pacific trunks.</li>
            <li>Like the U.S. and China, third countries depend critically on <strong>chokepoints thousands of miles from home</strong>.</li>
          </ul></div>`;
        }
        return `<div class="exhibit-bottom"><ul class="bq-list tight">
          <li><strong>U.S.:</strong> trans-Pacific, Panama, North Atlantic.${dimCn ? "" : " &nbsp;<strong>China:</strong> intra-Asia, Malacca, Asia–Europe."}</li>
          <li class="${dimCn ? "bq-dim" : ""}"><strong>Asymmetric dependence:</strong> chokepoint exposure sits far from home ports and diverges from bilateral trade.</li>
        </ul></div>`;
      },
    };
  }

  function makeFact2IrinaStep({ key, label, start, end, print = false, resetView = "own_foreign" }) {
    return {
      key,
      slideId: "fact2",
      layout: "split",
      canvas: true,
      title: "Fact 2: Routing through foreign waters",
      label,
      start,
      end,
      print,
      defaultView: resetView,
      viewsLabel: "Color EEZs by:",
      views: [
        { id: "own_foreign", label: "Own vs. Foreign EEZ", accent: "teal", state: { eezView: "own_foreign" } },
        { id: "blocs",       label: "UN Political Blocs",  accent: "red",  state: { eezView: "blocs" } },
      ],
      state: { mode: "irina_eez_live" },
      renderMapHeading: (st) => {
        const isBlocs = (st.eezView || resetView) === "blocs";
        return `<span class="map-kicker">MSC Irina &middot; ${isBlocs ? "UN Political Blocs (EEZs)" : "Own vs. Foreign EEZs"} (vs. Spain)</span><span class="map-meta">High seas unshaded · hover route</span>`;
      },
      renderLegend: (st) => {
        const isBlocs = (st.eezView || resetView) === "blocs";
        return isBlocs
          ? `<span class="legend-item"><i class="legend-swatch" style="background:#b9c2c9;border:1px solid #59666f"></i>Own EEZ</span><span class="legend-item"><i class="legend-swatch" style="background:#cde1ea;border:1px solid #1c7392"></i>Same UN bloc</span><span class="legend-item"><i class="legend-swatch" style="background:#efcecb;border:1px solid #b5453c"></i>Opposing bloc</span><span class="legend-item" style="opacity:.7">High seas excluded</span>`
          : `<span class="legend-item"><i class="legend-swatch" style="background:#b9c2c9;border:1px solid #59666f"></i>Own EEZ</span><span class="legend-item"><i class="legend-swatch" style="background:#cde1ea;border:1px solid #1c7392"></i>Foreign EEZ</span><span class="legend-item" style="opacity:.7">High seas excluded</span>`;
      },
      renderCopy: (st) => {
        const isBlocs = (st.eezView || resetView) === "blocs";
        const rows = isBlocs
          ? [
              { label: "Opposing bloc",    pct: 65, color: "var(--bq-red)", active: true },
              { label: "Same UN bloc",     pct: 14, color: "var(--bq-teal)", active: false },
              { label: "Own / High seas",  pct: 21, color: "var(--bq-muted)", active: false },
            ]
          : [
              { label: "Foreign EEZ",      pct: 79, color: "var(--bq-teal)", active: true },
              { label: "Own EEZ (Spain)",  pct: 10, color: "var(--bq-ink-soft)", active: false },
              { label: "High seas",        pct: 11, color: "var(--bq-muted)", active: false },
            ];
        const barsHtml = rows.map((r) => `
          <div class="tufte-row is-static ${r.active ? "is-active" : ""}">
            <span>${r.label}</span>
            <div class="tufte-track"><div class="tufte-fill" style="width:${r.pct}%;background:${r.color}"></div></div>
            <span class="tufte-val" style="color:${r.color}">${r.pct}%</span>
          </div>
        `).join("");
        return `
          <ul class="bq-list split-scale">
            <li><strong>Coastal jurisdictions:</strong> overlay <em>MSC Irina</em>&rsquo;s loop onto <strong>Exclusive Economic Zones (EEZs)</strong> from Spain&rsquo;s perspective (high seas unshaded).</li>
            <li><strong>Foreign-water reliance:</strong> <strong>79%</strong> of the voyage sails inside <strong>foreign EEZs</strong> (only <strong>10%</strong> own waters and <strong>11%</strong> high seas).</li>
            <li class="${isBlocs ? "" : "bq-dim"}"><strong>UN political blocs (Bailey et al., 2017):</strong> <strong>65%</strong> crosses <strong>opposing-bloc waters</strong> across the Red Sea, South Asia, Malacca, and the South China Sea.</li>
          </ul>
          <div class="tufte-panel compact">
            <div class="tufte-panel-title">${isBlocs ? "MSC Irina route share by UN voting bloc" : "MSC Irina route share by coastal waters"}</div>
            ${barsHtml}
          </div>
        `;
      },
    };
  }

  function makeFact3Step({ key, label, start, end, print = true, focus = "global_risk" }) {
    return {
      key,
      slideId: "fact3",
      layout: "exhibit",
      canvas: true,
      title: "Fact 3b: Some places are hard to sail around",
      label,
      start,
      end,
      print,
      defaultView: focus,
      viewsLabel: "Bypass:",
      state: { mode: "detour_hybrid" },
      views: DETOURS.map((d, i) => ({
        id: d.key,
        label: d.short,
        accent: i === 0 ? "" : "teal",
        backup: i > 0,
        state: { detourFocus: d.key },
        mapHeading: `<span class="map-kicker">${d.label}</span>`,
      })),
      renderCopy: (st, opts) => {
        const isFocus = (opts && opts.isPrint) || (st.detourFocus || focus) !== "global_risk";
        return `
          <div class="exhibit-bottom">
            <ul class="bq-list tight">
              <li>Close one ocean cell <span data-math="g"></span> at a time &rarr; <strong>13&times; higher detour risk</strong> near major chokepoints.</li>
              <li class="${isFocus ? "" : "bq-dim"}"><strong>Sharp divergence:</strong> Taiwan <strong>+4%</strong> vs. Malacca <strong>&gt;200%</strong>, Panama <strong>&gt;600%</strong>.</li>
            </ul>
          </div>
        `;
      },
    };
  }

  function makeFact4Step({ key, label, start, end, print = true, hopChoke = "suez", hopMax = 3 }) {
    return {
      key,
      slideId: "fact4",
      layout: "exhibit",
      canvas: true,
      title: "Fact 4: Chokepoints are highly connected",
      label,
      start,
      end,
      print,
      defaultView: hopChoke,
      resetInteractive: { hopMax },
      viewsLabel: "Passage:",
      state: { mode: "loops_hybrid" },
      views: HOP_CHOKES.map((c, i) => ({
        id: c.key,
        label: c.short,
        accent: "red",
        backup: i > 0,
        state: { hopChoke: c.key },
        renderMapHeading: (st) => {
          const rm = window.REAL_MARITIME;
          const hm = st.hopMax != null ? Number(st.hopMax) : 3;
          const hs = rm && rm.hop_summary && rm.hop_summary[c.key];
          const pct = hs ? Math.round(hs[`h${hm}`]) : 25;
          const waveLbl = hm === 0 ? "direct crossing" : `within ${hm} rotation call${hm > 1 ? "s" : ""}`;
          return `<span class="map-kicker">${c.label}: ~${pct}% of world slots ${waveLbl}</span>`;
        },
      })),
      renderCopy: (st) => {
        const hm = st.hopMax != null ? Number(st.hopMax) : 3;
        return `
          <div class="exhibit-bottom">
            <ul class="bq-list tight">
              <li><strong>Multi-stop vessel rotations</strong> create cross-leg <strong>complementarity</strong> far beyond the closed strait.</li>
              <li class="${hm < 3 ? "bq-dim" : ""}"><strong>25–43%</strong> of world container slots sit within <strong>3 calls</strong> of Suez, Malacca, or Taiwan (vs. <strong>&lt;1%</strong> elsewhere).</li>
            </ul>
          </div>
        `;
      },
    };
  }

  // Stepped 4-click Cargo Demand & Recursive Gravity (Model 1/2)
  function makeV2DemandStep({ key, label, start, end, print = false, stage = 4 }) {
    const bellCont =
      stage === 1
        ? `\\hiblue{\\sum_{e=(i,k)}\\bigl(\\kappa_e\\,\\tau_{kd}\\bigr)^{-\\theta_R}}`
        : `\\sum_{e=(i,k)}\\bigl(\\kappa_e\\,\\tau_{kd}\\bigr)^{-\\theta_R}`;
    const accIn =
      stage === 2
        ? `\\hiblue{\\sum_{e:j(e)=i} \\kappa_e^{-\\theta}\\mathcal{P}_{i(e)}}`
        : `\\sum_{e:j(e)=i} \\kappa_e^{-\\theta}\\mathcal{P}_{i(e)}`;
    const accOut =
      stage === 2
        ? `\\hiblue{\\sum_{e:i(e)=i} \\kappa_e^{-\\theta}\\mathcal{Q}_{j(e)}}`
        : `\\sum_{e:i(e)=i} \\kappa_e^{-\\theta}\\mathcal{Q}_{j(e)}`;

    const gravCost =
      stage < 3
        ? `\\cdim{\\frac{1}{v_e}\\;\\underbrace{\\kappa_e^{-\\theta}}_{\\text{lane cost}}}`
        : stage === 3
        ? `\\hiteal{\\eqpart{cost}{\\frac{1}{v_e}\\;\\underbrace{\\kappa_e^{-\\theta}}_{\\text{lane cost}}}}`
        : `\\eqpart{cost}{\\frac{1}{v_e}\\;\\underbrace{\\kappa_e^{-\\theta}}_{\\text{lane cost}}}`;
    const gravIn =
      stage < 4
        ? `\\cdim{\\underbrace{\\mathcal{P}_{i(e)}}_{\\text{upstream goods}}}`
        : `\\hiblue{\\eqpart{inward}{\\underbrace{\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}}}_{\\text{upstream goods}}}}`;
    const gravOut =
      stage < 4
        ? `\\cdim{\\underbrace{\\mathcal{Q}_{j(e)}}_{\\text{downstream demand}}}`
        : `\\hiblue{\\eqpart{outward}{\\underbrace{\\textcolor{#3333b3}{\\mathcal{Q}_{j(e)}}}_{\\text{downstream demand}}}}`;

    const explainHtml =
      stage === 3
        ? `<div class="eq-explain is-teal" data-eq-readout
                data-desc-cost="<strong class='c-teal'>Lane cost &amp; diversion:</strong> higher detours, port delays, or freight raise <span data-math='\\kappa_e'></span> and smoothly divert cargo with elasticity <span data-math='-\\theta'></span>."
                data-tone-cost="is-teal"
                data-desc-inward="<strong class='c-blue'>Upstream goods access:</strong> <span data-math='\\mathcal{P}_{i(e)}'></span> collects local output plus all inbound transshipment reaching port <span data-math='i'></span>."
                data-tone-inward=""
                data-desc-outward="<strong class='c-blue'>Downstream market access:</strong> <span data-math='\\mathcal{Q}_{j(e)}'></span> collects local spending plus onward markets reachable from port <span data-math='j'></span>."
                data-tone-outward="">
            <strong class="c-teal">1. Lane cost &amp; diversion:</strong> higher detours, port delays, or freight raise <span data-math="\\kappa_e"></span> and smoothly divert cargo with elasticity <span data-math="-\\theta"></span>.
          </div>`
        : stage >= 4
        ? `<div class="eq-explain" data-eq-readout
                data-desc-cost="<strong class='c-teal'>Lane cost &amp; diversion:</strong> higher detours, port delays, or freight raise <span data-math='\\kappa_e'></span> and smoothly divert cargo with elasticity <span data-math='-\\theta'></span>."
                data-tone-cost="is-teal"
                data-desc-inward="<strong class='c-blue'>Upstream goods access:</strong> <span data-math='\\mathcal{P}_{i(e)}'></span> collects local output plus all inbound transshipment reaching port <span data-math='i'></span>."
                data-tone-inward=""
                data-desc-outward="<strong class='c-blue'>Downstream market access:</strong> <span data-math='\\mathcal{Q}_{j(e)}'></span> collects local spending plus onward markets reachable from port <span data-math='j'></span>."
                data-tone-outward="">
            <span class="eq-explain-hint">Hover or click any term</span>
            <strong class="c-blue">2. Hub network pull:</strong> upstream goods <span data-math="\\mathcal{P}_{i(e)}"></span> meet downstream demand <span data-math="\\mathcal{Q}_{j(e)}"></span> — hubs draw traffic via neighbors.
          </div>`
        : "";

    return {
      key,
      slideId: "demand",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model (1/2): Cargo demand and recursive gravity",
      label,
      start,
      end,
      print,
      copy: `
        <div data-eq-scope="demand">
          <ul class="bq-list deriv">
            <li>
              <strong>Importer sourcing &amp; sequential Fr&eacute;chet(<span data-math="\\theta_R"></span>) routing (Fuchs–Wong, 2026):</strong> CES buyers (<span data-math="\\theta=\\sigma-1"></span>) face link cost <span data-math="\\kappa_e=\\bar\\kappa_e D_i D_j(1+\\textcolor{#b22c2c}{q_e}/v_e)"></span> and pick next port <span data-math="k"></span> step by step:
              <div class="bq-deriv-row">
                <div class="bq-eq compact" data-display="true" data-math="\\begin{aligned}X_{od} &= (p_o\\,\\tau_{od})^{-\\theta}P_d^\\theta E_d\\\\[3pt]\\tau_{id}^{-\\theta_R} &= \\mathbf{1}\\{i=d\\} + ${bellCont} = (I-G)^{-1}_{id}\\end{aligned}"></div>
                ${recursiveRoutingSvg()}
              </div>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Shephard collapse (<span data-math="\\theta_R=\\theta"></span>):</strong> <span data-math="\\tau_{od}^{-\\theta}"></span> cancels identically across <span data-math="\\sum_{o,d}X_{od}\\psi_{od,e}"></span>, yielding two linear <span data-math="N"></span>-vectors of port access:
              <div class="bq-eq compact" data-display="true" data-math="\\mathcal{P}_i = \\underbrace{\\frac{y_i}{\\mathcal{Q}_i}}_{\\text{local goods}} + ${accIn}, \\qquad \\mathcal{Q}_i = \\underbrace{\\frac{E_i}{\\mathcal{P}_i}}_{\\text{local spending}} + ${accOut}."></div>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong>Link-level shipping demand:</strong> dividing dollar traffic <span data-math="\\Xi_e"></span> by cargo unit value <span data-math="v_e"></span> gives physical slot demand:
              <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="\\textcolor{#3333b3}{S_e^D} = \\frac{\\Xi_e}{v_e} = ${gravCost}\\;\\;${gravIn}\\;\\;${gravOut}"></div></div>
              ${explainHtml}
            </li>
          </ul>
        </div>
      `,
    };
  }

  // Compact 4-click Quantitative Model Setup slide for v3 (1 bullet per click)
  function makeV3SetupStep({ key, label, start, end, print = false, stage = 4 }) {
    return {
      key,
      slideId: "model_setup",
      layout: "prose",
      canvas: false,
      title: "Quantitative model: setup",
      label,
      start,
      end,
      print,
      defaultView: "main",
      viewsLabel: "Details:",
      views: [
        { id: "main",       label: "Overview",         state: { detailView: "main" } },
        { id: "households", label: "Households",       accent: "blue", backup: true, state: { detailView: "households" } },
        { id: "firms",      label: "Firms & clearing", accent: "teal", backup: true, state: { detailView: "firms" } },
      ],
      renderCopy: (st, opts) => {
        const dv = opts && opts.isPrint ? "main" : (st.detailView || "main");
        if (dv === "households") {
          return `
            ${detailKickerHtml("Detail: household preferences, amenities & domestic mobility (A23)")}
            <ul class="bq-list deriv">
              <li>
                <strong>CES Armington demand (<span data-math="\\sigma>1,\\;\\theta=\\sigma-1"></span>):</strong> households at <span data-math="d"></span> aggregate origin varieties given delivered prices <span data-math="p_o\\tau_{od}"></span>:
                <div class="bq-eq compact" data-display="true" data-math="P_d = \\Bigl[\\sum_{o\\in\\mathcal{N}} (p_o\\,\\tau_{od})^{-\\theta}\\Bigr]^{-1/\\theta}, \\qquad X_{od} = (p_o\\,\\tau_{od})^{-\\theta}\\,P_d^\\theta\\,E_d."></div>
              </li>
              <li>
                <strong>National budgets &amp; local amenities:</strong> spending <span data-math="E_i = \\mu_i y_i = \\mu_i w_i L_i"></span> (balanced trade <span data-math="\\mu_i=1"></span>); amenities <span data-math="u_i = \\bar u_i L_i^\\beta"></span> taken as given.
              </li>
              <li>
                <strong>Free domestic mobility:</strong> workers equalize real welfare across domestic locations <span data-math="i\\in\\mathcal{N}_m"></span>:
                <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="W_m = u_i\\frac{E_i/L_i}{P_i} \\quad (L_i>0), \\qquad \\sum_{i\\in\\mathcal{N}_m} L_i = \\bar L_m."></div></div>
              </li>
            </ul>
          `;
        }
        if (dv === "firms") {
          return `
            ${detailKickerHtml("Detail: firm technology, pricing & goods market clearing (A23)", "teal")}
            <ul class="bq-list deriv">
              <li>
                <strong>Linear labor production &amp; agglomeration:</strong> each location <span data-math="i"></span> produces a differentiated good with labor <span data-math="L_i"></span> and external scale <span data-math="\\alpha"></span>:
                <div class="bq-eq compact" data-display="true" data-math="Y_i = A_i L_i, \\qquad A_i = \\bar A_i L_i^\\alpha, \\qquad p_i = \\frac{w_i}{A_i}."></div>
              </li>
              <li>
                <strong>Factor income &amp; goods market clearing:</strong> competitive zero-profit firms pay <span data-math="y_i = w_i L_i"></span> and clear global bilateral demand:
                <div class="bq-eq compact" data-display="true" data-math="y_i = \\sum_{d\\in\\mathcal{N}} X_{id} = p_i^{-\\theta}\\sum_{d\\in\\mathcal{N}} \\tau_{id}^{-\\theta}\\,P_d^\\theta E_d."></div>
              </li>
              <li>
                <strong>Shipping link:</strong> delivered prices <span data-math="p_{ij}=p_i\\tau_{ij}"></span> connect goods clearing to endogenous route choice and disaggregated freight markets (fixed fleets <span data-math="K_h"></span> on closed rotations, port capacity <span data-math="K_p^P"></span>).
              </li>
            </ul>
          `;
        }
        return `
          <ul class="bq-list">
            <li>
              <strong>Geography:</strong> <span data-math="M"></span> countries with domestic ports on a directed maritime network.
              <ul class="bq-sub">
                <li>Fixed national labor <span data-math="\\bar L_m"></span>, port capacity <span data-math="K_p^P"></span>, and short-run carrier fleets <span class="c-red" data-math="K_h"></span>.</li>
              </ul>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Standard spatial trade:</strong> CES Armington demand (<span data-math="\\sigma>1"></span>) and linear labor production.
              <ul class="bq-sub">
                <li>Competitive pricing, labor income <span data-math="y_i=w_i L_i"></span>, and bilateral goods clearing.</li>
              </ul>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong>Domestic mobility:</strong> workers move freely across domestic ports, equalizing real welfare:
              <div class="bq-eq compact" data-display="true" data-math="W_m = u_i\\frac{E_i/L_i}{P_i}, \\qquad \\sum_{i\\in\\mathcal{N}_m} L_i = \\bar L_m."></div>
            </li>
            <li class="${stage < 4 ? "bq-dim" : ""}">
              <strong>Shipping link:</strong> bilateral trade costs <span data-math="\\tau_{ij}"></span> couple <strong class="c-blue">cargo routing</strong> with <strong class="c-red">endogenous disaggregated freight markets</strong> (indivisible fleets on rotations).
            </li>
          </ul>
        `;
      },
      bindCopy: bindDetailBack,
    };
  }

  // Split Model (1/3): Recursive Cargo Demand (3 clicks — 1 item per click!)
  function makeV3DemandStep({ key, label, start, end, print = false, stage = 3 }) {
    const kappaTex =
      stage === 1
        ? `\\kappa_e \\;=\\; \\underbrace{\\bar\\kappa_e}_{\\text{sailing}} \\cdot \\underbrace{D_i D_j}_{\\text{port delay}} \\cdot \\Bigl(1 + \\hired{\\underbrace{\\tfrac{\\textcolor{#b22c2c}{q_e}}{v_e}}_{\\text{freight}}}\\Bigr)`
        : `\\kappa_e \\;=\\; \\underbrace{\\bar\\kappa_e}_{\\text{sailing}} \\cdot \\underbrace{D_i D_j}_{\\text{port delay}} \\cdot \\Bigl(1 + \\underbrace{\\tfrac{\\textcolor{#b22c2c}{q_e}}{v_e}}_{\\text{freight}}\\Bigr)`;
    const demBoxTex =
      stage < 3
        ? `\\cdim{S_e^D \\;=\\; \\frac{\\kappa_e^{-\\theta}}{v_e}\\,\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}`
        : `\\textcolor{#3333b3}{S_e^D} \\;=\\; \\underbrace{\\frac{\\kappa_e^{-\\theta}}{v_e}}_{\\text{leg cost}} \\cdot \\hiblue{\\underbrace{\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}}_{\\text{upstream }\\times\\text{ downstream access}}}`;
    return {
      key,
      slideId: "model-demand",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model (1/3): Recursive cargo demand",
      label,
      start,
      end,
      print,
      defaultView: "main",
      viewsLabel: "Details:",
      views: [
        { id: "main",      label: "Overview",            state: { detailView: "main" } },
        { id: "routing",   label: "Routing Bellman",     accent: "blue",  backup: true, state: { detailView: "routing" } },
        { id: "obstacles", label: "Sourcing & why hard", accent: "amber", backup: true, state: { detailView: "obstacles" } },
      ],
      renderCopy: (st, opts) => {
        const dv = opts && opts.isPrint ? "main" : (st.detailView || "main");
        if (dv === "routing") {
          return `
            ${detailKickerHtml("Detail: sequential Fréchet routing & Shephard collapse (A4)")}
            <ul class="bq-list deriv">
              <li>
                <strong>Sequential port-by-port routing (Fr&eacute;chet <span data-math="\\theta_R"></span>):</strong> at current port <span data-math="i"></span>, shipments choose next leg <span data-math="e=(i,k)"></span> plus continuation <span data-math="\\tau_{kd}"></span>:
                <div class="bq-deriv-row">
                  <div class="bq-eq compact" data-display="true" data-math="\\begin{aligned}X_{od} &= (p_o\\,\\tau_{od})^{-\\theta}P_d^\\theta E_d\\\\[4pt]\\tau_{id}^{-\\theta_R} &= \\mathbf{1}\\{i=d\\} + \\sum_{e=(i,k)}\\bigl(\\kappa_e\\,\\tau_{kd}\\bigr)^{-\\theta_R} = (I-G)^{-1}_{id}\\end{aligned}"></div>
                  ${recursiveRoutingSvg()}
                </div>
              </li>
              <li>
                <strong>Shephard collapse (<span data-math="\\theta_R=\\theta"></span>):</strong> edge pass-through <span data-math="\\psi_{od,e}=\\tau_{od}^{\\theta}\\,\\tau_{o,i(e)}^{-\\theta}\\,\\kappa_e^{-\\theta}\\,\\tau_{j(e),d}^{-\\theta}"></span> cancels <span data-math="\\tau_{od}^{-\\theta}"></span> identically across <span data-math="\\sum_{o,d}X_{od}\\psi_{od,e}"></span>, reducing <span data-math="N^2"></span> flows to two linear <span data-math="N"></span>-vectors <span data-math="(\\mathcal{P}_i,\\mathcal{Q}_j)"></span>.
              </li>
            </ul>
          `;
        }
        if (dv === "obstacles") {
          return `
            ${detailKickerHtml("Detail: importer sourcing, walk minimization & tractability obstacles (A3)", "amber")}
            <ul class="bq-list deriv">
              <li>
                <strong>Bilateral CES sourcing (<span data-math="\\theta=\\sigma-1"></span>) &amp; multi-stop walks <span data-math="\\wp\\in\\mathcal{W}_{od}"></span>:</strong>
                <div class="bq-eq compact" data-display="true" data-math="X_{od}=(p_o\\,\\tau_{od})^{-\\theta}\\,P_d^\\theta\\,E_d, \\qquad \\tau_{od} = \\mathbb{E}\\!\\left[\\min_{\\wp\\in\\mathcal{W}_{od}}\\;\\frac{1}{\\varepsilon_{od,\\wp}}\\prod_{e\\in\\wp}\\kappa_e\\right]."></div>
              </li>
              <li>
                <strong>Two tractability obstacles on a 768-port ocean network:</strong>
                <ol class="bq-enum">
                  <li><strong>Exponential paths:</strong> candidate multi-stop walks explode in port count, and deterministic shortest paths jump discontinuously.</li>
                  <li><strong>Bilateral bookkeeping:</strong> aggregating flows onto link <span data-math="e"></span> ordinarily tracks all <span data-math="N^2"></span> origin&ndash;destination pairs; sequential routing with <span data-math="\\theta_R=\\theta"></span> eliminates both.</li>
                </ol>
              </li>
            </ul>
          `;
        }
        return `
          <ul class="bq-list deriv">
            <li>
              <strong>Sourcing &amp; leg costs:</strong> buyers source globally (CES) and route port-by-port with Fr&eacute;chet(<span data-math="\\theta"></span>) shocks (Fuchs&ndash;Wong, 2026):
              <div class="bq-eq compact" data-display="true" data-math="${kappaTex}"></div>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Recursive port access:</strong> multi-stop paths collapse into upstream goods (<span data-math="\\mathcal{P}_i"></span>) and downstream demand (<span data-math="\\mathcal{Q}_j"></span>):
              <div class="bq-eq compact" data-display="true" data-math="\\mathcal{P}_i = \\frac{y_i}{\\mathcal{Q}_i} + \\sum_k \\kappa_{ki}^{-\\theta}\\mathcal{P}_k, \\qquad \\mathcal{Q}_j = \\frac{E_j}{\\mathcal{P}_j} + \\sum_k \\kappa_{jk}^{-\\theta}\\mathcal{Q}_k."></div>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong class="c-blue">Link cargo demand</strong> (container slots, converting dollar flows via unit value <span data-math="v_e"></span>):
              <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="${demBoxTex}"></div></div>
            </li>
          </ul>
        `;
      },
      bindCopy: bindDetailBack,
    };
  }

  // Split Model (2/3): Multi-Stop Vessel Supply (3 clicks)
  function makeV3SupplyStep({ key, label, start, end, print = false, stage = 3 }) {
    const revCore = `\\eqpart{rev}{\\underbrace{\\tfrac{R_{he}(q_e,\\rho_h)}{\\rho_h}}_{\\text{leg rev./rent}}}`;
    const weightTex =
      stage === 1
        ? `W_{he} \\;=\\; \\eqpart{access}{\\underbrace{a_{he}}_{\\text{access}}}\\,\\exp\\!\\Bigl(\\varphi\\Bigl[\\hired{${revCore}} - \\eqpart{days}{\\underbrace{d_e}_{\\text{days}}}\\Bigr]\\Bigr)`
        : `W_{he} \\;=\\; \\eqpart{access}{\\underbrace{a_{he}}_{\\text{access}}}\\,\\exp\\!\\Bigl(\\varphi\\Bigl[${revCore} - \\eqpart{days}{\\underbrace{d_e}_{\\text{days}}}\\Bigr]\\Bigr)`;
    const supBoxTex =
      stage < 3
        ? `\\cdim{S^S_{he} \\;=\\; K_h\\frac{\\partial\\rho_h}{\\partial q_e} \\;=\\; \\underbrace{\\widetilde\\Lambda_h}_{\\text{fleet }K_h}\\;\\underbrace{W_{he}}_{\\text{leg}} \\;\\cdot\\; \\underbrace{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}_{\\text{loop complementarity}} \\;\\cdot\\; \\underbrace{u_{he}^{1-1/\\zeta}}_{\\text{paid-slot share}}}`
        : `\\textcolor{#b22c2c}{S^S_{he}} \\;=\\; K_h\\frac{\\partial\\rho_h}{\\partial q_e} \\;=\\; \\eqpart{scale}{\\underbrace{\\widetilde\\Lambda_h}_{\\text{fleet }K_h}}\\;\\eqpart{leg}{\\underbrace{W_{he}}_{\\text{leg}}} \\;\\cdot\\; \\hired{\\eqpart{loop}{\\underbrace{\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}}_{\\text{loop complementarity}}}} \\;\\cdot\\; \\eqpart{load}{\\underbrace{\\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}}_{\\text{paid-slot share}}}`;
    return {
      key,
      slideId: "model-supply",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model (2/3): Multi-stop vessel supply",
      label,
      start,
      end,
      print,
      defaultView: "main",
      viewsLabel: "Details:",
      views: [
        { id: "main",    label: "Overview",         state: { detailView: "main" } },
        { id: "loading", label: "Flexible loading", accent: "teal", backup: true, state: { detailView: "loading" } },
        { id: "bellman", label: "Bellman & loops",  accent: "red",  backup: true, state: { detailView: "bellman" } },
      ],
      renderCopy: (st, opts) => {
        const dv = opts && opts.isPrint ? "main" : (st.detailView || "main");
        if (dv === "loading") {
          return `
            ${detailKickerHtml("Detail: within-leg flexible loading & unique backhaul prices (A5, A26)", "teal")}
            <ul class="bq-list deriv">
              <li>
                <strong>Slot-level Fr&eacute;chet(<span data-math="\\zeta>1"></span>) choice:</strong> each container slot carries paid cargo (<span data-math="q_e"></span>) or sails empty (saving port handling <span data-math="\\delta_0\\rho_h d_e^0"></span>):
                <div class="bq-eq compact" data-display="true" data-math="R_{he} = \\mathbb{E}\\!\\left[\\max\\!\\bigl\\{\\delta_0\\rho_h d_e^0\\,\\epsilon^{\\mathrm{empty}},\\; q_e\\,\\epsilon^{\\mathrm{load}}\\bigr\\}\\right] = \\bigl((\\delta_0\\rho_h d_e^0)^\\zeta + q_e^\\zeta\\bigr)^{1/\\zeta}."></div>
              </li>
              <li>
                <strong>Optimal load share &amp; Hotelling effective load:</strong>
                <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="u_{he} = \\frac{q_e^\\zeta}{(\\delta_0\\rho_h d_e^0)^\\zeta + q_e^\\zeta}, \\qquad \\frac{\\partial R_{he}}{\\partial q_e} = \\Bigl(\\frac{q_e}{R_{he}}\\Bigr)^{\\zeta-1} = \\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}."></div></div>
              </li>
              <li>
                <strong>Resolves zero-price backhauls:</strong> as <span data-math="q_e\\to 0^+"></span>, effective load <span data-math="u_{he}^{1-1/\\zeta}\\to 0"></span> smoothly &mdash; ships sail partly empty on light return legs while keeping every <span data-math="q_e>0"></span> unique.
              </li>
            </ul>
          `;
        }
        if (dv === "bellman") {
          return `
            ${detailKickerHtml("Detail: sequential loop Bellman equation & automatic port balance (A6, A27)", "red")}
            <ul class="bq-list deriv">
              <li>
                <strong>Carrier Bellman problem (Gumbel <span data-math="\\varphi"></span>):</strong> at port <span data-math="j"></span>, a ship stops at home port <span data-math="n_h"></span> or sails next leg <span data-math="e"></span> for net day surplus <span data-math="R_{he}/\\rho_h - d_e"></span>:
                <div class="bq-eq compact" data-display="true" data-math="V^S_{h,j} = \\mathbb{E}\\!\\left[\\max\\!\\left\\{\\frac{\\eta^{\\mathrm{stop}}}{\\varphi}\\;(\\text{if }j=n_h),\\; \\max_{e:\\,i(e)=j}\\!\\left(\\frac{R_{he}}{\\rho_h} - d_e + \\frac{\\log a_{he}}{\\varphi} + V^S_{h,j(e)} + \\frac{\\eta_e}{\\varphi}\\right)\\right\\}\\right]."></div>
              </li>
              <li>
                <strong>Log-sum &amp; exponentiation:</strong> setting <span data-math="\\mathcal{Q}^S_{h,j}\\equiv e^{\\varphi V^S_{h,j}}"></span> gives <span data-math="(I-W_h)\\mathcal{Q}^S_h=\\mathbf{e}_{n_h}"></span> and transpose <span data-math="(I-W_h^\\top)\\mathcal{P}^S_h=\\mathbf{e}_{n_h}"></span>.
              </li>
              <li>
                <strong>Implicit differentiation &amp; Kirchhoff balance:</strong> differentiating <span data-math="\\mathcal{Q}^S_{h,n_h}(\\rho_h,q)-1=\\bar\\Psi_h"></span> yields <span data-math="\\partial\\mathcal{Q}^S_{h,n_h}/\\partial W_{he}=\\mathcal{P}^S_{h,i(e)}\\mathcal{Q}^S_{h,j(e)}"></span> and guarantees arrivals <span data-math="="></span> departures at every port <span data-math="j"></span>.
              </li>
            </ul>
          `;
        }
        return `
          <div data-eq-scope="v3supply">
            <ul class="bq-list deriv compact">
              <li>
                <strong>Fixed fleets &amp; leg weights (<span data-math="W_{he}"></span>):</strong> fleet <span data-math="h"></span> (<span data-math="K_h"></span> ships, home <span data-math="n_h"></span>) values each leg by net day surplus:
                <div class="bq-eq compact" data-display="true" data-math="${weightTex}"></div>
                <ul class="bq-sub">
                  <li><span data-eq-target="access"><span data-math="a_{he}"></span>: operational access</span>; &nbsp;<span data-math="\\varphi"></span>: Gumbel route elasticity; &nbsp;<span data-eq-target="rev"><span data-math="R_{he}"></span>: expected slot revenue (paid <span data-math="q_e"></span> vs. empty), <span data-math="\\rho_h"></span>: daily charter rent</span>; &nbsp;<span data-eq-target="days"><span data-math="d_e"></span>: sailing days</span>.</li>
                </ul>
              </li>
              <li class="${stage < 2 ? "bq-dim" : ""}">
                <strong>Recursive loop revenue:</strong> sequential loop choice collapses into two linear access vectors (mirroring cargo routing):
                <div class="bq-eq compact" data-display="true" data-math="\\mathcal{P}^S_{h,i} = \\mathbf{1}\\{i=n_h\\} + \\sum_k W_{h,ki}\\mathcal{P}^S_{h,k}, \\qquad \\mathcal{Q}^S_{h,j} = \\mathbf{1}\\{j=n_h\\} + \\sum_k W_{h,jk}\\mathcal{Q}^S_{h,k}."></div>
                <ul class="bq-sub">
                  <li><span data-math="\\mathcal{P}^S_{h,i}"></span>: cumulative leg value from home <span data-math="n_h"></span> to <span data-math="i"></span>; &nbsp;<span data-math="\\mathcal{Q}^S_{h,j}"></span>: continuation value returning from <span data-math="j"></span> to <span data-math="n_h"></span>.</li>
                  <li><strong>Zero-profit chartering:</strong> <span data-math="\\mathcal{Q}^S_{h,n_h}(\\rho_h)-1 = \\bar\\Psi_h"></span> equates full-loop value to outside option <span data-math="\\bar\\Psi_h"></span> &rarr; one rent <span class="c-red" data-math="\\rho_h(q)"></span> per fleet.</li>
                </ul>
              </li>
              <li class="${stage < 3 ? "bq-dim" : ""}">
                <strong class="c-red">Rotational supply gravity</strong> (Hotelling&rsquo;s lemma):
                <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="${supBoxTex}"></div></div>
                <ul class="bq-sub">
                  <li><span data-eq-target="scale"><span data-math="\\widetilde\\Lambda_h"></span>: fleet-capacity scale (clears <span data-math="K_h"></span>)</span>; &nbsp;<span data-eq-target="loop"><span class="c-red" data-math="\\mathcal{P}^S_{h,i}\\mathcal{Q}^S_{h,j}"></span>: loop profitability around leg <span data-math="e"></span> (links sibling legs)</span>; &nbsp;<span data-eq-target="load"><span class="c-teal" data-math="u_{he}^{1-1/\\zeta}"></span>: paid-slot share (Fr&eacute;chet <span data-math="\\zeta"></span>)</span>.</li>
                </ul>
              </li>
            </ul>
          </div>
        `;
      },
      bindCopy: bindDetailBack,
    };
  }

  // Split Model (3/3): Equilibrium Clearing & Exact Hat Algebra (3 clicks — 1 item per click!)
  function makeV3ClearingStep({ key, label, start, end, print = false, stage = 3 }) {
    const demPart =
      stage === 1
        ? `\\hiblue{\\underbrace{\\frac{\\kappa_e^{-\\theta}}{v_e}\\,\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}}_{\\text{cargo demand }(S_e^D)}}`
        : `\\underbrace{\\frac{\\kappa_e^{-\\theta}}{v_e}\\,\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}}_{\\text{cargo demand }(S_e^D)}`;
    const supPart =
      stage === 1
        ? `\\hired{\\underbrace{\\sum_{h\\in\\mathcal{H}}\\widetilde\\Lambda_h\\,W_{he}\\,\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}\\,\\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}}_{\\text{multi-stop vessel supply }(S_e^S)}}`
        : `\\underbrace{\\sum_{h\\in\\mathcal{H}}\\widetilde\\Lambda_h\\,W_{he}\\,\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}\\,\\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}}_{\\text{multi-stop vessel supply }(S_e^S)}`;
    return {
      key,
      slideId: "model-clearing",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model (3/3): Clearing & exact hat algebra",
      label,
      start,
      end,
      print,
      defaultView: "main",
      viewsLabel: "Details:",
      views: [
        { id: "main",  label: "Overview",         state: { detailView: "main" } },
        { id: "eqdef", label: "Equilibrium def.", accent: "blue", backup: true, state: { detailView: "eqdef" } },
        { id: "hats",  label: "Exact hat system", accent: "teal", backup: true, state: { detailView: "hats" } },
      ],
      renderCopy: (st, opts) => {
        const dv = opts && opts.isPrint ? "main" : (st.detailView || "main");
        if (dv === "eqdef") {
          return `
            ${detailKickerHtml("Detail: competitive spatial-maritime equilibrium (A7)")}
            <ul class="bq-list compact">
              <li>
                Given graph <span data-math="(\\mathcal{N},\\mathcal{E})"></span> and fixed endowments <span data-math="(\\bar L_m, K_p^P, K_h)"></span>, equilibrium pins down goods allocations, freight rates <span data-math="q_e"></span>, and fleet rentals <span data-math="\\rho_h"></span>:
                <ol class="bq-enum">
                  <li><strong>Households</strong> maximize CES utility and equalize <span data-math="W_m = u_i(E_i/L_i)/P_i"></span> across domestic ports.</li>
                  <li><strong>Firms</strong> price competitively (<span data-math="p_i=w_i/A_i"></span>) and clear goods markets (<span data-math="y_i=\\sum_d X_{id}"></span>).</li>
                  <li><strong>Importers</strong> route sequentially, pinning down access <span data-math="(\\mathcal{P}_i,\\mathcal{Q}_i)"></span> and link demand <span data-math="S_e^D"></span>.</li>
                  <li><strong>Carriers</strong> choose loads and closed rotations at zero profit, pinning down <span data-math="\\rho_h>0"></span> and <span data-math="S_e^S=\\sum_h S_{he}^S"></span>.</li>
                  <li><strong>Transport markets clear</strong> link by link (<span data-math="S_e^D = S_e^S"></span>), with <span data-math="\\kappa_e = \\bar\\kappa_e D_i D_j(1+q_e/v_e)"></span>.</li>
                </ol>
              </li>
              <li><strong>Welfare scope:</strong> resident welfare <span data-math="W_m"></span> excludes global carrier rents <span data-math="\\sum_h \\rho_h K_h"></span>.</li>
            </ul>
          `;
        }
        if (dv === "hats") {
          return `
            ${detailKickerHtml("Detail: counterfactual equilibrium in exact hat algebra (A29)", "teal")}
            <ul class="bq-list deriv">
              <li>
                <strong>Routed traffic &amp; market access</strong> (<span data-math="\\widehat x = x'/x^0"></span>, Dekle&ndash;Eaton&ndash;Kortum):
                <div class="bq-eq compact" data-display="true" data-math="\\widehat\\Xi_e = \\widehat\\kappa_e^{-\\theta}\\widehat{\\mathcal{P}}_{i(e)}\\widehat{\\mathcal{Q}}_{j(e)}, \\qquad \\widehat{\\mathcal{P}}_i\\widehat{\\mathcal{Q}}_i = \\omega^P_{ii}\\widehat y_i + \\sum_{j(e)=i}\\omega^P_e\\widehat\\Xi_e = \\omega^Q_{ii}\\widehat E_i + \\sum_{i(e)=i}\\omega^Q_e\\widehat\\Xi_e."></div>
              </li>
              <li>
                <strong>Goods, labor &amp; welfare:</strong>
                <div class="bq-eq compact" data-display="true" data-math="\\widehat y_i = \\widehat w_i\\widehat L_i = (\\widehat A_i/\\widehat w_i)^\\theta\\widehat{\\mathcal{Q}}_i, \\qquad \\widehat W_{m(i)} = \\widehat\\mu_{m(i)}\\widehat u_i\\widehat w_i\\widehat{\\mathcal{P}}_i^{1/\\theta}, \\qquad \\sum_{i\\in\\mathcal{N}_m} L_i^0\\widehat L_i = \\bar L_m."></div>
              </li>
              <li>
                <strong>Fleet rentals, link clearing &amp; baseline inversion (no rate data needed):</strong>
                <div class="bq-eq compact" data-display="true" data-math="\\mathcal{Q}^S_{h,n_h}(\\widehat q,\\widehat\\rho_h)-1=\\bar\\Psi_h, \\quad \\frac{\\widehat\\Xi_e}{\\widehat v_e}=\\sum_h\\varsigma_{he}^0\\widehat S^S_{he}\\widehat K_h, \\quad \\frac{q_e^0}{\\delta_0\\rho_h^0 d_e^0}=\\Bigl(\\frac{u_e^0}{1-u_e^0}\\Bigr)^{1/\\zeta}."></div>
              </li>
            </ul>
          `;
        }
        return `
          <ul class="bq-list deriv">
            <li>
              <strong>Disaggregated link clearing (<span data-math="S_e^D = S_e^S"></span>):</strong> recursive cargo demand meets multi-stop vessel supply on every leg:
              <div class="bq-eq-wrap"><div class="bq-eq boxed" data-display="true" data-math="${demPart} \\;=\\; ${supPart}"></div></div>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Two propagation channels</strong> operate inside vessel supply:
              <ul class="bq-sub">
                <li><strong class="c-amber">Fleet indivisibility (<span data-math="\\rho_h"></span>):</strong> longer detours tie up ship days and bid up shared charter rents across oceans.</li>
                <li><strong class="c-red">Rotation complementarity (<span data-math="\\mathcal{P}^S\\mathcal{Q}^S"></span>):</strong> disrupting one leg shrinks supply on sibling legs along the same rotation.</li>
              </ul>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong class="c-teal">Exact hat algebra (no rate data needed):</strong> observed slot loads <span data-math="u_e^0"></span> pin down baseline revenue shares &mdash; counterfactuals solve from schedules <span data-math="(d_e^0,u_e^0)"></span> alone.
            </li>
          </ul>
        `;
      },
      bindCopy: bindDetailBack,
    };
  }

  // Stepped 4-click Multi-Stop Vessel Supply & Equilibrium (Model 2/2)
  function makeV2SupplyStep({ key, label, start, end, print = false, stage = 4 }) {
    const loadDeriv =
      stage === 1
        ? `\\hiteal{\\textcolor{#007a72}{\\frac{\\partial R_{he}}{\\partial q_e}=u_{he}^{1-1/\\zeta}}}`
        : `\\textcolor{#007a72}{\\frac{\\partial R_{he}}{\\partial q_e}=u_{he}^{1-1/\\zeta}}`;
    const charterTerm =
      stage === 2
        ? `\\hired{\\underbrace{\\mathcal{Q}^S_{h,n_h}(q/\\rho_h)-1=\\bar\\Psi_h}_{\\text{unique charter rent }\\textcolor{#b22c2c}{\\rho_h(q)>0}}}`
        : `\\underbrace{\\mathcal{Q}^S_{h,n_h}(q/\\rho_h)-1=\\bar\\Psi_h}_{\\text{unique charter rent }\\textcolor{#b22c2c}{\\rho_h(q)>0}}`;

    const demPart =
      stage < 4
        ? `\\cdim{\\underbrace{\\frac{\\kappa_e^{-\\theta}}{v_e}\\,\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}_{\\text{cargo demand }(S_e^D)}}`
        : `\\hiblue{\\eqpart{demand}{\\underbrace{\\frac{\\kappa_e^{-\\theta}}{v_e}\\,\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}}_{\\text{cargo demand }(S_e^D)}}}`;
    const supPart =
      stage < 3
        ? `\\cdim{\\underbrace{\\sum_{h\\in\\mathcal{H}}\\widetilde\\Lambda_h\\,W_{he}\\,\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}\\,u_{he}^{1-1/\\zeta}}_{\\text{multi-stop vessel supply }(S_e^S)}}`
        : stage === 3
        ? `\\hired{\\eqpart{supply}{\\underbrace{\\sum_{h\\in\\mathcal{H}}\\widetilde\\Lambda_h\\,W_{he}\\,\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}\\,\\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}}_{\\text{multi-stop vessel supply }(S_e^S)}}}`
        : `\\eqpart{supply}{\\underbrace{\\sum_{h\\in\\mathcal{H}}\\widetilde\\Lambda_h\\,W_{he}\\,\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}\\,\\textcolor{#007a72}{u_{he}^{1-1/\\zeta}}}_{\\text{multi-stop vessel supply }(S_e^S)}}`;

    const explainHtml =
      stage === 3
        ? `<div class="eq-explain is-red" data-eq-readout
                data-desc-demand="<strong class='c-blue'>Recursive cargo demand:</strong> link cost <span data-math='\\kappa_e'></span> carries endogenous freight <span data-math='q_e/v_e'></span> and port congestion <span data-math='D_i D_j'></span> back into trade and routing."
                data-tone-demand=""
                data-desc-supply="<strong class='c-red'>Rotational vessel supply:</strong> Hotelling's lemma (<span data-math='K_h\\partial\\rho_h/\\partial q_e'></span>) couples sibling legs on a loop (<span data-math='\\mathcal{P}^S\\mathcal{Q}^S'></span>) and pools ships across oceans via <span data-math='\\rho_h'></span>."
                data-tone-supply="is-red">
            <strong class="c-red">1. Rotational supply gravity:</strong> Hotelling's lemma (<span data-math="K_h\\partial\\rho_h/\\partial q_e"></span>) couples sibling legs along a loop (<span data-math="\\mathcal{P}^S\\mathcal{Q}^S"></span>) and shares fleets via <span data-math="\\rho_h"></span>.
          </div>`
        : stage >= 4
        ? `<div class="eq-explain" data-eq-readout
                data-desc-demand="<strong class='c-blue'>Recursive cargo demand:</strong> link cost <span data-math='\\kappa_e'></span> carries endogenous freight <span data-math='q_e/v_e'></span> and port congestion <span data-math='D_i D_j'></span> back into trade and routing."
                data-tone-demand=""
                data-desc-supply="<strong class='c-red'>Rotational vessel supply:</strong> Hotelling's lemma (<span data-math='K_h\\partial\\rho_h/\\partial q_e'></span>) couples sibling legs on a loop (<span data-math='\\mathcal{P}^S\\mathcal{Q}^S'></span>) and pools ships across oceans via <span data-math='\\rho_h'></span>."
                data-tone-supply="is-red">
            <span class="eq-explain-hint">Hover or click either side</span>
            <strong class="c-blue">2. Symmetric clearing &amp; no rate data needed:</strong> inverting <span data-math="u_e^0"></span> gives exact hat algebra from observed schedules <span data-math="(d_e^0,u_e^0)"></span> alone.
          </div>`
        : "";

    return {
      key,
      slideId: "supply",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Model (2/2): Multi-stop vessel supply and equilibrium",
      label,
      start,
      end,
      print,
      copy: `
        <div data-eq-scope="supply">
          <ul class="bq-list deriv">
            <li>
              <strong>Fixed fleets (<span data-math="K_h"></span>) &amp; flexible loading (Fr&eacute;chet <span data-math="\\zeta>1"></span>):</strong> carriers pick closed loops <span data-math="r\\in\\mathcal{O}_h"></span> and slot loads <span data-math="u_e\\in[0,1]"></span> (empty slots save port handling <span data-math="\\delta_0\\rho_h d_e^0"></span>, keeping every backhaul <span data-math="q_e>0"></span> unique):
              <div class="bq-eq compact" data-display="true" data-math="R_{he}=\\bigl((\\delta_0\\rho_h d_e^0)^\\zeta+q_e^\\zeta\\bigr)^{1/\\zeta}, \\qquad u_{he}=\\frac{q_e^\\zeta}{R_{he}^\\zeta}, \\qquad ${loadDeriv}."></div>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Sequential closed loops (Gumbel <span data-math="\\varphi"></span>):</strong> setting <span data-math="W_{he}\\equiv a_{he}\\exp(\\varphi[R_{he}/\\rho_h-d_e])"></span> collapses combinatorial cycles into linear vessel access and balances arrivals = departures at every port:
              <div class="bq-eq compact" data-display="true" data-math="\\mathcal{P}^S_{h,i}=\\mathbf{1}\\{i=n_h\\}+\\sum_k M_{h,ki}\\mathcal{P}^S_{h,k}, \\quad \\mathcal{Q}^S_{h,j}=\\mathbf{1}\\{j=n_h\\}+\\sum_k M_{h,jk}\\mathcal{Q}^S_{h,k}, \\quad ${charterTerm}."></div>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong>Hotelling's lemma &amp; link clearing:</strong> differentiating <span data-math="\\rho_h(q)"></span> delivers rotational supply gravity clearing every directed leg (<span data-math="S_e^D=S_e^S"></span>):
              <div class="bq-eq-wrap"><div class="bq-eq boxed compact" data-display="true" data-math="${demPart} \\;=\\; ${supPart}"></div></div>
              ${explainHtml}
            </li>
          </ul>
        </div>
      `,
    };
  }

  function makeMech1Step({ key, label, start, end, print = true, revealed = 3 }) {
    function buildEq(ch) {
      const t1Raw = `\\underbrace{\\textcolor{#007a72}{\\text{Direct detour} - \\text{port relief}}}_{\\text{(1) fixed freight}}`;
      const t2Raw = `\\underbrace{\\textcolor{#3333b3}{\\text{Local freight}}}_{\\text{(2) local 1-leg}}`;
      const t3Raw = `\\underbrace{\\textcolor{#b45309}{\\text{Fleet ripples}} + \\textcolor{#b22c2c}{\\text{Loop delays}}}_{\\text{(3) shared fleets \\& loops}}`;
      const t1 = ch === 1 ? `\\hiteal{${t1Raw}}` : t1Raw;
      const t2 = ch === 2 ? `+\\; \\hiblue{${t2Raw}}` : ch > 2 ? `+\\; ${t2Raw}` : `\\cdim{+\\; ${t2Raw}}`;
      const t3 = ch === 3 ? `+\\; \\hired{${t3Raw}}` : `\\cdim{+\\; ${t3Raw}}`;
      return `\\text{Trade cost} \\;=\\; ${t1} \\;${t2} \\;${t3}`;
    }
    return {
      key,
      slideId: "mech1",
      layout: "exhibit",
      canvas: true,
      title: "Mechanism (1/2): local clearing vs. global ripples",
      label,
      start,
      end,
      print,
      defaultView: `m${revealed}`,
      viewsLabel: "Assumptions:",
      state: { mode: "mechanism_eq" },
      views: [
        {
          id: "m1",
          label: "1. Fixed freight (A&A)",
          accent: "teal",
          state: { mechStage: 1 },
          mapHeading: `<span class="map-kicker">One equilibrium diagram across modeling assumptions &middot; Step 1: Fixed ocean freight (dq = 0)</span>`,
        },
        {
          id: "m2",
          label: "2. Local 1-leg fleet",
          state: { mechStage: 2 },
          mapHeading: `<span class="map-kicker">One equilibrium diagram across modeling assumptions &middot; Step 2: Endogenous local fleet (ρₕ = 1)</span>`,
        },
        {
          id: "m3",
          label: "3. Shared fleets & loops",
          accent: "red",
          state: { mechStage: 3 },
          mapHeading: `<span class="map-kicker">One equilibrium diagram across modeling assumptions &middot; Step 3: Shared fleets &amp; multi-stop loops</span>`,
        },
      ],
      renderCopy: (st) => {
        const ch = st.mechStage || revealed;
        const bullet =
          ch === 1
            ? `<strong>Assumption 1 (fixed ocean freight, A&amp;A):</strong> only physical detours enter; lower volume eases port queues, capping losses <strong class="c-teal">below direct exposure (~0.6&times;)</strong>.`
            : ch === 2
            ? `<strong>Assumption 2 (local 1-leg fleet):</strong> detours raise freight locally (<span data-math="q_0\\to q_1"></span>), but insulated outside fleets keep losses <strong class="c-blue">below 1&times;</strong>.`
            : `<strong>Assumption 3 (shared fleets &amp; loops, FLW):</strong> inelastic demand and fixed global fleets turn <strong class="c-amber">fleet ripples</strong> &amp; <strong class="c-red">loops</strong> into <strong class="c-red">4–6&times;</strong> losses.`;
        return `
          <div class="exhibit-bottom">
            <div class="bq-eq compact" data-display="true" data-math="${buildEq(ch)}"></div>
            <ul class="bq-list tight">
              <li>${bullet}</li>
            </ul>
          </div>
        `;
      },
    };
  }

  // Stepped 5-click Mechanism (2/2): Prop. 2 term-by-term reveal!
  function makeMech2Step({ key, label, start, end, print = false, stage = 5 }) {
    const envPhi =
      stage === 1
        ? `\\hiblue{\\textcolor{#3333b3}{\\Xi^X_{m,e}}}\\,\\phi_{e,g} + \\textcolor{#3333b3}{\\mathcal{T}_{m,g}}, \\qquad \\phi_{e,g} = \\hiteal{\\textcolor{#007a72}{\\phi_{e,g}^{\\mathrm{PE}}} + \\textcolor{#b22c2c}{\\xi_e\\,\\partial_g\\log q_e} + \\textcolor{#007a72}{\\phi_{e,g}^{\\mathrm{cong}}}}`
        : `\\textcolor{#3333b3}{\\Xi^X_{m,e}}\\,\\phi_{e,g} + \\textcolor{#3333b3}{\\mathcal{T}_{m,g}}, \\qquad \\phi_{e,g} = \\textcolor{#007a72}{\\phi_{e,g}^{\\mathrm{PE}}} + \\textcolor{#b22c2c}{\\xi_e\\,\\partial_g\\log q_e} + \\textcolor{#007a72}{\\phi_{e,g}^{\\mathrm{cong}}}`;
    const capStat =
      stage === 2
        ? `\\hired{\\underbrace{\\Bigl(\\sum_{e'}\\Xi^X_{m,e'}\\xi_{e'}[J_S+J_D]^{-1}_{e'e}\\Bigr)}_{\\equiv\\,\\textcolor{#b22c2c}{\\Xi^S_{m,e}}\\text{ (capacity exposure)}}}`
        : `\\underbrace{\\Bigl(\\sum_{e'}\\Xi^X_{m,e'}\\xi_{e'}[J_S+J_D]^{-1}_{e'e}\\Bigr)}_{\\equiv\\,\\textcolor{#b22c2c}{\\Xi^S_{m,e}}\\text{ (capacity exposure)}}`;

    const p1 =
      stage === 3
        ? `\\hiteal{\\eqpart{direct}{\\underbrace{\\textcolor{#007a72}{S_{m,g}}}_{\\text{1. direct exposure }\\Xi^X}}}`
        : `\\eqpart{direct}{\\underbrace{\\textcolor{#007a72}{S_{m,g}}}_{\\text{1. direct exposure }\\Xi^X}}`;
    const p2 =
      stage < 4
        ? `\\cdim{+\\; \\underbrace{F_{m,g}^{\\mathrm{dir}}+F_{m,g}^{\\mathrm{pool}}+F_{m,g}^{\\mathrm{loop}}+C_{m,g}}_{\\text{2. shipping capacity }\\Xi^S\\text{ \\& port relief}}}`
        : stage === 4
        ? `+\\; \\hired{\\eqpart{cap}{\\underbrace{\\textcolor{#b22c2c}{F_{m,g}^{\\mathrm{dir}}+F_{m,g}^{\\mathrm{pool}}+F_{m,g}^{\\mathrm{loop}}}+\\textcolor{#007a72}{C_{m,g}}}_{\\text{2. shipping capacity }\\Xi^S\\text{ \\& port relief}}}}`
        : `+\\; \\eqpart{cap}{\\underbrace{\\textcolor{#b22c2c}{F_{m,g}^{\\mathrm{dir}}+F_{m,g}^{\\mathrm{pool}}+F_{m,g}^{\\mathrm{loop}}}+\\textcolor{#007a72}{C_{m,g}}}_{\\text{2. shipping capacity }\\Xi^S\\text{ \\& port relief}}}`;
    const p3 =
      stage < 5
        ? `\\cdim{+\\; \\underbrace{\\mathcal{T}_{m,g}}_{\\text{3. producer prices}}}`
        : `+\\; \\hiblue{\\eqpart{tot}{\\underbrace{\\textcolor{#3333b3}{\\mathcal{T}_{m,g}}}_{\\text{3. producer prices}}}}`;

    const propExplain =
      stage === 3
        ? `<div class="eq-explain is-teal" data-eq-readout
                data-desc-direct="<strong class='c-teal'>1. Direct sailing detour:</strong> baseline routed exposure <span data-math='\\Xi^X_{m,e}'></span> times physical detour — explains only <strong>~6%</strong> of China–U.S. welfare gaps alone."
                data-tone-direct="is-teal"
                data-desc-cap="<strong class='c-red'>2. Shipping capacity &amp; port relief:</strong> local, shared-pool, and loop freight surges weighted by <span data-math='\\Xi^S_{m,e}'></span> minus port congestion relief — lifts <span data-math='R^2'></span> to <strong>~77%</strong>."
                data-tone-cap="is-red"
                data-desc-tot="<strong class='c-blue'>3. Producer prices (terms of trade):</strong> general-equilibrium wage and factory-gate price shifts — completes the decomposition at <strong>~97%</strong> <span data-math='R^2'></span>."
                data-tone-tot="">
            <strong class="c-teal">Term 1 — Direct exposure:</strong> values physical detours at baseline routed traffic <span data-math="\\Xi^X_{m,e}"></span> — the fixed-freight benchmark (only <strong>6%</strong> of cross-lane gaps).
          </div>`
        : stage === 4
        ? `<div class="eq-explain is-red" data-eq-readout
                data-desc-direct="<strong class='c-teal'>1. Direct sailing detour:</strong> baseline routed exposure <span data-math='\\Xi^X_{m,e}'></span> times physical detour — explains only <strong>~6%</strong> of China–U.S. welfare gaps alone."
                data-tone-direct="is-teal"
                data-desc-cap="<strong class='c-red'>2. Shipping capacity &amp; port relief:</strong> local, shared-pool, and loop freight surges weighted by <span data-math='\\Xi^S_{m,e}'></span> minus port congestion relief — lifts <span data-math='R^2'></span> to <strong>~77%</strong>."
                data-tone-cap="is-red"
                data-desc-tot="<strong class='c-blue'>3. Producer prices (terms of trade):</strong> general-equilibrium wage and factory-gate price shifts — completes the decomposition at <strong>~97%</strong> <span data-math='R^2'></span>."
                data-tone-tot="">
            <strong class="c-red">Term 2 — Shipping capacity &amp; port relief:</strong> local, shared-fleet, and loop repricing (<span data-math="\\Xi^S_{m,e}"></span>) multiplies losses <strong>4–6&times;</strong> and reaches zero-exposure countries (<strong>77%</strong> <span data-math="R^2"></span>).
          </div>`
        : stage >= 5
        ? `<div class="eq-explain" data-eq-readout
                data-desc-direct="<strong class='c-teal'>1. Direct sailing detour:</strong> baseline routed exposure <span data-math='\\Xi^X_{m,e}'></span> times physical detour — explains only <strong>~6%</strong> of China–U.S. welfare gaps alone."
                data-tone-direct="is-teal"
                data-desc-cap="<strong class='c-red'>2. Shipping capacity &amp; port relief:</strong> local, shared-pool, and loop freight surges weighted by <span data-math='\\Xi^S_{m,e}'></span> minus port congestion relief — lifts <span data-math='R^2'></span> to <strong>~77%</strong>."
                data-tone-cap="is-red"
                data-desc-tot="<strong class='c-blue'>3. Producer prices (terms of trade):</strong> general-equilibrium wage and factory-gate price shifts — completes the decomposition at <strong>~97%</strong> <span data-math='R^2'></span>."
                data-tone-tot="">
            <span class="eq-explain-hint">Hover or click any term</span>
            <strong class="c-blue">Term 3 — Producer prices:</strong> general-equilibrium wage and terms-of-trade shifts complete the exact first-order decomposition (<strong>97%</strong> <span data-math="R^2"></span>).
          </div>`
        : "";

    return {
      key,
      slideId: "mech2",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Mechanism (2/2): deriving the first-order welfare decomposition",
      label,
      start,
      end,
      print,
      copy: `
        <div data-eq-scope="mech2">
          <ul class="bq-list deriv">
            <li>
              <strong>Step 1 — Shephard's routing envelope:</strong> first-order route switching drops out; baseline <strong>routed exposure</strong> <span data-math="\\Xi^X_{m,e}=\\sum_{d\\in\\mathcal{N}_m,o}X_{od}\\psi_{od,e}"></span> values every lane-cost shift:
              <div class="bq-eq" data-display="true" data-math="-E_m\\,\\partial_g\\log W_m \\;=\\; \\sum_e ${envPhi}."></div>
            </li>
            <li class="${stage < 2 ? "bq-dim" : ""}">
              <strong>Step 2 — Linearized freight clearing:</strong> clearing <span data-math="S_e^D=S_e^S"></span> across all lanes generalizes <span data-math="\\frac{\\Delta_D-\\Delta_S}{\\varepsilon_D+\\varepsilon_S}"></span> via supply &amp; demand Jacobians <span data-math="(J_S,J_D)"></span>:
              <div class="bq-eq" data-display="true" data-math="[J_S+J_D]\\,\\partial_g\\log q = \\Delta_D - \\Delta_S \\quad\\Longrightarrow\\quad \\sum_e \\Xi^X_{m,e}\\xi_e\\,\\partial_g\\log q_e = \\sum_e ${capStat}(\\Delta_{D,e}-\\Delta_{S,e})."></div>
              <ul class="bq-sub">
                <li>Even physically unexposed countries (<span data-math="\\Xi^X_{m,e}=0"></span>) carry positive <strong class="c-red">capacity exposure <span data-math="\\Xi^S_{m,e}"></span></strong> when shared fleets or loops connect to lane <span data-math="e"></span>.</li>
              </ul>
            </li>
            <li class="${stage < 3 ? "bq-dim" : ""}">
              <strong>Step 3 — Tripartite first-order welfare decomposition:</strong> substituting Step 2 into Step 1 yields:
              <div class="bq-eq-wrap"><div class="bq-eq boxed" data-display="true" data-math="-E_m\\,\\partial_g\\log W_m \\;=\\; ${p1} \\;${p2} \\;${p3}"></div></div>
              ${propExplain}
            </li>
          </ul>
        </div>
      `,
    };
  }

  function makeDiagStep({ key, label, start, end, print = true, revealed = 3 }) {
    const t1Raw = `\\underbrace{\\textcolor{#007a72}{S_{m,g}}}_{\\text{(a) Direct (6\\%)}}`;
    const t2Raw = `\\underbrace{\\textcolor{#b22c2c}{F^{\\mathrm{dir}}+F^{\\mathrm{pool}}+F^{\\mathrm{loop}}}+\\textcolor{#007a72}{C_{m,g}}}_{\\text{(b) + Shipping capacity (77\\%)}}`;
    const t3Raw = `\\underbrace{\\textcolor{#3333b3}{\\mathcal{T}_{m,g}}}_{\\text{(c) + GE prices (97\\%)}}`;
    const t1 = revealed === 1 ? `\\hiteal{${t1Raw}}` : t1Raw;
    const t2 = revealed === 2 ? `+ \\hired{${t2Raw}}` : revealed > 2 ? `+ ${t2Raw}` : `\\cdim{+ ${t2Raw}}`;
    const t3 = revealed === 3 ? `+ \\hiblue{${t3Raw}}` : `\\cdim{+ ${t3Raw}}`;
    const eqTex = `-E_m\\,\\partial_g\\log W_m = ${t1} ${t2} ${t3}`;
    const bulletTxt =
      revealed === 1
        ? `<strong>Step 1 (direct exposure alone):</strong> routed exposure <span data-math="S_{m,g}"></span> explains only <strong>6%</strong> of China–U.S. welfare gaps.`
        : revealed === 2
        ? `<strong>Step 2 (+ shipping capacity):</strong> adding endogenous freight, shared pools, loops, and port relief jumps <strong>R&sup2; to 77%</strong>.`
        : `<strong>What the model adds:</strong> direct exposure explains only <strong>6%</strong>; adding shipping supply lifts <strong>R&sup2; to 77%</strong>, and GE prices reach <strong>97%</strong>.`;
    return {
      key,
      slideId: "diagnostic",
      layout: "exhibit",
      canvas: true,
      title: "Welfare decomposition & diagnostic: exposure vs. welfare losses",
      label,
      start,
      end,
      print,
      state: { mode: "prop2_trio", revealed },
      mapHeading: `<span class="map-kicker">Perturbing international lanes (+10% length each; hover any dot for exact lane)</span>`,
      copy: `
        <div class="exhibit-bottom">
          <div class="bq-eq compact" data-display="true" data-math="${eqTex}"></div>
          <ul class="bq-list tight">
            <li>${bulletTxt}</li>
          </ul>
        </div>
      `,
    };
  }

  // Stepped 3-click Red Sea Validation Horse Race + live Monthly Event-Study backup views
  function makeV2RedSeaSummaryStep({ key, label, start, end, print = true, stepVal = 3 }) {
    return {
      key,
      slideId: "redsea_summary",
      layout: "exhibit",
      canvas: true,
      title: "Validation summary: rerouting, freight, and cargo",
      label,
      start,
      end,
      print,
      defaultView: `s${stepVal}`,
      viewsLabel: "View:",
      state: { mode: "redsea_horserace" },
      views: [
        { id: "s1", label: "1. Data",                 state: { mode: "redsea_horserace", stage: 1 }, mapHeading: `<span class="map-kicker">Micro DiD (Panjiva &amp; Census; hover bars for SE &amp; ACD J-test)</span>` },
        { id: "s2", label: "2. + Full model",         accent: "red",   state: { mode: "redsea_horserace", stage: 2 }, mapHeading: `<span class="map-kicker">Full multi-stop model matches Panjiva rerouting, Census freight &amp; cargo</span>` },
        { id: "s3", label: "3. + A&A (fixed qₑ)", accent: "teal", state: { mode: "redsea_horserace", stage: 3 }, mapHeading: `<span class="map-kicker">Full multi-stop GE vs. Fixed link freight (ACD J-tests)</span>` },
        { id: "ev_main", label: "Events: Suez & Freight", accent: "amber", backup: true, state: { mode: "redsea_events", revealed: 2, evPair: "main" }, mapHeading: `<span class="map-kicker">Monthly event studies by pre-crisis Suez exposure (hover any month for 95% CI)</span>` },
        { id: "ev_cape", label: "Events: Cape & TEU",     accent: "teal",  backup: true, state: { mode: "redsea_events", revealed: 2, evPair: "backup" }, mapHeading: `<span class="map-kicker">Monthly event studies: Cape of Good Hope share &amp; matched Panjiva TEU</span>` },
      ],
      renderCopy: (st) => {
        if (st.mode === "redsea_events") {
          return `
            <div class="exhibit-bottom">
              <ul class="bq-list tight">
                <li><strong>Cargo rerouting (Panjiva):</strong> flat pre-trends, sharp Suez collapse and Cape surge; <strong>fixed freight is rejected</strong>.</li>
                <li><strong>Freight rates (Census):</strong> passes <strong>Ad&atilde;o–Costinot–Donaldson (2025) <em>J</em>-tests</strong>; after 2024 fleet deliveries, only <strong>multi-stop GE</strong> stays positive.</li>
              </ul>
            </div>
          `;
        }
        const step = st.stage || stepVal;
        return `
          <div class="exhibit-bottom">
            <div class="bq-eq compact" data-display="true" data-math="y_{ct}^{s,k} = \\gamma_c^{s,k} + \\Lambda_{ct}^{s,k} + \\textcolor{#3333b3}{\\pi_k^s}\\,Z_c^0\\,\\operatorname{Post}_t + u_{ct}^{s,k}"></div>
            <ul class="bq-list tight">
              <li class="${step < 2 ? "bq-dim" : ""}"><strong>Full multi-stop model:</strong> matches rerouting, freight &amp; cargo (<strong>passes ACD <em>J</em>-tests</strong>) + off-Suez spillovers (<strong>~5%+</strong>, <code>A37</code>).</li>
              <li class="${step < 3 ? "bq-dim" : ""}"><strong>Fixed link freight (A&amp;A):</strong> predicts <strong>0</strong> freight response &amp; half the rerouting &mdash; <strong>formally rejected</strong>.</li>
            </ul>
          </div>
        `;
      },
    };
  }

  // Unified Route-Level Spread + live Country Welfare 4-Rung Ladder view
  function makeV2RouteSpreadStep({ key, label, start, end, print = true, scenVal = "hex_31929", rungVal = "flw_full_ge", metricVal = "q" }) {
    const lpToPct = (lp) => (Math.exp(lp / 100) - 1) * 100;
    const METRIC_META = {
      q: {
        title: "Freight change Δqₑ (%)",
        short: "Freight Δqₑ (%)",
        dec: 0,
        legend: `
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-neutral);opacity:.55"></i>0% (insulated)</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-q2)"></i>+3–20%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-q3)"></i>+20–50%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-q4)"></i>+50–110%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-q5);height:3.5px"></i>+110–215%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-q6);height:4px"></i>&gt;+215%</span>
        `,
      },
      k: {
        title: "Trade cost change Δκₑ (%)",
        short: "Trade cost Δκₑ (%)",
        dec: 1,
        legend: `
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-k0)"></i>&lt;−0.5% (relief)</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-neutral);opacity:.55"></i>0%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-k2)"></i>+0.4–1.2%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-k3)"></i>+1.2–3.0%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-k4)"></i>+3.0–7.3%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-k5);height:4px"></i>&gt;+7.3%</span>
        `,
      },
      x: {
        title: "Cargo flow shift ΔΞₑ (%)",
        short: "Cargo flow ΔΞₑ (%)",
        dec: 0,
        legend: `
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-x0);height:3.5px"></i>&lt;−22%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-x1)"></i>−22 to −8%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-x2)"></i>−8 to −2%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-neutral);opacity:.55"></i>±2%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-x4)"></i>+2–11%</span>
          <span class="legend-item"><i class="legend-line" style="background:var(--sp-x5);height:3.5px"></i>&gt;+11% (rerouted)</span>
        `,
      },
      w: {
        title: "Country welfare loss (EV, % GDP)",
        short: "Country welfare (EV)",
        dec: 1,
        legend: `
          <span class="legend-item"><i class="legend-swatch" style="background:#d5f0ed"></i>Gain</span>
          <span class="legend-item"><i class="legend-swatch" style="background:#fee2e2"></i>0.1–0.25 pp</span>
          <span class="legend-item"><i class="legend-swatch" style="background:#fca5a5"></i>0.25–0.55</span>
          <span class="legend-item"><i class="legend-swatch" style="background:#ef4444"></i>0.55–1.0</span>
          <span class="legend-item"><i class="legend-swatch" style="background:#b91c1c"></i>1.0–1.8</span>
          <span class="legend-item"><i class="legend-swatch" style="background:#7f1d1d"></i>&gt;1.8 pp</span>
        `,
      },
    };

    return {
      key,
      slideId: "route_spread_live",
      layout: "split",
      canvas: true,
      title: "Global spread across routes: 4 chokepoints × 4 models",
      label,
      start,
      end,
      print,
      defaultView: metricVal,
      viewsLabel: "Layer:",
      resetInteractive: { scenario: scenVal, rung: rungVal, spreadMetric: metricVal },
      state: { mode: "route_spread" },
      views: [
        { id: "q", label: "Freight Δqₑ",      accent: "red",   state: { mode: "route_spread", spreadMetric: "q" } },
        { id: "k", label: "Cost Δκₑ",         accent: "amber", backup: true, state: { mode: "route_spread", spreadMetric: "k" } },
        { id: "x", label: "Cargo ΔΞₑ",        accent: "teal",  backup: true, state: { mode: "route_spread", spreadMetric: "x" } },
        { id: "w", label: "Country welfare",  accent: "red",   backup: true, state: { mode: "welfare_choropleth", spreadMetric: "w" } },
      ],
      renderMapHeading: (st) => {
        const scenObj = SCENARIOS.find((s) => s.key === (st.scenario || scenVal)) || SCENARIOS[0];
        const rungObj = RUNGS.find((r) => r.key === (st.rung || rungVal)) || RUNGS[3];
        if (st.mode === "welfare_choropleth") {
          return `<span class="map-kicker">${scenObj.label} closure &middot; ${rungObj.label}</span><span class="map-meta">Hover countries · 4-rung welfare map</span>`;
        }
        const mm = METRIC_META[st.spreadMetric || metricVal] || METRIC_META.q;
        return `<span class="map-kicker">${scenObj.label} &middot; ${rungObj.label} &middot; ${mm.short}</span><span class="map-meta">Hover routes · % change</span>`;
      },
      renderLegend: (st) => {
        const keyM = st.mode === "welfare_choropleth" ? "w" : (st.spreadMetric || metricVal);
        return (METRIC_META[keyM] || METRIC_META.q).legend;
      },
      renderCopy: (st) => {
        const scen = st.scenario || scenVal;
        const activeRung = st.rung || rungVal;
        if (st.mode === "welfare_choropleth") {
          const data = window.SHIPPING_DATA;
          const info = (data && data.ladder_summary && data.ladder_summary[scen]) || null;
          if (!info) return "";
          const maxRatio = Math.max(...RUNGS.map((r) => info.rungs[r.key].ratio_to_direct), 6.2);
          const mAct = info.rungs[activeRung];
          const barsHtml = RUNGS.map((r) => {
            const m = info.rungs[r.key];
            const pct = Math.min(100, (m.ratio_to_direct / maxRatio) * 100).toFixed(1);
            const isAct = r.key === activeRung;
            return `
              <div class="tufte-row ${isAct ? "is-active" : ""}" data-rung="${r.key}">
                <span>${r.label}</span>
                <div class="tufte-track"><div class="tufte-fill" style="width:${pct}%;background:${r.color}"></div></div>
                <span class="tufte-val" style="color:${r.color}">${m.ratio_to_direct.toFixed(2)}&times; ($${Math.round(m.world_ev_loss_bn).toLocaleString()}B)</span>
              </div>
            `;
          }).join("");
          return `
            <ul class="bq-list split-scale" style="margin-bottom:6px">
              <li><strong>Certified 4-rung welfare ladder:</strong> fixed freight understates global losses (<strong>4–6&times;</strong>) and third-country spillovers across every major chokepoint.</li>
            </ul>
            <div class="tufte-panel">
              <div class="tufte-panel-title">${info.name}: Welfare loss / direct exposure</div>
              ${barsHtml}
            </div>
            <ul class="bq-list split-scale" style="margin-top:16px">
              <li><strong>Global incidence:</strong> <strong class="c-red">$${Math.round(mAct.world_ev_loss_bn).toLocaleString()}B</strong> total loss (<strong class="c-blue">${mAct.ratio_to_direct.toFixed(2)}&times;</strong> direct); <strong class="c-amber">${mAct.outside_top10_pct.toFixed(0)}%</strong> falls outside top-10 economies.</li>
            </ul>
          `;
        }

        const rs = window.ROUTE_SPREAD;
        const metric = st.spreadMetric || metricVal;
        const mm = METRIC_META[metric] || METRIC_META.q;
        const sObj = rs && rs.scenarios && rs.scenarios[scen];
        const rObj = sObj && sObj.rungs && sObj.rungs[activeRung];
        if (!sObj || !rObj) return "";

        const stInfo = rObj.stats;
        const rungObj = RUNGS.find((r) => r.key === activeRung) || RUNGS[3];
        const order = rs.corridor_order || [];

        let maxAbs = metric === "q" ? 100 : metric === "k" ? 5.0 : 25;
        RUNGS.forEach((rg) => {
          const ro = sObj.rungs[rg.key];
          if (!ro) return;
          order.forEach((ck) => {
            const c = ro.corridors[ck];
            if (c) maxAbs = Math.max(maxAbs, Math.abs(lpToPct(c[metric] || 0)));
          });
        });

        const barsHtml = order.map((ck, idx) => {
          const c = rObj.corridors[ck];
          if (!c) return "";
          const rawLp = c[metric] || 0;
          const valPct = lpToPct(rawLp);
          const pct = Math.min(100, (Math.abs(valPct) / maxAbs) * 100).toFixed(1);
          const sign = valPct > 0.05 ? "+" : valPct < -0.05 ? "−" : "";
          const col =
            idx === 0
              ? (valPct < 0 ? "var(--bq-teal)" : rungObj.color)
              : metric === "x"
              ? (valPct >= 0 ? "var(--bq-blue)" : "var(--bq-red)")
              : valPct < -0.15
              ? "var(--bq-teal)"
              : Math.abs(rawLp) < (metric === "k" ? 0.25 : 2.0)
              ? "var(--bq-muted)"
              : rungObj.color;
          return `
            <div class="tufte-row ${idx === 0 ? "is-active" : ""}">
              <span>${c.label}</span>
              <div class="tufte-track"><div class="tufte-fill" style="width:${pct}%;background:${col}"></div></div>
              <span class="tufte-val" style="color:${col}">${sign}${Math.abs(valPct).toFixed(mm.dec)}%</span>
            </div>
          `;
        }).join("");

        const blurb =
          activeRung === "fixed_freight_cong"
            ? `<strong>Fixed freight (A&amp;A):</strong> <span class="c-teal">freight does not respond</span>; only direct detours &amp; port relief shift trade costs.`
            : activeRung === "single_leg_local"
            ? `<strong>Local 1-leg fleet:</strong> freight jumps <em>strictly locally</em> on shocked routes; unexposed oceans stay flat.`
            : activeRung === "single_leg_shared"
            ? `<strong>+ Shared global fleets:</strong> higher ship-day rentals transmit freight hikes across <strong>unexposed oceans</strong>.`
            : `<strong>+ Multi-stop loops (FLW):</strong> loop delays amplify rentals, pushing freight higher across <strong>virtually all world shipping</strong>.`;

        const fmtPct = (v) => `${v > 0.05 ? "+" : v < -0.05 ? "−" : ""}${Math.abs(v).toFixed(0)}%`;
        const dirPct = lpToPct(stInfo.direct_q_lp);
        const unPct = lpToPct(stInfo.unexposed_q_lp);
        const rhoPct = stInfo.mean_rho_pct != null ? stInfo.mean_rho_pct : lpToPct(stInfo.mean_rho_lp);
        const unCls = stInfo.unexposed_q_lp >= 65 ? "c-red" : stInfo.unexposed_q_lp >= 10 ? "c-amber" : "c-teal";
        return `
          <ul class="bq-list split-scale compact" style="margin-bottom:6px">
            <li>${blurb}</li>
          </ul>
          <div class="tufte-panel compact">
            <div class="tufte-panel-title">${sObj.name}: ${mm.title}</div>
            ${barsHtml}
          </div>
          <ul class="bq-list split-scale compact" style="margin-top:14px">
            <li><strong>Spread:</strong> shocked routes <strong class="c-red">${fmtPct(dirPct)}</strong>, unexposed oceans <strong class="${unCls}">${fmtPct(unPct)}</strong>, fleet rental <span class="c-blue" data-math="\\Delta\\rho_h"></span> <strong class="c-blue">${fmtPct(rhoPct)}</strong>.</li>
            <li><strong>Takeaway:</strong> indivisible fleets turn localized chokepoint detours into <strong>synchronized global freight hikes</strong>.</li>
          </ul>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-rung]").forEach((row) => {
          row.onclick = () => updateInteractive({ rung: row.dataset.rung });
        });
      },
      renderControls: (st) => {
        const curScen = st.scenario || scenVal;
        const curRung = st.rung || rungVal;
        const scenBtns = SCENARIOS.map(
          (s) => `<button class="ctrl-btn ${curScen === s.key ? "active" : ""}" data-scen="${s.key}">${s.label}</button>`
        ).join("");
        const rungBtns = RUNGS.map((r, i) => {
          const cls = i === 0 ? "is-teal" : i === 2 ? "is-amber" : i === 3 ? "is-red" : "";
          const shortLbl = i === 0 ? "1. Fixed q" : i === 1 ? "2. Local" : i === 2 ? "3. Shared" : "4. Loops";
          return `<button class="ctrl-btn ${curRung === r.key ? "active " + cls : ""}" data-rung-btn="${r.key}">${shortLbl}</button>`;
        }).join("");
        return `
          <div class="ctrl-card"><span class="ctrl-label">Chokepoint:</span><span class="ctrl-group">${scenBtns}</span></div>
          <div class="ctrl-card"><span class="ctrl-label">Model:</span><span class="ctrl-group">${rungBtns}</span></div>
        `;
      },
      bindControls: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-scen]").forEach((b) => {
          b.onclick = () => updateInteractive({ scenario: b.dataset.scen });
        });
        root.querySelectorAll("[data-rung-btn]").forEach((b) => {
          b.onclick = () => updateInteractive({ rung: b.dataset.rungBtn });
        });
      },
    };
  }

  function makeCounterblockadeStep({ key, label, start, end, print = true, viewVal = "sunda", showBypasses = true }) {
    return {
      key,
      slideId: "counterblockade",
      layout: "exhibit",
      canvas: true,
      title: "Combinations of straits activate dormant chokepoints",
      label,
      start,
      end,
      print,
      defaultView: viewVal,
      viewsLabel: "Analysis:",
      state: { mode: "taiwan_counter_hybrid", showBypasses },
      views: [
        {
          id: "frontier",
          label: "Coalition frontier",
          state: { cbView: "frontier", showBypasses: false },
          mapHeading: `<span class="map-kicker">All 8-strait counterblockade coalitions (hover any coalition for country welfare)</span>`,
        },
        {
          id: "sunda",
          label: "Sunda (~8×) waterfall",
          accent: "amber",
          backup: true,
          state: { cbView: "sunda", showBypasses: true },
          mapHeading: `<span class="map-kicker">Taiwan + Malacca counterblockade activates dormant Sunda Strait (~8× standalone)</span>`,
        },
      ],
      renderCopy: (st) => {
        const isSunda = (st.cbView || viewVal) === "sunda";
        return `
          <div class="exhibit-bottom">
            <ul class="bq-list tight">
              <li><strong>Malacca flips China:</strong> adding Malacca turns China's welfare negative across nearly every coalition.</li>
              <li class="${isSunda ? "" : "bq-dim"}"><strong>Dormant straits activate:</strong> <strong>Sunda</strong> jumps <strong>~8&times;</strong> once Malacca closes (fleet loops + terms of trade).</li>
            </ul>
          </div>
        `;
      },
    };
  }

  // Stepped Conclusion (4 clicks — 1 bullet per click!)
  function makeConclusionStep({ key, label, start, end, print = false, stage = 4 }) {
    return {
      key,
      slideId: "conclusion",
      layout: "prose",
      canvas: false,
      title: "Conclusion",
      label,
      start,
      end,
      print,
      copy: `
        <ul class="bq-list">
          <li><strong>Geography, indivisibility &amp; complementarity:</strong> missing bypasses and indivisible fleets on closed rotations multiply and spread losses worldwide.</li>
          <li class="${stage < 2 ? "bq-dim" : ""}"><strong>Spillovers &amp; compounding:</strong> connected third-country hubs lose heavily; joint closures activate dormant straits (Sunda ~8&times;).</li>
          <li class="${stage < 3 ? "bq-dim" : ""}"><strong>Exposure is not vulnerability:</strong> it depends on alternatives for <strong>both cargo and ships</strong>.</li>
          <li class="${stage < 4 ? "bq-dim" : ""}"><strong>Next steps:</strong> long-run shipbuilding and strategic attack–defense on networks.</li>
        </ul>
      `,
    };
  }

  window.DECK_STEPS = [
    // =======================================================================
    // 0. INTRODUCTION & POSITIONING (Slides 0–3 · 0:00 – 3:40 · 10 clicks)
    // =======================================================================
    {
      key: "1",
      slideId: "title",
      layout: "title",
      canvas: false,
      title: "Maritime Vulnerabilities and Geopolitical Disruptions in Global Shipping",
      start: 0,
      end: 25,
      copy: `
        <h1 class="bq-title-main">Maritime Vulnerabilities and<br>Geopolitical Disruptions in Global Shipping</h1>
        <div class="bq-title-authors">
          <div>
            <div class="bq-author-name">Simon Fuchs</div>
            <div class="bq-author-affil">FRB Atlanta &amp; Monash</div>
          </div>
          <div>
            <div class="bq-author-name">Fernando Leibovici</div>
            <div class="bq-author-affil">FRB Dallas &amp; SMU</div>
          </div>
          <div>
            <div class="bq-author-name">Woan Foong Wong</div>
            <div class="bq-author-affil">University of Oregon</div>
          </div>
        </div>
        <div class="bq-title-venue">GEA 2026 Annual Conference · WZB Berlin · December 21, 2026</div>
        <div class="bq-title-footnote">
          Views are those of the authors and do not necessarily reflect those of the Federal Reserve Bank of Atlanta, the Federal Reserve Bank of Dallas, or the Federal Reserve System.
        </div>
      `,
    },

    makeQuestionStep({ key: "2/motivation", label: "1. Global chokepoints",     start: 25, end: 36, print: false, stage: 1 }),
    makeQuestionStep({ key: "2/blindspot",  label: "2. Standard view",          start: 36, end: 47, print: false, stage: 2 }),
    makeQuestionStep({ key: "2/mechanism",  label: "3. Demand & supply",        start: 47, end: 66, print: false, stage: 3 }),
    makeQuestionStep({ key: "2/questions",  label: "4. Two questions",          start: 66, end: 85, print: true,  stage: 4 }),

    makePaperStep({ key: "3/paper-1", label: "1. Schedules & facts",   start: 85,  end: 103, print: false, stage: 1 }),
    makePaperStep({ key: "3/paper-2", label: "2. Multi-stop GE model", start: 103, end: 123, print: false, stage: 2 }),
    makePaperStep({ key: "3/paper-3", label: "3. Red Sea validation",  start: 123, end: 143, print: false, stage: 3 }),
    makePaperStep({ key: "3/paper",   label: "4. Counterfactuals",     start: 143, end: 165, print: true,  stage: 4 }),

    // =======================================================================
    // 1. FRAMEWORK & 4 STYLIZED FACTS (Agenda + Slides 3–8 · 19 clicks)
    // =======================================================================
    {
      key: "5/agenda",
      slideId: "agenda1",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Agenda · 1. Framework & Facts",
      start: 220,
      end: 225,
      print: true,
      copy: agendaHtml(1),
    },

    makeFrameworkStep({ key: "5/framework-setup", label: "Framework · 1. Exogenous start",   start: 225, end: 235, print: false, stage: 1 }),
    makeFrameworkStep({ key: "5/framework-exp",   label: "Framework · 2. Routed exposure",   start: 235, end: 246, print: false, stage: 2 }),
    makeFrameworkStep({ key: "5/framework-eq",    label: "Framework · 3. Exogenous detour",  start: 246, end: 257, print: false, stage: 3 }),
    makeFrameworkStep({ key: "5/framework-endog", label: "Framework · 4. Endog. freight",    start: 257, end: 270, print: false, stage: 4 }),
    makeFrameworkStep({ key: "5/framework-tot",   label: "Framework · 5. Producer prices",   start: 270, end: 280, print: false, stage: 5 }),
    makeFrameworkStep({ key: "5/framework",       label: "Framework · 6. Data roadmap",      start: 280, end: 290, print: true,  stage: 6 }),

    {
      key: "6/rotations",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "1. Global liner network",
      start: 285,
      end: 300,
      print: true,
      resetInteractive: { hubFocus: "grid", rotIdx: 0, portFocus: null },
      viewsLabel: "Layer:",
      state: { mode: "global_network" },
      views: [
        {
          id: "slots",
          label: "TEU slots",
          state: { netView: "slots" },
          mapHeading: `<span class="map-kicker">Global liner network &middot; 1,606 scheduled services</span><span class="map-meta">Dot density &prop; TEU slots &middot; click port</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#157a4c;border-radius:50%"></i>Ports</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Ships (&prop; TEU slots)</span><span class="legend-item"><i class="legend-line" style="background:#64748b;opacity:.45"></i>Feeder</span><span class="legend-item"><i class="legend-line" style="background:#3b42c4"></i>Regional</span><span class="legend-item"><i class="legend-line" style="background:#1e1f85;height:4px"></i>Trunk</span>`,
        },
        {
          id: "freq",
          label: "Frequency",
          accent: "teal",
          backup: true,
          state: { netView: "freq" },
          mapHeading: `<span class="map-kicker">Annual sailing frequency across all 1,606 services (82,772 sailings/yr)</span><span class="map-meta">1 dot &approx; 230 sailings/yr</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#0d9488;border-radius:50%"></i>1 dot &approx; 230 sailings/yr</span><span class="legend-item"><i class="legend-line" style="background:#5eead4"></i>Low</span><span class="legend-item"><i class="legend-line" style="background:#0d9488"></i>Medium</span><span class="legend-item"><i class="legend-line" style="background:#115e59;height:4px"></i>High frequency</span>`,
        },
        {
          id: "ships",
          label: "Active ships",
          accent: "red",
          backup: true,
          state: { netView: "ships" },
          mapHeading: `<span class="map-kicker">Active global containership fleet (5,246 ships across 1,606 loops)</span><span class="map-meta">1 dot = 15 active ships</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#b91c1c;border-radius:50%"></i>1 dot = 15 active ships</span><span class="legend-item"><i class="legend-line" style="background:#fdba74"></i>Light</span><span class="legend-item"><i class="legend-line" style="background:#dc2626"></i>Medium</span><span class="legend-item"><i class="legend-line" style="background:#7f1d1d;height:4px"></i>Dense fleet</span>`,
        },
        {
          id: "hubs",
          label: "Hub maps",
          accent: "amber",
          backup: true,
          state: { netView: "hubs" },
          renderMapHeading: (st) => {
            const rm = window.REAL_MARITIME;
            const hf = st.hubFocus || "grid";
            if (hf === "grid") {
              return `<span class="map-kicker">Hub rotation portfolios &middot; Singapore, Rotterdam, Busan &amp; Balboa</span><span class="map-meta">Click any globe or hub chip below</span>`;
            }
            const h = rm && rm.hubs && rm.hubs.find((x) => x.id === hf);
            if (!h) {
              return `<span class="map-kicker">Seven global mega-hubs &middot; multi-stop loop reach</span><span class="map-meta">Click any hub for its rotation map</span>`;
            }
            return `<span class="map-kicker">Hub map: ${h.name} (${h.services} services &middot; ${h.vessels.toLocaleString()} ships)</span><span class="map-meta">${h.reach_pct}% of world slots &middot; 1 dot &approx; 12 ships</span>`;
          },
          renderLegend: (st) => {
            const hf = st.hubFocus || "grid";
            if (hf === "grid") {
              return `<span class="legend-item">All legs &amp; ports on loops calling at each hub</span><span class="legend-item">Moving dots &prop; hub fleet</span>`;
            }
            return `<span class="legend-item"><i class="legend-line" style="background:#b22c2c;height:3.5px"></i>Direct hub spokes</span><span class="legend-item"><i class="legend-line" style="background:#007a72"></i>Multi-stop loop reach</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Ships (&prop; hub fleet)</span>`;
          },
        },
        {
          id: "rotations",
          label: "Top 12 loops",
          backup: true,
          state: { netView: "rotations" },
          mapHeading: `<span class="map-kicker">Top 12 global mega-container trunk rotations</span><span class="map-meta">Exact active vessel count per loop</span>`,
          legend: `<span class="legend-item"><i class="legend-line" style="background:#b22c2c;height:3.5px"></i>Selected rotation</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>1 dot = 1 real ship on loop</span>`,
        },
      ],
      renderCopy: (st) => {
        const nv = st.netView || "slots";
        const rm = window.REAL_MARITIME;
        if (nv === "hubs") {
          const hubs = (rm && rm.hubs ? rm.hubs.slice() : []).sort((a, b) => b.reach_pct - a.reach_pct).slice(0, 6);
          const hubBars = hubs.map((h, i) => `
            <div class="tufte-row ${st.hubFocus === h.id ? "is-active" : ""}" data-hub-jump="${h.id}">
              <span>${h.name}</span>
              <div class="tufte-track"><div class="tufte-fill" style="width:${Math.min(100, h.reach_pct).toFixed(1)}%;background:${i < 2 ? "var(--bq-red)" : "var(--bq-teal)"}"></div></div>
              <span class="tufte-val" style="color:${i < 2 ? "var(--bq-red)" : "var(--bq-teal)"}">${Math.round(h.reach_pct)}% (${h.vessels.toLocaleString()})</span>
            </div>
          `).join("");
          return `
            <ul class="bq-list split-scale">
              <li><strong>Mega-hub reach:</strong> loops calling at <strong>Shanghai</strong> and <strong>Singapore</strong> span over half of world container slots.</li>
              <li>Click any hub below or on the map to isolate its direct spokes and multi-stop reach.</li>
            </ul>
            <div class="tufte-panel compact">
              <div class="tufte-panel-title">Share of world TEU slots on hub loops (active ships)</div>
              ${hubBars}
            </div>
          `;
        }
        const sh = rm && rm.service_hist;
        let histHtml = "";
        if (sh) {
          const isFreq = nv === "freq";
          const isShips = nv === "ships" || nv === "rotations";
          const bins = isFreq ? sh.freq_bins : isShips ? sh.vessel_bins : sh.calls_bins;
          if (bins && bins.length) {
            const total = bins.reduce((acc, b) => acc + b[1], 0) || sh.n_services || 1606;
            const pcts = bins.map((b) => (b[1] / total) * 100);
            const maxP = Math.max(...pcts, 1);
            const hTitle = isFreq
              ? "Sailing frequency &middot; 83% weekly"
              : isShips
              ? "Ships / rotation &middot; 5,246 active"
              : "Port calls / loop &middot; 87% multi-stop";
            const hiCol = isFreq ? "var(--bq-teal)" : isShips ? "var(--bq-red)" : "var(--bq-blue)";
            const colsHtml = bins
              .map((b, i) => {
                const pct = pcts[i];
                const hPx = Math.max(3, (pct / maxP) * 86);
                const hi = isFreq ? i === 2 : isShips ? i >= 3 : i >= 1;
                const pctTxt = pct < 0.5 ? "&lt;1%" : `${Math.round(pct)}%`;
                const barCol = hi ? hiCol : "var(--bq-muted)";
                const barOp = hi ? "0.92" : "0.42";
                return `
                  <div class="tufte-hist-col ${hi ? "is-hi" : ""}">
                    <div class="tufte-hist-bar-area">
                      <span class="tufte-hist-pct">${pctTxt}</span>
                      <div class="tufte-hist-bar" style="height:${hPx.toFixed(1)}px;background:${barCol};opacity:${barOp}"></div>
                    </div>
                    <span class="tufte-hist-lbl">${b[0]}</span>
                  </div>
                `;
              })
              .join("");
            histHtml = `
              <div class="tufte-panel">
                <div class="tufte-panel-title">${hTitle}</div>
                <div class="tufte-panel-sub">Share of 1,606 liner services (%)</div>
                <div class="tufte-hist" style="grid-template-columns:repeat(${bins.length},1fr)">
                  ${colsHtml}
                </div>
              </div>
            `;
          }
        }
        return `
          <ul class="bq-list split-scale">
            <li><strong>Ship schedules &amp; trade:</strong> <strong>1,606 liner services</strong>, <strong>5,246 ships</strong>, and <strong>768 ports</strong> matched to <strong>$5.8T</strong> in BACI (2023) container trade.</li>
            <li><strong>Multi-stop rotations:</strong> <strong>83%</strong> sail weekly on closed loops (mean <strong>6.4 stops</strong>; <strong>87%</strong> multi-stop).</li>
            <li><strong>Hub reach:</strong> <strong>Shanghai (66%)</strong> &amp; <strong>Singapore (59%)</strong> sit on loops spanning over half of world container slots.</li>
          </ul>
          ${histHtml}
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-hub-jump]").forEach((row) => {
          row.onclick = () => updateInteractive({ hubFocus: row.dataset.hubJump });
        });
      },
    },
    {
      key: "6/irina",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "2. MSC Irina rotation",
      start: 300,
      end: 325,
      print: false,
      state: { mode: "irina_rotation" },
      mapHeading: `<span class="map-kicker">Actual rotation: Premier Alliance/MSC MD5/Jade (13-leg closed loop)</span><span class="map-meta">17 ships · ~2-month round trip</span>`,
      legend: `<span class="legend-item"><i class="legend-line" style="background:#0091ad;height:3.5px"></i>MSC Irina / MD5 loop</span><span class="legend-item"><i class="legend-swatch" style="background:#0f766e;border-radius:50%"></i>Numbered port call</span><span class="legend-item"><i class="legend-line" style="background:#94a3b8;opacity:.5"></i>Other liner services</span>`,
      copy: `
        <ul class="bq-list split-scale">
          <li><strong><em>MSC Irina</em> (MD5/Jade):</strong> <strong>13-leg closed rotation</strong> linking East Asia, Singapore, Suez, and Mediterranean hubs (<strong>17 ships</strong>, <strong>~2-month</strong> round trip).</li>
          <li><strong>Cross-leg complementarity:</strong> delaying one strait ties up the entire <strong>17-ship loop</strong> and tightens slots at every other port.</li>
          <li><strong>Global ocean graph:</strong> aggregating all <strong>1,606 loops</strong> builds our directed port-to-port shipping network.</li>
        </ul>
      `,
    },
    {
      key: "6/flows",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "3. Chokepoint traffic",
      start: 325,
      end: 355,
      resetInteractive: { hubFocus: "grid", portFocus: null },
      viewsLabel: "Layer:",
      state: { mode: "chokepoint_flows" },
      views: [
        {
          id: "chokepoints",
          label: "Chokepoints",
          accent: "red",
          state: { mode: "chokepoint_flows", flowView: "chokepoints" },
          mapHeading: `<span class="map-kicker">Two-thirds of container traffic crosses eight chokepoints</span><span class="map-meta">Dot density &prop; $ &middot; hover straits</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Major chokepoint (routed $)</span><span class="legend-item"><i class="legend-line" style="background:#142473;height:4px"></i>High-value trade lanes</span>`,
        },
        {
          id: "hubs",
          label: "Major hubs",
          accent: "amber",
          backup: true,
          state: { mode: "chokepoint_flows", flowView: "hubs" },
          mapHeading: `<span class="map-kicker">Routed container trade at seven major global hubs</span><span class="map-meta">Click any hub to inspect its rotation map</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#b45309;border-radius:50%"></i>Mega-hub port (routed $)</span><span class="legend-item"><i class="legend-line" style="background:#142473;height:4px"></i>High-value trade lanes</span>`,
        },
        {
          id: "slots",
          label: "Global slots",
          backup: true,
          state: { mode: "global_network", netView: "slots" },
          mapHeading: `<span class="map-kicker">Global liner network &middot; 1,606 scheduled services</span><span class="map-meta">Dot density &prop; TEU slots &middot; click port</span>`,
          legend: `<span class="legend-item"><i class="legend-swatch" style="background:#157a4c;border-radius:50%"></i>Ports</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Ships (&prop; TEU slots)</span><span class="legend-item"><i class="legend-line" style="background:#64748b;opacity:.45"></i>Feeder</span><span class="legend-item"><i class="legend-line" style="background:#3b42c4"></i>Regional</span><span class="legend-item"><i class="legend-line" style="background:#1e1f85;height:4px"></i>Trunk</span>`,
        },
        {
          id: "hub_reach",
          label: "Hub maps",
          accent: "teal",
          backup: true,
          state: { mode: "global_network", netView: "hubs" },
          renderMapHeading: (st) => {
            const rm = window.REAL_MARITIME;
            const hf = st.hubFocus || "grid";
            if (hf === "grid") {
              return `<span class="map-kicker">Hub rotation portfolios &middot; Singapore, Rotterdam, Busan &amp; Balboa</span><span class="map-meta">Click any globe or hub chip below</span>`;
            }
            const h = rm && rm.hubs && rm.hubs.find((x) => x.id === hf);
            if (!h) {
              return `<span class="map-kicker">Seven global mega-hubs &middot; multi-stop loop reach</span><span class="map-meta">Click any hub for its rotation map</span>`;
            }
            return `<span class="map-kicker">Hub map: ${h.name} (${h.services} services &middot; ${h.vessels.toLocaleString()} ships)</span><span class="map-meta">${h.reach_pct}% of world slots &middot; 1 dot &approx; 12 ships</span>`;
          },
          renderLegend: (st) => {
            const hf = st.hubFocus || "grid";
            if (hf === "grid") {
              return `<span class="legend-item">All legs &amp; ports on loops calling at each hub</span><span class="legend-item">Moving dots &prop; hub fleet</span>`;
            }
            return `<span class="legend-item"><i class="legend-line" style="background:#b22c2c;height:3.5px"></i>Direct hub spokes</span><span class="legend-item"><i class="legend-line" style="background:#007a72"></i>Multi-stop loop reach</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Ships (&prop; hub fleet)</span>`;
          },
        },
      ],
      renderCopy: (st) => {
        const rm = window.REAL_MARITIME;
        if (st.mode === "global_network") {
          const isHubs = st.netView === "hubs";
          if (isHubs) {
            const hubs = (rm && rm.hubs ? rm.hubs.slice() : []).sort((a, b) => b.reach_pct - a.reach_pct).slice(0, 6);
            const hubBars = hubs.map((h, i) => `
              <div class="tufte-row ${st.hubFocus === h.id ? "is-active" : ""}" data-hub-jump="${h.id}">
                <span>${h.name}</span>
                <div class="tufte-track"><div class="tufte-fill" style="width:${Math.min(100, h.reach_pct).toFixed(1)}%;background:${i < 2 ? "var(--bq-red)" : "var(--bq-teal)"}"></div></div>
                <span class="tufte-val" style="color:${i < 2 ? "var(--bq-red)" : "var(--bq-teal)"}">${Math.round(h.reach_pct)}% (${h.vessels.toLocaleString()})</span>
              </div>
            `).join("");
            return `
              <ul class="bq-list split-scale">
                <li><strong>Mega-hub reach:</strong> Shanghai and Singapore sit on loops carrying over half of world container slots.</li>
              </ul>
              <div class="tufte-panel compact">
                <div class="tufte-panel-title">Share of world TEU slots on hub loops (active ships)</div>
                ${hubBars}
              </div>
            `;
          }
          return `
            <ul class="bq-list split-scale">
              <li><strong>Multi-stop network:</strong> <strong>1,606 services</strong>, <strong>5,246 ships</strong>, and <strong>768 ports</strong>; <strong>83%</strong> sail weekly on closed loops.</li>
              <li><strong>Mega-hub reach:</strong> Shanghai (<strong>66%</strong>) and Singapore (<strong>59%</strong>) connect over half of world container slots.</li>
            </ul>
          `;
        }
        if (st.flowView === "hubs") {
          const hubs = (rm && rm.hubs ? rm.hubs.slice() : []).sort((a, b) => b.val_bn - a.val_bn);
          const hubBars = hubs.map((h, i) => {
            const pct = (h.val_bn / 5800) * 100;
            const valStr = h.val_bn >= 1000 ? `$${(h.val_bn / 1000).toFixed(2)}T` : `$${Math.round(h.val_bn)}B`;
            const col = i < 2 ? "var(--bq-amber)" : "var(--bq-blue)";
            return `
              <div class="tufte-row" data-hub-open="${h.id}">
                <span>${h.name}</span>
                <div class="tufte-track"><div class="tufte-fill" style="width:${Math.min(100, pct).toFixed(1)}%;background:${col}"></div></div>
                <span class="tufte-val" style="color:${col}">${Math.round(pct)}% (${valStr})</span>
              </div>
            `;
          }).join("");
          return `
            <ul class="bq-list split-scale compact">
              <li><strong>BACI 2023 trade:</strong> convert <strong>$5.8T</strong> in bilateral flows into port-to-port container demand <span data-math="\\mathcal{D}_{od}"></span>.</li>
              <li><strong>Constrained assignment:</strong> route direct &amp; transshipment cargo within vessel capacity <span style="white-space:nowrap">(<span class="c-blue" data-math="F_e \\le T_e"></span>)</span>.</li>
              <li><strong>Transshipment hubs:</strong> click any mega-hub below to open its multi-stop rotation map.</li>
            </ul>
            <div class="tufte-panel compact">
              <div class="tufte-panel-title">Share of world container trade routed via hub ($5.8T)</div>
              ${hubBars}
            </div>
          `;
        }
        const straitBins = [
          { lbl: "0",  pct: 31.6, tone: "muted" },
          { lbl: "1",  pct: 35.7, tone: "blue" },
          { lbl: "2",  pct: 15.4, tone: "red" },
          { lbl: "3",  pct: 5.2,  tone: "red" },
          { lbl: "4",  pct: 5.0,  tone: "red" },
          { lbl: "5",  pct: 3.7,  tone: "red" },
          { lbl: "6+", pct: 3.4,  tone: "red" },
        ];
        const maxPct = 35.7;
        const straitCols = straitBins.map((b) => {
          const hPx = Math.max(4, (b.pct / maxPct) * 82);
          const col = b.tone === "red" ? "var(--bq-red)" : b.tone === "blue" ? "var(--bq-blue)" : "var(--bq-muted)";
          const op = b.tone === "muted" ? "0.40" : "0.90";
          const hi = b.tone !== "muted";
          return `
            <div class="tufte-hist-col ${hi ? "is-hi" : ""}">
              <div class="tufte-hist-bar-area" style="height:106px">
                <span class="tufte-hist-pct" style="font-size:15px${b.tone === "red" ? ";color:var(--bq-red)" : b.tone === "blue" ? ";color:var(--bq-blue)" : ""}">${b.pct.toFixed(1)}%</span>
                <div class="tufte-hist-bar" style="height:${hPx.toFixed(1)}px;background:${col};opacity:${op}"></div>
              </div>
              <span class="tufte-hist-lbl">${b.lbl}</span>
            </div>
          `;
        }).join("");
        return `
          <ul class="bq-list split-scale">
            <li><strong>Assigning BACI (2023) trade:</strong> route <strong>$5.8T</strong> in bilateral flows (<span data-math="\\mathcal{D}_{od}"></span>) across direct &amp; transshipment paths within capacity <span style="white-space:nowrap">(<span class="c-blue" data-math="F_e \\le T_e"></span>)</span>.</li>
            <li><strong>Validation &amp; exposure:</strong> matches held-out <strong>Panjiva</strong> bills of lading and yields lane exposure <span class="c-blue" data-math="\\Xi^X_{m,e}"></span>.</li>
            <li><strong>Chokepoint concentration:</strong> <strong>68%</strong> of container trade crosses eight straits; <strong>33%</strong> crosses <strong>&ge;2</strong> and <strong>17%</strong> crosses <strong>&ge;3</strong>.</li>
          </ul>
          <div class="tufte-panel">
            <div class="tufte-panel-title">Distinct straits crossed per journey &middot; 8 major chokepoints</div>
            <div class="tufte-panel-sub">Share of $5.8T container value (each shipment counted once)</div>
            <div class="tufte-hist" style="grid-template-columns:repeat(7,1fr);gap:8px">
              ${straitCols}
            </div>
            <div class="tufte-panel-sub" style="margin-top:8px;margin-bottom:0">
              <strong style="color:var(--bq-ink)">&ge;1 strait:</strong> 68.4% ($3.97T) &nbsp;&middot;&nbsp; <strong style="color:var(--bq-red)">&ge;2:</strong> 32.7% &nbsp;&middot;&nbsp; <strong style="color:var(--bq-red)">&ge;3:</strong> 17.3%
            </div>
          </div>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-hub-jump]").forEach((row) => {
          row.onclick = () => updateInteractive({ hubFocus: row.dataset.hubJump });
        });
        root.querySelectorAll("[data-hub-open]").forEach((row) => {
          row.onclick = () => updateInteractive({ mode: "global_network", netView: "hubs", hubFocus: row.dataset.hubOpen });
        });
      },
    },

    makeFact1Step({ key: "7/us",       label: "Fact 1 · 1. U.S. exposure",  start: 355, end: 375, print: false, revealStage: 1, resetView: "us_cn" }),
    makeFact1Step({ key: "7/exposure", label: "Fact 1 · 2. U.S. vs. China", start: 375, end: 405, print: true,  revealStage: 2, resetView: "us_cn" }),

    makeFact2IrinaStep({ key: "8/eez-irina", label: "Fact 2 · 1. Foreign EEZs (79%)",   start: 405, end: 415, print: false, resetView: "own_foreign" }),
    makeFact2IrinaStep({ key: "8/eez-blocs", label: "Fact 2 · 2. UN political blocs",    start: 415, end: 425, print: true,  resetView: "blocs" }),
    {
      key: "8/eez-world-foreign",
      slideId: "fact2",
      layout: "exhibit",
      canvas: true,
      title: "Fact 2: Foreign dependence is pervasive",
      label: "Fact 2 · 3. Global foreign (78%)",
      start: 425,
      end: 440,
      print: false,
      viewsLabel: "Sort top 10:",
      state: { mode: "eez_bars", eezStage: 1 },
      views: [
        { id: "trade",   label: "Trade volume",   state: { eezSort: "trade" },   mapHeading: `<span class="map-kicker">Step 1: Own vs. foreign EEZ transit across 73 maritime economies (hover any bar)</span>` },
        { id: "foreign", label: "Foreign EEZ %",  accent: "teal", backup: true, state: { eezSort: "foreign" }, mapHeading: `<span class="map-kicker">Ranked by total foreign-EEZ transit share</span>` },
        { id: "rival",   label: "Rival-bloc %",   accent: "red",  backup: true, state: { eezSort: "rival", eezStage: 2 }, mapHeading: `<span class="map-kicker">Ranked by opposing UN-voting-bloc EEZ exposure</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Foreign waters:</strong> nearly <strong>80%</strong> of the median country's footprint lies inside foreign EEZs.</li>
            <li class="bq-dim"><strong>Rival waters:</strong> <strong>22%</strong> crosses opposing UN-bloc waters &mdash; friendshoring cannot bypass rival seas.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "8/eez-world",
      slideId: "fact2",
      layout: "exhibit",
      canvas: true,
      title: "Fact 2: Foreign dependence is pervasive",
      label: "Fact 2 · 4. Global rival blocs (22%)",
      start: 440,
      end: 455,
      viewsLabel: "Sort top 10:",
      state: { mode: "eez_bars", eezStage: 2 },
      views: [
        { id: "trade",   label: "Trade volume",   state: { eezSort: "trade" },   mapHeading: `<span class="map-kicker">Own vs. foreign EEZ transit by UN voting bloc (73 maritime economies; Bailey et al., 2017)</span>` },
        { id: "rival",   label: "Rival-bloc %",   accent: "red",  backup: true, state: { eezSort: "rival" },   mapHeading: `<span class="map-kicker">Ranked by opposing UN-voting-bloc EEZ exposure (Bailey et al., 2017)</span>` },
        { id: "foreign", label: "Foreign EEZ %",  accent: "teal", backup: true, state: { eezSort: "foreign" }, mapHeading: `<span class="map-kicker">Ranked by total foreign-EEZ transit share</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Foreign waters:</strong> nearly <strong>80%</strong> of the median country's footprint lies inside foreign EEZs.</li>
            <li><strong>Rival waters:</strong> <strong>22%</strong> crosses opposing UN-bloc waters &mdash; friendshoring cannot bypass rival seas.</li>
          </ul>
        </div>
      `,
    },

    {
      key: "9/detours-construct-1",
      slideId: "fact3a",
      layout: "exhibit",
      canvas: true,
      title: "Fact 3a: Constructing sea-route detours",
      label: "Fact 3a · 1. Baseline ocean graph",
      start: 455,
      end: 467,
      print: false,
      viewsLabel: "Example:",
      state: { mode: "detour_construct", demoCase: "malacca", showDetour: false },
      views: [
        {
          id: "malacca",
          label: "Malacca (+11%)",
          accent: "red",
          state: { demoCase: "malacca", showDetour: false },
          mapHeading: `<span class="map-kicker">Baseline shortest sea route on 100-km ocean hex graph: London Gateway–Yantian</span>`,
        },
        {
          id: "suez",
          label: "Suez (+50%)",
          accent: "teal",
          backup: true,
          state: { demoCase: "suez", showDetour: true },
          mapHeading: `<span class="map-kicker">Single 100-km cell removal: Rotterdam–Singapore via Cape</span>`,
        },
        {
          id: "panama",
          label: "Panama (+160%)",
          accent: "amber",
          backup: true,
          state: { demoCase: "panama", showDetour: true },
          mapHeading: `<span class="map-kicker">Single 100-km cell removal: Los Angeles–New York via Cape Horn</span>`,
        },
      ],
      renderCopy: (st) => {
        const c = st.demoCase || "malacca";
        const ex =
          c === "suez"
            ? `<strong>Example:</strong> closing one <strong>Bab el-Mandeb</strong> cell sends <strong>Rotterdam–Singapore</strong> around the Cape (<strong>+50%</strong> distance).`
            : c === "panama"
            ? `<strong>Example:</strong> closing one <strong>Panama</strong> cell sends <strong>Los Angeles–New York</strong> around Cape Horn (<strong>+160%</strong> distance).`
            : `<strong>Example:</strong> closing one <strong>Malacca</strong> cell sends <strong>London Gateway–Yantian</strong> via <strong>Sunda</strong> (<strong>+11%</strong> distance).`;
        return `
          <div class="exhibit-bottom">
            <div class="bq-eq compact" data-display="true" data-math="\\Delta_{r,g}^{\\mathrm{geo}} = \\frac{d_r^g - d_r^0}{d_r^0}, \\qquad \\frac{d_r^g}{d_r^0} = 1 + \\Delta_{r,g}^{\\mathrm{geo}}"></div>
            <ul class="bq-list tight">
              <li><strong>Same port pair <span data-math="r=(i,j)"></span>:</strong> removes one 100-km ocean cell <span data-math="g"></span> holding endpoints fixed (port and fleet adjustment follows in the model).</li>
              <li class="${st.showDetour ? "" : "bq-dim"}">${ex}</li>
            </ul>
          </div>
        `;
      },
    },
    {
      key: "9/detours-construct",
      slideId: "fact3a",
      layout: "exhibit",
      canvas: true,
      title: "Fact 3a: Constructing sea-route detours",
      label: "Fact 3a · 2. Remove cell → detour",
      start: 467,
      end: 480,
      print: true,
      viewsLabel: "Example:",
      state: { mode: "detour_construct", demoCase: "malacca", showDetour: true },
      views: [
        {
          id: "malacca",
          label: "Malacca (+11%)",
          accent: "red",
          state: { demoCase: "malacca", showDetour: true },
          mapHeading: `<span class="map-kicker">Single 100-km cell removal: London Gateway–Yantian via Sunda</span>`,
        },
        {
          id: "suez",
          label: "Suez (+50%)",
          accent: "teal",
          backup: true,
          state: { demoCase: "suez", showDetour: true },
          mapHeading: `<span class="map-kicker">Single 100-km cell removal: Rotterdam–Singapore via Cape</span>`,
        },
        {
          id: "panama",
          label: "Panama (+160%)",
          accent: "amber",
          backup: true,
          state: { demoCase: "panama", showDetour: true },
          mapHeading: `<span class="map-kicker">Single 100-km cell removal: Los Angeles–New York via Cape Horn</span>`,
        },
      ],
      renderCopy: (st) => {
        const c = st.demoCase || "malacca";
        const ex =
          c === "suez"
            ? `<strong>Example:</strong> closing one <strong>Bab el-Mandeb</strong> cell sends <strong>Rotterdam–Singapore</strong> around the Cape (<strong>+50%</strong> distance).`
            : c === "panama"
            ? `<strong>Example:</strong> closing one <strong>Panama</strong> cell sends <strong>Los Angeles–New York</strong> around Cape Horn (<strong>+160%</strong> distance).`
            : `<strong>Example:</strong> closing one <strong>Malacca</strong> cell sends <strong>London Gateway–Yantian</strong> via <strong>Sunda</strong> (<strong>+11%</strong> distance).`;
        return `
          <div class="exhibit-bottom">
            <div class="bq-eq compact" data-display="true" data-math="\\Delta_{r,g}^{\\mathrm{geo}} = \\frac{d_r^g - d_r^0}{d_r^0}, \\qquad \\frac{d_r^g}{d_r^0} = 1 + \\Delta_{r,g}^{\\mathrm{geo}}"></div>
            <ul class="bq-list tight">
              <li><strong>Same port pair <span data-math="r=(i,j)"></span>:</strong> removes one 100-km ocean cell <span data-math="g"></span> holding endpoints fixed (port and fleet adjustment follows in the model).</li>
              <li>${ex}</li>
            </ul>
          </div>
        `;
      },
    },
    makeFact3Step({ key: "9/detours",         label: "Fact 3b · 1. Global detour risk", start: 480, end: 502, print: true,  focus: "global_risk" }),
    makeFact3Step({ key: "9/detours-malacca", label: "Fact 3b · 2. Malacca (+236%)",    start: 502, end: 525, print: false, focus: "hex_40348" }),

    makeFact4Step({ key: "10/loops-direct", label: "Fact 4 · 1. Direct Suez (5.0%)", start: 500, end: 525, print: false, hopChoke: "suez", hopMax: 0 }),
    makeFact4Step({ key: "10/loops",        label: "Fact 4 · 2. ≤3 calls (25.1%)",   start: 525, end: 555, print: true,  hopChoke: "suez", hopMax: 3 }),

    // =======================================================================
    // 2. QUANTITATIVE MODEL & MECHANISM (Agenda + Slides 10–12 · 13 clicks)
    // =======================================================================
    {
      key: "11/agenda",
      slideId: "agenda2",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Agenda · 2. Model & Mechanism",
      start: 575,
      end: 580,
      print: true,
      copy: agendaHtml(2),
    },

    {
      key: "11/exog-base",
      slideId: "intuition",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition: exogenous vs. endogenous ocean freight",
      label: "1. Exogenous baseline",
      start: 580,
      end: 594,
      print: false,
      resetInteractive: { shockSize: 1.0 },
      state: { mode: "simple_exog", stage: 2, shockSize: 1.0 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Origin <span data-math="O"></span> ships to destination <span data-math="D"></span> via preferred chokepoint <span data-math="c"></span> or longer bypass <span data-math="b"></span>; start with flat exogenous freight <span data-math="\\bar q_c,\\bar q_b"></span>.</li>
        </ul>
        <div class="canvas-bottom-eq">
          <div class="bq-eq compact" data-display="true" data-math="\\tau_{OD}=\\bigl(\\kappa_c^{-\\theta}+\\kappa_b^{-\\theta}\\bigr)^{-1/\\theta} \\quad \\cdim{\\Longrightarrow\\quad \\mathrm{d}\\log\\tau_{OD} = \\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li class="bq-dim" style="margin:0"><strong>Exogenous freight (<span data-math="\\mathrm{d}q_c=\\mathrm{d}q_b=0"></span>):</strong> cargo diverts to <span data-math="b"></span> at flat freight; trade cost rises only by <span data-math="\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c"></span>.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "11/exog",
      slideId: "intuition",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition: exogenous vs. endogenous ocean freight",
      label: "2. Exogenous detour (dq = 0)",
      start: 594,
      end: 610,
      print: false,
      resetInteractive: { shockSize: 1.0 },
      state: { mode: "simple_exog", stage: 3, shockSize: 1.0 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Origin <span data-math="O"></span> ships to destination <span data-math="D"></span> via preferred chokepoint <span data-math="c"></span> or longer bypass <span data-math="b"></span>; start with flat exogenous freight <span data-math="\\bar q_c,\\bar q_b"></span>.</li>
        </ul>
        <div class="canvas-bottom-eq">
          <div class="bq-eq compact" data-display="true" data-math="\\tau_{OD}=\\bigl(\\kappa_c^{-\\theta}+\\kappa_b^{-\\theta}\\bigr)^{-1/\\theta} \\quad\\Longrightarrow\\quad \\mathrm{d}\\log\\tau_{OD} = \\underbrace{\\textcolor{#3333b3}{\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c}}_{\\text{direct detour only }(\\mathrm{d}q_c=\\mathrm{d}q_b=0)}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0"><strong>Exogenous freight (<span data-math="\\mathrm{d}q_c=\\mathrm{d}q_b=0"></span>):</strong> cargo diverts to <span data-math="b"></span> at flat freight; trade cost rises only by <span data-math="\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c"></span>.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "11/endog-base",
      slideId: "intuition",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition: exogenous vs. endogenous ocean freight",
      label: "3. Fixed closed-loop fleet",
      start: 610,
      end: 625,
      print: false,
      resetInteractive: { shockSize: 1.0 },
      state: { mode: "simple_endog", stage: 1 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Now fix carrier fleet <span class="c-red" data-math="K"></span> on a <strong>closed round-trip loop</strong> (return leg <span class="c-red" data-math="R"></span>) &mdash; shipping supply slopes upward on both <span data-math="c"></span> and <span data-math="b"></span>.</li>
        </ul>
        <div class="canvas-bottom-eq">
          <div class="bq-eq compact" data-display="true" data-math="\\cdim{\\mathrm{d}\\log\\tau_{OD} = \\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c + \\pi_c\\,\\xi_c\\,\\mathrm{d}\\log q_c + \\pi_b\\,\\xi_b\\,\\mathrm{d}\\log q_b}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li class="bq-dim" style="margin:0"><strong>Both rates jump:</strong> fleet scarcity lifts <span class="c-red" data-math="q_c"></span>, spills onto bypass <span class="c-amber" data-math="q_b"></span> (diversion + rent <span data-math="\\rho\\uparrow"></span>), and lifts return leg <span class="c-red" data-math="q_R"></span>.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "11/endog",
      slideId: "intuition",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition: exogenous vs. endogenous ocean freight",
      label: "4. Freight jump on c & b (dq > 0)",
      start: 625,
      end: 645,
      state: { mode: "simple_endog", stage: 3 },
      renderCopy: (st) => `
        <div class="view-bar interactive-allow" style="margin-bottom:0">
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0">Detour on <span data-math="c"></span> ties up fixed fleet <span class="c-red" data-math="K"></span> &mdash; squeezing supply on <strong>both</strong> chokepoint <span data-math="c"></span> and bypass <span data-math="b"></span>.</li>
          </ul>
          <div class="ctrl-card" style="padding:5px 12px;white-space:nowrap;flex-shrink:0">
            <span class="ctrl-label">Detour shock:</span>
            <input class="ctrl-slider" style="width:110px" type="range" id="shockSlider" min="0.4" max="1.4" step="0.05" value="${st.shockSize != null ? st.shockSize : 1.0}">
            <span class="ctrl-readout" id="shockReadout" style="min-width:44px">${((st.shockSize != null ? st.shockSize : 1.0) * 100).toFixed(0)}%</span>
          </div>
        </div>
        <div class="canvas-bottom-eq">
          <div class="bq-eq compact" data-display="true" data-math="\\mathrm{d}\\log\\tau_{OD} \\;=\\; \\underbrace{\\textcolor{#3333b3}{\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c}}_{\\text{direct detour}} \\;+\\; \\hired{\\underbrace{\\textcolor{#b22c2c}{\\pi_c\\,\\xi_c\\,\\mathrm{d}\\log q_c}}_{\\text{chokepoint freight}}} \\;+\\; \\hiamber{\\underbrace{\\textcolor{#b45309}{\\pi_b\\,\\xi_b\\,\\mathrm{d}\\log q_b}}_{\\text{bypass spillover}}}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0"><strong>Both rates jump:</strong> fleet scarcity lifts <span class="c-red" data-math="q_c"></span>, spills onto bypass <span class="c-amber" data-math="q_b"></span> (diversion + rent <span data-math="\\rho\\uparrow"></span>), and lifts return leg <span class="c-red" data-math="q_R"></span>.</li>
          </ul>
        </div>
      `,
      bindCopy: (root, st, { updateInteractive }) => {
        const s = root.querySelector("#shockSlider");
        const r = root.querySelector("#shockReadout");
        if (s) {
          s.oninput = (e) => {
            const v = Number(e.target.value);
            if (r) r.textContent = `${(v * 100).toFixed(0)}%`;
            updateInteractive({ shockSize: v }, { canvasOnly: true });
          };
        }
      },
    },

    makeV3SetupStep({ key: "12/setup-1",     label: "Setup · 1. Geography",           start: 645, end: 651, print: false, stage: 1 }),
    makeV3SetupStep({ key: "12/setup-2",     label: "Setup · 2. Demand & output",     start: 651, end: 657, print: false, stage: 2 }),
    makeV3SetupStep({ key: "12/setup-3",     label: "Setup · 3. Welfare & mobility",  start: 657, end: 664, print: false, stage: 3 }),
    makeV3SetupStep({ key: "12/setup",       label: "Setup · 4. Shipping link",       start: 664, end: 670, print: true,  stage: 4 }),

    makeV3ArchStep({ key: "12/arch-demand",  label: "Overview · 1. Cargo demand",     start: 670, end: 677, print: false, stage: 1 }),
    makeV3ArchStep({ key: "12/arch-supply",  label: "Overview · 2. Vessel supply",    start: 677, end: 684, print: false, stage: 2 }),
    makeV3ArchStep({ key: "12/arch-clear",   label: "Overview · 3. Freight clearing", start: 684, end: 691, print: false, stage: 3 }),
    makeV3ArchStep({ key: "12/arch",         label: "Overview · 4. Fixed point",      start: 691, end: 698, print: true,  stage: 4 }),

    makeV3DemandStep({   key: "12/demand-cost",    label: "Demand · 1. Leg costs",           start: 698, end: 708, print: false, stage: 1 }),
    makeV3DemandStep({   key: "12/demand-access",  label: "Demand · 2. Recursive access",    start: 708, end: 718, print: false, stage: 2 }),
    makeV3DemandStep({   key: "12/demand",         label: "Demand · 3. Link cargo demand",   start: 718, end: 728, print: true,  stage: 3 }),

    makeV3SupplyStep({   key: "12/supply-load",    label: "Supply · 1. Loads & leg surplus", start: 728, end: 743, print: false, stage: 1 }),
    makeV3SupplyStep({   key: "12/supply",         label: "Supply · 2. Loop revenue & rent", start: 743, end: 758, print: false, stage: 2 }),
    makeV3SupplyStep({   key: "12/supply-gravity", label: "Supply · 3. Supply gravity",      start: 758, end: 773, print: true,  stage: 3 }),

    makeV3ClearingStep({ key: "12/clearing",       label: "Clearing · 1. Sᴰ = Sˢ",           start: 755, end: 768, print: false, stage: 1 }),
    makeV3ClearingStep({ key: "12/channels",       label: "Clearing · 2. Two channels",      start: 768, end: 781, print: false, stage: 2 }),
    makeV3ClearingStep({ key: "12/calibration",    label: "Clearing · 3. Exact hat algebra", start: 781, end: 795, print: true,  stage: 3 }),

    // =======================================================================
    // 3. QUANTIFICATION, DIAGNOSTIC & VALIDATION (Agenda + Slides 13–15)
    // =======================================================================
    {
      key: "13/agenda",
      slideId: "agenda3",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Agenda · 3. Diagnostic & Validation",
      start: 760,
      end: 765,
      print: true,
      copy: agendaHtml(3),
    },

    makeDiagStep({ key: "13/diag-a",     label: "Diagnostic · 1. Direct (6%)",        start: 765, end: 788, print: false, revealed: 1 }),
    makeDiagStep({ key: "13/diag-b",     label: "Diagnostic · 2. +Capacity (77%)",    start: 788, end: 810, print: false, revealed: 2 }),
    makeDiagStep({ key: "13/diagnostic", label: "Diagnostic · 3. Full model (97%)",   start: 810, end: 835, print: true,  revealed: 3 }),

    {
      key: "14/rs-obs",
      slideId: "redsea_vessels",
      layout: "exhibit",
      canvas: true,
      title: "Validation: Red Sea vessels redeploy around the Cape",
      label: "Red Sea · 1. Observed GFW",
      start: 805,
      end: 833,
      print: false,
      viewsLabel: "Framing:",
      state: { mode: "redsea_vessels_dual", dimModel: true },
      views: [
        { id: "regional", label: "Red Sea & Cape", state: { rsZoom: "regional" }, mapHeading: `<span class="map-kicker">Feed only carriers' observed 82% Suez withdrawal; vessel routes are untargeted</span>` },
        { id: "global",   label: "Global map",     backup: true, state: { rsZoom: "global" }, mapHeading: `<span class="map-kicker">Global view of Red Sea vessel reallocation (Observed AIS vs. Model)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Out-of-sample test:</strong> feed only carriers&rsquo; observed <strong>82% Suez withdrawal</strong>; vessel redeployment is untargeted.</li>
            <li><strong>Observed AIS shifts:</strong> Suez transits collapse while Cape of Good Hope capacity surges by <strong>83%</strong> of pre-crisis Suez volume.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "14/redsea-vessels",
      slideId: "redsea_vessels",
      layout: "exhibit",
      canvas: true,
      title: "Validation: Red Sea vessels redeploy around the Cape",
      label: "Red Sea · 2. Data vs. Model",
      start: 833,
      end: 865,
      viewsLabel: "Framing:",
      state: { mode: "redsea_vessels_dual", dimModel: false },
      views: [
        { id: "regional", label: "Red Sea & Cape", state: { rsZoom: "regional" }, mapHeading: `<span class="map-kicker">Red Sea vessel reallocation: Observed AIS vs. Untargeted multi-stop GE</span>` },
        { id: "global",   label: "Global map",     backup: true, state: { rsZoom: "global" }, mapHeading: `<span class="map-kicker">Global vessel reallocation: Observed AIS (GFW) vs. Full recursive GE</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Out-of-sample test:</strong> feed only carriers&rsquo; observed <strong>82% Suez withdrawal</strong>; vessel redeployment is untargeted.</li>
            <li><strong>Cape redeployment matches:</strong> Cape capacity rises <strong>83%</strong> in AIS data vs. <strong>93%</strong> in the untargeted multi-stop model.</li>
          </ul>
        </div>
      `,
    },

    makeV2RedSeaSummaryStep({ key: "15/rs-sum-1",       label: "Red Sea · 1. Data",             start: 865, end: 890, print: false, stepVal: 1 }),
    makeV2RedSeaSummaryStep({ key: "15/rs-sum-2",       label: "Red Sea · 2. + Full model",     start: 890, end: 918, print: false, stepVal: 2 }),
    makeV2RedSeaSummaryStep({ key: "15/redsea-summary", label: "Red Sea · 3. + A&A (fixed qₑ)", start: 918, end: 950, print: true,  stepVal: 3 }),

    // =======================================================================
    // 4. QUANTITATIVE APPLICATIONS & CONCLUSION (Agenda + Slides 16–21)
    // =======================================================================
    {
      key: "16/agenda",
      slideId: "agenda4a",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Agenda · 4.1 Global Closures",
      start: 965,
      end: 970,
      print: true,
      copy: agendaHtml(4, 1),
    },

    {
      key: "16/closures-scatter",
      slideId: "global_closures",
      layout: "exhibit",
      canvas: true,
      title: "Shipping supply multiplies losses & flips rankings",
      label: "912 closures · 1. Scatter",
      start: 950,
      end: 982,
      print: false,
      state: { mode: "closures_912_charts", revealed: 1 },
      mapHeading: `<span class="map-kicker">Single-cell ocean closures (hover any dot for direct exposure vs. full GE)</span>`,
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Ranking flip:</strong> full GE lifts <strong>Bab el-Mandeb &amp; Malacca</strong> past <strong>$1T</strong> (<strong>4–6&times;</strong> direct exposure).</li>
            <li class="bq-dim"><strong>Multi-stop loops:</strong> double major chokepoint losses and lift <strong>Panama 6&times;</strong>.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "16/global-closures",
      slideId: "global_closures",
      layout: "exhibit",
      canvas: true,
      title: "Shipping supply multiplies losses & flips rankings",
      label: "Closures · 2. Strip & ranks",
      start: 982,
      end: 1015,
      state: { mode: "closures_912_charts", revealed: 2 },
      mapHeading: `<span class="map-kicker">Single-cell ocean closures: Direct exposure (S) vs. Full multi-stop GE</span>`,
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Ranking flip:</strong> full GE lifts <strong>Bab el-Mandeb &amp; Malacca</strong> past <strong>$1T</strong> (<strong>4–6&times;</strong> direct exposure).</li>
            <li><strong>Multi-stop loops:</strong> double major chokepoint losses and lift <strong>Panama 6&times;</strong>.</li>
          </ul>
        </div>
      `,
    },

    makeV2RouteSpreadStep({ key: "17/spread-local",  label: "Routes · 1. Local 1-leg",     start: 1015, end: 1040, print: false, scenVal: "hex_31929", rungVal: "single_leg_local",  metricVal: "q" }),
    makeV2RouteSpreadStep({ key: "17/spread-shared", label: "Routes · 2. + Shared fleet",  start: 1040, end: 1065, print: false, scenVal: "hex_31929", rungVal: "single_leg_shared", metricVal: "q" }),
    makeV2RouteSpreadStep({ key: "17/route-spread",  label: "Routes · 3. + Multi-stop",    start: 1065, end: 1095, print: true,  scenVal: "hex_31929", rungVal: "flw_full_ge",       metricVal: "q" }),

    {
      key: "18/agenda",
      slideId: "agenda4b",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Agenda · 4.2 Taiwan Blockade",
      start: 1095,
      end: 1100,
      print: true,
      copy: agendaHtml(4, 2),
    },

    {
      key: "18/tw-direct",
      slideId: "taiwan",
      layout: "exhibit",
      canvas: true,
      title: "Selective disruption: Taiwan loses; China gains modestly",
      label: "Taiwan blockade · 1. Exercise zones",
      start: 1095,
      end: 1118,
      print: false,
      defaultView: "zones",
      viewsLabel: "Map:",
      state: { mode: "taiwan_blockade_hybrid", twStage: 1 },
      views: [
        {
          id: "zones",
          label: "Exercise & blockade zones (71)",
          accent: "red",
          state: { twView: "zones" },
          mapHeading: `<span class="map-kicker">Modeled on Aug. 2022 PLA military exercise zones + Luzon &amp; Mindoro gates (China exempt)</span>`,
        },
        {
          id: "reroute",
          label: "Equilibrium rerouting",
          accent: "teal",
          backup: true,
          state: { twView: "reroute" },
          mapHeading: `<span class="map-kicker">Equilibrium cargo adjustment: 41% cut off; remainder diverts east of the Philippines</span>`,
        },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>2022 military-exercise zones:</strong> restricts <strong>71 sea cells</strong> around Taiwan, Luzon &amp; Mindoro (China exempt) &rarr; <strong>Taiwan loses ~11%</strong>.</li>
            <li class="bq-dim"><strong>Rerouting &amp; spillovers:</strong> cargo diverts <strong>east of the Philippines</strong>; hubs (<strong>Hong Kong ~8%</strong>) absorb loop shocks, China gains modestly.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "18/taiwan-blockade",
      slideId: "taiwan",
      layout: "exhibit",
      canvas: true,
      title: "Selective disruption: Taiwan loses; China gains modestly",
      label: "Taiwan blockade · 2. Rerouting & spillovers",
      start: 1118,
      end: 1145,
      defaultView: "reroute",
      viewsLabel: "Map:",
      state: { mode: "taiwan_blockade_hybrid", twStage: 2 },
      views: [
        {
          id: "reroute",
          label: "Equilibrium rerouting",
          accent: "teal",
          state: { twView: "reroute" },
          mapHeading: `<span class="map-kicker">Equilibrium cargo adjustment: 41% cut off; remainder diverts east of the Philippines</span>`,
        },
        {
          id: "zones",
          label: "Exercise & blockade zones (71)",
          accent: "red",
          backup: true,
          state: { twView: "zones" },
          mapHeading: `<span class="map-kicker">Modeled on Aug. 2022 PLA military exercise zones + Luzon &amp; Mindoro gates (China exempt)</span>`,
        },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>2022 military-exercise zones:</strong> restricts <strong>71 sea cells</strong> around Taiwan, Luzon &amp; Mindoro (China exempt) &rarr; <strong>Taiwan loses ~11%</strong>.</li>
            <li><strong>Rerouting &amp; spillovers:</strong> cargo diverts <strong>east of the Philippines</strong>; hubs (<strong>Hong Kong ~8%</strong>) absorb loop shocks, China gains modestly.</li>
          </ul>
        </div>
      `,
    },
    makeCounterblockadeStep({ key: "18/counterblockade-frontier", label: "Counterblockade · 1. Frontier",  start: 1195, end: 1218, print: false, viewVal: "frontier", showBypasses: false }),
    makeCounterblockadeStep({ key: "18/counterblockade",          label: "Counterblockade · 2. Sunda (~8×)", start: 1218, end: 1245, print: true,  viewVal: "sunda",    showBypasses: true }),

    // =======================================================================
    // CONCLUSION (Slide 19 · 20:45 – 21:35 + 8:25 Q&A = 30:00 · 3 clicks)
    // =======================================================================
    makeConclusionStep({ key: "19/conclusion-1", label: "1. Geography & supply",       start: 1265, end: 1278, print: false, stage: 1 }),
    makeConclusionStep({ key: "19/conclusion-2", label: "2. Spillovers & Sunda",       start: 1278, end: 1291, print: false, stage: 2 }),
    makeConclusionStep({ key: "19/conclusion-3", label: "3. Exposure ≠ vulnerability", start: 1291, end: 1304, print: false, stage: 3 }),
    makeConclusionStep({ key: "19/conclusion",   label: "4. Next steps",               start: 1304, end: 1315, print: true,  stage: 4 }),
  ];

  // Expose interactive backups for streamlined v2 slides (wired into A45–A47 by appendix.js!)
  window.V3_INTERACTIVE_BACKUPS = [
    Object.assign(
      makeMech1Step({ key: "A45/mechanism_sd", label: "Backup A45 · Mechanism S&D", start: 0, end: 0, print: false, revealed: 3 }),
      { isAppendix: true, appendixNum: "A45", slideId: "app_mechanism_sd" }
    ),
    Object.assign(
      makeMech2Step({ key: "A46/prop2_derivation", label: "Backup A46 · Welfare decomposition", start: 0, end: 0, print: false, stage: 5 }),
      { isAppendix: true, appendixNum: "A46", slideId: "app_prop2_derivation" }
    ),
    {
      key: "A47/shapley_interactive",
      slideId: "app_shapley_interactive",
      isAppendix: true,
      appendixNum: "A47",
      layout: "exhibit",
      canvas: true,
      print: false,
      title: "Decomposition: what drives the losses? (interactive Shapley)",
      label: "Backup A47 · Shapley decomp",
      viewsLabel: "Incidence:",
      state: { mode: "shapley_chart", shapleyStage: 3 },
      views: [
        { id: "world", label: "World (GDP-wt.)", state: { shapleyRegion: "world" }, mapHeading: `<span class="map-kicker">Exact Shapley decomposition across 6 chokepoints (hover any row for exact pp)</span>` },
        { id: "china", label: "China",           accent: "red",  backup: true, state: { shapleyRegion: "china" }, mapHeading: `<span class="map-kicker">China Shapley channel decomposition: heavy Malacca &amp; Bab el-Mandeb loop exposure</span>` },
        { id: "us",    label: "United States",   accent: "teal", backup: true, state: { shapleyRegion: "us" },    mapHeading: `<span class="map-kicker">U.S. Shapley channel decomposition: shared global fleet &amp; Panama loop sensitivity</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <div class="bq-eq compact" data-display="true" data-math="-\\Delta\\log W_m = \\underbrace{\\textcolor{#475569}{S_m}}_{\\text{direct}} + \\underbrace{\\textcolor{#007a72}{C_m}}_{\\text{port relief}} + \\underbrace{\\textcolor{#3333b3}{F_m^{\\mathrm{dir}}}+\\textcolor{#b45309}{F_m^{\\mathrm{pool}}}}_{\\text{local + shared pool}} + \\hired{\\underbrace{\\textcolor{#b22c2c}{F_m^{\\mathrm{loop}}}}_{\\text{multi-stop loops}}} + \\underbrace{\\mathcal{T}_m}_{\\text{ToT}}"></div>
          <ul class="bq-list tight">
            <li><strong>Network ripples dominate:</strong> <strong class="c-red">shared fleets and multi-stop loops drive &gt;90%</strong> of freight losses; <span class="c-teal">rerouting relief</span> offsets roughly half.</li>
          </ul>
        </div>
      `,
    },
    Object.assign(
      makeQuadrantStep({ key: "A48/literature", label: "Backup A48 · Related literature", start: 0, end: 0, print: false, stage: 2 }),
      { isAppendix: true, appendixNum: "A48", slideId: "app_literature" }
    ),
  ];
})();
