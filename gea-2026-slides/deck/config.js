/* ==========================================================================
   GEA 2026 Interactive Presentation — Deck Configuration
   Fuchs, Leibovici & Wong — WZB Berlin, December 21, 2026
   ========================================================================== */
window.DECK_CONFIG = {
  id: "flw-gea-2026-interactive-v1",
  title: "Maritime Vulnerabilities and Geopolitical Disruptions in Global Shipping",
  eyebrow: "FUCHS, LEIBOVICI & WONG · GEA 2026 (WZB BERLIN) · 30 MINUTES",
  durationMinutes: 30,
  initialInteractive: {
    exposureView: "us_cn",          // "us_cn" | "ratio"
    eezView: "own_foreign",         // "own_foreign" | "blocs"
    detourFocus: "hex_31929",       // "hex_31929" | "hex_40348" | "hex_14594" | "taiwan"
    vesselKnots: 18,                // 14..22 kt interactive detour calculator
    shockSize: 1.0,                 // 0.4..1.6 slider on Intuition 2/2 simple network
    redseaView: "maps",             // "maps" | "interactive"
    summaryStep: 3,                 // 1 | 2 | 3 on Red Sea validation summary
    scenario: "hex_31929",          // Certified FLW chokepoint scenario
    rung: "flw_full_ge",            // Certified FLW model rung
    taiwanView: "map",              // "map" | "bars"
    counterView: "sunda",           // "frontier" | "sunda"
    mechChannel: 3,                 // 1 | 2 | 3
  },
};
