/* ==========================================================================
   GEA 2026 Interactive Presentation (v3) — Technical Backup (A0–A47)
   Appends the interactive Technical Backup Index (#A0/backup), all 44 verified
   v22 backup slides (A1–A44), PLUS the 3 interactive v2 deep-dive slides
   (A45 Mechanism S&D, A46 Welfare decomposition, A47 Shapley decomposition)
   so every streamlined slide remains 1 click away during Q&A.
   ========================================================================== */
(function () {
  if (!window.DECK_STEPS) return;

  // All 44 curated v22 backup slides with return targets mapped to v3 (19 slides / 49 clicks)
  const BACKUP_SLIDES = [
    // Section 0: 1-click talk-detail backups (A1–A13)
    { num: "A1",  id: "ou_cf_geo_demo",               file: "A01_ou_cf_geo_demo.webp",               title: "Fact 3a: Constructing sea-route detours",                                  ret: "9/detours-construct", rel: [{ label: "Backup index", key: "A0/backup" }] },
    { num: "A2",  id: "v6_gea_setting",               file: "A02_v6_gea_setting.webp",               title: "Quantitative model: setup",                                                ret: "12/setup",            rel: [{ label: "Households & firms", key: "A23/v6_quantitative_setup" }, { label: "Sourcing & obstacles", key: "A3/v6_gea_demand_problem" }, { label: "Full model map", key: "A24/cl_model_map_full" }] },
    { num: "A3",  id: "v6_gea_demand_problem",        file: "A03_v6_gea_demand_problem.webp",        title: "Importers: sourcing, transport costs, and why routing is hard",            ret: "12/demand",           rel: [{ label: "Recursive routing", key: "A4/v6_recursive_routing" }, { label: "Households & firms", key: "A23/v6_quantitative_setup" }] },
    { num: "A4",  id: "v6_recursive_routing",         file: "A04_v6_recursive_routing.webp",         title: "Cargo demand (step 1): recursive routing",                                 ret: "12/demand",           rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }] },
    { num: "A5",  id: "v6_gea_supply_loading",        file: "A05_v6_gea_supply_loading.webp",        title: "Vessel supply (step 2): flexible within-leg loading",                      ret: "12/supply-gravity",   rel: [{ label: "Recursive loops", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A6",  id: "v6_gea_supply_assumptions",    file: "A06_v6_gea_supply_assumptions.webp",    title: "Vessel supply (step 3): sequential loops and recursive access",            ret: "12/supply-gravity",   rel: [{ label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A7",  id: "v6_gea_equilibrium_def",       file: "A07_v6_gea_equilibrium_def.webp",       title: "Competitive equilibrium",                                                  ret: "12/calibration",      rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }, { label: "Hat algebra", key: "A29/v6_hat_algebra" }] },
    { num: "A8",  id: "v6_gea_mechanism_v22",         file: "A08_v6_gea_mechanism_v22.webp",         title: "Mechanism (2/3): why fixed fleets amplify shocks",                         ret: "11/endog",            rel: [{ label: "Interactive S&D", key: "A45/mechanism_sd" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }] },
    { num: "A9",  id: "v6_gea_calibration",           file: "A09_v6_gea_calibration.webp",           title: "Taking the model to the data",                                             ret: "13/diagnostic",       rel: [{ label: "Parameter table", key: "A32/ou_quant_params" }, { label: "Computing CF", key: "A10/v6_gea_computing_cf" }] },
    { num: "A10", id: "v6_gea_computing_cf",          file: "A10_v6_gea_computing_cf.webp",          title: "Computing counterfactuals",                                                ret: "13/diagnostic",       rel: [{ label: "Hat algebra", key: "A29/v6_hat_algebra" }, { label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A11", id: "be_geography",                 file: "A11_be_geography.webp",                 title: "Impact by area: one geographic disruption at a time",                      ret: "16/global-closures",  rel: [{ label: "Absolute U.S. vs. China", key: "A38/be_geography_levels" }] },
    { num: "A12", id: "v6_gea_selective_impl",        file: "A12_v6_gea_selective_impl.webp",        title: "Implementation: selective cargo access and counterblockades",              ret: "18/taiwan-blockade",  rel: [{ label: "Class equilibrium", key: "A42/ou_tw_implementation" }, { label: "Blockade map", key: "A13/ou_tw_blockade" }] },
    { num: "A13", id: "ou_tw_blockade",               file: "A13_ou_tw_blockade.webp",               title: "Selective disruption: restrict Taiwan, exempt China",                      ret: "18/taiwan-blockade",  rel: [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }] },

    // Section 1: Measurement & stylized facts (A14–A22)
    { num: "A14", id: "bk_welfare_terms",             file: "A14_bk_welfare_terms.webp",             title: "Proof: expenditure envelopes and country aggregation",                     ret: "5/framework",         rel: [{ label: "Terms of trade", key: "A15/v6_terms_of_trade" }, { label: "Decomposition proof", key: "A46/prop2_derivation" }] },
    { num: "A15", id: "v6_terms_of_trade",            file: "A15_v6_terms_of_trade.webp",            title: "Terms of trade: first-order producer-price incidence",                     ret: "5/framework",         rel: [{ label: "PE welfare proof", key: "A14/bk_welfare_terms" }, { label: "Decomposition proof", key: "A46/prop2_derivation" }] },
    { num: "A16", id: "be_data_summary",              file: "A16_be_data_summary.webp",              title: "Registry and schedules: summary statistics",                               ret: "6/flows",             rel: [{ label: "Cargo imputation", key: "A17/be_traffic_imputation" }, { label: "Panjiva fit", key: "A18/be_assignment_validation" }] },
    { num: "A17", id: "be_traffic_imputation",        file: "A17_be_traffic_imputation.webp",        title: "Demand: impute cargo traffic from bilateral trade",                        ret: "6/flows",             rel: [{ label: "Panjiva fit", key: "A18/be_assignment_validation" }, { label: "Data summary", key: "A16/be_data_summary" }] },
    { num: "A18", id: "be_assignment_validation",     file: "A18_be_assignment_validation.webp",     title: "Held-out shipment routes validate the assignment",                         ret: "6/flows",             rel: [{ label: "Cargo imputation", key: "A17/be_traffic_imputation" }] },
    { num: "A19", id: "be_eez_construction",          file: "A19_be_eez_construction.webp",          title: "How much of a route uses other-bloc waters?",                              ret: "8/eez-blocs",         rel: [{ label: "UN ideal points", key: "A20/be_un_ideal_points" }] },
    { num: "A20", id: "be_un_ideal_points",           file: "A20_be_un_ideal_points.webp",           title: "UN ideal points: two voting groups",                                       ret: "8/eez-world",         rel: [{ label: "EEZ construction", key: "A19/be_eez_construction" }] },
    { num: "A21", id: "be_empty_backhaul",            file: "A21_be_empty_backhaul.webp",            title: "Fact 5: Backhaul directions have more unfilled slots",                     ret: "10/loops",            rel: [{ label: "Supply-gravity PPML", key: "A22/be_supply_gravity" }, { label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }] },
    { num: "A22", id: "be_supply_gravity",            file: "A22_be_supply_gravity.webp",            title: "Fact 4: Shipping services follow rotations from hubs",                     ret: "10/loops",            rel: [{ label: "Empty backhauls", key: "A21/be_empty_backhaul" }] },

    // Section 2: Model & mechanism (A23–A31)
    { num: "A23", id: "v6_quantitative_setup",        file: "A23_v6_quantitative_setup.webp",        title: "Quantitative model: households and firms",                                 ret: "12/setup",            rel: [{ label: "Full model map", key: "A24/cl_model_map_full" }, { label: "Equilibrium def.", key: "A7/v6_gea_equilibrium_def" }] },
    { num: "A24", id: "cl_model_map_full",            file: "A24_cl_model_map_full.webp",            title: "Spatial equilibrium plus shipping-market clearing",                        ret: "12/calibration",      rel: [{ label: "Two gravity systems", key: "A28/be_two_gravity" }] },
    { num: "A25", id: "v6_bk_simple_spillovers",      file: "A25_v6_bk_simple_spillovers.webp",      title: "Three-channel transmission on the simple maritime network (Fig. 7)",       ret: "11/endog",            rel: [{ label: "Interactive S&D", key: "A45/mechanism_sd" }, { label: "Decomposition proof", key: "A46/prop2_derivation" }] },
    { num: "A26", id: "v6_fleet_choice_details",      file: "A26_v6_fleet_choice_details.webp",      title: "Multi-stop loop supply: within-leg Fréchet utilization algebra",           ret: "12/supply-gravity",   rel: [{ label: "Fleet envelope", key: "A27/v6_supply_envelope" }, { label: "Empty backhauls", key: "A21/be_empty_backhaul" }] },
    { num: "A27", id: "v6_supply_envelope",           file: "A27_v6_supply_envelope.webp",           title: "The fleet has a first-order envelope too",                                 ret: "12/supply-gravity",   rel: [{ label: "Fréchet algebra", key: "A26/v6_fleet_choice_details" }, { label: "Decomposition proof", key: "A46/prop2_derivation" }] },
    { num: "A28", id: "be_two_gravity",               file: "A28_be_two_gravity.webp",               title: "Equilibrium: two symmetric gravity systems",                               ret: "12/calibration",      rel: [{ label: "Hat algebra", key: "A29/v6_hat_algebra" }, { label: "Equilibrium def.", key: "A7/v6_gea_equilibrium_def" }] },
    { num: "A29", id: "v6_hat_algebra",               file: "A29_v6_hat_algebra.webp",               title: "Counterfactual equilibrium in proportional changes",                       ret: "12/calibration",      rel: [{ label: "Computing CF", key: "A10/v6_gea_computing_cf" }, { label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A30", id: "v6_bk_staircase_v22",          file: "A30_v6_bk_staircase_v22.webp",          title: "Shock scope and supply elasticity staircase (v22)",                        ret: "11/endog",            rel: [{ label: "Interactive S&D", key: "A45/mechanism_sd" }, { label: "Shapley decomp", key: "A47/shapley_interactive" }] },
    { num: "A31", id: "v6_full_welfare_decomposition",file: "A31_v6_full_welfare_decomposition.webp",title: "Tripartite first-order welfare decomposition proof (v22)",                 ret: "13/diagnostic",       rel: [{ label: "Interactive decomp.", key: "A46/prop2_derivation" }, { label: "PE welfare proof", key: "A14/bk_welfare_terms" }] },

    // Section 3: Quantification & Red Sea validation (A32–A37)
    { num: "A32", id: "ou_quant_params",              file: "A32_ou_quant_params.webp",              title: "Counterfactual inputs and parameterization",                               ret: "13/diagnostic",       rel: [{ label: "Calibration inputs", key: "A33/v6_calibration_inputs" }, { label: "Taking model to data", key: "A9/v6_gea_calibration" }] },
    { num: "A33", id: "v6_calibration_inputs",        file: "A33_v6_calibration_inputs.webp",        title: "Calibration: baseline traffic and vessel supply",                          ret: "13/diagnostic",       rel: [{ label: "Parameter table", key: "A32/ou_quant_params" }] },
    { num: "A34", id: "be_redsea_setup",              file: "A34_be_redsea_setup.webp",              title: "Red Sea validation: target withdrawals, test adjustment",                  ret: "14/redsea-vessels",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept", key: "A37/v6_rs_intercept_v22" }] },
    { num: "A35", id: "v5_validation_summary",        file: "A35_v5_validation_summary.webp",        title: "Red Sea validation summary (4-margin bar chart)",                          ret: "15/redsea-summary",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }] },
    { num: "A36", id: "v6_rs_acd_table_v22",          file: "A36_v6_rs_acd_table_v22.webp",          title: "Red Sea validation: model horse race and ACD J-tests (v22)",               ret: "15/redsea-summary",   rel: [{ label: "Common intercept & deliveries", key: "A37/v6_rs_intercept_v22" }, { label: "Validation design", key: "A34/be_redsea_setup" }] },
    { num: "A37", id: "v6_rs_intercept_v22",          file: "A37_v6_rs_intercept_v22.webp",          title: "Red Sea common freight intercept with predetermined 2024 fleet deliveries",ret: "15/redsea-summary",   rel: [{ label: "ACD J-tests (Table 2)", key: "A36/v6_rs_acd_table_v22" }] },

    // Section 4: Global closures & Taiwan counterfactuals (A38–A44)
    { num: "A38", id: "be_geography_levels",          file: "A38_be_geography_levels.webp",          title: "Geographic closures hit different U.S. and China corridors",               ret: "16/global-closures",  rel: [{ label: "U.S.–China closure map", key: "A11/be_geography" }] },
    { num: "A39", id: "be_channel_method",            file: "A39_be_channel_method.webp",            title: "Shapley decomposition of solved counterfactuals",                          ret: "17/route-spread",     rel: [{ label: "Interactive Shapley", key: "A47/shapley_interactive" }, { label: "Global channels", key: "A41/be_chokepoint_channels_global" }] },
    { num: "A40", id: "be_chokepoint_ladder",         file: "A40_be_chokepoint_ladder.webp",         title: "Chokepoint losses across shipping models (4-rung ladder table)",           ret: "17/route-spread",     rel: [{ label: "Interactive Shapley", key: "A47/shapley_interactive" }] },
    { num: "A41", id: "be_chokepoint_channels_global",file: "A41_be_chokepoint_channels_global.webp",title: "Global channel decomposition across major chokepoints (v22)",              ret: "17/route-spread",     rel: [{ label: "Interactive Shapley", key: "A47/shapley_interactive" }, { label: "Shapley method", key: "A39/be_channel_method" }] },
    { num: "A42", id: "ou_tw_implementation",         file: "A42_ou_tw_implementation.webp",         title: "Selective access creates a segmented equilibrium",                         ret: "18/taiwan-blockade",  rel: [{ label: "Selective access", key: "A12/v6_gea_selective_impl" }, { label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }] },
    { num: "A43", id: "be_taiwan_unconditional_v22",  file: "A43_be_taiwan_unconditional_v22.webp",  title: "Multiple disruptions: unconditional Taiwan closures compound",             ret: "18/counterblockade",  rel: [{ label: "8-strait spillovers", key: "A44/v6_taiwan_spillovers_v22" }] },
    { num: "A44", id: "v6_taiwan_spillovers_v22",     file: "A44_v6_taiwan_spillovers_v22.webp",     title: "Eight-strait counterblockade: spatial diversion & third-country spillovers",ret: "18/counterblockade",  rel: [{ label: "Unconditional Taiwan", key: "A43/be_taiwan_unconditional_v22" }] },
  ];

  // 1. Attach subtle BQ backup jump links onto relevant v3 main talk slides
  const MAIN_LINKS = {
    "3/paper-1":            [{ label: "Related literature (A48)", key: "A48/literature" }, { label: "Model setup (A2)", key: "A2/v6_gea_setting" }],
    "3/paper-2":            [{ label: "Related literature (A48)", key: "A48/literature" }, { label: "Model setup (A2)", key: "A2/v6_gea_setting" }],
    "3/paper-3":            [{ label: "Related literature (A48)", key: "A48/literature" }, { label: "Model setup (A2)", key: "A2/v6_gea_setting" }],
    "3/paper":              [{ label: "Related literature (A48)", key: "A48/literature" }, { label: "Model setup (A2)", key: "A2/v6_gea_setting" }],
    "5/framework-setup":    [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "5/framework-exp":      [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "5/framework-eq":       [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "5/framework-endog":    [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "5/framework-tot":      [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "5/framework":          [{ label: "PE welfare proof (A14)", key: "A14/bk_welfare_terms" }, { label: "Terms of trade (A15)", key: "A15/v6_terms_of_trade" }, { label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }],
    "6/rotations":          [{ label: "Data summary (A16)", key: "A16/be_data_summary" }, { label: "Cargo imputation (A17)", key: "A17/be_traffic_imputation" }],
    "6/irina":              [{ label: "Data summary (A16)", key: "A16/be_data_summary" }, { label: "Cargo imputation (A17)", key: "A17/be_traffic_imputation" }],
    "6/flows":              [{ label: "Data summary (A16)", key: "A16/be_data_summary" }, { label: "Cargo imputation (A17)", key: "A17/be_traffic_imputation" }, { label: "Panjiva fit (A18)", key: "A18/be_assignment_validation" }],
    "7/us":                 [{ label: "Panjiva fit (A18)", key: "A18/be_assignment_validation" }, { label: "Cargo imputation (A17)", key: "A17/be_traffic_imputation" }],
    "7/exposure":           [{ label: "Panjiva fit (A18)", key: "A18/be_assignment_validation" }, { label: "Cargo imputation (A17)", key: "A17/be_traffic_imputation" }],
    "8/eez-irina":          [{ label: "EEZ construction (A19)", key: "A19/be_eez_construction" }, { label: "UN ideal points (A20)", key: "A20/be_un_ideal_points" }],
    "8/eez-blocs":          [{ label: "EEZ construction (A19)", key: "A19/be_eez_construction" }, { label: "UN ideal points (A20)", key: "A20/be_un_ideal_points" }],
    "8/eez-world-foreign":  [{ label: "UN ideal points (A20)", key: "A20/be_un_ideal_points" }, { label: "EEZ construction (A19)", key: "A19/be_eez_construction" }],
    "8/eez-world":          [{ label: "UN ideal points (A20)", key: "A20/be_un_ideal_points" }, { label: "EEZ construction (A19)", key: "A19/be_eez_construction" }],
    "9/detours-construct-1":[{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "9/detours-construct":  [{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "9/detours":            [{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "9/detours-malacca":    [{ label: "Malacca → Sunda static (A1)", key: "A1/ou_cf_geo_demo" }],
    "10/loops-direct":      [{ label: "Empty backhauls (A21)", key: "A21/be_empty_backhaul" }, { label: "Supply-gravity PPML (A22)", key: "A22/be_supply_gravity" }],
    "10/loops":             [{ label: "Empty backhauls (A21)", key: "A21/be_empty_backhaul" }, { label: "Supply-gravity PPML (A22)", key: "A22/be_supply_gravity" }],
    "11/exog-base":         [{ label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Freight multiplier (A8)", key: "A8/v6_gea_mechanism_v22" }, { label: "4-panel intuition (A25)", key: "A25/v6_bk_simple_spillovers" }, { label: "Scope staircase (A30)", key: "A30/v6_bk_staircase_v22" }],
    "11/exog":              [{ label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Freight multiplier (A8)", key: "A8/v6_gea_mechanism_v22" }, { label: "4-panel intuition (A25)", key: "A25/v6_bk_simple_spillovers" }, { label: "Scope staircase (A30)", key: "A30/v6_bk_staircase_v22" }],
    "11/endog-base":        [{ label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Freight multiplier (A8)", key: "A8/v6_gea_mechanism_v22" }, { label: "4-panel intuition (A25)", key: "A25/v6_bk_simple_spillovers" }, { label: "Scope staircase (A30)", key: "A30/v6_bk_staircase_v22" }],
    "11/endog":             [{ label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Freight multiplier (A8)", key: "A8/v6_gea_mechanism_v22" }, { label: "4-panel intuition (A25)", key: "A25/v6_bk_simple_spillovers" }, { label: "Scope staircase (A30)", key: "A30/v6_bk_staircase_v22" }],
    "12/setup-1":           [{ label: "Households & firms (A23)", key: "A23/v6_quantitative_setup" }, { label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/setup-2":           [{ label: "Households & firms (A23)", key: "A23/v6_quantitative_setup" }, { label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/setup-3":           [{ label: "Households & firms (A23)", key: "A23/v6_quantitative_setup" }, { label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/setup":             [{ label: "Households & firms (A23)", key: "A23/v6_quantitative_setup" }, { label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/arch-demand":       [{ label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/arch-supply":       [{ label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/arch-clear":        [{ label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/arch":              [{ label: "Full model map (A24)", key: "A24/cl_model_map_full" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }],
    "12/demand-cost":       [{ label: "Sourcing & obstacles (A3)", key: "A3/v6_gea_demand_problem" }, { label: "Recursive routing (A4)", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }],
    "12/demand-access":     [{ label: "Sourcing & obstacles (A3)", key: "A3/v6_gea_demand_problem" }, { label: "Recursive routing (A4)", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }],
    "12/demand":            [{ label: "Sourcing & obstacles (A3)", key: "A3/v6_gea_demand_problem" }, { label: "Recursive routing (A4)", key: "A4/v6_recursive_routing" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }],
    "12/supply-load":       [{ label: "Flexible loading (A5)", key: "A5/v6_gea_supply_loading" }, { label: "Recursive loops (A6)", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra (A26)", key: "A26/v6_fleet_choice_details" }, { label: "Fleet envelope (A27)", key: "A27/v6_supply_envelope" }],
    "12/supply":            [{ label: "Flexible loading (A5)", key: "A5/v6_gea_supply_loading" }, { label: "Recursive loops (A6)", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra (A26)", key: "A26/v6_fleet_choice_details" }, { label: "Fleet envelope (A27)", key: "A27/v6_supply_envelope" }],
    "12/supply-gravity":    [{ label: "Flexible loading (A5)", key: "A5/v6_gea_supply_loading" }, { label: "Recursive loops (A6)", key: "A6/v6_gea_supply_assumptions" }, { label: "Fréchet algebra (A26)", key: "A26/v6_fleet_choice_details" }, { label: "Fleet envelope (A27)", key: "A27/v6_supply_envelope" }],
    "12/clearing":          [{ label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Hat algebra (A29)", key: "A29/v6_hat_algebra" }, { label: "Parameter table (A32)", key: "A32/ou_quant_params" }],
    "12/channels":          [{ label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Hat algebra (A29)", key: "A29/v6_hat_algebra" }, { label: "Parameter table (A32)", key: "A32/ou_quant_params" }],
    "12/calibration":       [{ label: "Equilibrium def. (A7)", key: "A7/v6_gea_equilibrium_def" }, { label: "Two gravity systems (A28)", key: "A28/be_two_gravity" }, { label: "Hat algebra (A29)", key: "A29/v6_hat_algebra" }, { label: "Parameter table (A32)", key: "A32/ou_quant_params" }],
    "13/diag-a":            [{ label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }, { label: "Full proof (A31)", key: "A31/v6_full_welfare_decomposition" }, { label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Calibration (A9)", key: "A9/v6_gea_calibration" }],
    "13/diag-b":            [{ label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }, { label: "Full proof (A31)", key: "A31/v6_full_welfare_decomposition" }, { label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Calibration (A9)", key: "A9/v6_gea_calibration" }],
    "13/diagnostic":        [{ label: "Welfare derivation (A46)", key: "A46/prop2_derivation" }, { label: "Full proof (A31)", key: "A31/v6_full_welfare_decomposition" }, { label: "3-channel S&D (A45)", key: "A45/mechanism_sd" }, { label: "Parameter table (A32)", key: "A32/ou_quant_params" }],
    "14/rs-obs":            [{ label: "Validation design (A34)", key: "A34/be_redsea_setup" }, { label: "Calibration inputs (A33)", key: "A33/v6_calibration_inputs" }],
    "14/redsea-vessels":    [{ label: "Validation design (A34)", key: "A34/be_redsea_setup" }, { label: "Calibration inputs (A33)", key: "A33/v6_calibration_inputs" }],
    "15/rs-sum-1":          [{ label: "Validation design (A34)", key: "A34/be_redsea_setup" }, { label: "ACD J-tests (A36)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept (A37)", key: "A37/v6_rs_intercept_v22" }],
    "15/rs-sum-2":          [{ label: "Validation design (A34)", key: "A34/be_redsea_setup" }, { label: "ACD J-tests (A36)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept (A37)", key: "A37/v6_rs_intercept_v22" }],
    "15/redsea-summary":    [{ label: "Validation design (A34)", key: "A34/be_redsea_setup" }, { label: "ACD J-tests (A36)", key: "A36/v6_rs_acd_table_v22" }, { label: "Common intercept (A37)", key: "A37/v6_rs_intercept_v22" }],
    "16/closures-scatter":  [{ label: "U.S.–China map (A11)", key: "A11/be_geography" }, { label: "Shapley decomp (A47)", key: "A47/shapley_interactive" }, { label: "4-rung ladder (A40)", key: "A40/be_chokepoint_ladder" }],
    "16/global-closures":   [{ label: "U.S.–China map (A11)", key: "A11/be_geography" }, { label: "Shapley decomp (A47)", key: "A47/shapley_interactive" }, { label: "4-rung ladder (A40)", key: "A40/be_chokepoint_ladder" }],
    "17/spread-local":      [{ label: "Shapley decomp (A47)", key: "A47/shapley_interactive" }, { label: "4-rung ladder (A40)", key: "A40/be_chokepoint_ladder" }, { label: "Global channels (A41)", key: "A41/be_chokepoint_channels_global" }],
    "17/spread-shared":     [{ label: "Shapley decomp (A47)", key: "A47/shapley_interactive" }, { label: "4-rung ladder (A40)", key: "A40/be_chokepoint_ladder" }, { label: "Global channels (A41)", key: "A41/be_chokepoint_channels_global" }],
    "17/route-spread":      [{ label: "Shapley decomp (A47)", key: "A47/shapley_interactive" }, { label: "4-rung ladder (A40)", key: "A40/be_chokepoint_ladder" }, { label: "Global channels (A41)", key: "A41/be_chokepoint_channels_global" }],
    "18/tw-direct":         [{ label: "Selective access (A12)", key: "A12/v6_gea_selective_impl" }, { label: "Blockade map (A13)", key: "A13/ou_tw_blockade" }, { label: "Class equilibrium (A42)", key: "A42/ou_tw_implementation" }],
    "18/taiwan-blockade":   [{ label: "Selective access (A12)", key: "A12/v6_gea_selective_impl" }, { label: "Blockade map (A13)", key: "A13/ou_tw_blockade" }, { label: "Class equilibrium (A42)", key: "A42/ou_tw_implementation" }],
    "18/counterblockade-frontier": [{ label: "Unconditional Taiwan (A43)", key: "A43/be_taiwan_unconditional_v22" }, { label: "8-strait spillovers (A44)", key: "A44/v6_taiwan_spillovers_v22" }],
    "18/counterblockade":   [{ label: "Unconditional Taiwan (A43)", key: "A43/be_taiwan_unconditional_v22" }, { label: "8-strait spillovers (A44)", key: "A44/v6_taiwan_spillovers_v22" }],
    "19/conclusion-1":      [{ label: "Technical backup index (A0–A48) →", key: "A0/backup" }],
    "19/conclusion-2":      [{ label: "Technical backup index (A0–A48) →", key: "A0/backup" }],
    "19/conclusion-3":      [{ label: "Technical backup index (A0–A48) →", key: "A0/backup" }],
    "19/conclusion":        [{ label: "Technical backup index (A0–A48) →", key: "A0/backup" }],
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
    title: "Technical backup (48 slides: A1–A44 + 4 interactive deep dives)",
    label: "Backup index",
    links: [
      { label: "← Return to talk", returnToTalk: true, key: "19/conclusion" },
      { label: "Conclusion", key: "19/conclusion" },
      { label: "Start of talk", key: "1" },
    ],
    copy: `
      <div class="backup-grid">
        <div>
          <h3 class="backup-sec-title">0. Interactive deep dives</h3>
          <ul class="backup-list">
            ${bRow([["Related literature (A48)", "A48/literature"], ["3-channel S&D mechanism (A45)", "A45/mechanism_sd"]])}
            ${bRow([["Welfare derivation (A46)", "A46/prop2_derivation"], ["Shapley decomposition (A47)", "A47/shapley_interactive"]])}
          </ul>

          <h3 class="backup-sec-title">1. Measurement &amp; stylized facts</h3>
          <ul class="backup-list">
            ${bRow([["PE welfare proof (A14)", "A14/bk_welfare_terms"], ["Terms of trade (A15)", "A15/v6_terms_of_trade"]])}
            ${bRow([["Data summary (A16)", "A16/be_data_summary"], ["Cargo imputation (A17)", "A17/be_traffic_imputation"], ["Panjiva fit (A18)", "A18/be_assignment_validation"]])}
            ${bRow([["EEZ construction (A19)", "A19/be_eez_construction"], ["UN ideal points (A20)", "A20/be_un_ideal_points"], ["Malacca detour (A1)", "A1/ou_cf_geo_demo"]])}
            ${bRow([["Empty backhauls (A21)", "A21/be_empty_backhaul"], ["Supply-gravity PPML (A22)", "A22/be_supply_gravity"]])}
          </ul>

          <h3 class="backup-sec-title">2. Model &amp; mechanism details</h3>
          <ul class="backup-list">
            ${bRow([["Model setup (A2)", "A2/v6_gea_setting"], ["Households & firms (A23)", "A23/v6_quantitative_setup"], ["Full model map (A24)", "A24/cl_model_map_full"]])}
            ${bRow([["Sourcing & obstacles (A3)", "A3/v6_gea_demand_problem"], ["Recursive routing (A4)", "A4/v6_recursive_routing"]])}
            ${bRow([["Flexible loading (A5)", "A5/v6_gea_supply_loading"], ["Recursive loops (A6)", "A6/v6_gea_supply_assumptions"], ["Fréchet algebra (A26)", "A26/v6_fleet_choice_details"], ["Fleet envelope (A27)", "A27/v6_supply_envelope"]])}
            ${bRow([["Equilibrium def. (A7)", "A7/v6_gea_equilibrium_def"], ["Two gravity systems (A28)", "A28/be_two_gravity"], ["Hat algebra (A29)", "A29/v6_hat_algebra"]])}
            ${bRow([["Freight multiplier (A8)", "A8/v6_gea_mechanism_v22"], ["Scope staircase (A30)", "A30/v6_bk_staircase_v22"], ["4-panel intuition (A25)", "A25/v6_bk_simple_spillovers"], ["Welfare proof (A31)", "A31/v6_full_welfare_decomposition"]])}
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
            ${bRow([["Exact finite Shapley channel accounting (A39)", "A39/be_channel_method"], ["Global channels (A41)", "A41/be_chokepoint_channels_global"]])}
            ${bRow([["Chokepoint 4-rung shipping-model ladder table (A40)", "A40/be_chokepoint_ladder"]])}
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

  // 4. Append the 4 interactive deep-dive backups (A45–A48) streamlined out of the main v3 talk
  const EXTRA_RETS = {
    "A45/mechanism_sd":        { ret: "11/endog",        rel: [{ label: "Welfare derivation", key: "A46/prop2_derivation" }, { label: "Scope staircase", key: "A30/v6_bk_staircase_v22" }] },
    "A46/prop2_derivation":    { ret: "13/diagnostic",   rel: [{ label: "3-channel S&D", key: "A45/mechanism_sd" }, { label: "Full welfare proof", key: "A31/v6_full_welfare_decomposition" }] },
    "A47/shapley_interactive": { ret: "17/route-spread", rel: [{ label: "Shapley method", key: "A39/be_channel_method" }, { label: "4-rung ladder", key: "A40/be_chokepoint_ladder" }] },
    "A48/literature":          { ret: "3/paper",         rel: [{ label: "Model setup", key: "A2/v6_gea_setting" }] },
  };
  (window.V3_INTERACTIVE_BACKUPS || []).forEach((bStep) => {
    const meta = EXTRA_RETS[bStep.key] || { ret: "19/conclusion", rel: [] };
    bStep.links = [
      ...meta.rel,
      { label: "Backup index", key: "A0/backup" },
      { label: "← Return to talk", returnToTalk: true, key: meta.ret },
    ];
    window.DECK_STEPS.push(bStep);
  });

  if (window.DECK_NOTES) {
    window.DECK_NOTES["A0/backup"] =
      "Technical backup index (48 slides: A1–A44 v22 backups + A45–A48 interactive Literature, Mechanism S&D, Welfare derivation, and Shapley decomposition). Click any entry to jump straight there; press B or 'Return to talk' to come right back.";
  }
})();
