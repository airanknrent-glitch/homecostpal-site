/* Builds the HomeCostPal WordPress content bundle: pages/posts with SEO meta and JSON-LD, nav data, and front-end assets. */
const fs = require("fs");
const path = require("path");
const E = require("./engine.js");
global.CostEngine = E;
const UI = require("./ui.js");

const OUT = path.join(__dirname, "dist");
const MU = path.join(OUT, "mu-plugins", "hcp-core");
fs.mkdirSync(path.join(MU, "content"), { recursive: true });
fs.mkdirSync(path.join(MU, "assets"), { recursive: true });

const SITE = "{{SITE}}"; // replaced with home_url() in PHP
const UPDATED = "2026-11-29";
/* Date of the last real content revision of a page or post (new facts, sections or FAQs; not template changes or a single link).
   Feeds dateModified in the schema. Add or change a slug here in the same run that revises its content. */
const REVISED = require("./plan/revised_dates.json");
const BRAND = "HomeCostPal";
const CONTACT = "contact@homecostpal.com";
const esc = UI.esc;

const defaults = {}, ests = {};
E.TOOLS.forEach(t => { if (t.info) return; const r = E.readValues(t, {}); const e = E.estimate(t, r.v, 1, t.cont); ests[t.id] = { v: r.v, e }; defaults[t.id] = UI.money(e.lo) + " to " + UI.money(e.hi); });

