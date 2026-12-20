/* ==========================================================================
   GEA 2026 Interactive Presentation — Curated v22 Technical Backup (A0–A44)
   Appends the interactive Technical Backup Index (#A0/backup) plus all 44
   verified v22 backup slides (lossless WebP renders of FLWslides_GEA_2026_30min)
   with live cross-links, smart return-to-talk navigation, and main-slide jumps.
   ========================================================================== */
(function () {
  if (!window.DECK_STEPS) return;

  // All 44 curated v22 backup slides (exact mapping from FLWslides_GEA_2026_30min.pdf p.39-82)
  // Return targets (ret) mapped to the tight 30-minute v2 deck (23 slides / 48 clicks)
  const BACKUP_SLIDES = [
    // Section 0: 1-click talk-detail backups (A1–A13)
    { num: "A1",  id: "ou_cf_geo_demo",               file: "A01_ou_cf_geo_demo.webp",               title: "Fact 3a: Constructing sea-route detours",                                  ret: "9/detours-construct", rel: [{ label: "Backup index", key: "A0/backup" }] },
    { num: "A2",  id: "v6_gea_setting",               file: "A02_v6_gea_setting.webp",               title: "Quantitative model: setup",                                                ret: "12/demand",           rel: [{ label: "Sourcing & obstacles", key: "A3/v6_gea_demand_problem" }, { label: "Full model map", key: "A24/cl_model_map_full" }] },
    { num: "A3",  id: "v6_gea_demand_problem",        file: "A03_v6_gea_demand_problem.webp",        title: "Importers: sourcing, transport costs, and why routing is hard",            ret: "12/demand",           rel: [{ label: "Recursive routing", key: "A4/v6_recursive_routing" }, { label: "Households & firms", key: "A23/v6_quantitative_setup" }] },
    { num: "A4",  id: "v6_recursive_routing",         file: "A04_v6_recursive_routing.webp",         title: "Cargo demand (step 1): recursive routing",                                 ret: "12/demand",           rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }] },
    { num: "A5",  id: "v6_gea_supply_loading",        file: "A05_v6_gea_supply_loading.webp",        title: "Vessel supply (step 2): flexible within-leg loading",                      ret: "13/supply",           rel: [{ label: "Recursive loops", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A6",  id: "v6_gea_supply_assumptions",    file: "A06_v6_gea_supply_assumptions.webp",    title: "Vessel supply (step 3): sequential loops and recursive access",            ret: "13/supply",           rel: [{ label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A7",  id: "v6_gea_equilibrium_def",       file: "A07_v6_gea_equilibrium_def.webp",       title: "Competitive equilibrium",                                                  ret: "13/supply",           rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }, { label: "Hat algebra", key: "A29/v6_hat_algebra" }] },
    { num: "A8",  id: "v6_gea_mechanism_v22",         file: "A08_v6_gea_mechanism_v22.webp",         title: "Mechanism (2/3): why fixed fleets amplify shocks",                         ret: "14/mechanism-sd",     rel: [{ label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }, { label: "4-panel intuition", key: "A25/v6_bk_simple_spillovers" }] },
    { num: "A9",  id: "v6_gea_calibration",           file: "A09_v6_gea_calibration.webp",           title: "Taking the model to the data",                                             ret: "16/diagnostic",       rel: [{ label: "Parameter table", key: "A32/ou_quant_params" }, { label: "Computing CF", key: "A10/v6_gea_computing_cf" }] },
    { num: "A10", id: "v6_gea_computing_cf",          file: "A10_v6_gea_computing_cf.webp",          title: "Computing counterfactuals",                                                ret: "16/diagnostic",       rel: [{ label: "Hat algebra", key: "A29/v6_hat_algebra" }, { label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A11", id: "be_geography",                 file: "A11_be_geography.webp",                 title: "Impact by area: one geographic disruption at a time",                      ret: "19/global-closures",  rel: [{ label: "Absolute U.S. vs. China", key: "A38/be_geography_levels" }] },
    { num: "A12", id: "v6_gea_selective_impl",        file: "A12_v6_gea_selective_impl.webp",        title: "Implementation: selective cargo access and counterblockades",              ret: "22/taiwan-blockade",  rel: [{ label: "Class equilibrium", key: "A42/ou_tw_implementation" }, { label: "Blockade map", key: "A13/ou_tw_blockade" }] },
    { num: "A13", id: "ou_tw_blockade",               file: "A13_ou_tw_blockade.webp",               title: "Selective disruption: restrict Taiwan, exempt China",                      ret: "22/taiwan-blockade",  rel: [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }] },

    // Section 1: Measurement & stylized facts (A14–A22)
    { num: "A14", id: "bk_welfare_terms",             file: "A14_bk_welfare_terms.webp",             title: "Proof: expenditure envelopes and country aggregation",                     ret: "5/framework",         rel: [{ label: "Terms of trade", key: "A15/v6_terms_of_trade" }, { label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }] },
    { num: "A15", id: "v6_terms_of_trade",            file: "A15_v6_terms_of_trade.webp",            title: "Terms of trade: first-order producer-price incidence",                     ret: "5/framework",         rel: [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }] },
    { num: "A16", id: "be_data_summary",              file: "A16_be_data_summary.webp",              title: "Registry and schedules: summary statistics",                               ret: "6/flows",             rel: [{ label: "Cargo imputation", key: "A17/be_traffic_imputation" }, { label: "Panjiva fit", key: "A18/be_assignment_validation" }] },
    { num: "A17", id: "be_traffic_imputation",        file: "A17_be_traffic_imputation.webp",        title: "Demand: impute cargo traffic from bilateral trade",                        ret: "6/flows",             rel: [{ label: "Panjiva fit", key: "A18/be_assignment_validation" }, { label: "Data summary", key: "A16/be_data_summary" }] },
    { num: "A18", id: "be_assignment_validation",     file: "A18_be_assignment_validation.webp",     title: "Held-out shipment routes validate the assignment",                         ret: "6/flows",             rel: [{ label: "Cargo imputation", key: "A17/be_traffic_imputation" }] },
    { num: "A19", id: "be_eez_construction",          file: "A19_be_eez_construction.webp",          title: "How much of a route uses other-bloc waters?",                              ret: "8/eez-blocs",         rel: [{ label: "UN ideal points", key: "A20/be_un_ideal_points" }] },
    { num: "A20", id: "be_un_ideal_points",           file: "A20_be_un_ideal_points.webp",           title: "UN ideal points: two voting groups",                                       ret: "8/eez-world",         rel: [{ label: "EEZ construction", key: "A19/be_eez_construction" }] },
    { num: "A21", id: "be_empty_backhaul",            file: "A21_be_empty_backhaul.webp",            title: "Fact 5: Backhaul directions have more unfilled slots",                     ret: "10/loops",            rel: [{ label: "Supply-gravity PPML", key: "A22/be_supply_gravity" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A22", id: "be_supply_gravity",            file: "A22_be_supply_gravity.webp",            title: "Fact 4: Shipping services follow rotations from hubs",                     ret: "10/loops",            rel: [{ label: "Empty backhauls", key: "A21/be_empty_backhaul" }] },

    // Section 2: Model & mechanism (A23–A31)
    { num: "A23", id: "v6_quantitative_setup",        file: "A23_v6_quantitative_setup.webp",        title: "Quantitative model: households and firms",                                 ret: "12/demand",           rel: [{ label: "Full model map", key: "A24/cl_model_map_full" }, { label: "Equilibrium def.", key: "A7/v6_gea_equilibrium_def" }] },
    { num: "A24", id: "cl_model_map_full",            file: "A24_cl_model_map_full.webp",            title: "Spatial equilibrium plus shipping-market clearing",                        ret: "13/supply",           rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }] },
    { num: "A25", id: "v6_bk_simple_spillovers",      file: "A25_v6_bk_simple_spillovers.webp",      title: "Three-channel transmission on the simple maritime network (Fig. 7)",       ret: "11/endog",            rel: [{ label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }, { label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }] },
    { num: "A26", id: "v6_fleet_choice_details",      file: "A26_v6_fleet_choice_details.webp",      title: "Multi-stop loop supply: within-leg Fréchet utilization algebra",           ret: "13/supply",           rel: [{ label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Empty backhauls", key: "A21/be_empty_backhaul" }] },
    { num: "A27", id: "v6_supply_envelope",           file: "A27_v6_supply_envelope.webp",           title: "The fleet has a first-order envelope too",                                 ret: "13/supply",           rel: [{ label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }, { label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }] },
    { num: "A28", id: "be_two_gravity",               file: "A28_be_two_gravity.webp",               title: "Equilibrium: two symmetric gravity systems",                               ret: "13/supply",           rel: [{ label: "Hat algebra", key: "A29/v6_hat_algebra" }, { label: "Equilibrium def.", key: "A7/v6_gea_equilibrium_def" }] },
    { num: "A29", id: "v6_hat_algebra",               file: "A29_v6_hat_algebra.webp",               title: "Counterfactual equilibrium in proportional changes",                       ret: "13/supply",           rel: [{ label: "Computing CF", key: "A10/v6_gea_computing_cf" }, { label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A30", id: "v6_bk_staircase_v22",          file: "A30_v6_bk_staircase_v22.webp",          title: "Shock scope and supply elasticity staircase (v22)",                        ret: "14/mechanism-sd",     rel: [{ label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }] },
    { num: "A31", id: "v6_full_welfare_decomposition",file: "A31_v6_full_welfare_decomposition.webp",title: "Tripartite first-order welfare decomposition proof (v22)",                 ret: "15/mechanism-welfare",rel: [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Fleet envelope", key: "A27/v6_supply_envelope" }] },

    // Section 3: Quantification & Red Sea validation (A32–A37)
    { num: "A32", id: "ou_quant_params",              file: "A32_ou_quant_params.webp",              title: "Counterfactual inputs and parameterization",                               ret: "16/diagnostic",       rel: [{ label: "Calibration inputs", key: "A33/v6_calibration_inputs" }, { label: "Taking model to data", key: "A9/v6_gea_calibration" }] },
    { num: "A33", id: "v6_calibration_inputs",        file: "A33_v6_calibration_inputs.webp",        title: "Calibration: baseline traffic and vessel supply",                          ret: "16/diagnostic",       rel: [{ label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A34", id: "be_redsea_setup",              file: "A34_be_redsea_setup.webp",              title: "Red Sea validation: target withdrawals, test adjustment",                  ret: "17/redsea-vessels",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept", key: "A37/v6_rs_intercept_v22" }] },
    { num: "A35", id: "v5_validation_summary",        file: "A35_v5_validation_summary.webp",        title: "Red Sea validation summary (4-margin bar chart)",                          ret: "18/redsea-summary",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }] },
    { num: "A36", id: "v6_rs_acd_table_v22",          file: "A36_v6_rs_acd_table_v22.webp",          title: "Red Sea validation: model horse race and ACD J-tests (v22)",               ret: "18/redsea-summary",   rel: [{ label: "Common intercept & deliveries", key: "A37/v6_rs_intercept_v22" }, { label: "Validation design", key: "A34/be_redsea_setup" }] },
    { num: "A37", id: "v6_rs_intercept_v22",          file: "A37_v6_rs_intercept_v22.webp",          title: "Red Sea common freight intercept with predetermined 2024 fleet deliveries",ret: "18/redsea-summary",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }] },

    // Section 4: Global closures & Taiwan counterfactuals (A38–A44)
    { num: "A38", id: "be_geography_levels",          file: "A38_be_geography_levels.webp",          title: "Geographic closures hit different U.S. and China corridors",               ret: "19/global-closures",  rel: [{ label: "U.S.–China closure map", key: "A11/be_geography" }] },
    { num: "A39", id: "be_channel_method",            file: "A39_be_channel_method.webp",            title: "Shapley decomposition of solved counterfactuals",                          ret: "21/decomposition",    rel: [{ label: "Global channels", key: "A41/be_chokepoint_channels_global" }] },
    { num: "A40", id: "be_chokepoint_ladder",         file: "A40_be_chokepoint_ladder.webp",         title: "Chokepoint losses across shipping models (4-rung ladder table)",           ret: "20/route-spread",     rel: [{ label: "Global channels", key: "A41/be_chokepoint_channels_global" }] },
    { num: "A41", id: "be_chokepoint_channels_global",file: "A41_be_chokepoint_channels_global.webp",title: "Global channel decomposition across major chokepoints (v22)",              ret: "21/decomposition",    rel: [{ label: "4-rung ladder table", key: "A40/be_chokepoint_ladder" }, { label: "Shapley method", key: "A39/be_channel_method" }] },
    { num: "A42", id: "ou_tw_implementation",         file: "A42_ou_tw_implementation.webp",         title: "Selective access creates a segmented equilibrium",                         ret: "22/taiwan-blockade",  rel: [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }] },
    { num: "A43", id: "be_taiwan_unconditional_v22",  file: "A43_be_taiwan_unconditional_v22.webp",  title: "Multiple disruptions: unconditional Taiwan closures compound",             ret: "22/counterblockade",  rel: [{ label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }] },
    { num: "A44", id: "v6_taiwan_spillovers_v22",     file: "A44_v6_taiwan_spillovers_v22.webp",     title: "Eight-strait counterblockade: spatial diversion & third-country spillovers",ret: "22/counterblockade",  rel: [{ label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }] },
  ];

  // 1. Attach subtle BQ backup jump links onto relevant main talk slides (v2 tight 30-min stepped keys)
  const MAIN_LINKS = {
    "4/quadrant-lit":       [{ label: "Model setup (A2)", key: "A2/v6_gea_setting" }, { label: "Backup index (A0)", key: "A0/backup" }],
    "4/quadrant":           [{ label: "Model setup (A2)", key: "A2/v6_gea_setting" }, { label: "Backup index (A0)", key: "A0/backup" }],
    "5/framework-setup":    [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "5/framework-exp":      [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "5/framework-eq":       [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "5/framework-endog":    [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "5/framework-tot":      [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "5/framework":          [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Terms of trade", key: "A15/v6_terms_of_trade" }],
    "6/rotations":          [{ label: "Data summary", key: "A16/be_data_summary" }, { label: "Cargo imputation", key: "A17/be_traffic_imputation" }],
    "6/irina":              [{ label: "Data summary", key: "A16/be_data_summary" }, { label: "Cargo imputation", key: "A17/be_traffic_imputation" }],
    "6/flows":              [{ label: "Data summary", key: "A16/be_data_summary" }, { label: "Cargo imputation", key: "A17/be_traffic_imputation" }, { label: "Panjiva fit", key: "A18/be_assignment_validation" }],
    "8/eez-irina":          [{ label: "EEZ construction", key: "A19/be_eez_construction" }, { label: "UN ideal points", key: "A20/be_un_ideal_points" }],
    "8/eez-blocs":          [{ label: "EEZ construction", key: "A19/be_eez_construction" }, { label: "UN ideal points", key: "A20/be_un_ideal_points" }],
    "8/eez-world-foreign":  [{ label: "UN ideal points", key: "A20/be_un_ideal_points" }, { label: "EEZ construction", key: "A19/be_eez_construction" }],
    "8/eez-world":          [{ label: "UN ideal points", key: "A20/be_un_ideal_points" }, { label: "EEZ construction", key: "A19/be_eez_construction" }],
    "9/detours-construct-1":[{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "9/detours-construct":  [{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "9/detours":            [{ label: "Malacca → Sunda detour", key: "A1/ou_cf_geo_demo" }],
    "9/detours-taiwan":     [{ label: "Malacca → Sunda detour", key: "A1/ou_cf_geo_demo" }],
    "9/detours-malacca":    [{ label: "Malacca → Sunda detour", key: "A1/ou_cf_geo_demo" }],
    "10/loops-direct":      [{ label: "Empty backhauls", key: "A21/be_empty_backhaul" }, { label: "Supply-gravity PPML", key: "A22/be_supply_gravity" }],
    "10/loops-1hop":        [{ label: "Empty backhauls", key: "A21/be_empty_backhaul" }, { label: "Supply-gravity PPML", key: "A22/be_supply_gravity" }],
    "10/loops":             [{ label: "Empty backhauls", key: "A21/be_empty_backhaul" }, { label: "Supply-gravity PPML", key: "A22/be_supply_gravity" }],
    "11/endog-base":        [{ label: "4-panel intuition (Fig. 7)", key: "A25/v6_bk_simple_spillovers" }, { label: "Full model map", key: "A24/cl_model_map_full" }],
    "11/endog":             [{ label: "4-panel intuition (Fig. 7)", key: "A25/v6_bk_simple_spillovers" }, { label: "Full model map", key: "A24/cl_model_map_full" }],
    "12/demand-1":          [{ label: "Model setup", key: "A2/v6_gea_setting" }, { label: "Sourcing & obstacles", key: "A3/v6_gea_demand_problem" }],
    "12/demand-2":          [{ label: "Recursive routing", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems", key: "A28/be_two_gravity" }],
    "12/demand-cost":       [{ label: "Sourcing & obstacles", key: "A3/v6_gea_demand_problem" }, { label: "Recursive routing", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems", key: "A28/be_two_gravity" }],
    "12/demand":            [{ label: "Sourcing & obstacles", key: "A3/v6_gea_demand_problem" }, { label: "Recursive routing", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems", key: "A28/be_two_gravity" }],
    "13/supply-1":          [{ label: "Flexible loading", key: "A5/v6_gea_supply_loading" }, { label: "Empty backhauls", key: "A21/be_empty_backhaul" }],
    "13/supply-2":          [{ label: "Recursive loops", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }],
    "13/supply-gravity":    [{ label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }],
    "13/supply":            [{ label: "Equilibrium def.", key: "A7/v6_gea_equilibrium_def" }, { label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Hat algebra", key: "A29/v6_hat_algebra" }],
    "14/mech-1":            [{ label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }],
    "14/mech-2":            [{ label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }],
    "14/mechanism-sd":      [{ label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }],
    "15/mech2-envelope":    [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }],
    "15/mech2-clearing":    [{ label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }, { label: "Fleet envelope", key: "A27/v6_supply_envelope" }],
    "15/mech2-direct":      [{ label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }, { label: "4-panel intuition", key: "A25/v6_bk_simple_spillovers" }],
    "15/mech2-cap":         [{ label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }, { label: "4-panel intuition", key: "A25/v6_bk_simple_spillovers" }],
    "15/mechanism-welfare": [{ label: "Welfare proof", key: "A31/v6_full_welfare_decomposition" }, { label: "4-panel intuition", key: "A25/v6_bk_simple_spillovers" }],
    "16/diag-a":            [{ label: "Taking model to data", key: "A9/v6_gea_calibration" }, { label: "Parameter table", key: "A32/ou_quant_params" }],
    "16/diag-b":            [{ label: "Taking model to data", key: "A9/v6_gea_calibration" }, { label: "Parameter table", key: "A32/ou_quant_params" }],
    "16/diagnostic":        [{ label: "Taking model to data", key: "A9/v6_gea_calibration" }, { label: "Parameter table", key: "A32/ou_quant_params" }, { label: "Computing CF", key: "A10/v6_gea_computing_cf" }],
    "17/rs-obs":            [{ label: "Validation design", key: "A34/be_redsea_setup" }, { label: "Calibration inputs", key: "A33/v6_calibration_inputs" }],
    "17/redsea-vessels":    [{ label: "Validation design", key: "A34/be_redsea_setup" }, { label: "Calibration inputs", key: "A33/v6_calibration_inputs" }],
    "18/rs-sum-1":          [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept & 2024", key: "A37/v6_rs_intercept_v22" }],
    "18/rs-sum-2":          [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept & 2024", key: "A37/v6_rs_intercept_v22" }],
    "18/redsea-summary":    [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept & 2024", key: "A37/v6_rs_intercept_v22" }],
    "19/closures-scatter":  [{ label: "U.S.–China closure map", key: "A11/be_geography" }, { label: "Absolute U.S. vs. China", key: "A38/be_geography_levels" }],
    "19/global-closures":   [{ label: "U.S.–China closure map", key: "A11/be_geography" }, { label: "Absolute U.S. vs. China", key: "A38/be_geography_levels" }, { label: "4-rung ladder table", key: "A40/be_chokepoint_ladder" }],
    "20/spread-local":      [{ label: "4-rung ladder table", key: "A40/be_chokepoint_ladder" }, { label: "Freight multiplier", key: "A8/v6_gea_mechanism_v22" }],
    "20/spread-shared":     [{ label: "4-rung ladder table", key: "A40/be_chokepoint_ladder" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }],
    "20/route-spread":      [{ label: "4-rung ladder table", key: "A40/be_chokepoint_ladder" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }],
    "21/decomp-direct":     [{ label: "Shapley method", key: "A39/be_channel_method" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }],
    "21/decomp-fleet":      [{ label: "Shapley method", key: "A39/be_channel_method" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }],
    "21/decomposition":     [{ label: "Shapley method", key: "A39/be_channel_method" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }],
    "22/tw-direct":         [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "Class equilibrium", key: "A42/ou_tw_implementation" }],
    "22/taiwan-blockade":   [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "Class equilibrium", key: "A42/ou_tw_implementation" }],
    "22/cb-frontier":       [{ label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }, { label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }],
    "22/counterblockade":   [{ label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }, { label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }],
    "23/conclusion-1":      [{ label: "Technical backup index (A0–A44) →", key: "A0/backup" }],
    "23/conclusion-2":      [{ label: "Technical backup index (A0–A44) →", key: "A0/backup" }],
    "23/conclusion-3":      [{ label: "Technical backup index (A0–A44) →", key: "A0/backup" }],
    "23/conclusion":        [{ label: "Technical backup index (A0–A44) →", key: "A0/backup" }],
  };

  window.DECK_STEPS.forEach((step) => {
    if (MAIN_LINKS[step.key]) {
      step.links = MAIN_LINKS[step.key];
    }
    if (window.DECK_TIMINGS && window.DECK_TIMINGS[step.key]) {
      step.start = window.DECK_TIMINGS[step.key][0];
      step.end = window.DECK_TIMINGS[step.key][1];
    }
  });

  // Helper to render clickable pill groups inside #A0/backup
  function bRow(items) {
    return `<li>${items
      .map(([lbl, key]) => `<button class="backup-pill" data-bjump="${key}">${lbl}</button>`)
      .join("")}</li>`;
  }

  // 2. Append A0: Interactive Technical Backup Index
  window.DECK_STEPS.push({
    key: "A0/backup",
    slideId: "appendix_index",
    isAppendix: true,
    appendixNum: "A0",
    layout: "prose",
    canvas: false,
    print: false,
    title: "Technical backup (44 curated v22 slides)",
    label: "Backup index",
    links: [
      { label: "← Return to talk", returnToTalk: true, key: "23/conclusion" },
      { label: "Conclusion", key: "23/conclusion" },
      { label: "Start of talk", key: "1" },
    ],
    copy: `
      <div class="backup-grid">
        <div>
          <h3 class="backup-sec-title">1. Measurement &amp; stylized facts</h3>
          <ul class="backup-list">
            ${bRow([["PE welfare proof (A14)", "A14/bk_welfare_terms"], ["Terms of trade (A15)", "A15/v6_terms_of_trade"]])}
            ${bRow([["Data summary (A16)", "A16/be_data_summary"], ["Cargo imputation (A17)", "A17/be_traffic_imputation"], ["Panjiva fit (A18)", "A18/be_assignment_validation"]])}
            ${bRow([["EEZ construction (A19)", "A19/be_eez_construction"], ["UN ideal points (A20)", "A20/be_un_ideal_points"]])}
            ${bRow([["Malacca → Sunda detour (A1)", "A1/ou_cf_geo_demo"], ["Empty backhauls (A21)", "A21/be_empty_backhaul"]])}
            ${bRow([["Supply-gravity PPML (A22)", "A22/be_supply_gravity"]])}
          </ul>

          <h3 class="backup-sec-title">2. Model &amp; mechanism details</h3>
          <ul class="backup-list">
            ${bRow([["Model setup (A2)", "A2/v6_gea_setting"], ["Sourcing & obstacles (A3)", "A3/v6_gea_demand_problem"], ["Recursive routing (A4)", "A4/v6_recursive_routing"]])}
            ${bRow([["Flexible loading (A5)", "A5/v6_gea_supply_loading"], ["Recursive loops (A6)", "A6/v6_gea_supply_assumptions"], ["Fréchet algebra (A26)", "A26/v6_fleet_choice_details"], ["Fleet envelope (A27)", "A27/v6_supply_envelope"]])}
            ${bRow([["Equilibrium def. (A7)", "A7/v6_gea_equilibrium_def"], ["Full map (A24)", "A24/cl_model_map_full"], ["Two gravity systems (A28)", "A28/be_two_gravity"]])}
            ${bRow([["Freight multiplier (A8)", "A8/v6_gea_mechanism_v22"], ["Scope staircase (A30)", "A30/v6_bk_staircase_v22"], ["4-panel intuition (A25)", "A25/v6_bk_simple_spillovers"]])}
            ${bRow([["Welfare proof (A31)", "A31/v6_full_welfare_decomposition"], ["Hat algebra (A29)", "A29/v6_hat_algebra"], ["Households & firms (A23)", "A23/v6_quantitative_setup"]])}
          </ul>
        </div>

        <div>
          <h3 class="backup-sec-title">3. Calibration, solver &amp; Red Sea validation</h3>
          <ul class="backup-list">
            ${bRow([["Taking model to data (A9)", "A9/v6_gea_calibration"], ["Computing counterfactuals (A10)", "A10/v6_gea_computing_cf"]])}
            ${bRow([["Parameter table & Schur–Woodbury solver (A32)", "A32/ou_quant_params"]])}
            ${bRow([["Calibration inputs: baseline traffic & supply (A33)", "A33/v6_calibration_inputs"]])}
            ${bRow([["Red Sea validation: causal design & micro data (A34)", "A34/be_redsea_setup"]])}
            ${bRow([["Red Sea validation summary (4-margin bars, A35)", "A35/v5_validation_summary"]])}
            ${bRow([["Red Sea ACD J-tests & model horse race (A36)", "A36/v6_rs_acd_table_v22"]])}
            ${bRow([["Red Sea common intercept & 2024 deliveries (A37)", "A37/v6_rs_intercept_v22"]])}
          </ul>

          <h3 class="backup-sec-title">4. Global closures &amp; Taiwan counterfactuals</h3>
          <ul class="backup-list">
            ${bRow([["U.S.–China closure map (A11)", "A11/be_geography"], ["Absolute U.S. vs. China (A38)", "A38/be_geography_levels"]])}
            ${bRow([["Exact finite Shapley channel accounting (A39)", "A39/be_channel_method"]])}
            ${bRow([["Chokepoint 4-rung shipping-model ladder table (A40)", "A40/be_chokepoint_ladder"]])}
            ${bRow([["Global chokepoint decomposition (A41)", "A41/be_chokepoint_channels_global"]])}
            ${bRow([["Selective access (A12)", "A12/v6_gea_selective_impl"], ["Blockade map (A13)", "A13/ou_tw_blockade"], ["Class equilibrium (A42)", "A42/ou_tw_implementation"]])}
            ${bRow([["Unconditional Taiwan + Luzon + Mindoro (A43)", "A43/be_taiwan_unconditional_v22"]])}
            ${bRow([["Eight-strait counterblockade spillovers (A44)", "A44/v6_taiwan_spillovers_v22"]])}
          </ul>
        </div>
      </div>
    `,
    bindCopy: (root, st, { goToKey }) => {
      root.querySelectorAll("[data-bjump]").forEach((btn) => {
        btn.onclick = () => goToKey(btn.dataset.bjump);
      });
    },
  });

  // 3. Append all 44 full-fidelity lossless WebP backup slides (A1–A44)
  BACKUP_SLIDES.forEach((b) => {
    const key = `${b.num}/${b.id}`;
    const links = [
      ...(b.rel || []),
      { label: "Backup index", key: "A0/backup" },
      { label: "← Return to talk", returnToTalk: true, key: b.ret },
    ];
    // Deduplicate Backup index if already listed in rel
    const dedup = [];
    const seen = new Set();
    links.forEach((l) => {
      const k = l.returnToTalk ? "__ret__" : l.key;
      if (!seen.has(k)) {
        seen.add(k);
        dedup.push(l);
      }
    });

    window.DECK_STEPS.push({
      key,
      slideId: `app_${b.id}`,
      isAppendix: true,
      appendixNum: b.num,
      layout: "appendix",
      canvas: false,
      print: false,
      title: b.title,
      label: `Backup ${b.num}`,
      links: dedup,
      copy: `
        <img class="appendix-slide-img" data-dark-invert="soft" loading="lazy" src="assets/appendix/${b.file}" alt="${b.title.replace(/"/g, "&quot;")}">
      `,
    });
  });

  if (window.DECK_NOTES) {
    window.DECK_NOTES["A0/backup"] =
      "Technical backup index (44 curated v22 slides). Click any entry to jump straight to that derivation, table, or figure; press B or click 'Return to talk' to jump back to your exact slide in the main talk.";
  }
})();
