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
  "2/motivation-2": "- Residents earn income and shop in different locations; the same shock raises both earnings and living costs, while card data report nominal flows, not unit prices.\n*Next click → Pose our central empirical question.*",
  "2/motivation": [
    "- Local economic shocks — trade, plant openings, infrastructure, or a tourism boom — rarely stay inside the neighborhood where they land.",
    "- Residents earn income where they work and own businesses, and pay higher living costs where they shop.",
    "- Our question: how can we recover resident welfare across every neighborhood directly from observed spending responses?",
    "*Transition → Barcelona gives us a vivid, high-stakes laboratory for this question.*",
  ].join("\n"),

  "3/scale": [
    "- Tourism is €10.4B (16.0M visitors, 12.8% of Barcelona GVA), yet 59% saw Barcelona nearing its limit in 2018 (up from 41% in 2007).",
    "- Housing gets the headlines, but leases turn over slowly (~10% per quarter), whereas tourist spending surges +41–55% from January to July.",
    "- Meanwhile non-housing is 68% of spending and 91.5% of local service purchases cross tracts — setting up our short-run basket channel.",
    "*Transition → How do economists usually measure urban welfare, and what does our hybrid approach add?*",
  ].join("\n"),

  "4/bridge-1": "- Regression-based frameworks give transparent causal responses, but have no direct welfare mapping and spatial spillovers violate SUTVA.\n*Next click → Contrast with model-based frameworks.*",
  "4/bridge-2": "- Quantitative spatial models capture network feedback and welfare, but rely on global functional forms and equilibrium closure.\n*Next click → Introduce our hybrid approach.*",
  "4/bridge": [
    "- Pure reduced-form regressions are transparent, but spatial spillovers violate SUTVA and leave us without a welfare mapping.",
    "- Full quantitative spatial models deliver welfare and network feedback, but rely on global functional forms and equilibrium closure.",
    "- This paper takes a hybrid approach: estimate network responses with regressions, and use envelopes to recover welfare.",
    "*Transition → Here is the three-part roadmap of the paper.*",
  ].join("\n"),

  "5/paper-1": "- Theory in three steps matching our roadmap bar: consumer envelope, producer envelope, and market equilibrium + network percolation.\n*Next click → Introduce the Barcelona microdata.*",
  "5/paper-2": "- Data: 3.26M CaixaBank bilateral flows across 1,050 × 1,049 tracts, bank income, INE commuting, and tourist-origin shifts.\n*Next click → Preview our headline welfare, QSM, and optimal tax findings.*",
  "5/paper": [
    "- Preview the headline result early: July tourism raises mean resident welfare by +1.73 log points (+4.74 income minus 3.02 living costs), positive in 98.5% of tracts.",
    "- Independent municipal survey opposition tracks living costs at r = +0.84; QSM matches tract incidence at r = 0.988; optimal uniform 35% tax raises welfare 1.14–1.17%.",
    "*Transition → Let's walk through the three theoretical results from spending to welfare.*",
  ].join("\n"),

  "6/agenda-theory": "- Road-map checkpoint: Part I builds the three-step framework — consumer envelope, producer envelope, network percolation, spending recovery, and spatial covariance.\n*Transition → Let's start with Step 1: valuing welfare.*",

  "7/step1-1": "- Introduce the three-step roadmap across the top: (1) Value welfare, (2) Recover prices, (3) Recover responses. Start from resident n's expenditure minimization problem.\n*Next click → Apply the consumer envelope theorem.*",
  "7/step1": [
    "- Step 1 (Consumer envelope): to first order, equivalent variation equals nominal income growth minus initial-basket-weighted price growth.",
    "- No CES assumption is needed — shopping and workplace reallocations are second order (Deaton & Muellbauer 1980).",
    "- The obstacle: administrative card data report nominal flows, not unit prices.",
    "*Transition → A quick budget-rotation picture shows immediately who gains and who loses.*",
  ].join("\n"),

  "8/pivot-1": "- Start with two residents sharing the exact same initial income and consumption basket (c_0, m_0), but holding different shares h_n of local-factor income.\n*Next click → Rotate both budgets around their red exposure pivots.*",
  "8/pivot": [
    "- Live simulator: drag h_A or Δp if asked! Resident A holds a large share of local factors, so the budget pivots above initial consumption — A gains.",
    "- Resident B shares the exact same initial income and basket, but has low local-factor claims — B's pivot lies below, so B loses.",
    "- First-order EV is purely (h_n Q_0 − c_{n0}) dp; substitution adds a nonnegative second-order convex gain locally.",
    "*Transition → Now Step 2 solves the missing-price problem using producer optimization.*",
  ].join("\n"),

  "9/step2-1": "- Visit 2 of the theory bar: local labor L_i is predetermined before the seasonal shock, while flexible traded inputs z_i adjust at fixed outside price 1.\n*Next click → Apply the producer envelope.*",
  "9/step2-2": "- Because p_i^0 F_{z,i} = 1, extra output just pays for extra traded inputs; higher prices raise local factor income by y_i^0 p̂_i.\n*Next click → Define the price share κ_i^S.*",
  "9/step2": [
    "- By the producer envelope (Jones 1971; Gandhi, Navarro & Rivers 2020), extra output just pays for traded inputs while higher prices raise local factor income: dG_i = y_i^0 p̂_i.",
    "- Therefore κ_i^S = dG_i / dy_i identifies producer prices directly from nominal sales and factor income, without any unit price data.",
    "*Transition → Let's see how supply elasticity governs this split visually.*",
  ].join("\n"),

  "10/supply-sim": [
    "- Default side-by-side view compares 'More elastic supply' (left: big quantity response, small green Payroll ΔG, big amber Purchased inputs Δz) against 'Less elastic supply' (right: big price jump, big green Payroll ΔG, small amber Δz) under the exact same demand shift.",
    "- Drag the Demand shift slider live, or click '2. Barcelona Sectors' to snap between Barcelona's 5 estimated sectors (retail trade κ = 0.43 vs. hospitality 0.63 and transport 0.81).",
    "*Transition → Now Step 3 connects income and spending through market clearing and network percolation.*",
  ].join("\n"),

  "11/step3-1": "- Visit 3 of the theory bar: start from destination market clearing dy_i = Σ dE^R_{ni} + dE^T_i.\n*Next click → Build baseline link exposures from Γ_v and Ω^v.*",
  "11/step3-2": "- Trace d through earning links Γ_v to first-round income exposure, then through shopping links Ω^v to M d, with M = Ω^v Γ_v.\n*Next click → Sum all rounds with ρ(M) < 1.*",
  "11/step3": [
    "- Because ρ(M) < 1 (outside purchases and nonresidents drain each round), summing all rounds gives observable exposures F^y = (I − M)^{-1} d and F^v = Γ_v F^y.",
    "- Crucial distinction: these are baseline exposures, not equilibrium counterfactuals — equilibrium also changes substitution and factor returns.",
    "*Transition → Let's watch €100 of tourist spending percolate through the two networks.*",
  ].join("\n"),

  "12/percolation-0": "- Panel (a) highlights initial tourist purchases arriving at destination hex i, before commuting and shopping links carry demand across the city.\n*Next click → Light up Panels (b) and (c) to trace income receipts and resident re-spending.*",
  "12/percolation": [
    "- Default 3-panel Hex-City Trace matches the Beamer diagram step-for-step: (a) Tourist purchases at i, (b) Sales become income for resident n + leakage to Outside city, (c) Resident spending feeds back to destination j + outside purchases.",
    "- Toggle '2. Barcelona (ρ=0.245)' to animate the real July–Jan percolation wave across all 1,051 Barcelona tracts (click any bar on the right to step Direct → Round 1 Income → Round 2 Re-spending → Full), or '3. Center–Periphery (€50)' for the numerical example.",
    "*Transition → Finally, visit 4 shows how bilateral spending responses complete the welfare calculation.*",
  ].join("\n"),

  "13/recovery-1": "- Final visit to the theory bar: under fixed nonhousing budget shares and local spatial IIA, adding back origin n's initial basket recovers nominal income growth v̂_n anchored to the outside good.\n*Next click → Recover destination sales from market clearing.*",
  "13/recovery-2": "- Destination sales growth follows immediately from resident bilateral spending responses plus direct tourist injections d_i.\n*Next click → Connect to the gravity regression resolving SUTVA.*",
  "13/recovery": [
    "- Under local spatial IIA (nesting CES, HSA, and Fally 2022), bilateral spending separates origin income from destination price switching.",
    "- Adding back the initial basket recovers v̂_n, market clearing recovers ŷ_i, and regressing bilateral spending on (I − M)^{-1} exposures resolves SUTVA violations.",
    "*Transition → Before going to the data, one geometric decomposition explains why spatial geography drives aggregate gains.*",
  ].join("\n"),

  "14/spatial-cov": [
    "- Toggle between Barcelona (integrated commuting + separated shopping), an isolated resort (outside ownership leakage), and a non-working core.",
    "- The homogeneous first term captures the open-city sign (net tourist exports δ > 1 − χ^m); in 2018 Barcelona, negative shopping covariance delivers +0.59 lp (35% of the income-weighted gain) because price spikes hit tourist hubs where residents shop less!",
    "*Transition → Now let's take this framework to high-resolution Barcelona microdata.*",
  ].join("\n"),

  "15/agenda-data": "- Road-map checkpoint: Part II introduces our Barcelona microdata and two core stylized facts.\n*Transition → Here are the five linked spatial datasets.*",

  "16/data": [
    "- Walk through the five linked datasets: 3.26M CaixaBank bilateral flows across 1,050 × 1,049 tracts over 22 months (2018–2019 excl. August), INE commuting, EPF/Idescat IO accounts, independent CaixaBank/INE income validation, Idealista/Incasòl housing, and the 20-area municipal survey.",
    "*Transition → Two stylized facts motivate the network design.*",
  ].join("\n"),

  "17/fact1": [
    "- Default view mirrors our Beamer Fact 1 map: full 1,051-tract yearly tourist density (EUR / sq. m) on the left, 2× city-center zoom with major landmarks and shopping malls in the middle, and discrete Magma breaks on the right.",
    "- Press 2 (16-Origin Seasons & Heatmap) to switch to the 16 visitor origin seasonal curves (Jan = 1) and monthly peak-share heatmap.",
    "*Transition → Fact 2 contrasts where residents shop versus where they work.*",
  ].join("\n"),

  "18/fact2": [
    "- Live 6-origin Fact 2 Explorer: only 8.5% of local service purchases occur in the home tract, yet ~80% of local shopping and earnings lie within 20 minutes of home.",
    "- Left: CaixaBank Card Spending (Magma + animated top-6 flow arcs + 2× zoom); Right: INE Commuting (Viridis + top-6 arcs + 2× zoom). Click any of the 6 neighborhoods (Les Corts, Sant Pere, Barri Gòtic, Vila de Gràcia, Poblenou, Trinitat Vella) or hover any destination tract.",
    "*Transition → Let's turn to our identification strategy and bilateral spending estimates.*",
  ].join("\n"),

  "19/agenda-emp": "- Road-map checkpoint: Part III presents our shift-share identification, bilateral estimates, price-share recovery, level anchor, 1,051-tract maps, and survey validation.\n*Transition → Let's start with how we isolate tourist-demand variation.*",

  "20/id-1": "- Two identification challenges: endogeneity (local events draw tourists and residents together) and interference (SUTVA). Construct leave-out shift-share B_{it} across 16 tourist origin groups.\n*Next click → Explain why Borusyak–Hull recentering must be propagated through (I − M)^{-1}.*",
  "20/id": [
    "- Leave-out shift-share B_{it} interacts 2017 destination shares (excluding the matching calendar month) with aggregate origin-country inflows outside tract i.",
    "- In a spatial network, Borusyak–Hull recentering must propagate predictable seasonality through (I − M)^{-1}; controls cut 2017 balance F by >80%, pre-trends are zero, and all 15 2SLS designs preserve both signs.",
    "*Transition → Table 1 shows what happens when we move from raw OLS to our full network specification.*",
  ].join("\n"),

  "21/reg-1": "- Column (1) raw OLS on realized tourism gives +0.100*** on destination spending — pure positive local demand confounding.\n*Next click → Add our shift-share index and Borusyak–Hull controls (Column 2).*",
  "21/reg-2": "- Column (2) flips destination spending cleanly negative (−0.149***), but omitting networks leaves origin income completely flat (−0.004).\n*Next click → Add full (I − M)^{-1} network exposures (Column 3).*",
  "21/reg-3": "- Column (3) reveals a large positive network income slope (+1.314**) alongside destination substitution (−0.431***).\n*Next click → Include both direct and network exposures jointly (Column 4, baseline).*",
  "21/reg": [
    "- Step through Columns (1) to (4): raw OLS on realized tourism gives +0.100*** on destination spending — pure positive demand confounding.",
    "- Moving to our shift-share + Borusyak–Hull controls flips the destination margin cleanly negative (a_D = −0.120***, b_D = −0.307***): residents switch AWAY from pricier tourist hubs.",
    "- Meanwhile the origin network income slope jumps to b_v = +1.218** (0.574) — omitted in Col (2).",
    "*Transition → Two validation checks confirm these bilateral slopes.*",
  ].join("\n"),

  "22/validation": [
    "- Right: both b_v and b_D stabilize cleanly by Neumann round h = 2 (matching ρ(M) = 0.245).",
    "- Left table: independent CaixaBank monthly bank income and annual INE net household income regress on recovered v̂_nt with slopes indistinguishable from 1 (p = 0.73–0.97).",
    "*Transition → Next, income–sales matching identifies five sector supply elasticities.*",
  ].join("\n"),

  "23/kappa": [
    "- Left walks through the 3-step procedure; right shows both Estimated κ_g^S (with 95% conditional CIs) and Implied ε_g^S [95% CI] side-by-side.",
    "- Press 2 (Tract sector map) to see where the 5 activity groups are concentrated across Barcelona's 1,051 tracts.",
    "*Transition → One step closes the citywide level absorbed by month fixed effects.*",
  ].join("\n"),

  "24/anchor": [
    "- Point to the crossing-lines plot on the right: raising c by 1 lifts resident income +1.00 (blue) and local factor payments +0.32 (amber).",
    "- At c = 0, card-implied income (4.96) already matches factor payments (4.81) within ψ = 0.15 pp (p = 0.929) — a clean overidentification pass! Lines cross at ĉ = −0.22 (income 4.74, welfare 1.73, fixed-κ SE cut 20× from 1.85 to 0.09).",
    "*Transition → Let's look at the 1,051-tract Barcelona welfare atlas.*",
  ].join("\n"),

  "25/map-income": "- First layer: resident income rises +4.74 log points (€78/mo) on average, led by central and south-central commuting hubs.\n*Next click → Switch the 1,051-tract atlas to living costs.*",
  "25/map-cost": "- Second layer: living costs rise +3.02 log points (€50/mo), concentrated sharply near the historic tourist core (5× steeper in Barri Gòtic than Trinitat Vella).\n*Next click → Net income minus living costs to reveal resident welfare.*",
  "25/map-welfare": [
    "- Native choropleth atlas with Mediterranean coastline, urban avenues, and hatched Port / Zona Franca (0.07% pop): full 1,051-tract Barcelona map (left), live 2.5× zoom insets for A (el Barri Gòtic) and B (la Trinitat Vella) (middle), and live histogram + summary card (right).",
    "- Live Q&A superpower: click ANY tract on the map to zoom Inset B onto that neighborhood, highlight its Inc/Cost/Net/Naive row, and drop a marker pin onto the histogram!",
    "- Mean July gain is +1.73 lp [0.05, 3.67] (€27/mo): +4.74 income minus 3.02 living costs, positive in 98.5% of tracts.",
    "*Transition → Let's inspect the naive reversal and multi-round distributions.*",
  ].join("\n"),
  "25/map-naive": "- Fourth layer (Col. 2 naive reversal): dropping networks flattens income (SD 0.04 vs. 1.95 lp), inverting spatial incidence (r = −0.61) and flipping Barri Gòtic from +4.50 to −4.21 lp.\n*Transition → Let's inspect the full population-weighted distributions.*",

  "26/networks-hist": [
    "- Shaded Full Network bars vs. Direct-round (h = 0) charcoal step outline — subsequent rounds more than double mean welfare (0.71 → 1.73 lp; median 0.49 → 1.45) and raise gaining tracts from 81.4% to 98.5%.",
    "- Press 2 (vs. Naive) to overlay the Col. (2) no-network reversal.",
    "*Transition → How are these gains distributed across richer versus poorer residential tracts?*",
  ].join("\n"),

  "27/deciles": [
    "- Toggle between percent gains (progressive: D1 +2.07 lp vs. D10 +1.39 lp), euros per month (€18 vs. €40), and preview the equal-rebate 35% tourist tax (+2.56 lp D1 vs. +0.23 lp D10).",
    "*Transition → Now the external-validation puzzle: if 98.5% of tracts gain, why do central hubs oppose tourism most strongly?*",
  ].join("\n"),

  "28/survey": [
    "- Hover any of the 20 municipal survey areas (never used in estimation!). Opposition ranges from 6.7% in Sant Andreu to 54.8% in el Barri Gòtic.",
    "- Press 2 (20-Area Map) to inspect the geographic choropleth of opposition + ranked 20-area bar chart across Barcelona.",
    "- Press 3 (Welfare Flip): networks reverse the welfare–opposition correlation from −0.82 (naive) to +0.82 (full network) — local prices hit immediately at home, whereas commuting gains spread across neighborhoods.",
    "*Transition → Part IV relaxes our short-run assumptions: amenities, housing, workplace mobility, finite shocks, and the calibrated QSM.*",
  ].join("\n"),

  "29/agenda-ext": "- Road-map checkpoint: Part IV tests amenities, housing, workplace mobility, the calibrated QSM, two-sided GE Le Chatelier bounds, and Monte Carlo convergence.\n*Transition → First, 2SLS robustness and non-pecuniary shopping amenities.*",

  "30/amenities": [
    "- Hover any of the 12 specification rows on the left (all 15 internal & external 2SLS designs stay positive, 1.21–1.99 lp main κ) or any CDF curve on the right.",
    "- Shopping switching matches producer prices (+1.73 lp) near σ ≈ 2.6; lower short-run σ = 2.0 implies net crowding (−0.58 lp), while cross-sectional gravity σ = 3.5–8.2 implies net amenity gains (2.58–4.01 lp).",
    "*Transition → What about short-run housing rents and asking prices?*",
  ].join("\n"),

  "31/housing": [
    "- New registered rents respond significantly to workplace earnings exposure (+2.037**), while unexpected tourist shocks capitalize into asking house prices (+0.068**) and reduce new contracts 3 quarters later (−0.528***).",
    "- Because only ~10% of leases reset per quarter, within-year incumbent rent adjustment stays below 0.01 lp.",
    "*Transition → Next, we solve a full calibrated QSM on the exact same 2018 accounts without targeting our bilateral slopes.*",
  ].join("\n"),

  "32/qsm": [
    "- Hover any of the 20 equal-population bins across Income, Living Costs, and Welfare to inspect P10–P90 ranges; press 1–3 to toggle Both Closures / Fixed Only / Mobile (ε = 3.3).",
    "- Tract welfare aligns along the 45° line at r = 0.988 (fixed) and r = 0.977 (mobile), while the empirical mean (1.73 lp) sits neatly between first-order (1.43 / 1.30) and nonlinear QSM (2.30 / 2.06).",
    "*Transition → Two-sided GE Le Chatelier bounds explain mathematically why our first-order sufficient statistic tracks the full nonlinear QSM so tightly.*",
  ].join("\n"),

  "33/prop51": [
    "- Live simulator: slide σ and ε! In partial equilibrium, second-order substitution bias grows linearly and looks unbounded.",
    "- In general equilibrium, the same household flexibility compresses price and wage spikes via GE Le Chatelier, creating an exact hump curve capped uniformly at 1/8 Δz' J_0^+ Δz — completely independent of (σ, ε).",
    "- On Barcelona data, workplace switching is capped below 0.0185 pp (actual 0.0170) and shopping below 0.1435 pp (actual 0.1384); mobility lowers untaxed gains (2.10 → 2.02 → 1.82) while raising tourist-tax gains.",
    "*Transition → Asymptotic recovery also holds across non-CES and mobile-labor worlds.*",
  ].join("\n"),

  "34/mc": [
    "- Exact 2-panel horizontal forest plot across all 7 non-CES, Translog, capacity-limit, and mobile-labor economies: Panel (a) shows noiseless second-order bounds shrinking toward zero as N grows (30 → 160), while the matched CES QSM (red triangles) stays O(1) biased; Panel (b) shows sampling-noise error shrinking at O(1/√N).",
    "- Hover any economy row for exact clean and noisy medians and IQRs.",
    "*Transition → Finally, Part V combines our sufficient statistics and validated QSM to evaluate optimal tourist taxation.*",
  ].join("\n"),

  "35/agenda-tax": "- Road-map checkpoint: Part V evaluates optimal tourist taxation using both our empirical sufficient statistics and the validated nonlinear QSM.\n*Transition → Let's derive the spatial Ramsey formula.*",

  "36/ramsey": [
    "- Walk through the waterfall on the right: +24.3 pp markup ('tourists are not residents, so the city prices to them like a monopolist'), −13.8 pp local earnings offset, and +24.7 pp other destinations (diverted visitors still pay tax & support jobs inside Barcelona) = 35.3% optimal rate.",
    "- That is more than four times Barcelona's 8.2% reform stay fee on a €180 room.",
    "*Transition → Does Barcelona need complex neighborhood-specific tax rates, or is a uniform tax enough?*",
  ].join("\n"),

  "37/tax-results": [
    "- Click ANY tract on Maps (a)/(b) OR any bubble on Panel (c) to cross-highlight that exact neighborhood across all three panels simultaneously!",
    "- Press 2 (Global Stay Taxes) to show the 13-city benchmark: on a €180 double room, Barcelona's stay tax rose from 1.2% in 2018–19 to 8.2% under the reform — well below the ~35% broad optimum.",
    "- Press 3 (Fixed vs. Mobile NL) to show that mobile workplaces lift optimal uniform tax welfare gains from 1.14% to 1.17% (99.5% of place-specific gains).",
    "*Transition → Why does the optimal tax stay flat across neighborhoods when stated opposition to tourism varies from 7% to 55%?*",
  ].join("\n"),

  "38/political-econ": [
    "- Four-panel political economy exhibit across all 20 areas of the 2018 Municipal Tourism Perception Survey (hover any area to inspect all four panels).",
    "- Panel (a): optimal destination tax rate is nearly flat across opposition (r = −0.25 fixed, −0.24 mobile). Panel (b) explains why: higher own tariff power in tourist hubs (r = +0.78) is offset by larger local factor-income protection (r = +0.80).",
    "- Panels (c) and (d): stated opposition tracks tax living-cost relief (r = +0.86, R² = 0.73, ρ = +0.87) and living-cost relief + log rent explains 77% of opposition variance (LOO R² = 0.70) — consistent with price salience over offsetting nominal earnings.",
    "*Transition → Let me wrap up with four concise takeaways.*",
  ].join("\n"),

  "39/conclusion": [
    "- Recap the four takeaways: (1) two-envelope + network-regression method with open-source urbanwelfare R/Stata package, (2) +1.73 lp Barcelona incidence with 98.5% gaining and survey opposition tracking living costs, (3) GE Le Chatelier bounds uniting sufficient statistics with the QSM, and (4) optimal uniform 35% tourist tax raising welfare 1.14–1.17% while stated opposition tracks living-cost relief.",
    "- Thank you — happy to take questions and jump to any of the 37 linked technical backup slides (press B).",
  ].join("\n"),
};
