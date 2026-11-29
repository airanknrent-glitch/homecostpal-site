/* Shared HTML building blocks for guide posts.
   Every price on a page must be either a figure from a dated source in engine.js SOURCES
   or an estimate computed here with the calculator engine (U.S. average prices). */
module.exports = function (E, UI) {
  const m = UI.money, esc = UI.esc;
  const T = id => { const t = E.TOOLS.find(x => x.id === id); if (!t) throw new Error("unknown tool " + id); return t; };
  const base = t => E.readValues(t, {}).v;
  const est = (t, o) => E.estimate(t, Object.assign({}, base(t), o || {}), 1, t.cont);
  const rng = e => m(e.lo) + " to " + m(e.hi);
  const quick = h => `<div class="quick"><b>Quick answer</b><p>${h}</p></div>`;
  const toc = list => `<nav class="toc" aria-label="In this guide"><b>In this guide</b>${list.map(x => `<a href="#${x[0]}">${x[1]}</a>`).join("")}</nav>`;
  const sec = (id, h2, html) => `<section id="${id}"><h2>${h2}</h2>${html}</section>`;
  const table = (head, rows) => `<div class="card"><div class="tw"><table class="ptable"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => "<tr>" + r.map((c, i) => `<td>${i === 2 && r.length === 4 ? "<b>" + c + "</b>" : c}</td>`).join("") + "</tr>").join("")}</tbody></table></div></div>`;
  const scen = (t, first, rows) => table([first, "Low", "Likely", "High"], rows.map(r => { const e = est(t, r[1]); return [r[0], m(e.lo), m(e.likely), m(e.hi)]; }));
  const note = "Estimates at U.S. average prices, including the calculator's contingency. Not quotes.";
  /* keys: engine SOURCES keys; extra: [{t, u, d}] sources researched for this post (d = page date or "checked <date>") */
  const srcs = (keys, extra) => `<section class="card method" id="sources"><h2 class="h3">Sources</h2><ul class="list src">${keys.concat(["bea", "bls"]).map(k => E.SOURCES[k]).concat(extra || []).map(s => `<li><a href="${s.u}" rel="noopener nofollow" target="_blank">${esc(s.t)}</a> <span class="hint">(${esc(s.d)})</span></li>`).join("")}</ul><p class="hint">Prices are facts reported by these sources; no wording is copied. Calculator figures are HomeCostPal estimates, not quotes. Read <a href="/methodology/">how we estimate</a>.</p></section>`;
  const related = ids => `<section><h2 class="h3">Related calculators</h2><div class="grid mini">${ids.map(id => UI.card(T(id))).join("")}</div></section>`;
  const faq = q => UI.faqHtml(q);
  /* Embedded working calculator. o = preset input values, e.g. { mat: "chain" }. One per page. */
  const embed = (t, o, h2, intro) => { const v = Object.assign({}, base(t), o || {}); return UI.embed(t, v, E.estimate(t, v, 1, t.cont), h2, intro); };
  const optTable = (t, o, heading) => UI.optTable(t, Object.assign({}, base(t), o || {}), heading);
  return { m, esc, T, base, est, rng, quick, toc, sec, table, scen, note, srcs, related, faq, embed, optTable };
};
