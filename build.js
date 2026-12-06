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
const BRAND = "HomeCostPal";
const CONTACT = "contact@homecostpal.com";
const esc = UI.esc;

const defaults = {}, ests = {};
E.TOOLS.forEach(t => { if (t.info) return; const r = E.readValues(t, {}); const e = E.estimate(t, r.v, 1, t.cont); ests[t.id] = { v: r.v, e }; defaults[t.id] = UI.money(e.lo) + " to " + UI.money(e.hi); });

const org = { "@type": "Organization", "@id": SITE + "/#org", name: BRAND, url: SITE + "/", email: CONTACT, sameAs: ["https://www.pinterest.com/homecostpal/", "https://bsky.app/profile/homecostpal.com", "https://www.youtube.com/@homecostpal", "https://gravatar.com/homecostpal", "https://www.crunchbase.com/organization/homecostpal", "https://medium.com/homecostpal"], logo: { "@type": "ImageObject", url: SITE + "/wp-content/themes/homecostpal/assets/logo-512.png", width: 512, height: 512 } };
const website = { "@type": "WebSite", "@id": SITE + "/#website", url: SITE + "/", name: BRAND, publisher: { "@id": SITE + "/#org" }, inLanguage: "en-US" };
function crumbs(items) { return { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it[0], item: SITE + it[1] })) }; }
function faqLd(faq) { return { "@type": "FAQPage", mainEntity: faq.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }; }
function webpage(url, name, desc) { return { "@type": "WebPage", "@id": SITE + url + "#webpage", url: SITE + url, name, description: desc, isPartOf: { "@id": SITE + "/#website" }, dateModified: UPDATED, inLanguage: "en-US" }; }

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
  roof: () => { const t = TB.T("roof");
    return TB.sec("new-roof-calculator", "New roof calculator: how your roof replacement cost is figured",
      `<p>Roofers price a new roof by the square, which is 100 sq ft of roof surface. This calculator turns your roof area into squares, multiplies them by the installed price for the material you pick ($425 to $2,200 per square, labor included, from the sources listed below), and adds tear-off at $100 to $150 per square plus a 10% contingency. If you only know your home's footprint, it adds roof area for the pitch.</p>` +
      TB.scen(t, "Roof area, architectural shingles", [["1,000 sq ft (10 squares)", { area: 1000 }], ["1,500 sq ft (15 squares)", { area: 1500 }], ["2,000 sq ft (20 squares)", { area: 2000 }], ["2,500 sq ft (25 squares)", { area: 2500 }], ["3,000 sq ft (30 squares)", { area: 3000 }]]) +
      `<p class="hint">${TB.note}</p><p><b>Flat or low-slope roof?</b> The materials above are for pitched roofs. An EPDM rubber roof costs $3.50 to $10.00 per sq ft installed according to HomeGuide, or $4.25 to $12 according to This Old House, so a 1,000 sq ft flat roof lands roughly between $3,500 and $12,000. The two sources disagree, so get quotes from flat-roof specialists.</p><p>For averages, asphalt shingle details and extra costs, read the <a href="/roof-replacement-cost/">roof replacement cost guide</a>. Weighing steel panels? See the <a href="/metal-roof-cost/">metal roof cost guide</a>, and check how many years your current roof has left in the <a href="/how-long-does-a-roof-last/">roof lifespan guide</a>.</p>`); },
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
      { "@type": "WebApplication", "@id": SITE + "/" + t.slug + "/#app", name: t.h1, url: SITE + "/" + t.slug + "/", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: t.blurb, publisher: { "@id": SITE + "/#org" }, dateModified: UPDATED },
      webpage("/" + t.slug + "/", t.h1, descF(defaults[t.id])),
      faqLd(t.faq),
      crumbs([["Home", "/"], ["Calculators", "/calculators/"], [t.name, "/" + t.slug + "/"]])] });
});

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
      { "@type": "Article", "@id": SITE + "/" + slug + "/#article", headline: title, description: seo.desc, datePublished: d, dateModified: d, author: { "@type": "Organization", name: "HomeCostPal Research", url: SITE + "/about/" }, publisher: { "@id": SITE + "/#org" }, mainEntityOfPage: SITE + "/" + slug + "/", inLanguage: "en-US" },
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
    seo, schema: [webpage("/" + slug + "/", opts.h1 || title, seo.desc), crumbs([["Home", "/"], [title, "/" + slug + "/"]])] });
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