const org = { "@type": "Organization", "@id": SITE + "/#org", name: BRAND, url: SITE + "/", email: CONTACT, sameAs: ["https://www.pinterest.com/homecostpal/", "https://bsky.app/profile/homecostpal.com", "https://www.youtube.com/@homecostpal", "https://gravatar.com/homecostpal", "https://www.crunchbase.com/organization/homecostpal", "https://medium.com/homecostpal"], logo: { "@type": "ImageObject", url: SITE + "/wp-content/themes/homecostpal/assets/logo-512.png", width: 512, height: 512 } };
const website = { "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: BRAND, publisher: { "@id": SITE + "/#org" }, inLanguage: "en-US" };
function crumbs(items) { return { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it[0], item: SITE + it[1] })) }; }
function faqLd(faq) { return { "@type": "FAQPage", mainEntity: faq.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }; }
function webpage(url, name, desc) { return { "@type": "WebPage", "@id": SITE + url + "#webpage", url: SITE + url, name, description: desc, isPartOf: { "@id": SITE + "/#website" }, dateModified: REVISED[url.replace(/\//g, "")] || UPDATED, inLanguage: "en-US" }; }

const items = [];
function add(o) {
  // on-page guards from the SEO playbook
  if (o.seo.title.length > 65) throw new Error("title too long: " + o.slug + " " + o.seo.title.length);
  if (o.seo.desc.length > 160 || o.seo.desc.length < 70) throw new Error("desc length: " + o.slug + " " + o.seo.desc.length);
  if (/"/.test(o.seo.desc)) throw new Error("quote in desc: " + o.slug);
  items.push(o);
}

/* ---------- Home ---------- */
add({ key: "home", type: "page", slug: "home", title: "Home", full: 1, content: UI.home(defaults) + "[hcp_callbox]",
  seo: { title: "Home Project Cost Calculators by ZIP Code | HomeCostPal", desc: "Free home project cost calculators for U.S. homeowners. Line-by-line estimates for your ZIP code, with the source and date of every price." },
  schema: [org, website, webpage("/", "Home project cost calculators by ZIP code", "Free home project cost calculators for U.S. homeowners.")] });

/* ---------- Calculators hub ---------- */
add({ key: "calculators", type: "page", slug: "calculators", title: "Home Cost Calculators", full: 1, content: UI.toolsPage(defaults),
  seo: { title: "Home Cost Calculators: 10 Free ZIP Estimators | HomeCostPal", desc: "Compare ten free home cost calculators: remodels, roof, fence, tree removal, plumbing, water heaters, mold and water damage, priced for your ZIP code." },
  schema: [webpage("/calculators/", "Home cost calculators", "Ten free home cost calculators priced by ZIP code."), crumbs([["Home", "/"], ["Calculators", "/calculators/"]]),
    { "@type": "ItemList", itemListElement: E.TOOLS.filter(t => !t.info).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.h1, url: SITE + "/" + t.slug + "/" })) }] });

/* ---------- Scheduled guide posts (posts/*.js) ---------- */
const QUEUE = JSON.parse(fs.readFileSync(path.join(__dirname, "plan", "queue.json"), "utf8")).queue;
const POSTS = fs.readdirSync(path.join(__dirname, "posts")).filter(f => /^[a-z0-9-]+\.js$/.test(f)).sort().map(f => require("./posts/" + f));
UI.addGuide("water", "water-damage-restoration", "24/7 water damage restoration help");
POSTS.forEach(p => (p.linkFrom || [p.tool]).filter(Boolean).forEach(id => UI.addGuide(id, p.slug, p.guideLabel || p.title)));

/* ---------- Tool pages ---------- */
const SEO = {
  kitchen: ["Kitchen Remodel Cost Calculator (2026): Estimate by ZIP", (d) => `Estimate your kitchen remodel cost by ZIP code. A typical 150 sq ft kitchen runs ${d}. See cabinets, counters, floors and labor line by line.`],
  bathroom: ["Bathroom Remodel Cost Calculator (2026): Estimate by ZIP", (d) => `Estimate your bathroom remodel cost by ZIP code. A typical 40 sq ft full bath runs ${d}. See fixtures, tile, plumbing and labor line by line.`],
  roof: ["New Roof Calculator: Roof Replacement Cost by ZIP (2026)", (d) => `New roof calculator: price a roof replacement by ZIP code. A typical 2,000 sq ft architectural shingle roof runs ${d}. Compare 7 materials.`],
  tree: ["Tree Removal Cost Calculator (2026): Estimate by ZIP", (d) => `Estimate tree removal cost by tree height, count, stumps and haul-away for your ZIP code. A typical job runs ${d}. Free, with sources.`],
  fence: ["Fence Cost Calculator and Estimator: Price per Foot by ZIP", (d) => `Free fence cost calculator and pricing estimator for your ZIP code. A typical 150 ft wood fence runs ${d}. Compare 6 materials and gates.`],
  plumbing: ["Plumbing Cost Estimator (2026): Job Prices by ZIP", (d) => `Estimate common plumbing job prices for your ZIP code, with service call and after-hours options. A typical toilet install runs ${d}.`],
  waterheater: ["Water Heater Replacement Cost Calculator (2026)", (d) => `Estimate water heater replacement cost by type and ZIP code. A 50-gallon tank runs ${d} installed. Compare tank, tankless and heat pump.`],
  tankless: ["Tankless Water Heater Cost Calculator: Install and Payback", (d) => `Estimate tankless water heater cost and payback for your ZIP code. Gas tankless runs ${d} installed. Compare yearly energy cost vs a tank.`],
  mold: ["Mold Remediation Cost Calculator (2026): Estimate by ZIP", (d) => `Estimate mold remediation cost by area or location in the home for your ZIP code. A 100 sq ft job runs ${d} with inspection. Free, sourced.`],
  water: ["Water Damage Restoration Cost Calculator (2026)", (d) => `Estimate water damage restoration cost by area, water category and flooring for your ZIP code. A 500 sq ft job runs ${d}. Free, sourced.`]
};
/* Extra server-rendered sections for single calculator pages (monthly page improvement, 4 Dec 2026). Figures: engine SOURCES or calculator estimates. */
const TB = require("./lib/blocks.js")(E, UI);
const EXTRA = {
  kitchen: () => { const t = TB.T("kitchen"), usd = n => TB.m(n);
    const share = [["Cabinets and shelving", 25, "Nearly 30%"], ["Installation and labor", 15, "25%"], ["Appliances", 15, "Not published"], ["Countertops and backsplash", 10, "Not published"], ["Flooring", 7, "Not published"], ["Lighting", 5, "About 5% (all electrical)"], ["Painting and drywall", 5, "Not published"], ["Sink and faucet", 5, "Not published"], ["Designer", 5, "3%"], ["Doors and windows", 4, "Not published"], ["Plumbing", 3, "Not published"], ["Permits and other", 1, "Not published"]];
    return TB.sec("kitchen-remodel-estimate", "Kitchen remodel estimate: from a minor update to high end",
      `<p>You can use this page as a kitchen remodel budget estimator before you pick any finishes. These four versions of the same 150 sq ft kitchen show how far the scope moves the total:</p>` +
      TB.scen(t, "Project", [["Minor: stock cabinets, laminate counters, sink; keep floor, lights and appliances; no permit", { ctr: "laminate", floor: "none", app: "keep", lights: 0, permit: false }], ["Full remodel, keeping your appliances", { app: "keep" }], ["Full remodel with a new appliance package", {}], ["High end: custom cabinets, granite, hardwood, new appliances", { cab: "custom", ctr: "granite", floor: "hardwood" }]]) +
      `<p class="hint">${TB.note}</p><p>The cost of a kitchen remodel without appliances is ${usd(TB.est(t).likely - TB.est(t, { app: "keep" }).likely)} lower at the likely figure. For comparison, HomeAdvisor's minor kitchen remodel cost is $10,000 to $20,000, above our minor row, which leaves out new floors, lights and a permit. Its high end kitchen remodel cost starts at $65,000 for a total makeover. Our high-end row has a lower likely figure because it uses one standard appliance package and keeps the layout.</p>`) +
      TB.sec("kitchen-cost-breakdown", "Kitchen remodel cost breakdown: where a $25,000 budget goes",
      `<p>Two published guides split a kitchen budget by line. The dollar column applies HomeGuide's shares to $25,000, so you can check whether one part of your plan is taking too much.</p>` +
      TB.table(["Part of the job", "HomeGuide share", "On a $25,000 budget", "HomeAdvisor share"], share.map(r => [r[0], r[1] + "%", usd(25000 * r[1] / 100), r[2]])) +
      `<p>The sources disagree most on labor. HomeGuide puts the kitchen remodel labor cost at $2,300 to $7,500 and 15% of the budget, HomeAdvisor says to plan for 25%, and Fixr says 50% to 60%. This kitchen renovation calculator uses HomeAdvisor's 25% of construction cost, then adjusts it to wages in your ZIP code.</p>`) +
      TB.sec("kitchen-remodel-quotes", "From calculator to kitchen remodel quotes",
      `<p>An online kitchen renovation estimate gets you a range; only a contractor who has seen the room can give a firm price. Our kitchen remodel cost estimator does not price the lines below, so check that each quote says whether they are included:</p>` +
      TB.table(["Line to ask about", "Published price", "Source"], [["Demolition and haul-away", "$500 to $2,500", "HomeGuide"], ["New plumbing pipes", "$450 to $1,800 per fixture", "HomeGuide"], ["Electrical panel upgrade", "$520 to $2,000", "HomeAdvisor"], ["Wall painting", "$1 to $3 per sq ft", "HomeGuide"], ["Installing a new gas line", "$350 to $2,000", "HomeGuide"], ["Designer", "$65 to $250 an hour", "HomeAdvisor"]]) +
      `<p>To estimate kitchen remodel cost for a room with any of these, add them to the calculator's total, then compare the result with at least two written quotes. For prices by room dimensions, island and cabinet painting costs, and how long the work takes, read the <a href="/kitchen-remodel-cost/">kitchen remodel cost guide</a>. Moving the sink? Price it in the <a href="/plumbing-cost-estimator/">plumbing cost estimator</a>.</p><p class="hint">Sources for these three sections: <a href="https://homeguide.com/costs/kitchen-remodel-cost" rel="noopener nofollow" target="_blank">HomeGuide, kitchen remodel cost</a> (31 Dec 2025), <a href="https://www.homeadvisor.com/cost/kitchens/remodel-a-kitchen/" rel="noopener nofollow" target="_blank">HomeAdvisor</a> (updated 17 Jun 2026) and <a href="https://www.fixr.com/costs/kitchen-remodeling" rel="noopener nofollow" target="_blank">Fixr</a> (published 26 Feb 2025). All checked 18 Dec 2026.</p>`); },
  water: () => { const t = TB.T("water");
    return TB.sec("free-water-damage-estimate", "Free water damage estimate: what each line costs",
      `<p>Use this calculator as a free water damage estimate before any company visits. It builds the price line by line, the same way a restoration quote does:</p>` +
      TB.table(["Line", "Price used", "Source"], [["Extraction and drying, clean water", "$3 to $6 per sq ft", "HomeAdvisor and HomeGuide"], ["Extraction and drying, gray water", "$4 to $9 per sq ft", "HomeAdvisor and HomeGuide"], ["Extraction and drying, black water", "$7 to $12 per sq ft", "HomeAdvisor and HomeGuide"], ["Drywall replacement", "$1.50 to $3.50 per sq ft", "HomeGuide"], ["New carpet", "$2 to $8 per sq ft", "HomeGuide"], ["New hardwood", "$7 to $25 per sq ft", "HomeGuide"], ["Ceiling repair", "$450 to $1,600", "HomeAdvisor"], ["Mold removal", "$1,100 to $3,400", "HomeAdvisor"]]) +
      `<p>The first three lines are the restoration. The rest are the water damage reconstruction cost: rebuilding walls, floors and ceilings once everything is dry. So how much does it cost for water damage restoration of a typical area? Here is the calculator at U.S. average prices:</p>` +
      TB.scen(t, "Job", [["250 sq ft, clean water, new drywall", { sqft: 250 }], ["500 sq ft, clean water, new drywall", { sqft: 500 }], ["500 sq ft, gray water, drywall and carpet", { sqft: 500, cat: "c2", floor: "carpet" }], ["1,000 sq ft, black water, drywall, carpet and ceiling", { sqft: 1000, cat: "c3", floor: "carpet", ceil: true }]]) +
      `<p class="hint">${TB.note}</p><p>Water damage restoration prices and water restoration prices differ by region, mostly because of labor. Enter your ZIP code and the calculator adjusts the water damage repair price with local wage and price-level data (BLS and BEA). When you ask a local company for a free estimate for water damage restoration, ask it to price the same lines, so you can compare the water damage price line by line instead of only the total. For averages, mitigation rates and SERVPRO pricing, read the <a href="/water-damage-restoration-cost/">water damage restoration cost guide</a>. Need help right now? See <a href="/water-damage-restoration/">24/7 water damage restoration help</a>.</p>`); },
  mold: () => { const t = TB.T("mold"); const ni = o => Object.assign({ insp: false }, o);
    return TB.sec("mold-remediation-estimate", "Mold remediation estimate: price per square foot and by location",
      `<p>This calculator gives a mold remediation estimate in two ways. If you can measure the affected area, it multiplies it by $10 to $30, the mold remediation cost per sq ft shared by HomeAdvisor, HomeServe and Fixr. If the mold fills a whole space, it uses the published range for that location. An inspection and testing line ($300 to $800) is added when ticked.</p>` +
      TB.scen(t, "Affected area, remediation only", [["10 sq ft", ni({ sqft: 10 })], ["50 sq ft", ni({ sqft: 50 })], ["100 sq ft", ni({ sqft: 100 })], ["300 sq ft", ni({ sqft: 300 })]]) +
      `<p>How much to remove mold from a whole room or space? Pick the location:</p>` +
      TB.scen(t, "Location, remediation only", [["Bathroom", ni({ loc: "bath" })], ["Crawl space", ni({ loc: "crawl" })], ["Basement", ni({ loc: "base" })], ["Attic", ni({ loc: "attic" })], ["HVAC or ductwork", ni({ loc: "hvac" })], ["Whole house", ni({ loc: "house" })]]) +
      `<p class="hint">${TB.note}</p><p>Use the estimate to check each mold remediation price you are quoted. Ask companies to list containment, removal, cleaning and testing separately, then compare the cost of mold removal line by line. For national averages, project-size bands and the difference between removal and remediation, read the <a href="/mold-remediation-cost/">mold remediation cost guide</a>. Mold after a leak? Price the drying in the <a href="/water-damage-restoration-cost-calculator/">water damage restoration cost calculator</a>.</p>`); },
  roof: () => { const t = TB.T("roof"), e = TB.est(t), tab = TB.est(t, { mat: "tab3" }), steel = TB.est(t, { mat: "steel" }), foot2k = TB.est(t, { mode: "foot", area: 2000 });
    return TB.sec("new-roof-calculator", "New roof calculator: how your roof replacement cost is figured",
      `<p>Roofers price a new roof by the square, which is 100 sq ft of roof surface. This calculator turns your roof area into squares, multiplies them by the installed price for the material you pick ($425 to $2,200 per square, labor included, from the sources listed below), and adds tear-off at $100 to $150 per square plus a 10% contingency. If you only know your home's footprint, it adds roof area for the pitch. Not sure of your pitch? Measure it first with the <a href="/roof-pitch-calculator/">roof pitch calculator</a>.</p>` +
      TB.scen(t, "Roof area, architectural shingles", [["1,000 sq ft (10 squares)", { area: 1000 }], ["1,500 sq ft (15 squares)", { area: 1500 }], ["2,000 sq ft (20 squares)", { area: 2000 }], ["2,500 sq ft (25 squares)", { area: 2500 }], ["3,000 sq ft (30 squares)", { area: 3000 }]]) +
      `<p class="hint">${TB.note}</p><p><b>Flat or low-slope roof?</b> The materials above are for pitched roofs. An EPDM rubber roof costs $3.50 to $10.00 per sq ft installed according to HomeGuide, or $4.25 to $12 according to This Old House, so a 1,000 sq ft flat roof lands roughly between $3,500 and $12,000. The two sources disagree, so get quotes from flat-roof specialists.</p><p>For averages, asphalt shingle details and extra costs, read the <a href="/roof-replacement-cost/">roof replacement cost guide</a>. Weighing steel panels? See the <a href="/metal-roof-cost/">metal roof cost guide</a>, and check how many years your current roof has left in the <a href="/how-long-does-a-roof-last/">roof lifespan guide</a>.</p>`) +
      TB.sec("roof-replacement-estimate", "Roof replacement estimate: every line and where its price comes from",
      `<p>This roofing cost estimator builds a roof replacement estimate the way a roofer's quote does, one line at a time. It is free, asks for no email, and adjusts labor to your ZIP code with BLS wage and BEA price data. Here is what each line of the estimate for roof replacement uses:</p>` +
      TB.table(["Line", "Price used", "Note"], [["Installed roofing, 3-tab asphalt shingles", "$425 to $825 per square", "Labor included"], ["Installed roofing, architectural shingles", "$450 to $1,250 per square", "Labor included"], ["Installed roofing, steel or aluminum", "$450 to $1,700 or $650 to $2,100 per square", "Labor included"], ["Installed roofing, cedar shake, tile or slate", "$800 to $1,430, $500 to $1,800 or $1,200 to $2,200 per square", "Labor included"], ["Tear-off of the old roof", "$100 to $150 per square", "Untick it for a layover"], ["Decking repair", "Your own allowance", "Found only after tear-off"], ["Contingency", "10%", "Flashing and decking surprises"]]) +
      `<p>How to calculate roof replacement cost by hand: divide the roof area by 100 to get squares, multiply by the price per square for your material, add tear-off, then add 10% for surprises. The new roof cost calculator above does exactly that and shows a low, likely and high figure. For 2,000 sq ft of roof it gives ${TB.rng(e)} in architectural shingles and ${TB.rng(tab)} in 3-tab shingles.</p>` +
      `<p>Is this roofing cost calculator accurate? It uses published installed prices, so it lands inside the national ranges in the <a href="/roof-replacement-cost/">roof replacement cost guide</a>, while the average cost to replace roof jobs in your own area can be higher or lower. As a roof replacement estimate calculator it gives a range, not one number, because real quotes vary. Most other roofing costs calculator pages show one national total; this one shows every line and its source, and there is no roofing calculator cost or sign-up.</p>` +
      `<p>Want to estimate roof replacement cost for a different material? Change the material and the replacement roof cost calculator reprices every line. Switching materials is a roof change estimate too: going from shingles to steel only changes the price per square, so 2,000 sq ft of steel comes to ${TB.rng(steel)}. The new roof cost estimate includes tear-off by default; untick it if a roofer will lay new shingles over the old ones. Pricing only part of a roof, as in a reshingle roof estimate for one slope? Enter just that area. For a flat roof estimate this new roof cost estimator does not apply; use the EPDM rates in the note above.</p>`) +
      TB.sec("roof-replacement-quote", "From estimate to roof replacement quote",
      `<p>A roof replacement quote from a licensed roofer is the only firm price. Use this reroof cost calculator first, so you can check each new roof estimate line by line: area in squares, material per square, tear-off, decking, permits and cleanup. Because it is a roofing replacement cost calculator, not a repair tool, every roofing replacement estimate here assumes the whole roof is redone.</p><ul class="list"><li><b>Ask for lines, not a lump sum.</b> A replacement roof estimate with one total is hard to check. If roofing cost estimates differ by thousands, ask each roofer which line causes it.</li><li><b>Compare like with like.</b> Keep new roof estimates comparable by asking every roofer for the same roof area in squares. Get at least two roof replacement estimates.</li><li><b>Check the lines quotes leave out.</b> Angi puts permits at $100 to $1,400. This Old House's sample budget adds $500 for debris removal, part of the full cost to get roof replaced, and suggests a 10% to 20% contingency; our estimate uses 10%.</li><li><b>Know the split.</b> Bob Vila says materials are about 40% of the project, so the cost of new roof materials alone is well under half of a quote. How much does roofing cost per hour? Angi lists $40 to $90 for each worker.</li><li><b>Line up the total.</b> The roofing replacement cost on a quote should match these lines. Set the replace roof cost each roofer gives against the likely figure above, and treat decking as the cost to redo roof boards that only shows up after tear-off.</li></ul>`) +
      TB.sec("roof-cost-questions", "How much does it cost to replace your roof? Short answers",
      `<ul class="list"><li><b>How much should a new roof cost?</b> For 2,000 sq ft of roof in architectural shingles with tear-off, this calculator says ${TB.rng(e)}. A 2,000 sq ft house with a 6/12 pitch has more roof than that, so it comes to ${TB.rng(foot2k)}. This Old House's 2026 average for a 2,000 sq ft home is $15,439. A quote far outside these needs a line-by-line explanation.</li><li><b>What is the average price to replace a roof?</b> The averages run from $9,072 (Bob Vila) and $9,511 (Angi) to $14,000 (Inch Calculator) and $15,439 (This Old House).</li><li><b>How much does replacing a roof cost per square foot?</b> Around $4 to $11 per sq ft of roof, according to Angi.</li><li><b>How much should a roof cost on a small house?</b> Angi lists $4,900 to $12,300 for a 1,000 sq ft house, about 1,120 sq ft of roof, and Bob Vila $4,000 to $5,500 for a 1,000 sq ft shingle roof.</li><li><b>How much does a metal, tile or slate roof cost?</b> Steel runs $450 to $1,700 per square installed, clay or concrete tile $500 to $1,800, and slate $1,200 to $2,200. Changing 2,000 sq ft from shingles to steel comes to ${TB.rng(steel)} here.</li><li><b>3-tab or architectural shingles?</b> On 2,000 sq ft, ${TB.rng(tab)} for 3-tab against ${TB.rng(e)} for architectural, which typically last 25 to 40 years instead of 12 to 25.</li><li><b>Does a steep or two-story roof cost more?</b> Angi adds $1,000 to $3,000 for a steep roof. No source we use prices stories separately, so enter the full roof area.</li><li><b>Why is the price higher in my ZIP code?</b> Mostly labor. Enter your ZIP code and the calculator adjusts it with local wage and price-level data, because the national average is only a starting point.</li></ul>` +
      `<p>The prices above are for the whole roof. To price only a garage or porch roof, enter that smaller area, and untick tear-off if the new shingles go over the old ones. After a storm, price the full roof here, then ask your insurer what the policy covers. Ask the roofer to check the decking and flashing before you sign, and expect a higher price for hard access or work around chimneys and skylights. For averages by source, size and material, read the <a href="/roof-replacement-cost/">roof replacement cost guide</a>; for steel panels, the <a href="/metal-roof-cost/">metal roof cost guide</a>.</p><p class="hint">Sources for the figures in these three sections, besides the calculator's own rates: <a href="https://www.angi.com/articles/how-much-does-roof-replacement-cost.htm" rel="noopener nofollow" target="_blank">Angi, roof replacement cost</a> (no date shown; checked 11 Dec 2026), <a href="https://www.bobvila.com/articles/roof-replacement-cost/" rel="noopener nofollow" target="_blank">Bob Vila, roof replacement cost</a> (updated 16 Apr 2024) and <a href="https://www.thisoldhouse.com/roofing/roof-replacement-cost-calculator" rel="noopener nofollow" target="_blank">This Old House, roof replacement cost calculator</a> (updated 2026). Calculator figures are HomeCostPal estimates at U.S. average prices, not quotes.</p>`); },
  fence: () => { const t = TB.T("fence");
    return TB.sec("fence-cost-estimator", "Fence cost estimator: price per foot by material",
      `<p>This fence pricing calculator multiplies your fence length by HomeAdvisor's installed price per linear foot for the material, then adds gates, extra height, old fence removal and the permit as separate lines. Installed prices per linear foot, labor included:</p>` +
      TB.table(["Material", "Installed price per linear ft"], [["Chain link", "$9 to $30"], ["Wood", "$20 to $50"], ["Vinyl", "$30 to $60"], ["Aluminum", "$25 to $75"], ["Composite (brands such as Trex)", "$20 to $85"], ["Wrought iron", "$50 to $85"]]) +
      `<p class="hint">HomeAdvisor installed prices (2025 page).</p><p>Use the estimate like a quote calculator before you call installers: ask each one to price the same lines, then compare. Slopes, rocky soil, tree roots and local height rules are what usually move a real quote away from the estimate. For chain link prices by height, coating and gate type, see the <a href="/chain-link-fence-cost/">chain link fence cost guide</a>; for averages and choosing a material, read the <a href="/fence-installation-cost/">fence installation cost guide</a>.</p>`); }
};
E.TOOLS.forEach(t => {
  if (t.info) return;
  const { v, e } = ests[t.id];
  let html = UI.toolPage(t, v, e, null, {}).replace('<div class="byline">', "[hcp_callbox tool=\"" + t.id + "\"]" + '<div class="byline">');
  if (EXTRA[t.id]) html = html.replace('<div class="cols">', EXTRA[t.id]() + '<div class="cols">');
  const [title, descF] = SEO[t.id];
  add({ key: "tool-" + t.id, type: "page", slug: t.slug, title: t.h1, full: 1, tool: t.id, content: html,
    seo: { title, desc: descF(defaults[t.id]) },
    schema: [
      { "@type": "WebApplication", "@id": SITE + "/" + t.slug + "/#app", name: t.h1, url: SITE + "/" + t.slug + "/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: t.blurb, publisher: { "@id": SITE + "/#org" }, dateModified: REVISED[t.slug] || UPDATED },
      webpage("/" + t.slug + "/", t.h1, descF(defaults[t.id])),
      faqLd(t.faq),
      crumbs([["Home", "/"], ["Calculators", "/calculators/"], [t.name, "/" + t.slug + "/"]])] });
});

/* ---------- Roof pitch calculator (information tool, geometry only; page at /roof-pitch-calculator/) ---------- */
{
  const t = E.TOOLS.find(x => x.id === "pitch"), r = E.readValues(t, {}), roofT = TB.T("roof");
  const dg = p => (Math.atan(p / 12) * 180 / Math.PI).toFixed(1), mu = p => (Math.sqrt(p * p + 144) / 12).toFixed(3), pc = p => (p / 12 * 100).toFixed(1);
  const chart = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24].map(p => [p + "/12", dg(p) + "°", pc(p) + "%", mu(p)]);
  const degRows = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60].map(d => [d + "°", (12 * Math.tan(d * Math.PI / 180)).toFixed(2) + "/12"]);
  const minRows = t.mins.map(m => [m[0], (m[1] < 1 ? (m[1] === 0.25 ? "1/4" : "1/2") : m[1]) + " in 12", dg(m[1]) + "°"]);
  const quick = TB.quick(`A roof pitch calculator divides the rise by the run and multiplies by 12: a roof that rises <b>6 inches over 12 inches</b> of run is a <b>6/12 pitch</b>, about <b>26.6 degrees</b> or a 50% slope. Its area multiplier is 1.118, so a 1,500 sq ft footprint carries about 1,677 sq ft of roof. Under the 2021 International Residential Code, asphalt shingles need at least 2/12.`);
  const sections =
    TB.sec("roof-pitch-chart", "Roof pitch chart: degrees, slope and multiplier", `<p>Every common pitch with its angle, slope percent and roof area multiplier (pitch factor). All values are geometry, so they are the same on any roof.</p>` + TB.table(["Pitch", "Angle", "Slope", "Multiplier"], chart) + `<p>Multiply your footprint by the multiplier to get roof area. A 4/12 roof pitch adds 5.4% to the footprint, a 6/12 roof pitch 11.8%, an 8/12 pitch 20.2% and a 12/12 pitch 41.4%.</p>`) +
    TB.sec("degrees-to-pitch", "Roof pitch to degrees and degrees to roof pitch", `<p>To turn a pitch into degrees, take the arctangent of rise over run. To turn degrees into pitch, multiply 12 by the tangent of the angle. Some angles people search for:</p>` + TB.table(["Angle", "Pitch"], degRows) + `<p>A 45 degree roof is a 12/12 pitch. A 30 degree roof is about a 6.93/12 pitch, close to 7/12.</p>`) +
    TB.sec("how-to-measure-roof-pitch", "How to measure roof pitch", `<ol class="list"><li><b>In the attic:</b> hold a level against the underside of a rafter, mark 12 inches along the level, and measure straight up from that mark to the rafter. That number is the rise per 12.</li><li><b>At a gable end:</b> from a ladder, hold the level against the rake board and measure the same way. Or measure the height from the top of the wall to the ridge and divide it by half the building width, then multiply by 12.</li><li><b>With an angle finder or phone app:</b> read the angle in degrees, then choose "Roof angle in degrees" in the calculator.</li></ol><p>Roof work is a fall risk. Measure from the attic or a ladder at the gable when you can, and leave the roof surface to a roofer.</p>`) +
    TB.sec("minimum-roof-pitch-by-material", "Minimum roof pitch by roofing material", `<p>The 2021 International Residential Code sets these minimum slopes. Many cities adopt it with changes, and roofing makers can require more, so check both before you choose a material.</p>` + TB.table(["Material", "Minimum slope", "Angle"], minRows) + `<p>Asphalt shingles from 2/12 up to 4/12, and tile from 2.5/12 up to 4/12, need two layers of underlayment. Flatter roofs use membranes such as EPDM; the <a href="/roof-replacement-cost-calculator/">roof replacement cost calculator</a> page lists EPDM prices.</p>`) +
    TB.sec("roof-pitch-and-cost", "How roof pitch changes roof size and replacement cost", `<p>A steeper roof has more surface over the same footprint, so it needs more shingles and labor. Here is the roof replacement cost calculator for a 1,500 sq ft footprint in architectural shingles with tear-off, at different pitches:</p>` + TB.scen(roofT, "Pitch", [["4/12", { mode: "foot", area: 1500, pitch: "4" }], ["6/12", { mode: "foot", area: 1500, pitch: "6" }], ["8/12", { mode: "foot", area: 1500, pitch: "8" }], ["10/12", { mode: "foot", area: 1500, pitch: "10" }], ["12/12", { mode: "foot", area: 1500, pitch: "12" }]]) + `<p class="hint">${TB.note}</p><p>These lines price roof area only. Quotes for steep roofs often add safety equipment and slower work; the <a href="/roof-replacement-cost/">roof replacement cost guide</a> lists those extra costs. To check how many years your current roof has left, see <a href="/how-long-does-a-roof-last/">how long a roof lasts</a>.</p>`);
  let html = UI.toolPage(t, r.v, null, null, {}).replace("</header>", "</header>" + quick).replace('<div class="cols">', sections + '<div class="cols">');
  const seo = { title: "Roof Pitch Calculator: Pitch to Degrees, Multiplier, Chart", desc: "Free roof pitch calculator: turn rise and run or degrees into x/12 pitch, slope percent, roof area multiplier and rafter length, with a pitch chart." };
  add({ key: "tool-pitch", type: "page", slug: t.slug, title: t.h1, full: 1, tool: "pitch", content: html, seo,
    schema: [
      { "@type": "WebApplication", "@id": SITE + "/" + t.slug + "/#app", name: t.h1, url: SITE + "/" + t.slug + "/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: t.blurb, publisher: { "@id": SITE + "/#org" }, dateModified: REVISED[t.slug] || UPDATED },
      webpage("/" + t.slug + "/", t.h1, seo.desc), faqLd(t.faq),
      crumbs([["Home", "/"], ["Calculators", "/calculators/"], [t.name, "/" + t.slug + "/"]])] });
}

/* ---------- Embeddable calculators: /embed/<id>/ bodies (served by inc/embed.php) and the /embed-calculators/ page ---------- */
const EMB = E.TOOLS.filter(t => !t.info);
const embeds = { tools: {} };
EMB.forEach(t => { const { v, e } = ests[t.id]; embeds.tools[t.id] = { name: t.name, h1: t.h1, slug: t.slug, html: UI.widget(t, v, e) }; });
fs.writeFileSync(path.join(MU, "content", "embeds.json"), JSON.stringify(embeds));
{
  const first = EMB[0];
  const snip = (t) => `<iframe src="https://homecostpal.com/embed/${t.id}/" title="${t.name} cost calculator by HomeCostPal" data-hcp-embed loading="lazy" style="width:100%;max-width:820px;height:1150px;border:0"></iframe>\n<p style="font-size:13px;margin:4px 0 0">Calculator by <a href="https://homecostpal.com/${t.slug}/" rel="nofollow">HomeCostPal</a></p>\n<script async src="https://homecostpal.com/embed.js"></script>`;
  const opts = EMB.map(t => `<option value="${t.id}" data-slug="${t.slug}" data-name="${esc(t.name)}">${esc(t.name)} calculator</option>`).join("");
  const list = EMB.map(t => `<li><a href="/${t.slug}/">${esc(t.h1)}</a></li>`).join("");
  const efaq = [
    ["Is the embeddable calculator really free?", "Yes. You can add any HomeCostPal calculator to your website, blog or client portal at no cost and with no sign-up. Copy the code, paste it into an HTML block, and the calculator works right away. We ask only that you keep the small credit line under it."],
    ["Will the calculator show my visitors local prices?", "Yes. Visitors can type their 5-digit ZIP code inside the calculator. Labor is then scaled with local trade wages from the U.S. Bureau of Labor Statistics and materials with regional price levels from the U.S. Bureau of Economic Analysis, the same way as on HomeCostPal."],
    ["Does the embed work on WordPress, Wix and Squarespace?", "The code is a standard iframe plus a small script that sets the height, so it works on any site builder that accepts custom HTML. In WordPress, use a Custom HTML block. In Wix or Squarespace, use their embed or code block. If scripts are blocked, the iframe still works at a fixed height."],
    ["Do prices in the embedded calculator stay up to date?", "Yes. The calculator loads from HomeCostPal each time, so when we update a price, a source or a wage figure, every embedded copy updates too. You never need to change the code on your site. Every price still shows its source on the full calculator page."],
    ["Can I change the design or remove the credit link?", "Please keep the calculator and the credit line as they are. The credit tells your visitors where the estimate comes from and where to read the sources. If you need a different size, change the width or height in the code. For other changes, email contact@homecostpal.com."]
  ];
  add({ key: "embed-calculators", type: "page", slug: "embed-calculators", title: "Free Calculators for Your Website", full: 1,
    content: `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Free calculators for your website</span></nav><header class="phead"><h1>Free home cost calculators for your website</h1><p class="lede">Add a free home cost calculator to your website in under a minute. Pick one of ${EMB.length} calculators, copy the code and paste it into any page. Your visitors get a line-by-line estimate for their ZIP code, and you never have to update the prices yourself.</p></header>` +
      `<section class="card embpick" id="embedpicker"><div class="field"><label for="embsel">Choose a calculator</label><select id="embsel">${opts}</select></div><div class="field"><label for="embcode">Copy this code into your page</label><textarea id="embcode" rows="6" readonly spellcheck="false">${esc(snip(first))}</textarea></div><div class="ctarow"><button class="btn" type="button" data-copyembed>Copy code</button><span class="hint" id="embmsg" aria-live="polite"></span></div></section>` +
      `<section><h2 class="h3">Preview</h2><iframe id="embprev" src="/embed/${first.id}/" title="Calculator preview" data-hcp-embed loading="lazy" style="width:100%;height:1150px;border:0"></iframe></section>` +
      `<div class="cols"><section id="how-embed"><h2 class="h3">How to add a calculator to your site</h2><ol class="list"><li>Choose a calculator above. The preview shows exactly what your visitors will see.</li><li>Press Copy code.</li><li>In WordPress, add a Custom HTML block and paste the code. On Wix, Squarespace, Webflow or Shopify, use their embed or code block.</li><li>Publish the page. The calculator sets its own height and works on phones.</li></ol></section>` +
      `<section id="embed-rules"><h2 class="h3">Simple rules</h2><ul class="list"><li>Free for any website, including contractor, real estate and home blogs.</li><li>Keep the credit line under the calculator.</li><li>Do not change the estimates or present them as quotes.</li><li>Prices and sources update automatically.</li></ul></section></div>` +
      `<section class="card"><h2 class="h3">All embeddable calculators</h2><ul class="list">${list}</ul></section>` + UI.faqHtml(efaq),
    seo: { title: "Free Home Cost Calculators for Your Website | HomeCostPal", desc: "Embed a free home cost calculator on your website: kitchen, bath, roof, fence, plumbing, mold and water damage, priced by ZIP code. Copy, paste, done." },
    schema: [webpage("/embed-calculators/", "Free home cost calculators for your website", "Embed a free home cost calculator on your website."), faqLd(efaq), crumbs([["Home", "/"], ["Free calculators for your website", "/embed-calculators/"]])] });
}

/* ---------- Posts (guides) ---------- */
function article(slug, title, cat, excerpt, content, faq, seo, tool, date) {
  const d = date || UPDATED;
  add({ key: "post-" + slug, type: "post", slug, title, cat, excerpt, tool, content, date: d + " 00:00:00",
    seo, schema: [
      { "@type": "Article", "@id": SITE + "/" + slug + "/#article", headline: title, description: seo.desc, datePublished: d, dateModified: REVISED[slug] || d, author: { "@type": "Organization", name: "HomeCostPal Research", url: SITE + "/about/" }, publisher: { "@id": SITE + "/#org" }, mainEntityOfPage: SITE + "/" + slug + "/", inLanguage: "en-US" },
      faqLd(faq), crumbs([["Home", "/"], ["Guides", "/guides/"], [title, "/" + slug + "/"]])] });
}
{
  const t = E.TOOLS.find(x => x.id === "waterheater");
  article("water-heater-replacement-cost", "Water Heater Replacement Cost in 2026: By Type, Size and ZIP", "Plumbing",
    "What it costs to replace a water heater in 2026: installed prices by type and size, permit and venting costs, yearly energy cost and when tankless pays off.",
    UI.article(t, ests.waterheater.v, ests.waterheater.e) + "[hcp_callbox]", t.faq,
    { title: "Water Heater Replacement Cost in 2026: By Type and Size", desc: "Water heater replacement costs about " + defaults.waterheater + " for a 50-gallon tank, installed. See prices by type, permit, venting and yearly energy cost." }, "waterheater");
}
{
  const t = E.TOOLS.find(x => x.id === "rooflife");
  const r = E.readValues(t, {});
  const matName = Object.fromEntries(t.inputs[0].opts);
  const rows = Object.keys(t.life).map(k => `<tr><td>${esc(matName[k])}</td><td>${t.life[k][0]} to ${t.life[k][1]} years</td><td>${t.life[k][2]}${k === "tile" ? "+" : ""} years</td></tr>`).join("");
  const intro = `<p class="lede">Most asphalt shingle roofs last about 20 to 30 years. 3-tab shingles typically last 12 to 25 years and architectural shingles 25 to 40. Metal roofs last 40 to 80 years, clay or concrete tile 50 to 100, and slate 60 to 150. Use the calculator below to see how many years your roof likely has left.</p>`;
  const table = `<section id="lifespan-by-material"><h2>Roof lifespan by material</h2><p>Typical service-life ranges, with the single figure InterNACHI lists for each material. Climate, storms, attic ventilation and installation quality move a roof toward the low or high end.</p><div class="card"><div class="tw"><table class="ptable"><thead><tr><th scope="col">Roofing material</th><th scope="col">Typical life</th><th scope="col">InterNACHI figure</th></tr></thead><tbody>${rows}</tbody></table></div></div></section>` +
    `<section id="metal-roofs"><h2>How long do metal roofs last?</h2><p>Steel and aluminum roofs typically last 40 to 80 years, about twice as long as architectural shingles. Fasteners and sealants on exposed-fastener panels need checking over time, and standing seam systems hide their fasteners, which helps them reach the long end of the range. If you are weighing a metal roof, compare the installed price in the <a href="/roof-replacement-cost-calculator/">roof replacement cost calculator</a> against the extra years of life.</p></section>` +
    `<section id="signs"><h2>Signs your roof needs attention</h2><ul class="list"><li>Shingles that are curling, cracked or missing.</li><li>Granules collecting in the gutters.</li><li>Leaks or water stains in the attic or on ceilings.</li><li>A sagging roof line.</li></ul><p>Any of these is a reason for a professional inspection, even on a roof that is still young. A warranty is not a promise of service life; warranties cover defects and are often shorter than the real life of the roof.</p></section>`;
  const body = intro + UI.toolPage(t, r.v, null, null, {}, { post: true }).replace(/^<p class="lede">[^<]*<\/p>/, "").replace('<div class="cols">', table + '<div class="cols">');
  article("how-long-does-a-roof-last", "How Long Does a Roof Last? Lifespan by Material (2026)", "Roof",
    "How long a roof lasts by material, from 3-tab shingles to slate, plus a calculator that estimates how many years your roof has left.",
    body, t.faq, { title: "How Long Does a Roof Last? Lifespan by Material (2026)", desc: "Most asphalt shingle roofs last 20 to 30 years, metal 40 to 80 and slate up to 150. Check how many years your roof has left by material and age." }, "roof");
}

require("./pillars.js")({ E, UI, article });
require("./service.js")({ E, UI, add, webpage, faqLd, crumbs, SITE });
require("./study.js")({ E, UI, add, webpage, faqLd, crumbs, SITE, DIST: OUT });
const B = require("./lib/blocks.js")(E, UI);
const POST_OUT = POSTS.map(p => { const o = p.build(B, { E, UI }); article(p.slug, p.title, p.cat, o.excerpt, o.content, o.faq, o.seo, p.tool, p.date); return { p, o }; });

/* ---------- Guides (blog index page) ---------- */
add({ key: "guides", type: "page", slug: "guides", title: "Home Cost Guides", full: 0, content: "",
  seo: { title: "Home Cost Guides: Prices, Planning, Lifespans | HomeCostPal", desc: "Plain-English home cost guides for U.S. homeowners: prices, line items and lifespans, each linked to its calculator, with a dated source for every price." },
  schema: [webpage("/guides/", "Home cost guides", "Home cost guides linked to calculators."), crumbs([["Home", "/"], ["Guides", "/guides/"]])] });

/* ---------- Utility and trust pages ---------- */
function simple(key, slug, title, seo, html, opts) {
  opts = opts || {};
  add({ key, type: "page", slug, title, full: 1, robots: opts.robots || "", content: `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>${esc(title)}</span></nav><header class="phead"><h1>${esc(opts.h1 || title)}</h1>${opts.lede ? `<p class="lede">${opts.lede}</p>` : ""}</header>` + html,
    seo, schema: [Object.assign(webpage("/" + slug + "/", opts.h1 || title, seo.desc), opts.type ? { "@type": opts.type } : {}), crumbs([["Home", "/"], [title, "/" + slug + "/"]])] });
}
add({ key: "my-estimates", type: "page", slug: "my-estimates", title: "My Estimates", full: 1, robots: "noindex,follow", content: UI.savedPage(),
  seo: { title: "My Saved Estimates | HomeCostPal", desc: "Your saved home project cost estimates in one place. Add up a whole project, print it, or take it to contractor quotes." }, schema: [] });

simple("methodology", "methodology", "How We Estimate Costs",
  { title: "How We Estimate Home Project Costs | HomeCostPal", desc: "How HomeCostPal builds estimates: published price ranges, ZIP-level labor wages from BLS, BEA price levels, contingency and update schedule." },
  `<section class="card prose"><p>Every HomeCostPal calculator follows the same steps, and every figure links to its source with the date we checked it.</p>
<h2 class="h3">1. Published price ranges</h2><p>For each line item we take low and high installed prices from cost guides and member-reported project data, including HomeGuide, HomeAdvisor, Angi, Fixr, Inch Calculator and Housecall Pro. Where sources disagree we use the lowest low and the highest high, and we show each source's page date. Each calculator lists its sources at the bottom of the page.</p>
<h2 class="h3">2. Your ZIP code</h2><p>Each ZIP code is matched to its metro area using the Census Bureau's 2020 ZIP-to-county relationship file and the 2023 metro area definitions from the U.S. Office of Management and Budget. Labor is scaled by the local mean hourly wage for each trade divided by the national mean, from the U.S. Bureau of Labor Statistics Occupational Employment and Wage Statistics, May 2025 (released 15 May 2026). Materials are scaled by the local goods price level from the U.S. Bureau of Economic Analysis Regional Price Parities, 2024 (released 19 Feb 2026). ZIP codes outside a metro area use state values. In total, 33,642 ZIP codes are priced.</p>
<h2 class="h3">3. Labor share by project</h2><p>The ZIP adjustment applies to the labor part of each work line. We use a 25% labor share for kitchens, 20% for bathrooms and 45% for roofs, from published cost breakdowns. Other projects use 50% until we have enough real quotes to refine it.</p>
<h2 class="h3">4. The estimate shown</h2><p>Cost ranges are skewed: a few jobs cost far more than most. We show the geometric mean of the low and high totals as the likely cost, which sits below the simple midpoint, together with the full low-to-high range.</p>
<h2 class="h3">5. Contingency and fees</h2><p>Some calculators add a contingency for surprises, such as hidden damage found during demolition. Contingency is added to work lines only. Permits and figures you enter yourself are never adjusted for your ZIP code and never get contingency.</p>
<h2 class="h3">6. What an estimate is not</h2><p>An estimate is not a quote. Real prices depend on the condition of your home, access, local codes, material choices and the contractor. Use the estimate to set a budget and to compare written quotes line by line.</p>
<h2 class="h3">7. Updates and corrections</h2><p>We review prices every quarter, BEA price levels every December and BLS wages every May. When we find an error we fix it and note the change on the page. See our <a href="/editorial-policy/">editorial policy</a>.</p>
<p class="hint">Public data: U.S. Bureau of Economic Analysis; U.S. Bureau of Labor Statistics; U.S. Census Bureau; U.S. Office of Management and Budget.</p></section>`,
  { h1: "How we estimate home project costs", lede: "HomeCostPal estimates start from published price ranges, then adjust labor and materials for your ZIP code with federal wage and price data." });

require("./lib/trust_pages.js")({ simple, CONTACT, E, SITE });

simple("disclosure", "disclosure", "Advertising and Referral Disclosure",
  { title: "Advertising and Referral Disclosure | HomeCostPal", desc: "How HomeCostPal makes money: ads and referral fees for calls to independent local providers. Money never changes an estimate." },
  `<section class="card prose"><p>HomeCostPal is free to use. To pay for research and the site, we may earn money in two ways:</p>
<ul class="list"><li><b>Phone referrals.</b> Some pages show a phone number. When you call it, a call-routing partner connects you with an independent local service provider, and we may be paid for the call. You never pay us anything.</li><li><b>Advertising.</b> We plan to show ads served by Google AdSense on some pages. Ads are labeled, kept separate from calculator results and call buttons, and never shown on our water damage help pages. Google and its partners may use cookies to personalize ads, as explained in our <a href="/privacy-policy/#ads">privacy policy</a>.</li></ul>
<h2 class="h3">What money never changes</h2><p>Estimates are calculated the same way for everyone, from the published sources and public data listed on each page. No provider or advertiser can pay to change an estimate, a source or a ranking on our site.</p>
<h2 class="h3">Providers are independent</h2><p>The providers you reach by phone are independent businesses. We do not employ or endorse them. Always confirm licensing, insurance and a written quote before work begins.</p></section>`,
  { lede: "How HomeCostPal makes money, in plain words." });

simple("editorial-policy", "editorial-policy", "Editorial Policy",
  { title: "Editorial Policy: Sources and Corrections | HomeCostPal", desc: "How HomeCostPal researches, sources, reviews and updates its home cost calculators and guides, how often prices are checked, and how we handle corrections." },
  `<section class="card prose"><h2 class="h3">Sources first</h2><p>Every price on HomeCostPal comes from a named source: published cost guides, member-reported project data, or public data from the U.S. Bureau of Labor Statistics and the U.S. Bureau of Economic Analysis. We show the source and the date we checked it. We do not invent numbers, and when sources disagree we show the full range.</p>
<h2 class="h3">How we write</h2><p>Guides are written for homeowners in plain English, answer the main question first and link to the matching calculator. We use software tools, including AI writing assistants, to help draft and check pages. Every figure is checked against its cited source before it is published, and the HomeCostPal Research team is responsible for every page.</p>
<h2 class="h3">Updates</h2><p>We review prices every quarter, BEA price levels every December and BLS wages every May. Each page shows when it was last updated.</p>
<h2 class="h3">Independence</h2><p>Advertisers and service providers cannot pay to change an estimate, a source or what we write. See our <a href="/disclosure/">disclosure</a>.</p>
<h2 class="h3">Corrections</h2><p>Found an error? Email <a href="mailto:${CONTACT}">${CONTACT}</a>. We check every report, fix confirmed errors and note the change on the page.</p></section>`,
  { lede: "How we research, write, update and correct our pages." });

/* ---------- Nav data for the theme ---------- */
const order = ["Remodel", "Exterior", "Outdoor", "Plumbing", "Restoration"];
const nav = E.TOOLS.filter(t => !t.info).sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat)).map(t => ({ id: t.id, slug: t.slug, name: t.name, cat: t.cat, catName: UI.CATN[t.cat], typical: defaults[t.id], blurb: t.blurb, icon: UI.icon(t.id, "ic") }));
const icons = { roof: UI.icon("roof", "ic"), guide: UI.icon("guide", "ic"), check: UI.icon("check", "ic sm"), search: UI.icon("search", "ic sm"), phone: UI.icon("phone", "ic sm"), rooflife: UI.icon("rooflife", "ic"), waterheater: UI.icon("waterheater", "ic") };

