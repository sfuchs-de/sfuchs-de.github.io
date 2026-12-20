/* ==========================================================================
   Urban Welfare: Tourism in Barcelona (V27) — Deck Configuration
   Allen, Fuchs, Ganapati, Madera, Graziano & Montoriol-Garriga · 60-Min Seminar
   ========================================================================== */
window.DECK_CONFIG = {
  id: "bcn-urban-welfare-v27-60min",
  title: "Urban Welfare: Tourism in Barcelona",
  eyebrow: "ALLEN, FUCHS, GANAPATI, MADERA, GRAZIANO & MONTORIOL-GARRIGA · V27 SEMINAR · 60 MIN",
  durationMinutes: 60,
  theme: "light",
  initialInteractive: {
    pivotH: 1.50,          // Local factor share h_n for Resident A (vs 0.50 for B)
    pivotDp: 0.55,         // Price increase dp/p_0 (0.15..0.85)
    supplyView: "compare", // "compare" (SEA elastic vs inelastic) | "sectors" (BCN 5-sector)
    supplyShock: 0.72,     // Demand shift in compare mode (0.25..1.15)
    supplyEps: 0.60,       // Local supply elasticity epsilon^S in sectors mode (0.20..4.00)
    percView: "hex",       // "hex" (SEA 3-panel lattice) | "bcn" | "toy"
    percRound: 3,          // 0, 1, 2, 3 (3 = infinite sum)
    covRegime: "bcn",      // "bcn" | "resort" | "nonwork"
    fact1View: "density",  // "density" (Magma + 2x center) | "heatmap" (16-origin curves + heatmap)
    fact2Origin: "les_corts", // "les_corts" | "sant_pere" | "barri_gotic" | "vila_gracia" | "poblenou" | "trinitat_vella"
    kappaView: "kappa",    // "kappa" (SEA 2-column κ^S + ε^S) | "map"
    mapLayer: "welfare",   // "welfare" | "income" | "cost" | "naive" | "sector"
    maskPort: true,        // Hatch/mute Port / Zona Franca industrial peninsula (0.07% pop)
    selectedTractId: null, // Click-selected tract ID on Welfare Atlas
    selectedTaxId: null,   // Click-selected tract ID on Tax Atlas + Scatter
    histMetric: "welfare", // "welfare" | "income" | "cost"
    surveyView: "both",    // "both" | "map" | "welfare_flip" | "naive_compare" | "years"
    decileMode: "boom_lp", // "boom_lp" | "boom_eur" | "tax_lp"
    boundSigma: 3.46,      // Shopping elasticity sigma (1.2..9.0)
    boundEps: 3.30,        // Workplace mobility Fréchet shape (1.0..9.0)
    qsmView: "both",       // "both" | "fixed" | "mobile"
    taxView: "maps",       // "maps" | "global" | "mobile_tax"
  },
};