simple("about", "about", "About HomeCostPal",
  { title: "About HomeCostPal: Free Home Cost Calculators | HomeCostPal", desc: "HomeCostPal builds free, transparent home cost calculators for U.S. homeowners, with line items, local labor rates and a dated source for every price." },
  `<section class="card prose"><p>HomeCostPal is an independent website that builds free cost calculators for U.S. homeowners. We started it because most cost pages show one national number with no sources. Ours show each line of a job, adjust labor and materials for your ZIP code, and list the source and date of every price.</p>
<h2 class="h3">Who we are</h2><p>HomeCostPal is run by a small team that works on U.S. home-services marketing and research. Our calculators and guides are written and checked by the HomeCostPal Research team. We are a publisher, not a contractor: we do not perform home projects.</p>
<h2 class="h3">What we promise</h2><ul class="list"><li>Estimates are free and never hidden behind a form.</li><li>Every price has a source and a date, and we explain our <a href="/methodology/">methodology</a>.</li><li>We fix errors quickly and note the change. See our <a href="/editorial-policy/">editorial policy</a>.</li></ul>
<h2 class="h3">How we make money</h2><p>We may earn money from advertising and from calls to independent local service providers made through phone numbers on our site. Money never changes an estimate. Read our full <a href="/disclosure/">advertising and referral disclosure</a>.</p>
<h2 class="h3">Contact</h2><p>Questions or corrections: <a href="mailto:${CONTACT}">${CONTACT}</a> or the <a href="/contact/">contact page</a>.</p></section>`,
  { lede: "Free, transparent home cost calculators for U.S. homeowners." });

simple("contact", "contact", "Contact Us",
  { title: "Contact HomeCostPal | HomeCostPal", desc: "Contact HomeCostPal with questions, corrections or partnership ideas. We read every message and fix confirmed errors quickly." },
  `<section class="card prose"><p>Email us at <a href="mailto:${CONTACT}">${CONTACT}</a>. We read every message and usually reply within two business days.</p>
<h2 class="h3">Corrections</h2><p>If a price or fact on our site looks wrong, tell us the page and what you found, with a source if you have one. We check every report and update the page when a correction is confirmed.</p>
<h2 class="h3">Need a contractor?</h2><p>HomeCostPal is a publisher, not a contractor, and we cannot give quotes or schedule work by email. Use any calculator to estimate your project, then compare written quotes from licensed local pros.</p></section>`,
  { lede: "Questions, corrections or ideas? We would like to hear from you." });

simple("privacy-policy", "privacy-policy", "Privacy Policy",
  { title: "Privacy Policy: What We Collect | HomeCostPal", desc: "How HomeCostPal handles information: what stays in your browser, what our host logs, phone calls to local providers, cookies and your choices." },
  `<section class="card prose"><p><b>Last updated:</b> 29 November 2026</p>
<p>This policy explains what information HomeCostPal (homecostpal.com, "we") handles and why. Questions: <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
<h2 class="h3">Information that stays on your device</h2><p>Our calculators work without an account. The ZIP code you enter and any estimates you save are stored in your own browser's local storage so they are there next time. They are not sent to us. To look up local prices, your browser downloads our ZIP price file; the ZIP code you typed is matched on your device. You can clear this data at any time by clearing your browser's site data.</p>
<h2 class="h3">Information our hosting provider logs</h2><p>Like most websites, our hosting provider automatically records technical information such as IP address, browser type, the pages requested and the time of the request. We use these logs only to keep the site running and secure.</p>
<h2 class="h3">Phone calls</h2><p>Some pages show a phone number. When you call it, your call is connected through a call-routing partner to an independent local service provider in your area. To connect and bill the call, the partner and the provider may receive your phone number, the time and length of the call and the area you are calling from, and calls may be recorded for quality and billing purposes. Those providers are not part of HomeCostPal, and their own privacy practices apply to anything you share with them.</p>
<h2 class="h3">Email</h2><p>If you email us, we use your email address and message only to reply and to fix any issue you report.</p>
<h2 class="h3">Cookies, analytics and advertising</h2><p>We do not currently use analytics or advertising cookies. If we add analytics (for example Google Analytics) or advertising (for example Google AdSense), we will update this policy first. In that case third-party vendors, including Google, may use cookies to serve and measure ads, and you can manage personalized ads in your Google ad settings.</p>
<h2 class="h3">Children</h2><p>This site is for adults planning home projects and is not directed to children under 13.</p>
<h2 class="h3">Your choices and rights</h2><p>Depending on where you live, you may have the right to ask what personal information we hold about you and to ask us to delete it. We do not sell personal information we collect on this site. Contact us at the email above and we will respond as required by law.</p>
<h2 class="h3">Changes</h2><p>We will post any changes to this policy on this page with a new date.</p></section>`,
  { lede: "What we collect, what stays in your browser, and your choices." });

