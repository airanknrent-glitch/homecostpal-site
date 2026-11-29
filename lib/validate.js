/* Strict on-page SEO / AEO checks for scheduled guide posts. The build fails on any error. */
module.exports = function ({ POST_OUT, QUEUE, items, E }) {
  const errs = [];
  const visible = h => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<form[\s\S]*?<\/form>/g, " ").replace(/<[^>]+>/g, " ").replace(/\[hcp_[^\]]*\]/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ").trim();
  const words = t => t.split(/\s+/).filter(w => /[A-Za-z0-9$]/.test(w));
  const lc = s => s.toLowerCase();
  const slugs = new Set(items.map(i => "/" + (i.slug === "home" ? "" : i.slug + "/")).concat(["/"]));
  const pillarHeads = ["kitchen remodel cost", "bathroom remodel cost", "cost for roof replacement", "tree removal cost", "fence installation cost", "mold remediation cost", "water damage restoration cost", "water heater replacement cost", "how long does a roof last"];
  const mains = {};

  POST_OUT.forEach(({ p, o }) => {
    const E2 = m => errs.push(p.slug + ": " + m);
    const q = QUEUE.find(x => x.slug === p.slug);
    if (!q) return E2("slug is not in plan/queue.json");
    if (p.id !== q.id) E2("id " + p.id + " does not match queue id " + q.id);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || "")) E2("date must be YYYY-MM-DD");
    // every planned keyword is covered
    const kws = q.kws.map(lc);
    const html = o.content, text = lc(visible(html)), all = text + " " + lc(o.faq.map(f => f[0] + " " + f[1]).join(" "));
    kws.forEach(k => { if (!all.includes(k)) E2('keyword missing verbatim: "' + k + '"'); });
    if (kws.some(k => k.includes("near me"))) E2("near me keyword on the blog");
    const main = lc(q.main);
    // focus: the keyword used in title, H1 and first 100 words. Defaults to the plan's main keyword; may be another planned keyword
    // when the main one reads badly in a title, but then the main keyword must appear in an H2.
    const focus = lc(p.focus || q.main);
    if (!kws.includes(focus)) E2("focus keyword must be one of the planned keywords");
    if (focus !== main && !(html.match(/<h2[^>]*>[^<]*<\/h2>/g) || []).some(h => lc(h).includes(main))) E2("main keyword must appear in an H2 when focus differs");
    if (mains[main]) E2("main keyword already used by " + mains[main]); mains[main] = p.slug;
    if (pillarHeads.includes(main)) E2("main keyword is a pillar head term (cannibalization)");
    // title, H1, description
    const st = o.seo.title, sd = o.seo.desc;
    if (st.length < 30 || st.length > 60) E2("SEO title must be 30-60 chars, is " + st.length);
    if (sd.length < 120 || sd.length > 155) E2("meta description must be 120-155 chars, is " + sd.length);
    if (!lc(st).includes(focus)) E2("focus keyword not in SEO title");
    if (!lc(p.title).includes(focus)) E2("focus keyword not in H1");
    if (!kws.some(k => lc(sd).includes(k))) E2("description has no target keyword");
    if (/<h1[\s>]/i.test(html)) E2("content must not contain an H1 (the theme prints it)");
    // answer first
    const qa = (html.match(/<div class="quick">([\s\S]*?)<\/div>/) || [])[1];
    if (!qa) E2("missing quick answer box"); else { const n = words(visible(qa)).length; if (n < 40 || n > 110) E2("quick answer must be 40-110 words, is " + n); }
    const first100 = words(text).slice(0, 110).join(" ");
    if (!first100.includes(focus)) E2("focus keyword not in the first 100 words");
    // length and structure
    const wc = words(visible(html)).length;
    if (wc < 900 || wc > 2600) E2("word count must be 900-2600, is " + wc);
    const h2 = (html.match(/<h2[\s>]/g) || []).length;
    if (h2 < 5) E2("needs at least 5 H2 sections, has " + h2);
    if (!h2 || !(html.match(/<h2[^>]*>[^<]*<\/h2>/g) || []).some(h => kws.some(k => lc(h).includes(k)) || lc(h).includes(main.split(" ").slice(-2).join(" ")))) E2("no H2 mentions a target keyword");
    // FAQ
    if (o.faq.length < 4 || o.faq.length > 6) E2("FAQ must have 4-6 questions");
    o.faq.forEach(f => { const n = words(f[1]).length; if (n < 35 || n > 90) E2('FAQ answer 35-90 words, "' + f[0] + '" has ' + n); if (!/\?$/.test(f[0])) E2('FAQ question must end with ?: "' + f[0] + '"'); });
    // links
    const internal = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map(x => x[1]);
    const uniq = [...new Set(internal)].filter(u => u !== "/methodology/");
    if (uniq.length < 4) E2("needs 4+ distinct internal links, has " + uniq.length);
    internal.forEach(u => { if (!slugs.has(u)) E2("internal link to a page that does not exist: " + u); });
    if (q.pillar && !internal.includes("/" + q.pillar + "/")) E2("must link to its pillar /" + q.pillar + "/");
    if (q.tool === "water" && !internal.includes("/water-damage-restoration/")) E2("water posts must link to /water-damage-restoration/");
    if (q.tool === "water" && !/\[hcp_callbox tool="water"\]/.test(html)) E2('water posts must end with [hcp_callbox tool="water"]');
    const tool = q.tool && E.TOOLS.find(t => t.id === q.tool);
    if (tool && !internal.includes("/" + tool.slug + "/")) E2("must link to its calculator /" + tool.slug + "/");
    const ext = [...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map(x => x[1]).filter(u => !/bea\.gov|bls\.gov/.test(u));
    if (ext.length < 2) E2("needs 2+ dated external sources (besides BEA/BLS)");
    if (!/id="sources"/.test(html)) E2("missing Sources section");
    // honesty and style
    if (/\b(we tested|our team visited|guaranteed|#1|best in the (us|nation))\b/i.test(text)) E2("unverifiable claim wording");
    if (/lorem|todo|tbd|xxx/i.test(text)) E2("placeholder text left in");
    if (/[—]/.test(html)) E2("use plain punctuation, no em dashes");
    console.log("post ok?".padEnd(9), p.slug.padEnd(42), wc + " words", "t" + st.length, "d" + sd.length, "kws " + kws.length);
  });
  if (errs.length) { console.error("\nPOST CHECK FAILED:\n- " + errs.join("\n- ")); process.exit(1); }
};
