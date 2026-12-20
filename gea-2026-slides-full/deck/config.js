/* ==========================================================================
   GEA 2026 Interactive Presentation — Deck Configuration
   Fuchs, Leibovici & Wong — WZB Berlin, December 21, 2026
   ========================================================================== */
window.DECK_CONFIG = {
  id: "flw-gea-2026-interactive-v1",
  title: "Maritime Vulnerabilities and Geopolitical Disruptions in Global Shipping",
  eyebrow: "FUCHS, LEIBOVICI & WONG · GEA 2026 (WZB BERLIN) · FULL SEMINAR",
  durationMinutes: 45,
  emptySlideIntro: true,
  initialInteractive: {
    exposureView: "us_cn",          // "us_cn" | "ratio"
    eezView: "own_foreign",         // "own_foreign" | "blocs"
    detourFocus: "global_risk",     // "global_risk" | "hex_31929" | "hex_40348" | "hex_14594" | "taiwan"
    hopChoke: "suez",               // "suez" | "malacca" | "taiwan" | "panama"
    hopMax: 3,                      // 0 | 1 | 2 | 3
    vesselKnots: 18,                // 14..22 kt interactive detour calculator
    shockSize: 1.0,                 // 0.4..1.4 slider on Intuition 2/2 simple network
    redseaView: "maps",             // "maps" | "interactive"
    summaryStep: 3,                 // 1 | 2 | 3 on Red Sea validation summary
    closureMode: "full_ge",         // "pe_direct" | "full_ge" on 912-cell closure map
    scenario: "hex_31929",          // Certified FLW chokepoint scenario
    rung: "flw_full_ge",            // Certified FLW model rung
    taiwanView: "map",              // "map" | "bars"
    counterView: "sunda",           // "frontier" | "sunda"
    mechChannel: 3,                 // 1 | 2 | 3
  },
};
