/* ==========================================================================
   GEA 2026 Interactive Presentation — Complete 28-Slide Talk (WZB Berlin)
   Fuchs, Leibovici & Wong — Light BQ / Treb Blue-Dot Aesthetic + Live Canvas
   ========================================================================== */
(function () {
  const RUNGS = [
    { key: "fixed_freight_cong", label: "Fixed freight + cong.", color: "#007a72" },
    { key: "single_leg_local",   label: "Local fleet (1-leg)",   color: "#3333b3" },
    { key: "single_leg_shared",  label: "+ Shared fleets",       color: "#b45309" },
    { key: "flw_full_ge",        label: "+ Multi-stop loops",    color: "#b22c2c" },
  ];

  const SCENARIOS = [
    { key: "hex_31929", label: "Bab el-Mandeb" },
    { key: "hex_40348", label: "Malacca" },
    { key: "hex_25344", label: "Gibraltar" },
    { key: "hex_14594", label: "Panama" },
  ];

  const DETOURS = [
    { key: "global_risk", short: "Global risk",    label: "Global detour severity (2,225 ocean cells)" },
    { key: "hex_31929",   short: "Bab el-Mandeb",  label: "Bab el-Mandeb → Cape (+4,256 nm)" },
    { key: "hex_40348",   short: "Malacca",        label: "Malacca → Sunda (+1,102 nm) / Lombok" },
    { key: "hex_14594",   short: "Panama",         label: "Panama → Cape Horn (+8,645 nm)" },
    { key: "taiwan",      short: "Taiwan",         label: "Taiwan → East of Taiwan (+174 nm)" },
  ];

  const HOP_CHOKES = [
    { key: "suez",    short: "Suez",    label: "Suez–Bab el-Mandeb" },
    { key: "malacca", short: "Malacca", label: "Malacca Strait" },
    { key: "taiwan",  short: "Taiwan",  label: "Taiwan Strait" },
    { key: "panama",  short: "Panama",  label: "Panama Canal" },
  ];

  function agendaHtml(activeIdx, subtitle = "") {
    const items = [
      "1. Framework and Empirical Facts",
      "2. Quantitative Model and Mechanism",
      "3. Quantification, Diagnostic, and Validation",
      "4. Quantitative Applications",
    ];
    return `<ul class="agenda-list">${items
      .map(
        (txt, i) =>
          `<li class="agenda-item ${i + 1 === activeIdx ? "is-active" : ""}">${txt}${
            i + 1 === activeIdx && subtitle ? `<div class="agenda-sub">${subtitle}</div>` : ""
          }</li>`
      )
      .join("")}</ul>`;
  }

  function jointArchHtml(stage) {
    // stage: 1 = cargo demand, 2 = vessel supply, 3 = clearing + feedback
    const s1 = stage >= 1;
    const s2 = stage >= 2;
    const s3 = stage >= 3;
    return `
      <div class="eq-arch">
        <div class="eq-grid">
          <div class="eq-box ${s1 ? "is-blue" : "is-dim"}">
            <div class="eq-box-head c-blue">1. Cargo Demand &amp; Trade</div>
            <ul>
              <li>Countries source goods across ports taking lane costs <span data-math="\\kappa_e"></span> as given.</li>
              <li>Sequential Fr&eacute;chet routing (Fuchs–Wong, 2026) yields <strong>recursive access</strong> <span data-math="(\\mathcal{P}_i,\\mathcal{Q}_i)"></span>.</li>
              <li>Link shipping demand: <span class="c-blue" data-math="S_e^D = \\frac{1}{v_e}\\kappa_e^{-\\theta}\\mathcal{P}_{i(e)}\\mathcal{Q}_{j(e)}"></span>.</li>
            </ul>
          </div>
          <div class="eq-mid ${s3 ? "" : "is-dim"}">
            <svg viewBox="0 0 112 150" width="112" height="150" aria-hidden="true">
              <defs>
                <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M0 1 L10 5 L0 9 z" fill="#b22c2c"/>
                </marker>
                <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M0 1 L10 5 L0 9 z" fill="#3333b3"/>
                </marker>
              </defs>
              <line x1="4" y1="54" x2="46" y2="54" stroke="#3333b3" stroke-width="2.2" marker-end="url(#arrBlue)"/>
              <line x1="108" y1="54" x2="66" y2="54" stroke="#b22c2c" stroke-width="2.2" marker-end="url(#arrRed)"/>
              <rect x="14" y="70" width="84" height="44" rx="6" fill="#fdf2f2" stroke="#b22c2c" stroke-width="1.5"/>
              <text x="56" y="89" text-anchor="middle" font-size="13" font-weight="600" fill="#b22c2c">Clearing</text>
              <text x="56" y="106" text-anchor="middle" font-size="12" font-style="italic" font-family="Georgia,serif" fill="#b22c2c">Sᴰ = Sˢ</text>
              <line x1="56" y1="116" x2="56" y2="146" stroke="#007a72" stroke-width="2" stroke-dasharray="4,3"/>
            </svg>
          </div>
          <div class="eq-box ${s2 ? "is-red" : "is-dim"}">
            <div class="eq-box-head c-red">2. Multi-Stop Vessel Supply</div>
            <ul>
              <li>Fixed fleet <span data-math="K_h"></span> allocates ships across <strong>closed loops</strong> <span data-math="r\\in\\mathcal{O}_h"></span>.</li>
              <li>Within-leg flexible loading + Gumbel loop choice gives ship-day cost <span data-math="\\rho_h"></span>.</li>
              <li>Supply gravity: <span class="c-red" data-math="S_{he}^S = \\widetilde\\Lambda_h W_{he}\\mathcal{P}_{h,i(e)}^S\\mathcal{Q}_{h,j(e)}^S u_{he}^{1-1/\\zeta}"></span>.</li>
            </ul>
          </div>
        </div>
        <div class="eq-connectors ${s3 ? "" : "is-dim"}">
          <svg viewBox="0 0 1380 48" width="100%" height="48" aria-hidden="true">
            <defs>
              <marker id="arrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 1 L10 5 L0 9 z" fill="#007a72"/>
              </marker>
            </defs>
            <path d="M690 42 C480 42, 335 38, 305 10" fill="none" stroke="#007a72" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#arrTeal)"/>
            <path d="M690 42 C900 42, 1045 38, 1075 10" fill="none" stroke="#007a72" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#arrTeal)"/>
            <text x="485" y="18" text-anchor="middle" font-size="14" font-weight="500" fill="#007a72">lane costs κₑ(qₑ, Θₚ) feed back to trade</text>
            <text x="895" y="18" text-anchor="middle" font-size="14" font-weight="500" fill="#007a72">freight rates qₑ steer ship loops</text>
          </svg>
        </div>
        <div class="eq-clearing-bar ${s3 ? "is-active" : "is-dim"}">
          <div>
            <strong class="c-teal">3. Two-way fixed point:</strong>
            lane transport costs <span data-math="\\kappa_e = \\bar\\kappa_e(d_e)\\cdot\\kappa(q_e,\\Theta_{p(e)})"></span> shape trade, while trade feeds back via <span class="c-red">freight rates <span data-math="q_e"></span></span> and <span class="c-teal">port congestion <span data-math="\\Theta_p"></span></span>.
          </div>
          <div style="white-space:nowrap;font-weight:600;color:#007a72">Exact hat algebra</div>
        </div>
      </div>
    `;
  }

  function detourStats(knots) {
    const baseDays = 10550 / (knots * 24);
    const capeDays = 14050 / (knots * 24);
    const extraDays = capeDays - baseDays;
    const absorbed = 28 * ((14050 - 10550) / 10550);
    return {
      baseDays: baseDays.toFixed(1),
      extraDays: extraDays.toFixed(1),
      absorbed: absorbed.toFixed(1),
    };
  }

  function makeFact1Step({ key, label, start, end, print = true, revealStage = 2, resetView = "us_cn" }) {
    return {
      key,
      slideId: "fact1",
      layout: "prose",
      canvas: false,
      title: "Fact 1: Maritime exposure varies sharply",
      label,
      start,
      end,
      print,
      resetInteractive: { exposureView: resetView },
      renderCopy: (st) => {
        const view = st.exposureView || "us_cn";
        const dimCn = revealStage < 2;
        return `
          <div class="view-bar">
            <ul class="bq-list tight" style="margin:0">
              <li style="margin:0">${
                view === "us_cn"
                  ? "Trace each country's imports and exports through the shipping network (routed-trade percentiles):"
                  : "<strong>Relative exposure (China / U.S.):</strong> routed import-plus-export value ratio on common routes and ports:"
              }</li>
            </ul>
            <div class="view-tabs">
              <button class="view-tab ${view === "us_cn" ? "active" : ""}" data-exp="us_cn">U.S. &amp; China</button>
              <button class="view-tab ${view === "ratio" ? "active" : ""}" data-exp="ratio">China / U.S. ratio</button>
            </div>
          </div>
          ${
            view === "us_cn"
              ? `<div class="fig-pair" style="gap:16px">
                   <div class="fig-card"><div class="fig-title">United States</div><img class="fig-img" style="max-height:468px" src="assets/figs/exposure_us.png" alt="U.S. maritime exposure"></div>
                   <div class="fig-card ${dimCn ? "is-dim" : ""}"><div class="fig-title">China</div><img class="fig-img" style="max-height:468px" src="assets/figs/exposure_china.png" alt="China maritime exposure"></div>
                 </div>
                 <ul class="bq-list tight">
                   <li><strong>U.S.:</strong> trans-Pacific and North Atlantic gateways.${dimCn ? "" : " &nbsp;<strong>China:</strong> intra-Asian hubs and Asia–Europe corridors."}</li>
                   <li class="${dimCn ? "bq-dim" : ""}">Countries are exposed to disruptions <strong>far from their own ports</strong>.</li>
                 </ul>`
              : `<div class="fig-stage">
                   <img class="fig-img" style="max-height:455px" src="assets/figs/china_us_ratio.png" alt="China to U.S. relative exposure">
                 </div>
                 <ul class="bq-list tight">
                   <li><strong>Above one:</strong> greater China exposure; &nbsp;<strong>below one:</strong> greater U.S. exposure.</li>
                   <li>Benchmarks <strong>asymmetric dependence</strong>; the model adds endogenous freight and prices for welfare.</li>
                 </ul>`
          }
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-exp]").forEach((b) => {
          b.onclick = () => updateInteractive({ exposureView: b.dataset.exp });
        });
      },
    };
  }

  function makeFact2IrinaStep({ key, label, start, end, print = true, resetView = "own_foreign" }) {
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
      resetInteractive: { eezView: resetView },
      state: { mode: "irina_eez_live" },
      renderMapHeading: (st) => {
        const isBlocs = (st.eezView || "own_foreign") === "blocs";
        return `<span class="map-kicker">MSC Irina (162 cells) &middot; ${isBlocs ? "UN Political Blocs" : "Own vs. Foreign EEZs"}</span><span class="map-meta">Hover any cell for sovereign</span>`;
      },
      renderLegend: (st) => {
        const isBlocs = (st.eezView || "own_foreign") === "blocs";
        return isBlocs
          ? `<span class="legend-item"><i class="legend-swatch" style="background:#1e40af;border-radius:50%"></i>Own EEZ (16)</span><span class="legend-item"><i class="legend-swatch" style="background:#007a72;border-radius:50%"></i>Same UN bloc (23)</span><span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Opposing bloc (105)</span><span class="legend-item"><i class="legend-swatch" style="background:#94a3b8;border-radius:50%"></i>High seas (18)</span>`
          : `<span class="legend-item"><i class="legend-swatch" style="background:#1e40af;border-radius:50%"></i>Own EEZ (16)</span><span class="legend-item"><i class="legend-swatch" style="background:#c2410c;border-radius:50%"></i>Foreign EEZ (128)</span><span class="legend-item"><i class="legend-swatch" style="background:#64748b;border-radius:50%"></i>High seas (18)</span>`;
      },
      renderCopy: (st) => {
        const isBlocs = (st.eezView || "own_foreign") === "blocs";
        return `
          <ul class="bq-list split-scale">
            <li>Overlay <em>MSC Irina</em> (Yantian &rarr; Singapore &rarr; Vizhinjam &rarr; Sines &rarr; Valencia) onto coastal <strong>Exclusive Economic Zones (EEZs)</strong> across <strong>162</strong> 100-km ocean cells.</li>
            <li><strong>Coastal transit:</strong> <strong>79%</strong> of the voyage sails inside <strong>20 foreign countries' EEZs</strong> rather than open high seas.</li>
            <li class="${isBlocs ? "" : "bq-dim"}"><strong>Political alignment (Bailey et al., 2017):</strong> <strong>65%</strong> of cells cross waters of an opposing UN voting bloc.</li>
          </ul>
          <div class="kpi-strip">
            ${
              isBlocs
                ? `<div class="kpi-box"><div class="kpi-label">Opposing bloc</div><div class="kpi-num c-red">64.8%</div></div>
                   <div class="kpi-box"><div class="kpi-label">Same bloc</div><div class="kpi-num c-teal">14.2%</div></div>
                   <div class="kpi-box"><div class="kpi-label">Own / High seas</div><div class="kpi-num c-blue">21.0%</div></div>`
                : `<div class="kpi-box"><div class="kpi-label">Foreign EEZ</div><div class="kpi-num c-red">79.0%</div></div>
                   <div class="kpi-box"><div class="kpi-label">Own EEZ</div><div class="kpi-num c-blue">9.9%</div></div>
                   <div class="kpi-box"><div class="kpi-label">High seas</div><div class="kpi-num" style="color:#475569">11.1%</div></div>`
            }
          </div>
        `;
      },
      renderControls: (st) => {
        const v = st.eezView || "own_foreign";
        return `<div class="ctrl-card"><span class="ctrl-label">Color cells by:</span><span class="ctrl-group">
          <button class="ctrl-btn ${v === "own_foreign" ? "active" : ""}" data-eez="own_foreign">Own / Foreign / High Seas</button>
          <button class="ctrl-btn ${v === "blocs" ? "active is-red" : ""}" data-eez="blocs">UN Political Blocs</button>
        </span></div>`;
      },
      bindControls: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-eez]").forEach((b) => {
          b.onclick = () => updateInteractive({ eezView: b.dataset.eez });
        });
      },
    };
  }

  function makeFact3Step({ key, label, start, end, print = true, focus = "global_risk" }) {
    return {
      key,
      slideId: "fact3",
      layout: "split",
      canvas: true,
      title: "Fact 3: Some places are hard to sail around",
      label,
      start,
      end,
      print,
      resetInteractive: { detourFocus: focus },
      state: { mode: "detour_lab" },
      renderMapHeading: (st) => {
        const cur = st.detourFocus || "global_risk";
        const d = DETOURS.find((x) => x.key === cur) || DETOURS[0];
        return `<span class="map-kicker">${d.label}</span><span class="map-meta">${cur === "global_risk" ? "Hover cells for $B & detour %" : "Exact 100-km ocean-graph Dijkstra bypass"}</span>`;
      },
      renderLegend: (st) => {
        const cur = st.detourFocus || "global_risk";
        if (cur === "global_risk") {
          return `<span class="legend-item"><i class="legend-swatch" style="background:#64748b;border-radius:50%"></i>&lt;8% detour</span><span class="legend-item"><i class="legend-swatch" style="background:#0d9488;border-radius:50%"></i>8–30%</span><span class="legend-item"><i class="legend-swatch" style="background:#d97706;border-radius:50%"></i>30–100%</span><span class="legend-item"><i class="legend-swatch" style="background:#b91c1c;border-radius:50%"></i>&gt;100%</span>`;
        }
        return `<span class="legend-item"><i class="legend-line dashed" style="color:#b22c2c"></i>Closed baseline</span><span class="legend-item"><i class="legend-line" style="background:#007a72"></i>Dijkstra bypass</span>${cur === "hex_40348" ? `<span class="legend-item"><i class="legend-line dashed" style="color:#b45309"></i>Lombok</span>` : ""}`;
      },
      copy: `
        <ul class="bq-list split-scale" style="margin-bottom:6px">
          <li>Close one 100-km ocean cell <span data-math="g"></span> at a time and measure sea-distance detour <span data-math="\\Delta_{r,g}^{\\mathrm{geo}}=(d_r^g-d_r^0)/d_r^0"></span>:</li>
        </ul>
        <div class="fig-stage" style="margin:4px 0 8px">
          <img class="fig-img" style="max-height:335px" src="assets/figs/fact3_scatter.png" alt="Fact 3 traffic vs detour scatter">
        </div>
        <ul class="bq-list split-scale">
          <li><strong>13&times; higher long-detour risk</strong> near chokepoints; similar traffic yields short detours at Taiwan (+4%) vs. massive ones at Malacca (+236%) &amp; Panama (+642%).</li>
        </ul>
      `,
      renderControls: (st) => {
        const cur = st.detourFocus || "global_risk";
        return `<div class="ctrl-card"><span class="ctrl-label">View:</span><span class="ctrl-group">${DETOURS.map(
          (d) => `<button class="ctrl-btn ${cur === d.key ? "active is-teal" : ""}" data-detour="${d.key}">${d.short}</button>`
        ).join("")}</span></div>`;
      },
      bindControls: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-detour]").forEach((b) => {
          b.onclick = () => updateInteractive({ detourFocus: b.dataset.detour }, { animateCamera: true });
        });
      },
    };
  }

  function makeFact4Step({ key, label, start, end, print = true, hopChoke = "suez", hopMax = 3 }) {
    return {
      key,
      slideId: "fact4",
      layout: "split",
      canvas: true,
      title: "Fact 4: Chokepoints are highly connected",
      label,
      start,
      end,
      print,
      resetInteractive: { hopChoke, hopMax },
      state: { mode: "loops_hops" },
      renderMapHeading: (st) => {
        const rm = window.REAL_MARITIME;
        const hk = st.hopChoke || "suez";
        const hm = st.hopMax != null ? Number(st.hopMax) : 3;
        const hs = rm && rm.hop_summary && rm.hop_summary[hk];
        const pct = hs ? hs[`h${hm}`].toFixed(1) : "25.1";
        const name = hs ? hs.name : "Suez–Bab el-Mandeb";
        const waveLbl = hm === 0 ? "direct crossing" : `within ${hm} rotation call${hm > 1 ? "s" : ""}`;
        return `<span class="map-kicker">${name}: ${pct}% of world slots ${waveLbl}</span><span class="map-meta">1,606 circular services</span>`;
      },
      legend: `<span class="legend-item"><i class="legend-line" style="background:#B84F49;height:3.5px"></i>Direct (0)</span><span class="legend-item"><i class="legend-line" style="background:#D67E2C;height:3px"></i>+1 call</span><span class="legend-item"><i class="legend-line" style="background:#1C7392;height:3px"></i>+2 calls</span><span class="legend-item"><i class="legend-line" style="background:#5C97B8;height:3px"></i>+3 calls</span>`,
      renderCopy: (st) => {
        const hm = st.hopMax != null ? Number(st.hopMax) : 3;
        return `
          <ul class="bq-list split-scale" style="margin-bottom:8px">
            <li><strong>Ships sail multi-stop loops</strong> linking distant ports — placing chokepoints at the hub of global shipping capacity.</li>
          </ul>
          <div class="fig-stage" style="margin:6px 0 10px">
            <div class="fig-title" style="font-size:17px">World slot share on transiting loops (within 3 calls)</div>
            <img class="fig-img" style="max-height:310px" src="assets/figs/chokepoint_hops_bars.png" alt="World slot share within 3 calls">
          </div>
          <ul class="bq-list split-scale">
            <li class="${hm < 3 ? "bq-dim" : ""}"><strong>High connectivity:</strong> <strong>25–43%</strong> of world slots sit within 3 calls of Suez, Malacca, or Taiwan (vs. <strong>0.24%</strong> median).</li>
          </ul>
        `;
      },
      renderControls: (st) => {
        const hk = st.hopChoke || "suez";
        const hm = st.hopMax != null ? Number(st.hopMax) : 3;
        const chokeBtns = HOP_CHOKES.map(
          (c) => `<button class="ctrl-btn ${hk === c.key ? "active is-red" : ""}" data-hop-choke="${c.key}">${c.short}</button>`
        ).join("");
        const waveBtns = [0, 1, 2, 3].map(
          (w) => `<button class="ctrl-btn ${hm === w ? "active" : ""}" data-hop-max="${w}">${w === 0 ? "Direct" : w === 1 ? "≤1 call" : `≤${w} calls`}</button>`
        ).join("");
        return `
          <div class="ctrl-card"><span class="ctrl-label">Passage:</span><span class="ctrl-group">${chokeBtns}</span></div>
          <div class="ctrl-card"><span class="ctrl-label">Wave:</span><span class="ctrl-group">${waveBtns}</span></div>
        `;
      },
      bindControls: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-hop-choke]").forEach((b) => {
          b.onclick = () => updateInteractive({ hopChoke: b.dataset.hopChoke });
        });
        root.querySelectorAll("[data-hop-max]").forEach((b) => {
          b.onclick = () => updateInteractive({ hopMax: Number(b.dataset.hopMax) });
        });
      },
    };
  }

  function makeMech1Step({ key, label, start, end, print = true, revealed = 3 }) {
    return {
      key,
      slideId: "mech1",
      layout: "prose",
      canvas: false,
      title: "Mechanism (1/2): local clearing vs. global ripples",
      label,
      start,
      end,
      print,
      resetInteractive: { mechChannel: revealed },
      renderCopy: (st) => {
        const ch = st.mechChannel || revealed;
        const c2cls = revealed < 2 ? "is-dim" : ch === 2 ? "is-active" : "";
        const c3cls = revealed < 3 ? "is-dim" : ch === 3 ? "is-active" : "";
        return `
          <div class="bq-eq" style="margin:0 0 10px;padding:8px 16px;font-size:25px" data-display="true" data-math="\\text{Trade cost} \\;=\\; \\underbrace{\\textcolor{#007a72}{\\text{Direct detour} - \\text{port relief}}}_{\\text{(1) fixed freight}} \\;+\\; \\underbrace{\\textcolor{#3333b3}{\\text{Local freight}}}_{\\text{(2) local 1-leg}} \\;+\\; \\underbrace{\\textcolor{#b45309}{\\text{Fleet ripples}} + \\textcolor{#b22c2c}{\\text{Loop delays}}}_{\\text{(3) shared fleets \\& loops}}"></div>
          <div class="mech-grid">
            <div class="mech-card c1 ${ch === 1 ? "is-active" : ""}" data-mch="1">
              <div class="mech-card-title c-teal">1. Fixed freight (A&amp;A)</div>
              <svg class="mech-svg" viewBox="0 0 250 152">
                <line x1="34" y1="122" x2="228" y2="122" stroke="#64748b" stroke-width="1.3"/>
                <line x1="34" y1="122" x2="34" y2="16" stroke="#64748b" stroke-width="1.3"/>
                <text x="18" y="24" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">q</text>
                <text x="224" y="138" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">S</text>
                <line x1="34" y1="76" x2="220" y2="76" stroke="#007a72" stroke-width="2.5"/>
                <text x="42" y="69" font-size="10.5" fill="#007a72">Fixed q̄</text>
                <line x1="164" y1="22" x2="188" y2="112" stroke="#3333b3" stroke-width="2.2"/>
                <line x1="122" y1="22" x2="146" y2="112" stroke="#3333b3" stroke-width="2.0" stroke-dasharray="5,4"/>
                <text x="164" y="16" font-size="10.5" font-style="italic" fill="#3333b3">D⁰</text>
                <text x="118" y="16" font-size="10.5" font-style="italic" fill="#3333b3">D¹</text>
                <circle cx="178" cy="76" r="4.2" fill="#111827"/>
                <circle cx="136" cy="76" r="4.6" fill="#007a72"/>
                <text x="183" y="90" font-size="10" fill="#111827">E₀</text>
                <text x="122" y="90" font-size="10" font-weight="600" fill="#007a72">E₁</text>
                <text x="130" y="140" font-size="11" font-weight="600" fill="#007a72">dq = 0</text>
              </svg>
              <p class="mech-card-body">Only physical detour enters; port congestion relief offsets part of direct loss (<strong>0.53–0.60&times;</strong>).</p>
            </div>
            <div class="mech-card c2 ${c2cls}" data-mch="2">
              <div class="mech-card-title c-blue">2. Local 1-leg fleet</div>
              <svg class="mech-svg" viewBox="0 0 250 152">
                <line x1="34" y1="122" x2="228" y2="122" stroke="#64748b" stroke-width="1.3"/>
                <line x1="34" y1="122" x2="34" y2="16" stroke="#64748b" stroke-width="1.3"/>
                <text x="18" y="24" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">q</text>
                <text x="224" y="138" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">S</text>
                <path d="M58 110 Q140 88 216 58" fill="none" stroke="#3333b3" stroke-width="2.4"/>
                <path d="M40 94 Q114 68 188 38" fill="none" stroke="#3333b3" stroke-width="2.2" stroke-dasharray="5,4"/>
                <line x1="164" y1="22" x2="188" y2="112" stroke="#1e293b" stroke-width="2.0"/>
                <text x="164" y="16" font-size="10.5" font-style="italic" fill="#1e293b">D</text>
                <text x="200" y="52" font-size="10.5" font-style="italic" fill="#3333b3">S⁰</text>
                <text x="176" y="33" font-size="10.5" font-style="italic" fill="#3333b3">S¹</text>
                <circle cx="177" cy="72" r="4.2" fill="#111827"/>
                <circle cx="171" cy="46" r="4.6" fill="#3333b3"/>
                <text x="184" y="81" font-size="10" fill="#111827">E₀</text>
                <text x="148" y="45" font-size="10" font-weight="600" fill="#3333b3">E₁</text>
                <text x="116" y="140" font-size="11" font-weight="600" fill="#3333b3">Local q ↑ only</text>
              </svg>
              <p class="mech-card-body">Freight rises on the directly disrupted lane, but unaffected oceans stay insulated (<strong>0.68–0.70&times;</strong>).</p>
            </div>
            <div class="mech-card c3 ${c3cls}" data-mch="3">
              <div class="mech-card-title c-red">3. Shared fleets &amp; loops (FLW)</div>
              <svg class="mech-svg" viewBox="0 0 250 152">
                <path d="M84 78 Q126 52 167 34 L178 78 Z" fill="rgba(178,44,44,0.11)"/>
                <line x1="34" y1="122" x2="228" y2="122" stroke="#64748b" stroke-width="1.3"/>
                <line x1="34" y1="122" x2="34" y2="16" stroke="#64748b" stroke-width="1.3"/>
                <text x="18" y="24" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">q</text>
                <text x="224" y="138" font-size="11.5" font-style="italic" font-family="Georgia,serif" fill="#475569">S</text>
                <path d="M58 112 Q140 92 216 64" fill="none" stroke="#b22c2c" stroke-width="2.4"/>
                <path d="M38 80 Q96 50 174 20" fill="none" stroke="#b22c2c" stroke-width="2.5" stroke-dasharray="5,4"/>
                <line x1="162" y1="20" x2="188" y2="112" stroke="#3333b3" stroke-width="2.2"/>
                <text x="158" y="15" font-size="10.5" font-style="italic" fill="#3333b3">D</text>
                <text x="200" y="58" font-size="10.5" font-style="italic" fill="#b22c2c">S⁰</text>
                <text x="46" y="42" font-size="10.5" font-style="italic" fill="#b22c2c">S¹ (loops)</text>
                <circle cx="178" cy="78" r="4.2" fill="#111827"/>
                <circle cx="166" cy="33" r="5" fill="#b22c2c"/>
                <text x="185" y="88" font-size="10" fill="#111827">E₀</text>
                <text x="176" y="34" font-size="10.5" font-weight="600" fill="#b22c2c">E₁</text>
                <text x="98" y="140" font-size="11" font-weight="600" fill="#b22c2c">Global ρₕ ↑ (4–6×)</text>
              </svg>
              <p class="mech-card-body">Steep cargo demand (freight is 4% of value) + loop turnaround delays spread <span data-math="\\rho_h\\uparrow"></span> across every ocean (<strong>4.3–6.1&times;</strong>).</p>
            </div>
          </div>
          <ul class="bq-list tight">
            <li class="${revealed < 3 ? "bq-dim" : ""}">Demand barely reacts (freight is <strong>4%</strong> of value); <strong class="c-amber">shared fleets</strong> and <strong class="c-red">loops</strong> amplify and spread the shock worldwide.</li>
          </ul>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-mch]").forEach((card) => {
          card.onclick = () => updateInteractive({ mechChannel: Number(card.dataset.mch) });
        });
      },
    };
  }

  function makeDiagStep({ key, label, start, end, print = true, revealed = 3 }) {
    return {
      key,
      slideId: "diagnostic",
      layout: "prose",
      canvas: false,
      title: "Diagnostic: does exposure predict welfare losses?",
      label,
      start,
      end,
      print,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:4px">
          <li>Lengthen each international lane by <strong>10%</strong> one at a time and test <strong>Prop.&nbsp;2</strong> against solved full-model <strong>China–U.S. losses</strong>:</li>
        </ul>
        <div class="bq-eq" style="margin:2px 0 8px;padding:4px;font-size:21px" data-display="true" data-math="-E_m\\,\\partial_g\\log W_m = \\underbrace{\\textcolor{#007a72}{S_{m,g}}}_{\\text{(A) 1. Direct exposure}} + \\underbrace{\\textcolor{#b22c2c}{F^{\\mathrm{dir}}+F^{\\mathrm{pool}}+F^{\\mathrm{loop}}}+\\textcolor{#007a72}{C_{m,g}}}_{\\text{(B) + 2. Shipping capacity}} + \\underbrace{\\textcolor{#3333b3}{\\mathcal{T}_{m,g}}}_{\\text{(C) + 3. GE price ripples}}"></div>
        <div class="fig-triple">
          <div class="fig-card"><img class="fig-img" style="max-height:270px" src="assets/figs/lane_exog.png" alt="Direct exposure fit"><div class="fig-caption">(A) 1. Direct exposure (<strong>6%</strong>)</div></div>
          <div class="fig-card ${revealed < 2 ? "is-dim" : ""}"><img class="fig-img" style="max-height:270px" src="assets/figs/lane_exposure.png" alt="Plus capacity fit"><div class="fig-caption">(B) + 2. Shipping capacity (<strong>77%</strong>)</div></div>
          <div class="fig-card ${revealed < 3 ? "is-dim" : ""}"><img class="fig-img" style="max-height:270px" src="assets/figs/lane_full.png" alt="Full Prop 2 fit"><div class="fig-caption">(C) + 3. GE price ripples (<strong>97%</strong>)</div></div>
        </div>
        <div style="text-align:center;margin:4px 0 6px"><img src="assets/figs/lane_legend.png" style="max-height:36px" alt="Legend"></div>
        <ul class="bq-list tight">
          <li class="${revealed < 3 ? "bq-dim" : ""}"><strong>What the model adds:</strong> direct exposure fits <strong>6%</strong> (misses third countries); capacity lifts fit to <strong>77%</strong>, full Prop.&nbsp;2 to <strong>97%</strong>.</li>
        </ul>
      `,
    };
  }

  function makeRedSeaSummaryStep({ key, label, start, end, print = true, stepVal = 3 }) {
    return {
      key,
      slideId: "redsea_summary",
      layout: "prose",
      canvas: false,
      title: "Validation summary: rerouting, freight, and cargo",
      label,
      start,
      end,
      print,
      resetInteractive: { summaryStep: stepVal },
      renderCopy: (st) => {
        const step = st.summaryStep || stepVal;
        const img =
          step === 1
            ? "rs_summary_step1.png"
            : step === 2
              ? "rs_summary_step2.png"
              : "rs_summary_full.png";
        return `
          <div class="view-bar">
            <ul class="bq-list tight" style="margin:0">
              <li style="margin:0">Paired micro DiD (<span data-math="s\\in\\{D,M\\}"></span>; Panjiva &amp; Census cells <span data-math="c"></span>):</li>
            </ul>
            <div class="view-tabs">
              <button class="view-tab ${step === 1 ? "active" : ""}" data-sstep="1">1. Data</button>
              <button class="view-tab ${step === 2 ? "active" : ""}" data-sstep="2">2. + Full model</button>
              <button class="view-tab ${step === 3 ? "active" : ""}" data-sstep="3">3. + Elastic &amp; A&amp;A</button>
            </div>
          </div>
          <div class="bq-eq" style="margin:0 0 6px;padding:4px;font-size:21px" data-display="true" data-math="y_{ct}^{s,k} = \\gamma_c^{s,k} + \\Lambda_{ct}^{s,k} + \\textcolor{#3333b3}{\\pi_k^s}\\,Z_c^0\\,\\operatorname{Post}_t + u_{ct}^{s,k} \\qquad (\\operatorname{Post}_t:\\text{ Jan–Aug 2024 vs. Jul–Oct 2023})"></div>
          <div class="fig-stage" style="margin:2px 0 8px">
            <img class="fig-img" style="max-height:365px" src="assets/figs/${img}" alt="Red Sea validation summary bars">
          </div>
          <ul class="bq-list tight">
            <li class="${step < 2 ? "bq-dim" : ""}"><strong>Full model (<span data-math="\\bar\\varepsilon^S=3"></span>):</strong> matches rerouting, freight, and TEU; passes ACD <em>J</em>-tests (<span data-math="p=0.51,\\;0.16"></span>).</li>
            <li class="${step < 3 ? "bq-dim" : ""}"><strong>A&amp;A (longer routes, fixed <span data-math="q_e"></span>) &amp; elastic (<span data-math="\\bar\\varepsilon^S=19"></span>):</strong> reroute 50 &amp; 80 vs. 95 pp; rejected (<span data-math="p\\le 0.017"></span>).</li>
          </ul>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-sstep]").forEach((b) => {
          b.onclick = () => updateInteractive({ summaryStep: Number(b.dataset.sstep) });
        });
      },
    };
  }

  function makeClosureMapStep({ key, label, start, end, print = true, modeVal = "full_ge" }) {
    return {
      key,
      slideId: "closure_map",
      layout: "split",
      canvas: true,
      title: "Global closure risk: 912 solved ocean-cell counterfactuals",
      label,
      start,
      end,
      print,
      resetInteractive: { closureMode: modeVal },
      state: { mode: "closures_912_map" },
      renderMapHeading: (st) => {
        const isGE = (st.closureMode || "full_ge") === "full_ge";
        return `<span class="map-kicker">912 solved ocean closures &middot; ${isGE ? "Full multi-stop GE (World EV)" : "Direct PE sailing detour (S)"}</span><span class="map-meta">Hover cells for S / F / C split</span>`;
      },
      legend: `<span class="legend-item"><i class="legend-swatch" style="background:#0284c7;border-radius:50%"></i>$15–50B</span><span class="legend-item"><i class="legend-swatch" style="background:#d97706;border-radius:50%"></i>$50–150B</span><span class="legend-item"><i class="legend-swatch" style="background:#dc2626;border-radius:50%"></i>$350–800B</span><span class="legend-item"><i class="legend-swatch" style="background:#991b1b;border-radius:50%"></i>&gt;$800B</span>`,
      renderCopy: (st) => {
        const isGE = (st.closureMode || "full_ge") === "full_ge";
        const rows = [
          { name: "Bab el-Mandeb", pe: 153.2, ge: 1081.2 },
          { name: "Malacca",       pe: 202.8, ge: 1030.8 },
          { name: "Gibraltar",     pe: 194.4, ge: 981.4  },
          { name: "Panama",        pe: 84.2,  ge: 577.7  },
        ].sort((a, b) => (isGE ? b.ge - a.ge : b.pe - a.pe));
        const maxVal = 1100;
        const bars = rows.map((r, i) => {
          const val = isGE ? r.ge : r.pe;
          const pct = Math.max(4, (val / maxVal) * 100).toFixed(1);
          const col = isGE ? "#b22c2c" : "#007a72";
          const valTxt = val >= 1000 ? `$${(val / 1000).toFixed(2)}T` : `$${Math.round(val)}B`;
          return `
            <div class="tufte-row ${i === 0 ? "is-active" : ""}">
              <span>${i + 1}. ${r.name}</span>
              <div class="tufte-track"><div class="tufte-fill" style="width:${pct}%;background:${col}"></div></div>
              <span class="tufte-val" style="color:${col}">${valTxt}</span>
            </div>
          `;
        }).join("");
        return `
          <ul class="bq-list split-scale" style="margin-bottom:8px">
            <li>Every circle is a solved <strong>100-km ocean cell closure</strong> from the quantitative model (shared dollar scale).</li>
            <li class="${isGE ? "" : "bq-dim"}">Shipping supply <strong>multiplies losses 5–7&times;</strong> and lifts <strong>Bab el-Mandeb</strong> past $1T to #1.</li>
          </ul>
          <div class="tufte-panel">
            <div class="tufte-panel-title">Top 4 closures (${isGE ? "Full multi-stop GE" : "Direct PE detour S"})</div>
            ${bars}
          </div>
        `;
      },
      renderControls: (st) => {
        const cur = st.closureMode || "full_ge";
        return `<div class="ctrl-card"><span class="ctrl-label">Model:</span><span class="ctrl-group">
          <button class="ctrl-btn ${cur === "pe_direct" ? "active is-teal" : ""}" data-cmode="pe_direct">1. Direct PE detour (S)</button>
          <button class="ctrl-btn ${cur === "full_ge" ? "active is-red" : ""}" data-cmode="full_ge">2. Full multi-stop GE</button>
        </span></div>`;
      },
      bindControls: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-cmode]").forEach((b) => {
          b.onclick = () => updateInteractive({ closureMode: b.dataset.cmode });
        });
      },
    };
  }

  function makeLadderStep({ key, label, start, end, print = true, scenVal = "hex_31929", rungVal = "flw_full_ge" }) {
    return {
      key,
      slideId: "ladder_live",
      layout: "split",
      canvas: true,
      title: "Interactive counterfactual explorer: 4 chokepoints × 4 rungs",
      label,
      start,
      end,
      print,
      resetInteractive: { scenario: scenVal, rung: rungVal },
      state: { mode: "welfare_choropleth" },
      renderMapHeading: (st) => {
        const scenObj = SCENARIOS.find((s) => s.key === st.scenario) || SCENARIOS[0];
        const rungObj = RUNGS.find((r) => r.key === st.rung) || RUNGS[3];
        return `<span class="map-kicker">${scenObj.label} closure &middot; ${rungObj.label}</span><span class="map-meta">Hover countries · real lanes &amp; bypass</span>`;
      },
      legend: `
        <span class="legend-item"><i class="legend-swatch" style="background:#d5f0ed"></i>Gain</span>
        <span class="legend-item"><i class="legend-swatch" style="background:#fee2e2"></i>0.1–0.25 pp</span>
        <span class="legend-item"><i class="legend-swatch" style="background:#fca5a5"></i>0.25–0.55</span>
        <span class="legend-item"><i class="legend-swatch" style="background:#ef4444"></i>0.55–1.0</span>
        <span class="legend-item"><i class="legend-swatch" style="background:#b91c1c"></i>1.0–1.8</span>
        <span class="legend-item"><i class="legend-swatch" style="background:#7f1d1d"></i>&gt;1.8 pp</span>
      `,
      renderCopy: (st) => {
        const data = window.SHIPPING_DATA;
        const scen = st.scenario || "hex_31929";
        const activeRung = st.rung || "flw_full_ge";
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
            <li><strong>Certified 4-rung welfare ladder:</strong> click any chokepoint or rung below to trace how fixed freight understates both scale and third-country spillovers.</li>
          </ul>
          <div class="tufte-panel">
            <div class="tufte-panel-title">${info.name}: Welfare loss / direct exposure</div>
            ${barsHtml}
          </div>
          <div class="kpi-strip">
            <div class="kpi-box"><div class="kpi-label">World EV loss</div><div class="kpi-num c-red">$${Math.round(mAct.world_ev_loss_bn).toLocaleString()}B</div></div>
            <div class="kpi-box"><div class="kpi-label">vs. direct exposure</div><div class="kpi-num c-blue">${mAct.ratio_to_direct.toFixed(2)}&times;</div></div>
            <div class="kpi-box"><div class="kpi-label">Outside top-10</div><div class="kpi-num c-amber">${mAct.outside_top10_pct.toFixed(0)}%</div></div>
          </div>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-rung]").forEach((row) => {
          row.onclick = () => updateInteractive({ rung: row.dataset.rung });
        });
      },
      renderControls: (st) => {
        const scenBtns = SCENARIOS.map(
          (s) => `<button class="ctrl-btn ${st.scenario === s.key ? "active" : ""}" data-scen="${s.key}">${s.label}</button>`
        ).join("");
        const rungBtns = RUNGS.map((r, i) => {
          const cls = i === 0 ? "is-teal" : i === 2 ? "is-amber" : i === 3 ? "is-red" : "";
          return `<button class="ctrl-btn ${st.rung === r.key ? "active " + cls : ""}" data-rung-btn="${r.key}">${i + 1}. ${r.label}</button>`;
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
      layout: "split",
      canvas: true,
      title: "Combinations of straits activate dormant chokepoints",
      label,
      start,
      end,
      print,
      resetInteractive: { counterView: viewVal },
      state: { mode: "taiwan_counterblockade", showBypasses },
      mapHeading: showBypasses
        ? `<span class="map-kicker">Taiwan + Malacca counterblockade activates Sunda Strait (~8&times;)</span><span class="map-meta">Animated China-bound diversion</span>`
        : `<span class="map-kicker">Closing Taiwan + Malacca flips China's welfare negative</span><span class="map-meta">Press &rarr; to activate Sunda (~8&times;)</span>`,
      legend: showBypasses
        ? `<span class="legend-item"><i class="legend-line dashed" style="color:#b22c2c"></i>Closed Malacca</span><span class="legend-item"><i class="legend-line" style="background:#b45309"></i>Sunda (~8&times; jump)</span><span class="legend-item"><i class="legend-line dashed" style="color:#007a72"></i>Lombok</span>`
        : `<span class="legend-item"><i class="legend-line dashed" style="color:#b22c2c"></i>Closed Taiwan &amp; Malacca</span><span class="legend-item"><i class="legend-swatch" style="background:#fca5a5"></i>China welfare flips negative</span>`,
      renderCopy: (st) => {
        const v = st.counterView || viewVal;
        return `
          <div class="view-bar" style="margin-bottom:4px">
            <span style="font-size:16px;font-weight:600;color:#3333b3">8-strait counterblockade results:</span>
            <div class="view-tabs">
              <button class="view-tab ${v === "frontier" ? "active" : ""}" data-cv="frontier">China frontier</button>
              <button class="view-tab ${v === "sunda" ? "active" : ""}" data-cv="sunda">Sunda waterfall</button>
            </div>
          </div>
          <div class="fig-stage" style="margin:2px 0 8px">
            <img class="fig-img" style="max-height:320px" src="assets/figs/${v === "frontier" ? "taiwan_frontier.png" : "sunda_waterfall.png"}" alt="Counterblockade results">
          </div>
          <ul class="bq-list split-scale">
            <li><strong>Primary straits flip China:</strong> closing <strong>Taiwan + Malacca</strong> turns China's welfare negative in most subsets.</li>
            <li class="${showBypasses ? "" : "bq-dim"}"><strong>Dormant straits activate:</strong> <strong>Sunda</strong> barely matters alone, but jumps <strong>nearly 8&times;</strong> once primary straits close.</li>
          </ul>
        `;
      },
      bindCopy: (root, st, { updateInteractive }) => {
        root.querySelectorAll("[data-cv]").forEach((b) => {
          b.onclick = () => updateInteractive({ counterView: b.dataset.cv });
        });
      },
    };
  }

  window.DECK_STEPS = [
    // =======================================================================
    // 0. INTRODUCTION (Slides 1–4)
    // =======================================================================
    {
      key: "1",
      slideId: "title",
      layout: "title",
      canvas: false,
      title: "Maritime Vulnerabilities and Geopolitical Disruptions in Global Shipping",
      start: 0,
      end: 45,
      copy: `
        <h1 class="bq-title-main">Maritime Vulnerabilities and<br>Geopolitical Disruptions in Global Shipping</h1>
        <div class="bq-title-authors">
          <div>
            <div class="bq-author-name">Simon Fuchs</div>
            <div class="bq-author-affil">FRB Atlanta &amp; Monash</div>
          </div>
          <div>
            <div class="bq-author-name">Fernando Leibovici</div>
            <div class="bq-author-affil">FRB St. Louis</div>
          </div>
          <div>
            <div class="bq-author-name">Woan Foong Wong</div>
            <div class="bq-author-affil">University of Oregon</div>
          </div>
        </div>
        <div class="bq-title-venue">GEA 2026 Annual Conference · WZB Berlin · December 21, 2026</div>
        <div class="bq-title-footnote">
          Views are those of the authors and do not necessarily reflect those of the Federal Reserve Bank of Atlanta, the Federal Reserve Bank of St. Louis, or the Federal Reserve System.
        </div>
      `,
    },

    {
      key: "2/motivation",
      slideId: "question",
      layout: "prose",
      canvas: false,
      title: "When does shipping dependence become vulnerability?",
      label: "Motivation",
      start: 45,
      end: 95,
      print: false,
      copy: `
        <ul class="bq-list">
          <li>
            <strong>Global trade depends on a few maritime chokepoints.</strong>
            <ul class="bq-sub">
              <li>Over 80% of world trade by volume moves by sea through narrow passages.</li>
              <li>Recent shocks (Red Sea, Hormuz) and geopolitical risks (Taiwan Strait) put these routes in focus.</li>
              <li>Control over maritime access is also a source of economic power (Hirschman, 1945).</li>
            </ul>
          </li>
          <li class="bq-dim">
            <strong>Chokepoints concentrate both cargo demand and vessel supply.</strong>
            <ul class="bq-sub">
              <li>Local detours tie up a fixed global fleet and raise freight rates worldwide.</li>
              <li>Vulnerability depends on shared fleets and routes, not just direct passage exposure.</li>
            </ul>
          </li>
          <li class="bq-dim">
            <strong>Two questions</strong>
            <ol class="bq-enum">
              <li>When does shipping dependence become vulnerability?</li>
              <li>How large are disruption losses, and who bears them?</li>
            </ol>
          </li>
        </ul>
      `,
    },
    {
      key: "2/questions",
      slideId: "question",
      layout: "prose",
      canvas: false,
      title: "When does shipping dependence become vulnerability?",
      label: "Questions",
      start: 95,
      end: 150,
      copy: `
        <ul class="bq-list">
          <li>
            <strong>Global trade depends on a few maritime chokepoints.</strong>
            <ul class="bq-sub">
              <li>Over 80% of world trade by volume moves by sea through narrow passages.</li>
              <li>Recent shocks (Red Sea, Hormuz) and geopolitical risks (Taiwan Strait) put these routes in focus.</li>
              <li>Control over maritime access is also a source of economic power (Hirschman, 1945).</li>
            </ul>
          </li>
          <li>
            <strong>Chokepoints concentrate both cargo demand and vessel supply.</strong>
            <ul class="bq-sub">
              <li>Local detours tie up a fixed global fleet and raise freight rates worldwide.</li>
              <li>Vulnerability depends on shared fleets and routes, not just direct passage exposure.</li>
            </ul>
          </li>
          <li>
            <strong>Two questions</strong>
            <ol class="bq-enum">
              <li>When does shipping dependence become vulnerability?</li>
              <li>How large are disruption losses, and who bears them?</li>
            </ol>
          </li>
        </ul>
      `,
    },

    {
      key: "3/paper",
      slideId: "paper",
      layout: "prose",
      canvas: false,
      title: "This paper: when shipping dependence becomes vulnerability",
      label: "This paper",
      start: 150,
      end: 240,
      copy: `
        <ol class="bq-enum" style="margin-top:0">
          <li style="font-size:25px;margin-bottom:20px">
            Derive a <strong>sufficient statistic</strong> for maritime vulnerability (Prop.&nbsp;2).
            <ul class="bq-sub" style="margin-top:8px">
              <li style="font-size:21.5px"><strong>Exogenous trade costs:</strong> welfare loss <span data-math="\\approx"></span> <span class="c-blue">trade exposure</span> <span data-math="\\times"></span> <span class="c-red">cost response</span> <span data-math="+"></span> <span class="c-blue">producer prices</span>.</li>
            </ul>
          </li>
          <li style="font-size:25px;margin-bottom:20px">
            Measure <span class="c-blue">exposure</span>, <span class="c-teal">detours</span>, and <span class="c-red">vessel loops</span> from <strong>1,606 ship schedules</strong> ($5.8T trade, 768 ports).
            <ul class="bq-sub" style="margin-top:8px">
              <li style="font-size:21.5px"><strong>Foreign dependence is pervasive:</strong> median trade spends <strong>78%</strong> in foreign EEZs (<strong>22.2%</strong> rival bloc).</li>
              <li style="font-size:21.5px"><strong>Chokepoints are highly connected:</strong> multi-stop loops place <strong>25–43%</strong> of world slots within three calls of Suez, Malacca, or Taiwan.</li>
            </ul>
          </li>
          <li style="font-size:25px;margin-bottom:20px">
            Endogenize <span class="c-blue">cargo routing</span> and <span class="c-red">multi-stop fleet supply</span> in a quantitative spatial model.
            <ul class="bq-sub" style="margin-top:8px">
              <li style="font-size:21.5px">Local detours cascade across shared fleets and loops when <strong>both demand and supply elasticities are low</strong>.</li>
              <li style="font-size:21.5px"><strong>Red Sea validation:</strong> passes <strong>Ad&atilde;o–Costinot–Donaldson (2025) <em>J</em>-tests</strong>, rejecting fixed freight; exposure alone fits <strong>6%</strong> vs. <strong>97%</strong> for Prop.&nbsp;2.</li>
            </ul>
          </li>
          <li style="font-size:25px;margin-bottom:0">
            Quantify <strong>global closures</strong>, a <strong>Taiwan blockade</strong>, and <strong>counterblockades</strong>.
            <ul class="bq-sub" style="margin-top:8px">
              <li style="font-size:21.5px"><strong>Shipping supply multiplies losses 4–6&times; and flips rankings:</strong> Bab el-Mandeb and Malacca top <strong>$1T</strong>; shared fleets and loops drive <strong>&gt;90%</strong> of freight costs.</li>
              <li style="font-size:21.5px"><strong>Selective blockades shift who loses:</strong> Taiwan loses <strong>10.8 pp</strong> while China gains modestly; <strong>Taiwan + Malacca</strong> flips China and lifts <strong>Sunda ~8&times;</strong>.</li>
            </ul>
          </li>
        </ol>
      `,
    },

    {
      key: "4/quadrant",
      slideId: "lit_quadrant",
      layout: "prose",
      canvas: false,
      title: "Where does this paper sit?",
      label: "Literature map",
      start: 240,
      end: 285,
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
                Hummels et al. (2009); Kalouptsidi (2014); Ignatenko (2024)<br>
                Greenwood &amp; Hanson (2015); Co&scedil;ar &amp; Demir (2018)
              </td>
              <td class="cell">
                Hummels &amp; Schaur (2013); Wong (2022); Jiao et al. (2026)<br>
                Brancaccio et al. (2024, 2025); Baslandze &amp; Fuchs (2026)
              </td>
            </tr>
            <tr>
              <td class="row-head c-blue">General<br>equilibrium</td>
              <td class="cell">
                <strong>Trade &amp; macro:</strong> Asturias (2020); Alessandria et al. (2023); Co&scedil;ar et al. (2024); Bai, Fern&aacute;ndez-Villaverde et al. (2026, <em>AER</em>)
                <div class="q-sub">
                  <strong class="c-red">+ Fleet supply:</strong> Dunn &amp; Leibovici (2026); Bai, Fern&aacute;ndez-Villaverde, Li, Marto &amp; Zanetti (2026)
                </div>
              </td>
              <td class="cell is-focus">
                <strong class="c-blue">Demand &amp; ports:</strong> Allen &amp; Arkolakis (2022); Ganapati, Wong &amp; Ziv (2024); Heiland et al. (2025); Fuchs &amp; Wong (2026); Astier (2026); Massoni (2026)
                <div class="q-sub">
                  <strong class="c-red">+ Fleet supply:</strong> Brancaccio et al. (2020); Fally &amp; Fosgerau (2026); Chowdhry et al. (2026);<br>
                  <strong class="c-red">This paper: Fuchs, Leibovici &amp; Wong (2026)</strong>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <ul class="bq-list tight">
          <li><strong class="c-blue">Spatial trade meets vessel supply:</strong> embeds <strong>multi-stop cargo routing</strong> and <strong>port congestion</strong> with <strong class="c-red">fixed round-trip fleets</strong> in global GE.</li>
          <li><strong class="c-red">Core theoretical contribution:</strong> tractable <strong>indivisible, rotational liner supply</strong> — complementary legs, flexible loading, empty backhauls, and shared fleet rentals.</li>
        </ul>
      `,
    },

    {
      key: "4/literature",
      slideId: "lit_list",
      layout: "prose",
      canvas: false,
      title: "Related literature and contribution",
      label: "Related literature",
      start: 285,
      end: 325,
      copy: `
        <ul class="bq-list compact">
          <li>
            <strong>Spatial transport networks and open-economy welfare</strong>
            <ul class="bq-sub">
              <li>Allen–Arkolakis (2014, 2022); Fajgelbaum–Schaal (2020); Fan–Luo (2020); Jaworski et al. (2023); Fuchs–Wong (2026); Allen, Fuchs &amp; Wong (2025); Baqaee–Farhi (2019, 2024).</li>
              <li><strong class="c-blue">Contribution:</strong> couples sequential cargo routing with <span class="c-red">multi-stop fleet supply</span> in global GE; preserves exact hat and closed-form exposure statistics.</li>
            </ul>
          </li>
          <li>
            <strong>Shipping markets, chokepoints, and fleet reallocation</strong>
            <ul class="bq-sub">
              <li>Kalouptsidi (2014); Brancaccio et al. (2020, 2026); Wong (2022); Ganapati et al. (2024); Heiland et al. (2025); Dunn–Leibovici (2024); Bai et al. (2026); Chowdhry et al. (2026); Verschuur et al. (2025); Brockhaus et al. (2026).</li>
              <li><strong class="c-red">Contribution:</strong> embeds tractable round-trip rotations and shared carrier pools globally; validates untargeted Red Sea rerouting and freight via <strong>ACD (2025)</strong>.</li>
            </ul>
          </li>
          <li>
            <strong>Geoeconomics, asymmetric dependence, and resilience</strong>
            <ul class="bq-sub">
              <li>Hirschman (1945); Baldwin (1985); Farrell–Newman (2019); Clayton et al. (2024, 2026); Mohr–Trebesch (2025); Antr&agrave;s–Chor (2022); Grossman et al. (2023); Kleinman et al. (2026).</li>
              <li><strong class="c-amber">Contribution:</strong> shows how shared hubs, coastal waters, and mobile fleets separate vulnerability from bilateral trade and activate dormant straits.</li>
            </ul>
          </li>
        </ul>
      `,
    },

    // =======================================================================
    // 1. FRAMEWORK & EMPIRICAL FACTS (Agenda + Slides 5–10)
    // =======================================================================
    {
      key: "5/agenda",
      slideId: "agenda1",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Section 1",
      start: 325,
      end: 335,
      print: false,
      copy: agendaHtml(1),
    },

    {
      key: "5/framework",
      slideId: "framework",
      layout: "prose",
      canvas: false,
      title: "Framework: what do we need to measure?",
      label: "Sufficient statistic",
      start: 335,
      end: 410,
      copy: `
        <ul class="bq-list compact">
          <li>
            <strong>Starting point (exogenous trade costs, as in prior literature):</strong>
            <ul class="bq-sub">
              <li>Countries trade over a maritime network <span data-math="(\\mathcal{N},\\mathcal{E})"></span> taking lane costs <span data-math="\\kappa_e"></span> as given; we endogenize <span data-math="\\kappa_e"></span> in Section&nbsp;2.</li>
              <li>Importers choose where to buy and which route to take; a small disruption <span data-math="\\delta"></span> shifts lane costs <span data-math="\\kappa_e"></span> and producer prices.</li>
            </ul>
          </li>
          <li>
            Building on <strong>Allen &amp; Arkolakis (2022)</strong> and <strong>Allen, Fuchs &amp; Wong (2025)</strong>, country <span data-math="m"></span>'s first-order welfare loss is:
            <div class="bq-eq" data-display="true" data-math="\\sum_{e\\in\\mathcal{E}} \\underbrace{\\textcolor{#3333b3}{\\Xi^X_{m,e}}}_{\\text{exposure}} \\;\\times\\; \\underbrace{\\frac{\\partial\\log\\kappa_e}{\\partial\\delta}}_{\\substack{\\textcolor{#007a72}{\\text{exogenous detour}}\\\\[2pt] +\\,\\textcolor{#b22c2c}{\\text{endog. freight \\& ports (Sec.\\ 2)}}}} \\;+\\; \\text{producer prices}"></div>
            <ul class="bq-sub">
              <li><span class="c-blue" data-math="\\Xi^X_{m,e}"></span>: value of country <span data-math="m"></span>'s purchases routed through lane <span data-math="e"></span>.</li>
              <li><strong>What makes chokepoints special (Sec.&nbsp;2):</strong> they concentrate <em>both</em> <span class="c-blue">demand</span> and <span class="c-red">vessel supply</span> — complementarity across shared fleets and loops creates large <strong>freight multipliers</strong> even on lanes with <em>no physical detour</em>.</li>
            </ul>
          </li>
          <li>First in the data, we measure <span class="c-blue">exposure</span>, <span class="c-teal">geography</span>, and <span class="c-red">shipping supply</span>.</li>
        </ul>
      `,
    },

    {
      key: "6/rotations",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "Global liner network",
      start: 410,
      end: 455,
      print: false,
      state: { mode: "global_network" },
      mapHeading: `<span class="map-kicker">1,606 scheduled liner services &middot; 4,817 legs &middot; 768 ports</span><span class="map-meta">Hover ports for TEU &amp; trade</span>`,
      legend: `<span class="legend-item"><i class="legend-line" style="background:#64748b;opacity:.45"></i>Feeder (&lt;2M TEU)</span><span class="legend-item"><i class="legend-line" style="background:#3b42c4"></i>Regional</span><span class="legend-item"><i class="legend-line" style="background:#1e1f85;height:4px"></i>Trunk (&gt;55M TEU)</span>`,
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Data:</strong> containership registry and schedules (<strong>1,606 services</strong>, <strong>5,245 ships</strong>, <strong>768 ports</strong>) plus <strong>$5.8T</strong> BACI container trade.</li>
          <li>
            <strong>1. Rotation (supply):</strong> directed legs link consecutive port calls; summing vessel TEU <span data-math="\\times"></span> sailings gives annual offered slots <span class="c-red" data-math="T_e"></span>.
          </li>
          <li class="bq-dim">
            <strong>2. Trade &amp; traffic (demand):</strong> assign BACI 2023 flows onto schedules within capacity (<span class="c-blue" data-math="F_e\\le T_e"></span>) to recover exposure <span class="c-blue" data-math="\\Xi^X_{m,e}"></span>.
          </li>
        </ul>
      `,
    },
    {
      key: "6/irina",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "MSC Irina rotation",
      start: 455,
      end: 495,
      state: { mode: "irina_rotation" },
      mapHeading: `<span class="map-kicker">Actual rotation: Premier Alliance/MSC MD5/Jade (13 legs)</span><span class="map-meta">Hover port calls for annual slots</span>`,
      legend: `<span class="legend-item"><i class="legend-line" style="background:#b22c2c"></i>MSC Irina / MD5 loop</span><span class="legend-item"><i class="legend-swatch" style="background:#3333b3;border-radius:50%"></i>Scheduled port call</span><span class="legend-item"><i class="legend-line" style="background:#94a3b8;opacity:.5"></i>Other 1,605 services</span>`,
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Example: <em>MSC Irina</em> (MD5/Jade)</strong> sails a 13-leg closed loop: Qingdao &rarr; Busan &rarr; Shanghai &rarr; Yantian &rarr; Singapore &rarr; Vizhinjam &rarr; Sines &rarr; Valencia &rarr; Gioia Tauro &rarr; back to Asia.</li>
          <li>Summing vessel capacity <span data-math="\\times"></span> annual sailings across all <strong>1,606 loops</strong> yields <strong>2.07 bn TEU/yr</strong> across 4,817 port pairs (10,457 ocean hex segments).</li>
          <li>Press <strong>&rarr;</strong> to assign $5.8T BACI trade flows onto the network and locate chokepoint bottlenecks.</li>
        </ul>
      `,
    },
    {
      key: "6/flows",
      slideId: "data",
      layout: "split",
      canvas: true,
      title: "Data: vessel rotations build the lane network",
      label: "Chokepoint traffic",
      start: 495,
      end: 535,
      state: { mode: "chokepoint_flows" },
      mapHeading: `<span class="map-kicker">67.7% of world container traffic crosses eight chokepoints</span><span class="map-meta">Hover chokepoints for $B &amp; slots</span>`,
      legend: `<span class="legend-item"><i class="legend-swatch" style="background:#b22c2c;border-radius:50%"></i>Major chokepoint (routed $)</span><span class="legend-item"><i class="legend-line" style="background:#142473;height:4px"></i>High-value trade lanes</span>`,
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Trade &amp; traffic (demand):</strong> assign BACI 2023 container trade ($5.8T) onto actual schedules subject to slot capacity (<span class="c-blue" data-math="F_e \\le T_e"></span>).</li>
          <li>Route weights yield country-lane exposure <span class="c-blue" data-math="\\Xi^X_{m,e}"></span> and fit held-out U.S. shipment records.</li>
          <li><strong>67.7% of world container traffic</strong> crosses just eight maritime chokepoints — led by Taiwan Strait ($1.88T) and Malacca ($1.61T).</li>
        </ul>
      `,
    },

    makeFact1Step({ key: "7/us",       label: "Fact 1 · U.S. exposure",   start: 535, end: 558, print: false, revealStage: 1, resetView: "us_cn" }),
    makeFact1Step({ key: "7/exposure", label: "Fact 1 · U.S. vs. China",  start: 558, end: 582, print: true,  revealStage: 2, resetView: "us_cn" }),
    makeFact1Step({ key: "7/ratio",    label: "Fact 1 · China / U.S.",    start: 582, end: 600, print: false, revealStage: 2, resetView: "ratio" }),

    makeFact2IrinaStep({ key: "8/eez-irina", label: "Fact 2 · Foreign EEZs", start: 600, end: 625, print: true,  resetView: "own_foreign" }),
    makeFact2IrinaStep({ key: "8/eez-blocs", label: "Fact 2 · UN blocs",     start: 625, end: 645, print: false, resetView: "blocs" }),
    {
      key: "8/eez-world",
      slideId: "fact2_world",
      layout: "prose",
      canvas: false,
      title: "Fact 2: Foreign dependence is pervasive",
      label: "Fact 2 · Global EEZs",
      start: 645,
      end: 690,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>Aggregating across all routed trade and countries (EEZs and UN voting blocs, Bailey et al., 2017):</li>
        </ul>
        <div class="fig-stage">
          <img class="fig-img" style="max-height:450px" src="assets/figs/eez_composition.png" alt="Global EEZ composition">
        </div>
        <ul class="bq-list tight">
          <li><strong>Foreign waters:</strong> <strong>78%</strong> of the median country's maritime footprint lies inside foreign EEZs.</li>
          <li><strong>Rival waters:</strong> <strong>22.2%</strong> crosses opposing countries' waters — friendshoring does not eliminate rival transit.</li>
        </ul>
      `,
    },

    makeFact3Step({ key: "9/detours",         label: "Fact 3 · Global detour risk",  start: 690, end: 712, print: true,  focus: "global_risk" }),
    makeFact3Step({ key: "9/detours-taiwan",  label: "Fact 3 · Taiwan bypass (+4%)", start: 712, end: 734, print: false, focus: "taiwan" }),
    makeFact3Step({ key: "9/detours-malacca", label: "Fact 3 · Malacca (+236%)",     start: 734, end: 755, print: false, focus: "hex_40348" }),

    makeFact4Step({ key: "10/loops-direct", label: "Fact 4 · Direct Suez (5.0%)",  start: 755, end: 778, print: false, hopChoke: "suez", hopMax: 0 }),
    makeFact4Step({ key: "10/loops-1hop",   label: "Fact 4 · +1 call (13.9%)",     start: 778, end: 800, print: false, hopChoke: "suez", hopMax: 1 }),
    makeFact4Step({ key: "10/loops",        label: "Fact 4 · ≤3 calls (25.1%)",    start: 800, end: 825, print: true,  hopChoke: "suez", hopMax: 3 }),

    // =======================================================================
    // 2. QUANTITATIVE MODEL & MECHANISM (Agenda + Slides 11–19)
    // =======================================================================
    {
      key: "11/agenda",
      slideId: "agenda2",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Section 2",
      start: 825,
      end: 835,
      print: false,
      copy: agendaHtml(2),
    },

    {
      key: "11/exog-net",
      slideId: "intuition_exog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (1/2): a simple network with exogenous freight",
      label: "1. Network setup",
      start: 835,
      end: 855,
      print: false,
      state: { mode: "simple_exog", stage: 1 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Origin <span data-math="O"></span> ships to destination <span data-math="D"></span> via preferred chokepoint <span data-math="c"></span> (high <span data-math="\\pi_c"></span>) or longer bypasses <span data-math="b_1,b_2"></span>.</li>
        </ul>
      `,
    },
    {
      key: "11/exog-base",
      slideId: "intuition_exog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (1/2): a simple network with exogenous freight",
      label: "2. Fixed freight supply",
      start: 855,
      end: 875,
      print: false,
      state: { mode: "simple_exog", stage: 2 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Under exogenous freight (<span data-math="\\bar q_c"></span> flat), steep cargo demand (<span data-math="\\varepsilon=\\theta\\xi\\ll 1"></span>) clears at baseline volume <span data-math="S_c^0"></span>.</li>
        </ul>
      `,
    },
    {
      key: "11/exog",
      slideId: "intuition_exog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (1/2): a simple network with exogenous freight",
      label: "3. Direct detour only",
      start: 875,
      end: 895,
      state: { mode: "simple_exog", stage: 3 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Origin <span data-math="O"></span> ships to destination <span data-math="D"></span> via preferred chokepoint <span data-math="c"></span> or longer bypasses <span data-math="b_1,b_2"></span>; freight is fixed at <span data-math="\\bar q_c"></span>.</li>
        </ul>
        <div class="canvas-bottom-eq">
          <div class="bq-eq" style="margin:0 0 8px;padding:6px 12px;font-size:25px" data-display="true" data-math="\\tau_{OD}=\\Bigl(\\sum_{m\\in\\{c,b_1,b_2\\}}\\kappa_m^{-\\theta}\\Bigr)^{-1/\\theta} \\quad\\Longrightarrow\\quad \\mathrm{d}\\log\\tau_{OD} = \\underbrace{\\textcolor{#3333b3}{\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c}}_{\\text{direct detour only }(\\mathrm{d}q_m=0)}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0"><strong>Exogenous freight (<span data-math="\\mathrm{d}q_m=0"></span>):</strong> trade cost rises only by <span data-math="\\pi_c"></span> times the physical detour; bypasses stay untouched.</li>
          </ul>
        </div>
      `,
    },
    {
      key: "11/endog-loop",
      slideId: "intuition_endog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (2/2): closed-loop fleet and endogenous freight",
      label: "1. Closed-loop fleet",
      start: 895,
      end: 918,
      print: false,
      state: { mode: "simple_endog", stage: 1 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Now ships from a fixed fleet <span class="c-red" data-math="(K,\\rho)"></span> must sail a closed round trip (returning on leg <span class="c-red" data-math="R"></span>) — giving upward-sloping supply <span class="c-red" data-math="S_c^{S,0}"></span>.</li>
        </ul>
      `,
    },
    {
      key: "11/endog-shift",
      slideId: "intuition_endog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (2/2): closed-loop fleet and endogenous freight",
      label: "2. Excess demand wedge",
      start: 918,
      end: 940,
      print: false,
      state: { mode: "simple_endog", stage: 2 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>A detour <span class="c-blue" data-math="\\mathrm{d}d_c>0"></span> ties up vessels and shifts <span class="c-red">supply left faster than steep cargo demand</span> (<span class="c-red" data-math="\\Delta_S < \\Delta_D < 0"></span>), opening excess demand.</li>
        </ul>
      `,
    },
    {
      key: "11/endog",
      slideId: "intuition_endog",
      layout: "canvas-top",
      canvas: true,
      title: "Intuition (2/2): closed-loop fleet and endogenous freight",
      label: "3. Freight jump & ripples",
      start: 940,
      end: 965,
      state: { mode: "simple_endog", stage: 3 },
      renderCopy: (st) => `
        <div class="view-bar interactive-allow" style="margin-bottom:0">
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0">Chokepoint <span data-math="c"></span> concentrates <strong>both</strong> <span class="c-blue">demand</span> and <span class="c-red">fleet <span data-math="K"></span></span> on a closed loop — detours tie up ships.</li>
          </ul>
          <div class="ctrl-card" style="padding:5px 12px;white-space:nowrap;flex-shrink:0">
            <span class="ctrl-label">Detour shock:</span>
            <input class="ctrl-slider" style="width:110px" type="range" id="shockSlider" min="0.4" max="1.4" step="0.1" value="${st.shockSize || 1.0}">
            <span class="ctrl-readout" style="min-width:44px">${((st.shockSize || 1.0) * 100).toFixed(0)}%</span>
          </div>
        </div>
        <div class="canvas-bottom-eq">
          <div class="bq-eq" style="margin:0 0 8px;padding:6px 12px;font-size:25px" data-display="true" data-math="\\mathrm{d}\\log q_c = \\frac{\\Delta_D - \\Delta_S}{\\varepsilon_D + \\varepsilon_S} > 0 \\quad\\Longrightarrow\\quad \\mathrm{d}\\log\\tau_{OD} = \\underbrace{\\textcolor{#3333b3}{\\pi_c\\,\\mathrm{d}\\log\\bar\\kappa_c}}_{\\text{direct detour}} + \\underbrace{\\sum_{m\\in\\{c,b_1,b_2\\}}\\textcolor{#b22c2c}{\\pi_m\\,\\xi_m\\,\\mathrm{d}\\log q_m}}_{\\text{endogenous freight across }c,b_1,b_2}"></div>
          <ul class="bq-list tight" style="margin:0">
            <li style="margin:0"><strong>Complementarity &amp; multiplier:</strong> tying up shared ships amplifies <span data-math="q_c"></span> and spills onto bypasses and return leg <span data-math="R"></span> (<span data-math="q_R\\uparrow"></span>).</li>
          </ul>
        </div>
      `,
      bindCopy: (root, st, { updateInteractive }) => {
        const s = root.querySelector("#shockSlider");
        if (s) s.oninput = (e) => updateInteractive({ shockSize: Number(e.target.value) });
      },
    },

    {
      key: "12/stage1",
      slideId: "stage1",
      layout: "prose",
      canvas: false,
      title: "Trade and shipping (1/3): Cargo demand",
      label: "Model · Stage 1",
      start: 965,
      end: 1000,
      copy: `
        <ul class="bq-list tight">
          <li>At given lane costs <span data-math="\\kappa_e"></span>, sourcing, routing, and the location of activity determine which shipping links cargo uses.</li>
        </ul>
        ${jointArchHtml(1)}
      `,
    },

    {
      key: "13/demand",
      slideId: "demand",
      layout: "prose",
      canvas: false,
      title: "Cargo demand: recursive access and link gravity",
      label: "Cargo demand",
      start: 1000,
      end: 1065,
      copy: `
        <ul class="bq-list compact">
          <li>
            Sequential Fr&eacute;chet routing (Fuchs–Wong, 2026) with common elasticity (<span data-math="\\theta_R=\\theta=\\sigma-1"></span>) yields <strong>recursive access</strong>:
            <div class="bq-eq" style="margin:14px 0" data-display="true" data-math="\\mathcal{P}_i = \\frac{y_i}{\\mathcal{Q}_i} + \\sum_{e:j(e)=i} \\kappa_e^{-\\theta}\\mathcal{P}_{i(e)}, \\qquad \\mathcal{Q}_i = \\frac{E_i}{\\mathcal{P}_i} + \\sum_{e:i(e)=i} \\kappa_e^{-\\theta}\\mathcal{Q}_{j(e)}."></div>
            <ul class="bq-sub">
              <li><strong>Inward access</strong> <span data-math="\\mathcal{P}_i"></span>: goods reachable at <span data-math="i"></span>; &nbsp;<strong>outward access</strong> <span data-math="\\mathcal{Q}_i"></span>: spending reachable from <span data-math="i"></span>.</li>
            </ul>
          </li>
          <li>
            Collapsing all <span data-math="N^2"></span> origin–destination pairs gives <strong>link-level shipping demand</strong>:
            <div class="bq-eq-wrap"><div class="bq-eq boxed" data-display="true" data-math="\\textcolor{#3333b3}{S_e^D} = \\frac{\\Xi_e}{v_e} = \\frac{1}{v_e}\\,\\kappa_e^{-\\theta}\\,\\textcolor{#3333b3}{\\mathcal{P}_{i(e)}\\,\\mathcal{Q}_{j(e)}}"></div></div>
          </li>
          <li>When a lane gets expensive, cargo switches routes or suppliers; hubs draw traffic through neighbor access.</li>
        </ul>
      `,
    },

    {
      key: "14/stage2",
      slideId: "stage2",
      layout: "prose",
      canvas: false,
      title: "Trade and shipping (2/3): Vessel supply",
      label: "Model · Stage 2",
      start: 1065,
      end: 1100,
      copy: `
        <ul class="bq-list tight">
          <li>A fixed fleet <span data-math="K_h"></span> allocates ships across closed loops: legs on a loop are complements; other loops are substitutes.</li>
        </ul>
        ${jointArchHtml(2)}
      `,
    },

    {
      key: "15/supply-hard",
      slideId: "supply_hard",
      layout: "prose",
      canvas: false,
      title: "Vessel supply (1/2): why closed loops are hard",
      label: "Loop supply problem",
      start: 1100,
      end: 1165,
      copy: `
        <ul class="bq-list compact">
          <li>
            Carriers (fleet <span data-math="h"></span>, <span data-math="K_h"></span> ship days, ship-day cost <span data-math="\\rho_h"></span>) choose a closed loop <span data-math="r\\in\\mathcal{O}_h"></span> and load shares <span data-math="u_e\\in[0,1]"></span>:
            <div class="bq-eq" data-display="true" data-math="\\max_{r\\in\\mathcal{O}_h,\\;\\{u_e\\in[0,1]\\}} \\;\\sum_{e\\in r} \\Bigl[\\underbrace{\\textcolor{#3333b3}{q_e}\\,\\textcolor{#007a72}{u_e}}_{\\text{freight }\\times\\text{ load}} - c_{he}(u_e) - \\underbrace{\\rho_h d_e}_{\\text{ship-day cost }\\times\\text{ days}}\\Bigr] + \\varepsilon_{hr}."></div>
          </li>
          <li>
            Why deterministic full-capacity loops (<span data-math="u_e=1,\\;\\varepsilon_{hr}=0"></span>) break down:
            <ol class="bq-enum">
              <li><strong>Combinatorial cycles:</strong> candidate closed loops explode in ports; discrete switching jumps.</li>
              <li><strong>Indeterminate leg prices:</strong> rigid 1:1 co-production pins down only <span data-math="\\sum_{e\\in r}q_e"></span>, not each <span data-math="q_e"></span>.</li>
              <li><strong>Zero-price backhauls:</strong> imbalanced trade floods return legs <span data-math="\\Rightarrow q_2=0"></span>.</li>
            </ol>
          </li>
          <li>Unlike cargo, serving a lane moves the ship and requires a closed round trip — when trips get longer, the same fleet supplies less shipping.</li>
        </ul>
      `,
    },

    {
      key: "16/supply-gravity",
      slideId: "supply_gravity",
      layout: "prose",
      canvas: false,
      title: "Vessel supply (2/2): rotational supply gravity",
      label: "Supply gravity",
      start: 1165,
      end: 1230,
      copy: `
        <ul class="bq-list compact">
          <li>
            Flexible loading (<span data-math="u_{he}\\in(0,1)"></span>) and Gumbel loops give a convex fleet problem; Hotelling yields <strong>supply gravity</strong>:
            <div class="bq-eq-wrap"><div class="bq-eq boxed" data-display="true" data-math="\\textcolor{#b22c2c}{S_{he}^S} = K_h\\frac{\\partial\\rho_h}{\\partial q_e} = \\widetilde\\Lambda_h\\,W_{he}\\,\\textcolor{#b22c2c}{\\mathcal{P}^S_{h,i(e)}\\,\\mathcal{Q}^S_{h,j(e)}}\\,u_{he}^{1-1/\\zeta}"></div></div>
          </li>
          <li>
            Three properties parallel cargo demand while linking legs along a loop:
            <ol class="bq-enum">
              <li><strong>Convexity:</strong> <span data-math="\\rho_h(q)"></span> is convex and degree-one homogeneous <span data-math="\\Rightarrow"></span> upward-sloping supply, symmetric cross-effects.</li>
              <li><strong>Round-trip coupling:</strong> longer trips shrink <span data-math="W_{he}"></span> on every leg of the loop and bid up the ship-day cost <span data-math="\\rho_h"></span> across oceans.</li>
              <li><strong>Single-leg limit (<span data-math="\\varphi\\to 0^+"></span>):</strong> shuts off loop chaining and reduces supply to standard CES fleet allocation.</li>
            </ol>
          </li>
          <li>Supply depends only on relative rates <span data-math="q_e/\\rho_h"></span>, so counterfactuals require no baseline freight-rate data.</li>
        </ul>
      `,
    },

    {
      key: "17/stage3",
      slideId: "stage3",
      layout: "prose",
      canvas: false,
      title: "Trade and shipping (3/3): Closing the fixed point",
      label: "Model · Stage 3",
      start: 1230,
      end: 1275,
      copy: `
        <ul class="bq-list tight">
          <li><strong class="c-red">Freight clearing:</strong> each freight rate <span data-math="q_e"></span> reconciles the cargo demanding a lane (<span data-math="S_e^D"></span>) with the vessels supplying it (<span data-math="S_e^S"></span>).</li>
          <li><strong class="c-blue">Two-way fixed point:</strong> transport costs <span data-math="\\kappa_e"></span> shape trade, while trade feeds back via <span class="c-red">freight <span data-math="q_e"></span></span> and <span class="c-teal">port traffic <span data-math="\\Theta_p"></span></span>.</li>
        </ul>
        ${jointArchHtml(3)}
      `,
    },

    makeMech1Step({ key: "18/mech-1",       label: "Channel 1 · Fixed freight",  start: 1275, end: 1296, print: false, revealed: 1 }),
    makeMech1Step({ key: "18/mech-2",       label: "Channel 2 · Local 1-leg",    start: 1296, end: 1318, print: false, revealed: 2 }),
    makeMech1Step({ key: "18/mechanism-sd", label: "Channel 3 · Fleets & loops", start: 1318, end: 1340, print: true,  revealed: 3 }),

    {
      key: "19/mechanism-welfare",
      slideId: "mech2",
      layout: "prose",
      canvas: false,
      title: "Mechanism (2/2): welfare and who bears the loss",
      label: "Prop. 2 sufficient statistic",
      start: 1340,
      end: 1405,
      copy: `
        <ul class="bq-list compact">
          <li>
            One disruption generates two distinct exposures (Prop.&nbsp;2):
            <ul class="bq-sub">
              <li><strong class="c-blue">Routed exposure (<span data-math="\\Xi_m^X"></span>):</strong> lanes country <span data-math="m"></span>'s own cargo physically traverses.</li>
              <li><strong class="c-red">Capacity exposure (<span data-math="\\Xi_m^S"></span>):</strong> lanes served by its carriers' fleets — unexposed countries still lose when freight rises.</li>
            </ul>
          </li>
          <li><strong>Producer prices (<span data-math="\\mathcal{T}_m"></span>):</strong> some countries can even gain if higher rival delivery costs shift demand toward their goods.</li>
          <li>
            <strong>Tripartite welfare sufficient statistic (Prop.&nbsp;2):</strong>
            <div class="bq-eq-wrap"><div class="bq-eq boxed" data-display="true" data-math="-E_m\\,\\partial_g\\log W_m \\;=\\; \\underbrace{\\textcolor{#007a72}{S_{m,g}}}_{\\text{1. direct exposure}} \\;+\\; \\underbrace{\\textcolor{#b22c2c}{F_{m,g}^{\\mathrm{dir}}+F_{m,g}^{\\mathrm{pool}}+F_{m,g}^{\\mathrm{loop}}}+\\textcolor{#007a72}{C_{m,g}}}_{\\text{2. shipping capacity \\& port relief}} \\;+\\; \\underbrace{\\textcolor{#3333b3}{\\mathcal{T}_{m,g}}}_{\\text{3. producer prices}}"></div></div>
          </li>
        </ul>
      `,
    },

    // =======================================================================
    // 3. DIAGNOSTIC & RED SEA VALIDATION (Agenda + Slides 20–23)
    // =======================================================================
    {
      key: "20/agenda",
      slideId: "agenda3",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Section 3",
      start: 1405,
      end: 1415,
      print: false,
      copy: agendaHtml(3),
    },

    makeDiagStep({ key: "20/diag-a",     label: "Diagnostic (A) · Direct (6%)",   start: 1415, end: 1435, print: false, revealed: 1 }),
    makeDiagStep({ key: "20/diag-b",     label: "Diagnostic (B) · +Capacity (77%)", start: 1435, end: 1455, print: false, revealed: 2 }),
    makeDiagStep({ key: "20/diagnostic", label: "Diagnostic (C) · Full Prop. 2 (97%)", start: 1455, end: 1475, print: true, revealed: 3 }),

    {
      key: "21/rs-obs",
      slideId: "redsea_vessels",
      layout: "prose",
      canvas: false,
      title: "Validation: Red Sea vessels redeploy around the Cape",
      label: "Red Sea · Observed GFW",
      start: 1475,
      end: 1500,
      print: false,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>Feed only carriers' observed <strong>82% Suez withdrawal</strong> into the baseline — vessel routes, cargo, and freight are untargeted.</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card">
            <div class="fig-title">Observed vessel shifts (GFW)</div>
            <img class="fig-img" style="max-height:385px" src="assets/figs/rs_observed_vessels.png" alt="Observed vessel shifts">
          </div>
          <div class="fig-card is-dim">
            <div class="fig-title">Model prediction (multi-stop GE)</div>
            <img class="fig-img" style="max-height:385px" src="assets/figs/rs_model_vessels.png" alt="Model predicted vessel shifts">
          </div>
        </div>
        <div style="text-align:center;font-size:18px;margin-bottom:8px">
          <span style="color:#0072b2;font-weight:700">&mdash;&mdash;</span> Route use rises &nbsp;&nbsp;&nbsp;&nbsp;
          <span style="color:#d55e00;font-weight:700">&mdash;&mdash;</span> Route use falls
        </div>
        <ul class="bq-list tight">
          <li><strong>Observed AIS shifts (GFW):</strong> Suez collapses and Cape capacity rises <strong>83%</strong> of Suez volume.</li>
        </ul>
      `,
    },
    {
      key: "21/redsea-vessels",
      slideId: "redsea_vessels",
      layout: "prose",
      canvas: false,
      title: "Validation: Red Sea vessels redeploy around the Cape",
      label: "Red Sea · Data vs. Model",
      start: 1500,
      end: 1525,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>Feed only carriers' observed <strong>82% Suez withdrawal</strong> into the baseline — vessel routes, cargo, and freight are untargeted.</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card">
            <div class="fig-title">Observed vessel shifts (GFW)</div>
            <img class="fig-img" style="max-height:385px" src="assets/figs/rs_observed_vessels.png" alt="Observed vessel shifts">
          </div>
          <div class="fig-card">
            <div class="fig-title">Model prediction (multi-stop GE)</div>
            <img class="fig-img" style="max-height:385px" src="assets/figs/rs_model_vessels.png" alt="Model predicted vessel shifts">
          </div>
        </div>
        <div style="text-align:center;font-size:18px;margin-bottom:8px">
          <span style="color:#0072b2;font-weight:700">&mdash;&mdash;</span> Route use rises &nbsp;&nbsp;&nbsp;&nbsp;
          <span style="color:#d55e00;font-weight:700">&mdash;&mdash;</span> Route use falls
        </div>
        <ul class="bq-list tight">
          <li><strong>Cape redeployment matches:</strong> Cape capacity rises <strong>83%</strong> of Suez volume in data vs. <strong>93%</strong> in the model.</li>
        </ul>
      `,
    },
    {
      key: "21/redsea-cape-live",
      slideId: "redsea_cape_live",
      layout: "split",
      canvas: true,
      title: "Live Cape detour & fleet absorption calculator",
      label: "Red Sea · Interactive Cape",
      start: 1525,
      end: 1555,
      print: false,
      state: { mode: "suez_cape_live" },
      renderMapHeading: (st) => {
        const d = detourStats(st.vesselKnots || 18);
        return `<span class="map-kicker">Cape of Good Hope diversion (+3,500 nm)</span><span class="map-meta">+${d.extraDays} days/leg at ${st.vesselKnots || 18} kt</span>`;
      },
      legend: `<span class="legend-item"><i class="legend-line dashed" style="color:#b22c2c"></i>−82% Suez transits</span><span class="legend-item"><i class="legend-line" style="background:#007a72"></i>Cape diversion</span>`,
      renderCopy: (st) => {
        const d = detourStats(st.vesselKnots || 18);
        return `
          <ul class="bq-list split-scale">
            <li><strong>Interactive detour calculator:</strong> adjust container vessel speed to see how rerouting around Africa absorbs effective global fleet capacity.</li>
            <li>Even at higher steaming speeds, longer round trips tie up shared vessels and tighten capacity worldwide.</li>
          </ul>
          <div class="kpi-strip">
            <div class="kpi-box"><div class="kpi-label">Suez transit</div><div class="kpi-num c-blue">${d.baseDays} d</div></div>
            <div class="kpi-box"><div class="kpi-label">Added detour</div><div class="kpi-num c-teal">+${d.extraDays} d</div></div>
            <div class="kpi-box"><div class="kpi-label">Fleet absorbed</div><div class="kpi-num c-red">~${d.absorbed}%</div></div>
          </div>
        `;
      },
      renderControls: (st) => {
        const k = st.vesselKnots || 18;
        return `<div class="ctrl-card"><span class="ctrl-label">Vessel speed:</span><input class="ctrl-slider" type="range" id="rsKnots" min="14" max="22" step="1" value="${k}"><span class="ctrl-readout">${k} knots</span></div>`;
      },
      bindControls: (root, st, { updateInteractive }) => {
        const s = root.querySelector("#rsKnots");
        if (s) s.oninput = (e) => updateInteractive({ vesselKnots: Number(e.target.value) });
      },
    },

    {
      key: "22/rs-reroute",
      slideId: "redsea_events",
      layout: "prose",
      canvas: false,
      title: "Validation: cargo rerouting and freight costs",
      label: "Red Sea · Panjiva rerouting",
      start: 1555,
      end: 1585,
      print: false,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>Untargeted event studies comparing <strong>data vs. model</strong> by pre-crisis Suez exposure:</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card">
            <div class="fig-title">Suez share of U.S.-bound cargo (Panjiva)</div>
            <img class="fig-img" style="max-height:395px" src="assets/figs/rs_suez_share.png" alt="Panjiva Suez share event study">
          </div>
          <div class="fig-card is-dim">
            <div class="fig-title">Freight cost per unit (U.S. Census)</div>
            <img class="fig-img" style="max-height:395px" src="assets/figs/rs_freight_unit.png" alt="U.S. Census freight cost event study">
          </div>
        </div>
        <ul class="bq-list tight">
          <li><strong>Cargo rerouting (Panjiva):</strong> matches the Suez collapse and Cape diversion; <strong>fixed freight is rejected</strong>.</li>
          <li class="bq-dim"><strong>Freight rates (Census):</strong> passes <strong>Ad&atilde;o–Costinot–Donaldson (2025) <em>J</em>-tests</strong>; after 2024 deliveries, only <strong>multi-stop GE</strong> stays positive.</li>
        </ul>
      `,
    },
    {
      key: "22/redsea-events",
      slideId: "redsea_events",
      layout: "prose",
      canvas: false,
      title: "Validation: cargo rerouting and freight costs",
      label: "Red Sea · Event studies",
      start: 1585,
      end: 1615,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>Untargeted event studies comparing <strong>data vs. model</strong> by pre-crisis Suez exposure:</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card">
            <div class="fig-title">Suez share of U.S.-bound cargo (Panjiva)</div>
            <img class="fig-img" style="max-height:395px" src="assets/figs/rs_suez_share.png" alt="Panjiva Suez share event study">
          </div>
          <div class="fig-card">
            <div class="fig-title">Freight cost per unit (U.S. Census)</div>
            <img class="fig-img" style="max-height:395px" src="assets/figs/rs_freight_unit.png" alt="U.S. Census freight cost event study">
          </div>
        </div>
        <ul class="bq-list tight">
          <li><strong>Cargo rerouting (Panjiva):</strong> matches the Suez collapse and Cape diversion; <strong>fixed freight is rejected</strong>.</li>
          <li><strong>Freight rates (Census):</strong> passes <strong>Ad&atilde;o–Costinot–Donaldson (2025) <em>J</em>-tests</strong>; after 2024 deliveries, only <strong>multi-stop GE</strong> stays positive.</li>
        </ul>
      `,
    },

    makeRedSeaSummaryStep({ key: "23/rs-sum-1",       label: "Red Sea · 1. Data",             start: 1615, end: 1632, print: false, stepVal: 1 }),
    makeRedSeaSummaryStep({ key: "23/rs-sum-2",       label: "Red Sea · 2. + Full model",     start: 1632, end: 1648, print: false, stepVal: 2 }),
    makeRedSeaSummaryStep({ key: "23/redsea-summary", label: "Red Sea · 3. + Elastic & A&A",  start: 1648, end: 1665, print: true,  stepVal: 3 }),

    // =======================================================================
    // 4. COUNTERFACTUALS & CONCLUSION (Agenda + Slides 24–28)
    // =======================================================================
    {
      key: "24/agenda",
      slideId: "agenda4",
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label: "Section 4",
      start: 1665,
      end: 1675,
      print: false,
      copy: agendaHtml(4, "4.1 Global Closures &nbsp;&nbsp;&amp;&nbsp;&nbsp; 4.2 Taiwan Blockade and Counterblockades"),
    },

    {
      key: "24/closures-scatter",
      slideId: "global_closures",
      layout: "prose",
      canvas: false,
      title: "Shipping supply multiplies losses & flips rankings",
      label: "1,055 closures · Scatter",
      start: 1675,
      end: 1695,
      print: false,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>World welfare losses from closing one 100-km ocean cell at a time (<strong>1,055 closures</strong>):</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card"><img class="fig-img" style="max-height:448px" src="assets/figs/chokepoint_scatter.png" alt="Chokepoint welfare scatter"></div>
          <div class="fig-card is-dim"><img class="fig-img" style="max-height:448px" src="assets/figs/chokepoint_dist.png" alt="Chokepoint welfare distribution"></div>
        </div>
        <ul class="bq-list tight">
          <li><strong>Ranking reversal:</strong> fixed freight puts Gibraltar first; full GE lifts <strong>Bab el-Mandeb</strong> &amp; <strong>Malacca</strong> past <strong>$1T</strong> (<strong>&gt;5&times;</strong>).</li>
          <li class="bq-dim"><strong>Multi-stop loops matter:</strong> trip chaining doubles major chokepoint losses and lifts <strong>Panama 6&times;</strong>.</li>
        </ul>
      `,
    },
    {
      key: "24/global-closures",
      slideId: "global_closures",
      layout: "prose",
      canvas: false,
      title: "Shipping supply multiplies losses & flips rankings",
      label: "1,055 cell closures",
      start: 1695,
      end: 1715,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:6px">
          <li>World welfare losses from closing one 100-km ocean cell at a time (<strong>1,055 closures</strong>):</li>
        </ul>
        <div class="fig-pair">
          <div class="fig-card"><img class="fig-img" style="max-height:448px" src="assets/figs/chokepoint_scatter.png" alt="Chokepoint welfare scatter"></div>
          <div class="fig-card"><img class="fig-img" style="max-height:448px" src="assets/figs/chokepoint_dist.png" alt="Chokepoint welfare distribution"></div>
        </div>
        <ul class="bq-list tight">
          <li><strong>Ranking reversal:</strong> fixed freight puts Gibraltar first; full GE lifts <strong>Bab el-Mandeb</strong> &amp; <strong>Malacca</strong> past <strong>$1T</strong> (<strong>&gt;5&times;</strong>).</li>
          <li><strong>Multi-stop loops matter:</strong> trip chaining doubles major chokepoint losses and lifts <strong>Panama 6&times;</strong>.</li>
        </ul>
      `,
    },

    makeClosureMapStep({ key: "24/map-pe",      label: "912 cells · Direct PE (S)", start: 1715, end: 1732, print: false, modeVal: "pe_direct" }),
    makeClosureMapStep({ key: "24/closure-map", label: "912 cells · Full GE",       start: 1732, end: 1750, print: true,  modeVal: "full_ge" }),

    makeLadderStep({ key: "25/ladder-fixed",     label: "Ladder · 1. Fixed freight",  start: 1750, end: 1775, print: false, scenVal: "hex_31929", rungVal: "fixed_freight_cong" }),
    makeLadderStep({ key: "25/ladder-shared",    label: "Ladder · 3. + Shared fleet", start: 1775, end: 1798, print: false, scenVal: "hex_31929", rungVal: "single_leg_shared" }),
    makeLadderStep({ key: "25/chokepoint-ladder",label: "Ladder · 4. + Multi-stop",   start: 1798, end: 1820, print: true,  scenVal: "hex_31929", rungVal: "flw_full_ge" }),

    {
      key: "26/decomposition",
      slideId: "decomposition",
      layout: "prose",
      canvas: false,
      title: "Decomposition: what drives the losses?",
      label: "Shapley decomposition",
      start: 1820,
      end: 1885,
      copy: `
        <ul class="bq-list tight" style="margin-bottom:4px">
          <li>Exact Shapley decomposition of national welfare loss (U.S. and China):</li>
        </ul>
        <div class="bq-eq" style="margin:2px 0 8px;padding:4px;font-size:23px" data-display="true" data-math="-\\Delta\\log W_m = \\underbrace{\\textcolor{#b22c2c}{\\text{sailing }S_m}}_{\\text{PE detour}} + \\underbrace{\\textcolor{#3333b3}{F_m^{\\mathrm{dir}}+F_m^{\\mathrm{pool}}+F_m^{\\mathrm{loop}}}}_{\\text{local + shared fleet + loop freight}} + \\underbrace{\\textcolor{#007a72}{\\text{congestion }C_m}}_{\\text{port relief}} + \\underbrace{\\textcolor{#475569}{\\mathcal{T}_m}}_{\\text{ToT}}"></div>
        <div class="fig-stage" style="margin:4px 0 10px">
          <img class="fig-img" style="max-height:400px" src="assets/figs/shapley_channels.png" alt="Shapley channel decomposition">
        </div>
        <ul class="bq-list tight">
          <li><strong>Network ripples dominate:</strong> <strong class="c-blue">shared fleets and loops drive &gt;90%</strong> of freight losses; <span class="c-teal">port relief</span> offsets half.</li>
        </ul>
      `,
    },

    {
      key: "27/taiwan-blockade",
      slideId: "taiwan",
      layout: "split",
      canvas: true,
      title: "Selective disruption: Taiwan loses; China gains modestly",
      label: "Taiwan blockade",
      start: 1885,
      end: 1945,
      state: { mode: "taiwan_blockade" },
      mapHeading: `<span class="map-kicker">Selective Taiwan blockade (real East Asian shipping web)</span><span class="map-meta">Hover countries or hub ports</span>`,
      legend: `<span class="legend-item"><i class="legend-swatch" style="background:#b91c1c"></i>Taiwan (−10.8 pp)</span><span class="legend-item"><i class="legend-line" style="background:#007a72"></i>China-exempt lanes</span><span class="legend-item"><i class="legend-line" style="background:#3333b3"></i>East-of-Taiwan bypass</span>`,
      copy: `
        <ul class="bq-list split-scale" style="margin-bottom:6px">
          <li><strong>Selective Taiwan blockade</strong> (non-Chinese cargo barred near Taiwan; China-related cargo exempt):</li>
        </ul>
        <div class="fig-stage" style="margin:4px 0 8px">
          <img class="fig-img" style="max-height:285px" src="assets/figs/taiwan_countries.png" alt="Taiwan blockade country losses">
        </div>
        <ul class="bq-list split-scale">
          <li><strong>Taiwan loses 10.8 pp</strong> and neighboring Asian hubs bear large spillovers.</li>
          <li><strong>China gains modestly</strong> as buyers switch to exempt Chinese goods; tighter East Asian loops halve this gain.</li>
        </ul>
      `,
    },
    makeCounterblockadeStep({ key: "27/cb-frontier",     label: "Taiwan + Malacca → China flips", start: 1945, end: 1982, print: false, viewVal: "frontier", showBypasses: false }),
    makeCounterblockadeStep({ key: "27/counterblockade", label: "Taiwan + Malacca → Sunda (~8×)", start: 1982, end: 2020, print: true,  viewVal: "sunda",    showBypasses: true  }),

    // =======================================================================
    // CONCLUSION (Slide 28)
    // =======================================================================
    {
      key: "28/conclusion",
      slideId: "conclusion",
      layout: "prose",
      canvas: false,
      title: "Conclusion",
      label: "Conclusion",
      start: 2020,
      end: 2100,
      copy: `
        <ul class="bq-list">
          <li>
            <strong>Geography and shipping supply drive maritime vulnerability:</strong>
            <ul class="bq-sub">
              <li>Losses are largest where ships have no nearby alternative.</li>
              <li>Longer loops tie up shared fleets, so losses grow and spread worldwide.</li>
            </ul>
          </li>
          <li>
            <strong>Who loses, and multiple disruptions:</strong>
            <ul class="bq-sub">
              <li>Exposure misses third-country spillovers; small economies near chokepoints lose the most for their size.</li>
              <li>Losses compound when the alternatives close too, activating dormant chokepoints like Sunda.</li>
            </ul>
          </li>
          <li><strong>Exposure is not vulnerability:</strong> it also depends on the alternatives — for both cargo and ships.</li>
          <li><strong>Next steps:</strong> endogenous long-run shipbuilding and strategic attack–defense games on networks.</li>
        </ul>
      `,
    },
  ];
})();
