/* HomeCostPal browser behavior: ZIP lookup (data loaded only when needed), live recalculation, saved estimates, search, header menus. Page text is already in the HTML. */
(function () {
  "use strict";
  var E = window.CostEngine, UI = window.CostUI, C = window.HCP_CFG || {};
  var Z = null, zipLoading = null;
  var state = { zip: null, last: null };
  var mem = {};
  function load(k) { try { var s = localStorage.getItem(k); return s === null ? (mem[k] || null) : s; } catch (e) { return mem[k] || null; } }
  function store(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function loadZip() {
    if (Z) return Promise.resolve(Z);
    if (!zipLoading) zipLoading = fetch(C.zipUrl, { credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("zip " + r.status); return r.json(); }).then(function (d) { Z = d; return d; }).catch(function (e) { zipLoading = null; throw e; });
    return zipLoading;
  }
  var saved0 = load("hc-zip"); if (saved0 && /^\d{5}$/.test(saved0)) state.zip = saved0;

  function getSaved() { try { return JSON.parse(load("hc-saved") || "[]"); } catch (e) { return []; } }
  function setSaved(a) { store("hc-saved", JSON.stringify(a)); badge(); }
  function badge() { var n = getSaved().length; $$("[data-count]").forEach(function (b) { b.textContent = n; b.hidden = n === 0; }); }
  function areaName() { return Z && state.zip && Z.zip[state.zip] !== undefined ? Z.rows[Z.zip[state.zip]][0] : ""; }

  function zipInfo(tool) {
    if (!Z || !state.zip || !tool.zipKey || Z.zip[state.zip] === undefined) return null;
    var row = Z.rows[Z.zip[state.zip]], k = Z.tools.indexOf(tool.zipKey);
    return { zip: state.zip, area: row[0], mult: row[1 + k] };
  }

  function readRaw(form, tool) {
    var raw = {};
    tool.inputs.forEach(function (i) { var el = form.querySelector("#in-" + i.id); if (el) raw[i.id] = i.type === "chk" ? el.checked : el.value; });
    return raw;
  }

  function update(form) {
    var tool = E.TOOLS.filter(function (t) { return t.id === form.getAttribute("data-tool"); })[0];
    if (!tool) return;
    var r = E.readValues(tool, readRaw(form, tool));
    tool.inputs.forEach(function (i) {
      var wrap = form.querySelector('[data-for="' + i.id + '"]'); if (!wrap) return;
      wrap.hidden = !E.visible(i, r.v);
      var el = form.querySelector("#in-" + i.id), old = wrap.querySelector(".err");
      if (old) old.remove();
      if (el && i.type === "num") {
        if (r.errors[i.id]) { el.setAttribute("aria-invalid", "true"); var s = document.createElement("span"); s.className = "err"; s.setAttribute("role", "alert"); s.textContent = r.errors[i.id] + " Using " + r.v[i.id].toLocaleString("en-US") + "."; wrap.appendChild(s); }
        else el.removeAttribute("aria-invalid");
      }
    });
    var contEl = form.querySelector("#in-cont"), cont = contEl ? +contEl.value : 0;
    var z = zipInfo(tool), est = tool.info ? null : E.estimate(tool, r.v, z ? z.mult : 1, cont);
    var root = form.closest(".hcp-page") || document;
    var out = root.querySelector("#out"); if (out) out.innerHTML = UI.result(tool, r.v, est, z); if (out && !root.querySelector("#breakdown")) $$("[data-goto=breakdown]", out).forEach(function (x) { x.remove(); });
    var dt = root.querySelector("#detail"); if (dt && est) dt.innerHTML = UI.detail(tool, r.v, est);
    var slot = root.querySelector("[data-callslot]"); if (slot) slot.innerHTML = UI.callBtn(tool, "small");
    state.last = est ? { tool: tool, v: r.v, est: est, z: z } : null;
    var mb = document.getElementById("minibar");
    if (mb) {
      if (est) { mb.innerHTML = '<div><span>Your estimate</span><b>' + UI.money(est.likely) + "</b><small>" + UI.money(est.lo) + " to " + UI.money(est.hi) + "</small></div>" + (UI.callBtn(tool, "small") || '<button class="btn small" type="button" data-save>Save</button>'); mb.hidden = false; }
      else mb.hidden = true;
    }
  }
  function updateAll() { $$("form[data-tool]").forEach(update); }

  function setZip(val, msgEl) {
    val = (val || "").trim();
    var msg = function (t, bad) { if (msgEl) { msgEl.textContent = t; msgEl.classList.toggle("bad", !!bad); } };
    if (!/^\d{5}$/.test(val)) { msg("Enter a 5-digit U.S. ZIP code.", true); return; }
    msg("Looking up ZIP " + val + "…");
    loadZip().then(function () {
      if (Z.zip[val] === undefined) { msg("We could not find ZIP " + val + ". U.S. average prices are shown.", true); return; }
      state.zip = val; store("hc-zip", val);
      $$(".zipin").forEach(function (i) { i.value = val; });
      msg("Using " + areaName() + " prices on every calculator.");
      pill(); updateAll();
      var zp = document.getElementById("zippop"); if (zp && zp.classList.contains("open")) setTimeout(closeMega, 700);
    }, function () { msg("Local prices could not load. U.S. average prices are shown.", true); });
  }

  function pill() { var el = document.getElementById("zippill-t"); if (!el) return; var a = areaName(); el.textContent = a ? a.split(",")[0].split("-")[0] + " " + state.zip : "Set your ZIP"; }
  function closeMega() { $$(".mega.open,.zippop.open").forEach(function (m) { m.classList.remove("open"); }); $$("[data-mega]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); }
  function toast(t) { var el = document.getElementById("toast"); if (!el) return; el.innerHTML = t; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { el.hidden = true; }, 3200); }

  function save() {
    var Ls = state.last; if (!Ls) return;
    var a = getSaved(), d = new Date();
    a.push({ id: Ls.tool.id, slug: Ls.tool.slug, name: Ls.tool.name, summary: Ls.tool.summary(Ls.v), where: Ls.z ? Ls.z.area + " " + Ls.z.zip : "U.S. average", lo: Ls.est.lo, hi: Ls.est.hi, likely: Ls.est.likely, date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) });
    setSaved(a);
    toast('Saved. <a href="/my-estimates/">See my estimates (' + a.length + ")</a>");
  }

  function renderSaved() {
    var box = document.getElementById("savedbox"); if (!box) return;
    var a = getSaved();
    if (!a.length) { box.innerHTML = '<p class="empty">No saved estimates yet. Open any calculator and press <b>Save estimate</b>.</p><p><a class="btn" href="/calculators/">Browse calculators</a></p>'; return; }
    var lo = 0, hi = 0, li = 0;
    var rows = a.map(function (s, n) { lo += s.lo; hi += s.hi; li += s.likely;
      return '<tr><td><a href="/' + UI.esc(s.slug) + '/">' + UI.esc(s.name) + '</a><span class="sub">' + UI.esc(s.summary) + " · " + UI.esc(s.where) + " · saved " + UI.esc(s.date) + '</span></td><td class="num">' + UI.money(s.lo) + '</td><td class="num"><b>' + UI.money(s.likely) + '</b></td><td class="num">' + UI.money(s.hi) + '</td><td class="num"><button class="linkbtn" type="button" data-del="' + n + '" aria-label="Remove ' + UI.esc(s.name) + '">Remove</button></td></tr>'; }).join("");
    box.innerHTML = '<div class="tw"><table><thead><tr><th scope="col">Project</th><th scope="col" class="num">Low</th><th scope="col" class="num">Estimate</th><th scope="col" class="num">High</th><th scope="col"><span class="sr">Remove</span></th></tr></thead><tbody>' + rows +
      '<tr class="total"><td>Total for ' + a.length + " project" + (a.length > 1 ? "s" : "") + '</td><td class="num">' + UI.money(lo) + '</td><td class="num">' + UI.money(li) + '</td><td class="num">' + UI.money(hi) + "</td><td></td></tr></tbody></table></div>" +
      '<div class="ctarow"><button class="btn" type="button" data-print>Print my estimates</button><a class="btn ghost" href="/calculators/">Add another project</a><button class="linkbtn" type="button" data-clear>Clear all</button></div><p class="hint">Saved in this browser only. Estimates, not quotes.</p>';
  }

  function search(q) {
    q = (q || "").trim().toLowerCase();
    var any = false;
    $$("#tools-list .tcard").forEach(function (c) { var hit = !q || q.split(/\s+/).every(function (w) { return c.getAttribute("data-name").indexOf(w) > -1; }); c.hidden = !hit; if (hit) any = true; });
    var nr = $("#tools-list .nores"); if (nr) nr.hidden = any;
  }

  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "toolsearch") { search(el.value); return; }
    if (el.classList && el.classList.contains("zipin") && el.closest(".zipbox") && /^\d{5}$/.test(el.value)) setZip(el.value, el.closest(".zipbox").querySelector(".zipmsg2"));
    var f = el.closest && el.closest("form[data-tool]"); if (f) update(f);
  });
  document.addEventListener("change", function (e) { var f = e.target.closest && e.target.closest("form[data-tool]"); if (f) update(f); });
  document.addEventListener("click", function (e) {
    var t = e.target;
    var b = t.closest("[data-zipset]");
    if (b) { var zid = b.getAttribute("data-zipset"), inp = document.getElementById(zid); setZip(inp.value, zid === "zip-top" ? $(".zipmsg-top") : $(".zipmsg")); }
    var g = t.closest("[data-goto]");
    if (g) { var gt = document.getElementById(g.getAttribute("data-goto")); if (gt) gt.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (t.closest("[data-save]")) save();
    if (t.closest("[data-print]")) window.print();
    var del = t.closest("[data-del]"); if (del) { var a = getSaved(); a.splice(+del.getAttribute("data-del"), 1); setSaved(a); renderSaved(); }
    if (t.closest("[data-clear]")) { setSaved([]); renderSaved(); }
    var em = t.closest("[data-email]");
    if (em && state.last) { var Ls = state.last, h1 = Ls.tool.h1;
      var body = h1 + "\n\nEstimate: " + UI.money(Ls.est.likely) + "\nUsual range: " + UI.money(Ls.est.lo) + " to " + UI.money(Ls.est.hi) + "\n" + (Ls.z ? Ls.z.area + " " + Ls.z.zip : "U.S. average prices") + "\n\nThis is an estimate, not a quote.\n" + location.href.split("#")[0] + "\n";
      window.location.href = "mailto:?subject=" + encodeURIComponent(h1 + " estimate") + "&body=" + encodeURIComponent(body); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.classList && e.target.classList.contains("zipin")) { e.preventDefault(); setZip(e.target.value, e.target.id === "zip-top" ? $(".zipmsg-top") : (e.target.closest(".zipbox") ? e.target.closest(".zipbox").querySelector(".zipmsg2") : $(".zipmsg"))); }
    if (e.key === "Enter" && e.target.id === "toolsearch") { var first = $("#tools-list .tcard:not([hidden])"); if (first) location.href = first.getAttribute("href"); }
    if (e.key === "Escape") closeMega();
  });

  // header mega menus and ZIP panel: click on any device, hover on desktop
  (function () {
    var top = $(".top"), hoverT;
    function open(id) { closeMega(); var m = document.getElementById(id), b = $('[data-mega="' + id + '"]'); if (!m || !b) return; m.classList.add("open"); b.setAttribute("aria-expanded", "true"); if (id === "zippop") { var i = document.getElementById("zip-top"); setTimeout(function () { if (i) i.focus(); }, 30); } }
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-mega]");
      if (b) { e.stopPropagation(); var id = b.getAttribute("data-mega"), m = document.getElementById(id); if (m && m.classList.contains("open")) closeMega(); else open(id); return; }
      if (e.target.closest(".mega a") || !e.target.closest(".top")) closeMega();
    });
    if (top && window.matchMedia && window.matchMedia("(hover:hover) and (min-width:901px)").matches) {
      $$(".ddbtn[data-mega]").forEach(function (b) { b.addEventListener("mouseenter", function () { clearTimeout(hoverT); hoverT = setTimeout(function () { open(b.getAttribute("data-mega")); }, 120); }); });
      $$(".nav > a").forEach(function (a) { a.addEventListener("mouseenter", function () { var zp = document.getElementById("zippop"); if (!zp || !zp.classList.contains("open")) closeMega(); }); });
      top.addEventListener("mouseleave", function () { clearTimeout(hoverT); var zp = document.getElementById("zippop"); if (!zp || !zp.classList.contains("open")) hoverT = setTimeout(closeMega, 200); });
      top.addEventListener("mouseenter", function () { clearTimeout(hoverT); });
    }
  })();

  // /embed-calculators/: tool picker, live preview and copy-code box
  function embedPicker() {
    var sel = document.getElementById("embsel"), code = document.getElementById("embcode"), prev = document.getElementById("embprev"), msg = document.getElementById("embmsg");
    if (!sel || !code) return;
    var site = "https://homecostpal.com";
    function snip() {
      var o = sel.options[sel.selectedIndex], id = o.value;
      code.value = '<iframe src="' + site + '/embed/' + id + '/" title="' + o.getAttribute("data-name") + ' cost calculator by HomeCostPal" data-hcp-embed loading="lazy" style="width:100%;max-width:820px;height:1150px;border:0"></iframe>\n<p style="font-size:13px;margin:4px 0 0">Calculator by <a href="' + site + '/' + o.getAttribute("data-slug") + '/" rel="nofollow">HomeCostPal</a></p>\n<script async src="' + site + '/embed.js"></' + 'script>';
      if (prev) prev.src = "/embed/" + id + "/";
      if (msg) msg.textContent = "";
    }
    var want = (location.search.match(/[?&]tool=([a-z]+)/) || [])[1];
    if (want) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === want) { sel.selectedIndex = i; snip(); }
    sel.addEventListener("change", snip);
    code.addEventListener("focus", function () { code.select(); });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-copyembed]")) return;
      code.select();
      var done = function () { if (msg) msg.textContent = "Copied. Paste it into an HTML block on your page."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.value).then(done, function () { try { document.execCommand("copy"); done(); } catch (x) {} });
      else { try { document.execCommand("copy"); done(); } catch (x) {} }
    });
    // auto-height for the preview, same as embed.js on partner sites
    window.addEventListener("message", function (e) { if (e.origin !== location.origin || !e.data || !e.data.hcpEmbed || !prev || e.source !== prev.contentWindow) return; prev.style.height = Math.min(4000, Math.max(300, +e.data.height || 0)) + "px"; });
  }

  function init() {
    embedPicker();
    if (state.zip) $$(".zipin").forEach(function (i) { i.value = state.zip; });
    badge(); renderSaved(); updateAll();
    if (state.zip) loadZip().then(function () { if (Z.zip[state.zip] === undefined) { state.zip = null; return; } pill(); updateAll(); }, function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
