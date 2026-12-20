/* ==========================================================================
   Urban Welfare: Tourism in Barcelona (V27) — 60-Minute Interactive Seminar
   39 Logical Slides · Stepped BQ Beamer Exposition + Live Interactive Canvas
   Aligned to Simon's SEA_25min \TheoryLine narrative & exhibits
   Allen, Fuchs, Ganapati, Madera, Graziano & Montoriol-Garriga
   ========================================================================== */
(function () {
  const { m, eq, steppedList, table } = window.BQ;

  function makeAgendaStep({ key, label, start, end, activeIdx, sub = "" }) {
    const items = [
      "I. From Spending to Welfare",
      "II. Data and Stylized Facts",
      "III. Empirical Design and Incidence in Barcelona",
      "IV. Extensions, Bounds, and the Quantitative Model",
      "V. Optimal Tourist Taxation",
    ];
    const html = items
      .map((txt, idx) => {
        const isAct = idx === activeIdx;
        return `<li class="agenda-item ${isAct ? "is-active" : ""}">${txt}${
          isAct && sub ? `<div class="agenda-sub">${sub}</div>` : ""
        }</li>`;
      })
      .join("");
    return {
      key,
      slideId: `agenda_${activeIdx}`,
      layout: "agenda",
      canvas: false,
      title: "Agenda",
      label,
      start,
      end,
      print: false,
      copy: `<ul class="agenda-list">${html}</ul>`,
    };
  }

  // Exact dual-theme HTML/SVG twin of Simon's SEA_25min \TheoryLine{visit}{reveal}
  function makeTheoryLine(visit, showActiveEq = true) {
    const eq1 = m("\\mathrm{d}EV_n/v_n^0 = \\cblue{\\widehat v_n} - \\sum_i s_{ni}\\cred{\\widehat p_i}");
    const eq2 = m("\\cred{\\widehat p_i} = \\kappa_i^S\\,\\widehat y_i");
    const eq3 = visit >= 4
      ? m("\\widehat e^R_{ni} \\longmapsto (\\cblue{\\widehat v_n},\\,\\widehat y_i)")
      : m("\\mathbf d \\longmapsto (\\mathbf F^v,\\,\\mathbf F^y)");

    const nodes = [
      {
        n: 1,
        head: "Value welfare",
        method: "Consumer optimization<br>+ envelope theorem",
        active: visit >= 1,
        eqHtml: eq1,
        showEq: visit > 1 || (visit === 1 && showActiveEq),
      },
      {
        n: 2,
        head: "Recover prices",
        method: "Producer optimization<br>+ envelope theorem",
        active: visit >= 2,
        eqHtml: eq2,
        showEq: visit > 2 || (visit === 2 && showActiveEq),
      },
      {
        n: 3,
        head: "Recover responses",
        method: "Market equilibrium<br>+ network percolation",
        active: visit >= 3,
        eqHtml: eq3,
        showEq: visit >= 4 || (visit === 3 && showActiveEq),
      },
    ];

    const uid = `tlArr${visit}${showActiveEq ? "a" : "b"}`;
    const cols = nodes
      .map(
        (nd) => `
          <div class="bcn-tl-node ${nd.active ? "is-active" : ""}">
            <div class="bcn-tl-circle">${nd.n}</div>
            <div class="bcn-tl-head">${nd.head}</div>
            <div class="bcn-tl-method">${nd.method}</div>
            <div class="bcn-tl-eq ${nd.showEq ? "" : "is-hidden"}">${nd.eqHtml}</div>
          </div>`
      )
      .join("");

    return `
      <div class="bcn-theory-line" aria-label="Three-step theory roadmap">
        <svg class="bcn-theory-arrows" viewBox="0 0 1488 44" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 1 L10 5 L0 9 z" fill="var(--bq-muted)"/>
            </marker>
          </defs>
          <line x1="270" y1="23" x2="714" y2="23" stroke="var(--bq-muted)" stroke-width="1.8" opacity="0.65" marker-end="url(#${uid})"/>
          <line x1="774" y1="23" x2="1218" y2="23" stroke="var(--bq-muted)" stroke-width="1.8" opacity="0.65" marker-end="url(#${uid})"/>
        </svg>
        ${cols}
      </div>
    `;
  }

  function makeMotivationStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "motivation",
      layout: "prose",
      canvas: false,
      title: "What Is the Spatial Impact of Economic Shocks?",
      label,
      start,
      end,
      print,
      copy: `
        ${steppedList(
          [
            {
              html: `<strong>Local shocks change welfare beyond the place they hit.</strong>`,
              sub: [
                `Import competition, export booms, and plant openings <span class="c-muted">(Autor, Dorn &amp; Hanson 2013; Moretti 2010; Greenstone et al. 2010)</span>.`,
                `New infrastructure and more attractive neighborhoods <span class="c-muted">(Donaldson 2018; Kline &amp; Moretti 2014; Rosen 1979; Roback 1982)</span>.`,
                `An urban tourism boom <span class="c-muted">(Copeland 1991; Faber &amp; Gaubert 2019)</span>.`,
              ],
            },
            {
              html: `<strong>Who gains depends on how places are connected.</strong>`,
              sub: [
                `Residents earn income and shop in different locations.`,
                `The same shock can raise both earnings and living costs &mdash; while card data report nominal flows, not unit prices.`,
              ],
            },
            {
              html: `<strong>Our question:</strong> how can we recover resident welfare across every neighborhood from observed spending responses?`,
            },
          ],
          stage
        )}
      `,
      links: [{ label: "Related literature", key: "A1/lit" }],
    };
  }

  // Exact SEA_25min vertical BQ exposition ("How Can We Measure Urban Welfare?")
  function makeBridgeStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "methods_bridge",
      layout: "prose",
      canvas: false,
      title: "How Can We Measure Urban Welfare?",
      label,
      start,
      end,
      print,
      copy: `
        <ul class="bq-list deriv">
          <li>
            <strong>Regression-based framework.</strong> Estimate local outcomes ${m("y_{it}")}:
            ${eq("y_{it} = \\beta\\,\\operatorname{shock}_{it} + \\delta_i + \\delta_t + \\varepsilon_{it}", { compact: true })}
            <ul class="bq-sub">
              <li>Causal responses under a valid design; no direct <strong class="c-red">welfare interpretation</strong>.</li>
              <li><strong class="c-red">SUTVA:</strong> spatial spillovers violate its <strong>no-interference condition</strong>.</li>
            </ul>
          </li>
          <li class="${stage < 2 ? "bq-dim" : ""}">
            <strong>Model-based framework.</strong> Connect outcomes across locations:
            ${eq("\\widehat y_{it} = \\sum_{j=1}^{J} \\pi_{ij}\\,\\widehat{\\operatorname{shock}}_{jt}\\,\\widehat y_{jt}^{\\,\\theta}", { compact: true })}
            <ul class="bq-sub">
              <li><span class="c-muted">Hats are level ratios; ${m("\\pi_{ij}")} are network weights; ${m("\\theta")} governs feedback.</span></li>
              <li><strong>Network feedback</strong> and <strong class="c-blue">welfare</strong>; relies on global functional forms and equilibrium closure.</li>
            </ul>
          </li>
          <li class="${stage < 3 ? "bq-dim" : ""}">
            <strong>This paper: Hybrid.</strong> Estimate <strong>network responses</strong> with regressions; use <strong>envelopes</strong> to recover <strong class="c-blue">welfare</strong>.
          </li>
        </ul>
      `,
      links: [{ label: "Related literature", key: "A1/lit" }],
    };
  }

  // Exact SEA_25min 3-part overview aligned 1:1 with \TheoryLine
  function makeThisPaperStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "this_paper",
      layout: "prose",
      canvas: false,
      title: "This Paper",
      label,
      start,
      end,
      print,
      copy: `
        ${steppedList(
          [
            {
              html: `<strong>Theory.</strong> Is tourism good for locals? Three steps:`,
              sub: [
                `<strong>1.</strong> Consumer optimization + <strong>envelope theorem</strong>: welfare from expenditure shares, income, and prices.`,
                `<strong>2.</strong> Producer optimization + <strong>envelope theorem</strong>: link nominal sales and producer prices.`,
                `<strong>3.</strong> Market equilibrium + <strong>network percolation</strong>: estimate income and sales changes with SUTVA violations.`,
              ],
            },
            {
              html: `<strong>Data.</strong> New microdata and a tourism-based identification strategy.`,
              sub: [
                `Card spending (<strong>3.26M</strong> flows across ${m("1{,}050 \\times 1{,}049")} tracts), bank income, and INE commuting link residents to destinations.`,
                `<strong>Tourist-origin shifts</strong> identify spending responses; <strong>bilateral regressions</strong> recover income and sales.`,
              ],
            },
            {
              html: `<strong>Application.</strong> Quantify tourism incidence in Barcelona.`,
              sub: [
                `Mean July welfare gain: <strong class="c-blue">+1.73 log points</strong> (${m("+4.74")} income ${m("-\\,3.02")} costs; <strong>98.5%</strong> gain); survey opposition tracks costs <span style="white-space:nowrap">(${m("r = +0.84")})</span>.`,
                `Extend to amenities, housing, mobility, and two-sided GE bounds; match QSM (${m("r = 0.988")}); optimal uniform <strong>35%</strong> tax (+1.14%&ndash;1.17%).`,
              ],
            },
          ],
          stage
        )}
      `,
      links: [{ label: "Related literature", key: "A1/lit" }],
    };
  }

  function makeRegTableStep({ key, label, start, end, colStage, print = false }) {
    const c = (idx, txt, isBold = false) => {
      const dim = idx > colStage ? " col-dim" : "";
      const hi = idx === 4 && colStage >= 4 ? " col-hi" : "";
      return `<td class="num${dim}${hi}">${isBold ? `<strong>${txt}</strong>` : txt}</td>`;
    };
    const h = (idx, txt) => {
      const dim = idx > colStage ? " col-dim" : "";
      const hi = idx === 4 && colStage >= 4 ? " col-hi" : "";
      return `<th class="num${dim}${hi}">${txt}</th>`;
    };
    return {
      key,
      slideId: "bilateral_table",
      layout: "prose",
      canvas: false,
      title: "The Bilateral-Spending Regression",
      label,
      start,
      end,
      print,
      copy: `
        ${eq(
          "\\log E^R_{nit} = \\underbrace{\\cblue{a_O \\log B_{nt} + b_v F^v_{nt}}}_{\\text{origin income}} + \\underbrace{\\cred{a_D \\widetilde{\\log B}_{nit} + b_D \\widetilde F^y_{nit}}}_{\\text{destination}} + \\gamma_{ni} + \\delta_t + \\mathbf{X}_{nit}'\\vartheta + \\xi_{nit}",
          { compact: true }
        )}
        <table class="bq-table bcn-reg-table">
          <thead>
            <tr>
              <th>Dependent variable: ${m("\\log E^R_{nit}")}</th>
              ${h(1, "(1) Raw OLS")}
              ${h(2, "(2) Direct only")}
              ${h(3, "(3) Network only")}
              ${h(4, "(4) Direct &amp; network")}
            </tr>
          </thead>
          <tbody>
            <tr class="panel-row"><td colspan="5">Panel A. Residential origin exposure (income channel)</td></tr>
            <tr><td>Realized tourist spending (${m("\\log E^T_{nt}")})</td>${c(1, "−0.001")}${c(2, "—")}${c(3, "—")}${c(4, "—")}</tr>
            <tr class="se-row"><td></td>${c(1, "(0.001)")}${c(2, "")}${c(3, "")}${c(4, "")}</tr>
            <tr><td>Direct tourist demand (${m("\\log B_{nt}")}) [${m("a_O")}]</td>${c(1, "—")}${c(2, "−0.004")}${c(3, "—")}${c(4, "−0.006")}</tr>
            <tr class="se-row"><td></td>${c(1, "")}${c(2, "(0.006)")}${c(3, "")}${c(4, "(0.006)")}</tr>
            <tr><td class="c-blue"><strong>Network income exposure (${m("F^v_{nt}")}) [${m("b_v")}]</strong></td>${c(1, "—")}${c(2, "—")}${c(3, "1.314**", true)}${c(4, '<span class="c-blue">1.218**</span>', true)}</tr>
            <tr class="se-row"><td></td>${c(1, "")}${c(2, "")}${c(3, "(0.572)")}${c(4, "(0.574)")}</tr>
            <tr class="panel-row"><td colspan="5">Panel B. Shopping destination exposure (spending channel)</td></tr>
            <tr><td>Realized tourist spending (${m("\\log E^T_{it}")})</td>${c(1, '<span class="c-red">+0.100***</span>', true)}${c(2, "—")}${c(3, "—")}${c(4, "—")}</tr>
            <tr class="se-row"><td></td>${c(1, "(0.005)")}${c(2, "")}${c(3, "")}${c(4, "")}</tr>
            <tr><td>Centered direct demand (${m("\\widetilde{\\log B}_{nit}")}) [${m("a_D")}]</td>${c(1, "—")}${c(2, "−0.149***")}${c(3, "—")}${c(4, '<span class="c-red">−0.120***</span>', true)}</tr>
            <tr class="se-row"><td></td>${c(1, "")}${c(2, "(0.027)")}${c(3, "")}${c(4, "(0.027)")}</tr>
            <tr><td class="c-red"><strong>Centered network sales (${m("\\widetilde F^y_{nit}")}) [${m("b_D")}]</strong></td>${c(1, "—")}${c(2, "—")}${c(3, "−0.431***", true)}${c(4, '<span class="c-red">−0.307***</span>', true)}</tr>
            <tr class="se-row"><td></td>${c(1, "")}${c(2, "")}${c(3, "(0.105)")}${c(4, "(0.105)")}</tr>
            <tr style="border-top:1px solid var(--bq-hairline)"><td><strong>Implied mean July welfare (log points)</strong></td>${c(1, "—")}${c(2, "—")}${c(3, "1.83")}${c(4, '<span class="c-blue">1.73</span>', true)}</tr>
          </tbody>
        </table>
        <div class="bcn-source">2018&ndash;2019 excl. August (22 months, <strong>3,260,707</strong> bilateral obs; ${m("R^2 = 0.655")}). Pair &amp; month FE + Borusyak&ndash;Hull controls. SEs two-way clustered by origin&ndash;month &amp; destination&ndash;month. Joint Wald ${m("F = 10.01^{***}")} (direct) / ${m("7.99^{***}")} (network).</div>
      `,
      links: [
        { label: "Full table", key: "A16/full_reg" },
        { label: "Sector checks", key: "A17/sector_checks" },
        { label: "15 2SLS designs", key: "A14/tsls" },
      ],
    };
  }

  const steps = [
    // =========================================================================
    // OPENING (Slides 1–6 · 00:00 – 07:30)
    // =========================================================================
    {
      key: "1/title",
      slideId: "title",
      layout: "title",
      canvas: false,
      title: "Urban Welfare: Tourism in Barcelona",
      label: "Title",
      start: 0,
      end: 30,
      print: true,
      copy: `
        <h1 class="bq-title-main">Urban Welfare: Tourism in Barcelona</h1>
        <div class="bcn-authors-6">
          <div><div class="bcn-author-name">Treb Allen</div><div class="bcn-author-affil">Dartmouth &amp; NBER</div></div>
          <div><div class="bcn-author-name">Simon Fuchs</div><div class="bcn-author-affil">FRB Atlanta<sup>*</sup> &amp; Monash</div></div>
          <div><div class="bcn-author-name">Sharat Ganapati</div><div class="bcn-author-affil">Georgetown &amp; NBER</div></div>
          <div><div class="bcn-author-name">Rocio Madera</div><div class="bcn-author-affil">SMU &amp; CESifo</div></div>
          <div><div class="bcn-author-name">Alberto Graziano</div><div class="bcn-author-affil">CaixaBank Research<sup>*</sup></div></div>
          <div><div class="bcn-author-name">Judit Montoriol-Garriga</div><div class="bcn-author-affil">CaixaBank Research<sup>*</sup></div></div>
        </div>
        <p class="bq-title-venue">Research Seminar &nbsp;&middot;&nbsp; December 2026</p>
        <p class="bq-title-footnote"><sup>*</sup>The views expressed herein are those of the authors and not necessarily those of CaixaBank, the Federal Reserve Bank of Atlanta, or the Federal Reserve System.</p>
      `,
    },

    makeMotivationStep({ key: "2/motivation-1", label: "Motivation · 1. Local shocks",  start: 30,  end: 65,  stage: 1 }),
    makeMotivationStep({ key: "2/motivation-2", label: "Motivation · 2. Spatial links", start: 65,  end: 100, stage: 2 }),
    makeMotivationStep({ key: "2/motivation",   label: "Motivation · 3. Core question", start: 100, end: 135, stage: 3, print: true }),

    {
      key: "3/scale",
      slideId: "scale",
      layout: "split",
      canvas: true,
      title: "Tourists Spend €10.4B — 59% See Barcelona Near Its Limit",
      label: "Economic scale & seasonal puzzle",
      start: 135,
      end: 215,
      print: true,
      state: { mode: "tourism_scale" },
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Large inflows, rising backlash:</strong> <strong>16.0M</strong> tourists spent <strong class="c-red">€10.4B</strong> in 2025 (<strong>12.8%</strong> of GVA), yet <strong class="c-red">59%</strong> saw Barcelona nearing its limit in 2018 (up from <strong>41%</strong> in 2007).</li>
          <li><strong>Housing moves slowly:</strong> only ~<strong>10%</strong> of leases reset per quarter, while tourist spending surges <strong class="c-red">+41&ndash;55%</strong> Jan&ndash;Jul.</li>
          <li><strong>Short-run basket channel:</strong> non-housing is <strong>68%</strong> of spending, and <strong class="c-blue">91.5%</strong> of local purchases cross tracts.</li>
          <li><strong>Aggregates mislead:</strong> city totals hide who earns the payroll and who pays higher local prices.</li>
        </ul>
        <div class="bcn-source">Sources: Barcelona City Council (2025); Tourism Survey (2018); Housing Observatory; CaixaBank &amp; EPF; WTTC (2026); INE (2025).</div>
      `,
    },

    makeBridgeStep({ key: "4/bridge-1", label: "Method · 1. Regression",  start: 215, end: 245, stage: 1 }),
    makeBridgeStep({ key: "4/bridge-2", label: "Method · 2. Model-based", start: 245, end: 275, stage: 2 }),
    makeBridgeStep({ key: "4/bridge",   label: "Method · 3. Hybrid",      start: 275, end: 315, stage: 3, print: true }),

    makeThisPaperStep({ key: "5/paper-1", label: "This paper · 1. Theory",      start: 315, end: 350, stage: 1 }),
    makeThisPaperStep({ key: "5/paper-2", label: "This paper · 2. Data",        start: 350, end: 385, stage: 2 }),
    makeThisPaperStep({ key: "5/paper",   label: "This paper · 3. Application", start: 385, end: 430, stage: 3, print: true }),

    makeAgendaStep({
      key: "6/agenda-theory",
      label: "Agenda · I. From Spending to Welfare",
      start: 430,
      end: 450,
      activeIdx: 0,
      sub: "Consumer & producer envelopes · Network percolation · Spending recovery · Spatial covariance",
    }),

    // =========================================================================
    // PART I: FROM SPENDING TO WELFARE (Slides 7–14 · Exact SEA_25min Arc)
    // =========================================================================

    // Theory Visit 1 — Consumer Envelope (\TheoryLine{1})
    {
      key: "7/step1-1",
      slideId: "step1_hh",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "From Spending to Welfare: Three Results",
      label: "Theory 1 · 1. Expenditure problem",
      start: 450,
      end: 500,
      print: false,
      copy: `
        ${makeTheoryLine(1, false)}
        <ul class="bq-list deriv">
          <li><strong>Start with welfare.</strong> Residents ${m("n")} earn and shop across destinations ${m("i")}:
            ${eq("e_n(\\mathbf{p}_n, u) = \\min_{\\mathbf{q}\\ge 0}\\bigl\\{\\mathbf{p}_n'\\mathbf{q} : U_n(\\mathbf{q}) \\ge u\\bigr\\}, \\qquad e_n(\\mathbf{p}_n, u_n) = v_n", { compact: true })}
          </li>
          <li class="bq-dim"><strong>The envelope values the initial basket:</strong>
            ${eq("\\mathrm{d}EV_n = \\cblue{\\mathrm{d}v_n} - \\cred{\\sum_i q^0_{ni}\\,\\mathrm{d}p_{ni}}", { compact: true })}
          </li>
          <li class="bq-dim">${m("s_{ni}")}: initial spending / income; hats: local log changes. <span class="c-muted">Fixed price wedges, outside prices, residence, and amenities. No CES required.</span></li>
        </ul>
      `,
      links: [{ label: "Household envelope", key: "A4/hh_envelope" }],
    },
    {
      key: "7/step1",
      slideId: "step1_hh",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "From Spending to Welfare: Three Results",
      label: "Theory 1 · 2. Consumer envelope",
      start: 500,
      end: 575,
      print: true,
      copy: `
        ${makeTheoryLine(1, true)}
        <ul class="bq-list deriv">
          <li><strong>Start with welfare.</strong> Residents ${m("n")} earn and shop across destinations ${m("i")}:
            ${eq("e_n(\\mathbf{p}_n, u) = \\min_{\\mathbf{q}\\ge 0}\\bigl\\{\\mathbf{p}_n'\\mathbf{q} : U_n(\\mathbf{q}) \\ge u\\bigr\\}, \\qquad e_n(\\mathbf{p}_n, u_n) = v_n", { compact: true })}
          </li>
          <li><strong>The envelope values the initial basket:</strong>
            ${eq("\\mathrm{d}EV_n = \\cblue{\\mathrm{d}v_n} - \\cred{\\sum_i q^0_{ni}\\,\\mathrm{d}p_{ni}}", { compact: true })}
          </li>
          <li>${m("s_{ni}")}: initial spending / income; hats: local log changes.
            <div class="bcn-note-line">Fixed price wedges, outside prices, residence, and amenities. <strong>No CES required.</strong></div>
          </li>
        </ul>
        <div class="bcn-cite-line">Initial-basket cost is exact to first order: Deaton and Muellbauer (1980). Card data report nominal sales, not unit prices.</div>
      `,
      links: [{ label: "Household envelope", key: "A4/hh_envelope" }],
    },

    // Theory Visual 1 — Live Budget Rotation Simulator
    {
      key: "8/pivot-1",
      slideId: "budget_rotation",
      layout: "canvas-top",
      canvas: true,
      title: "The Budget Rotation Shows Who Gains and Who Loses",
      label: "Budget rotation · 1. Baseline basket",
      start: 575,
      end: 625,
      print: false,
      state: { mode: "budget_rotation", stage: 1 },
      copy: `
        <div class="bcn-slider-bar interactive-allow">
          <span>Same initial income and basket ${m("(c_0, m_0)")}; different shares ${m("h_n")} of local-factor income.</span>
        </div>
        <div class="canvas-bottom-eq">
          <ul class="bq-list tight">
            <li>Hold initial production fixed: a higher price rotates each budget line around its red exposure pivot.</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Exposure pivot", key: "A2/pivot" },
        { label: "Indifference gaps", key: "A3/indiff_gap" },
      ],
    },
    {
      key: "8/pivot",
      slideId: "budget_rotation",
      layout: "canvas-top",
      canvas: true,
      title: "The Budget Rotation Shows Who Gains and Who Loses",
      label: "Budget rotation · 2. Live pivot",
      start: 625,
      end: 710,
      print: true,
      state: { mode: "budget_rotation", stage: 2 },
      renderCopy: (st) => {
        const hA = st.pivotH != null ? st.pivotH : 1.50;
        const dp = st.pivotDp != null ? st.pivotDp : 0.55;
        return `
          <div class="bcn-slider-bar interactive-allow">
            <label>Resident A factor share ${m("h_A")}:
              <input type="range" min="0.40" max="1.75" step="0.05" value="${hA}" data-slider="pivotH">
              <span class="bcn-slider-val">${hA.toFixed(2)}</span>
            </label>
            <label>Price shock ${m("\\Delta p/p_0")}:
              <input type="range" min="0.15" max="0.85" step="0.05" value="${dp}" data-slider="pivotDp">
              <span class="bcn-slider-val">+${(dp * 100).toFixed(0)}%</span>
            </label>
          </div>
          <div class="canvas-bottom-eq">
            ${eq("\\left.\\mathrm{d}m\\right|_{c=c_{n0}} = \\bigl(\\cblue{h_n Q_0} - \\cred{c_{n0}}\\bigr)\\,\\mathrm{d}p = \\mathrm{d}EV_n", { compact: true })}
            <ul class="bq-list tight">
              <li><strong>A's pivot is above initial consumption: gain.</strong> B's lies below: loss. Input and purchase adjustment add second-order gains locally.</li>
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-slider]").forEach((inp) => {
          inp.oninput = () => updateInteractive({ [inp.dataset.slider]: parseFloat(inp.value) });
        });
      },
      links: [
        { label: "Exposure pivot", key: "A2/pivot" },
        { label: "Indifference gaps", key: "A3/indiff_gap" },
      ],
    },

    // Theory Visit 2 — Producer Envelope (\TheoryLine{2})
    {
      key: "9/step2-1",
      slideId: "step2_prod",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Producer Optimization Supplies the Price Response",
      label: "Theory 2 · 1. Short-run timing",
      start: 710,
      end: 755,
      print: false,
      copy: `
        ${makeTheoryLine(2, false)}
        <ul class="bq-list deriv">
          <li><strong>Timing:</strong> labor ${m("L_i")} fixed before the shock; inputs ${m("z_i")} and factor returns adjust after.
            ${eq("G_i(p_i, L_i) = \\max_{z_i \\ge 0}\\bigl\\{p_i F_i(L_i, z_i) - z_i\\bigr\\}, \\qquad y_i = p_i Q_i", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Extra output just pays for inputs:</strong> ${m("p_i^0\\,\\mathrm{d}Q_i = \\mathrm{d}z_i")}.
            ${eq("\\mathrm{d}G_i = Q_i^0\\,\\mathrm{d}p_i + \\underbrace{(p_i^0 F_{z,i} - 1)}_{=\\,0}\\mathrm{d}z_i = y_i^0\\,\\cred{\\widehat p_i}", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Prices raise income:</strong> its share of the sales gain is ${m("\\kappa_i^S = \\mathrm{d}G_i / \\mathrm{d}y_i")}.</li>
        </ul>
      `,
      links: [{ label: "Producer curvature", key: "A5/prod_curv" }],
    },
    {
      key: "9/step2-2",
      slideId: "step2_prod",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Producer Optimization Supplies the Price Response",
      label: "Theory 2 · 2. Extra output pays inputs",
      start: 755,
      end: 805,
      print: false,
      copy: `
        ${makeTheoryLine(2, false)}
        <ul class="bq-list deriv">
          <li><strong>Timing:</strong> labor ${m("L_i")} fixed before the shock; inputs ${m("z_i")} and factor returns adjust after.
            ${eq("G_i(p_i, L_i) = \\max_{z_i \\ge 0}\\bigl\\{p_i F_i(L_i, z_i) - z_i\\bigr\\}, \\qquad y_i = p_i Q_i", { compact: true })}
          </li>
          <li><strong>Extra output just pays for inputs:</strong> ${m("p_i^0\\,\\mathrm{d}Q_i = \\mathrm{d}z_i")}.
            ${eq("\\mathrm{d}G_i = Q_i^0\\,\\mathrm{d}p_i + \\underbrace{(p_i^0 F_{z,i} - 1)}_{=\\,0}\\mathrm{d}z_i = y_i^0\\,\\cred{\\widehat p_i}", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Prices raise income:</strong> its share of the sales gain is ${m("\\kappa_i^S = \\mathrm{d}G_i / \\mathrm{d}y_i")}.</li>
        </ul>
      `,
      links: [{ label: "Producer curvature", key: "A5/prod_curv" }],
    },
    {
      key: "9/step2",
      slideId: "step2_prod",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Producer Optimization Supplies the Price Response",
      label: "Theory 2 · 3. Price share κˢ",
      start: 805,
      end: 875,
      print: true,
      copy: `
        ${makeTheoryLine(2, true)}
        <ul class="bq-list deriv">
          <li><strong>Timing:</strong> labor ${m("L_i")} fixed before the shock; inputs ${m("z_i")} and factor returns adjust after.
            ${eq("G_i(p_i, L_i) = \\max_{z_i \\ge 0}\\bigl\\{p_i F_i(L_i, z_i) - z_i\\bigr\\}, \\qquad y_i = p_i Q_i", { compact: true })}
          </li>
          <li><strong>Extra output just pays for inputs:</strong> ${m("p_i^0\\,\\mathrm{d}Q_i = \\mathrm{d}z_i")}.
            ${eq("\\mathrm{d}G_i = Q_i^0\\,\\mathrm{d}p_i + \\underbrace{(p_i^0 F_{z,i} - 1)}_{=\\,0}\\mathrm{d}z_i = y_i^0\\,\\cred{\\widehat p_i}", { compact: true })}
          </li>
          <li><strong>Prices raise income:</strong> its share of the sales gain is ${m("\\kappa_i^S = \\mathrm{d}G_i / \\mathrm{d}y_i")}.
            <div class="bcn-note-line">Fix marginal income allocation; pool price shares by activity group.</div>
          </li>
        </ul>
        <div class="bcn-cite-line">Competitive CRS; input price fixed at one. Local envelope: Jones (1971); Gandhi, Navarro, and Rivers (2020).</div>
      `,
      links: [
        { label: "Producer curvature", key: "A5/prod_curv" },
        { label: "Price-share estimates", key: "A18/kappa_proc" },
      ],
    },

    // Theory Visual 2 — Live Supply Elasticity Simulator
    {
      key: "10/supply-sim",
      slideId: "supply_sim",
      layout: "canvas-top",
      canvas: true,
      title: "More Elastic Supply Gives Smaller Price and Income Gains",
      label: "Supply · Live elasticity simulator",
      start: 875,
      end: 955,
      print: true,
      state: { mode: "supply_curvature" },
      renderCopy: (st) => {
        const sv = st.supplyView || "compare";
        const shock = st.supplyShock != null ? st.supplyShock : 0.72;
        const eps = st.supplyEps != null ? st.supplyEps : 0.60;
        const kap = 1 / (1 + eps);
        const ctrlHtml = sv === "compare"
          ? `
              <label>Demand shift ${m("\\Delta D")}:
                <input type="range" min="0.25" max="1.15" step="0.05" value="${shock}" data-slider="supplyShock">
                <span class="bcn-slider-val">+${(shock * 100).toFixed(0)}%</span>
              </label>
              <span class="c-muted">Same sales shock: <strong class="c-teal">Payroll ${m("\\Delta G")}</strong> vs. <strong style="color:#b87424">Purchased inputs ${m("\\Delta z")}</strong></span>
            `
          : `
              <label>Supply elasticity ${m("\\varepsilon^S")}:
                <input type="range" min="0.20" max="4.00" step="0.05" value="${eps}" data-slider="supplyEps">
                <span class="bcn-slider-val">${eps.toFixed(2)}</span>
              </label>
              <button class="bcn-preset-btn ${Math.abs(eps - 4.0) < 0.08 ? "active" : ""}" data-eps-preset="4.0">Elastic (κ=0.2)</button>
              <button class="bcn-preset-btn ${Math.abs(eps - 0.25) < 0.04 ? "active" : ""}" data-eps-preset="0.25">Inelastic (κ=0.8)</button>
              <span class="c-muted">⇒ <strong class="c-red">${m("\\kappa^S = " + kap.toFixed(2))}</strong></span>
            `;
        return `
          <div class="bcn-slider-bar interactive-allow" style="gap:12px">
            <button class="bcn-preset-btn ${sv === "compare" ? "active" : ""}" data-sview="compare">1. Elastic vs. Inelastic</button>
            <button class="bcn-preset-btn ${sv === "sectors" ? "active" : ""}" data-sview="sectors">2. Barcelona Sectors</button>
            <span style="color:var(--bq-hairline)">|</span>
            ${ctrlHtml}
          </div>
          <div class="canvas-bottom-eq">
            <ul class="bq-list tight">
              <li>Sales finance both <strong class="c-teal">local-factor income</strong> and <strong style="color:#b87424">purchased inputs</strong>: ${m("\\Delta y = \\Delta G + \\Delta z")}.</li>
              <li><strong>Local split:</strong> ${m("\\cred{\\widehat p} = \\kappa^S\\widehat y")}, &nbsp; ${m("\\widehat Q = (1 - \\kappa^S)\\widehat y")}, &nbsp; ${m("\\kappa^S = 1 / (1 + \\varepsilon^S)")}.</li>
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-slider]").forEach((inp) => {
          inp.oninput = () => updateInteractive({ [inp.dataset.slider]: parseFloat(inp.value) });
        });
        root.querySelectorAll("[data-eps-preset]").forEach((btn) => {
          btn.onclick = () => updateInteractive({ supplyEps: parseFloat(btn.dataset.epsPreset) });
        });
        root.querySelectorAll("[data-sview]").forEach((btn) => {
          btn.onclick = () => updateInteractive({ supplyView: btn.dataset.sview });
        });
      },
      links: [{ label: "Producer curvature", key: "A5/prod_curv" }],
    },

    // Theory Visit 3 — Market Clearing & Exposure (\TheoryLine{3})
    {
      key: "11/step3-1",
      slideId: "step3_clearing",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Market Clearing Connects Income and Spending",
      label: "Theory 3 · 1. Market clearing",
      start: 955,
      end: 1000,
      print: false,
      copy: `
        ${makeTheoryLine(3, false)}
        <ul class="bq-list deriv">
          <li><strong>Market clearing:</strong> ${m("\\mathrm{d}y_i = \\sum_n \\mathrm{d}E^R_{ni} + \\mathrm{d}E_i^T")}, holding other demand fixed.</li>
          <li class="bq-dim"><strong>Construct exposure from baseline links:</strong> ${m("\\mathbf{d} \\xrightarrow{\\Gamma_v} \\mathbf{F}^{v,(0)} \\xrightarrow{\\Omega^v} M\\mathbf{d}")}, &nbsp; ${m("M = \\Omega^v\\Gamma_v")}.</li>
          <li class="bq-dim"><strong>Exposure, not equilibrium:</strong> sum rounds with ${m("\\rho(M) < 1")}:
            ${eq("\\mathbf{F}^y = (I - M)^{-1}\\mathbf{d}, \\qquad \\cblue{\\mathbf{F}^v = \\Gamma_v\\mathbf{F}^y}", { compact: true })}
          </li>
        </ul>
      `,
      links: [
        { label: "Matrix construction", key: "A8/matrix_build" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },
    {
      key: "11/step3-2",
      slideId: "step3_clearing",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Market Clearing Connects Income and Spending",
      label: "Theory 3 · 2. Baseline links",
      start: 1000,
      end: 1045,
      print: false,
      copy: `
        ${makeTheoryLine(3, false)}
        <ul class="bq-list deriv">
          <li><strong>Market clearing:</strong> ${m("\\mathrm{d}y_i = \\sum_n \\mathrm{d}E^R_{ni} + \\mathrm{d}E_i^T")}, holding other demand fixed.</li>
          <li><strong>Construct exposure from baseline links:</strong> ${m("\\mathbf{d} \\xrightarrow{\\Gamma_v} \\mathbf{F}^{v,(0)} \\xrightarrow{\\Omega^v} M\\mathbf{d}")}, &nbsp; ${m("M = \\Omega^v\\Gamma_v")}.
            <div class="bcn-note-line">${m("\\mathbf{d}")}: tourist injection / initial sales; ${m("\\Gamma_v")}: income links; ${m("\\Omega^v")}: shopping links.</div>
          </li>
          <li class="bq-dim"><strong>Exposure, not equilibrium:</strong> sum rounds with ${m("\\rho(M) < 1")}:
            ${eq("\\mathbf{F}^y = (I - M)^{-1}\\mathbf{d}, \\qquad \\cblue{\\mathbf{F}^v = \\Gamma_v\\mathbf{F}^y}", { compact: true })}
          </li>
        </ul>
      `,
      links: [
        { label: "Matrix construction", key: "A8/matrix_build" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },
    {
      key: "11/step3",
      slideId: "step3_clearing",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Market Clearing Connects Income and Spending",
      label: "Theory 3 · 3. Neumann exposures",
      start: 1045,
      end: 1110,
      print: true,
      copy: `
        ${makeTheoryLine(3, true)}
        <ul class="bq-list deriv">
          <li><strong>Market clearing:</strong> ${m("\\mathrm{d}y_i = \\sum_n \\mathrm{d}E^R_{ni} + \\mathrm{d}E_i^T")}, holding other demand fixed.</li>
          <li><strong>Construct exposure from baseline links:</strong> ${m("\\mathbf{d} \\xrightarrow{\\Gamma_v} \\mathbf{F}^{v,(0)} \\xrightarrow{\\Omega^v} M\\mathbf{d}")}, &nbsp; ${m("M = \\Omega^v\\Gamma_v")}.
            <div class="bcn-note-line">${m("\\mathbf{d}")}: tourist injection / initial sales; ${m("\\Gamma_v")}: income links; ${m("\\Omega^v")}: shopping links.</div>
          </li>
          <li><strong>Exposure, not equilibrium:</strong> sum rounds with ${m("\\rho(M) < 1")}:
            ${eq("\\mathbf{F}^y = (I - M)^{-1}\\mathbf{d}, \\qquad \\cblue{\\mathbf{F}^v = \\Gamma_v\\mathbf{F}^y}", { compact: true })}
          </li>
        </ul>
        <div class="bcn-cite-line">Equilibrium also changes substitution and factor returns; baseline exposures do not.</div>
      `,
      links: [
        { label: "Matrix construction", key: "A8/matrix_build" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },

    // Theory Visual 3 — Live Network Percolation Loop (SEA_25min Hex Trace + BCN + Toy)
    {
      key: "12/percolation-0",
      slideId: "percolation",
      layout: "canvas-top",
      canvas: true,
      title: "The Two Networks Carry Demand beyond Its Destination",
      label: "Percolation · 1. Tourist purchases",
      start: 1110,
      end: 1155,
      print: false,
      resetInteractive: { percRound: 0, percView: "hex" },
      state: { mode: "percolation_loop" },
      copy: `
        <div class="bcn-slider-bar interactive-allow">
          <span>Fixed baseline links trace an initial tourist purchase at center tract ${m("i")} through the city.</span>
        </div>
        <div class="canvas-bottom-eq">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;text-align:center;align-items:start;margin-bottom:6px">
            <div><div style="font-size:17px;font-weight:700;color:var(--bq-red)">Tourist purchases</div>${eq("\\mathrm{d}y_i^{(0)} = \\mathrm{d}E_i^T", { compact: true })}</div>
            <div style="opacity:0.25"><div style="font-size:17px;font-weight:700;color:var(--bq-blue)">Residents receive income</div>${eq("\\mathrm{d}v_n^{(r)} = \\sum_i \\frac{v_{ni}^0}{y_i^0}\\mathrm{d}y_i^{(r)}", { compact: true })}</div>
            <div style="opacity:0.25"><div style="font-size:17px;font-weight:700;color:var(--bq-teal)">Residents spend again</div>${eq("\\mathrm{d}y_j^{(r+1)} = \\sum_n \\frac{E_{nj}^{R,0}}{v_n^0}\\mathrm{d}v_n^{(r)}", { compact: true })}</div>
          </div>
          <ul class="bq-list tight">
            <li>Outside purchases and nonresident payments limit recirculation.</li>
          </ul>
        </div>
      `,
      links: [{ label: "Matrix construction", key: "A8/matrix_build" }],
    },
    {
      key: "12/percolation",
      slideId: "percolation",
      layout: "canvas-top",
      canvas: true,
      title: "The Two Networks Carry Demand beyond Its Destination",
      label: "Percolation · 2. Full (I−M)⁻¹ loop",
      start: 1155,
      end: 1235,
      print: true,
      resetInteractive: { percRound: 3, percView: "hex" },
      state: { mode: "percolation_loop" },
      renderCopy: (st) => {
        const r = st.percRound != null ? st.percRound : 3;
        const pv = st.percView || "hex";
        const roundCtrl = pv === "hex"
          ? `<span class="c-muted">Barcelona open-city loop: ${m("\\rho(M) = 0.245")} &rArr; <strong>€1 direct → €1.32 total</strong></span>`
          : ["Direct (h=0)", "+ Round 1", "+ Round 2", "Full (I−M)⁻¹"]
              .map((lbl, idx) => `<button class="bcn-preset-btn ${r === idx ? "active" : ""}" data-round="${idx}">${lbl}</button>`)
              .join("");
        return `
          <div class="bcn-slider-bar interactive-allow" style="gap:10px">
            <button class="bcn-preset-btn ${pv === "hex" ? "active" : ""}" data-pview="hex">1. Hex-City Trace</button>
            <button class="bcn-preset-btn ${pv === "bcn" ? "active" : ""}" data-pview="bcn">2. Barcelona (ρ=0.245)</button>
            <button class="bcn-preset-btn ${pv === "toy" ? "active" : ""}" data-pview="toy">3. Center–Periphery (€50)</button>
            <span style="color:var(--bq-hairline)">|</span>
            ${roundCtrl}
          </div>
          <div class="canvas-bottom-eq">
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;text-align:center;align-items:start;margin-bottom:6px">
              <div><div style="font-size:17px;font-weight:700;color:var(--bq-red)">Tourist purchases</div>${eq("\\mathrm{d}y_i^{(0)} = \\mathrm{d}E_i^T", { compact: true })}</div>
              <div><div style="font-size:17px;font-weight:700;color:var(--bq-blue)">Residents receive income</div>${eq("\\cblue{\\mathrm{d}v_n^{(r)} = \\sum_i \\frac{v_{ni}^0}{y_i^0}\\mathrm{d}y_i^{(r)}}", { compact: true })}</div>
              <div><div style="font-size:17px;font-weight:700;color:var(--bq-teal)">Residents spend again</div>${eq("\\cteal{\\mathrm{d}y_j^{(r+1)} = \\sum_n \\frac{E_{nj}^{R,0}}{v_n^0}\\mathrm{d}v_n^{(r)}}", { compact: true })}</div>
            </div>
            <ul class="bq-list tight">
              <li>Outside purchases and nonresident payments limit recirculation (${m("\\rho(M) = 0.245")}).</li>
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-round]").forEach((btn) => {
          btn.onclick = () => updateInteractive({ percRound: parseInt(btn.dataset.round, 10) });
        });
        root.querySelectorAll("[data-pview]").forEach((btn) => {
          btn.onclick = () => updateInteractive({ percView: btn.dataset.pview });
        });
      },
      links: [
        { label: "Matrix construction", key: "A8/matrix_build" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },

    // Theory Visit 4 — Spending Responses Complete Welfare (\TheoryLine{4})
    {
      key: "13/recovery-1",
      slideId: "step4_recovery",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Spending Responses Complete the Welfare Calculation",
      label: "Theory 4 · 1. Recover income",
      start: 1235,
      end: 1280,
      print: false,
      copy: `
        ${makeTheoryLine(4, true)}
        <div class="bcn-note-line" style="margin:0 0 14px">Fixed nonhousing budget shares; local spatial IIA (${m("s^{NH}")}: initial nonhousing basket).</div>
        <ul class="bq-list deriv">
          <li><strong>Recover income.</strong> For ${m("\\widehat e^R_{ni} = \\Delta^O_n + \\Delta^D_i")}, add back the initial basket:
            ${eq("\\cblue{\\widehat v_n} = \\Delta^O_n + \\sum_j s^{NH}_{nj}\\Delta^D_j, \\qquad \\Delta^D_0 = 0", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Recover sales</strong> from resident and tourist purchases; other demand fixed:
            ${eq("\\widehat y_i = \\sum_n \\frac{E^{R,0}_{ni}}{y_i^0}\\widehat e^R_{ni} + d_i", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Gravity implementation resolves SUTVA:</strong> regress spending on ${m("(I - M)^{-1}")} exposures to separate origin income from destination price spillovers.</li>
        </ul>
      `,
      links: [{ label: "Basket add-back", key: "A6/rel_shares" }],
    },
    {
      key: "13/recovery-2",
      slideId: "step4_recovery",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Spending Responses Complete the Welfare Calculation",
      label: "Theory 4 · 2. Recover sales",
      start: 1280,
      end: 1325,
      print: false,
      copy: `
        ${makeTheoryLine(4, true)}
        <div class="bcn-note-line" style="margin:0 0 14px">Fixed nonhousing budget shares; local spatial IIA (${m("s^{NH}")}: initial nonhousing basket).</div>
        <ul class="bq-list deriv">
          <li><strong>Recover income.</strong> For ${m("\\widehat e^R_{ni} = \\Delta^O_n + \\Delta^D_i")}, add back the initial basket:
            ${eq("\\cblue{\\widehat v_n} = \\Delta^O_n + \\sum_j s^{NH}_{nj}\\Delta^D_j, \\qquad \\Delta^D_0 = 0", { compact: true })}
          </li>
          <li><strong>Recover sales</strong> from resident and tourist purchases; other demand fixed:
            ${eq("\\widehat y_i = \\sum_n \\frac{E^{R,0}_{ni}}{y_i^0}\\widehat e^R_{ni} + d_i", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Gravity implementation resolves SUTVA:</strong> regress spending on ${m("(I - M)^{-1}")} exposures to separate origin income from destination price spillovers.</li>
        </ul>
      `,
      links: [{ label: "Basket add-back", key: "A6/rel_shares" }],
    },
    {
      key: "13/recovery",
      slideId: "step4_recovery",
      layout: "prose",
      alignTop: true,
      canvas: false,
      title: "Spending Responses Complete the Welfare Calculation",
      label: "Theory 4 · 3. Gravity resolves SUTVA",
      start: 1325,
      end: 1390,
      print: true,
      copy: `
        ${makeTheoryLine(4, true)}
        <div class="bcn-note-line" style="margin:0 0 14px">Fixed nonhousing budget shares; local spatial IIA (${m("s^{NH}")}: initial nonhousing basket; nests CES, HSA, Fally 2022).</div>
        <ul class="bq-list deriv">
          <li><strong>Recover income.</strong> For ${m("\\widehat e^R_{ni} = \\Delta^O_n + \\Delta^D_i")}, add back the initial basket:
            ${eq("\\cblue{\\widehat v_n} = \\Delta^O_n + \\sum_j s^{NH}_{nj}\\Delta^D_j, \\qquad \\Delta^D_0 = 0", { compact: true })}
          </li>
          <li><strong>Recover sales</strong> from resident and tourist purchases; other demand fixed:
            ${eq("\\widehat y_i = \\sum_n \\frac{E^{R,0}_{ni}}{y_i^0}\\widehat e^R_{ni} + d_i", { compact: true })}
          </li>
          <li><strong>Gravity implementation resolves SUTVA:</strong> regress spending on ${m("(I - M)^{-1}")} exposures to separate origin income from destination price spillovers.</li>
        </ul>
      `,
      links: [
        { label: "Basket add-back", key: "A6/rel_shares" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },

    // Theory Geography Synthesis — Spatial Covariance + Open-City Sign
    {
      key: "14/spatial-cov",
      slideId: "spatial_cov",
      layout: "canvas-top",
      canvas: true,
      title: "Geography of Tourism: Spatial Covariance and Gains",
      label: "Geography · Spatial covariance",
      start: 1390,
      end: 1475,
      print: true,
      state: { mode: "spatial_cov" },
      renderCopy: (st) => {
        const reg = st.covRegime || "bcn";
        const btns = [
          ["bcn", "1. Barcelona (Integrated)"],
          ["resort", "2. Isolated Resort (Leakage)"],
          ["nonwork", "3. Non-Working Core (Split)"],
        ]
          .map(([id, lbl]) => `<button class="bcn-preset-btn ${reg === id ? "active" : ""}" data-cov="${id}">${lbl}</button>`)
          .join("");
        const bullets = {
          bcn: `<li><strong>Barcelona geography:</strong> uniform local factor claims (${m("\\delta^H\\approx 0")}) + separated local shopping (${m("\\delta^\\Omega<0")}) add <strong>+0.59 lp (35%)</strong> above the homogeneous net-seller gain (<strong>1.07 → 1.65 lp</strong>; tract income&ndash;cost ${m("r = 0.91")}).</li>`,
          resort: `<li><strong>Isolated resort reversal:</strong> holding aggregate net exports fixed (<strong>+1.07 lp</strong>), external Core ownership (${m("\\delta^H<0")}) and shared Core shopping (${m("\\delta^\\Omega>0")}) pull aggregate welfare across the ${m("W=0")} frontier to <strong>&minus;0.37 lp</strong>.</li>`,
          nonwork: `<li><strong>Polarized districts, identical aggregate:</strong> when Core residents work outside tourism while Periphery residents commute in, aggregate welfare stays <strong>+1.65 lp</strong> even as the Core loses (<strong>&minus;0.52 lp</strong>) and Periphery gains sharply (<strong>+3.84 lp</strong>).</li>`,
        };
        return `
          <div class="bcn-slider-bar interactive-allow">
            <span>City geography:</span> ${btns}
          </div>
          <div class="canvas-bottom-eq">
            ${eq("\\widehat W_t^{\\mathrm{agg}} = \\frac{Y^0}{V^{\\mathcal R,0}}\\Bigl[\\cblue{(\\bar H^{\\mathcal R}-\\bar\\Omega^{v,\\mathcal R})\\overline{\\widehat p}_t^y} + \\cmuted{\\operatorname{Cov}_y(H_i^{\\mathcal R},\\,\\widehat p_{it})} - \\cteal{\\operatorname{Cov}_y(\\Omega_i^{v,\\mathcal R},\\,\\widehat p_{it})}\\Bigr]", { compact: true })}
            <ul class="bq-list tight">
              ${bullets[reg] || bullets.bcn}
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-cov]").forEach((b) => {
          b.onclick = () => updateInteractive({ covRegime: b.dataset.cov });
        });
      },
    },

    makeAgendaStep({
      key: "15/agenda-data",
      label: "Agenda · II. Data & Facts",
      start: 1475,
      end: 1495,
      activeIdx: 1,
      sub: "CaixaBank bilateral cards · INE commuting · 16 tourist origins · Municipal survey",
    }),

    // =========================================================================
    // PART II: DATA & STYLIZED FACTS (Slides 16–18 · 24:55 – 29:30)
    // =========================================================================
    {
      key: "16/data",
      slideId: "data_table",
      layout: "prose",
      canvas: false,
      title: "High-Resolution Urban Data for Barcelona (2018–2019)",
      label: "Data architecture",
      start: 1495,
      end: 1585,
      print: true,
      copy: `
        ${table({
          headers: ["Economic Object", "Source", "Coverage & Role"],
          rows: [
            ["<strong>Resident spending network</strong>", "CaixaBank POS card records", "<strong>1,050 × 1,049</strong> tracts × 22 months = <strong>3,260,707</strong> flows (&gt;165M txns/yr)"],
            ["<strong>Tourist demand &amp; sectors</strong>", "CaixaBank foreign &amp; domestic cards", "<strong>16</strong> origin groups (15 foreign + domestic); <strong>5</strong> commercial activity groups"],
            ["<strong>Commuting &amp; ownership</strong>", "INE mobile phones &amp; Idescat IO", "532k commuters (1,088 origins) + weekday lunch check; <strong>91.6%</strong> local retention"],
            ["<strong>Independent income checks</strong>", "CaixaBank monthly &amp; INE annual", `22,938 tract-months + 1,932 INE tract-years (external validation of ${m("\\widehat v_{nt}")})`],
            ["<strong>Housing &amp; resident attitudes</strong>", "Idealista, Incasòl &amp; City Survey", "Quarterly rents/prices (73 <em>barris</em>); <strong>20-area</strong> 2018&ndash;2019 municipal survey"],
          ],
        })}
        <div class="kpi-strip">
          <div class="kpi-box"><div class="kpi-label">Household budget split (EPF)</div><div class="kpi-num c-blue">59.1% local · 32.1% hous. · 8.8% out</div></div>
          <div class="kpi-box"><div class="kpi-label">Modeled commercial output</div><div class="kpi-num">€49.0bn (1,053 tracts)</div></div>
          <div class="kpi-box"><div class="kpi-label">Open-city contraction</div><div class="kpi-num c-teal">${m("\\rho(M) = 0.245")} (mult. 1.324)</div></div>
        </div>
      `,
      links: [
        { label: "Data & accounts ledger", key: "A9/data_accounts" },
        { label: "Spending coverage", key: "A10/coverage" },
        { label: "Travel distances", key: "A11/distances" },
      ],
    },

    {
      key: "17/fact1",
      slideId: "fact1_tourism",
      layout: "exhibit",
      canvas: true,
      title: "Fact 1: Tourism Concentrates in the Core and Peaks in Summer",
      label: "Fact 1 · Spatial & seasonal tourism",
      start: 1585,
      end: 1675,
      print: true,
      viewsLabel: "View:",
      state: { mode: "fact1_native", fact1View: "density" },
      views: [
        { id: "density", label: "Density & Landmarks", state: { fact1View: "density" }, mapHeading: `<span class="map-kicker">1,051 tracts · yearly tourist spending (EUR / sq. m) + 2× city-center landmarks · hover</span>` },
        { id: "heatmap", label: "16-Origin Seasons & Heatmap", accent: "teal", state: { fact1View: "heatmap" }, mapHeading: `<span class="map-kicker">16 visitor origin seasonal curves (Jan = 1) + monthly peak-share heatmap</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Hyper-concentrated &amp; seasonal:</strong> top <strong>10%</strong> of tracts receive <strong class="c-red">82%</strong> of tourist spending; median tract surges <strong class="c-red">+47%</strong> Jan&ndash;Jul, while French/US summer peaks diverge from Spain's August drop.</li>
          </ul>
        </div>
      `,
      links: [{ label: "Data & accounts ledger", key: "A9/data_accounts" }],
    },

    {
      key: "18/fact2",
      slideId: "fact2_networks",
      layout: "canvas-top",
      canvas: true,
      title: "Fact 2: Residents Work and Shop Throughout the City",
      label: "Fact 2 · Live 6-origin explorer",
      start: 1675,
      end: 1760,
      print: true,
      state: { mode: "fact2_explorer" },
      renderCopy: (st) => {
        const cur = st.fact2Origin || "les_corts";
        const origBtns = [
          ["les_corts", "1. Les Corts"],
          ["sant_pere", "2. Sant Pere"],
          ["barri_gotic", "3. Barri Gòtic"],
          ["vila_gracia", "4. Vila de Gràcia"],
          ["poblenou", "5. Poblenou"],
          ["trinitat_vella", "6. Trinitat Vella"],
        ]
          .map(([id, lbl]) => `<button class="bcn-preset-btn ${cur === id ? "active" : ""}" data-f2="${id}">${lbl}</button>`)
          .join("");
        return `
          <div class="bcn-slider-bar interactive-allow" style="gap:8px;flex-wrap:wrap">
            <span>Origin neighborhood:</span>
            ${origBtns}
            <span class="c-muted" style="margin-left:auto">Only <strong class="c-red">8.5%</strong> home-tract shopping · hover any destination</span>
          </div>
          <div class="canvas-bottom-eq">
            <ul class="bq-list tight">
              <li><strong>Two distinct urban networks:</strong> ~<strong>80%</strong> of shopping &amp; earnings lie within 20 min, yet residents shop near home while commuting across commercial hubs &mdash; splitting where income rises from where living costs rise.</li>
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-f2]").forEach((b) => {
          b.onclick = () => updateInteractive({ fact2Origin: b.dataset.f2 });
        });
      },
      links: [{ label: "Travel distances", key: "A11/distances" }],
    },

    makeAgendaStep({
      key: "19/agenda-emp",
      label: "Agenda · III. Empirics & Incidence",
      start: 1760,
      end: 1780,
      activeIdx: 2,
      sub: "Shift-share design · Bilateral responses · Price shares · Level anchor · 1,051-tract maps · Survey",
    }),

    // =========================================================================
    // PART III: EMPIRICAL DESIGN & INCIDENCE (Slides 20–28 · 29:40 – 44:00)
    // =========================================================================
    {
      key: "20/id-1",
      slideId: "identification",
      layout: "prose",
      canvas: false,
      title: "Isolating Tourist-Demand Variation",
      label: "Identification · 1. Challenges & shift-share",
      start: 1780,
      end: 1835,
      print: false,
      copy: `
        <ul class="bq-list deriv">
          <li><strong>Two identification challenges:</strong>
            <ul class="bq-sub">
              <li><strong>Endogeneity:</strong> amenities, events, and sorting move tourist and resident spending together.</li>
              <li><strong>Interference (SUTVA):</strong> income and spending spill across tracts; untreated places are exposed.</li>
            </ul>
          </li>
          <li><strong>Solution: tourist-origin demand shifts and baseline links.</strong>
            ${eq("B_{it} = \\sum_{g=1}^{16} \\cblue{\\pi^{0,-m(t)}_{ig}}\\,\\cred{E^T_{g,-i,t}}", { compact: true })}
            <ul class="bq-sub">
              <li><strong class="c-blue">Share ${m("\\pi")}</strong>: tourist group ${m("g")}'s 2017 destination shares, excluding the matching calendar month.</li>
              <li><strong class="c-red">Shift ${m("E^T")}</strong>: group ${m("g")}'s spending outside destination ${m("i")}; network links propagate exposure.</li>
            </ul>
          </li>
          <li class="bq-dim"><strong>Remove predictable seasonality and network exposure</strong> (Borusyak &amp; Hull 2023).</li>
        </ul>
      `,
      links: [
        { label: "BH adjustment", key: "A12/bh_adjust" },
        { label: "Rotemberg & balance", key: "A13/rotemberg" },
      ],
    },
    {
      key: "20/id",
      slideId: "identification",
      layout: "prose",
      canvas: false,
      title: "Isolating Tourist-Demand Variation",
      label: "Identification · 2. Network BH & checks",
      start: 1835,
      end: 1905,
      print: true,
      copy: `
        <ul class="bq-list deriv">
          <li><strong>Leave-out shift-share demand:</strong> ${m("B_{it} = \\sum_{g=1}^{16} \\cblue{\\pi^{0,-m(t)}_{ig}}\\,\\cred{E^T_{g,-i,t}}")} interacts 2017 tract shares (dropping matching month) with aggregate spending elsewhere across 15 foreign groups + domestic visitors.</li>
          <li><strong>Propagated Borusyak&ndash;Hull (2023) recentering:</strong> predictable seasonality ${m("\\mathbb{E}[\\mathbf{d}_t]")} propagates through ${m("(I - M)^{-1}")}, leaving indirect exposure ${m("M(I - M)^{-1}\\mathbb{E}[\\mathbf{d}_t]")} uncontrolled unless propagated through the same network operator.</li>
          <li><strong>Identifying assumption:</strong> residual origin-country timing shifts are orthogonal to unobserved resident spending shocks conditional on pair/month FE and propagated controls ${m("\\mathbf{X}_{nit}")}.</li>
          <li><strong>Diagnostics:</strong> controls cut 2017 covariate-balance ${m("F")} by <strong>&gt;80%</strong>; 2017 pre-trends are zero; all <strong>2,099</strong> leave-one-location-out checks and <strong>15 2SLS designs</strong> preserve both signs (${m("p < 0.001")}).</li>
        </ul>
      `,
      links: [
        { label: "BH adjustment", key: "A12/bh_adjust" },
        { label: "Rotemberg & balance", key: "A13/rotemberg" },
        { label: "15 2SLS designs", key: "A14/tsls" },
        { label: "Diagnostics", key: "A15/id_diag" },
      ],
    },

    makeRegTableStep({ key: "21/reg-1", label: "Table 1 · 1. Raw OLS (+0.100***)", start: 1905, end: 1945, colStage: 1 }),
    makeRegTableStep({ key: "21/reg-2", label: "Table 1 · 2. Direct only",         start: 1945, end: 1980, colStage: 2 }),
    makeRegTableStep({ key: "21/reg-3", label: "Table 1 · 3. Network only",        start: 1980, end: 2015, colStage: 3 }),
    makeRegTableStep({ key: "21/reg",   label: "Table 1 · 4. Full specification",  start: 2015, end: 2085, colStage: 4, print: true }),

    {
      key: "22/validation",
      slideId: "validation",
      layout: "split",
      canvas: true,
      title: "Validation: Horizon Stability and Independent Income Data",
      label: "Income & horizon checks",
      start: 2085,
      end: 2170,
      print: true,
      state: { mode: "horizons_validation" },
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Neumann horizon stability (right):</strong> both slopes stabilize smoothly by round ${m("h = 2")} (${m("b_v: 1.360 \\to 1.218")}, ${m("b_D: -0.297 \\to -0.307")}).</li>
          <li><strong>Independent income validation:</strong> regressing actual tract income growth on recovered ${m("\\widehat v_{nt}")} never rejects ${m("\\beta = 1")}:</li>
        </ul>
        <table class="bq-table bcn-split-table">
          <thead><tr><th>Independent income source</th><th class="num">${m("\\widehat\\beta")} (SE)</th><th class="num">${m("p(\\beta=1)")}</th></tr></thead>
          <tbody>
            <tr><td>CaixaBank monthly (22 mo)</td><td class="num">0.754 (0.712)</td><td class="num">0.730</td></tr>
            <tr><td>CaixaBank monthly (24 mo)</td><td class="num"><strong>1.023</strong> (0.556)</td><td class="num"><strong>0.967</strong></td></tr>
            <tr><td>CaixaBank origin–year FE</td><td class="num">0.971 (0.908)</td><td class="num">0.975</td></tr>
            <tr><td>INE annual net income</td><td class="num">1.260 (1.245)</td><td class="num">0.835</td></tr>
          </tbody>
        </table>
        <div class="bcn-source">22,938 / 25,028 tract-months (CaixaBank); 1,932 tract-years (INE). All 2,099 leave-one-location-out checks preserve both signs.</div>
      `,
      links: [{ label: "Identification diagnostics", key: "A15/id_diag" }],
    },

    {
      key: "23/kappa",
      slideId: "kappa",
      layout: "split",
      canvas: true,
      title: "Income–Sales Matching Identifies Supply Elasticities",
      label: "Sector price shares κˢ",
      start: 2170,
      end: 2270,
      print: true,
      viewsLabel: "Right visual:",
      state: { mode: "sector_kappas" },
      views: [
        { id: "kappa", label: "Estimates (κˢ & εˢ)", state: { kappaView: "kappa" } },
        { id: "map",   label: "Tract sector map", accent: "red", backup: true, state: { kappaView: "map" } },
      ],
      copy: `
        <p style="font-size:21px;font-weight:700;margin:0 0 10px;color:var(--bq-ink)">Procedure</p>
        <ul class="bq-list split-scale">
          <li><strong>1. Recover from the fitted regression:</strong>
            ${eq("\\widehat v_{nt} = \\widehat a_O h_{nt} + \\widehat b_v F^v_{nt}, \\qquad \\widehat y_{it} = \\sum_n \\frac{E^{R,0}_{ni}}{y_i^0}\\widehat e^R_{nit} + d_{it}", { compact: true })}
          </li>
          <li><strong>2. Group price shares (WLS; fixed ${m("H^m")}):</strong>
            ${eq("\\widehat v_{nt} = \\sum_g H^m_{ni}\\frac{y_i^0}{v_n^0}\\cred{\\kappa_g^S}\\,\\widehat y_{it} + \\alpha_n + \\delta_t + \\text{controls} + e_{nt}", { compact: true })}
          </li>
          <li><strong>3. Recover producer prices:</strong>
            ${eq("\\mathrm{d}\\log p_{it} = \\cred{\\kappa_{g(i)}^S}\\,\\mathrm{d}\\log y_{it}", { compact: true })}
          </li>
        </ul>
        <div class="bcn-source">95% conditional intervals; ${m("N = 11{,}460")} tract-months (${m("R^2 = 0.999")}).</div>
      `,
      links: [
        { label: "Procedure & SEs", key: "A18/kappa_proc" },
        { label: "Activity-group map", key: "A19/kappa_map" },
        { label: "Price-rule sensitivity", key: "A21/price_rules" },
      ],
    },

    {
      key: "24/anchor",
      slideId: "level_anchor",
      layout: "split",
      canvas: true,
      title: "Restoring the Citywide Level of Income",
      label: "Level anchor & H₀: cₜ = 0",
      start: 2270,
      end: 2355,
      print: true,
      state: { mode: "level_anchor" },
      copy: `
        ${eq("\\cblue{\\widehat c_{\\text{July}}} = -\\frac{\\cred{\\psi_{\\text{July}}}}{1 - \\cteal{\\vartheta}} = -\\frac{+0.15}{1 - 0.32} = \\cblue{-0.22\\text{ lp}}", { compact: true })}
        <ul class="bq-list split-scale" style="margin-top:10px">
          <li><strong>Equating income to factor payments (right):</strong> raising ${m("c")} by 1 lifts income <strong>+1.00</strong> vs. factor payments <strong>+0.32</strong>; lines cross at ${m("\\widehat c = -0.22")} (income <strong>4.74</strong>, welfare <strong class="c-blue">1.73 lp</strong>).</li>
          <li><strong>Overidentification pass (${m("p = 0.929")}):</strong> card income matches factor payments within <strong>0.15 pp</strong> and cuts fixed-${m("\\kappa")} SE twentyfold (<strong>1.85 → 0.09</strong>).</li>
        </ul>
        <table class="bq-table bcn-split-table">
          <thead>
            <tr><th>Specification</th><th class="num">Inc</th><th class="num">Welf</th><th class="num">SE</th><th class="num">${m("\\widehat c_t")} (${m("p")})</th></tr>
          </thead>
          <tbody>
            <tr><td>Unanchored (${m("c_t=0")})</td><td class="num">4.96</td><td class="num">1.89</td><td class="num">1.85</td><td class="num">−0.22 (.93)</td></tr>
            <tr class="is-highlight"><td><strong>Main (factor balance)</strong></td><td class="num"><strong>4.74</strong></td><td class="num"><strong class="c-blue">1.73</strong></td><td class="num"><strong class="c-teal">0.09</strong></td><td class="num"><strong>−0.22 (.93)</strong></td></tr>
            <tr><td>Misspecified Taylor check</td><td class="num">4.59</td><td class="num">1.72</td><td class="num">0.09</td><td class="num c-red">−11.7 (.02)</td></tr>
          </tbody>
        </table>
      `,
      links: [
        { label: "Account gap details", key: "A20/account_gap" },
        { label: "Recovery sensitivity", key: "A22/recov_sens" },
        { label: "Uncertainty intervals", key: "A23/uncertainty" },
      ],
    },

    // LIVE 1,051-TRACT BARCELONA CHOROPLETH ATLAS (4 stepped clicks + 4 live views)
    {
      key: "25/map-income",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Income Gains Exceed Basket Costs on Average",
      label: "Atlas · 1. Resident income (+4.74)",
      start: 2355,
      end: 2410,
      print: false,
      viewsLabel: "Map layer:",
      state: { mode: "bcn_map", mapLayer: "income" },
      views: [
        { id: "income",  label: "Income",       state: { mapLayer: "income" },  mapHeading: `<span class="map-kicker">1,051 Barcelona tracts · July vs. Jan 2018 · hover any tract</span>` },
        { id: "cost",    label: "Living Costs", accent: "red",  state: { mapLayer: "cost" },   mapHeading: `<span class="map-kicker">Living-cost growth (+5.11 lp local basket × 59.1%) · hover any tract</span>` },
        { id: "welfare", label: "Net Welfare",  accent: "teal", state: { mapLayer: "welfare" }, mapHeading: `<span class="map-kicker">Net welfare (+1.73 lp mean · 98.5% gaining) · hover any tract</span>` },
        { id: "naive",   label: "Naive (r=−.61)", accent: "red", backup: true, state: { mapLayer: "naive" }, mapHeading: `<span class="map-kicker">Naive Col (2) omitting networks: inverts map (r = −0.61)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong class="c-blue">Resident income (+4.74 lp, €78/mo):</strong> commuting and local ownership carry tourist-hub payrolls across central and outer neighborhoods (60% labor, 40% business/property).</li>
          </ul>
        </div>
      `,
      links: [{ label: "Uncertainty intervals", key: "A23/uncertainty" }],
    },
    {
      key: "25/map-cost",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Income Gains Exceed Basket Costs on Average",
      label: "Atlas · 2. Living costs (+3.02)",
      start: 2410,
      end: 2455,
      print: false,
      viewsLabel: "Map layer:",
      state: { mode: "bcn_map", mapLayer: "cost" },
      views: [
        { id: "cost",    label: "Living Costs", accent: "red",  state: { mapLayer: "cost" },   mapHeading: `<span class="map-kicker">Living-cost growth (+5.11 lp local basket × 59.1%) · hover any tract</span>` },
        { id: "income",  label: "Income",       state: { mapLayer: "income" },  mapHeading: `<span class="map-kicker">1,051 Barcelona tracts · July vs. Jan 2018 · hover any tract</span>` },
        { id: "welfare", label: "Net Welfare",  accent: "teal", state: { mapLayer: "welfare" }, mapHeading: `<span class="map-kicker">Net welfare (+1.73 lp mean · 98.5% gaining) · hover any tract</span>` },
        { id: "naive",   label: "Naive (r=−.61)", accent: "red", backup: true, state: { mapLayer: "naive" }, mapHeading: `<span class="map-kicker">Naive Col (2) omitting networks: inverts map (r = −0.61)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong class="c-red">Living costs (+3.02 lp, €50/mo):</strong> local service prices rise +5.11 lp near the historic core, offsetting nearly two-thirds of gross earnings (5× steeper in Barri Gòtic than Trinitat Vella).</li>
          </ul>
        </div>
      `,
      links: [{ label: "Price-rule sensitivity", key: "A21/price_rules" }],
    },
    {
      key: "25/map-welfare",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Income Gains Exceed Basket Costs on Average",
      label: "Atlas · 3. Net welfare (+1.73)",
      start: 2455,
      end: 2510,
      print: true,
      viewsLabel: "Map layer:",
      state: { mode: "bcn_map", mapLayer: "welfare" },
      views: [
        { id: "welfare", label: "Net Welfare",  accent: "teal", state: { mapLayer: "welfare" }, mapHeading: `<span class="map-kicker">Net welfare (+1.73 lp mean · 98.5% gaining) · click any tract to zoom &amp; pin</span>` },
        { id: "income",  label: "Income",       state: { mapLayer: "income" },  mapHeading: `<span class="map-kicker">1,051 Barcelona tracts · July vs. Jan 2018 · click any tract to zoom &amp; pin</span>` },
        { id: "cost",    label: "Living Costs", accent: "red",  state: { mapLayer: "cost" },   mapHeading: `<span class="map-kicker">Living-cost growth (+5.11 lp local basket × 59.1%) · click any tract to zoom &amp; pin</span>` },
        { id: "naive",   label: "Naive (r=−.61)", accent: "red", backup: true, state: { mapLayer: "naive" }, mapHeading: `<span class="map-kicker">Naive Col (2) omitting networks: inverts map (r = −0.61) · click any tract</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong class="c-blue">Net welfare (+1.73 lp, 95% CI [0.05, 3.67], €27/mo):</strong> positive in <strong>98.5%</strong> of tracts; central residents gain most despite 5× higher costs (Barri Gòtic <strong>+4.50</strong> vs. Trinitat Vella <strong>+1.69 lp</strong>).</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Uncertainty intervals", key: "A23/uncertainty" },
        { label: "Recovery sensitivity", key: "A22/recov_sens" },
      ],
    },
    {
      key: "25/map-naive",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Omitting Urban Networks Inverts the Welfare Map (r = −0.61)",
      label: "Atlas · 4. Naive reversal",
      start: 2510,
      end: 2555,
      print: false,
      viewsLabel: "Map layer:",
      state: { mode: "bcn_map", mapLayer: "naive" },
      views: [
        { id: "naive",   label: "Naive (r=−.61)", accent: "red", state: { mapLayer: "naive" }, mapHeading: `<span class="map-kicker">Naive Col (2) omitting networks: inverts map (r = −0.61)</span>` },
        { id: "welfare", label: "Net Welfare",  accent: "teal", state: { mapLayer: "welfare" }, mapHeading: `<span class="map-kicker">Net welfare (+1.73 lp mean · 98.5% gaining) · hover any tract</span>` },
        { id: "income",  label: "Income",       state: { mapLayer: "income" },  mapHeading: `<span class="map-kicker">1,051 Barcelona tracts · July vs. Jan 2018 · hover any tract</span>` },
        { id: "cost",    label: "Living Costs", accent: "red",  state: { mapLayer: "cost" },   mapHeading: `<span class="map-kicker">Living-cost growth (+5.11 lp local basket × 59.1%) · hover any tract</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong class="c-red">Why SUTVA matters:</strong> without commuting and shopping networks (Col. 2), tract income dispersion collapses (SD <strong>0.04</strong> vs. <strong>1.95</strong> lp), inverting spatial incidence (${m("r = -0.61")}) and flipping Barri Gòtic from <strong>+4.50</strong> to <strong>−4.21 lp</strong>.</li>
          </ul>
        </div>
      `,
    },

    {
      key: "26/networks-hist",
      slideId: "histograms",
      layout: "exhibit",
      canvas: true,
      title: "Network Propagation Doubles Mean Welfare",
      label: "Distributions · Full vs. Direct vs. Naive",
      start: 2555,
      end: 2630,
      print: true,
      viewsLabel: "Distribution:",
      state: { mode: "histograms_live", histMetric: "welfare" },
      views: [
        { id: "welfare",   label: "Welfare (Full vs h=0)", state: { histMetric: "welfare" },   mapHeading: `<span class="map-kicker">0.25-lp bins · shaded Full Network vs. Direct Round (h=0) outline</span>` },
        { id: "naive_cmp", label: "vs. Naive (r=−.61)",    accent: "red", state: { histMetric: "naive_cmp" }, mapHeading: `<span class="map-kicker">Omitting networks flattens income and flips Barri Gòtic negative</span>` },
        { id: "income",    label: "Income",                accent: "teal", state: { histMetric: "income" },   mapHeading: `<span class="map-kicker">Income: Full (+4.74) vs. Direct h=0 (+3.47)</span>` },
        { id: "cost",      label: "Living Costs",          accent: "red",  backup: true, state: { histMetric: "cost" }, mapHeading: `<span class="map-kicker">Living costs: Full (+3.02) vs. Direct h=0 (+2.76)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Multi-round amplification:</strong> subsequent rounds lift income far more than costs (<strong>3.47 → 4.74</strong> vs. <strong>2.76 → 3.02</strong>), more than doubling mean welfare (<strong>0.71 → 1.73 lp</strong>) and raising gaining tracts from <strong>81.4% → 98.5%</strong>.</li>
          </ul>
        </div>
      `,
    },

    {
      key: "27/deciles",
      slideId: "deciles",
      layout: "exhibit",
      canvas: true,
      title: "Distributional Incidence: Lower-Income Tracts Gain More",
      label: "Income deciles (D1–D10)",
      start: 2630,
      end: 2705,
      print: true,
      viewsLabel: "Metric:",
      state: { mode: "deciles_bar", decileMode: "boom_lp" },
      views: [
        { id: "boom_lp",  label: "Boom (lp)",    state: { decileMode: "boom_lp" },  mapHeading: `<span class="map-kicker">July–Jan 2018 welfare by tract income decile · hover deciles</span>` },
        { id: "boom_eur", label: "Boom (€/mo)",  accent: "teal", state: { decileMode: "boom_eur" }, mapHeading: `<span class="map-kicker">Monthly equivalent variation per resident (€18 → €40)</span>` },
        { id: "tax_lp",   label: "35% Tax (lp)", accent: "red", backup: true, state: { decileMode: "tax_lp" }, mapHeading: `<span class="map-kicker">Optimal 35% tourist tax + equal rebate (+2.56 → +0.23 lp)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Progressive in percent, higher in euros at the top:</strong> bottom-decile tracts (€10.6k/yr) gain <strong>+2.07 lp (€18/mo)</strong> vs. top-decile tracts (€37.6k/yr) at <strong>+1.39 lp (€40/mo)</strong>; every decile gains.</li>
          </ul>
        </div>
      `,
      links: [{ label: "Full decile table", key: "A24/decile_table" }],
    },

    {
      key: "28/survey",
      slideId: "survey_20",
      layout: "exhibit",
      canvas: true,
      title: "External Validation: Opposition Tracks Living Costs",
      label: "Municipal survey (20 areas)",
      start: 2705,
      end: 2805,
      print: true,
      viewsLabel: "Survey view:",
      state: { mode: "survey_20", surveyView: "both" },
      views: [
        { id: "both",          label: "Costs & Income",       state: { surveyView: "both" }, mapHeading: `<span class="map-kicker">2018 Municipal Survey (20 areas, out-of-sample) · P10–P90 bars · hover</span>` },
        { id: "map",           label: "20-Area Map",          accent: "red",  state: { surveyView: "map" }, mapHeading: `<span class="map-kicker">Geographic distribution of 2018 stated tourism opposition (6.7% → 54.8%)</span>` },
        { id: "welfare_flip",  label: "Welfare (+0.82/−0.82)", accent: "teal", state: { surveyView: "welfare_flip" }, mapHeading: `<span class="map-kicker">Networks flip welfare–opposition correlation: +0.82 vs. −0.82</span>` },
        { id: "naive_compare", label: "Income Collapse",      accent: "red", backup: true, state: { surveyView: "naive_compare" }, mapHeading: `<span class="map-kicker">Full-network income (r = +0.84) vs. Naive flat income (r = −0.78)</span>` },
        { id: "years",         label: "2018 vs. 2019",        accent: "teal", backup: true, state: { surveyView: "years" }, mapHeading: `<span class="map-kicker">Opposition gradient replicates across 2018 &amp; 2019 waves</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Salient local costs drive backlash:</strong> living-cost growth tracks opposition at <strong class="c-red">r = +0.84</strong> (<strong>77%</strong> of variance with asking rents), while networks reverse welfare&ndash;opposition from <strong>−0.82</strong> to <strong>+0.82</strong>.</li>
          </ul>
        </div>
      `,
    },

    makeAgendaStep({
      key: "29/agenda-ext",
      label: "Agenda · IV. Extensions, Bounds & QSM",
      start: 2805,
      end: 2825,
      activeIdx: 3,
      sub: "Amenities & 2SLS · Housing panel · QSM validation · Two-sided GE bounds · Monte Carlo",
    }),

    // =========================================================================
    // PART IV: EXTENSIONS, BOUNDS & QSM (Slides 30–34 · 47:05 – 53:00)
    // =========================================================================
    {
      key: "30/amenities",
      slideId: "amenities_mob",
      layout: "exhibit",
      canvas: true,
      title: "Robustness Across 2SLS Designs and Shopping Amenities",
      label: "Sensitivity & shopping amenities",
      start: 2825,
      end: 2915,
      print: true,
      state: { mode: "sensitivity_amenities" },
      mapHeading: `<span class="map-kicker">12 specifications + 15 2SLS designs (left) · exact CES amenity CDFs across 1,053 tracts (right) · hover</span>`,
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Robust positive gains:</strong> welfare stays positive across all 15 2SLS designs (<strong>1.21&ndash;1.99 lp</strong> main ${m("\\kappa")}); inverted CES shopping costs match producer prices (<strong>+1.73</strong>) near ${m("\\sigma \\approx 2.6")} (<strong>−0.58</strong> at ${m("2.0")} vs. <strong>+2.58/+4.01</strong> at ${m("3.5/8.2")}).</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Amenity construction", key: "A26/amenity_build" },
        { label: "Elasticity sensitivity", key: "A27/amenity_sigma" },
        { label: "Labor mobility dist.", key: "A28/labor_dist" },
      ],
    },

    {
      key: "31/housing",
      slideId: "housing",
      layout: "prose",
      canvas: false,
      title: "Housing: Rents Follow Earnings; Asking Prices Capitalize",
      label: "Housing panel (73 barris)",
      start: 2915,
      end: 2995,
      print: true,
      copy: `
        ${table({
          headers: ["Explanatory variable", "Reg. rent (excl. Aug)", "Reg. rent (incl. Aug)", "New leases (t+3 qtrs)", "Asking price", "Price-to-rent"],
          align: ["left", "right", "right", "right", "right", "right"],
          rows: [
            ["Direct tourist exposure", "—", "—", '<strong class="c-red">−0.528***</strong> (0.179)', '<strong class="c-blue">+0.068**</strong> (0.027)', '<strong class="c-blue">+0.083***</strong> (0.027)'],
            [`<strong>Origin income (${m("F^v")})</strong>`, '<strong class="c-blue">+2.037**</strong> (0.879)', '<strong class="c-blue">+1.990**</strong> (0.917)', "—", "—", "—"],
            ["Predictable direct exposure", "+0.057** (0.024)", "+0.074*** (0.026)", "—", "—", "—"],
            ["Observations / <em>Barris</em>", "536 / 67", "536 / 67", "363 / 73", "1,603 / 73", "1,594 / 73"],
          ],
          highlightRow: 1,
        })}
        <ul class="bq-list deriv" style="margin-top:20px">
          <li><strong>Consistent urban mechanism:</strong> new registered rents follow <em>workplace earnings exposure</em> (${m("+2.04")}), while predictable tourist zones are priced into rents and unexpected shocks capitalize into asking prices (${m("+0.068")}) and tighten new leases 3 quarters later (${m("-0.528")}).</li>
          <li><strong>Tiny seasonal incumbent impact:</strong> ~<strong>10%</strong> of renters reset leases per quarter; including new tenants' rent payments and resident landlords' rental income shifts mean welfare by <strong>&lt;0.01 log points</strong>.</li>
        </ul>
      `,
      links: [{ label: "Housing panel details", key: "A25/housing_panel" }],
    },

    {
      key: "32/qsm",
      slideId: "qsm_compare",
      layout: "exhibit",
      canvas: true,
      title: "Empirical versus Quantitative Spatial Model Incidence",
      label: "Empirical vs. nonlinear QSM",
      start: 2995,
      end: 3080,
      print: true,
      viewsLabel: "Closure:",
      state: { mode: "qsm_compare", qsmView: "both" },
      views: [
        { id: "both",   label: "Both Closures", state: { qsmView: "both" },   mapHeading: `<span class="map-kicker">20 equal-population bins + P10–P90 bars + tract cloud across 1,053 tracts · hover</span>` },
        { id: "fixed",  label: "Fixed Only",    state: { qsmView: "fixed" },  mapHeading: `<span class="map-kicker">Fixed workplaces: tract welfare r = 0.988, slope = 1.17</span>` },
        { id: "mobile", label: "Mobile (ε=3.3)", accent: "teal", state: { qsmView: "mobile" }, mapHeading: `<span class="map-kicker">Mobile workplaces (ε = 3.3): r = 0.977, slope = 1.51 (dispersion compressed)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Same 2018 accounts, zero targeting of bilateral slopes:</strong> tract welfare aligns at <strong class="c-blue">r = 0.988</strong> (fixed) and <strong class="c-teal">r = 0.977</strong> (mobile); empirical mean (<strong>1.73 lp</strong>) sits between first-order (<strong>1.43 / 1.30</strong>) and nonlinear QSM (<strong>2.30 / 2.06</strong>).</li>
          </ul>
        </div>
      `,
      links: [
        { label: "QSM model closure", key: "A32/qsm_closure" },
        { label: "Shopping gravity σ", key: "A31/gravity_sigma" },
      ],
    },

    {
      key: "33/prop51",
      slideId: "prop51_bounds",
      layout: "canvas-top",
      canvas: true,
      title: "Why They Align: Two-Sided GE Le Chatelier Bounds",
      label: "GE 1/8 ceiling & mobility ordering",
      start: 3080,
      end: 3180,
      print: true,
      state: { mode: "le_chatelier_bounds" },
      renderCopy: (st) => {
        const sig = st.boundSigma != null ? st.boundSigma : 3.46;
        const eps = st.boundEps != null ? st.boundEps : 3.30;
        return `
          <div class="bcn-slider-bar interactive-allow">
            <label>Shopping ${m("\\sigma")}:
              <input type="range" min="1.2" max="9.0" step="0.2" value="${sig}" data-slider="boundSigma">
              <span class="bcn-slider-val">${sig.toFixed(1)}</span>
            </label>
            <label>Mobility ${m("\\varepsilon")}:
              <input type="range" min="1.1" max="9.0" step="0.2" value="${eps}" data-slider="boundEps">
              <span class="bcn-slider-val">${eps.toFixed(1)}</span>
            </label>
            <span class="c-muted">Barcelona: <strong>0.0170 / 0.0185 pp</strong> workplace · <strong>0.1384 / 0.1435 pp</strong> shopping</span>
          </div>
          <div class="canvas-bottom-eq">
            ${eq("0 \\;\\le\\; \\sum_n v_n^0\\Bigl(\\frac{\\Delta CV_n}{v_n^0} - \\widehat W_n^{\\mathrm{Las}}\\Bigr) = \\frac{1}{2}\\Bigl[\\cblue{\\Delta\\mathbf{w}'(\\nabla^2 V^L)\\Delta\\mathbf{w}} + \\cred{\\Delta\\mathbf{p}'(-S)\\Delta\\mathbf{p}}\\Bigr] + O(\\|\\mathbf{d}\\|^3) \\;\\le\\; \\cteal{\\frac{1}{8}\\,\\Delta\\mathbf{z}'\\mathcal{J}_0^+\\Delta\\mathbf{z}}", { compact: true })}
            <ul class="bq-list tight">
              <li><strong>One mechanism closes both flanks:</strong> duality signs the lower bound (${m("\\ge 0")}), while GE price compression caps bias uniformly at ${m("\\frac{1}{8}\\Delta\\mathbf{z}'\\mathcal{J}_0^+\\Delta\\mathbf{z}")} without knowing ${m("(\\sigma,\\varepsilon)")}.</li>
            </ul>
          </div>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-slider]").forEach((inp) => {
          inp.oninput = () => updateInteractive({ [inp.dataset.slider]: parseFloat(inp.value) });
        });
      },
      links: [
        { label: "Second-order areas", key: "A29/second_order" },
        { label: "Finite endpoint bounds", key: "A30/finite_bounds" },
      ],
    },

    {
      key: "34/mc",
      slideId: "monte_carlo",
      layout: "exhibit",
      canvas: true,
      title: "Asymptotic Recovery: Errors Vanish Across 7 Economies",
      label: "Monte Carlo · 7 economies",
      start: 3180,
      end: 3255,
      print: true,
      state: { mode: "mc_convergence" },
      mapHeading: `<span class="map-kicker">7 non-CES &amp; mobile economies across N ∈ {30, 80, 160} · P10–P90 whiskers &amp; IQR bars · hover any row</span>`,
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Second-order bounds &amp; asymptotic convergence:</strong> as own-tract shares fall (${m("9.3\\% \\to 1.8\\%")}), nonparametric errors shrink across <em>all seven</em> non-CES, Translog, capacity-limit, and mobile-labor worlds (${m("O(1/N)")} noiseless, ${m("O(1/\\sqrt{N})")} noisy), while misspecified CES QSM stays ${m("O(1)")} biased.</li>
          </ul>
        </div>
      `,
    },

    makeAgendaStep({
      key: "35/agenda-tax",
      label: "Agenda · V. Optimal Taxation",
      start: 3255,
      end: 3275,
      activeIdx: 4,
      sub: "Spatial Ramsey formula · Empirical vs. QSM optimal rates · Political economy",
    }),

    // =========================================================================
    // PART V: OPTIMAL TOURIST TAXATION & CONCLUSION (Slides 36–39 · 54:35 – 60:00)
    // =========================================================================
    {
      key: "36/ramsey",
      slideId: "ramsey_tax",
      layout: "split",
      canvas: true,
      title: "Optimal Tourist Taxation: Spatial Ramsey Decomposition",
      label: "Spatial Ramsey Formula",
      start: 3275,
      end: 3360,
      print: true,
      state: { mode: "ramsey_waterfall" },
      copy: `
        <p style="font-size:23px;margin:0 0 12px;color:var(--bq-ink-soft)">Planner sets ad valorem tourist taxes ${m("\\tau_j")} rebated equally per resident:</p>
        <div class="bcn-ramsey-eq">${eq("\\tau_j^\\star = \\cteal{\\frac{1}{\\mathcal{E}_{jj}-1}}\\biggl[1 - \\cred{\\frac{\\mathcal{E}_{jj}\\Omega b_j^T}{\\mu_T^{GE}E_j^T}} - \\cblue{\\frac{1}{E_j^T}\\sum_{i\\ne j}\\mathcal{E}_{ij}\\tau_i^\\star E_i^T} - \\cblue{\\frac{\\Omega}{\\mu_T^{GE}E_j^T}\\sum_{i\\ne j}\\mathcal{E}_{ij}b_i^T}\\biggr]", { compact: true })}</div>
        <ul class="bq-list split-scale" style="margin-top:18px">
          <li><strong class="c-teal">Markup (+24.3 pp):</strong> tourists are not residents, so the city prices to them like a monopolist (inverse-elasticity tariff).</li>
          <li><strong class="c-red">Local welfare (−13.8 pp):</strong> lower tourist sales cut residents' earnings locally, partly cushioned by lower prices.</li>
          <li><strong class="c-blue">Other destinations (+24.7 pp):</strong> diverted visitors still pay tax (+18.9%) and support jobs (+5.9%) inside Barcelona.</li>
        </ul>
      `,
      links: [
        { label: "Global stay taxes", key: "A33/global_tax" },
        { label: "Elasticity sensitivity", key: "A37/tax_elast" },
      ],
    },

    {
      key: "37/tax-results",
      slideId: "tax_results",
      layout: "exhibit",
      canvas: true,
      title: "Uniform 35% Tax Captures 99.5% of the Place-Specific Gain",
      label: "Optimal local taxes & global benchmark",
      start: 3360,
      end: 3440,
      print: true,
      viewsLabel: "View:",
      state: { mode: "tax_atlas", taxView: "maps" },
      views: [
        { id: "maps",       label: "Empirical vs. QSM",   state: { taxView: "maps" },       mapHeading: `<span class="map-kicker">1,051 tracts · <i>&sigma;</i><sub>T</sub> = 7, <i>&eta;</i><sup>out</sup> = 2.5, <i>&sigma;</i> = 3.456 · equal rebate · click any tract or bubble</span>` },
        { id: "global",     label: "Global Stay Taxes",   accent: "red", state: { taxView: "global" }, mapHeading: `<span class="map-kicker">On a €180 double room, Barcelona's stay tax rose 1.2% → 8.2% under the reform</span>` },
        { id: "mobile_tax", label: "Fixed vs. Mobile NL", accent: "teal", backup: true, state: { taxView: "mobile_tax" }, mapHeading: `<span class="map-kicker">Nonlinear QSM optimal local taxes: Fixed vs. Mobile (<i>&varepsilon;</i> = 3.3, <i>r</i> = 0.985) · click to cross-highlight</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Empirical index vs. nonlinear QSM:</strong> uniform index <strong>35.4%</strong>; nonlinear QSM <strong>35.23%</strong> (<strong>35.08%</strong> mobile) raises welfare <strong>+1.14%</strong> (<strong>99.5%</strong> of differentiated gain).</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Local tax indices", key: "A34/tax_indices" },
        { label: "Nonlinear QSM rates", key: "A35/tax_nonlinear" },
        { label: "Uniform vs. diff.", key: "A36/tax_uniform" },
      ],
    },

    {
      key: "38/political-econ",
      slideId: "political_econ",
      layout: "exhibit",
      canvas: true,
      title: "Political Economy: Stated Opposition Tracks Living-Cost Relief",
      label: "Political economy · 20 survey areas",
      start: 3440,
      end: 3525,
      print: true,
      state: { mode: "tax_preferences" },
      mapHeading: `<span class="map-kicker">2018 Municipal Survey across 20 reporting areas (7%–55% opposition) · P10–P90 bars · hover</span>`,
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Why the planner's rate is flat (${m("r = -0.25")}):</strong> higher own tariff power in tourist hubs (${m("r = +0.78")}) is offset by larger local factor-income protection (${m("r = +0.80")}).</li>
            <li><strong>Price vs. income salience:</strong> opposition tracks consumer living-cost relief (${m("r = +0.86")}) and asking rents (${m("R^2 = 0.77")}) rather than offsetting nominal earnings <span class="c-muted">(Shiller 1997; D'Acunto et al. 2021; Stantcheva 2024)</span>.</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Global stay taxes", key: "A33/global_tax" },
        { label: "Nonlinear schedule", key: "A35/tax_nonlinear" },
        { label: "Uniform vs. diff.", key: "A36/tax_uniform" },
      ],
    },

    {
      key: "39/conclusion",
      slideId: "conclusion",
      layout: "prose",
      canvas: false,
      title: "Spending and Earning Links Reveal Tourism Incidence",
      label: "Conclusion",
      start: 3525,
      end: 3600,
      print: true,
      copy: `
        <ul class="bq-list">
          <li><strong>Method:</strong> consumer and producer envelopes recover local welfare from bilateral card spending without unit prices; ${m("(I - M)^{-1}")} exposures resolve SUTVA <span class="c-muted">(open-source <code>urbanwelfare</code> R &amp; Stata package)</span>.</li>
          <li><strong>Barcelona incidence:</strong> July tourism raises mean welfare <strong class="c-blue">+1.73 log points</strong> (${m("+4.74")} income ${m("-\\,3.02")} costs; <strong>98.5%</strong> gain); omitting networks inverts the map (${m("r = -0.61")}), and survey opposition tracks living costs <span style="white-space:nowrap">(${m("r = +0.84")})</span>.</li>
          <li><strong>Structure &amp; bounds:</strong> two-sided GE Le Chatelier bounds unite sufficient statistics with the calibrated QSM (${m("r = 0.988")}) and vanish across non-CES cities.</li>
          <li><strong>Policy:</strong> with equal resident transfers, an optimal uniform <strong>35%</strong> tourist tax raises welfare <strong>1.14%&ndash;1.17%</strong> (99.5% of place-specific gains); stated opposition tracks living-cost relief (${m("r = +0.86")}).</li>
        </ul>
      `,
      links: [{ label: "Technical backup index (A0–A37)", key: "A0/backup" }],
    },
  ];

  window.DECK_STEPS = steps;
  window.DECK_TIMINGS = Object.fromEntries(steps.map((s) => [s.key, [s.start, s.end]]));
})();
