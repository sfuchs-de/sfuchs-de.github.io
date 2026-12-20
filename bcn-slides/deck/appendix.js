/* ==========================================================================
   Barcelona V27 Interactive Seminar — Technical Backup Deck (A0–A37)
   Uses window.BQ.appendixFromImages() to push A0 Backup Index + 37 lossless
   WebP Beamer backup slides directly onto window.DECK_STEPS.
   ========================================================================== */
(function () {
  if (!window.BQ || typeof window.BQ.appendixFromImages !== "function") return;

  const slides = [
    // I. Literature & Theory
    { num: "A1",  id: "lit",           file: "A01_lit.webp",           title: "Related Literature and Contributions",                     ret: "2/motivation" },
    { num: "A2",  id: "pivot",         file: "A02_pivot.webp",         title: "The Red Point Is an Income-Exposure Pivot",                ret: "7/pivot" },
    { num: "A3",  id: "indiff_gap",    file: "A03_indiff_gap.webp",    title: "Why Indifference-Curve Gaps Measure Welfare",              ret: "7/pivot" },
    { num: "A4",  id: "hh_envelope",   file: "A04_hh_envelope.webp",   title: "The Household Envelope (Spatial Shephard's Lemma)",        ret: "9/step1" },
    { num: "A5",  id: "prod_curv",     file: "A05_prod_curv.webp",     title: "Competitive Wages, Curvature, and Finite Changes",         ret: "10/step2" },
    { num: "A6",  id: "rel_shares",    file: "A06_rel_shares.webp",    title: "Relative Shares and Basket Adding-Up",                     ret: "13/step4" },
    { num: "A7",  id: "eq_feedback",   file: "A07_eq_feedback.webp",   title: "Equilibrium Feedback: Income and Price Substitution",      ret: "12/percolation" },
    { num: "A8",  id: "matrix_build",  file: "A08_matrix_build.webp",  title: "Constructing the Income–Spending Matrix M",                ret: "12/percolation" },
    // II. Data & Identification
    { num: "A9",  id: "data_accounts", file: "A09_data_accounts.webp", title: "Data, Geography, and the 2018 Income Account",             ret: "17/data" },
    { num: "A10", id: "coverage",      file: "A10_coverage.webp",      title: "Spending Coverage and Network Exposure",                   ret: "17/data" },
    { num: "A11", id: "distances",     file: "A11_distances.webp",     title: "Travel Distances in the Current Account",                  ret: "19/fact2" },
    { num: "A12", id: "bh_adjust",     file: "A12_bh_adjust.webp",     title: "Predictable-Exposure Adjustment (Borusyak–Hull)",          ret: "21/id" },
    { num: "A13", id: "rotemberg",     file: "A13_rotemberg.webp",     title: "Rotemberg Weights, 2017 Balance, and Falsification",       ret: "21/id" },
    { num: "A14", id: "tsls",          file: "A14_tsls.webp",          title: "Two-Stage Least Squares: Internal & External Shifters",    ret: "22/reg" },
    { num: "A15", id: "id_diag",       file: "A15_id_diag.webp",       title: "Identification Diagnostics and Falsification Checks",      ret: "23/validation" },
    { num: "A16", id: "full_reg",      file: "A16_full_reg.webp",      title: "Bilateral Spending Responses: Full Table",                 ret: "22/reg" },
    { num: "A17", id: "sector_checks", file: "A17_sector_checks.webp", title: "Sector Checks and Diagnostic Validation",                  ret: "22/reg" },
    // III. Prices, Anchor & Uncertainty
    { num: "A18", id: "kappa_proc",    file: "A18_kappa_proc.webp",    title: "Estimating the Five Activity-Group Price Shares",          ret: "24/kappa" },
    { num: "A19", id: "kappa_map",     file: "A19_kappa_map.webp",     title: "Where the Estimated Activity Groups Are Located",          ret: "24/kappa" },
    { num: "A20", id: "account_gap",   file: "A20_account_gap.webp",   title: "The Account Gap and the Common Shift c_t",                 ret: "25/anchor" },
    { num: "A21", id: "price_rules",   file: "A21_price_rules.webp",   title: "Sensitivity to the Producer-Price Rule",                   ret: "24/kappa" },
    { num: "A22", id: "recov_sens",    file: "A22_recov_sens.webp",    title: "Income Restrictions Differ Mainly in the Common Level",    ret: "25/anchor" },
    { num: "A23", id: "uncertainty",   file: "A23_uncertainty.webp",   title: "What the Welfare Confidence Interval Includes",            ret: "26/map-welfare" },
    { num: "A24", id: "decile_table",  file: "A24_decile_table.webp",  title: "Welfare by Residence-Income Decile",                       ret: "28/deciles" },
    // IV. Extensions, Bounds & QSM
    { num: "A25", id: "housing_panel", file: "A25_housing_panel.webp", title: "Neighborhood Housing Rents and Price Capitalization",      ret: "32/housing" },
    { num: "A26", id: "amenity_build", file: "A26_amenity_build.webp", title: "Amenity Effects of Tourism: Construction",                 ret: "31/amenities" },
    { num: "A27", id: "amenity_sigma", file: "A27_amenity_sigma.webp", title: "Amenity Effects Depend on the Shopping Elasticity",        ret: "31/amenities" },
    { num: "A28", id: "labor_dist",    file: "A28_labor_dist.webp",    title: "Labor Mobility: Conditional Welfare Distributions",        ret: "31/amenities" },
    { num: "A29", id: "second_order",  file: "A29_second_order.webp",  title: "Second-Order Corrections: Two Adjustment Areas",           ret: "34/prop51" },
    { num: "A30", id: "finite_bounds", file: "A30_finite_bounds.webp", title: "Conditional Endpoint Bounds: 1.52–1.88 Log Points",        ret: "34/prop51" },
    { num: "A31", id: "gravity_sigma", file: "A31_gravity_sigma.webp", title: "Shopping Gravity and the CES Elasticity",                  ret: "33/qsm" },
    { num: "A32", id: "qsm_closure",   file: "A32_qsm_closure.webp",   title: "What the Quantitative Spatial Model Adds",                 ret: "33/qsm" },
    // V. Optimal Tourist Taxation
    { num: "A33", id: "global_tax",    file: "A33_global_tax.webp",    title: "Evolution of the Barcelona Stay Tax and Peer Cities",      ret: "37/ramsey" },
    { num: "A34", id: "tax_indices",   file: "A34_tax_indices.webp",   title: "Empirical and Model Local Tax Indices (r = 0.90)",         ret: "38/tax-results" },
    { num: "A35", id: "tax_nonlinear", file: "A35_tax_nonlinear.webp", title: "Locally Optimized Tourist Taxes in the Nonlinear QSM",     ret: "38/tax-results" },
    { num: "A36", id: "tax_uniform",   file: "A36_tax_uniform.webp",   title: "Uniform Taxation Captures 99.5% of Differentiated Gain",   ret: "38/tax-results" },
    { num: "A37", id: "tax_elast",     file: "A37_tax_elast.webp",     title: "Tourist Demand Assumptions Matter for Taxes",              ret: "37/ramsey" },
  ];

  const sections = [
    {
      heading: "I. Literature & Theory (A1–A8)",
      items: slides.slice(0, 8).map((s) => [`${s.num} · ${s.title}`, `${s.num}/${s.id}`]),
    },
    {
      heading: "II. Data & Identification (A9–A17)",
      items: slides.slice(8, 17).map((s) => [`${s.num} · ${s.title}`, `${s.num}/${s.id}`]),
    },
    {
      heading: "III. Prices, Anchor & Uncertainty (A18–A24)",
      items: slides.slice(17, 24).map((s) => [`${s.num} · ${s.title}`, `${s.num}/${s.id}`]),
    },
    {
      heading: "IV. Extensions, Bounds & QSM (A25–A32)",
      items: slides.slice(24, 32).map((s) => [`${s.num} · ${s.title}`, `${s.num}/${s.id}`]),
    },
    {
      heading: "V. Optimal Tourist Taxation (A33–A37)",
      items: slides.slice(32, 37).map((s) => [`${s.num} · ${s.title}`, `${s.num}/${s.id}`]),
    },
  ];

  window.BQ.appendixFromImages(slides, {
    basePath: "assets/appendix/",
    indexKey: "A0/backup",
    indexTitle: "Technical Backup Index (A1–A37)",
    sections,
    darkInvert: true,
  });
})();