simple("terms", "terms", "Terms of Use",
  { title: "Terms of Use for Our Calculators | HomeCostPal", desc: "Terms for using HomeCostPal: estimates are not quotes, independent service providers, third-party links, limits of liability and how to contact us." },
  `<section class="card prose"><p><b>Last updated:</b> 29 November 2026</p>
<p>By using homecostpal.com you agree to these terms. If you do not agree, please do not use the site.</p>
<h2 class="h3">Estimates are not quotes</h2><p>Our calculators and guides give estimates based on published price ranges and public data. They are for planning only. Actual prices depend on your home, your location, material choices, permits and the contractor. Always get written quotes before you hire anyone.</p>
<h2 class="h3">Independent service providers</h2><p>HomeCostPal does not perform home improvement, repair or restoration work. Phone numbers on our site connect you with independent local providers. We do not employ, supervise or guarantee them, and any agreement you make is between you and the provider. Check licensing and insurance before you sign.</p>
<h2 class="h3">Third-party links</h2><p>We link to sources and other websites so you can check our figures. We are not responsible for their content or practices.</p>
<h2 class="h3">No warranty and limits of liability</h2><p>The site is provided as is, without warranties of any kind. To the fullest extent the law allows, HomeCostPal is not liable for decisions you make or losses you suffer based on information on the site.</p>
<h2 class="h3">Content</h2><p>Text, calculators and design on this site belong to HomeCostPal. You may share links and short quotes with credit. Facts and figures from the sources we cite belong to those sources.</p>
<h2 class="h3">Changes and contact</h2><p>We may update these terms and will post changes here. Questions: <a href="mailto:${CONTACT}">${CONTACT}</a>.</p></section>`,
  { lede: "The rules for using HomeCostPal." });

simple("disclosure", "disclosure", "Advertising and Referral Disclosure",
  { title: "Advertising and Referral Disclosure | HomeCostPal", desc: "How HomeCostPal makes money: ads and referral fees for calls to independent local providers. Money never changes an estimate." },
  `<section class="card prose"><p>HomeCostPal is free to use. To pay for research and the site, we may earn money in two ways:</p>
<ul class="list"><li><b>Phone referrals.</b> Some pages show a phone number. When you call it, a call-routing partner connects you with an independent local service provider, and we may be paid for the call. You never pay us anything.</li><li><b>Advertising.</b> We may show ads from networks such as Google AdSense. Ads are labeled and kept separate from our calculators.</li></ul>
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

const ver = require("crypto").createHash("sha1").update(JSON.stringify(items)).digest("hex").slice(0, 12);
fs.writeFileSync(path.join(MU, "content", "content.json"), JSON.stringify({ version: ver, updated: UPDATED, items }));
fs.writeFileSync(path.join(MU, "content", "nav.json"), JSON.stringify({ tools: nav, icons, orderCats: order.map(c => ({ cat: c, name: UI.CATN[c] })) }));
fs.copyFileSync(path.join(__dirname, "zip_multipliers_2025.json"), path.join(MU, "assets", "zip.json"));
fs.writeFileSync(path.join(MU, "assets", "hcp.src.js"), ["engine.js", "ui.js", "app.js"].map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n;\n"));

/* word counts (visible text) for the on-page check */
const wc = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\[hcp_[^\]]*\]/g, "").replace(/&[a-z#0-9]+;/g, " ").split(/\s+/).filter(w => /[A-Za-z0-9$]/.test(w)).length;
items.forEach(i => console.log(i.type.padEnd(4), i.slug.padEnd(42), String(wc(i.content)).padStart(5), "words | t" + i.seo.title.length, "d" + i.seo.desc.length));
console.log("content version", ver, items.length, "items");
