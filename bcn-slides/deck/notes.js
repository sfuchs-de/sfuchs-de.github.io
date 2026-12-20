/* ==========================================================================
   Barcelona V27 Interactive Seminar — Timed Speaker Notes (N / P Presenter)
   ========================================================================== */
window.DECK_NOTES = {
  "1/title": [
    "- Welcome and thank you. Joint work with Treb Allen, Sharat Ganapati, Rocio Madera, Alberto Graziano, and Judit Montoriol-Garriga.",
    "- Standard FRB Atlanta & CaixaBank disclaimer applies.",
    "*Transition → Let me start with the broader question behind the paper.*",
  ].join("\n"),

  "2/motivation-1": "- Open with classic local shocks in urban/trade economics — trade competition, plant openings, infrastructure, and urban tourism booms.\n*Next click → Highlight how commuting and shopping networks separate who gains from who pays.*",
  "2/motivation-2": "- Income follows workplace and business ownership links; living costs follow shopping links.\n*Next click → Pose our central empirical question.*",
  "2/motivation": [
    "- Local economic shocks — trade, plant openings, infrastructure, or a tourism boom — rarely stay inside the neighborhood where they land.",
    "- Residents earn income where they work and own businesses, and pay higher living costs where they shop.",
    "- Our central question: how do we recover welfare across every neighborhood directly from observed bilateral spending data?",
    "*Transition → Barcelona gives us a vivid, high-stakes laboratory for this question.*",
  ].join("\n"),

  "3/scale": [
    "- Tourism is €10.4B (16.0M visitors, 12.8% of Barcelona GVA), yet 59% saw Barcelona nearing its tourism limit in 2018 (up from 41% in 2007).",
    "- Housing gets the headlines, but leases turn over slowly (~10% per quarter ≈ 3–4% of households), whereas tourist spending surges +41–55% from January to July!",
    "- Meanwhile non-housing is 68% of spending and 91.5% of local service purchases cross tracts — setting up our complementary short-run basket channel.",
    "*Transition → How do economists usually tackle this, and what does our hybrid approach add?*",
  ].join("\n"),

  "4/bridge-1": "- Pure reduced-form regressions offer transparent causal identification, but spatial spillovers violate SUTVA and leave no welfare mapping.\n*Next click → Contrast with full structural QSMs.*",
  "4/bridge-2": "- Quantitative spatial models close the full equilibrium for counterfactuals, but results inherit functional-form and closure assumptions.\n*Next click → Position our hybrid sufficient-statistics bridge.*",
  "4/bridge": [
    "- Pure reduced-form regressions are transparent, but spatial spillovers violate SUTVA and leave us without a welfare mapping.",
    "- Full quantitative spatial models deliver welfare and counterfactuals, but inherit global functional-form and closure assumptions.",
    "- We sit right in the middle: theory-designed bilateral regressions recover network income and spending responses, and two envelopes turn them into local welfare.",
    "*Transition → Here is the three-part roadmap of the paper.*",
  ].join("\n"),

  "5/paper-1": "- Step 1 of overview: our five-step sufficient-statistics framework mapping nominal bilateral spending to local welfare without unit prices.\n*Next click → Introduce the Barcelona microdata.*",
  "5/paper-2": "- Step 2 of overview: 3.26M CaixaBank bilateral flows, INE commuting, 16 tourist origin groups, and the 20-area municipal survey.\n*Next click → Preview our headline welfare, survey, QSM, and tax results.*",
  "5/paper": [
    "- Preview the headline result early: July tourism raises mean resident welfare by +1.73 log points (+4.74 income minus 3.02 living costs), positive in 98.5% of tracts.",
    "- Omitting urban networks completely inverts the spatial map (r = −0.61), and independent municipal survey opposition tracks salient living costs at r = +0.84.",
    "*Transition → Let's build the five-step sufficient-statistics framework from first principles.*",
  ].join("\n"),

  "6/agenda-theory": "- Road-map checkpoint: Part I builds the sufficient-statistics framework from one-location intuition through all five steps and the spatial covariance decomposition.\n*Transition → Let's begin with a single neighborhood.*",
  "7/pivot-1": "- Start with two residents sharing the exact same initial income and basket (c_0, m_0) before the tourist price shock hits.\n*Next click → Rotate both budgets around their exposure pivots.*",
  "7/pivot": [
    "- Live simulator: drag h_A or Δp if asked! Resident A owns a large share of local factors so the budget line pivots above their initial consumption — A gains.",
    "- Resident B shares the exact same initial income and consumption basket, but has low local-factor claims — B's pivot lies below, so B loses.",
    "- By the envelope theorem, first-order EV is purely (h_n Q_0 − c_{n0}) dp; substitution adds a nonnegative second-order convex gain.",
    "*Transition → Summing this exact equation across city residents yields our aggregate sign condition.*",
  ].join("\n"),

  "8/aggregate-sign": [
    "- Walk through the 10-second A vs. B numerical example: same initial income (100), same basket (40), opposite welfare effects (+20 vs. −10) because A holds 80% of local payroll and B holds 20%.",
    "- Among residents, higher prices only redistribute — the city gains +10 because tourists buy 20 units and pay +10 more.",
    "- In an open city with factor leakage (1 − χ^m), residents gain on aggregate iff the tourist export share δ exceeds nonresident factor leakage (1 − χ^m).",
    "*Transition → Now let's generalize from one location to N connected neighborhoods in five steps.*",
  ].join("\n"),

  "9/step1-1": "- Extend from one location to N connected neighborhoods: residents maximize utility across local services and the outside good subject to factor income v_n.\n*Next click → Apply the envelope theorem (Lemma 2.1).*",
  "9/step1": [
    "- Step 1 is Spatial Shephard's lemma: welfare equals nominal income growth minus initial-basket-weighted price growth.",
    "- No CES assumption is needed — shopping and workplace reallocations are second order (Deaton & Muellbauer 1980; Fally 2022).",
    "- The single empirical obstacle: card data report nominal sales ŷ = p̂ + q̂, not producer prices p̂.",
    "*Transition → Step 2 resolves the missing-price problem using the producer envelope.*",
  ].join("\n"),

  "10/step2-1": "- Local factors (labor, business capital, commercial space) are predetermined before the seasonal shock; traded inputs adjust at fixed outside price 1.\n*Next click → Apply Hotelling's lemma to identify producer prices.*",
  "10/step2": [
    "- In the short run, local factors (labor, business capital, commercial space) are predetermined while traded inputs adjust at fixed outside price 1.",
    "- By Hotelling's lemma, marginal output just pays for marginal inputs (p F_z = 1), so dG_i = Q_i^0 dp_i = y_i^0 p̂_i.",
    "- Therefore the marginal price share κ_i^S = dG_i / dy_i = 1/(1 + ε_i^S) identifies producer prices from nominal sales and factor income without unit price data.",
    "*Transition → Let's visualize how supply elasticity governs this split.*",
  ].join("\n"),

  "11/supply-sim": [
    "- Click 'Elastic (κ=0.2 · €10/€50)' vs. 'Inelastic (κ=0.8 · €40/€50)', or click any of Barcelona's 5 sectors on the right to snap the supply curve live!",
    "- If payroll gets €40 of €50 extra sales, prices rose about 40%; in Barcelona, retail trade is elastic (κ = 0.43, ε = 1.30) while hospitality (0.62) and transport (0.81) pass most marginal revenue into local prices and factor income.",
    "*Transition → Next, Step 3 traces how a tourist shock percolates through commuting and shopping networks.*",
  ].join("\n"),

  "12/percolation-0": "- Round h = 0: €100 of tourist spending lands directly at commercial destination i.\n*Next click → Turn on the full commuting-and-shopping feedback loop (I − M)^{-1} and toggle the Center–Periphery €50 walkthrough.*",
  "12/percolation": [
    "- Default view shows Barcelona's exact loop (ρ(M) = 0.245 → €1 direct sales yields €1.32 total); click 'Center–Periphery (€50)' to step through the 2-location numerical example (Periphery gets €32.4 income and €12.9 sales despite ZERO tourists!).",
    "- Click h = 0 → 1 → 2 → Full in either view to show why tourism shocks reach tracts that tourists never visit.",
    "*Transition → Step 4 embeds these observable exposures inside one bilateral spending regression.*",
  ].join("\n"),

  "13/step4-1": "- Exact spending identity plus Assumption 2.1 (local shopping gravity — nesting CES, HSA, and Fally 2022 + Engel cancellation).\n*Next click → Show basket add-back and SUTVA resolution.*",
  "13/step4": [
    "- Under local shopping gravity (common first-order destination tilt Δ_it^D across origins, nesting CES, HSA, and Fally 2022 + Engel cancellation), bilateral spending separates origin income from destination price switching.",
    "- Adding back origin n's initial basket recovers v̂_nt relative to the fixed-price outside good, and market clearing recovers destination sales ŷ_it.",
    "*Transition → One piece remains: month fixed effects absorb any citywide common shift c_t.*",
  ].join("\n"),

  "14/step5": [
    "- Step 5 restores c_t uniquely from open-city factor balance: total resident income growth must equal total local factor payments received by residents.",
    "- Because ϑ < 1, c_t = −ψ_t / (1 − ϑ) is closed-form — and testing H_0: c_t = 0 gives a direct overidentification check on the bilateral regression!",
    "*Transition → Before turning to Barcelona data, Eq. (2.16) gives a sharp geometric intuition for why spatial structure drives aggregate gains.*",
  ].join("\n"),

  "15/spatial-cov": [
    "- Toggle between Barcelona (integrated commuting + separated shopping), an isolated resort (outside ownership leakage), and a non-working core.",
    "- In 2018 Barcelona, residents hold ~96% of local factor claims uniformly across destinations, while price spikes hit tourist hubs where residents shop less — that negative shopping covariance delivers +0.59 lp (35%) of the aggregate gain!",
    "*Transition → Now let's take this framework to high-resolution Barcelona microdata.*",
  ].join("\n"),

  "16/agenda-data": "- Road-map checkpoint: Part II introduces our Barcelona microdata and two core stylized facts.\n*Transition → Here are the five linked spatial datasets.*",
  "17/data": [
    "- Walk through the five linked datasets: 3.26M CaixaBank bilateral flows across 1,050 × 1,049 tracts over 22 months (2018–2019 excl. August), INE commuting, EPF/Idescat IO accounts, independent CaixaBank/INE income validation, Idealista/Incasòl housing, and the 20-area municipal survey.",
    "*Transition → Two stylized facts motivate the network design.*",
  ].join("\n"),

  "18/fact1": [
    "- Toggle between (1) Origins & Seasonal Timing and (2) the Landmark Tourist Density Map (EUR/m² around Sagrada Família, La Rambla, Casa Batlló, Maremagnum).",
    "- Top 10% of tracts receive 82% of tourist purchases; median tract surges +47% Jan–Jul, with French & US visitors peaking in summer while domestic Spanish spending falls in August.",
    "*Transition → Fact 2 contrasts where residents work versus where they shop.*",
  ].join("\n"),

  "19/fact2": [
    "- Only 8.5% of local service purchases occur in the home tract, yet ~80% of local shopping and earnings lie within 20 minutes of home.",
    "- Toggle live between (1) Les Corts (outer residential tract) and (2) Sant Pere (historic central neighborhood) to compare workplace commuting versus card shopping!",
    "*Transition → Let's turn to the three empirical challenges and our bilateral spending estimates.*",
  ].join("\n"),

  "20/agenda-emp": "- Road-map checkpoint: Part III presents our three empirical challenges, shift-share identification, bilateral estimates, price-share recovery, 1,051-tract maps, and survey validation.\n*Transition → Let's start with the three empirical challenges.*",
  "21/id-1": "- Frame Step 4 around three challenges: (1) card spending mixes income & price without unit prices, (2) cross-tract spillovers break SUTVA, (3) endogenous local events draw tourists and residents together → solved via leave-out shift-share B_{it}.\n*Next click → Explain why Borusyak–Hull recentering must be propagated through (I − M)^{-1}.*",
  "21/id": [
    "- Leave-out shift-share B_{it} interacts 2017 destination shares (excluding the matching calendar month) with aggregate origin-country inflows outside tract i.",
    "- Key methodological point: in a spatial network, Borusyak–Hull recentering must propagate predictable seasonality through (I − M)^{-1}; direct recentering alone misses M(I−M)^{-1} E[d_t].",
    "*Transition → Table 1 shows what happens when we move from raw OLS to our full network specification.*",
  ].join("\n"),

  "22/reg-1": "- Column (1) raw OLS on realized tourism gives +0.100*** on destination spending — pure positive local demand confounding.\n*Next click → Add our shift-share index and Borusyak–Hull controls (Column 2).*",
  "22/reg-2": "- Column (2) flips destination spending cleanly negative (−0.149***), but omitting networks leaves origin income completely flat (−0.004).\n*Next click → Add full (I − M)^{-1} network exposures (Column 3).*",
  "22/reg-3": "- Column (3) reveals a large positive network income slope (+1.314**) alongside destination substitution (−0.431***).\n*Next click → Include both direct and network exposures jointly (Column 4, baseline).*",
  "22/reg": [
    "- Step through Columns (1) to (4): raw OLS on realized tourism gives +0.100*** on destination spending — pure positive demand confounding!",
    "- Moving to our shift-share + Borusyak–Hull controls flips the destination margin cleanly negative (a_D = −0.120***, b_D = −0.307***): residents switch AWAY from pricier tourist hubs.",
    "- Meanwhile the origin network income slope jumps to b_v = +1.218** (0.574) — omitted in Col (2)!",
    "*Transition → Two validation checks confirm these bilateral slopes.*",
  ].join("\n"),

  "23/validation": [
    "- Right: both b_v and b_D stabilize cleanly by Neumann round h = 2 (matching ρ(M) = 0.245).",
    "- Left table: independent CaixaBank monthly bank income and annual INE net household income regress on recovered v̂_nt with slopes statistically indistinguishable from 1 (p = 0.73–0.97).",
    "*Transition → Next, Step 2 matches recovered income to sales across 5 activity groups to identify supply elasticities.*",
  ].join("\n"),

  "24/kappa": [
    "- Press keys 1, 2, 3 to toggle live between Price Shares κ_g^S, Implied Supply Elasticities ε_g^S, and the 1,051-tract dominant-sector map!",
    "- All five price shares lie cleanly inside (0,1): retail trade is most elastic (0.434, ε = 1.30), while hospitality (0.625), other services (0.633), and transport (0.811) are capacity-constrained.",
    "*Transition → Now Step 5 closes the citywide level and tests H_0: c_t = 0.*",
  ].join("\n"),

  "25/anchor": [
    "- Point to the crossing-lines plot on the right: raising c by 1 lifts resident income +1.00 (blue) and local factor payments +0.32 (amber).",
    "- At c = 0, card-implied income (4.96) already matches factor payments (4.81) within ψ = 0.15 pp (p = 0.929) — a clean overidentification pass! Lines cross at ĉ = −0.22 (income 4.74, welfare 1.73, fixed-κ SE cut 20× from 1.85 to 0.09).",
    "*Transition → Let's look at the 1,051-tract Barcelona welfare atlas.*",
  ].join("\n"),

  "26/map-income": "- First layer: resident income rises +4.74 log points (€78/mo) on average, led by central and south-central commuting hubs.\n*Next click → Switch the 1,051-tract atlas to living costs.*",
  "26/map-cost": "- Second layer: living costs rise +3.02 log points (€50/mo), concentrated sharply near the historic tourist core (5× steeper in Barri Gòtic than Trinitat Vella).\n*Next click → Net income minus living costs to reveal resident welfare.*",
  "26/map-welfare": [
    "- Hover ANY of the 1,051 Barcelona tracts live to show its exact Barri, District, income, living cost, welfare, and naive reversal! Press 1–4 to switch layers.",
    "- Mean July gain is +1.73 lp [0.05, 3.67] (€27/mo): +4.74 income minus 3.02 living costs, positive in 98.5% of tracts.",
    "- Highlight A (el Barri Gòtic: 13.23 − 8.73 = +4.50 lp) vs. B (la Trinitat Vella: 3.46 − 1.76 = +1.69 lp).",
    "- Click 4 (Naive Reversal): dropping networks flattens income and inverts the entire map (r = −0.61), flipping Barri Gòtic to −4.21 lp!",
    "*Transition → The histograms quantify how much later network rounds add.*",
  ].join("\n"),

  "26/map-naive": "- Fourth layer (Col. 2 naive reversal): dropping networks flattens income (SD 0.04 vs. 1.95 lp), inverting spatial incidence (r = −0.61) and flipping Barri Gòtic from +4.50 to −4.21 lp!\n*Transition → Let's inspect the full population-weighted distributions.*",
  "27/networks-hist": [
    "- Subsequent earning and spending rounds raise income far more than costs (3.47 → 4.74 vs. 2.76 → 3.02), more than doubling mean welfare from 0.71 to 1.73 lp (median 0.49 → 1.45) and raising gaining tracts from 81.4% to 98.5%.",
    "*Transition → How are these gains distributed across richer versus poorer residential tracts?*",
  ].join("\n"),

  "28/deciles": [
    "- Toggle between percent gains (progressive: D1 +2.07 lp vs. D10 +1.39 lp), euros per month (€18 vs. €40), and preview the equal-rebate 35% tourist tax (+2.56 lp D1 vs. +0.23 lp D10).",
    "*Transition → Now the big external-validation puzzle: if 98.5% of tracts gain, why do central hubs oppose tourism most strongly?*",
  ].join("\n"),

  "29/survey": [
    "- Hover any of the 20 municipal survey areas (never used in estimation!). Opposition ranges from 6.7% in Sant Andreu to 54.8% in el Barri Gòtic.",
    "- Tab 1: living-cost growth tracks opposition at r = +0.84 (77% of variance with asking rents), suggesting short-run non-housing basket costs matter alongside housing.",
    "- Press 2 (Welfare Flip): networks reverse the welfare–opposition correlation from −0.82 (naive) to +0.82 (full network) — local prices hit immediately at home, whereas commuting gains spread across neighborhoods!",
    "*Transition → Part IV relaxes our short-run assumptions: amenities, housing, workplace mobility, finite shocks, and the calibrated QSM.*",
  ].join("\n"),

  "30/agenda-ext": "- Road-map checkpoint: Part IV tests amenities, housing, workplace mobility, the calibrated QSM, Proposition 5.1 GE Le Chatelier bounds, and Monte Carlo convergence.\n*Transition → First, non-pecuniary amenities and workplace mobility.*",
  "31/amenities": [
    "- Shopping switching matches producer prices (1.73 lp) at σ ≈ 2.6; lower short-run σ = 2.0 implies net crowding (−0.58 lp), while higher gravity σ = 3.5–8.2 implies net amenity gains (2.58–4.01 lp).",
    "- Allowing Fréchet workplace mobility reduces untaxed tourism gains monotonically (2.10 → 2.02 → 1.82 lp) as labor reallocation compresses core price spikes.",
    "*Transition → What about short-run housing rents and asking prices?*",
  ].join("\n"),

  "32/housing": [
    "- New registered rents respond significantly to workplace earnings exposure (+2.037**), while unexpected tourist shocks capitalize into asking house prices (+0.068**) and reduce new contracts 3 quarters later (−0.528***).",
    "- Because only ~10% of leases reset per quarter, within-year incumbent rent adjustment stays below 0.01 lp.",
    "*Transition → Next, we solve a full calibrated QSM on the exact same 2018 accounts without targeting our bilateral slopes.*",
  ].join("\n"),

  "33/qsm": [
    "- Empirical and nonlinear QSM tract welfare line up along the 45° line at r = 0.988 (fixed) and r = 0.977 (Fréchet mobile, ε = 3.3).",
    "- Empirical mean (1.73 lp) sits neatly between first-order QSM (1.43 / 1.30) and nonlinear QSM (2.30 / 2.06).",
    "*Transition → Proposition 5.1 explains mathematically why our first-order sufficient statistic tracks the full nonlinear QSM so tightly.*",
  ].join("\n"),

  "34/prop51": [
    "- Live simulator: slide σ and ε! In partial equilibrium, second-order substitution bias grows linearly and looks unbounded.",
    "- In general equilibrium, the same household flexibility compresses price and wage spikes via GE Le Chatelier, creating an exact hump curve capped uniformly at 1/8 Δz' J_0^+ Δz — completely independent of (σ, ε)!",
    "- On Barcelona data, workplace switching is capped below 0.0185 pp (actual 0.0170) and shopping below 0.1435 pp (actual 0.1384). And Part (c) explains why mobility lowers untaxed gains (2.10 → 2.02 → 1.82) while raising tourist-tax gains.",
    "*Transition → Proposition 5.1(b) also shows asymptotic consistency across non-CES and mobile-labor worlds.*",
  ].join("\n"),

  "35/mc": [
    "- Across 7 non-CES, Translog, HSA, and mobile-labor economies, nonparametric SUTVA errors vanish monotonically as city size grows (N = 30 → 80 → 160), while misspecified parametric CES QSM bias stays O(1) and actually worsens under HSA (0.040 → 0.065).",
    "*Transition → Finally, Part V combines our sufficient statistics and validated QSM to evaluate optimal tourist taxation.*",
  ].join("\n"),

  "36/agenda-tax": "- Road-map checkpoint: Part V evaluates optimal tourist taxation using both our empirical sufficient statistics and the validated nonlinear QSM.\n*Transition → Let's derive the spatial Ramsey formula.*",
  "37/ramsey": [
    "- Hover any term of Eq. (6.1) to link it to the waterfall: +24.3 pp markup ('tourists are not residents, so the city prices to them like a monopolist'), −13.8 pp local earnings offset, and +24.7 pp other destinations (taxed visitors switch within Barcelona and keep paying tax & supporting jobs) = 35.3% optimal rate!",
    "- That is more than four times Barcelona's 8.2% reform stay fee on a €180 room.",
    "*Transition → Does Barcelona need complex neighborhood-specific tax rates, or is a uniform tax enough?*",
  ].join("\n"),

  "38/tax-results": [
    "- Toggle between Empirical vs. QSM maps (r = 0.90) and Global Stay Taxes (on a €180 double room, Barcelona's stay tax rose from 1.2% in 2018–19 to 8.2% under the reform — a benchmark for the model's broader ~35% tax on all tourist purchases).",
    "- With equal transfers to residents, a uniform ~35% tax captures 99.5% of the place-specific gain (+1.14%–1.17% of initial income, two-thirds of the seasonal gain itself).",
    "- Confirming Proposition 5.1(c), mobile workplaces flatten supply and raise resident tax gains from 1.14% to 1.17%.",
    "*Transition → Let me wrap up with three takeaways.*",
  ].join("\n"),

  "39/conclusion": [
    "- Recap the three contributions: (1) portable two-envelope + network-regression method (with open-source urbanwelfare R/Stata package), (2) +1.73 lp Barcelona incidence with 98.5% of tracts gaining and survey validation tracking living costs, (3) GE Le Chatelier bounds uniting sufficient statistics with the QSM and optimal 35% uniform tourist taxation.",
    "- Thank you — happy to take questions and jump to any of the 37 linked technical backup slides (press B)!",
  ].join("\n"),
};
