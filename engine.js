/* Calculator engine for the USA home-cost tool site.
   One definition per tool: inputs, calc() -> line items, FAQ, sources.
   Line kinds: "w" = work (ZIP multiplier + contingency), "p" = fixed fee such as a permit (no multiplier, no contingency),
   "u" = the user's own dollar figure (no multiplier, no contingency).
   Likely value = geometric mean of total low and total high (cost ranges are skewed; stated on the Methodology page).
   All ranges are from the dated sources listed per tool (checked 13 Nov 2026). Estimates, not quotes. */
(function (root) {
  "use strict";
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  function W(label, r, q, note) { q = q === undefined ? 1 : q; return { label: label, lo: r[0] * q, hi: r[1] * q, kind: "w", note: note || "" }; }
  function P(label, r, note) { return { label: label, lo: r[0], hi: r[1], kind: "p", note: note || "" }; }
  function U(label, v, note) { return { label: label, lo: v, hi: v, kind: "u", note: note || "" }; }
  var num = function (id, label, def, min, max, step, extra) { var o = { id: id, label: label, type: "num", def: def, min: min, max: max, step: step }; for (var k in extra || {}) o[k] = extra[k]; return o; };
  var sel = function (id, label, def, opts, extra) { var o = { id: id, label: label, type: "sel", def: def, opts: opts }; for (var k in extra || {}) o[k] = extra[k]; return o; };
  var chk = function (id, label, def, extra) { var o = { id: id, label: label, type: "chk", def: def }; for (var k in extra || {}) o[k] = extra[k]; return o; };

  var S = {
    ha_kitchen: { t: "HomeAdvisor: kitchen remodel cost", u: "https://www.homeadvisor.com/cost/kitchens/remodel-a-kitchen/", d: "title says 2025, no date shown" },
    inch_kitchen: { t: "Inch Calculator: kitchen remodel cost guide", u: "https://www.inchcalculator.com/kitchen-remodel-cost-guide/", d: "updated Sep 2023" },
    servpro_mold: { t: "SERVPRO: how much does mold remediation cost", u: "https://www.servpro.com/resources/mold-remediation/cost", d: "posted 10 Mar 2026; checked 29 Nov 2026" },
    hg_splash: { t: "HomeGuide: backsplash installation cost", u: "https://homeguide.com/costs/backsplash-installation-cost", d: "no date shown; fetched 14 Nov 2026" },
    hg_floor: { t: "HomeGuide: flooring installation cost", u: "https://homeguide.com/costs/flooring-installation-cost", d: "no date shown" },
    hg_lam: { t: "HomeGuide: laminate flooring installation cost", u: "https://homeguide.com/costs/cost-to-install-laminate-flooring", d: "no date shown" },
    ha_floor: { t: "HomeAdvisor: flooring installation cost", u: "https://homeadvisor.com/cost/flooring/install-flooring", d: "title says 2025" },
    cvv: { t: "Cost vs Value 2025 national report (cited only)", u: "https://www.jlconline.com/cost-vs-value/2025/national/", d: "2025 report" },
    hg_bath: { t: "HomeGuide: bathroom remodel cost", u: "https://homeguide.com/costs/bathroom-remodel-cost", d: "no date shown; page served a Columbus, OH version" },
    inch_bath: { t: "Inch Calculator: bathroom renovation cost guide", u: "https://www.inchcalculator.com/bathroom-renovation-cost-guide/", d: "updated Jul 2023" },
    hg_rubber: { t: "HomeGuide: rubber roof cost (EPDM, TPO, PVC)", u: "https://www.homeguide.com/costs/rubber-roof-cost", d: "no date shown; checked 4 Dec 2026" },
    toh_rubber: { t: "This Old House: rubber roof cost guide", u: "https://www.thisoldhouse.com/roofing/rubber-roof-cost", d: "updated 06/11/2026 (2026 guide); checked 4 Dec 2026" },
    inch_roof: { t: "Inch Calculator: cost to replace a roof", u: "https://inchcalculator.com/new-roof-cost", d: "updated Jul 2023" },
    nachi: { t: "InterNACHI life expectancy figures (as listed by This Old House)", u: "https://www.thisoldhouse.com/roofing/how-long-does-a-roof-last", d: "checked 13 Nov 2026" },
    roofobs: { t: "Roof Observations: typical roof lifespan by system", u: "https://roofobservations.com/roof-lifespan-for-every-type-of-roof/", d: "checked 13 Nov 2026" },
    fixr_tree: { t: "Fixr: tree removal cost", u: "https://www.fixr.com/costs/tree-removal", d: "updated 31 Jan 2025" },
    hg_tree: { t: "HomeGuide: tree removal cost", u: "https://homeguide.com/costs/tree-removal-cost", d: "no date shown" },
    hcp_tree: { t: "Housecall Pro: tree removal pricing (cites Angi)", u: "https://www.housecallpro.com/resources/tree-trimming-removal-pricing/", d: "posted Aug 2026" },
    ha_fence: { t: "HomeAdvisor: fence installation cost", u: "https://homeadvisor.com/cost/fences/install-a-fence", d: "title says 2025; 35,128 member projects" },
    angi_fence: { t: "Angi: fence installation cost", u: "https://match.angi.com/cost/fencing/install-a-fence", d: "title says 2025" },
    inch_fence: { t: "Inch Calculator: cost to install a fence", u: "https://www.inchcalculator.com/cost-to-install-fence/", d: "updated Jul 2023" },
    hcp_plumb: { t: "Housecall Pro: how to price plumbing jobs", u: "https://www.housecallpro.com/resources/how-to-price-plumbing-jobs/", d: "updated Nov 2026" },
    jobber_plumb: { t: "Jobber: how to price a plumbing job", u: "https://www.getjobber.com/academy/plumbing/how-to-price-a-plumbing-job/", d: "no date shown" },
    hg_wh: { t: "HomeGuide: water heater installation cost", u: "https://homeguide.com/costs/water-heater-installation-cost", d: "dated 2 Jan 2026; checked 16 Dec 2026" },
    hg_tl: { t: "HomeGuide: tankless water heater cost", u: "https://www.homeguide.com/costs/tankless-water-heater-installation-cost", d: "no date shown" },
    ha_tl: { t: "HomeAdvisor: tankless water heater cost", u: "https://www.homeadvisor.com/cost/plumbing/install-a-tankless-water-heater", d: "3,386 member projects" },
    ha_mold: { t: "HomeAdvisor: mold removal cost", u: "https://homeadvisor.com/cost/environmental-safety/remove-mold-and-toxic-materials", d: "updated Apr 2024" },
    fixr_mold: { t: "Fixr: mold remediation cost", u: "https://www.fixr.com/costs/mold-remediation", d: "updated 29 Aug 2025" },
    hs_mold: { t: "HomeServe: mold removal cost", u: "https://www.homeserve.com/blog/cost-guide/mold-removal", d: "Apr 2026" },
    ha_water: { t: "HomeAdvisor: water damage restoration cost", u: "https://homeadvisor.com/cost/disaster-recovery/repair-water-damage", d: "title says 2025" },
    hg_water: { t: "HomeGuide: water damage restoration cost", u: "https://homeguide.com/costs/water-damage-restoration-cost", d: "no date shown" },
    angi_water: { t: "Angi: water damage restoration cost", u: "https://match.angi.com/cost/disaster-recovery/repair-water-damage", d: "1,393 member projects" },
    epa_mold: { t: "U.S. EPA: a brief guide to mold, moisture and your home", u: "https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home", d: "last updated 18 Feb 2026" },
    irc_roof: { t: "2021 International Residential Code, chapter 9: roof assemblies (as printed in the 2021 Seattle Residential Code, sections R905.2.2 to R905.10.2)", u: "https://seattle.gov/documents/Departments/SDCI/Codes/SeattleResidentialCode/2021SRCChapter9.pdf", d: "2021 edition; checked 13 Dec 2026" },
    osha_slope: { t: "OSHA 29 CFR 1926.500: definitions of low-slope roof and steep roof", u: "https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.500", d: "no date shown; checked 13 Dec 2026" },
    bea: { t: "U.S. Bureau of Economic Analysis: Regional Price Parities 2024", u: "https://apps.bea.gov/regional/zip/MARPP.zip", d: "released 19 Feb 2026" },
    bls: { t: "U.S. Bureau of Labor Statistics: OEWS wages, May 2025", u: "https://www.bls.gov/oes/tables.htm", d: "released 15 May 2026" }
  };

  var TOOLS = [
  /* ---------------- KITCHEN ---------------- */
  { id: "kitchen", slug: "kitchen-remodel-cost-calculator", name: "Kitchen Remodel", cat: "Remodel", zipKey: "kitchen",
    h1: "Kitchen Remodel Cost Calculator", kw: "kitchen remodel cost", cont: 15,
    blurb: "Cabinets, countertops, flooring, appliances and labor, priced for your ZIP code.",
    inputs: [
      num("sqft", "Kitchen size (sq ft)", 150, 40, 600, 5, { main: true }),
      sel("cab", "Cabinets", "stock", [["stock", "Stock"], ["custom", "Custom"]], { main: true }),
      sel("ctr", "Countertop material", "quartz", [["laminate", "Laminate"], ["quartz", "Quartz"], ["granite", "Granite"]], { main: true }),
      num("ctrsq", "Countertop area (sq ft)", 40, 10, 150, 1),
      sel("floor", "New flooring", "tile", [["none", "Keep existing"], ["laminate", "Laminate"], ["tile", "Tile"], ["hardwood", "Hardwood"]]),
      sel("app", "Appliances", "pkg", [["keep", "Keep existing"], ["pkg", "New standard package"]]),
      sel("splash", "Backsplash", "none", [["none", "No backsplash"], ["ceramic", "Ceramic tile"], ["porcelain", "Porcelain tile"], ["subway", "Subway tile"], ["slate", "Slate tile"], ["glass", "Glass tile"], ["stone", "Natural stone tile"], ["slab", "Stone slab (to the cabinets)"]]),
      num("splashsq", "Backsplash area (sq ft)", 30, 5, 100, 1, { showIf: { splash: "!none" }, hint: "A typical kitchen has 20 to 40 sq ft." }),
      sel("wall", "Wall removal", "none", [["none", "None"], ["non", "Non-load-bearing wall"], ["load", "Load-bearing wall"]]),
      num("lights", "New light fixtures", 4, 0, 20, 1),
      chk("sink", "New sink with plumbing hookup", true),
      chk("permit", "Include permit fees", true)
    ],
    summary: function (v) { return v.sqft + " sq ft kitchen, " + v.cab + " cabinets, " + v.ctr + " countertops"; },
    calc: function (v) {
      var lf = v.sqft * 0.15;
      var cabR = v.cab === "stock" ? [100, 300] : [500, 1200];
      var ctrR = { laminate: [8, 35], quartz: [15, 70], granite: [10, 140] }[v.ctr];
      var flR = { none: [0, 0], laminate: [3, 14], tile: [10, 50], hardwood: [6, 25] }[v.floor];
      var wallR = { none: [0, 0], non: [500, 1000], load: [1500, 3000] }[v.wall];
      var build = [
        W("Cabinets (" + lf.toFixed(1) + " linear ft)", cabR, lf, "$" + cabR[0] + " to $" + cabR[1] + " per linear ft"),
        W("Countertops (" + v.ctrsq + " sq ft)", ctrR, v.ctrsq),
        W("Flooring, installed (" + v.sqft + " sq ft)", flR, v.sqft),
        W("Sink and plumbing hookup", v.sink ? [380, 400] : [0, 0]),
        W("Light fixtures (" + v.lights + ")", [235, 325], v.lights),
        W("Wall removal", wallR)
      ];
      var lo = 0, hi = 0; build.forEach(function (l) { lo += l.lo; hi += l.hi; });
      var out = build.concat([{ label: "Installation labor (25% of construction cost)", lo: lo / 3, hi: hi / 3, kind: "w", note: "labor on appliances is not added" }]);
      out.push(W("Appliance package", v.app === "pkg" ? [2000, 5000] : [0, 0]));
      if (v.splash !== "none") { var spR = { ceramic: [6, 28], porcelain: [7, 30], subway: [7, 35], slate: [7, 27], glass: [10, 45], stone: [7, 45], slab: [35, 200] }[v.splash]; out.push(W("Backsplash, installed (" + v.splashsq + " sq ft)", spR, v.splashsq, "$" + spR[0] + " to $" + spR[1] + " per sq ft, labor included (HomeGuide)")); }
      if (v.permit) out.push(P("Permits", [460, 2770]));
      return out.filter(function (l) { return l.hi > 0; });
    },
    check: "Published national figures: HomeAdvisor average $26,978, typical $14,591 to $41,543. Cost vs Value 2025 midrange minor remodel $28,458.",
    assume: ["Cabinet length is 0.15 linear ft per sq ft of kitchen (from Inch Calculator's 200 sq ft, 30 linear ft example).", "Labor is one third of construction lines, so it is 25% of the build, as HomeAdvisor suggests budgeting. Appliances get no labor line because delivery and hookup are usually in the price.", "Flooring ranges are installed prices: laminate $3 to $14, hardwood $6 to $25, tile $10 to $50 per sq ft (HomeGuide and HomeAdvisor).", "Backsplash, paint and rewiring are not priced."],
    faq: [
      ["How much does a kitchen remodel cost in 2026?", "HomeAdvisor reports a national average of $26,978, with most projects between $14,591 and $41,543. The Cost vs Value 2025 report puts a midrange minor kitchen remodel at $28,458. Your total depends on size, cabinets, countertops and your local labor rates, which this calculator applies by ZIP code."],
      ["What costs the most in a kitchen remodel?", "Cabinets usually take the largest share, followed by countertops, appliances and labor. Stock cabinets cost $100 to $300 per linear foot and custom cabinets $500 to $1,200. A 150 sq ft kitchen needs about 22.5 linear feet, so that is roughly $2,250 to $6,750 for stock cabinets against $11,250 to $27,000 for custom, before installation labor."],
      ["Is quartz or granite cheaper?", "The two overlap. Quartz runs about $15 to $70 per sq ft and granite $10 to $140, depending on slab grade. For 40 sq ft of countertop, that is $600 to $2,800 in quartz or $400 to $5,600 in granite, before installation labor. Basic granite can be the cheaper choice, while premium granite slabs cost more than quartz."],
      ["Do I need a permit to remodel a kitchen?", "Most cities require a permit when you move plumbing, wiring or walls. Permit fees in our sources run $460 to $2,770, and this calculator can add them as a separate line. Cosmetic work, such as painting or swapping cabinet doors, often needs no permit, but rules differ by city, so ask your local building department before work starts."]
    ],
    sources: ["ha_kitchen", "inch_kitchen", "hg_floor", "ha_floor", "hg_splash", "cvv"] },

  /* ---------------- BATHROOM ---------------- */
  { id: "bathroom", slug: "bathroom-remodel-cost-calculator", name: "Bathroom Remodel", cat: "Remodel", zipKey: "bathroom",
    h1: "Bathroom Remodel Cost Calculator", kw: "bathroom remodel cost", cont: 10,
    blurb: "Priced by bathroom size, with plumbing moves and permits added only if you need them.",
    inputs: [
      num("size", "Bathroom size (sq ft)", 40, 15, 200, 1, { main: true, hint: "A 5 x 8 ft bathroom is 40 sq ft." }),
      sel("type", "Bathroom type", "full", [["half", "Half bath (toilet and sink)"], ["full", "Full bath"], ["primary", "Primary (master) bath"]], { main: true }),
      chk("plumb", "Move the toilet, shower or tub (plumbing relocation)", false, { main: true }),
      chk("permit", "Include permit fees", true)
    ],
    summary: function (v) { return v.size + " sq ft " + ({ half: "half bath", full: "full bathroom", primary: "primary bathroom" })[v.type]; },
    calc: function (v) {
      var out = [W("Full remodel by a pro (" + v.size + " sq ft at $120 to $275)", [120, 275], v.size, "includes demolition, fixtures, tile and labor")];
      if (v.plumb) out.push(W("Plumbing relocation", [1500, 3000], 1, "source gives $1,500 or more; high end assumed"));
      if (v.permit) out.push(P("Permits", [150, 800]));
      return out;
    },
    check: function (v) { var t = { half: "$2,500 to $5,000", full: "$6,000 to $15,000", primary: "$10,000 to $30,000 (luxury up to $50,000)" }[v.type]; return "HomeGuide typical cost for this bathroom type: " + t + ". HomeGuide national average $8,900. Cost vs Value 2025 midrange bath remodel (larger scope): $26,138."; },
    assume: ["HomeGuide's $120 to $275 per sq ft covers a full professional remodel: demolition, new fixtures, tile, vanity and labor.", "HomeGuide's own size table matches this rate, e.g. 5 x 8 ft (40 sq ft) $4,900 to $10,900.", "Plumbing relocation has no published high end; $3,000 is our assumption."],
    faq: [
      ["How much does a bathroom remodel cost?", "HomeGuide puts the national average at $8,900, with most bathroom remodels between $5,600 and $15,100. Professionals charge about $120 to $275 per sq ft for a full remodel, including demolition, fixtures, tile, vanity and labor. By type, HomeGuide lists $2,500 to $5,000 for a half bath and $6,000 to $15,000 for a full bath."],
      ["How much does a small bathroom remodel cost?", "A 5 x 8 ft bathroom, which is 40 sq ft, usually runs $4,900 to $10,900 by HomeGuide's size table, before local price differences. A half bath with only a toilet and sink costs less, about $2,500 to $5,000. Keeping the toilet, sink and shower where they are avoids the cost of moving plumbing."],
      ["Why do some sites say a bathroom remodel costs $25,000 or more?", "They price a bigger job. The Cost vs Value 2025 report puts a midrange bathroom remodel at $26,138, but that is a larger scope with more upgrades than the average project in HomeGuide's data. HomeGuide lists $10,000 to $30,000 for a primary bathroom. Scope and size explain most of the gap, so compare what each figure includes."],
      ["How much does it cost to move bathroom plumbing?", "Relocating a toilet, tub or shower starts at about $1,500 (HomeGuide). HomeGuide gives no high end, so this calculator assumes up to $3,000 and labels it as our assumption. Moving a fixture means opening the floor or walls to reroute pipes, so keeping the existing layout is one of the simplest ways to hold down the price."]
    ],
    sources: ["hg_bath", "inch_bath", "cvv"] },

  /* ---------------- ROOF ---------------- */
  { id: "roof", slug: "roof-replacement-cost-calculator", name: "Roof Replacement", cat: "Exterior", zipKey: "roof",
    h1: "Roof Replacement Cost Calculator", kw: "roof replacement cost", cont: 10,
    blurb: "Seven roofing materials, roof pitch and tear-off, priced per roofing square for your ZIP.",
    inputs: [
      sel("mat", "Roofing material", "arch", [["tab3", "3-tab asphalt shingles"], ["arch", "Architectural asphalt shingles"], ["wood", "Cedar or wood shake"], ["steel", "Steel metal"], ["alum", "Aluminum metal"], ["tile", "Clay or concrete tile"], ["slate", "Slate"]], { main: true }),
      sel("mode", "What area do you know?", "roof", [["roof", "Roof surface area"], ["foot", "House footprint (roof is calculated from pitch)"]], { main: true }),
      num("area", "Area (sq ft)", 2000, 400, 10000, 50, { main: true }),
      sel("pitch", "Roof pitch (only for footprint)", "6", [["4", "4/12 low slope"], ["6", "6/12 common"], ["8", "8/12 steep"], ["10", "10/12 very steep"], ["12", "12/12 (45 degrees)"]], { showIf: { mode: "foot" } }),
      chk("tear", "Tear off the old roof", true),
      num("deck", "Decking repair allowance ($)", 0, 0, 30000, 100, { hint: "Rotten decking is found only after tear-off. Enter your own figure; it is not adjusted." })
    ],
    summary: function (v) { return Math.round(roofArea(v)).toLocaleString("en-US") + " sq ft roof, " + matName(v.mat); },
    calc: function (v) {
      var a = roofArea(v), sq = a / 100;
      var r = { tab3: [425, 825], arch: [450, 1250], wood: [800, 1430], steel: [450, 1700], alum: [650, 2100], tile: [500, 1800], slate: [1200, 2200] }[v.mat];
      var out = [W("Installed roofing (" + sq.toFixed(1) + " squares)", r, sq, "$" + r[0] + " to $" + r[1].toLocaleString("en-US") + " per square, labor included")];
      if (v.tear) out.push(W("Tear-off of the old roof", [100, 150], sq));
      if (v.deck > 0) out.push(U("Decking repair allowance (your figure)", v.deck));
      return out;
    },
    check: "Inch Calculator lists a typical total of $6,700 to $25,000 and an average of $14,000 for about 2,000 sq ft. Cost vs Value 2025 asphalt replacement: $31,871 (larger test house).",
    assume: ["One roofing square is 100 sq ft of roof surface.", "From a footprint, roof area = footprint x sqrt(pitch squared + 144) / 12. Overhangs and dormers are not added.", "Labor is inside the installed price (40% to 50% per the source).", "Number of stories and complex roof shapes add cost but no source priced them."],
    faq: [
      ["How much does a new roof cost?", "For about 2,000 sq ft of roof, Inch Calculator reports $6,700 to $25,000, with an average of $14,000. Material choice moves the price most: 3-tab asphalt shingles run $425 to $825 per square installed, while slate runs $1,200 to $2,200. Tear-off, rotten decking and your local labor rates add to the total, which this calculator adjusts by ZIP code."],
      ["What is a roofing square?", "A roofing square is 100 sq ft of roof surface, and roofers price materials and labor by the square. A 2,000 sq ft roof is 20 squares. Roof surface is larger than the house footprint because of the slope, so this calculator can convert a footprint and pitch into roof area before it counts the squares."],
      ["Is a metal roof worth it?", "It depends on how long you will stay in the home. Metal costs more up front, about $450 to $1,700 per square installed for steel and $650 to $2,100 for aluminum, but lasts 40 to 80 years versus about 20 to 30 for asphalt shingles (InterNACHI). Over a long stay you may replace an asphalt roof twice in that time."],
      ["Should I tear off the old shingles?", "Usually yes. Tear-off adds $100 to $150 per square, or about $2,000 to $3,000 for a 20-square roof, but it lets the roofer find and replace rotten decking before the new roof goes on. Rotten decking is found only after tear-off, so this calculator lets you enter your own repair allowance."],
      ["How do I use a new roof calculator?", "Enter your roof area, or your home's footprint and pitch, pick the roofing material and add your ZIP code. The calculator converts the area to roofing squares, prices each line and shows a low, likely and high cost."],
      ["Does this calculator price an EPDM or rubber roof?", "No, it covers pitched-roof materials. For a flat roof, EPDM rubber runs $3.50 to $10.00 per sq ft installed (HomeGuide) or $4.25 to $12 (This Old House). Multiply your roof area by those rates for a rough range."]
    ],
    sources: ["inch_roof", "cvv", "nachi", "hg_rubber", "toh_rubber"] },

  /* ---------------- ROOF LIFESPAN (information tool) ---------------- */
  { id: "rooflife", slug: "how-long-does-a-roof-last", name: "Roof Lifespan", cat: "Exterior", zipKey: null, info: true,
    h1: "How Long Does a Roof Last? Roof Lifespan Calculator", kw: "how long does a roof last",
    blurb: "See how many years your roof likely has left, by material and age.",
    inputs: [
      sel("mat", "Roofing material", "arch", [["tab3", "3-tab asphalt shingles"], ["arch", "Architectural asphalt shingles"], ["wood", "Wood shingles or shakes"], ["metal", "Metal (steel or aluminum)"], ["tile", "Clay or concrete tile"], ["slate", "Slate"], ["epdm", "EPDM rubber (flat roof)"], ["tpo", "TPO (flat roof)"]], { main: true }),
      num("age", "Roof age (years)", 15, 0, 150, 1, { main: true }),
      chk("s1", "Shingles curling, cracked or missing", false),
      chk("s2", "Granules collecting in gutters", false),
      chk("s3", "Leaks or water stains in the attic or ceiling", false),
      chk("s4", "Sagging roof line", false)
    ],
    life: { tab3: [12, 25, 20], arch: [25, 40, 30], wood: [25, 50, 45], metal: [40, 80, 60], tile: [50, 100, 100], slate: [60, 150, 100], epdm: [15, 25, 20], tpo: [7, 20, 15] },
    lifeCalc: function (v) {
      var L = this.life[v.mat];
      var signs = ["s1", "s2", "s3", "s4"].filter(function (k) { return v[k]; }).length;
      var remLo = Math.max(0, L[0] - v.age), remHi = Math.max(0, L[1] - v.age);
      var status = v.age >= L[1] ? "past" : v.age >= L[0] ? "late" : "ok";
      if (signs > 0 && status === "ok") status = "check";
      return { L: L, remLo: remLo, remHi: remHi, status: status, signs: signs };
    },
    faq: [
      ["How long does an asphalt shingle roof last?", "InterNACHI lists about 20 years for 3-tab shingles, within a range of 12 to 25, and about 30 years for architectural shingles, within 25 to 40. Heat, storms and poor attic ventilation shorten that life, while good ventilation and prompt repairs help a roof reach the top of its range."],
      ["Which roof lasts the longest?", "Slate lasts longest at 60 to 150 years, followed by clay or concrete tile at 50 to 100 years or more, per InterNACHI figures listed by This Old House. Metal comes next at 40 to 80 years. These materials also cost the most to install and are heavy, so a roofer should confirm the structure can carry them."],
      ["What are signs I need a new roof?", "Common signs are curling or missing shingles, shingle granules collecting in the gutters, leaks or water stains on the ceiling, and a sagging roof line. Any one of these is a reason to book a professional inspection, especially on a roof that is near the end of its typical life for its material."],
      ["Does a warranty mean the roof lasts that long?", "No. A roof warranty mostly covers manufacturing defects, not normal wear, so its length is not a promise of how long the roof will last. Real service life depends on the material, the climate, attic ventilation and upkeep, so use the typical lifespan for your material, not the warranty length, to plan when to replace the roof."]
    ],
    sources: ["nachi", "roofobs"] },

  /* ---------------- ROOF PITCH (information tool, geometry only, no prices) ---------------- */
  { id: "pitch", slug: "roof-pitch-calculator", name: "Roof Pitch", cat: "Exterior", zipKey: null, info: true,
    h1: "Roof Pitch Calculator", kw: "roof pitch calculator",
    blurb: "Find your roof pitch, angle and slope from rise and run or from degrees, plus the roof area multiplier, rafter length and roof size.",
    inputs: [
      sel("mode", "What do you know?", "rr", [["rr", "Rise and run I measured"], ["p12", "Pitch (inches of rise per 12)"], ["deg", "Roof angle in degrees"]], { main: true }),
      num("rise", "Rise (inches)", 6, 0, 288, 0.125, { main: true, showIf: { mode: "rr" }, hint: "Straight up from a level line to the roof." }),
      num("run", "Run (inches)", 12, 1, 144, 0.125, { main: true, showIf: { mode: "rr" }, hint: "Along the level. 12 inches is standard." }),
      num("p", "Pitch (rise per 12 inches of run)", 6, 0, 24, 0.25, { main: true, showIf: { mode: "p12" } }),
      num("deg", "Roof angle (degrees)", 26.6, 0, 63.4, 0.1, { main: true, showIf: { mode: "deg" } }),
      num("foot", "Footprint under the roof, with overhangs (sq ft)", 0, 0, 20000, 10, { hint: "Optional. Enter it to get roof area and squares." }),
      num("rrun", "Rafter run, wall to ridge center (ft)", 0, 0, 40, 0.5, { hint: "Optional. Half the width for a simple gable." }),
      num("ovh", "Eave overhang, measured level (inches)", 12, 0, 36, 1, { hint: "Used for rafter length only." })
    ],
    /* Minimum slopes, 2021 International Residential Code sections R905.2.2, R905.3.2, R905.4.2, R905.6.2, R905.7.2, R905.8.2, R905.10.2 */
    mins: [["Standing seam metal panels", 0.25], ["Lapped metal panels with lap sealant", 0.5], ["Asphalt shingles", 2], ["Clay or concrete tile", 2.5], ["Metal roof shingles", 3], ["Lapped metal panels without sealant", 3], ["Wood shingles", 3], ["Wood shakes", 3], ["Slate", 4]],
    pitchCalc: function (v) {
      var s = v.mode === "p12" ? v.p / 12 : v.mode === "deg" ? Math.tan(v.deg * Math.PI / 180) : v.rise / v.run;
      var capped = s > 2; s = Math.min(s, 2);
      var p = Math.round(s * 1200) / 100, deg = Math.atan(s) * 180 / Math.PI, mult = Math.sqrt(1 + s * s);
      var cls = p === 0 ? "flat" : p <= 4 ? "low" : "steep";
      return { p: p, deg: deg, pct: s * 100, mult: mult, cls: cls, capped: capped, near: Math.round(p),
        rafter: v.rrun > 0 ? (v.rrun + v.ovh / 12) * mult : 0, rise: v.rrun > 0 ? v.rrun * s : 0,
        area: v.foot * mult, ok: this.mins.filter(function (m) { return p >= m[1]; }), no: this.mins.filter(function (m) { return p < m[1]; }) };
    },
    assumeH: "How the math works",
    method: "Pitch, angle, slope and multiplier are standard right-triangle geometry. Minimum slopes are from the 2021 International Residential Code; low and steep slope follow OSHA's definitions. Your local building code and the roofing maker's instructions can be stricter.",
    assume: ["Pitch = rise / run x 12, written as x/12 (inches of rise per 12 inches of run).", "Angle in degrees = arctangent(rise / run). Degrees to pitch = 12 x tangent(angle).", "Slope percent = rise / run x 100. A 6/12 pitch is a 50% slope.", "Roof area multiplier = square root of (pitch squared + 144) / 12. Roof area = footprint x multiplier, the same formula the roof replacement cost calculator uses.", "Rafter length is the line length from the ridge center to the rafter tail: (run + overhang) x multiplier. Subtract half the ridge board thickness and add cut allowances on site.", "Pitches above 24/12 (63.4 degrees) are capped at 24/12."],
    faq: [
      ["How do you calculate roof pitch?", "Measure the rise, the vertical distance the roof climbs, over a level run, usually 12 inches. Divide the rise by the run and multiply by 12 to get the pitch in x/12 form. For example, a roof that rises 9 inches over 18 inches of run has a pitch of 6/12. This calculator also converts that pitch to degrees and a slope percent."],
      ["What is a 4/12 roof pitch in degrees?", "A 4/12 roof pitch is about 18.4 degrees, a 33.3% slope. The roof rises 4 inches for every 12 inches of horizontal run, and its area multiplier is about 1.054, so the roof surface is about 5.4% larger than the footprint under it. OSHA treats 4/12 as the top of the low-slope range."],
      ["What is the most common roof pitch?", "No official U.S. source counts roof pitches, so no one can say for certain which is most common. Pitch depends on the roofing material, rain and snow, and the style of the house. Measure your own roof with the steps on this page, or read the pitch on the building plans, rather than assume a typical value before you order materials."],
      ["What is the minimum roof pitch for asphalt shingles?", "Under the 2021 International Residential Code, asphalt shingles can be used only on slopes of 2/12 or steeper, and slopes from 2/12 up to 4/12 need two layers of underlayment. Standing seam metal panels can go as low as 1/4 in 12. Your local code and the shingle maker's instructions can be stricter."],
      ["What is a roof pitch multiplier?", "A roof pitch multiplier, also called a pitch factor, converts the flat footprint under a roof into the sloped roof area. It equals the square root of pitch squared plus 144, divided by 12. A 6/12 roof has a multiplier of about 1.118, so a 1,500 sq ft footprint carries about 1,677 sq ft of roof, or 16.8 roofing squares."],
      ["What roof pitch is considered steep?", "OSHA defines a steep roof as one with a slope greater than 4 in 12, and a low-slope roof as 4 in 12 or less. Those definitions set fall protection rules for roof work. Roofers may charge more for very steep roofs, so check how pitch is priced in each quote."]
    ],
    sources: ["irc_roof", "osha_slope"] },

  /* ---------------- TREE ---------------- */
  { id: "tree", slug: "tree-removal-cost-calculator", name: "Tree Removal", cat: "Outdoor", zipKey: "tree",
    h1: "Tree Removal Cost Calculator", kw: "tree removal cost", cont: 10,
    blurb: "Tree height, stumps, haul-away, power lines and emergency calls, priced for your area.",
    inputs: [
      sel("band", "Tree height", "medium", [["small", "Small (under 30 ft)"], ["medium", "Medium (30 to 60 ft)"], ["large", "Large (60 to 80 ft)"], ["xl", "Extra large (over 80 ft)"]], { main: true }),
      num("n", "Number of trees", 1, 1, 20, 1, { main: true }),
      num("st", "Stumps to grind", 1, 0, 20, 1, { main: true }),
      chk("pl", "Tree is near power lines", false),
      chk("em", "Emergency or storm-damage call", false),
      chk("haul", "Haul away the wood and debris", true),
      chk("permit", "Permit needed", false)
    ],
    summary: function (v) { return v.n + " " + v.band.replace("xl", "extra large") + " tree" + (v.n > 1 ? "s" : "") + (v.pl ? " near power lines" : ""); },
    calc: function (v) {
      var b = { small: [150, 500], medium: [300, 1200], large: [650, 2000], xl: [1000, 2700] }[v.band];
      var r = v.pl ? [Math.max(b[0], 1500), Math.max(b[1], 10000)] : b;
      var rem = W((v.pl ? "Removal near power lines (" : "Tree removal (") + v.n + ")", r, v.n);
      var out = [rem];
      if (v.em) out.push({ label: "Emergency surcharge (2 to 3 times the removal price)", lo: rem.lo, hi: rem.hi * 2, kind: "w", note: "" });
      if (v.st > 0) { out.push(W("Stump grinding, first stump", [120, 400])); if (v.st > 1) out.push(W("Stump grinding, " + (v.st - 1) + " more", [30, 60], v.st - 1)); }
      if (v.haul) out.push(W("Debris haul-away", [75, 300]));
      if (v.permit) out.push(P("Permit", [60, 450]));
      return out;
    },
    check: "National averages disagree: Fixr $435, Angi about $750, HomeGuide $1,150. Typical ranges: Fixr $400 to $1,100, HomeGuide $300 to $2,000.",
    assume: ["Height bands combine Fixr (Jan 2025), HomeGuide and Angi: lowest low to highest high.", "Near power lines, each tree is priced at least $1,500 to $10,000 (Angi via Housecall Pro).", "Emergency work is 2 to 3 times the normal removal price (Housecall Pro's estimate).", "Trunk diameter, species and access change real prices but are not modeled."],
    faq: [
      ["How much does tree removal cost?", "Most single trees cost $300 to $2,000 to remove (HomeGuide). Height is the biggest factor: this calculator uses $150 to $500 for a tree under 30 ft and $1,000 to $2,700 for one over 80 ft. A tree near power lines can cost $1,500 to $10,000. Stump grinding, haul-away and emergency calls are added on top."],
      ["Is stump grinding included in tree removal?", "Usually not. Grinding the first stump runs $120 to $400 and each extra stump $30 to $60 (HomeGuide). Haul-away of the wood and branches can be a separate charge too, about $75 to $300 in this calculator. Ask each tree service to state in writing whether the stump, cleanup and debris removal are in the price."],
      ["Does homeowners insurance pay for tree removal?", "Often only when a covered event, such as a windstorm, drops a tree on your house, garage or another insured structure. A tree that falls in the yard without hitting anything, or one you remove because it is dead or leaning, is usually your own cost. Policies differ, so check your limits and deductible before you book the work."],
      ["Do I need a permit to cut down a tree?", "Some cities require a permit for large or protected trees, even on private property, and others require none. Permit fees in our sources run $60 to $450. Check with your city or county, and with your homeowners association if you have one, before work starts. You can add the permit as a separate line in this calculator."]
    ],
    sources: ["fixr_tree", "hg_tree", "hcp_tree"] },

  /* ---------------- FENCE ---------------- */
  { id: "fence", slug: "fence-cost-calculator", name: "Fence", cat: "Outdoor", zipKey: "fence",
    h1: "Fence Cost Calculator", kw: "fence installation cost", cont: 10,
    blurb: "Six fence materials per linear foot, with gates, height, old-fence removal and permits.",
    inputs: [
      num("lf", "Fence length (linear ft)", 150, 10, 2000, 5, { main: true }),
      sel("mat", "Fence material", "wood", [["chain", "Chain link"], ["wood", "Wood"], ["vinyl", "Vinyl"], ["alu", "Aluminum"], ["comp", "Composite"], ["iron", "Wrought iron"]], { main: true }),
      num("gates", "Walk gates", 1, 0, 10, 1, { main: true }),
      chk("tall", "8 ft tall instead of 4 to 6 ft", false),
      chk("rem", "Remove an old fence", false),
      chk("permit", "Include permit fee", true)
    ],
    summary: function (v) { return v.lf + " ft " + ({ chain: "chain link", wood: "wood", vinyl: "vinyl", alu: "aluminum", comp: "composite", iron: "wrought iron" })[v.mat] + " fence"; },
    calc: function (v) {
      var r = { chain: [9, 30], wood: [20, 50], vinyl: [30, 60], alu: [25, 75], comp: [20, 85], iron: [50, 85] }[v.mat];
      var out = [W("Installed fence (" + v.lf + " ft)", r, v.lf, "$" + r[0] + " to $" + r[1] + " per linear ft")];
      if (v.tall) out.push(W("Extra height (8 ft adds 25% to 35%)", [r[0] * 0.25, r[1] * 0.35], v.lf));
      if (v.gates > 0) out.push(W("Walk gates (" + v.gates + ")", [400, 800], v.gates));
      if (v.rem) out.push(W("Old fence removal", [3, 5], v.lf));
      if (v.permit) out.push(P("Permit", [40, 150]));
      return out;
    },
    check: "HomeAdvisor: average $2,800, typical $1,648 to $4,029 (35,128 projects). Angi: typical $1,857 to $4,776. Many reported projects are shorter than 150 ft.",
    assume: ["Per-foot installed prices are HomeAdvisor's current material table (2025 page).", "8 ft height adds 25% to 35% (HomeAdvisor).", "Gates use $400 to $800 each (Inch Calculator); driveway gates cost far more.", "Old fence removal is $3 to $5 per ft (HomeAdvisor)."],
    faq: [
      ["How much does a fence cost per foot?", "HomeAdvisor lists chain link $9 to $30, wood $20 to $50, vinyl $30 to $60 and aluminum $25 to $75 per linear foot installed."],
      ["What is the cheapest fence?", "Chain link, followed by basic wood."],
      ["Wood or vinyl?", "Vinyl costs more up front but needs little upkeep; wood is cheaper and needs staining or sealing."],
      ["Do I need a fence permit?", "Many cities require one, especially for fences over 6 ft or near property lines. Fees run about $40 to $150."],
      ["Is a fence cost estimator as accurate as a quote?", "No. A fence pricing calculator sets a budget from published per-foot prices. A quote adds what only a site visit shows: slopes, rocky soil, the exact gate count and local rules. Compare quotes against the line-by-line breakdown."],
      ["How much does a composite (Trex) fence cost per foot?", "HomeAdvisor lists composite fencing, the category that includes brands such as Trex, at $20 to $85 per linear foot installed. Pick Composite in the calculator to price your length."]
    ],
    sources: ["ha_fence", "angi_fence", "inch_fence"] },

  /* ---------------- PLUMBING ---------------- */
  { id: "plumbing", slug: "plumbing-cost-estimator", name: "Plumbing Job", cat: "Plumbing", zipKey: "plumbing",
    h1: "Plumbing Cost Estimator", kw: "plumbing cost estimator", cont: 0,
    blurb: "Common plumbing jobs priced for your area, with service call and after-hours options.",
    inputs: [
      sel("job", "Plumbing job", "toilet_install", [["leak", "Leak repair"], ["faucet", "Kitchen faucet installation"], ["toilet_repair", "Toilet repair"], ["toilet_install", "Toilet installation"], ["drain", "Kitchen sink drain clearing"], ["mainline", "Main water line replacement"], ["hourly", "Other job, by the hour"]], { main: true }),
      num("hrs", "Hours of work", 3, 1, 40, 0.5, { showIf: { job: "hourly" } }),
      chk("trip", "Add a service call fee", true, { main: true }),
      chk("em", "Emergency or after-hours", false, { main: true })
    ],
    summary: function (v) { return ({ leak: "leak repair", faucet: "kitchen faucet installation", toilet_repair: "toilet repair", toilet_install: "toilet installation", drain: "drain clearing", mainline: "main water line replacement", hourly: v.hrs + " hours of plumbing work" })[v.job] + (v.em ? " (after hours)" : ""); },
    calc: function (v) {
      var J = { leak: [130, 365], faucet: [219, 509], toilet_repair: [110, 350], toilet_install: [255, 770], drain: [150, 310], mainline: [525, 4800] };
      var base = v.job === "hourly" ? W("Labor (" + v.hrs + " hours at $75 to $150)", [75, 150], v.hrs) : W("Job price", J[v.job]);
      var out = [base];
      if (v.trip) out.push(W("Service call fee", [50, 250], 1, "some plumbers include this in the job price"));
      if (v.em) out.push({ label: "After-hours surcharge (1.5 to 3 times the job)", lo: base.lo * 0.5, hi: base.hi * 2, kind: "w", note: "" });
      return out;
    },
    check: "Plumbers typically charge $75 to $150 per hour plus a $50 to $250 service call fee (Housecall Pro, Nov 2026). Water heaters have their own calculator.",
    assume: ["Flat job prices are one provider's entries (Housecall Pro) and may exclude permits or wall repair.", "After-hours rates are 1.5 to 3 times standard (Housecall Pro and Jobber)."],
    faq: [
      ["How much does a plumber charge per hour?", "Usually $75 to $150 per hour, plus a $50 to $250 service call fee (Housecall Pro, Nov 2026)."],
      ["How much does it cost to install a toilet?", "About $255 to $770 for the job (Housecall Pro), plus any service call fee."],
      ["Are emergency plumbers more expensive?", "Yes, about 1.5 to 3 times the normal rate."],
      ["What about water heaters?", "Use the water heater or tankless calculators for those jobs."]
    ],
    sources: ["hcp_plumb", "jobber_plumb"] },

  /* ---------------- WATER HEATER ---------------- */
  { id: "waterheater", slug: "water-heater-replacement-cost-calculator", name: "Water Heater", cat: "Plumbing", zipKey: "plumbing",
    h1: "Water Heater Replacement Cost Calculator", kw: "water heater replacement cost", cont: 0,
    blurb: "Tank, tankless and heat pump water heaters, installed, with yearly energy cost compared.",
    inputs: [
      sel("type", "Water heater type", "tank50", [["tank40", "40-gallon tank"], ["tank50", "50-gallon tank"], ["tl_elec", "Tankless, electric"], ["tl_gas", "Tankless, gas or propane"], ["hp", "Hybrid heat pump"]], { main: true }),
      chk("vent", "Gas tankless replacing a tank (new venting needed)", false, { showIf: { type: "tl_gas" } }),
      chk("permit", "Include permit fee", true, { main: true })
    ],
    summary: function (v) { return ({ tank40: "40-gallon tank", tank50: "50-gallon tank", tl_elec: "electric tankless", tl_gas: "gas tankless", hp: "hybrid heat pump" })[v.type] + " water heater"; },
    calc: function (v) {
      var R = { tank40: [600, 3000], tank50: [700, 3100], tl_elec: [1400, 3000], tl_gas: [1600, 5600], hp: [2000, 4600] }[v.type];
      var out = [W("Water heater, installed (unit and labor)", R)];
      if (v.type === "tl_gas" && v.vent) out.push(W("New exhaust venting", [100, 600], 1, "old tank vents cannot be reused"));
      if (v.permit) out.push(P("Permit", [50, 200]));
      return out;
    },
    energy: { tank40: ["gas", 250, 420, "electric", 530, 600], tank50: ["gas", 250, 420, "electric", 530, 600], tl_elec: ["electric", 340, 540], tl_gas: ["gas", 220, 480], hp: null },
    check: "HomeGuide: standard tank replacement $600 to $3,100, tankless $1,400 to $5,600. HomeAdvisor tankless typical $1,393 to $3,814 (3,386 projects).",
    assume: ["Installed prices by type are HomeGuide's (unit plus labor).", "Gas tankless units need new venting when they replace a tank: $100 to $600 (HomeGuide).", "Haul-away of the old unit is usually included in installer quotes; confirm with yours."],
    faq: [
      ["How much does it cost to replace a water heater?", "HomeGuide reports $600 to $3,100 to replace a standard tank water heater and $1,400 to $5,600 for a tankless one, installed. A hybrid heat pump model runs $2,000 to $4,600. A permit adds about $50 to $200, and a gas tankless unit that replaces a tank also needs new venting, at $100 to $600."],
      ["Should I get a 40 or 50 gallon water heater?", "A 40-gallon tank suits 1 to 2 people with low hot water use and costs $600 to $3,000 installed. A 50-gallon tank suits larger families and costs $700 to $3,100 (HomeGuide). The installed price differs by only about $100, so choose by how much hot water your household uses at its busiest hour, not by price."],
      ["Is a tankless water heater worth it?", "It depends on your fuel and how long you will stay. Tankless costs more to install, $1,400 to $5,600 against $600 to $3,100 for a standard tank. HomeGuide's yearly gas cost is $220 to $480 for tankless and $250 to $420 for a tank, so gas savings can be small. See the tankless calculator for the payback comparison."],
      ["How long does a water heater last?", "HomeGuide puts tank water heaters at 8 to 12 years on average and tankless units at 15 to 20 years with proper maintenance. Age alone does not tell you when a unit will fail, so also watch for rusty water, leaks around the tank or water that no longer gets hot enough. Ask your installer about the warranty on the exact model you are buying."]
    ],
    sources: ["hg_wh", "hg_tl", "ha_tl"] },

  /* ---------------- TANKLESS ---------------- */
  { id: "tankless", slug: "tankless-water-heater-cost-calculator", name: "Tankless Water Heater", cat: "Plumbing", zipKey: "plumbing",
    h1: "Tankless Water Heater Cost Calculator", kw: "tankless water heater cost", cont: 0,
    blurb: "Installed cost of electric or gas tankless, plus yearly energy cost and payback against a tank.",
    inputs: [
      sel("fuel", "Fuel", "gas", [["elec", "Electric"], ["gas", "Gas or propane"]], { main: true }),
      chk("vent", "Replacing a gas tank (new venting needed)", true, { showIf: { fuel: "gas" }, main: true }),
      chk("permit", "Include permit fee", true, { main: true })
    ],
    summary: function (v) { return (v.fuel === "gas" ? "gas" : "electric") + " tankless water heater"; },
    calc: function (v) {
      var out = [W("Tankless unit, installed", v.fuel === "gas" ? [1600, 5600] : [1400, 3000], 1, "unit is about 40% to 45% of the total")];
      if (v.fuel === "gas" && v.vent) out.push(W("New exhaust venting", [100, 600]));
      if (v.permit) out.push(P("Permit", [50, 200]));
      return out;
    },
    payback: { gas: { tl: [220, 480], tank: [250, 420] }, elec: { tl: [340, 540], tank: [530, 600] }, tankCost: [700, 3100] },
    check: "HomeGuide: electric $1,400 to $3,000, gas or propane $1,600 to $5,600 installed. HomeAdvisor typical $1,393 to $3,814.",
    assume: ["Installed totals by fuel are HomeGuide's; its line items: labor $600 to $2,500, supplies $150 to $300, permit $50 to $200.", "Yearly energy costs are HomeGuide's ranges for tankless and tank heaters; your rates and use change them.", "Payback compares against a 50-gallon tank ($700 to $3,100 installed)."],
    faq: [
      ["How much does a tankless water heater cost?", "HomeGuide reports $1,400 to $3,000 for electric and $1,600 to $5,600 for gas or propane, installed."],
      ["Does a tankless water heater save money?", "Sometimes. HomeGuide's yearly energy ranges overlap with tank heaters for gas, so savings may be small; electric tankless saves more against an electric tank."],
      ["Why is gas tankless more expensive to install?", "It needs new venting ($100 to $600) and often a larger gas line."],
      ["Can I install it myself?", "Most warranties require professional installation, and gas work needs a licensed pro."]
    ],
    sources: ["hg_tl", "ha_tl", "hg_wh"] },

  /* ---------------- MOLD ---------------- */
  { id: "mold", slug: "mold-remediation-cost-calculator", name: "Mold Remediation", cat: "Restoration", zipKey: "mold",
    h1: "Mold Remediation Cost Calculator", kw: "mold remediation cost", cont: 10,
    blurb: "By affected area or by location in the home, with inspection and testing.",
    inputs: [
      sel("loc", "Where is the mold?", "area", [["area", "Wall or room area (I know the sq ft)"], ["bath", "Bathroom"], ["crawl", "Crawl space"], ["base", "Basement"], ["attic", "Attic"], ["hvac", "HVAC or ductwork"], ["house", "Whole house"]], { main: true }),
      num("sqft", "Affected area (sq ft)", 100, 5, 3000, 5, { showIf: { loc: "area" }, main: true }),
      chk("insp", "Professional mold inspection and testing", true, { main: true })
    ],
    summary: function (v) { return "mold remediation, " + ({ area: v.sqft + " sq ft affected", bath: "bathroom", crawl: "crawl space", base: "basement", attic: "attic", hvac: "HVAC or ductwork", house: "whole house" })[v.loc]; },
    calc: function (v) {
      var out = v.loc === "area" ? [W("Remediation (" + v.sqft + " sq ft at $10 to $30)", [10, 30], v.sqft)] :
        [W("Remediation, typical range for this location", { bath: [500, 1500], crawl: [500, 3000], base: [500, 4000], attic: [1000, 9000], hvac: [2500, 10000], house: [10000, 30000] }[v.loc])];
      if (v.insp) out.push(W("Mold inspection and testing", [300, 800]));
      return out;
    },
    check: "Averages: Angi $2,230, HomeAdvisor $2,365 (typical $1,223 to $3,751), Fixr $3,500 (range $1,500 to $9,000).",
    assume: ["Per sq ft $10 to $30 spans HomeAdvisor, HomeServe and Fixr (Aug 2025).", "Location ranges combine HomeAdvisor and Fixr: lowest low to highest high.", "Severity and containment needs change real prices but are not priced separately."],
    faq: [
      ["How much does mold remediation cost?", "Most homeowners pay about $1,200 to $3,800; Fixr's average is $3,500 and Angi's $2,230. Per sq ft, expect $10 to $30."],
      ["Does homeowners insurance cover mold?", "Often only when mold comes from a sudden covered event, such as a burst pipe, and not from long-term leaks or humidity."],
      ["How much is a mold inspection?", "About $300 to $800 (HomeGuide and Fixr)."],
      ["Is black mold removal more expensive?", "Angi lists $1,000 to $4,500; the area and spread matter more than the color."]
    ],
    sources: ["fixr_mold", "ha_mold", "hs_mold"] },

  /* ---------------- WATER DAMAGE ---------------- */
  { id: "water", slug: "water-damage-restoration-cost-calculator", name: "Water Damage", cat: "Restoration", zipKey: "water_damage",
    h1: "Water Damage Restoration Cost Calculator", kw: "water damage restoration cost", cont: 15,
    blurb: "Extraction and drying by water category, plus drywall, flooring, ceiling and mold repairs.",
    inputs: [
      num("sqft", "Affected area (sq ft)", 500, 20, 5000, 10, { main: true }),
      sel("cat", "Type of water", "c1", [["c1", "Category 1: clean (broken supply line)"], ["c2", "Category 2: gray (washer, dishwasher)"], ["c3", "Category 3: black (sewage, flood)"]], { main: true }),
      sel("floor", "Replace flooring", "none", [["none", "No"], ["carpet", "Carpet"], ["hard", "Hardwood"]], { main: true }),
      chk("dry", "Replace damaged drywall", true),
      chk("ceil", "Ceiling repair", false),
      chk("mold", "Mold found", false)
    ],
    summary: function (v) { return v.sqft + " sq ft, " + ({ c1: "clean", c2: "gray", c3: "black" })[v.cat] + " water"; },
    calc: function (v) {
      var r = { c1: [3, 6], c2: [4, 9], c3: [7, 12] }[v.cat];
      var out = [W("Water extraction and drying (" + v.sqft + " sq ft)", r, v.sqft, "$" + r[0] + " to $" + r[1] + " per sq ft")];
      if (v.dry) out.push(W("Drywall replacement", [1.5, 3.5], v.sqft, "assumes wall area equal to floor area"));
      if (v.floor === "carpet") out.push(W("New carpet", [2, 8], v.sqft));
      if (v.floor === "hard") out.push(W("New hardwood", [7, 25], v.sqft));
      if (v.ceil) out.push(W("Ceiling repair", [450, 1600]));
      if (v.mold) out.push(W("Mold removal", [1100, 3400]));
      return out;
    },
    check: "Angi typical $1,344 to $6,059 (1,393 projects). HomeGuide by class: class 1 $150 to $500, class 2 $1,500 to $5,000, class 3 $5,000 to $15,000, class 4 $15,000 to $100,000.",
    assume: ["Per sq ft by category spans HomeAdvisor (cat 1 $3 to $4, cat 2 $4 to $6.50, cat 3 $7 to $7.50) and HomeGuide (cat 1 $4 to $6, cat 2 $6 to $9, cat 3 $9 to $12).", "Drywall area is assumed equal to the affected floor area; adjust if only part of the walls is wet.", "Repair rates per sq ft are HomeGuide's; ceiling and mold flat ranges are HomeAdvisor's."],
    faq: [
      ["How much does water damage restoration cost?", "Angi reports most jobs at $1,344 to $6,059, from 1,393 member projects. Clean-water extraction and drying costs about $3 to $6 per sq ft, gray water $4 to $9 and black water, such as sewage, $7 to $12. Repairs like drywall at $1.50 to $3.50 per sq ft or a ceiling at $450 to $1,600 are added on top."],
      ["What is the difference between water damage category and class?", "Category is how dirty the water is: category 1 is clean, category 2 is gray water from a washer or dishwasher, and category 3 is black water from sewage or flooding. Class is how much water has soaked in, from class 1, a small area, to class 4, deep saturation. Both raise the price, and this calculator prices by category."],
      ["Does homeowners insurance cover water damage?", "Usually yes for sudden events, such as a burst pipe, and usually no for slow leaks, poor upkeep or flooding. Flood damage needs a separate flood insurance policy. Take photos before cleanup, keep receipts for emergency drying and call your insurer early, because the policy wording and your deductible decide what is paid."],
      ["How fast should water damage be cleaned up?", "Within 24 to 48 hours, because the U.S. EPA advises drying wet areas and items in that window to prevent mold growth. Shut off the water if you can do it safely, keep away from outlets and wet wiring, move belongings out of the water and call a restoration company to start extraction and drying."]
    ],
    sources: ["ha_water", "hg_water", "angi_water", "epa_mold"] }
  ];

  function roofArea(v) { return v.mode === "foot" ? v.area * Math.sqrt(+v.pitch * +v.pitch + 144) / 12 : v.area; }
  function matName(m) { return { tab3: "3-tab asphalt", arch: "architectural asphalt", wood: "wood shake", steel: "steel", alum: "aluminum", tile: "tile", slate: "slate" }[m]; }

  /* Read and validate inputs (bug fix: no negative or out-of-range values). */
  function readValues(tool, raw) {
    var v = {}, errors = {};
    tool.inputs.forEach(function (i) {
      var x = raw && raw[i.id] !== undefined ? raw[i.id] : i.def;
      if (i.type === "num") {
        var n = parseFloat(x);
        if (!isFinite(n)) { errors[i.id] = "Enter a number."; n = i.def; }
        else if (n < i.min || n > i.max) { errors[i.id] = "Use a value from " + i.min.toLocaleString("en-US") + " to " + i.max.toLocaleString("en-US") + "."; n = clamp(n, i.min, i.max); }
        v[i.id] = n;
      } else if (i.type === "chk") v[i.id] = x === true || x === "true" || x === "1" || x === 1;
      else { var ok = i.opts.some(function (o) { return o[0] === x; }); v[i.id] = ok ? x : i.def; }
    });
    return { v: v, errors: errors };
  }

  function visible(i, v) { if (!i.showIf) return true; for (var k in i.showIf) { var w = i.showIf[k]; if (typeof w === "string" && w.charAt(0) === "!") { if (v[k] === w.slice(1)) return false; } else if (v[k] !== w) return false; } return true; }

  /* Compute an estimate. mult = ZIP multiplier for this tool (1 = national). cont = contingency % (bug fix: not applied to permits or user figures). */
  function estimate(tool, v, mult, cont) {
    mult = mult || 1; cont = cont === undefined ? tool.cont : cont;
    var lines = tool.calc(v).map(function (l) { var m = l.kind === "w" ? mult : 1; return { label: l.label, lo: l.lo * m, hi: l.hi * m, kind: l.kind, note: l.note }; });
    var wlo = 0, whi = 0, lo = 0, hi = 0;
    lines.forEach(function (l) { lo += l.lo; hi += l.hi; if (l.kind === "w") { wlo += l.lo; whi += l.hi; } });
    if (cont > 0) { var c = { label: "Contingency (" + cont + "% of work)", lo: wlo * cont / 100, hi: whi * cont / 100, kind: "c", note: "" }; lines.push(c); lo += c.lo; hi += c.hi; }
    var likely = Math.sqrt(Math.max(lo, 1) * Math.max(hi, 1));
    return { lines: lines, lo: lo, hi: hi, likely: likely };
  }

  var api = { TOOLS: TOOLS, SOURCES: S, readValues: readValues, estimate: estimate, visible: visible, roofArea: roofArea };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CostEngine = api;
})(this);
