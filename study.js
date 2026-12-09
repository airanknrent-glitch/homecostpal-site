/* /home-cost-index/ : HomeCostPal Home Project Cost Index (data study for links and press, owner approved 3 Dec 2026).
   Every number is computed here from our calculator engine and the ZIP price index (BEA RPP 2024 goods prices + BLS OEWS
   May 2025 trade wages). Metro population ranks: U.S. Census Bureau Vintage 2025 (plan/data/msa_top50_2025.json).
   Also writes the full table as CSV to dist/uploads/hcp-data/home-cost-index-2026.csv. */
const fs = require("fs"), path = require("path");
module.exports = function ({ E, UI, add, webpage, faqLd, crumbs, SITE, DIST }) {
  const Z = require("./zip_multipliers_2025.json");
  const POP = require("./plan/data/msa_top50_2025.json");
  const m = UI.money, esc = UI.esc;
  const slug = "home-cost-index";
  const KEYS = Z.tools; // kitchen, bathroom, roof, tree, fence, plumbing, mold, water_damage
  const TOOL = {}; KEYS.forEach(k => { TOOL[k] = E.TOOLS.find(t => t.zipKey === k && !t.info); });
  const BASE = {}; KEYS.forEach(k => { BASE[k] = E.readValues(TOOL[k], {}).v; });
  const like = (k, mult) => E.estimate(TOOL[k], BASE[k], mult, TOOL[k].cont).likely;

  // Merge areas split by state (only the fence wage differs): weight each part by its number of ZIP codes.
  const cnt = {}; Object.values(Z.zip).forEach(i => { cnt[i] = (cnt[i] || 0) + 1; });
  const areas = {};
  Z.rows.forEach((r, i) => {
    const n = r[0], w = cnt[i] || 0; if (!w) return;
    const a = areas[n] || (areas[n] = { name: n, zips: 0, sum: KEYS.map(() => 0) });
    a.zips += w; r.slice(1).forEach((v, j) => { a.sum[j] += v * w; });
  });
  const list = Object.values(areas).map(a => {
    const mult = a.sum.map(s => s / a.zips);
    const o = { name: a.name, zips: a.zips, mult, index: 100 * mult.reduce((x, y) => x + y, 0) / mult.length, metro: !/nonmetro|metro portion/i.test(a.name) };
    o.cost = {}; KEYS.forEach((k, j) => { o.cost[k] = like(k, mult[j]); });
    return o;
  });
  const metros = list.filter(o => o.metro).sort((a, b) => b.index - a.index);
  const key = n => { n = n.replace(/--/g, "-"); return n.split(/[-/,]/)[0].trim().toLowerCase() + "|" + n.split(",").pop().trim().slice(0, 2); };
  const byKey = {}; metros.forEach(o => { byKey[key(o.name)] = o; });
  const big = POP.msas.map(([n, p], i) => { const o = byKey[key(n)]; if (!o) throw new Error("study: no data for " + n); return Object.assign({ popRank: i + 1, pop: p, census: n }, o); })
    .sort((a, b) => b.index - a.index);
  const nat = {}; KEYS.forEach(k => { nat[k] = like(k, 1); });
  const ix = v => v.toFixed(1);
  const pct = v => (v >= 100 ? "+" : "") + (v - 100).toFixed(1) + "%";
  const short = n => n.replace(/--/g, "-").split(",")[0].split("-")[0].split("/")[0] + ", " + n.split(",").pop().trim().split("-")[0];
  const hi = big[0], lo = big[big.length - 1];
  const tot = o => KEYS.reduce((x, k) => x + o.cost[k], 0), gap = 100 * (tot(hi) / tot(lo) - 1);
  const kHi = big.slice().sort((a, b) => b.cost.kitchen - a.cost.kitchen)[0], kLo = big.slice().sort((a, b) => a.cost.kitchen - b.cost.kitchen)[0];
  const top5 = big.slice(0, 5).map(o => short(o.name)).join(", "), bot5 = big.slice(-5).reverse().map(o => short(o.name)).join(", ");
  const aHi = metros[0], aLo = metros[metros.length - 1];
  const NICE = { kitchen: "Kitchen remodel", bathroom: "Bathroom remodel", roof: "Roof replacement", tree: "Tree removal", fence: "Fence", plumbing: "Plumber visit", mold: "Mold remediation", water_damage: "Water damage cleanup" };
  const SCOPE = {
    kitchen: "150 sq ft, stock cabinets, quartz counters, tile floor, mid-range appliance package",
    bathroom: "40 sq ft full bath, no plumbing moves, permit",
    roof: "2,000 sq ft roof, architectural shingles, 6/12 pitch, tear-off",
    tree: "one medium tree, hauled away",
    fence: "150 linear ft wood fence, one gate, permit",
    plumbing: "toilet installation, about 3 hours plus trip fee",
    mold: "100 sq ft area with inspection",
    water_damage: "500 sq ft, clean water (category 1), drying"
  };
  const calcLink = k => `<a href="/${TOOL[k].slug}/">${NICE[k].toLowerCase()} calculator</a>`;

  /* CSV for journalists and researchers */
  const csvRows = [["area", "metro_area", "zip_codes", "index_us_100"].concat(KEYS.map(k => k + "_index")).concat(KEYS.map(k => k + "_typical_usd"))]
    .concat(list.sort((a, b) => b.index - a.index).map(o => ['"' + o.name.replace(/"/g, "") + '"', o.metro ? "yes" : "no", o.zips, ix(o.index)].concat(o.mult.map(v => (100 * v).toFixed(1))).concat(KEYS.map(k => Math.round(o.cost[k])))));
  const csvDir = path.join(DIST, "uploads", "hcp-data"); fs.mkdirSync(csvDir, { recursive: true });
  const csvName = "home-cost-index-2026.csv";
  fs.writeFileSync(path.join(csvDir, csvName), csvRows.map(r => r.join(",")).join("\n") + "\n");
  const csvUrl = "/wp-content/uploads/hcp-data/" + csvName;

  /* Tables */
  const tw = (head, rows, cls) => `<div class="card"><div class="tw"><table class="ptable${cls ? " " + cls : ""}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => "<tr>" + r.map(c => `<td>${c}</td>`).join("") + "</tr>").join("")}</tbody></table></div></div>`;
  const bigTable = tw(["Rank", "Metro area", "Index (U.S. = 100)", "Kitchen remodel", "Bathroom remodel", "Roof replacement", "Water damage cleanup"],
    big.map((o, i) => [i + 1, esc(o.name), "<b>" + ix(o.index) + "</b>", m(o.cost.kitchen), m(o.cost.bathroom), m(o.cost.roof), m(o.cost.water_damage)]), "ltab");
  const natRow = tw(["Project (typical scope)", "U.S. average estimate"], KEYS.map(k => [`${NICE[k]} <span class="hint">(${SCOPE[k]})</span>`, "<b>" + m(nat[k]) + "</b>"]));
  const allTop = tw(["Rank", "Metro area", "Index"], metros.slice(0, 10).map((o, i) => [i + 1, esc(o.name), ix(o.index)]), "ltab");
  const allBot = tw(["Rank", "Metro area", "Index"], metros.slice(-10).reverse().map((o, i) => [metros.length - i, esc(o.name), ix(o.index)]), "ltab");
  const perProj = tw(["Project", "Most expensive large metro", "Least expensive large metro"], KEYS.map((k, j) => {
    const s = big.slice().sort((a, b) => b.mult[j] - a.mult[j]); const a = s[0], b = s[s.length - 1];
    return [NICE[k], `${esc(short(a.name))}: ${m(a.cost[k])} (${pct(100 * a.mult[j])})`, `${esc(short(b.name))}: ${m(b.cost[k])} (${pct(100 * b.mult[j])})`];
  }));

  const Q = [
    ["Which U.S. metro has the highest home project costs?", `Among the 50 largest metro areas, ${short(hi.name)} has the highest HomeCostPal Home Project Cost Index at ${ix(hi.index)}, or ${pct(hi.index)} against the U.S. average of 100. The index averages eight common projects, using federal wage data for the trades and federal price levels for materials. Across all ${metros.length} metro areas, ${short(aHi.name)} ranks highest at ${ix(aHi.index)}.`],
    ["Which large metro is the cheapest for home repairs and remodeling?", `${short(lo.name)} has the lowest index of the 50 largest metros at ${ix(lo.index)}, or ${pct(lo.index)} against the U.S. average. Across all ${metros.length} metro areas, ${short(aLo.name)} is lowest at ${ix(aLo.index)}. Lower trade wages are the main reason, since labor is a large share of most home projects.`],
    ["How much more does a kitchen remodel cost in an expensive city?", `For the same typical kitchen remodel, our estimate is ${m(kHi.cost.kitchen)} in ${short(kHi.name)} and ${m(kLo.cost.kitchen)} in ${short(kLo.name)}, against ${m(nat.kitchen)} at U.S. average prices. Kitchens vary less than roofs or bathrooms by place, because cabinets, counters and appliances cost about the same everywhere and labor is only part of the bill.`],
    ["How is the Home Project Cost Index calculated?", `For each metro area we price eight typical projects with our calculators, adjusting labor with local trade wages from the U.S. Bureau of Labor Statistics (May 2025) and materials with regional goods prices from the U.S. Bureau of Economic Analysis (2024). The index is the average of the eight project price levels, with the U.S. set to 100. Figures are estimates, not quotes.`],
    ["Can I use this data in an article or report?", `Yes. Journalists, researchers and bloggers may quote the index and the tables, and download the full CSV for all areas. Please credit HomeCostPal and link to this page. For questions or a custom cut of the data for your city or state, email contact@homecostpal.com.`]
  ];

  const desc = `Home repair and remodel costs by city: our 2026 index ranks the 50 largest U.S. metros on 8 common projects, from federal wage and price data.`;
  const quick = `<div class="quick"><b>Key findings</b><p>${esc(short(hi.name))} is the most expensive large U.S. metro for home projects, with an index of <b>${ix(hi.index)}</b> (U.S. = 100). ${esc(short(lo.name))} is the least expensive at <b>${ix(lo.index)}</b>. Priced one after another, the same eight projects add up to an estimated <b>${m(tot(hi))}</b> in ${esc(short(hi.name))} and <b>${m(tot(lo))}</b> in ${esc(short(lo.name))}, about ${Math.round(gap)}% more. A typical bathroom remodel is estimated at ${m(hi.cost.bathroom)} in ${esc(short(hi.name))} versus ${m(lo.cost.bathroom)} in ${esc(short(lo.name))}. The five most expensive large metros are ${esc(top5)}; the five least expensive are ${esc(bot5)}.</p></div>`;
  const toc = `<nav class="toc" aria-label="On this page"><b>On this page</b><a href="#ranking">50 largest metros</a><a href="#by-project">By project</a><a href="#all-metros">All metro areas</a><a href="#projects">Projects priced</a><a href="#method">Methodology</a><a href="#use">Use the data</a></nav>`;
  const content = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Home Project Cost Index</span></nav><header class="phead"><h1>Home repair and remodel costs by city: 2026 Home Project Cost Index</h1><p class="lede">How much more does the same home project cost in ${esc(short(hi.name))} than in ${esc(short(lo.name))}? We priced eight common projects in every U.S. metro area with federal wage and price data. Updated 3 December 2026.</p></header>` +
    `<article class="prose guide">${quick}${toc}` +
    `<section id="ranking"><h2>Home project costs in the 50 largest U.S. metros</h2><p>The index compares the price of the same eight projects in each metro with the U.S. average (100). A score of 110 means the work costs about 10% more than average. Dollar figures are the likely cost from our calculators for the typical scope listed further down, including each calculator's contingency. They are estimates, not quotes.</p>${bigTable}<p class="hint">Metro areas ranked 1 to 50 by population (U.S. Census Bureau, July 1, 2025 estimates). Hartford is replaced by Buffalo (rank 51) because the federal price data combines Connecticut's metro areas into one.</p></section>` +
    `<section id="by-project"><h2>Most and least expensive large metros by project</h2><p>Places do not rank the same for every job. Roofing and tree work depend on local crews and wages, while kitchen prices are steadied by cabinets and appliances that cost about the same nationwide.</p>${perProj}</section>` +
    `<section id="all-metros"><h2>Highest and lowest cost of all ${metros.length} metro areas</h2><p>Smaller metros can sit above the big cities when local trade wages are high. The full list is in the CSV below.</p><div class="cols"><div><h3 class="h3">10 most expensive</h3>${allTop}</div><div><h3 class="h3">10 least expensive</h3>${allBot}</div></div></section>` +
    `<section id="projects"><h2>The eight projects we priced</h2><p>Each project uses the default inputs of its calculator, so you can rerun any of them for your own ZIP code and home: try the ${calcLink("kitchen")}, ${calcLink("roof")} or ${calcLink("water_damage")}, or pick any tool on the <a href="/calculators/">calculators page</a>.</p><p>For national averages and what moves each price, see the guides to <a href="/kitchen-remodel-cost/">kitchen remodel cost</a>, <a href="/bathroom-remodel-cost/">bathroom remodel cost</a>, <a href="/roof-replacement-cost/">roof replacement cost</a>, <a href="/tree-removal-cost/">tree removal cost</a>, <a href="/fence-installation-cost/">fence installation cost</a>, <a href="/mold-remediation-cost/">mold remediation cost</a>, <a href="/water-damage-restoration-cost/">water damage restoration cost</a> and <a href="/water-heater-replacement-cost/">water heater replacement cost</a>.</p>${natRow}</section>` +
    `<section id="method"><h2>Methodology</h2><ul class="list"><li><b>Labor:</b> local mean hourly wage for each trade divided by the national mean, from the U.S. Bureau of Labor Statistics Occupational Employment and Wage Statistics, May 2025 (released 15 May 2026).</li><li><b>Materials:</b> regional goods price level from the U.S. Bureau of Economic Analysis Regional Price Parities, 2024 (released 19 Feb 2026).</li><li><b>Blend:</b> each project mixes the two by its labor share (25% kitchens, 20% bathrooms, 45% roofs, 50% other projects), as described in <a href="/methodology/">how we estimate</a>.</li><li><b>Base prices:</b> installed price ranges from published cost guides, listed with their dates on each calculator page.</li><li><b>Areas:</b> ${list.length} areas covering 33,642 ZIP codes (2023 metro definitions). Metro areas that cross a state line are averaged by ZIP code count.</li><li><b>Limits:</b> the index reflects wages and goods prices, not demand spikes after storms, permit fees or the condition of a home. Real quotes can differ.</li></ul></section>` +
    `<section id="use"><h2>Use this data</h2><p>The index is free to quote and republish with credit. Please name HomeCostPal and link to this page.</p><p><a class="btn" href="${csvUrl}" download>Download the full data (CSV, ${list.length} areas)</a></p><p class="hint">Columns: area, metro or not, ZIP codes, overall index, eight project indexes and eight typical project costs in U.S. dollars. Media questions: contact@homecostpal.com.</p></section>` +
    UI.faqHtml(Q) +
    `<section class="card method" id="sources"><h2 class="h3">Sources</h2><ul class="list src">${[E.SOURCES.bls, E.SOURCES.bea, { t: "U.S. Census Bureau: Metropolitan and Micropolitan Statistical Areas Population Totals 2020-2025", u: "https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-metro-and-micro-statistical-areas.html", d: "Vintage 2025, released 26 Mar 2026" }].map(s => `<li><a href="${s.u}" rel="noopener nofollow" target="_blank">${esc(s.t)}</a> <span class="hint">(${esc(s.d)})</span></li>`).join("")}</ul></section></article>`;

  const dataset = { "@type": "Dataset", "@id": SITE + "/" + slug + "/#dataset", name: "HomeCostPal Home Project Cost Index 2026", description: "Estimated cost of eight common home projects in " + list.length + " U.S. areas, indexed to the U.S. average (100), built from BLS OEWS May 2025 trade wages and BEA Regional Price Parities 2024.", url: SITE + "/" + slug + "/", creator: { "@id": SITE + "/#org" }, isAccessibleForFree: true, spatialCoverage: "United States", temporalCoverage: "2024/2025", variableMeasured: ["Home project cost index", "Typical project cost (USD)"], distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: SITE + csvUrl }] };
  add({ key: "page-" + slug, type: "page", slug, title: "Home Project Cost Index", full: 1, content,
    seo: { title: "Remodel & Repair Costs by City: 2026 Index | HomeCostPal", desc },
    schema: [webpage("/" + slug + "/", "Home repair and remodel costs by city: 2026 Home Project Cost Index", desc), dataset, faqLd(Q), crumbs([["Home", "/"], ["Home Project Cost Index", "/" + slug + "/"]])] });
  return { slug, hi, lo, big, metros, csvName, nat };
};
