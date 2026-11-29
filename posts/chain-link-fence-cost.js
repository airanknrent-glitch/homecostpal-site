/* F-2 | Phase B | published 2026-11-29 (first scheduled-format post, written as the reference example) */
module.exports = {
  id: "F-2",
  slug: "chain-link-fence-cost",
  date: "2026-11-29",
  cat: "Yard",
  tool: "fence",
  focus: "chain link fence cost",
  linkFrom: ["fence"],
  guideLabel: "Chain link fence cost in 2026",
  title: "Chain Link Fence Cost in 2026: Price per Foot, Height and Gates",
  build(B) {
    const { m, T, est, rng, quick, toc, sec, table, scen, note, srcs, related, faq, embed } = B;
    const t = T("fence");
    const c = o => Object.assign({ mat: "chain", gates: 0 }, o);
    const e150 = est(t, c({})), wood = est(t, { mat: "wood", gates: 0 }), vinyl = est(t, { mat: "vinyl", gates: 0 });
    const S = [
      { t: "HomeGuide: chain-link fence cost", u: "https://homeguide.com/costs/chain-link-fence-cost", d: "no date shown; checked 29 Nov 2026" },
      { t: "Ergeon: chain link fence cost (1,408 installs in 15 states)", u: "https://www.ergeon.com/blog/post/chain-link-fence-costs", d: "updated 14 May 2026" },
      { t: "HomeAdvisor: cost to install a chain-link fence", u: "https://www.homeadvisor.com/cost/fencing/install-a-chain-link-fence", d: "title says 2025" }
    ];
    const Q = [
      ["How much is a chain link fence cost per foot?", "HomeGuide puts installed chain link at $9 to $30 per linear foot, with materials at $4 to $15 and labor at $5 to $15 per foot. Height moves the rate: a 4 ft fence runs $9 to $26 per foot and an 8 ft fence $12 to $30. Coatings, thicker wire and hard digging push a quote toward the top of the range."],
      ["What is the cost of a chain link fence installed around a typical yard?", `HomeGuide's average for 150 ft is $1,350 to $3,900 installed. Ergeon's 1,408 completed installs had a typical project total of $2,057 to $5,092 and a median of $3,021. Our calculator prices 150 ft with a permit at ${rng(e150)}. Gates and old fence removal are extra.`],
      ["Is black vinyl-coated chain link more expensive?", "Slightly. HomeGuide lists black vinyl-coated chain link at $10 to $32 per foot installed, against $9 to $30 for plain galvanized. The coating resists rust and blends into yards better. Aluminized coating costs a little more again, at $12 to $35 per foot, and solid aluminum chain link runs $17 to $62."],
      ["How much do chain link fence gates cost?", "HomeGuide lists an installed single walk gate at $60 to $270 and a double swing or drive gate at $150 to $470. Rolling gates start around $350 and can pass $4,000. Our general fence calculator uses a higher $400 to $800 per gate because it covers wood and vinyl gates too, so leave gates at zero for a chain link price."],
      ["Can I add privacy to a chain link fence?", "Yes. Privacy slats woven into the mesh cost $5 to $18 per linear foot installed, or $2 to $12 per foot for the slats alone, according to HomeGuide. Even with slats, chain link usually costs less than a wood privacy fence, though slats do not block sound and look less finished than solid boards."]
    ];
    const content =
      quick(`Chain link fence cost is usually <b>$9 to $30 per linear foot</b> installed, according to HomeGuide, or about <b>$1,350 to $3,900</b> for a 150 ft fence. Ergeon's 1,408 completed installs had a median project of $3,021. Our calculator prices 150 ft of chain link with a permit at <b>${rng(e150)}</b>, likely ${m(e150.likely)}. Height, coating, gates and local labor rates move the price most.`) +
      toc([["calculator", "Calculator"], ["cost-per-foot", "Cost per foot"], ["cost-by-length", "Cost by length"], ["cost-by-height", "Cost by height"], ["coating", "Coating and wire"], ["gates-extras", "Gates and extras"], ["compare", "Chain link vs wood and vinyl"], ["faq", "FAQ"]]) +
      embed(t, c({}), "Chain link fence cost calculator", "The calculator is set to chain link with no gate. Enter your fence length in feet and your ZIP code for local labor prices.") +
      sec("cost-per-foot", "Chain link fence cost per foot", `<p>Installers quote chain link by the linear foot. HomeGuide breaks the installed price into three parts:</p>${table(["Part", "Cost per linear foot"], [["Mesh fabric", "$1 to $8"], ["Posts and hardware", "$3 to $7"], ["Labor", "$5 to $15"], ["Total installed", "$9 to $30"]])}<p>Labor is often the largest share. Installers charge about $30 to $70 per hour plus materials, so rocky soil, slopes and tree roots raise the price even when the fence itself is basic.</p>`) +
      sec("cost-by-length", "Cost of a chain link fence installed, by length", `<p>Our calculator at U.S. average prices, chain link, 4 to 6 ft high, no gate, permit included:</p>${scen(t, "Fence length", [["100 ft", c({ lf: 100 })], ["150 ft", c({ lf: 150 })], ["200 ft", c({ lf: 200 })], ["300 ft", c({ lf: 300 })]])}<p class="hint">${note}</p><p>For comparison, HomeAdvisor reports an average chain link project of $2,377, with most between $1,295 and $3,550, and Ergeon's typical range across 15 states was $2,057 to $5,092. Short runs cost more per foot because the crew, the corner posts and the permit cost about the same on a small job.</p>`) +
      sec("cost-by-height", "Chain link fence cost by height", `${table(["Height", "Installed per linear foot", "Materials only"], [["4 ft", "$9 to $26", "$4 to $11"], ["5 ft", "$10 to $27", "$5 to $12"], ["6 ft", "$10 to $28", "$5 to $13"], ["7 ft", "$12 to $29", "$7 to $14"], ["8 ft", "$12 to $30", "$7 to $15"], ["10 ft", "$13 to $32", "$8 to $17"], ["12 ft", "$14 to $34", "$9 to $19"]])}<p class="hint">HomeGuide installed and material prices per linear foot.</p><p>Four feet is the common height for front yards and keeping pets in. Six feet is typical for backyards and security. Many cities cap front-yard fences around 4 ft and backyard fences around 6 ft, so check local rules before you order taller fabric.</p>`) +
      sec("coating", "Coating and wire gauge", `<p>Most residential chain link is galvanized steel. Coatings add rust protection and a darker look:</p>${table(["Type", "Installed per linear foot"], [["Galvanized (standard)", "$9 to $30"], ["Black or green vinyl-coated", "$10 to $32"], ["Aluminized coating", "$12 to $35"], ["Solid aluminum", "$17 to $62"]])}<p>Wire gauge is the thickness of the mesh: a lower number means thicker, stronger wire. HomeGuide lists 11.5 gauge material at $1 to $6 per foot and heavy 6 gauge at $5 to $10. Homes usually use 11 or 11.5 gauge; 9 gauge is common where dogs climb or for light commercial use.</p>`) +
      sec("gates-extras", "Gates, removal, slats and permits", `${table(["Item", "Price (HomeGuide)"], [["Single walk gate, installed", "$60 to $270"], ["Double swing or drive gate, installed", "$150 to $470"], ["Rolling gate, installed", "$350 to $4,000+"], ["Old fence removal and disposal", "$3 to $7 per linear ft"], ["Privacy slats, installed", "$5 to $18 per linear ft"], ["Permit", "$40 to $150"]])}<p>Call 811 before digging so buried utility lines are marked, and confirm your property line; a survey costs extra but avoids a fence built on a neighbor's land.</p>`) +
      sec("compare", "Chain link vs wood and vinyl fence cost", `<p>Chain link is the lowest-cost fence to install. For the same 150 ft with no gate, our calculator gives:</p>${table(["Material", "Estimated range, 150 ft"], [["Chain link", rng(e150)], ["Wood", rng(wood)], ["Vinyl", rng(vinyl)]])}<p class="hint">${note}</p><p>Chain link gives security and lasts with little upkeep, but almost no privacy. Wood and vinyl block views and cost more. Compare every material in the <a href="/fence-installation-cost/">fence installation cost guide</a>, or price a full project with gates in the <a href="/fence-cost-calculator/">fence cost calculator</a>. Clearing trees along the line first? See the <a href="/tree-removal-cost/">tree removal cost guide</a>.</p>`) +
      faq(Q) + srcs(["ha_fence"], S) + related(["fence", "tree", "roof", "water"]);
    return {
      content: content + '[hcp_callbox tool="fence"]',
      faq: Q,
      excerpt: "Chain link fence cost in 2026: price per foot installed, totals by length and height, coatings, gates, slats, permits and how it compares with wood and vinyl.",
      seo: { title: "Chain Link Fence Cost in 2026: Price per Foot Installed", desc: "Chain link fence cost runs $9 to $30 per foot installed, about $1,350 to $3,900 for 150 ft. See prices by height, coating and gates for your ZIP code." }
    };
  }
};
