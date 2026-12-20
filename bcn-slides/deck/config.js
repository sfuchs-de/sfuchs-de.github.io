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
    pivotH: 1.55,          // Local factor share h_n for Resident A (vs 0.45 for B)
    pivotDp: 0.14,         // Price increase dp/p_0 (0.04..0.28)
    supplyEps: 0.60,       // Local supply elasticity epsilon^S (0.20..2.50)
    percRound: 3,          // 0, 1, 2, 3 (3 = infinite sum)
    covRegime: "bcn",      // "bcn" | "resort" | "nonwork"
    kappaView: "kappa",    // "kappa" | "eps" | "map"
    mapLayer: "welfare",   // "welfare" | "income" | "cost" | "naive" | "sector"
    histMetric: "welfare", // "welfare" | "income" | "cost"
    surveyView: "both",    // "both" | "naive_compare" | "years"
    decileMode: "boom_lp", // "boom_lp" | "boom_eur" | "tax_lp"
    boundSigma: 3.46,      // Shopping elasticity sigma (1.2..9.0)
    boundEps: 3.30,        // Workplace mobility Fréchet shape (1.0..9.0)
    mcView: "clean",       // "clean" | "noisy"
    taxFigView: "maps",    // "maps" | "global"
  },
};