require("./lib/validate.js")({ POST_OUT, QUEUE, items, E });

/* Per-item change tracking (17 Dec 2026). `hash` lets the WordPress sync (inc/sync.php) skip items whose content did not
   change, so their visible "Updated" date, sitemap lastmod and schema dateModified stay put. `modified` (last real revision:
   plan/revised_dates.json, else the publish date, else UPDATED) is used once, to set the right date when the hash is first stored. */
items.forEach(i => {
  delete i.hash;
  i.modified = REVISED[i.slug] || (i.date ? i.date.slice(0, 10) : UPDATED);
  i.hash = require("crypto").createHash("sha1").update(JSON.stringify(i)).digest("hex");
});
const ver = require("crypto").createHash("sha1").update(JSON.stringify(items)).digest("hex").slice(0, 12);
fs.writeFileSync(path.join(MU, "content", "content.json"), JSON.stringify({ version: ver, updated: UPDATED, items }));
fs.writeFileSync(path.join(MU, "content", "nav.json"), JSON.stringify({ tools: nav, icons, orderCats: order.map(c => ({ cat: c, name: UI.CATN[c] })) }));
fs.copyFileSync(path.join(__dirname, "zip_multipliers_2025.json"), path.join(MU, "assets", "zip.json"));
fs.writeFileSync(path.join(MU, "assets", "hcp.src.js"), ["engine.js", "ui.js", "app.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n;\n"));

/* word counts (visible text) for the on-page check */
const wc = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\[hcp_[^\]]*\]/g, "").replace(/&[a-z#0-9]+;/g, " ").split(/\s+/).filter(w => /[A-Za-z0-9$]/.test(w)).length;
items.forEach(i => console.log(i.type.padEnd(4), i.slug.padEnd(42), String(wc(i.content)).padStart(5), "words | t" + i.seo.title.length, "d" + i.seo.desc.length));
console.log("content version", ver, items.length, "items");
