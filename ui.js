/* HomeCostPal: shared rendering for the build (Node) and the browser. Returns HTML strings. WordPress version: real URLs, no hash routes. */
(function (root) {
  "use strict";
  var E = root.CostEngine || (typeof require !== "undefined" ? require("./engine.js") : null);
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var $ = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var L = function (slug) { return slug === "home" ? "/" : "/" + slug + "/"; };
  var CATN = { Remodel: "Remodel", Exterior: "Roof", Outdoor: "Yard", Plumbing: "Plumbing", Restoration: "Restoration" };
  function cfg() { return (root.HCP_CFG || {}); }
  function phoneFor(t) { var c = cfg(); return (t && t.id === "water" && c.phoneWater) ? c.phoneWater : (c.phone || ""); }
  function tel(p) { var d = String(p).replace(/[^\d+]/g, ""); if (d.length === 10 && d.charAt(0) !== "+") d = "+1" + d; return "tel:" + d; }

  var P = {
    kitchen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16"/><circle cx="8.5" cy="6" r="1"/><circle cx="12.5" cy="6" r="1"/><rect x="7.5" y="12" width="9" height="6" rx="1"/>',
    bathroom: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M6 12V6a2 2 0 0 1 4 0"/><path d="M7 19l-1 2M17 19l1 2"/>',
    roof: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    rooflife: '<path d="M3 11l9-7 9 7"/><circle cx="12" cy="14" r="4"/><path d="M12 12v2l1.5 1"/>',
    pitch: '<path d="M3 19L13 7v12z"/><path d="M13 19h8"/><path d="M6.5 19a3.5 3.5 0 0 0-.9-2.4"/>',
    tree: '<path d="M12 3l5 7h-3l4 5H6l4-5H7z"/><path d="M12 15v6"/>',
    fence: '<path d="M5 21V7l2-3 2 3v14M15 21V7l2-3 2 3v14"/><path d="M3 10h18M3 16h18"/>',
    plumbing: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/>',
    waterheater: '<rect x="7" y="3" width="10" height="16" rx="3"/><path d="M9 21h6"/><path d="M12 9c1.5 1.6 2 2.6 2 3.5a2 2 0 0 1-4 0c0-.9.5-1.9 2-3.5z"/>',
    tankless: '<rect x="5" y="3" width="14" height="12" rx="2"/><path d="M9 15v5M15 15v5M9 7h6M9 10.5h6"/>',
    mold: '<circle cx="8" cy="9" r="2.5"/><circle cx="15.5" cy="7.5" r="2"/><circle cx="12" cy="15.5" r="3"/><circle cx="18" cy="15" r="1.5"/>',
    water: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    guide: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function icon(k, cls) { return '<svg class="' + (cls || "ic") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[k] || P.guide) + "</svg>"; }

  /* Published guides per tool (only real, live posts are linked). */
  var LIVE = {
    kitchen: [{ slug: "kitchen-remodel-cost", t: "Kitchen remodel cost in 2026" }],
    bathroom: [{ slug: "bathroom-remodel-cost", t: "Bathroom remodel cost in 2026" }],
    roof: [{ slug: "roof-replacement-cost", t: "Roof replacement cost in 2026" }, { slug: "how-long-does-a-roof-last", t: "How long does a roof last?" }],
    tree: [{ slug: "tree-removal-cost", t: "Tree removal cost in 2026" }],
    fence: [{ slug: "fence-installation-cost", t: "Fence installation cost in 2026" }],
    mold: [{ slug: "mold-remediation-cost", t: "Mold remediation cost in 2026" }, { slug: "water-damage-restoration-cost", t: "Water damage restoration cost in 2026" }],
    water: [{ slug: "water-damage-restoration-cost", t: "Water damage restoration cost in 2026" }, { slug: "mold-remediation-cost", t: "Mold remediation cost in 2026" }],
    waterheater: [{ slug: "water-heater-replacement-cost", t: "Water heater replacement cost in 2026" }],
    tankless: [{ slug: "water-heater-replacement-cost", t: "Water heater replacement cost in 2026" }]
  };

  function field(i, v, err) {
    var id = "in-" + i.id, hidden = E.visible(i, v) ? "" : " hidden";
    var e = err ? '<span class="err" role="alert">' + esc(err) + "</span>" : "";
    if (i.type === "chk") return '<label class="check"' + hidden + ' data-for="' + i.id + '"><input id="' + id + '" type="checkbox"' + (v[i.id] ? " checked" : "") + "> <span>" + esc(i.label) + "</span></label>";
    var h = i.hint ? '<span class="hint">' + esc(i.hint) + "</span>" : "";
    if (i.type === "sel") return '<div class="field"' + hidden + ' data-for="' + i.id + '"><label for="' + id + '">' + esc(i.label) + '</label><select id="' + id + '">' + i.opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v[i.id] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>" + h + "</div>";
    return '<div class="field"' + hidden + ' data-for="' + i.id + '"><label for="' + id + '">' + esc(i.label) + '</label><input id="' + id + '" type="number" inputmode="decimal" min="' + i.min + '" max="' + i.max + '" step="' + i.step + '" value="' + v[i.id] + '"' + (err ? ' aria-invalid="true"' : "") + ">" + h + e + "</div>";
  }

  function form(t, v, errs) {
    var main = t.inputs.filter(function (i) { return i.main; }), more = t.inputs.filter(function (i) { return !i.main; });
    var s = t.info ? "" : '<div class="field zipbox"><label for="zip-' + t.id + '">Your ZIP code</label><input id="zip-' + t.id + '" class="zipin" inputmode="numeric" maxlength="5" placeholder="e.g. 75093" autocomplete="postal-code"><span class="hint zipmsg2">For local prices. Leave empty for U.S. average prices.</span></div>';
    var hid = "";
    function fld(i) { if (i.id === "permit") { hid += '<input type="checkbox" id="in-permit" hidden' + (v.permit ? " checked" : "") + ">"; return ""; } return field(i, v, (errs || {})[i.id]); }
    s += main.map(fld).join("");
    if (more.length) s += '<details class="more" open><summary>More options</summary><div class="stack">' + more.map(fld).join("") + "</div></details>";
    if (!t.info && t.cont !== undefined) s += '<input id="in-cont" type="hidden" value="' + t.cont + '">';
    return '<div class="fgrid">' + s + hid + "</div>";
  }

  function zipChip(z) {
    if (!z || !z.area) return '<span class="chip">U.S. average prices. Add your ZIP code for local prices.</span>';
    var pct = Math.round((z.mult - 1) * 100), dir = pct === 0 ? "about the same as" : Math.abs(pct) + "% " + (pct > 0 ? "above" : "below");
    return '<span class="chip local">' + esc(z.area) + " (" + esc(z.zip) + "): about " + dir + " the U.S. average</span>";
  }

  function detail(t, v, est) {
    if (t.info) return "";
    var rows = est.lines.map(function (l) {
      var tag = l.kind === "p" ? '<span class="tag">fixed fee</span>' : l.kind === "u" ? '<span class="tag">your figure</span>' : "";
      return "<tr><td>" + esc(l.label) + tag + (l.note ? '<span class="sub">' + esc(l.note) + "</span>" : "") + '</td><td class="num">' + $(l.lo) + '</td><td class="num">' + $(l.hi) + "</td></tr>";
    }).join("");
    var extra = "";
    if (t.energy && t.energy[v.type]) { var en = t.energy[v.type]; extra = '<p class="note"><b>Yearly energy cost (HomeGuide):</b> ' + en[0] + " $" + en[1] + " to $" + en[2] + (en[3] ? "; " + en[3] + " $" + en[4] + " to $" + en[5] : "") + ".</p>"; }
    if (t.payback) { var pb = t.payback[v.fuel], sLo = pb.tank[0] - pb.tl[1], sHi = pb.tank[1] - pb.tl[0];
      extra = '<p class="note"><b>Against a 50-gallon tank:</b> tankless energy $' + pb.tl[0] + " to $" + pb.tl[1] + " a year vs tank $" + pb.tank[0] + " to $" + pb.tank[1] + " (HomeGuide). Yearly savings range from " + (sLo < 0 ? "a $" + (-sLo) + " loss" : "$" + sLo) + " to $" + sHi + ", so payback " + (sHi <= 0 ? "may never come." : "depends heavily on your use and rates.") + "</p>"; }
    var chk = typeof t.check === "function" ? t.check(v) : t.check;
    return '<div class="tw"><table><caption class="sr">Line-item breakdown</caption><thead><tr><th scope="col">Line item</th><th scope="col" class="num">Low</th><th scope="col" class="num">High</th></tr></thead><tbody>' + rows +
      '<tr class="total"><td>Total estimate</td><td class="num">' + $(est.lo) + '</td><td class="num">' + $(est.hi) + "</td></tr></tbody></table></div>" + extra +
      '<p class="hint">Compare: ' + esc(chk) + "</p>";
  }

  function callBtn(t, cls) {
    var p = phoneFor(t); if (!p) return "";
    return '<a class="btn call ' + (cls || "") + '" href="' + tel(p) + '" data-call>' + icon("phone", "ic sm") + (t && t.id === "water" ? (cls === "small" ? esc(p) : "Call " + esc(p) + ", 24/7") : "Call a local pro, 24/7") + "</a>";
  }

  function result(t, v, est, z) {
    if (t.info) return t.pitchCalc ? pitchResult(t, v) : lifeResult(t, v);
    var call = callBtn(t);
    return '<div class="answer"><span class="eyebrow">Your estimate</span><div class="big" id="likely">' + $(est.likely) + '</div><div class="range">Usual range ' + $(est.lo) + " to " + $(est.hi) + "</div>" + zipChip(z) +
      '<p class="sentence">For a ' + esc(t.summary(v)) + ". This is an estimate, not a quote.</p>" +
      '<div class="ctarow">' + call + '<button class="btn ' + (call ? "ghost" : "") + '" type="button" data-save>' + icon("save", "ic sm") + "Save estimate</button></div>" +
      (call ? '<p class="hint callnote">Calls connect you with independent local service providers.</p>' : "") +
      '<div class="minirow"><button type="button" class="linkbtn" data-goto="breakdown">See line items</button><button type="button" class="linkbtn" data-email>Email it to me</button><button type="button" class="linkbtn" data-print>Print</button></div></div>';
  }

  function lifeResult(t, v) {
    var r = t.lifeCalc(v), Lf = r.L;
    var msg = { ok: ["Good", "ok", "Your roof is within its normal life."], check: ["Get it inspected", "warn", "Warning signs can mean damage even on a younger roof."], late: ["Plan for replacement", "warn", "Your roof is in the later part of its normal life."], past: ["Past expected life", "bad", "Your roof is older than this material usually lasts."] }[r.status];
    var pct = Math.min(100, v.age / Lf[1] * 100);
    return '<div class="answer"><span class="eyebrow">Years left, estimated</span><div class="big">' + (r.remHi === 0 ? "0" : r.remLo + " to " + r.remHi) + ' years</div><div class="range">Typical life ' + Lf[0] + " to " + Lf[1] + " years · InterNACHI figure: " + Lf[2] + (v.mat === "tile" ? "+" : "") + ' years</div><span class="pill ' + msg[1] + '">' + msg[0] + "</span>" +
      '<div class="life"><div class="lifebar"><i style="width:' + pct + '%"></i><b style="left:' + (Lf[0] / Lf[1] * 100) + '%"></b></div><div class="lifelab"><span>New</span><span>' + Lf[0] + " yr</span><span>" + Lf[1] + ' yr</span></div></div>' +
      '<p class="sentence">' + msg[2] + (r.signs ? " You ticked " + r.signs + " warning sign" + (r.signs > 1 ? "s" : "") + "." : "") + '</p><div class="ctarow"><a class="btn" href="' + L("roof-replacement-cost-calculator") + '">Price a new roof for my ZIP</a></div></div>';
  }

  function pitchResult(t, v) {
    var r = t.pitchCalc(v), f = function (n, d) { return (+n.toFixed(d)).toLocaleString("en-US"); };
    var cls = { flat: ["Flat", "warn", "A 0/12 roof is flat. Pitched-roof materials need some slope."], low: ["Low slope", "ok", "OSHA calls 4/12 and flatter a low-slope roof."], steep: ["Steep slope", "ok", "OSHA calls anything steeper than 4/12 a steep roof."] }[r.cls];
    var rows = [["Angle", f(r.deg, 1) + " degrees"], ["Slope", f(r.pct, 1) + "%"], ["Roof area multiplier", r.mult.toFixed(3)], ["Nearest whole pitch", r.near + "/12"]];
    if (r.area > 0) rows.push(["Roof area", f(r.area, 0) + " sq ft (" + f(r.area / 100, 1) + " roofing squares)"]);
    if (r.rafter > 0) rows.push(["Rafter length, ridge center to tail", f(r.rafter, 2) + " ft (" + f(r.rafter * 12, 1) + " in)"], ["Total rise over the rafter run", f(r.rise, 2) + " ft"]);
    var ok = r.ok.length ? "<p class=\"note\"><b>Allowed at this pitch (2021 IRC minimums):</b> " + r.ok.map(function (m) { return esc(m[0].toLowerCase()); }).join(", ") + "." + (r.p >= 2 && r.p < 4 ? " Asphalt shingles need two layers of underlayment below 4/12" + (r.p >= 2.5 ? ", and so does tile" : "") + "." : "") + "</p>" : "<p class=\"note\">No pitched-roof material in the code list works at this slope. Flat roofs use membranes such as EPDM.</p>";
    return '<div class="answer"><span class="eyebrow">Your roof pitch</span><div class="big">' + f(r.p, 2) + '/12</div><div class="range">' + f(r.deg, 1) + " degrees · " + f(r.pct, 1) + "% slope · multiplier " + r.mult.toFixed(3) + '</div><span class="pill ' + cls[1] + '">' + cls[0] + "</span>" +
      '<div class="tw"><table><caption class="sr">Roof pitch results</caption><tbody>' + rows.map(function (x) { return "<tr><td>" + esc(x[0]) + '</td><td class="num"><b>' + esc(x[1]) + "</b></td></tr>"; }).join("") + "</tbody></table></div>" + ok +
      '<p class="sentence">' + cls[2] + (r.capped ? " Pitches above 24/12 are shown as 24/12." : "") + '</p><div class="ctarow"><a class="btn" href="' + L("roof-replacement-cost-calculator") + '">Price this roof for my ZIP</a></div></div>';
  }

  function sourcesList(t) { return t.sources.concat(t.info ? [] : ["bea", "bls"]).map(function (k) { var s = E.SOURCES[k]; return '<li><a href="' + s.u + '" rel="noopener nofollow" target="_blank">' + esc(s.t) + '</a> <span class="hint">(' + esc(s.d) + ")</span></li>"; }).join(""); }

  function optRows(t, v) {
    var s = t.inputs.filter(function (i) { return i.type === "sel" && i.main; })[0] || t.inputs.filter(function (i) { return i.type === "sel"; })[0];
    if (!s) return null;
    return { s: s, rows: s.opts.map(function (o) { var v2 = {}; for (var k in v) v2[k] = v[k]; v2[s.id] = o[0]; var e = E.estimate(t, v2, 1, t.cont); return { name: o[1], e: e }; }) };
  }
  function optTable(t, v, heading) {
    if (t.info) return "";
    var o = optRows(t, v); if (!o) return "";
    var rows = o.rows.map(function (r) { return "<tr><td>" + esc(r.name) + "</td><td>" + $(r.e.lo) + "</td><td><b>" + $(r.e.likely) + "</b></td><td>" + $(r.e.hi) + "</td></tr>"; }).join("");
    var srt = o.rows.slice().sort(function (a, b) { return a.e.likely - b.e.likely; }), lo = srt[0], hi = srt[srt.length - 1];
    var mn = Math.min.apply(null, o.rows.map(function (r) { return r.e.lo; })), mx = Math.max.apply(null, o.rows.map(function (r) { return r.e.hi; }));
    var facts = '<p>With the other choices as set in the calculator, the lowest-cost option is <b>' + esc(lo.name.toLowerCase()) + "</b> at a likely " + $(lo.e.likely) + ", and the highest is <b>" + esc(hi.name.toLowerCase()) + "</b> at a likely " + $(hi.e.likely) + ". Across all " + o.rows.length + " options, totals run from " + $(mn) + " to " + $(mx) + " at U.S. average prices.</p>";
    return '<section class="card" id="by-option"><h2 class="h3">' + esc(heading || (t.name + " cost by " + o.s.label.toLowerCase())) + '</h2>' + facts + '<p class="hint">Other choices as set in the calculator, U.S. average prices. Estimates, not quotes.</p><div class="tw"><table class="ptable"><thead><tr><th scope="col">' + esc(o.s.label) + '</th><th scope="col">Low</th><th scope="col">Likely</th><th scope="col">High</th></tr></thead><tbody>' + rows + "</tbody></table></div></section>";
  }

  function howTo(t) {
    var main = t.inputs.filter(function (i) { return i.main && i.id !== "permit"; }).map(function (i) { return i.label.toLowerCase(); });
    var more = t.inputs.filter(function (i) { return !i.main && i.id !== "permit"; }).map(function (i) { return i.label.toLowerCase(); });
    return '<section id="how-to"><h2 class="h3">How to use the ' + esc(t.name.toLowerCase()) + ' calculator</h2><ol class="list">' +
      "<li>Enter your 5-digit ZIP code so labor and materials are priced for your area. Leave it empty to see U.S. average prices.</li>" +
      "<li>Set the basics: " + esc(main.join(", ")) + ".</li>" +
      (more.length ? "<li>Open More options if they apply: " + esc(more.join(", ")) + ".</li>" : "") +
      "<li>Read the estimate and the usual range, then check each line in the breakdown. Fixed fees and figures you enter yourself are not adjusted for your ZIP.</li>" +
      "<li>Save the estimate and compare it with written quotes that list the same items.</li></ol></section>";
  }

  function nextSteps(t) {
    return '<section class="card" id="next"><h2 class="h3">Your next steps</h2><ol class="nsteps">' +
      '<li><b>Save this estimate</b><span>Keep it in My estimates and compare it with real quotes later.</span><button class="btn ghost small" type="button" data-save>' + icon("save", "ic sm") + "Save</button></li>" +
      "<li><b>Get 2 or 3 written quotes</b><span>Ask each pro to list the same line items as the breakdown above.</span><span class=\"nscall\" data-callslot></span></li>" +
      "<li><b>Ask what is included</b><span>Permits, haul-away, cleanup and warranty are often priced differently.</span></li>" +
      "<li><b>Check license and insurance</b><span>Look the pro up on your state licensing board before you sign.</span></li></ol></section>";
  }

  function faqHtml(faq, id) { return '<section id="' + (id || "faq") + '"><h2 class="h3">Questions people ask</h2>' + faq.map(function (q, n) { return "<details" + (n === 0 ? " open" : "") + "><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>"; }).join("") + "</section>"; }

  function guideLinks(id) {
    var g = LIVE[id] || []; if (!g.length) return "";
    return '<section class="card"><h2 class="h3">Guides for this project</h2><ul class="glist">' + g.map(function (x) { return '<li><a href="' + L(x.slug) + '">' + icon("guide", "ic sm") + esc(x.t) + "</a></li>"; }).join("") + "</ul></section>";
  }

  /* Labeled frame header so a calculator reads as a tool, not page text. */
  function toolHead(t) {
    return '<div class="toolhead"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><rect x="7.5" y="6" width="9" height="3.5" rx="1"/><path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17.5h.01M12 17.5h.01M16 17.5h.01"/></svg><span class="tht">' + esc(t.h1) + '</span><span class="ths">' + (t.info ? "Free · No sign-up" : "Free · Priced for your ZIP code") + '</span></div>';
  }

  /* opts.post: render as a blog post body (no breadcrumb or H1; the theme prints them). */
  function toolPage(t, v, est, z, errs, opts) {
    opts = opts || {};
    var related = E.TOOLS.filter(function (x) { return !x.info && x.cat === t.cat && x.id !== t.id; }).concat(E.TOOLS.filter(function (x) { return !x.info && x.cat !== t.cat; })).slice(0, 4);
    var head = opts.post ? '<p class="lede">' + esc(t.blurb) + "</p>" :
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="' + L("calculators") + '">Calculators</a> / <span>' + esc(t.name) + "</span></nav>" +
      '<header class="phead"><div class="phi">' + icon(t.id, "ic lg") + "<h1>" + esc(t.h1) + '</h1></div><p class="lede">' + (t.info ? esc(t.blurb) : "A typical " + esc(t.summary(v)) + " costs <b>" + $(est.lo) + " to " + $(est.hi) + "</b> at U.S. average prices, with a likely cost near <b>" + $(est.likely) + "</b>. Change the options below or add your ZIP code for a local estimate with every line item shown.") + "</p></header>";
    return head +
      '<div class="tool">' + toolHead(t) + '<form class="card inputs" data-tool="' + t.id + '" onsubmit="return false"><h2 class="h4 step"><span>1</span>Your project</h2>' + form(t, v, errs) + "</form>" +
      '<section class="card out" aria-live="polite" id="out">' + result(t, v, est, z) + "</section></div>" +
      (opts.post ? "" : '<div class="byline"><span>Updated 29 Nov 2026</span><span>By HomeCostPal Research</span>' + (t.info ? "" : "<span>Data: BEA 2024, BLS May 2025</span>") + '<span><a href="' + L("methodology") + '">How we estimate</a></span>' + (t.info ? "" : '<span><a href="' + L("embed-calculators") + '?tool=' + t.id + '">Add this calculator to your site</a></span>') + "</div>") +
      (t.info ? "" : '<section class="card" id="breakdown"><h2 class="h3">Line-by-line breakdown</h2><div id="detail">' + detail(t, v, est) + "</div></section>") +
      (t.info ? "" : nextSteps(t)) +
      optTable(t, v) +
      (t.info ? "" : howTo(t)) +
      '<div class="cols">' + ((t.assume || []).length ? '<section id="drivers"><h2 class="h3">' + esc(t.assumeH || "What drives the cost") + '</h2><ul class="list">' + t.assume.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul></section>" : "") + faqHtml(t.faq) + "</div>" +
      (t.info ? "" : guideLinks(t.id)) +
      '<section class="card method" id="sources"><h2 class="h3">Sources and how this estimate is made</h2><p>' + (t.info ? esc(t.method || "Lifespans are published service-life ranges for each material.") : "Each line uses the low and high ends of published price ranges times your quantities. Work lines are adjusted to your ZIP code with BLS May 2025 trade wages and BEA 2024 price levels; permits and your own figures are not adjusted. The estimate shown is the geometric mean of the low and high totals, because cost ranges lean toward the high end.") + ' <a href="' + L("methodology") + '">Full methodology</a>.</p><ul class="list src">' + sourcesList(t) + '</ul><p class="hint">Prices are facts reported by these sources; no wording is copied. Sources checked 13 Nov 2026.</p></section>' +
      '<section><h2 class="h3">Planning more? Price these next</h2><div class="grid mini">' + related.map(function (x) { return card(x); }).join("") + "</div></section>";
  }

  function card(t, typical) {
    return '<a class="tcard" href="' + L(t.slug) + '" data-name="' + esc((t.name + " " + t.kw + " " + t.blurb).toLowerCase()) + '">' + icon(t.id, "ic md") + '<span class="tb"><span class="tname">' + esc(t.name) + '</span><span class="sub">' + esc(t.blurb) + "</span>" + (typical ? '<span class="from">Typical ' + typical + "</span>" : "") + "</span></a>";
  }

  /* extra: ids of info tools (no price) to show in their category, e.g. the roof pitch calculator on the home page. */
  function toolGroups(defaults, extra) {
    var order = ["Remodel", "Exterior", "Outdoor", "Plumbing", "Restoration"];
    extra = extra || [];
    return '<div class="grid" data-group>' + order.map(function (c) {
      return E.TOOLS.filter(function (t) { return t.cat === c && (!t.info || extra.indexOf(t.id) > -1); }).map(function (t) { return card(t, defaults[t.id]).replace('<span class="tb">', '<span class="tb"><span class="cat">' + esc(CATN[c]) + "</span>"); }).join("");
    }).join("") + "</div>";
  }

  function guideCard(slug, title, sub, ic) { return '<a class="tcard gcard" href="' + L(slug) + '">' + icon(ic, "ic md") + '<span class="tb"><span class="tname">' + esc(title) + '</span><span class="sub">' + esc(sub) + "</span></span></a>"; }

  function home(defaults) {
    var n = E.TOOLS.filter(function (t) { return !t.info; }).length;
    return '<section class="hero"><h1>Home project cost calculators by ZIP code</h1><p class="lede">See what your home project should cost before you call a contractor. HomeCostPal prices kitchen and bathroom remodels, roofs, fences, tree removal, plumbing, water heaters, mold and water damage line by line for your U.S. ZIP code. Free, no sign-up, and every price shows its source.</p>' +
      '<div class="herobox"><div class="field grow"><label for="toolsearch">What are you planning?</label><div class="searchw">' + icon("search", "ic sm") + '<input id="toolsearch" type="search" placeholder="Try roof, fence or water heater" autocomplete="off"></div></div>' +
      '<div class="field"><label for="zip-home">Your ZIP code</label><div class="ziprow"><input id="zip-home" class="zipin" inputmode="numeric" maxlength="5" placeholder="e.g. 75093" autocomplete="postal-code"><button class="btn" type="button" data-zipset="zip-home">Use</button></div></div></div>' +
      '<p class="hint zipmsg">Your ZIP code is used on every calculator and stays in your browser.</p></section>' +
      '<section class="facts" aria-label="Why use HomeCostPal"><span>' + icon("check", "ic sm") + n + ' free calculators</span><span>' + icon("check", "ic sm") + '33,642 ZIP codes priced</span><span>' + icon("check", "ic sm") + 'Local wages from BLS, May 2025</span><span>' + icon("check", "ic sm") + 'Source and date on every price</span></section>' +
      '<section id="tools-list"><h2 class="h3">Choose a calculator</h2><p class="hint nores" hidden>No calculator matches that yet. Try another word.</p>' + toolGroups(defaults, ["pitch"]) + "</section>" +
      '<section class="how3"><div><span class="num">1</span><h3 class="h4">Tell us about the job</h3><p>Size, materials and options. Results update as you type.</p></div><div><span class="num">2</span><h3 class="h4">See every line item</h3><p>Labor is priced with your local wages, and permits are shown on their own.</p></div><div><span class="num">3</span><h3 class="h4">Compare real quotes</h3><p>Save your estimate, then ask pros to quote the same items.</p></div></section>' +
      '<section class="prose homeabout"><h2 class="h3">How HomeCostPal estimates home project costs</h2><p>Most cost pages show one national average. HomeCostPal starts from published low and high prices for each part of a job, from cost guides and member-reported projects, and lists the source and date next to every figure. Your ZIP code then adjusts the labor lines with local trade wages from the U.S. Bureau of Labor Statistics (May 2025) and materials with regional price levels from the U.S. Bureau of Economic Analysis (2024). Permits and figures you type yourself are never adjusted.</p><p>The result is a range, not a quote: the low and high totals, plus a likely cost between them. Use it to set a budget, spot a quote that is far off, and ask contractors the right questions. Read the full <a href="' + L("methodology") + '">methodology</a>.</p></section>' +
      '<section><div class="rowhead"><h2 class="h3">Latest cost guides</h2><a href="' + L("guides") + '">All guides</a></div><div class="grid">' + guideCard("kitchen-remodel-cost", "Kitchen remodel cost in 2026", "National average, prices by size and finish, and the cost of each part.", "kitchen") + guideCard("bathroom-remodel-cost", "Bathroom remodel cost in 2026", "Prices by bathroom type and size, plus a step-by-step budget.", "bathroom") + guideCard("roof-replacement-cost", "Roof replacement cost in 2026", "Price per square for 7 materials and totals by roof size.", "roof") + guideCard("water-damage-restoration-cost", "Water damage restoration cost", "Prices by water category, area and class, plus repair costs.", "water") + guideCard("mold-remediation-cost", "Mold remediation cost in 2026", "Price per square foot and by location in the home.", "mold") + guideCard("water-heater-replacement-cost", "Water heater replacement cost in 2026", "Prices by type and size, yearly energy cost, and when tankless pays off.", "waterheater") + guideCard("tree-removal-cost", "Tree removal cost in 2026", "Prices by tree height, stump grinding and emergency jobs.", "tree") + guideCard("fence-installation-cost", "Fence installation cost in 2026", "Price per foot for six materials, gates and removal.", "fence") + "</div></section>";
  }

  function toolsPage(defaults) {
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Calculators</span></nav><header class="phead"><h1>Home cost calculators</h1><p class="lede">Ten free calculators for the most common home projects in the U.S. Each one shows a line-by-line estimate for your ZIP code, a likely cost and the usual range, with the source and date of every price.</p></header>' + toolGroups(defaults) +
      '<section class="prose"><h2 class="h3">Which calculator should I use?</h2><ul class="list"><li><b>Remodeling:</b> the kitchen and bathroom calculators price cabinets, counters, flooring, fixtures and labor.</li><li><b>Roof:</b> price a full replacement by material and roof size.</li><li><b>Yard:</b> fence cost per foot and tree removal by tree height and count.</li><li><b>Plumbing:</b> common plumbing jobs, water heater replacement and tankless payback.</li><li><b>Restoration:</b> mold remediation and water damage cleanup by area and severity.</li></ul></section>';
  }

  /* Water heater pillar post body. Every number comes from the tool's dated sources. */
  function article(t, v, est) {
    var o = optRows(t, v);
    var r = function (i) { return o.rows[i].e; };
    var en = t.energy;
    var tl = E.TOOLS.filter(function (x) { return x.id === "tankless"; })[0];
    var energyRows = [["40 or 50-gallon tank, gas", en.tank50[1], en.tank50[2]], ["40 or 50-gallon tank, electric", en.tank50[4], en.tank50[5]], ["Tankless, gas", en.tl_gas[1], en.tl_gas[2]], ["Tankless, electric", en.tl_elec[1], en.tl_elec[2]]].map(function (x) { return "<tr><td>" + x[0] + "</td><td>$" + x[1] + " to $" + x[2] + "</td></tr>"; }).join("");
    return '<div class="quick"><b>Quick answer</b><p>Water heater replacement costs about <b>' + $(r(1).lo) + " to " + $(r(1).hi) + "</b> for a 50-gallon tank, installed with a permit, at U.S. average prices. A 40-gallon tank runs " + $(r(0).lo) + " to " + $(r(0).hi) + ", gas tankless " + $(r(3).lo) + " to " + $(r(3).hi) + ", electric tankless " + $(r(2).lo) + " to " + $(r(2).hi) + " and a hybrid heat pump " + $(r(4).lo) + " to " + $(r(4).hi) + '. Local labor rates move these numbers, so price it for your ZIP code below.</p></div>' +
      '<nav class="toc" aria-label="In this guide"><b>In this guide</b><a href="#calculator">Calculator</a><a href="#cost-by-type">Cost by type</a><a href="#average-cost">Average cost</a><a href="#installation-cost">Installation cost</a><a href="#energy-cost">Energy cost</a><a href="#tank-or-tankless">Tank or tankless</a><a href="#faq">FAQ</a></nav>' +
      '<section id="calculator" class="embedcalc"><h2>Water heater replacement cost calculator</h2><p>Pick the heater type and your ZIP code. The estimate updates as you change options and lists every line.</p><div class="tool"><form class="card inputs" data-tool="' + t.id + '" onsubmit="return false">' + form(t, v, {}) + '</form><section class="card out" aria-live="polite" id="out">' + result(t, v, est, null) + '</section></div><p class="hint">Want the full breakdown and next steps? Open the <a href="' + L(t.slug) + '">water heater replacement cost calculator</a>.</p></section>' +
      '<section id="cost-by-type"><h2>Water heater replacement cost by type</h2><p>The type of heater matters more than anything else. Tank models are the cheapest to buy and install. Tankless and heat pump models cost more up front, and a gas tankless unit also needs new venting when it replaces a tank. The table uses installed prices from HomeGuide plus a permit.</p>' + optTable(t, v, "Installed cost by water heater type") + "</section>" +
      '<section id="average-cost"><h2>Average cost to replace a water heater</h2><p>For the most common job, swapping a 50-gallon tank for a new one, the likely cost is about <b>' + $(r(1).likely) + "</b>, inside a usual range of " + $(r(1).lo) + " to " + $(r(1).hi) + '. We show the geometric mean of the low and high totals as the likely cost, because a few jobs cost far more than most and a plain midpoint would overstate a typical bill.</p><p>A hot water heater replacement is the same job under another name. The price moves with the heater type, the fuel, the size and how much the installer has to change. Moving the heater, adding a drain pan, new gas lines or bringing an old setup up to code all add to the bill. Ask for those items as separate lines on the quote.</p></section>' +
      '<section id="installation-cost"><h2>Water heater installation cost and the cost of a new unit</h2><p>Published prices for water heaters are usually installed prices, meaning the unit and the labor together. HomeGuide reports $600 to $3,100 to replace a standard tank and $1,400 to $5,600 for tankless, installed. For tankless units its line items are labor at $600 to $2,500, supplies at $150 to $300 and a permit at $50 to $200, and the unit itself is roughly 40% to 45% of the total.</p><ul class="list"><li><b>Permit:</b> about $50 to $200. Some cities do not require one for a like-for-like swap; check with yours.</li><li><b>Venting:</b> $100 to $600 when a gas tankless unit replaces a tank, because the old vent cannot be reused.</li><li><b>Haul-away:</b> usually included in installer quotes; confirm it in writing.</li></ul></section>' +
      '<section id="energy-cost"><h2>Yearly energy cost</h2><p>Running cost is the second half of the decision. These are HomeGuide\'s yearly ranges; your rates and hot water use change them.</p><div class="card"><div class="tw"><table class="ptable"><thead><tr><th scope="col">Heater</th><th scope="col">Yearly energy cost</th></tr></thead><tbody>' + energyRows + "</tbody></table></div></div></section>" +
      '<section id="tank-or-tankless"><h2>Should you switch to tankless?</h2><p>For gas, the yearly energy ranges for tankless ($' + en.tl_gas[1] + " to $" + en.tl_gas[2] + ") and a tank ($" + en.tank50[1] + " to $" + en.tank50[2] + ') overlap, so savings can be small next to the higher install price. Against an electric tank the gap is wider: electric tankless runs $' + en.tl_elec[1] + " to $" + en.tl_elec[2] + " a year versus $" + en.tank50[4] + " to $" + en.tank50[5] + ' for an electric tank. Run your own numbers in the <a href="' + L(tl.slug) + '">tankless water heater cost calculator</a>, which compares payback against a 50-gallon tank. Tankless units also need regular descaling, so plan for <a href="/tankless-water-heater-maintenance/">the yearly cost of flushing a tankless water heater</a>.</p></section>' +
      faqHtml(t.faq) +
      '<section class="card method"><h2 class="h3">Sources</h2><ul class="list src">' + sourcesList(t) + '</ul><p class="hint">Prices are facts reported by these sources; no wording is copied. Estimates, not quotes.</p></section>' +
      '<section><h2 class="h3">Related calculators</h2><div class="grid mini">' + ["tankless", "plumbing", "water", "roof"].map(function (id) { return card(E.TOOLS.filter(function (x) { return x.id === id; })[0]); }).join("") + "</div></section>";
  }

  function savedPage() {
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>My estimates</span></nav><header class="phead"><h1>My estimates</h1><p class="lede">Estimates you saved, in one place. Add up a whole project, print it, or take it to your quotes.</p></header>' +
      '<section class="card" id="savedbox"><p class="empty">No saved estimates yet. Open any calculator and press <b>Save estimate</b>.</p><p><a class="btn" href="' + L("calculators") + '">Browse calculators</a></p></section>';
  }

  /* Embedded calculator block for guide posts (one per page). */
  function embed(t, v, est, h2, intro) {
    return '<section id="calculator" class="embedcalc"><h2>' + esc(h2) + '</h2><p>' + intro + '</p><div class="tool">' + toolHead(t) + '<form class="card inputs" data-tool="' + t.id + '" onsubmit="return false">' + form(t, v, {}) + '</form><section class="card out" aria-live="polite" id="out">' + result(t, v, est, null) + '</section></div><p class="hint">Want every line item, next steps and the cost by option? Open the full <a href="' + L(t.slug) + '">' + esc(t.name.toLowerCase()) + ' cost calculator</a>.</p></section>';
  }

  /* Body of the framable /embed/<id>/ page: inputs, estimate, line items and a credit line back to the full calculator. */
  function widget(t, v, est) {
    return '<div class="whead">' + icon(t.id, "ic md") + '<p class="wtitle">' + esc(t.h1) + '</p></div>' +
      '<div class="tool"><form class="card inputs" data-tool="' + t.id + '" onsubmit="return false">' + form(t, v, {}) + '</form><section class="card out" aria-live="polite" id="out">' + result(t, v, est, null) + '</section></div>' +
      '<details class="card" id="breakdown"><summary>Line-by-line breakdown</summary><div id="detail">' + detail(t, v, est) + '</div></details>' +
      '<p class="wcredit">Estimates, not quotes. Free calculator by <a href="' + L(t.slug) + '">HomeCostPal</a>, with sources for every price.</p>';
  }

  /* Register a published guide so its calculator page links to it (build time). */
  function addGuide(id, slug, t) { LIVE[id] = LIVE[id] || []; if (!LIVE[id].some(function (x) { return x.slug === slug; })) LIVE[id].push({ slug: slug, t: t }); }

  var api = { addGuide: addGuide, embed: embed, widget: widget, optTable: optTable, faqHtml: faqHtml, sourcesList: sourcesList, card: card, home: home, toolPage: toolPage, toolsPage: toolsPage, article: article, savedPage: savedPage, result: result, detail: detail, money: $, icon: icon, esc: esc, callBtn: callBtn, L: L, CATN: CATN };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CostUI = api;
})(this);
