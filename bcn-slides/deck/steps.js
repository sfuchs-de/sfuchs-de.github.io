/* ==========================================================================
   Urban Welfare: Tourism in Barcelona (V27) — 60-Minute Interactive Seminar
   39 Logical/Print Slides · 78 Stepped Clicks · 56:30 Spoken + 3:30 Q&A = 60:00
   Allen, Fuchs, Ganapati, Madera, Graziano & Montoriol-Garriga
   ========================================================================== */
(function () {
  const { m, eq, steppedList, table } = window.BQ;

  function makeAgendaStep({ key, label, start, end, activeIdx, sub = "" }) {
    const items = [
      "I. Sufficient-Statistics Framework",
      "II. Data and Stylized Facts",
      "III. Empirical Design and Incidence in Barcelona",
      "IV. Extensions, Bounds, and the Quantitative Model",
      "V. Optimal Tourist Taxation",
    ];
    const html = items
      .map((txt, idx) => {
        const isAct = idx === activeIdx;
        return `<li class="agenda-item ${isAct ? "is-active" : ""}">${txt}${isAct && sub ? `<div class="agenda-sub">${sub}</div>` : ""}</li>`;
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

  function makeMotivationStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "motivation",
      layout: "prose",
      canvas: false,
      title: "Who Gains from a Local Shock in a Connected Economy?",
      label,
      start,
      end,
      print,
      copy: `
        ${steppedList(
          [
            {
              html: `<strong>Local shocks change welfare far beyond the place they hit.</strong>`,
              sub: [
                `Import competition, export booms, and plant openings <span class="c-muted">(Moretti 2010; Autor, Dorn &amp; Hanson 2013; Greenstone et al. 2010)</span>.`,
                `Transport infrastructure and neighborhood amenities <span class="c-muted">(Rosen 1979; Roback 1982; Donaldson 2018)</span>.`,
                `<strong>An urban tourism boom is a local export shock inside the city</strong> <span class="c-muted">(Copeland 1991; Faber &amp; Gaubert 2019)</span>.`,
              ],
            },
            {
              html: `<strong>Who gains depends on how neighborhoods are connected.</strong>`,
              sub: [
                `Income follows where residents <strong>work and own businesses</strong>; living costs follow where they <strong>shop</strong>.`,
                `The same shock raises both earnings and local prices &mdash; and administrative data report nominal flows, not unit prices.`,
              ],
            },
            {
              html: `<strong>Central question:</strong> how can we recover resident welfare across every neighborhood directly from observed bilateral spending?`,
            },
          ],
          stage
        )}
      `,
      links: [{ label: "Related literature", key: "A1/lit" }],
    };
  }

  function makeBridgeStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "methods_bridge",
      layout: "prose",
      canvas: false,
      title: "Theory-Designed Regressions Bridge Reduced Form and the QSM",
      label,
      start,
      end,
      print,
      copy: `
        <div class="bcn-trio">
          <div class="bcn-card">
            <h3 class="bcn-card-head">Reduced Form</h3>
            <p>Estimate local outcomes ${m("y_{it} = \\beta\\,\\text{shock}_{it} + \\delta_i + \\delta_t + \\varepsilon_{it}")} with transparent causal variation and few functional-form restrictions.</p>
            <p class="bcn-card-limit"><strong class="c-red">Two limits:</strong> spatial spillovers violate SUTVA, and local responses carry no direct welfare mapping.</p>
          </div>
          <div class="bcn-card is-focus ${stage < 3 ? "bq-dim" : ""}">
            <h3 class="bcn-card-head">This Paper (Hybrid)</h3>
            <p><strong>Theory-designed bilateral regressions</strong> recover network income and spending responses; <strong>two envelopes</strong> map nominal flows to local welfare.</p>
            <p class="bcn-card-limit"><strong>Sufficient statistics:</strong> no unit prices, no CES elasticity, and explicit two-sided GE bounds.</p>
          </div>
          <div class="bcn-card ${stage < 2 ? "bq-dim" : ""}">
            <h3 class="bcn-card-head">Quantitative Spatial Model</h3>
            <p>Connect outcomes across all locations in full equilibrium for finite shocks, endogenous reallocation, and optimal taxes.</p>
            <p class="bcn-card-limit"><strong>Trade-off:</strong> results inherit global functional forms and the maintained closure.</p>
          </div>
        </div>
        <div class="bcn-eq-readout ${stage < 3 ? "bq-dim" : ""}" style="margin-top:26px">
          <strong>Strategy:</strong> estimate the local welfare derivative nonparametrically from the data; validate the QSM on the same accounts before turning to policy counterfactuals.
        </div>
      `,
      links: [{ label: "Related literature", key: "A1/lit" }],
    };
  }

  function makeThisPaperStep({ key, label, start, end, stage, print = false }) {
    return {
      key,
      slideId: "this_paper",
      layout: "prose",
      canvas: false,
      title: "This Paper: Method, Evidence, and Policy in Barcelona",
      label,
      start,
      end,
      print,
      copy: `
        ${steppedList(
          [
            {
              html: `<strong>Method &mdash; five-step sufficient-statistic framework:</strong>`,
              sub: [
                `<strong>Consumer &amp; producer envelopes</strong> map nominal bilateral spending and factor accounts to local welfare without unit prices.`,
                `<strong>Network percolation</strong> ${m("(I - M)^{-1}\\mathbf{d}_t")} handles SUTVA violations; <strong>GE Le Chatelier bounds</strong> cap finite-shock error uniformly.`,
              ],
            },
            {
              html: `<strong>Evidence &mdash; high-resolution Barcelona urban networks (2018&ndash;2019):</strong>`,
              sub: [
                `<strong>3.26M</strong> CaixaBank bilateral resident flows (${m("1{,}050 \\times 1{,}049")} tracts), INE commuting, 16 tourist origins, and a 20-area municipal survey.`,
              ],
            },
            {
              html: `<strong>Results &amp; policy:</strong>`,
              sub: [
                `Mean welfare rises <strong class="c-blue">+1.73 log points</strong> (${m("+4.74")} income ${m("-\\,3.02")} living costs; <strong>98.5%</strong> of tracts gain) &mdash; living costs absorb <strong>&approx;2/3</strong> of income gains.`,
                `Central residents <strong>gain most despite higher price increases</strong>, thanks to a strong spatial income multiplier; spillovers <strong>more than double</strong> the mean gain; survey opposition tracks living costs (${m("r = +0.84")}).`,
                `Calibrated QSM matches tract incidence (${m("r = 0.988")}); with equal transfers to residents, an optimal uniform <strong>35%</strong> tax raises welfare <strong>1.14%&ndash;1.17%</strong>.`,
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
      title: "Bilateral Spending Responses: Income Rises, Local Spending Switches Away",
      label,
      start,
      end,
      print,
      copy: `
        <div data-eq-scope>
          ${eq(
            "\\log E^R_{nit} = \\eqpart{orig}{\\cblue{a_O \\log B_{nt} + b_v F^v_{nt}}} + \\eqpart{dest}{\\cred{a_D \\widetilde{\\log B}_{nit} + b_D \\widetilde F^y_{nit}}} + \\eqpart{fe}{\\cmuted{\\gamma_{ni} + \\delta_t + \\mathbf{X}_{nit}'\\vartheta}} + \\xi_{nit}",
            { compact: true }
          )}
          <div class="bcn-eq-readout" data-eq-readout>Hover or click any term in Eq. (4.1) to inspect its economic role.</div>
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
          <div style="display:none">
            <span data-eq-target="orig" data-eq-readout="Origin income channel: residents in tracts connected by commuting/ownership to tourist hubs expand total card spending (b_v = +1.218**, SE 0.574)."></span>
            <span data-eq-target="dest" data-eq-readout="Destination substitution channel: basket-centered resident spending shifts AWAY from tourist-exposed destinations (b_D = −0.307***, a_D = −0.120***), reversing raw OLS (+0.100***) confounding!"></span>
            <span data-eq-target="fe" data-eq-readout="Two-way pair (γ_ni) and month (δ_t) fixed effects plus propagated Borusyak–Hull predictable seasonality controls X_nit."></span>
          </div>
        </div>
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
        <h1 class="title-main">Urban Welfare: Tourism in Barcelona</h1>
        <div class="bcn-authors-6">
          <div><div class="bcn-author-name">Treb Allen</div><div class="bcn-author-affil">Dartmouth &amp; NBER</div></div>
          <div><div class="bcn-author-name">Simon Fuchs</div><div class="bcn-author-affil">FRB Atlanta<sup>*</sup> &amp; Monash</div></div>
          <div><div class="bcn-author-name">Sharat Ganapati</div><div class="bcn-author-affil">Georgetown &amp; NBER</div></div>
          <div><div class="bcn-author-name">Rocio Madera</div><div class="bcn-author-affil">SMU &amp; CESifo</div></div>
          <div><div class="bcn-author-name">Alberto Graziano</div><div class="bcn-author-affil">CaixaBank Research<sup>*</sup></div></div>
          <div><div class="bcn-author-name">Judit Montoriol-Garriga</div><div class="bcn-author-affil">CaixaBank Research<sup>*</sup></div></div>
        </div>
        <p class="title-venue">Research Seminar · December 2026 (V27)</p>
        <p class="title-disclaimer"><sup>*</sup>The views expressed herein are those of the authors and not necessarily those of CaixaBank, the Federal Reserve Bank of Atlanta, or the Federal Reserve System.</p>
      `,
    },

    makeMotivationStep({ key: "2/motivation-1", label: "Motivation · 1. Local shocks",     start: 30,  end: 65,  stage: 1 }),
    makeMotivationStep({ key: "2/motivation-2", label: "Motivation · 2. Spatial links",    start: 65,  end: 100, stage: 2 }),
    makeMotivationStep({ key: "2/motivation",   label: "Motivation · 3. Core question",    start: 100, end: 135, stage: 3, print: true }),

    {
      key: "3/scale",
      slideId: "scale",
      layout: "split",
      canvas: true,
      title: "Tourists Spend €10.4B — Yet 59% See Barcelona Near Its Limit",
      label: "Economic scale & seasonal puzzle",
      start: 135,
      end: 215,
      print: true,
      state: { mode: "tourism_scale" },
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Large inflows, rising backlash:</strong> <strong>16.0M</strong> tourists spent <strong class="c-red">€10.4B</strong> in 2025 (<strong>12.8%</strong> of GVA), yet <strong class="c-red">59%</strong> saw Barcelona nearing its tourism limit in 2018 (up from <strong>41%</strong> in 2007).</li>
          <li><strong>Housing moves slowly:</strong> only ~<strong>10%</strong> of leases turn over per quarter (&approx;3&ndash;4% of households), whereas tourist spending surges <strong class="c-red">+41&ndash;55%</strong> Jan&ndash;Jul (+6% annual).</li>
          <li><strong>Short-run basket channel:</strong> non-housing is <strong>68%</strong> of spending, and <strong class="c-blue">91.5%</strong> of local service purchases cross tracts.</li>
          <li><strong>Why aggregates mislead:</strong> city totals hide who earns the payroll and who pays higher local prices.</li>
        </ul>
        <div class="bcn-source">Sources: Barcelona City Council (2025); Tourism Survey (2018); Housing Observatory; CaixaBank &amp; EPF; WTTC (2026); INE (2025).</div>
      `,
    },

    makeBridgeStep({ key: "4/bridge-1", label: "Method bridge · 1. Reduced form", start: 215, end: 245, stage: 1 }),
    makeBridgeStep({ key: "4/bridge-2", label: "Method bridge · 2. QSM",          start: 245, end: 275, stage: 2 }),
    makeBridgeStep({ key: "4/bridge",   label: "Method bridge · 3. Hybrid",       start: 275, end: 315, stage: 3, print: true }),

    makeThisPaperStep({ key: "5/paper-1", label: "This paper · 1. Method",   start: 315, end: 350, stage: 1 }),
    makeThisPaperStep({ key: "5/paper-2", label: "This paper · 2. Evidence", start: 350, end: 385, stage: 2 }),
    makeThisPaperStep({ key: "5/paper",   label: "This paper · 3. Findings", start: 385, end: 430, stage: 3, print: true }),

    makeAgendaStep({
      key: "6/agenda-theory",
      label: "Agenda · I. Framework",
      start: 430,
      end: 450,
      activeIdx: 0,
      sub: "One-location intuition → Five-step sufficient statistics → Spatial covariance decomposition",
    }),

    // =========================================================================
    // PART I: SUFFICIENT-STATISTICS FRAMEWORK (Slides 7–15 · 07:30 – 22:00)
    // =========================================================================
    {
      key: "7/pivot-1",
      slideId: "budget_rotation",
      layout: "canvas-top",
      canvas: true,
      title: "Who Gains? The Exposure Pivot in One Location",
      label: "1-location · 1. Baseline basket",
      start: 450,
      end: 495,
      print: false,
      state: { mode: "budget_rotation", stage: 1 },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li>Two residents share the same initial income and consumption basket ${m("(c_0, m_0)")}, but hold different shares ${m("h_n")} of local-factor income.</li>
        </ul>
      `,
      links: [
        { label: "Exposure pivot", key: "A2/pivot" },
        { label: "Indifference gaps", key: "A3/indiff_gap" },
      ],
    },
    {
      key: "7/pivot",
      slideId: "budget_rotation",
      layout: "canvas-top",
      canvas: true,
      title: "Who Gains? The Exposure Pivot in One Location",
      label: "1-location · 2. Live budget rotation",
      start: 495,
      end: 580,
      print: true,
      state: { mode: "budget_rotation", stage: 2 },
      renderCopy: (st) => {
        const hA = st.pivotH != null ? st.pivotH : 1.55;
        const dp = st.pivotDp != null ? st.pivotDp : 0.14;
        return `
          <div class="bcn-slider-bar interactive-allow">
            <label>Resident A factor share ${m("h_A")}:
              <input type="range" min="0.40" max="1.90" step="0.05" value="${hA}" data-slider="pivotH">
              <span class="bcn-slider-val">${hA.toFixed(2)}</span>
            </label>
            <label>Price shock ${m("\\Delta p/p_0")}:
              <input type="range" min="0.04" max="0.26" step="0.02" value="${dp}" data-slider="pivotDp">
              <span class="bcn-slider-val">+${(dp * 100).toFixed(0)}%</span>
            </label>
          </div>
          <div class="canvas-bottom-eq" data-eq-scope>
            ${eq("\\mathrm{d}EV_n = \\bigl(\\eqpart{earn}{\\cblue{h_n Q_0}} - \\eqpart{spend}{\\cred{c_{n0}}}\\bigr)\\,\\mathrm{d}p", { compact: true })}
            <ul class="bq-list tight" style="margin:0">
              <li style="margin:0"><strong>A's pivot lies above initial consumption (${m("h_A Q_0 > c_0")}): net seller gains.</strong> B's lies below: net buyer loses. Substitution adds a second-order convex gain.</li>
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

    {
      key: "8/aggregate-sign",
      slideId: "agg_sign",
      layout: "prose",
      canvas: false,
      title: "Tourists Pay Part of the Higher Price, So the City Gains",
      label: "1-location · Example & Aggregate sign",
      start: 580,
      end: 650,
      print: true,
      copy: `
        <div data-eq-scope>
          ${eq("\\mathrm{d}EV^{\\text{agg}} = Q_0\\Bigl[\\eqpart{exp}{\\cblue{\\delta}} - \\eqpart{leak}{\\cred{(1 - \\chi^m)}}\\Bigr]\\,\\mathrm{d}p \\qquad\\Longleftrightarrow\\qquad \\mathrm{d}EV^{\\text{agg}} > 0 \\iff \\cblue{\\delta} > \\cred{1 - \\chi^m}", { boxed: true })}
          <div class="bcn-eq-readout" data-eq-readout>Hover or click ${m("\\delta")} (exported tourist share) or ${m("(1 - \\chi^m)")} (nonresident factor leakage) above.</div>
          <div style="display:grid;grid-template-columns:1.15fr 1fr;gap:26px;align-items:start;margin-top:16px">
            <div>
              <div style="font-size:17px;font-weight:700;color:var(--bq-blue);margin-bottom:6px">Concrete illustration (${m("Q_0=100,\\; \\mathrm{d}p=+0.50,\\; \\chi^m=1,\\; \\delta=0.20")})</div>
              <table class="bq-table" style="font-size:16.5px;margin-top:0">
                <thead><tr><th>Same income &amp; basket</th><th class="num">A (net seller)</th><th class="num">B (net buyer)</th><th class="num">City (A+B)</th></tr></thead>
                <tbody>
                  <tr><td>Initial income / basket</td><td class="num">100 / 40</td><td class="num">100 / 40</td><td class="num">200 / 80 (tourists: 20)</td></tr>
                  <tr><td>Payroll share (${m("h_n")})</td><td class="num">0.80</td><td class="num">0.20</td><td class="num">1.00</td></tr>
                  <tr><td class="c-blue">Income gain (${m("h_n Q_0\\mathrm{d}p")})</td><td class="num c-blue">+40</td><td class="num c-blue">+10</td><td class="num c-blue">+50</td></tr>
                  <tr><td class="c-red">Living cost (${m("-c_n^0\\mathrm{d}p")})</td><td class="num c-red">−20</td><td class="num c-red">−20</td><td class="num c-red">−40</td></tr>
                  <tr class="is-highlight"><td><strong>Welfare (${m("\\mathrm{d}EV_n")})</strong></td><td class="num c-blue"><strong>+20</strong></td><td class="num c-red"><strong>−10</strong></td><td class="num c-blue"><strong>+10</strong></td></tr>
                </tbody>
              </table>
            </div>
            <ul class="bq-list tight" style="margin-top:2px">
              <li data-eq-target="exp" data-eq-readout="Exported share δ: fraction of local output purchased by tourists. Among residents prices only redistribute; outsiders pay 20 × 0.50 = +10.">
                <strong class="c-blue">Terms of trade (${m("\\delta")}):</strong> among residents, prices only redistribute; tourists pay ${m("20 \\times 0.50 = +10")} more.
              </li>
              <li data-eq-target="leak" data-eq-readout="External factor leakage (1 − χ^m): share of local payroll, business profits, and property returns accruing to commuters or absentee owners outside the city.">
                <strong class="c-red">Factor leakage (${m("1 - \\chi^m")}):</strong> payroll or profits flowing to nonresidents shrink the city gain.
              </li>
              <li><strong>Same income, same basket, opposite welfare:</strong> net sellers gain, net buyers lose, and city welfare turns positive iff ${m("\\delta > 1 - \\chi^m")}.</li>
            </ul>
          </div>
        </div>
      `,
    },

    {
      key: "9/step1-1",
      slideId: "step1_hh",
      layout: "prose",
      canvas: false,
      title: "Step 1: Spatial Shephard's Lemma Maps Income and Prices to Welfare",
      label: "Step 1 · 1. Household problem",
      start: 650,
      end: 700,
      print: false,
      copy: `
        <ul class="bq-list">
          <li><strong>Multi-neighborhood environment:</strong> residents live at origin ${m("n")}, earn factor income ${m("v_n")} across workplaces/firms ${m("i")}, and shop across ${m("N")} local destinations plus an outside tradable good (${m("p_0 \\equiv 1")}).</li>
          <li><strong>Expenditure minimization:</strong>
            ${eq("e_n(\\mathbf{p}_n, r_n^{H,0}, u_n) = \\min_{\\mathbf{q}\\ge 0}\\bigl\\{\\mathbf{p}_n'\\mathbf{q} : U_n(\\mathbf{q}) \\ge u_n\\bigr\\} = v_n", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Lemma 2.1 (Spatial Shephard's lemma):</strong> local equivalent variation depends only on initial budget shares.</li>
        </ul>
      `,
      links: [{ label: "Household envelope proof", key: "A4/hh_envelope" }],
    },
    {
      key: "9/step1",
      slideId: "step1_hh",
      layout: "prose",
      canvas: false,
      title: "Step 1: Spatial Shephard's Lemma Maps Income and Prices to Welfare",
      label: "Step 1 · 2. Lemma 2.1",
      start: 700,
      end: 775,
      print: true,
      copy: `
        <div data-eq-scope>
          <ul class="bq-list">
            <li><strong>Lemma 2.1 (Spatial Shephard's lemma):</strong> holding seasonal housing rents, outside prices, residence, and amenities fixed,
              ${eq("\\widehat u_n \\equiv \\frac{\\mathrm{d}EV_n}{v_n^0} = \\eqpart{inc}{\\cblue{\\widehat v_n}} - \\eqpart{cost}{\\cred{\\sum_{i=1}^N s_{ni}^{\\mathrm{tot}}\\,\\widehat p_i}}", { boxed: true })}
            </li>
            <li data-eq-target="inc" data-eq-readout="Nominal resident income growth v̂_n: includes workplace earnings and local business/property returns (workplace reallocation is second order by the earnings envelope).">
              <strong>No CES or functional form required:</strong> household shopping and workplace reallocations are second order (Deaton &amp; Muellbauer 1980; Fally 2022).
            </li>
            <li data-eq-target="cost" data-eq-readout="Initial-basket living cost index Σ s_ni^tot p̂_i: s_ni^tot = E_ni^{R,0} / v_n^0 is observed directly in baseline card spending, but producer prices p̂_i are unobserved!">
              <strong>The empirical obstacle:</strong> administrative card data report nominal sales ${m("\\widehat y_i = \\widehat p_i + \\widehat q_i")}, <em>not</em> producer prices ${m("\\widehat p_i")} separately.
            </li>
          </ul>
          <div class="bcn-eq-readout" data-eq-readout>Hover or click ${m("\\widehat v_n")} or ${m("\\sum s_{ni}\\widehat p_i")} to see what is observed vs. missing.</div>
        </div>
      `,
      links: [{ label: "Household envelope proof", key: "A4/hh_envelope" }],
    },

    {
      key: "10/step2-1",
      slideId: "step2_prod",
      layout: "prose",
      canvas: false,
      title: "Step 2: Producer Optimization Identifies Prices from Nominal Flows",
      label: "Step 2 · 1. Short-run profit",
      start: 775,
      end: 825,
      print: false,
      copy: `
        <ul class="bq-list">
          <li><strong>Short-run competitive production at destination ${m("i")}:</strong> local factors ${m("L_i")} (labor, business capital, commercial space) are predetermined before the seasonal shock; flexible traded inputs ${m("z_i")} adjust at fixed outside price ${m("1")}.</li>
          <li><strong>Restricted profit (local factor income):</strong>
            ${eq("G_i(p_i, L_i) = \\max_{z_i \\ge 0}\\bigl\\{p_i F_i(L_i, z_i) - z_i\\bigr\\}, \\qquad y_i = p_i Q_i", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Proposition 2.1 (Hotelling's lemma):</strong> extra output just pays for marginal inputs (${m("p_i^0\\,\\mathrm{d}Q_i = \\mathrm{d}z_i")}), so factor income reveals prices directly.</li>
        </ul>
      `,
      links: [{ label: "Producer curvature details", key: "A5/prod_curv" }],
    },
    {
      key: "10/step2",
      slideId: "step2_prod",
      layout: "prose",
      canvas: false,
      title: "Step 2: Producer Optimization Identifies Prices from Nominal Flows",
      label: "Step 2 · 2. Proposition 2.1",
      start: 825,
      end: 905,
      print: true,
      copy: `
        <div data-eq-scope>
          <ul class="bq-list">
            <li><strong>Hotelling's lemma (first-order exact):</strong> revenue from extra output pays for traded inputs (${m("p_i^0 F_{z,i} = 1")}), while price increases on existing output raise local earnings:
              ${eq("\\eqpart{dg}{\\cblue{\\mathrm{d}G_i}} = Q_i^0\\,\\mathrm{d}p_i + \\underbrace{(p_i^0 F_{z,i} - 1)}_{=\\,0}\\mathrm{d}z_i = y_i^0\\,\\eqpart{dp}{\\cred{\\widehat p_i}} \\quad\\Longrightarrow\\quad \\eqpart{dp}{\\cred{\\widehat p_i}} = \\eqpart{kap}{\\cteal{\\kappa_i^S}}\\,\\widehat y_i", { boxed: true })}
            </li>
            <li data-eq-target="kap" data-eq-readout="Marginal price share κ_i^S ≡ dG_i / dy_i = 1 / (1 + ε_i^S) ∈ (0,1]: exact share of nominal sales growth absorbed by producer prices rather than real output.">
              <strong>Price share of sales growth:</strong> ${m("\\kappa_i^S \\equiv \\mathrm{d}G_i / \\mathrm{d}y_i = 1 / (1 + \\varepsilon_i^S)")} &mdash; if payroll gets €40 of €50 extra sales, prices rose ~40% (${m("\\kappa^S = 0.8")}), with <em>no</em> unit price data needed.
            </li>
            <li data-eq-target="dg" data-eq-readout="Total local factor income dG_i pools wages, business profits, and commercial rents together; we do not need to split them separately to identify p̂_i.">
              <strong>Why pooling helps:</strong> we only need total local factor income ${m("\\mathrm{d}G_i")}, not separate wage, profit, and commercial-rent indices (Jones 1971; Gandhi et al. 2020).
            </li>
          </ul>
          <div class="bcn-eq-readout" data-eq-readout>Hover or click ${m("\\mathrm{d}G_i")}, ${m("\\widehat p_i")}, or ${m("\\kappa_i^S")} above.</div>
        </div>
      `,
      links: [
        { label: "Producer curvature details", key: "A5/prod_curv" },
        { label: "Sector price-share fit", key: "A18/kappa_proc" },
      ],
    },

    {
      key: "11/supply-sim",
      slideId: "supply_sim",
      layout: "canvas-top",
      canvas: true,
      title: "More Elastic Supply Shrinks Both Price and Local-Factor Gains",
      label: "Step 2 · Live supply simulator",
      start: 905,
      end: 985,
      print: true,
      state: { mode: "supply_curvature" },
      renderCopy: (st) => {
        const eps = st.supplyEps != null ? st.supplyEps : 0.60;
        const kap = 1 / (1 + eps);
        return `
          <div class="bcn-slider-bar interactive-allow">
            <label>Local supply elasticity ${m("\\varepsilon^S")}:
              <input type="range" min="0.20" max="4.00" step="0.05" value="${eps}" data-slider="supplyEps">
              <span class="bcn-slider-val">${eps.toFixed(2)}</span>
            </label>
            <button class="bcn-preset-btn ${Math.abs(eps - 4.0) < 0.08 ? "active" : ""}" data-eps-preset="4.0">Elastic (κ=0.2 · €10/€50)</button>
            <button class="bcn-preset-btn ${Math.abs(eps - 0.25) < 0.04 ? "active" : ""}" data-eps-preset="0.25">Inelastic (κ=0.8 · €40/€50)</button>
            <span class="c-muted">⇒ <strong class="c-red">${m("\\kappa^S = " + kap.toFixed(2))}</strong></span>
          </div>
          <div class="canvas-bottom-eq">
            ${eq("\\Delta y = \\underbrace{\\cred{\\Delta G}}_{\\kappa^S\\Delta y\\text{ (local factor rent)}} + \\underbrace{\\cmuted{\\Delta z}}_{(1-\\kappa^S)\\Delta y\\text{ (traded inputs)}}, \\qquad \\cred{\\widehat p} = \\kappa^S\\widehat y, \\qquad \\widehat Q = (1-\\kappa^S)\\widehat y", { compact: true })}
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
      },
      links: [{ label: "Producer curvature details", key: "A5/prod_curv" }],
    },

    {
      key: "12/percolation-0",
      slideId: "percolation",
      layout: "canvas-top",
      canvas: true,
      title: "Step 3: Commuting and Shopping Networks Propagate Tourist Shocks",
      label: "Step 3 · 1. Direct round (h=0)",
      start: 985,
      end: 1030,
      print: false,
      resetInteractive: { percRound: 0 },
      state: { mode: "percolation_loop" },
      copy: `
        <ul class="bq-list tight" style="margin:0">
          <li><strong>Direct injection (${m("h = 0")}):</strong> €100 of tourist spending hits commercial destination ${m("i")}, raising sales by ${m("d_{it} = \\mathrm{d}E^T_{it} / y_i^0")}.</li>
        </ul>
      `,
      links: [{ label: "Matrix M construction", key: "A8/matrix_build" }],
    },
    {
      key: "12/percolation",
      slideId: "percolation",
      layout: "canvas-top",
      canvas: true,
      title: "Step 3: Commuting and Shopping Networks Propagate Tourist Shocks",
      label: "Step 3 · 2. Full (I−M)⁻¹ loop",
      start: 1030,
      end: 1110,
      print: true,
      resetInteractive: { percRound: 3, percView: "bcn" },
      state: { mode: "percolation_loop" },
      renderCopy: (st) => {
        const r = st.percRound != null ? st.percRound : 3;
        const pv = st.percView || "bcn";
        const btns = ["Direct (h=0)", "+ Round 1", "+ Round 2", "Full (I−M)⁻¹"]
          .map((lbl, idx) => `<button class="bcn-preset-btn ${r === idx ? "active" : ""}" data-round="${idx}">${lbl}</button>`)
          .join("");
        return `
          <div class="bcn-slider-bar interactive-allow" style="gap:10px">
            <button class="bcn-preset-btn ${pv === "bcn" ? "active" : ""}" data-pview="bcn">Barcelona (ρ=0.245)</button>
            <button class="bcn-preset-btn ${pv === "toy" ? "active" : ""}" data-pview="toy">Center–Periphery (€50)</button>
            <span style="color:var(--bq-hairline)">|</span>
            ${btns}
            <span class="c-muted"><strong>€1 direct → €1.32 total</strong></span>
          </div>
          <div class="canvas-bottom-eq">
            ${eq("\\mathbf{F}_t^y = (I - M)^{-1}\\mathbf{d}_t = \\sum_{h=0}^{\\infty} M^h\\mathbf{d}_t, \\qquad \\cblue{\\mathbf{F}_t^v = \\Gamma_v\\mathbf{F}_t^y}, \\qquad M \\equiv \\cred{\\Omega^v}\\cblue{\\Gamma_v}", { compact: true })}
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
        { label: "Matrix M construction", key: "A8/matrix_build" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },

    {
      key: "13/step4-1",
      slideId: "step4_bilat",
      layout: "prose",
      canvas: false,
      title: "Step 4: Bilateral Spending Separates Origin Income from Destination Prices",
      label: "Step 4 · 1. Local shopping gravity",
      start: 1110,
      end: 1160,
      print: false,
      copy: `
        <ul class="bq-list">
          <li><strong>Accounting identity:</strong> since ${m("E^R_{nit} = s_{ni,t}\\,v_{nt}")}, bilateral spending growth splits into origin income plus destination share growth:
            ${eq("\\mathrm{d}\\log E^R_{nit} = \\cblue{\\widehat v_{nt}} + \\mathrm{d}\\log s_{ni,t}", { compact: true })}
          </li>
          <li><strong>Assumption 2.1 (Local shopping gravity):</strong> origins may have arbitrary baseline baskets and travel costs; we require only a common first-order destination tilt ${m("\\Delta^D_{it}")} (nesting CES, HSA, and Fally 2022 + Engel cancellation when outside spending has unit income elasticity).</li>
          <li class="bq-dim"><strong>Basket add-back &amp; SUTVA resolution:</strong> recover ${m("\\widehat v_{nt}")} and ${m("\\widehat y_{it}")} directly from one bilateral regression.</li>
        </ul>
      `,
      links: [{ label: "Basket add-back proof", key: "A6/rel_shares" }],
    },
    {
      key: "13/step4",
      slideId: "step4_bilat",
      layout: "prose",
      canvas: false,
      title: "Step 4: Bilateral Spending Separates Origin Income from Destination Prices",
      label: "Step 4 · 2. Proposition 2.1 recovery",
      start: 1160,
      end: 1230,
      print: true,
      copy: `
        <div data-eq-scope>
          <ul class="bq-list">
            <li><strong>Local gravity decomposition:</strong> centering each destination against origin ${m("n")}'s initial non-housing basket ${m("s^{NH}_{nj}")} gives
              ${eq("\\mathrm{d}\\log E^R_{nit} = \\eqpart{vo}{\\cblue{\\widehat v_{nt}}} + \\eqpart{dd}{\\cred{\\Delta^D_{it} - \\sum_{j=1}^N s^{NH}_{nj}\\Delta^D_{jt}}}, \\qquad \\Delta^D_{0t} = 0", { boxed: true })}
            </li>
            <li data-eq-target="vo" data-eq-readout="Adding back the initial basket Σ s_nj^{NH} Δ_jt^D recovers origin income v̂_nt directly from the bilateral origin term, anchored to the fixed-price outside good 0!">
              <strong>Exact recovery:</strong> bilateral variation across origins shopping at the same destination separates ${m("\\widehat v_{nt}")} from ${m("\\Delta^D_{it}")}; market clearing immediately recovers destination sales ${m("\\widehat y_{it} = d_{it} + \\sum_n \\Omega^v_{in}\\,\\widehat e^R_{nit}")}.
            </li>
            <li data-eq-target="dd" data-eq-readout="Projecting onto observable network exposures (F_t^v, F̃_t^y) explicitly accounts for spatial spillovers (resolving SUTVA) without assuming CES or solving a QSM.">
              <strong>Resolving SUTVA:</strong> regressing bilateral spending on ${m("(F^v_{nt}, \\widetilde F^y_{nit})")} separates origin income propagation from destination price-switching.
            </li>
          </ul>
          <div class="bcn-eq-readout" data-eq-readout>Hover or click ${m("\\widehat v_{nt}")} or ${m("\\Delta^D_{it} - \\sum s^{NH}_{nj}\\Delta^D_{jt}")} above.</div>
        </div>
      `,
      links: [
        { label: "Basket add-back proof", key: "A6/rel_shares" },
        { label: "Equilibrium vs. exposure", key: "A7/eq_feedback" },
      ],
    },

    {
      key: "14/step5",
      slideId: "step5_anchor",
      layout: "prose",
      canvas: false,
      title: "Step 5: Aggregate Factor Balance Restores the Common Shift cₜ",
      label: "Step 5 · Level anchor & overid",
      start: 1230,
      end: 1300,
      print: true,
      copy: `
        <div data-eq-scope>
          <ul class="bq-list">
            <li><strong>The panel-FE gap:</strong> month fixed effects ${m("\\delta_t")} absorb any citywide uniform shift ${m("c_t")} in resident income (${m("\\widehat v^A_{nt} = \\widehat v_{nt} + c_t")}), leaving differences across tracts identified but the citywide level unpinned.</li>
            <li><strong>Proposition 2.2 (Open-city factor balance):</strong> equating total recovered resident income growth to total local factor payments received by residents uniquely pins ${m("c_t")} in closed form:
              ${eq("\\eqpart{ct}{\\cblue{c_t}} = -\\frac{\\eqpart{psi}{\\cred{\\psi_t}}}{1 - \\eqpart{theta}{\\cteal{\\vartheta}}}, \\qquad \\cteal{\\vartheta} = \\frac{\\sum_n v_n^0 \\sum_i H^m_{ni}\\frac{y_i^0}{v_n^0}\\kappa_i^S\\sum_m \\Omega^v_{im}}{\\sum_n v_n^0} < 1", { boxed: true })}
            </li>
            <li data-eq-target="psi" data-eq-readout="Aggregate factor-balance gap ψ_t evaluated at c_t = 0. If bilateral card spending already matches producer factor payments, ψ_t ≈ 0 — giving a built-in overidentification test of H_0: c_t = 0!">
              <strong>Built-in overidentification check:</strong> testing ${m("H_0: c_t = 0")} tests whether bilateral card-spending recovery already closes the citywide factor-income ledger.
            </li>
          </ul>
          <div class="bcn-eq-readout" data-eq-readout>Hover or click ${m("c_t")}, ${m("\\psi_t")}, or ${m("\\vartheta")} above.</div>
        </div>
      `,
      links: [{ label: "Account gap derivation", key: "A20/account_gap" }],
    },

    {
      key: "15/spatial-cov",
      slideId: "spatial_cov",
      layout: "canvas-top",
      canvas: true,
      title: "Spatial Covariance of Earnings, Shopping, and Shocks (Eq. 2.16)",
      label: "Eq. (2.16) · Geography of tourism",
      start: 1300,
      end: 1410,
      print: true,
      state: { mode: "spatial_cov" },
      renderCopy: (st) => {
        const reg = st.covRegime || "bcn";
        const btns = [
          ["bcn", "1. Barcelona (Integrated + Separated)"],
          ["resort", "2. Isolated Resort (Leakage)"],
          ["nonwork", "3. Non-Working Core"],
        ]
          .map(([id, lbl]) => `<button class="bcn-preset-btn ${reg === id ? "active" : ""}" data-cov="${id}">${lbl}</button>`)
          .join("");
        return `
          <div class="bcn-slider-bar interactive-allow">
            <span>City geography:</span> ${btns}
          </div>
          <div class="canvas-bottom-eq" data-eq-scope>
            ${eq("\\widehat W_t^{\\mathrm{agg}} = \\frac{Y^0}{V^{\\mathcal R,0}}\\Bigl[\\eqpart{hom}{\\cblue{(\\bar H^{\\mathcal R}-\\bar\\Omega^{v,\\mathcal R})\\overline{\\widehat p}_t^y}} + \\eqpart{covh}{\\cmuted{\\operatorname{Cov}_y(H_i^{\\mathcal R},\\,\\widehat p_{it})}} - \\eqpart{covs}{\\cteal{\\operatorname{Cov}_y(\\Omega_i^{v,\\mathcal R},\\,\\widehat p_{it})}}\\Bigr]", { compact: true })}
            <ul class="bq-list tight" style="margin:0">
              <li style="margin:0"><strong>Barcelona geography (Eq. 2.16):</strong> uniform ~96% local factor retention + <strong>negative shopping covariance</strong> (<strong>+0.59 lp = 35%</strong> of the 1.65 lp income-weighted gain); tract income&ndash;cost correlation ${m("r = 0.91")} offsets <strong>74%</strong> of variance.</li>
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
      key: "16/agenda-data",
      label: "Agenda · II. Data & Facts",
      start: 1410,
      end: 1430,
      activeIdx: 1,
      sub: "CaixaBank bilateral cards · INE commuting · 16 tourist origins · Municipal survey",
    }),

    // =========================================================================
    // PART II: DATA & STYLIZED FACTS (Slides 17–19 · 23:50 – 28:30)
    // =========================================================================
    {
      key: "17/data",
      slideId: "data_table",
      layout: "prose",
      canvas: false,
      title: "High-Resolution Urban Data for Barcelona (2018–2019)",
      label: "Data architecture",
      start: 1430,
      end: 1525,
      print: true,
      copy: `
        ${table({
          headers: ["Economic Object", "Source", "Coverage & Role in V27"],
          rows: [
            ["<strong>Resident spending network</strong>", "CaixaBank POS card records", "<strong>1,050 × 1,049</strong> tracts × 22 months = <strong>3,260,707</strong> flows (&gt;165M txns/yr)"],
            ["<strong>Tourist demand &amp; sectors</strong>", "CaixaBank foreign &amp; domestic cards", "<strong>16</strong> origin groups (15 foreign + domestic); <strong>5</strong> commercial activity groups"],
            ["<strong>Commuting &amp; ownership</strong>", "INE mobile phones &amp; Idescat IO", "532k commuters (1,088 origins) + weekday lunch check; <strong>91.6%</strong> local business/property retention"],
            ["<strong>Independent income checks</strong>", "CaixaBank monthly &amp; INE annual", `22,938 tract-months + 1,932 INE tract-years (external validation of ${m("\\widehat v_{nt}")})`],
            ["<strong>Housing &amp; resident attitudes</strong>", "Idealista, Incasòl &amp; City Survey", "Quarterly rents/prices (73 <em>barris</em>); <strong>20-area</strong> 2018&ndash;2019 municipal survey"],
          ],
        })}
        <div class="bcn-kpi-row">
          <div class="bcn-kpi"><div class="bcn-kpi-lbl">Household budget split (EPF)</div><div class="bcn-kpi-val c-blue">59.1% local · 32.1% hous. · 8.8% out</div></div>
          <div class="bcn-kpi"><div class="bcn-kpi-lbl">Modeled commercial output</div><div class="bcn-kpi-val">€49.0bn (1,053 tracts)</div></div>
          <div class="bcn-kpi"><div class="bcn-kpi-lbl">Open-city contraction</div><div class="bcn-kpi-val c-teal">${m("\\rho(M) = 0.245")} (mult. 1.324)</div></div>
        </div>
      `,
      links: [
        { label: "Data & accounts ledger", key: "A9/data_accounts" },
        { label: "Spending coverage", key: "A10/coverage" },
        { label: "Travel distances", key: "A11/distances" },
      ],
    },

    {
      key: "18/fact1",
      slideId: "fact1_tourism",
      layout: "prose",
      canvas: false,
      title: "Fact 1: Tourist Demand Surges in Summer and Concentrates in the Core",
      label: "Fact 1 · Spatial & seasonal tourism",
      start: 1525,
      end: 1615,
      print: true,
      renderCopy: (st) => {
        const v = st.fact1View || "seasons";
        const imgSrc = v === "landmarks" ? "assets/figs/tourist_density_landmarks.webp" : "assets/figs/tourist_demand_origins_seasons.webp";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-size:17px;color:var(--bq-muted)">CaixaBank POS tourist spending · 1,068 Barcelona tracts · 2017&ndash;2019</span>
            <div style="display:flex;gap:8px">
              <button class="bcn-preset-btn ${v === "seasons" ? "active" : ""}" data-f1="seasons">1. Origins &amp; Seasonal Timing</button>
              <button class="bcn-preset-btn ${v === "landmarks" ? "active" : ""}" data-f1="landmarks">2. Landmark Density Map (EUR/m²)</button>
            </div>
          </div>
          <div class="bcn-fig-box">
            <img class="bcn-fig-img" style="max-height:455px" data-dark-invert="soft" src="${imgSrc}" alt="Barcelona tourist demand concentration and seasonal timing across 16 origin groups">
          </div>
          <ul class="bq-list tight" style="margin-top:4px">
            <li><strong>Hyper-concentrated in space:</strong> the top <strong>10%</strong> of tracts receive <strong class="c-red">82%</strong> of all tourist purchases (Sagrada Família, La Rambla, Casa Batlló, Maremagnum).</li>
            <li><strong>Distinct seasonal timing across 16 origins:</strong> median tract surges <strong class="c-red">+47%</strong> Jan&ndash;Jul; French &amp; US visitors peak in summer while domestic Spanish spending drops in August.</li>
          </ul>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-f1]").forEach((b) => {
          b.onclick = () => updateInteractive({ fact1View: b.dataset.f1 });
        });
      },
      links: [{ label: "Data & accounts ledger", key: "A9/data_accounts" }],
    },

    {
      key: "19/fact2",
      slideId: "fact2_networks",
      layout: "prose",
      canvas: false,
      title: "Fact 2: Residents Work and Shop Throughout the City",
      label: "Fact 2 · Les Corts & Sant Pere",
      start: 1615,
      end: 1700,
      print: true,
      renderCopy: (st) => {
        const tr = st.fact2Tract || "les_corts";
        const isSP = tr === "sant_pere";
        const lbl = isSP ? "Sant Pere (historic center)" : "Les Corts (outer residential)";
        const shopImg = isSP ? "assets/figs/shopping_sant_pere.webp" : "assets/figs/shopping_les_corts.webp";
        const commImg = isSP ? "assets/figs/commuting_sant_pere.webp" : "assets/figs/commuting_les_corts.webp";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-size:18px;color:var(--bq-ink-soft)">On average, <strong class="c-red">8.5%</strong> of local service purchases occur in the home tract; <strong>~80%</strong> of shopping &amp; earnings lie within 20 min.</span>
            <div style="display:flex;gap:8px;flex-shrink:0;margin-left:14px">
              <button class="bcn-preset-btn ${!isSP ? "active" : ""}" data-f2="les_corts">1. Les Corts</button>
              <button class="bcn-preset-btn ${isSP ? "active" : ""}" data-f2="sant_pere">2. Sant Pere</button>
            </div>
          </div>
          <div class="bcn-fig-pair">
            <div class="bcn-fig-panel">
              <h3 class="bcn-fig-panel-title c-blue">Workplace Destinations &mdash; ${lbl}</h3>
              <img style="max-height:445px" data-dark-invert="soft" src="${commImg}" alt="${lbl} resident workplace commuting shares">
            </div>
            <div class="bcn-fig-panel">
              <h3 class="bcn-fig-panel-title c-red">Shopping Destinations &mdash; ${lbl}</h3>
              <img style="max-height:445px" data-dark-invert="soft" src="${shopImg}" alt="${lbl} resident card shopping shares">
            </div>
          </div>
          <ul class="bq-list tight" style="margin-top:6px">
            <li><strong>Two distinct urban networks:</strong> residents shop near home while commuting across central commercial hubs &mdash; splitting where income rises from where living costs rise.</li>
          </ul>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-f2]").forEach((b) => {
          b.onclick = () => updateInteractive({ fact2Tract: b.dataset.f2 });
        });
      },
      links: [{ label: "Travel distances", key: "A11/distances" }],
    },

    makeAgendaStep({
      key: "20/agenda-emp",
      label: "Agenda · III. Empirics & Incidence",
      start: 1700,
      end: 1720,
      activeIdx: 2,
      sub: "Shift-share design · Bilateral responses · Price shares · 1,053-tract maps · Survey validation",
    }),

    // =========================================================================
    // PART III: EMPIRICAL DESIGN & INCIDENCE (Slides 21–29 · 28:40 – 43:30)
    // =========================================================================
    {
      key: "21/id-1",
      slideId: "identification",
      layout: "prose",
      canvas: false,
      title: "Three Empirical Challenges and Our Shift-Share Network Design",
      label: "Identification · 1. Three challenges",
      start: 1720,
      end: 1775,
      print: false,
      copy: `
        <ul class="bq-list">
          <li><strong>Three empirical challenges:</strong>
            <ul class="bq-sub">
              <li><strong>1. Income vs. price responses:</strong> card spending mixes both margins without unit prices &rarr; separated by comparing one origin's spending across shops + producer envelope.</li>
              <li><strong>2. Spillovers across tracts (SUTVA):</strong> tourism in one tract affects others &rarr; controlled via propagated network exposures ${m("(F^v_{nt}, \\widetilde F^y_{nit})")}.</li>
              <li><strong>3. Endogenous tourist demand:</strong> local events draw tourists and residents to the same shops &rarr; leave-out shift-share demand index ${m("B_{it}")}:</li>
            </ul>
          </li>
          <li>
            ${eq("B_{it} = \\sum_{g=1}^{16} \\cblue{\\pi^{0,-m(t)}_{ig}}\\,\\cred{E^T_{g,-i,t}}", { compact: true })}
          </li>
          <li class="bq-dim"><strong>Propagated Borusyak&ndash;Hull recentering:</strong> direct recentering alone is insufficient in a network!</li>
        </ul>
      `,
      links: [
        { label: "BH adjustment", key: "A12/bh_adjust" },
        { label: "Rotemberg & balance", key: "A13/rotemberg" },
      ],
    },
    {
      key: "21/id",
      slideId: "identification",
      layout: "prose",
      canvas: false,
      title: "Three Empirical Challenges and Our Shift-Share Network Design",
      label: "Identification · 2. Network BH controls",
      start: 1775,
      end: 1845,
      print: true,
      copy: `
        <ul class="bq-list">
          <li><strong>Leave-out shift-share demand:</strong> ${m("B_{it} = \\sum_{g=1}^{16} \\cblue{\\pi^{0,-m(t)}_{ig}}\\,\\cred{E^T_{g,-i,t}}")} interacts 2017 tract shares (dropping matching month) with aggregate spending elsewhere across 15 foreign groups + domestic visitors (distinct spatial mixes &amp; peaks).</li>
          <li><strong>Why direct Borusyak&ndash;Hull (2023) recentering is not enough:</strong> predictable seasonality ${m("\\mathbb{E}[\\mathbf{d}_t]")} propagates through ${m("(I - M)^{-1}")}, leaving indirect predictable exposure ${m("M(I - M)^{-1}\\mathbb{E}[\\mathbf{d}_t]")} uncontrolled unless propagated through the exact same network operator!</li>
          <li><strong>Identifying assumption:</strong> residual origin-country timing shifts are orthogonal to unobserved resident spending shocks conditional on pair/month FE and propagated controls ${m("\\mathbf{X}_{nit}")}.</li>
          <li><strong>Diagnostic checks:</strong> controls cut 2017 covariate-balance ${m("F")} by <strong>&gt;80%</strong>; 2017 pre-trends are zero; all <strong>2,099</strong> leave-one-location-out checks and <strong>15 2SLS designs</strong> (work absence, air arrivals, border surveys, outside card spending) preserve both signs (${m("p < 0.001")}).</li>
        </ul>
      `,
      links: [
        { label: "BH adjustment", key: "A12/bh_adjust" },
        { label: "Rotemberg & balance", key: "A13/rotemberg" },
        { label: "15 2SLS designs", key: "A14/tsls" },
        { label: "Diagnostics", key: "A15/id_diag" },
      ],
    },

    makeRegTableStep({ key: "22/reg-1", label: "Table 1 · 1. Raw OLS (+0.100***)",   start: 1845, end: 1885, colStage: 1 }),
    makeRegTableStep({ key: "22/reg-2", label: "Table 1 · 2. Direct only",           start: 1885, end: 1920, colStage: 2 }),
    makeRegTableStep({ key: "22/reg-3", label: "Table 1 · 3. Network only",          start: 1920, end: 1955, colStage: 3 }),
    makeRegTableStep({ key: "22/reg",   label: "Table 1 · 4. Full specification",    start: 1955, end: 2025, colStage: 4, print: true }),

    {
      key: "23/validation",
      slideId: "validation",
      layout: "split",
      canvas: true,
      title: "Validation: Horizon Stability and Independent Income Data",
      label: "Income & horizon checks",
      start: 2025,
      end: 2110,
      print: true,
      state: { mode: "horizons_validation" },
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Neumann horizon stability (right):</strong> both slopes stabilize smoothly by round ${m("h = 2")} (${m("b_v: 1.360 \\to 1.218")}, ${m("b_D: -0.297 \\to -0.307")}).</li>
          <li><strong>Independent income validation:</strong> regressing actual tract income growth on recovered ${m("\\widehat v_{nt}")} never rejects ${m("\\beta = 1")}:</li>
        </ul>
        <table class="bq-table" style="font-size:16.5px;margin-top:8px">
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
      key: "24/kappa",
      slideId: "kappa",
      layout: "split",
      canvas: true,
      title: "Income–Sales Matching Identifies Five Sector Supply Elasticities",
      label: "Sector price shares κˢ",
      start: 2110,
      end: 2210,
      print: true,
      viewsLabel: "Right visual:",
      state: { mode: "sector_kappas" },
      views: [
        { id: "kappa", label: "Price shares κˢ", state: { kappaView: "kappa" } },
        { id: "eps",   label: "Elasticities εˢ", accent: "teal", backup: true, state: { kappaView: "eps" } },
        { id: "map",   label: "Tract sector map", accent: "red", backup: true, state: { kappaView: "map" } },
      ],
      copy: `
        <ul class="bq-list split-scale">
          <li><strong>Step 2 matching (Eq. 4.3):</strong> regress recovered origin income ${m("\\widehat v_{nt}")} on 5 sector-level sales exposures via commuting links ${m("H^m_{ni}")}:
            ${eq("\\widehat v_{nt} = \\sum_{g=1}^5 \\cred{\\kappa_g^S}\\,X_{nt}^g + \\alpha_n + \\delta_t + Q_{nt}'\\gamma + e_{nt}", { compact: true })}
          </li>
          <li><strong>All five lie inside ${m("(0,1)")}:</strong> from <strong>0.434</strong> in retail trade (${m("\\varepsilon^S = 1.30")}, elastic traded inventory) to <strong>0.625</strong> in hospitality (${m("0.60")}) and <strong>0.811</strong> in transport (${m("0.23")}, capacity-constrained).</li>
          <li><strong>Producer prices follow directly:</strong> ${m("\\cred{\\widehat p_{it}} = \\widehat\\kappa^S_{g(i)}\\,\\widehat y_{it}^A")}.</li>
        </ul>
      `,
      links: [
        { label: "Procedure & SEs", key: "A18/kappa_proc" },
        { label: "Activity-group map", key: "A19/kappa_map" },
        { label: "Price-rule sensitivity", key: "A21/price_rules" },
      ],
    },

    {
      key: "25/anchor",
      slideId: "level_anchor",
      layout: "split",
      canvas: true,
      title: "Restoring the Citywide Level of Income: Equating Gains to Factor Payments",
      label: "Level anchor & H₀: cₜ = 0",
      start: 2210,
      end: 2295,
      print: true,
      state: { mode: "level_anchor" },
      copy: `
        <div data-eq-scope>
          ${eq("\\cblue{\\widehat c_{\\text{July}}} = -\\frac{\\cred{\\psi_{\\text{July}}}}{1 - \\cteal{\\vartheta}} = -\\frac{+0.15}{1 - 0.32} = \\cblue{-0.22\\text{ lp}}", { compact: true })}
          <ul class="bq-list split-scale" style="margin-top:8px">
            <li><strong>Visual fixed point (right):</strong> raising ${m("c")} by 1 lifts income <strong>+1.00</strong> vs. factor payments <strong>+0.32</strong>; lines cross at ${m("\\widehat c = -0.22")} (income <strong>4.74</strong>, welfare <strong class="c-blue">1.73 lp</strong>).</li>
            <li><strong>Overidentification pass (${m("p = 0.929")}):</strong> card income already matches factor payments within <strong>0.15 pp</strong>, while cutting fixed-${m("\\kappa")} SE twentyfold (<strong>1.85 → 0.09</strong>).</li>
          </ul>
          <table class="bq-table" style="font-size:15.5px;margin-top:10px">
            <thead>
              <tr><th>Specification</th><th class="num">Inc</th><th class="num">Welf</th><th class="num">SE</th><th class="num">${m("\\widehat c_t")} (${m("p")})</th></tr>
            </thead>
            <tbody>
              <tr><td>Unanchored (${m("c_t=0")})</td><td class="num">4.96</td><td class="num">1.89</td><td class="num">1.85</td><td class="num">−0.22 (.93)</td></tr>
              <tr class="is-highlight"><td><strong>Main (factor balance)</strong></td><td class="num"><strong>4.74</strong></td><td class="num"><strong class="c-blue">1.73</strong></td><td class="num"><strong class="c-teal">0.09</strong></td><td class="num"><strong>−0.22 (.93)</strong></td></tr>
              <tr><td>Misspecified Taylor check</td><td class="num">4.59</td><td class="num">1.72</td><td class="num">0.09</td><td class="num c-red">−11.7 (.02)</td></tr>
            </tbody>
          </table>
        </div>
      `,
      links: [
        { label: "Account gap details", key: "A20/account_gap" },
        { label: "Recovery sensitivity", key: "A22/recov_sens" },
        { label: "Uncertainty intervals", key: "A23/uncertainty" },
      ],
    },

    // LIVE 1,051-TRACT BARCELONA CHOROPLETH ATLAS (4 stepped clicks + 5 live views!)
    {
      key: "26/map-income",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Spatial Incidence Across Barcelona: Income, Living Costs, and Welfare",
      label: "Atlas · 1. Resident income (+4.74)",
      start: 2295,
      end: 2350,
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
            <li><strong class="c-blue">Resident income (+4.74 lp, €78/mo):</strong> commuting and local ownership carry tourist-hub payrolls across central and outer neighborhoods (60% labor, 40% business/property returns).</li>
          </ul>
        </div>
      `,
      links: [{ label: "Uncertainty intervals", key: "A23/uncertainty" }],
    },
    {
      key: "26/map-cost",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Spatial Incidence Across Barcelona: Income, Living Costs, and Welfare",
      label: "Atlas · 2. Living costs (+3.02)",
      start: 2350,
      end: 2395,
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
      key: "26/map-welfare",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Spatial Incidence Across Barcelona: Income, Living Costs, and Welfare",
      label: "Atlas · 3. Net welfare (+1.73)",
      start: 2395,
      end: 2450,
      print: true,
      viewsLabel: "Map layer:",
      state: { mode: "bcn_map", mapLayer: "welfare" },
      views: [
        { id: "welfare", label: "Net Welfare",  accent: "teal", state: { mapLayer: "welfare" }, mapHeading: `<span class="map-kicker">Net welfare (+1.73 lp mean · 98.5% gaining) · hover any tract</span>` },
        { id: "income",  label: "Income",       state: { mapLayer: "income" },  mapHeading: `<span class="map-kicker">1,051 Barcelona tracts · July vs. Jan 2018 · hover any tract</span>` },
        { id: "cost",    label: "Living Costs", accent: "red",  state: { mapLayer: "cost" },   mapHeading: `<span class="map-kicker">Living-cost growth (+5.11 lp local basket × 59.1%) · hover any tract</span>` },
        { id: "naive",   label: "Naive (r=−.61)", accent: "red", backup: true, state: { mapLayer: "naive" }, mapHeading: `<span class="map-kicker">Naive Col (2) omitting networks: inverts map (r = −0.61)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong class="c-blue">Net welfare (+1.73 lp, 95% CI [0.05, 3.67], €27/mo):</strong> positive in <strong>98.5%</strong> of tracts (median 1.45). Central residents gain most despite 5× higher living costs (Barri Gòtic <strong>+4.50</strong> vs. Trinitat Vella <strong>+1.69 lp</strong>), thanks to a strong spatial income multiplier.</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Uncertainty intervals", key: "A23/uncertainty" },
        { label: "Recovery sensitivity", key: "A22/recov_sens" },
      ],
    },
    {
      key: "26/map-naive",
      slideId: "bcn_maps",
      layout: "exhibit",
      canvas: true,
      title: "Omitting Urban Networks Inverts the Entire Welfare Map (r = −0.61)",
      label: "Atlas · 4. Naive reversal",
      start: 2450,
      end: 2495,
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
            <li><strong class="c-red">Why SUTVA matters:</strong> without commuting and shopping networks (Col. 2), tract income dispersion collapses (SD <strong>0.04</strong> vs. <strong>1.95</strong> lp), inverting spatial incidence (${m("r = -0.61")}) and flipping Barri Gòtic from <strong>+4.50</strong> to <strong>−4.21 lp</strong>!</li>
          </ul>
        </div>
      `,
    },

    {
      key: "27/networks-hist",
      slideId: "histograms",
      layout: "exhibit",
      canvas: true,
      title: "Network Propagation Doubles Mean Welfare and Eliminates Spatial Inversion",
      label: "Distributions · Full vs. Direct vs. Naive",
      start: 2495,
      end: 2570,
      print: true,
      viewsLabel: "Distribution:",
      state: { mode: "histograms_live", histMetric: "welfare" },
      views: [
        { id: "welfare", label: "Net Welfare", state: { histMetric: "welfare" }, mapHeading: `<span class="map-kicker">0.25-lp bins across 1,053 tracts · hover bars</span>` },
        { id: "income",  label: "Income",      accent: "teal", state: { histMetric: "income" },  mapHeading: `<span class="map-kicker">Income dispersion: Full SD = 1.95 vs. Naive SD = 0.04 lp</span>` },
        { id: "cost",    label: "Living Costs", accent: "red", state: { histMetric: "cost" },    mapHeading: `<span class="map-kicker">Living-cost distribution: Direct (+2.76) vs. Full (+3.02)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Multi-round amplification:</strong> subsequent earning and spending rounds raise income far more than costs (<strong>3.47 → 4.74</strong> vs. <strong>2.76 → 3.02</strong>), more than doubling mean welfare (<strong>0.71 → 1.73 lp</strong>; median <strong>0.49 → 1.45</strong>) and lifting gaining tracts from <strong>81.4% → 98.5%</strong>.</li>
          </ul>
        </div>
      `,
    },

    {
      key: "28/deciles",
      slideId: "deciles",
      layout: "exhibit",
      canvas: true,
      title: "Distributional Incidence: Lower-Income Tracts Gain More in Percent",
      label: "Income deciles (D1–D10)",
      start: 2570,
      end: 2645,
      print: true,
      viewsLabel: "Metric:",
      state: { mode: "deciles_bar", decileMode: "boom_lp" },
      views: [
        { id: "boom_lp",  label: "Boom (lp)",    state: { decileMode: "boom_lp" },  mapHeading: `<span class="map-kicker">July–Jan 2018 welfare by tract income decile · hover bars</span>` },
        { id: "boom_eur", label: "Boom (€/mo)",  accent: "teal", state: { decileMode: "boom_eur" }, mapHeading: `<span class="map-kicker">Monthly equivalent variation per resident (€18 → €40)</span>` },
        { id: "tax_lp",   label: "35% Tax (lp)", accent: "red", backup: true, state: { decileMode: "tax_lp" }, mapHeading: `<span class="map-kicker">Optimal 35% tourist tax + equal rebate (+2.56 → +0.23 lp)</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Progressive in percent, higher in euros at the top:</strong> bottom-decile tracts (€10.6k/yr) gain <strong>+2.07 lp (€18/mo)</strong> vs. top-decile tracts (€37.6k/yr) at <strong>+1.39 lp (€40/mo)</strong>; every single decile gains across all recovery rules.</li>
          </ul>
        </div>
      `,
      links: [{ label: "Full decile table", key: "A24/decile_table" }],
    },

    {
      key: "29/survey",
      slideId: "survey_20",
      layout: "exhibit",
      canvas: true,
      title: "External Validation: Local Opposition Tracks Living Costs, Not Total Income",
      label: "Municipal survey (20 areas)",
      start: 2645,
      end: 2745,
      print: true,
      viewsLabel: "Survey view:",
      state: { mode: "survey_20", surveyView: "both" },
      views: [
        { id: "both",          label: "Costs & Income",    state: { surveyView: "both" }, mapHeading: `<span class="map-kicker">2018 Municipal Survey (20 areas, out-of-sample) · hover dots</span>` },
        { id: "welfare_flip",  label: "Welfare (+0.82/−0.82)", accent: "teal", state: { surveyView: "welfare_flip" }, mapHeading: `<span class="map-kicker">Networks flip welfare–opposition correlation: +0.82 vs. −0.82</span>` },
        { id: "naive_compare", label: "Income Collapse",   accent: "red", backup: true, state: { surveyView: "naive_compare" }, mapHeading: `<span class="map-kicker">Full-network income (r = +0.84) vs. Naive flat income (r = −0.78)</span>` },
        { id: "years",         label: "2018 vs. 2019",     accent: "teal", backup: true, state: { surveyView: "years" }, mapHeading: `<span class="map-kicker">Opposition gradient replicates across 2018 &amp; 2019 waves</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Short-run basket costs matter alongside housing:</strong> living-cost growth tracks opposition at <strong class="c-red">r = +0.84</strong> (<strong>77%</strong> of variance with asking rents), while networks reverse the welfare&ndash;opposition correlation from <strong>−0.82</strong> to <strong>+0.82</strong> &mdash; local price pressures feel immediate, whereas commuting gains spread indirectly.</li>
          </ul>
        </div>
      `,
    },

    makeAgendaStep({
      key: "30/agenda-ext",
      label: "Agenda · IV. Extensions, Bounds & QSM",
      start: 2745,
      end: 2765,
      activeIdx: 3,
      sub: "Amenities & mobility · Housing panel · QSM validation · Proposition 5.1 GE Le Chatelier bounds · Monte Carlo",
    }),

    // =========================================================================
    // PART IV: EXTENSIONS, BOUNDS & QSM (Slides 31–35 · 46:05 – 52:00)
    // =========================================================================
    {
      key: "31/amenities",
      slideId: "amenities_mob",
      layout: "prose",
      canvas: false,
      title: "Extensions: Non-Pecuniary Shopping Amenities and Workplace Mobility",
      label: "Amenities & mobility (Fig 7)",
      start: 2765,
      end: 2855,
      print: true,
      copy: `
        <div class="bcn-fig-box">
          <img class="bcn-fig-img" style="max-height:430px" data-dark-invert="soft" src="assets/figs/sensitivity_amenities.webp" alt="Non-pecuniary shopping amenities and workplace mobility sensitivity">
        </div>
        <ul class="bq-list tight" style="margin-top:8px">
          <li><strong>Non-pecuniary shopping wedge (${m("\\widehat c^{\\mathrm{CES}}_{it} = -\\widehat\\Delta^D_{it}/(\\sigma-1)")}):</strong> observed card switching matches producer prices (<strong>+1.73 lp</strong>) at ${m("\\sigma \\approx 2.6")}; lower short-run ${m("\\sigma = 2.0")} implies net crowding (<strong>−0.58 lp</strong>), while cross-sectional ${m("\\sigma = 3.5\\text{--}8.2")} implies net amenity gains (<strong>2.58&ndash;4.01 lp</strong>).</li>
          <li><strong>Workplace mobility:</strong> moving from fixed (${m("\\varepsilon=1")}) to Fréchet (${m("\\varepsilon=3.3")}) to perfect mobility reduces untaxed resident welfare monotonically from <strong>2.10 → 2.02 → 1.82 lp</strong>.</li>
        </ul>
      `,
      links: [
        { label: "Amenity construction", key: "A26/amenity_build" },
        { label: "Elasticity sensitivity", key: "A27/amenity_sigma" },
        { label: "Labor mobility dist.", key: "A28/labor_dist" },
      ],
    },

    {
      key: "32/housing",
      slideId: "housing",
      layout: "prose",
      canvas: false,
      title: "Short-Run Housing: Rents Follow Earnings; Asking Prices Capitalize Shocks",
      label: "Housing panel (73 barris)",
      start: 2855,
      end: 2935,
      print: true,
      copy: `
        ${table({
          headers: ["Explanatory variable", "Registered rent (excl. Aug)", "Registered rent (incl. Aug)", "New contracts (t+3 qtrs)", "Asking house price", "Price-to-rent ratio"],
          align: ["left", "right", "right", "right", "right", "right"],
          rows: [
            ["Direct tourist exposure", "—", "—", '<strong class="c-red">−0.528***</strong> (0.179)', '<strong class="c-blue">+0.068**</strong> (0.027)', '<strong class="c-blue">+0.083***</strong> (0.027)'],
            [`<strong>Origin income network (${m("F^v")})</strong>`, '<strong class="c-blue">+2.037**</strong> (0.879)', '<strong class="c-blue">+1.990**</strong> (0.917)', "—", "—", "—"],
            ["Predictable direct exposure", "+0.057** (0.024)", "+0.074*** (0.026)", "—", "—", "—"],
            ["Observations / <em>Barris</em>", "536 / 67", "536 / 67", "363 / 73", "1,603 / 73", "1,594 / 73"],
          ],
          highlightRow: 1,
        })}
        <ul class="bq-list" style="margin-top:16px">
          <li><strong>Consistent urban mechanism:</strong> new registered rents respond to <em>workplace earnings exposure</em> (${m("+2.04")}), while predictable tourist zones are already priced into rents and unexpected shocks capitalize into asking house prices (${m("+0.068")}) and tighten new leases 3 quarters later (${m("-0.528")}).</li>
          <li><strong>Why seasonal incumbent impact is tiny:</strong> ~<strong>10%</strong> of renters sign a new lease per quarter; including new tenants' rent payments and resident landlords' rental income changes mean Jan&ndash;Jul 2018 welfare by <strong>&lt;0.01 log points</strong>.</li>
        </ul>
      `,
      links: [{ label: "Housing panel details", key: "A25/housing_panel" }],
    },

    {
      key: "33/qsm",
      slideId: "qsm_compare",
      layout: "prose",
      canvas: false,
      title: "Calibrated Quantitative Spatial Model Matches Spatial Incidence (r = 0.988)",
      label: "QSM alignment (Fig 8)",
      start: 2935,
      end: 3020,
      print: true,
      copy: `
        <div class="bcn-fig-box">
          <img class="bcn-fig-img" style="max-height:375px" data-dark-invert="soft" src="assets/figs/qsm_comparison.webp" alt="Empirical vs nonlinear QSM income, living costs, and welfare across 1,053 tracts">
        </div>
        <ul class="bq-list tight" style="margin-top:8px">
          <li><strong>Same accounts, zero targeting of bilateral slopes:</strong> tract welfare aligns tightly along the 45° line at <strong class="c-blue">r = 0.988</strong> (fixed workplaces) and <strong class="c-teal">r = 0.977</strong> (Fréchet mobile, ${m("\\varepsilon = 3.3")}); income and living-cost correlations exceed <strong>0.993</strong>.</li>
          <li><strong>Aggregate consistency:</strong> empirical mean (<strong>1.73 lp</strong>) sits squarely between first-order QSM (<strong>1.43</strong> fixed / <strong>1.30</strong> mobile) and nonlinear QSM (<strong>2.30</strong> fixed / <strong>2.06</strong> mobile; +0.53 exact shock + 0.34 CES switching).</li>
        </ul>
      `,
      links: [
        { label: "QSM model closure", key: "A32/qsm_closure" },
        { label: "Shopping gravity σ", key: "A31/gravity_sigma" },
      ],
    },

    {
      key: "34/prop51",
      slideId: "prop51_bounds",
      layout: "canvas-top",
      canvas: true,
      title: "Why They Align: Two-Sided GE Le Chatelier Bounds (Proposition 5.1)",
      label: "Prop. 5.1 · Live 1/8 ceiling",
      start: 3020,
      end: 3125,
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
          <div class="canvas-bottom-eq" data-eq-scope>
            ${eq("0 \\;\\le\\; \\sum_n v_n^0\\Bigl(\\frac{\\Delta CV_n}{v_n^0} - \\widehat W_n^{\\mathrm{Las}}\\Bigr) = \\frac{1}{2}\\Bigl[\\eqpart{w}{\\cblue{\\Delta\\mathbf{w}'(\\nabla^2 V^L)\\Delta\\mathbf{w}}} + \\eqpart{p}{\\cred{\\Delta\\mathbf{p}'(-S)\\Delta\\mathbf{p}}}\\Bigr] + O(\\|\\mathbf{d}\\|^3) \\;\\le\\; \\eqpart{cap}{\\cteal{\\frac{1}{8}\\,\\Delta\\mathbf{z}'\\mathcal{J}_0^+\\Delta\\mathbf{z}}}", { compact: true })}
            <ul class="bq-list tight" style="margin:0">
              <li style="margin:0"><strong>One mechanism closes both flanks:</strong> duality signs the lower bound (${m("\\ge 0")}), while GE price compression caps aggregate bias uniformly at ${m("\\frac{1}{8}\\Delta\\mathbf{z}'\\mathcal{J}_0^+\\Delta\\mathbf{z}")} without knowing ${m("(\\sigma,\\varepsilon)")} &mdash; and reverses untaxed tourism welfare across closures (<strong>2.10 → 2.02 → 1.82</strong>).</li>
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
      key: "35/mc",
      slideId: "monte_carlo",
      layout: "exhibit",
      canvas: true,
      title: "Asymptotic Recovery: SUTVA Errors Vanish at O(1/N) Across 7 Economies",
      label: "Monte Carlo · 7 worlds (Prop. 5.1b)",
      start: 3125,
      end: 3210,
      print: true,
      viewsLabel: "Panel:",
      state: { mode: "mc_convergence", mcView: "clean" },
      views: [
        { id: "clean", label: "Clean: SUTVA vs. QSM", state: { mcView: "clean" }, mapHeading: `<span class="map-kicker">7 non-CES / mobile economies across N ∈ {30, 80, 160} · hover</span>` },
        { id: "noisy", label: "Noise & t(bᵥ)",        accent: "teal", state: { mcView: "noisy" }, mapHeading: `<span class="map-kicker">Sampling RMSE shrinks faster than O(1/√N); t(bᵥ): 1.5 → 8+</span>` },
      ],
      copy: `
        <div class="exhibit-bottom">
          <ul class="bq-list tight">
            <li><strong>Sharp asymptotic divergence (Proposition 5.1b):</strong> as own-tract basket share falls (${m("9.3\\% \\to 1.8\\%")}), nonparametric SUTVA errors vanish across <em>all seven</em> non-CES, Translog, HSA, and mobile-labor economies (<strong>95&ndash;98%</strong> recovery), while misspecified CES QSM bias stays ${m("O(1)")} and worsens under HSA.</li>
          </ul>
        </div>
      `,
    },

    makeAgendaStep({
      key: "36/agenda-tax",
      label: "Agenda · V. Optimal Taxation",
      start: 3210,
      end: 3230,
      activeIdx: 4,
      sub: "Spatial Ramsey formula (Eq. 6.1) · Empirical vs. QSM optimal rates · Uniform vs. place-specific",
    }),

    // =========================================================================
    // PART V: OPTIMAL TOURIST TAXATION & CONCLUSION (Slides 37–39 · 53:50 – 57:00)
    // =========================================================================
    {
      key: "37/ramsey",
      slideId: "ramsey_tax",
      layout: "split",
      canvas: true,
      title: "Optimal Tourist Taxation: Spatial Ramsey Decomposition",
      label: "Spatial Ramsey (Eq. 6.1)",
      start: 3230,
      end: 3320,
      print: true,
      state: { mode: "ramsey_waterfall" },
      copy: `
        <div data-eq-scope>
          <p style="font-size:20px;margin:0 0 8px">Planner sets ad valorem tourist taxes ${m("\\tau_j")} rebated equally per resident:</p>
          ${eq("\\tau_j^\\star = \\eqpart{inv}{\\cteal{\\frac{1}{\\mathcal{E}_{jj}-1}}}\\biggl[1 - \\eqpart{own}{\\cred{\\frac{\\mathcal{E}_{jj}\\Omega b_j^T}{\\mu_T^{GE}E_j^T}}} - \\eqpart{div}{\\cblue{\\frac{1}{E_j^T}\\sum_{i\\ne j}\\mathcal{E}_{ij}\\tau_i^\\star E_i^T}} - \\eqpart{wel}{\\cblue{\\frac{\\Omega}{\\mu_T^{GE}E_j^T}\\sum_{i\\ne j}\\mathcal{E}_{ij}b_i^T}}\\biggr]", { compact: true })}
          <div class="bcn-eq-readout" data-eq-readout style="font-size:16.5px;min-height:54px">Hover or click any term in Eq. (6.1) to map it to the waterfall on the right.</div>
          <ul class="bq-list split-scale" style="margin-top:10px">
            <li data-eq-target="inv" data-eq-readout="Inverse own-destination GE elasticity markup (+24.3 pp): tourists are not residents, so the city prices to them like a monopolist (Johnson 1953; Copeland 1991)."><strong>Markup (+24.3 pp):</strong> tourists are not residents, so the city prices to them like a monopolist (inverse-elasticity export tariff).</li>
            <li data-eq-target="own" data-eq-readout="Own resident welfare offset (−13.8 pp): lower tourist sales reduce residents' wages and business income locally, partly cushioned by lower prices."><strong>Local welfare (−13.8 pp):</strong> lost tourist spending cuts residents' earnings here, partly cushioned by lower local prices.</li>
            <li data-eq-target="div" data-eq-readout="Within-city tourist diversion (+18.9% tax base + 5.9% resident earnings elsewhere = +24.7 pp): visitors who switch tracts still pay tax and support jobs inside Barcelona!"><strong>Other destinations (+24.7 pp):</strong> taxed visitors who move within Barcelona still pay tax and support jobs elsewhere.</li>
          </ul>
        </div>
      `,
      links: [
        { label: "Global stay taxes", key: "A33/global_tax" },
        { label: "Elasticity sensitivity", key: "A37/tax_elast" },
      ],
    },

    {
      key: "38/tax-results",
      slideId: "tax_results",
      layout: "prose",
      canvas: false,
      title: "A Uniform 35% Tax Captures 99.5% of the Place-Specific Gain",
      label: "Tax table & maps (Table 2)",
      start: 3320,
      end: 3405,
      print: true,
      renderCopy: (st) => {
        const v = st.taxFigView || "maps";
        const imgSrc = v === "global" ? "assets/figs/global_tourist_tax_comparison.webp" : "assets/figs/empirical_tax_maps.webp";
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-size:16.5px;color:var(--bq-muted)">${v === "global" ? "On a <strong>€180</strong> double room, Barcelona's stay tax rose from <strong>1.2%</strong> (2018&ndash;19) to <strong>8.2%</strong> under the reform" : `Elasticities: ${m("\\sigma_T = 7,\\; \\eta^{\\mathrm{out}} = 2.5,\\; \\sigma = 3.456")} · equal per-resident rebate · producer-price base`}</span>
            <div style="display:flex;gap:8px">
              <button class="bcn-preset-btn ${v === "maps" ? "active" : ""}" data-tfig="maps">1. Empirical vs. QSM Maps (r = 0.90)</button>
              <button class="bcn-preset-btn ${v === "global" ? "active" : ""}" data-tfig="global">2. Global Stay Taxes</button>
            </div>
          </div>
          <div class="bcn-fig-box" style="margin:2px 0 6px">
            <img class="bcn-fig-img" style="max-height:295px" data-dark-invert="soft" src="${imgSrc}" alt="Optimal tourist tax schedule maps">
          </div>
          ${table({
            headers: ["Specification (V27 Table 2)", "Uniform rate (%)", "Uniform gain (%)", "Place-specific mean (%)", "Place-specific gain (%)"],
            align: ["left", "right", "right", "right", "right"],
            rows: [
              ["Empirical linear tax index", "<strong>35.4</strong>", "<strong>1.14</strong>", "35.8", "1.14"],
              ["Quantitative model: fixed workplaces", "<strong>35.2</strong>", "<strong>1.14</strong>", "35.3", "1.14"],
              [`Quantitative model: mobile workplaces (${m("\\varepsilon = 3.3")})`, "<strong>35.1</strong>", '<strong class="c-teal">1.16</strong>', "35.1", '<strong class="c-teal">1.17</strong>'],
            ],
            highlightRow: 1,
          })}
          <ul class="bq-list tight" style="margin-top:8px">
            <li><strong>Why uniform taxation captures 99.5% of the gain:</strong> central hubs have higher tariff power (${m("r = +0.78")}) but also larger resident factor-income losses (${m("r = +0.80")}), flattening optimal rates (~33% center vs. ~40% outer); mobile workplaces raise welfare gains (<strong>1.14% → 1.17%</strong>, confirming Proposition 5.1c).</li>
          </ul>
        `;
      },
      bindCopy: (root, _st, { updateInteractive }) => {
        root.querySelectorAll("[data-tfig]").forEach((b) => {
          b.onclick = () => updateInteractive({ taxFigView: b.dataset.tfig });
        });
      },
      links: [
        { label: "Local tax indices", key: "A34/tax_indices" },
        { label: "Nonlinear QSM rates", key: "A35/tax_nonlinear" },
        { label: "Uniform vs. diff.", key: "A36/tax_uniform" },
      ],
    },

    {
      key: "39/conclusion",
      slideId: "conclusion",
      layout: "prose",
      canvas: false,
      title: "Takeaways: Urban Networks Shape Who Gains from Local Shocks",
      label: "Conclusion",
      start: 3405,
      end: 3500,
      print: true,
      copy: `
        <ul class="bq-list">
          <li><strong>1. Sufficient-statistics method for connected cities:</strong>
            <ul class="bq-sub">
              <li>Consumer and producer envelopes recover local welfare from nominal bilateral spending without unit prices or parametric demand.</li>
              <li>Observable network exposures ${m("(I - M)^{-1}\\mathbf{d}_t")} resolve SUTVA violations; equating income gains to local factor payments pins the common level (${m("p = 0.929")}); open-source <code>urbanwelfare</code> package (R &amp; Stata).</li>
            </ul>
          </li>
          <li><strong>2. Tourism incidence in Barcelona (July vs. January 2018):</strong>
            <ul class="bq-sub">
              <li>Mean resident welfare rises <strong class="c-blue">+1.73 log points</strong> (${m("+4.74")} income ${m("-\\,3.02")} living costs; 95% CI ${m("[0.05, 3.67]")}; <strong>98.5%</strong> of tracts gain), led by central residents despite higher prices thanks to the spatial income multiplier.</li>
              <li>Omitting networks inverts the map (${m("r = -0.61")}); municipal survey opposition tracks rising local living costs (${m("r = +0.84")}) alongside housing pressures.</li>
            </ul>
          </li>
          <li><strong>3. Bounds, structure, and optimal taxation:</strong>
            <ul class="bq-sub">
              <li>Two-sided GE Le Chatelier bounds explain tight empirical&ndash;QSM alignment (${m("r = 0.988")}); with equal transfers to residents, an optimal uniform <strong>35%</strong> tourist tax raises welfare <strong>1.14%&ndash;1.17%</strong> (99.5% of place-specific gains).</li>
            </ul>
          </li>
        </ul>
      `,
      links: [{ label: "Technical backup index (A0–A37)", key: "A0/backup" }],
    },
  ];

  window.DECK_STEPS = steps;
  window.DECK_TIMINGS = Object.fromEntries(steps.map((s) => [s.key, [s.start, s.end]]));
})();
