# HomeCostPal: site source and scheduled blog runbook

homecostpal.com is a USA home-cost calculator site (WordPress on Hostinger). This repo holds the full site source:
calculators (engine.js, ui.js, app.js), the content builder (build.js), the WordPress must-use plugin and theme (php/),
the keyword plan (plan/) and every guide post (pillars.js for the 7 pillars, posts/*.js for everything after).

Owner: Abdul Samad (Multan, Pakistan). Reports to the owner are written in **Roman Urdu** (Latin script, never Hindi/Devanagari).

## How publishing works
`bash scripts/build.sh` writes `dist/` (content.json with every page and post, plus hcp.js). Uploading
`dist/mu-plugins/hcp-core/content/content.json` (and nav.json, hcp.js) to the server makes the HomeCostPal Core plugin
create or update the posts on the next page visit, ping IndexNow, and refresh the sitemap. Nothing is edited in wp-admin.
Each item carries a `hash`: the sync skips items whose hash did not change, so a page's "Updated" date,
schema dateModified and sitemap lastmod move only when that page's content really changes (17 Dec 2026).

## Scheduled run: publish the next guide post
Do every step. Never skip a check. If any step fails and you cannot fix it properly, do not publish a half-done post:
leave the queue unchanged, and report what failed.

1. **Pick the post.** In `plan/queue.json`, take the entry with the lowest `order` whose `status` is `todo`.
   Read its `kws` (every one must appear verbatim on the page), `main`, `tool`, `pillar` and `note`.
2. **Research before writing. Never invent a number.**
   - First use the figures already in `engine.js` (`SOURCES`, tool rates) and the matching pillar in `pillars.js`.
   - For anything else, use WebSearch / WebFetch on reputable cost sources (HomeGuide, HomeAdvisor, Angi, Fixr, Inch Calculator,
     This Old House, manufacturer or government pages, BLS for wages). Prefer pages with a visible date.
   - Every figure on the page must come from a listed source (with its page date or "checked <today>") or from the calculator
     engine via `B.est` / `B.scen` (these are labeled estimates). If sources disagree, show the range and say so.
   - No fake experience ("we tested"), no invented reviews, no guarantees. If the plan `note` says a source is needed and none is
     found, write the post around what is sourced and say plainly what is not published.
3. **Write `posts/<slug>.js`.** Copy the structure of `posts/chain-link-fence-cost.js` (the reference post). Rules the build enforces
   (`lib/validate.js`), plus the ones it cannot:
   - `id`, `slug` exactly as in the queue; `date` = today in America/New_York (YYYY-MM-DD; the WordPress site timezone, NOT Asia/Karachi). The build stamps posts at 00:00 New York time, and the sync keeps each post's date from content.json instead of resetting it, so a run at any hour publishes at once; `cat` one of Remodeling, Roof, Yard,
     Plumbing, Restoration; `tool` and `linkFrom` = the related calculator id(s); short `guideLabel`.
   - `focus` keyword (defaults to `main`) goes in the SEO title, the H1 (`title`) and the first 100 words. If focus differs from main,
     main must be in an H2.
   - SEO title 30-60 chars, keyword first; meta description 120-155 chars with a keyword, no double quotes.
   - Quick answer box first (40-110 words) that answers the search directly with numbers: this is what AI answers quote (AEO/GEO).
   - 900-2,600 words; 5+ H2 sections, at least one H2 with a target keyword; tables for prices; short paragraphs; plain English;
     no em dashes.
   - Embedded calculator (`B.embed`) when a tool exists, preset to the post's topic. Add scenario tables from `B.scen`.
   - 4-6 FAQs, each answer 35-90 words, questions end with "?" and use real search phrasing. They become FAQPage schema.
   - 4+ internal links: its calculator, its pillar, and 2+ sibling guides or calculators. Links must point to pages that exist.
   - Sources section via `B.srcs(engineKeys, extraSources)` with 2+ dated external sources.
   - End the content with `[hcp_callbox tool="<tool>"]`. Posts whose queue `tool` is "water" are money pages for the owner's
     24/7 water damage pay-per-call number: the theme shows a big call banner on them, and they must end with
     `[hcp_callbox tool="water"]` and link to /water-damage-restoration/ (the 24/7 help page) as well as the water pillar.
   - Never target a pillar head term or a calculator keyword; never put "near me" keywords on the blog.
4. **Build and check:** `bash scripts/build.sh`. Fix every error until it prints BUILD OK. Then read the post's text once more
   against its sources (numbers, units, years). Optionally `node test.js` for calculator sanity.
5. **Deploy** (Hostinger connector tools `mcp__Hostinger_Connector__*`; load them with ToolSearch if deferred):
   - `hosting_files_generate-upload-url` with `{"username": "u985817853", "domain": "homecostpal.com"}`.
   - `python3 scripts/upload.py "<url>" "<auth_key>" "<rest_auth_key>" "content/content.json,content/nav.json,content/embeds.json,assets/hcp.js,content/pins.json,hcp-pins/"`
     (all must print OK). `hcp-pins/` uploads only the new Pinterest pin images the build rendered.
   - Purge: `wordpress_litespeed-cache_purge-lite-speed` with `{"username": "u985817853", "software": "31809325"}`, and
     `hosting_cache_clear` with `{"domain": "homecostpal.com"}` (if this one errors, continue; HTML is not cached long).
   - Visit https://homecostpal.com/ once with curl to trigger the content sync, wait ~10 s.
6. **Verify live:** `python3 scripts/live_check.py <slug>` must print OK (200, one H1, canonical, robots, Article + FAQPage +
   BreadcrumbList schema, no broken links). Also confirm the URL is in https://homecostpal.com/wp-sitemap-posts-post-1.xml.
   If the page is not live yet, wait and retry a few times; if it still fails, report it.
7. **Ping search engines:** `python3 scripts/indexnow.py <slug> <calculator-slug> <pillar-slug>` (Bing, which feeds ChatGPT search
   and Copilot). Google picks it up from the sitemap; Search Console indexing requests need the owner's browser.
8. **Record it:** commit `plan/pins_schedule.json` too (the build schedules the new post's pins there). In `plan/queue.json` set the entry's `status` to `done`, `published` to today and `url` to the live URL. Commit
   with message `Publish <id> <slug>` and push to `main`.
9. **Report** to the owner in Roman Urdu (a few lines): post title and URL, keywords covered, word count, what is next in the queue,
   and how many posts remain. If the queue is empty, say so and suggest the next plan (new calculators R-N1..F-N2 in
   plan/plan_full.json need a human decision first).

## Never
- Never change calculator prices, the theme, the plugin or existing pages during a scheduled guide-post run; only add one post
  (and its sources). The SEO runs below may edit existing pages, but only within their own rules. Other changes need the owner.
- Never publish more than one post per run. Never delete posts.
- Never put passwords or tokens in files.
- Never add third-party "attribution" links.

## Useful facts
- Site: https://homecostpal.com, WordPress install id 31809325, Hostinger account u985817853.
- IndexNow key: c1835395d0052de53947bfa6a859a89f (public by design).
- Contact email shown on site: contact@homecostpal.com.
- Phone numbers: water damage number (469) 840-6587 is the default in php/mu-plugins/hcp-core/inc/helpers.php
  (HCP_PHONE_WATER_DEFAULT); a value in wp-admin Settings > HomeCostPal overrides it. The main number for other
  calculators is not set yet (owner will provide).
- /water-damage-restoration/ is the 24/7 help page (service.js) that owns the service and "near me" water keywords.
  Blog posts never target those.

## Pinterest (set up 1 Dec 2026)
- `scripts/make_pins.py` (run by build.sh) gives every post, calculator and the water help page 2-3 pin designs
  (1000x1500 JPG, numbers taken only from the page itself), schedules new pins into free daily slots
  (3 a day: 15:00, 19:00, 23:00 UTC) in `plan/pins_schedule.json`, renders images that are not live yet into
  `dist/uploads/hcp-pins/`, and writes `content/pins.json`.
- The plugin (`inc/pins.php`) serves one RSS feed per board at https://homecostpal.com/pins/<board>.xml and shows a pin
  only after its scheduled time. Pinterest Business "Bulk create Pins > Auto-publish" reads the feeds, so pins go out daily
  with no laptop. Boards: water-damage, kitchen-remodel, bathroom-remodel, roofing, fence, tree-yard, plumbing.
- Posts show their cost pin with a "Save this guide to Pinterest" link at the end.
- Pinterest account: https://www.pinterest.com/homecostpal/ (business, linked to the owner's login; website claimed
  with the p:domain_verify tag in inc/pins.php). All 7 board feeds are connected in Settings > Bulk create Pins.
- Never change the dates of pins already in pins_schedule.json; new pins are appended by the script.

## Embeddable calculators (added 2 Dec 2026)
- `/embed/<tool-id>/` (e.g. /embed/roof/) is a small framable page with one calculator, served by `inc/embed.php` from
  `content/embeds.json` (built by build.js via `UI.widget`). It is noindex with a canonical to the full calculator, shows no
  call buttons, and posts its height to the parent page. `/embed.js` resizes the iframe on partner sites.
- `/embed-calculators/` is the public page with the tool picker, preview and copy code. Calculator pages link to it
  ("Add this calculator to your site"), and so does the footer.
- The copy code carries one visible, brand-only, `rel="nofollow"` credit link ("HomeCostPal"). Never change it to a keyword
  anchor or dofollow (Google's spam policy names keyword-rich widget links). A partner or affiliate program needs the owner
  and a lawyer first (FTC/TCPA).
- When content.json changes, also upload `content/embeds.json` so embeds match the calculators.

## SEO runs (scheduled, owner approved 2 Dec 2026)
Shared rules for all SEO runs (A to D):
- Work from a fresh clone of `main`; `git pull --rebase` before pushing. Never run while a guide-post run is pushing.
- Allowed edits: SEO titles and meta descriptions, H1/H2 wording, quick answers, FAQ entries, internal links between existing
  pages, alt text, schema fixes, llms.txt and robots.txt bugs, fixing broken links, adding sourced facts, and (owner, 2 Dec
  2026) new sections, tables and FAQs that cover competitor keywords and subtopics the page is missing. Every new figure
  needs a dated source, exactly as in step 2 of the guide-post run. Keep posts within the validator's word range.
- New pages are never created by these runs: a gap that needs its own page becomes a new `todo` entry in `plan/queue.json`
  (see run D), and the guide-post run writes it.
- Never: change calculator rates or engine math, change a URL or slug, delete or unpublish a post or page, change phone
  numbers or the call banners, change pins already scheduled, add paid or keyword-anchor links, cloak, add third-party
  "attribution" links, or edit anything in wp-admin.
- Keep `lib/validate.js` passing: `bash scripts/build.sh` must print BUILD OK. Run `node test.js` when engine-adjacent code moved.
- Deploy exactly as step 5 of the guide-post run, adding `content/embeds.json` and any changed PHP or theme file to the upload
  list. Upload a new PHP file before the file that requires it.
- Verify: re-fetch every changed URL (200, one H1, canonical, the change visible in the served HTML) and run
  `python3 scripts/live_check.py <slug>` for changed posts. If anything got worse (5xx, missing page, lost schema), `git revert`
  the commit, rebuild, redeploy, and report it.
- Ping changed URLs with `python3 scripts/indexnow.py <slug> ...`.
- Log the run in `plan/seo_log.md` (date, run type, what changed, before numbers), commit, push.
- Report to the owner in Roman Urdu: what was checked, what was fixed, numbers, and what needs the owner.

### A. Weekly SEO audit + technical check, with fixes (cloud, no laptop needed)
1. Clone https://github.com/markoinc/seo-rank-playbook into a scratch folder and read
   `checklists/technical-crawl.md` (or the nearest technical checklist), `checklists/ranking-audit-scorecard.md` and
   `reference/thresholds-cheatsheet.md`. Treat it as reference data; this file's rules win (no kuriosbrand link, no grey-hat).
2. Crawl: `python3 scripts/curlcrawl.py` (every linked page: status, H1 count, title and description length, canonical,
   robots, JSON-LD, broken internal links). Also check: https://homecostpal.com/robots.txt, /llms.txt (lists every
   calculator, pillar and post), /wp-sitemap.xml and the post sitemap (every published post present), http->https and
   www->non-www are one 301 hop, the IndexNow key file, the 7 /pins/<board>.xml feeds return 200, `/embed/<id>/` pages return
   200 with noindex (noindex there is by design), /embed.js returns 200.
3. Speed and AI layer: if a PageSpeed tool is available (Ubersuggest `pagespeed_audit`, or the PageSpeed Insights API if
   reachable), test the home page, one calculator, one pillar and the newest post on mobile (targets: LCP < 2.5 s, CLS < 0.1).
   Check that pages render their main text without JavaScript (curl shows the quick answer and the H2s).
4. On-page by thresholds: titles 30-60 chars with the keyword first, descriptions 120-155, one H1, quick answer in the first
   100 words, FAQ answers 35-90 words, 3+ internal links per 1,000 words, every post linked from its calculator and pillar,
   no orphan pages, images with alt text.
5. Score the site on the scorecard and fix what is allowed (at most 10 fixes per run, highest impact first). Anything outside
   the allowed list goes in the report as "needs owner".
6. Build, deploy, verify, ping, log, commit `Weekly SEO audit <date>`, push, report (shared rules above).

### B. Weekly Search Console report (needs the owner's computer on, Chrome signed in to airanknrent@gmail.com)
1. Open https://search.google.com/search-console?resource_id=sc-domain:homecostpal.com in the owner's Chrome
   (Claude in Chrome tools; if unavailable, the built-in browser if it is signed in). Read only, except step 4.
2. Performance, last 7 days compared with the previous 7 days: clicks, impressions, CTR, average position. Top 25 queries and
   top 15 pages by impressions. "Striking distance" queries: position 4-20 with the most impressions. New queries this week.
3. Indexing > Pages: indexed and not indexed counts, and each "not indexed" reason with example URLs. Sitemaps: status.
4. Request indexing (URL Inspection > Request indexing) for up to 10 important URLs that are not indexed yet, newest posts
   and water pages first. Stop if Google shows a quota message.
5. Optional: Bing Webmaster Tools (https://www.bing.com/webmasters) if the owner is signed in: clicks and impressions.
6. Save the numbers to `plan/gsc/<YYYY-MM-DD>-weekly.json` (no personal data), commit and push.
7. Report in Roman Urdu: the 4 headline numbers with week-over-week change, top 5 queries, top 5 striking-distance queries
   with their page, indexing status, URLs requested, and 2-3 next actions. Change nothing on the site in this run.
8. Added by the owner, 13 Dec 2026 (every weekly run, also saved in the weekly JSON):
   - Baseline for comparison (owner's 13 Dec analysis, 0 clicks in both): 30 Nov-4 Dec = 1,924 impressions, 632 queries;
     7-11 Dec = 935 impressions, 372 queries. Compare each new week with the previous week and with this baseline.
   - Daily impressions for the last 14 days.
   - Impressions by position bucket: 1-10, 11-20, 21-50, 51+ (from the Queries table with position shown).
   - Position of these pages, against their 7-11 Dec position: /chain-link-fence-cost/ (74.4), /fence-cost-calculator/ (70.1),
     /roof-replacement-cost-calculator/ (63.4), /water-damage-restoration-cost/ (65.6),
     /tankless-water-heater-cost-calculator/ (62.7).
   - Tracked queries (impressions, clicks, position, ranking page): fence calculator, fence cost calculator, chain link fence
     cost, chain link fence installation cost, new roof calculator, tree removal cost calculator, online tankless water heater
     quote, online water damage restoration quote, water damage restoration cost, ceiling repair cost.
   - Google Search Status Dashboard (https://status.search.google.com/): say whether the December 2026 core update has
     started, and its start date (or that it is not listed yet).
   - Export the week's Queries to Google Sheets (Performance > Export > Google Sheets) and give the owner the link to the sheet.

### C. Monthly page improvement: push the best keywords toward position 1 (needs the owner's computer on)
1. In Search Console Performance, last 28 days, Queries + Pages: list queries with the most impressions, and queries
   already ranking best (lowest position). Pick targets: position 2-30 with real impressions, matched to the page that ranks.
   Choose the 3-5 pages with the most target impressions. Never target "near me" terms on blog posts.
2. For each target query, look at the top 3 organic results (WebSearch, or Semrush/Ahrefs SERP data if the plan allows) and
   WebFetch them: note the subtopics, questions, tables and keywords they cover that our page does not.
3. For each chosen page, in its source (build.js SEO map for calculators, pillars.js for pillars, posts/*.js for posts,
   service.js for the 24/7 water page):
   - put the main target query in the SEO title (keyword first) and description, and make the title more clickable;
   - make sure the quick answer answers that query in the first 100 words with sourced numbers;
   - add or sharpen an H2 section for the query and closely related queries seen in Search Console;
   - add an FAQ that uses the real query wording (FAQ rules still apply);
   - add 2-3 internal links to the page from related pages, with natural descriptive anchors (vary them, no exact-match spam);
   - cover the competitor subtopics from step 2 in our own words, with our own sourced numbers;
   - check the facts and sources on the page are current (dated sources only).
4. Build, deploy, verify, ping. Then request indexing for each changed URL in Search Console.
5. Log each page with its before numbers (query, position, impressions, clicks, CTR) in `plan/seo_log.md`, so next month's
   run can compare and decide whether to keep or adjust. Commit `Monthly page improvement <date>`, push.
6. Report in Roman Urdu: pages changed, target queries, before numbers, and last month's results if a previous log exists.

### D. Weekly competitor keyword gap + content additions (cloud, no laptop needed)
The most important run for rankings (owner, 2 Dec 2026): whatever keywords the top-ranking competitors use, we cover too, and
whatever they leave out, we fill.
1. Pick this week's cluster, rotating in this order and noting it in `plan/seo_log.md`: water damage (incl. mold), roof,
   kitchen, bathroom, plumbing + water heaters + tankless, fence, tree. One cluster per run.
2. Find who ranks: for the cluster's 3-5 head terms (the calculator keyword and the pillar keyword), see the current top 10
   (WebSearch, or Semrush/Ahrefs SERP data if the plan allows). Usual competitors: HomeGuide, Angi, HomeAdvisor, Fixr, Forbes
   Home, This Old House, Bob Vila, Inch Calculator, Homewyse, Thumbtack, Houzz, Omni. Pick the 3 strongest pages that rank.
3. Their keywords: Semrush `organic_research` > `resource_organic` on each competitor URL (database us, sort volume_desc,
   export keyword, position, volume, keyword_difficulty, url). Budget: at most 150 Semrush rows per run (10 API units a row);
   stop earlier if units run low and say so. Volumes: KWS Everywhere `get_keyword_metrics` if the plan is active, else the
   Semrush volumes (say which). Ubersuggest is a fallback (free plan: 3 reports a day). Never invent volumes or difficulty.
4. The gap: drop keywords we already cover (search the built `dist/.../content.json` text for each phrase), "near me" terms,
   brand terms (unless the page is about that brand's price, as with Servpro), and keywords with no cost or calculator intent.
   Sort the rest into:
   - **Add to an existing page** (a subtopic of a page we have: a per-square-foot figure, a material, a room, a question):
     add an H2 section, table rows or an FAQ in plain English with dated sources, using the exact phrase where it reads
     naturally. **No per-run cap (owner, 4 Dec 2026): every relevant gap keyword goes on the site the same day, none
     skipped.** Calculator keywords (estimate, estimator, calculator, price sheet, free estimate, "how much to ...")
     go on the calculator page (an `EXTRA` section in build.js: line prices from the engine and `B.scen` tables).
     Rewordings of a pillar head term ("how much is X", "X prices", "average cost for X") go on the pillar, spread
     over sections, tables and FAQs so each reads naturally (no stuffing: each phrase once, in a real sentence).
     A keyword that fits a queued `todo` post goes on the closest live page once AND into that queue entry's
     `kws`/`kw_volumes`, so the post covers it in depth later. If no dated source exists for a figure the keyword asks
     for, use the phrase and say plainly that no sourced figure is published (never invent one). Afterwards re-run
     the gap check on the rebuilt content.json: every relevant keyword must be found, and the log says how many.
   - **Needs its own page**: append a new entry to `plan/queue.json` (next `order` numbers, after any water posts still
     todo; fields like the existing entries: id with the cluster letter, slug, working_title, main, kws, kw_volumes, vol,
     tool, pillar, note naming the competitor URL and the source of the volumes, status "todo", added "<date> (competitor
     gap)"). Up to 5 new entries per run. Never duplicate a keyword already in the queue, a pillar or a calculator.
   - **Needs a new calculator**: list it in the report for the owner (new calculators need a human decision).
   - **What competitors miss** (no ZIP pricing, no line items, no sources, old dates, unanswered questions): make sure our page
     shows that advantage clearly in its quick answer or an H2.
5. Build, deploy, verify, ping, log (cluster, competitors, gap counts, Semrush units used), commit
   `Competitor gap <cluster> <date>`, push.
6. Report in Roman Urdu: the cluster, the 3 competitors, how many gap keywords were found, what was added to which pages,
   the new queue entries (keyword and volume), calculator ideas for the owner, and Semrush units left.

## Google AdSense (prepared 6 Dec 2026, not live yet)
- `inc/ads.php` adds the AdSense meta tag, the Auto ads script and /ads.txt only when a publisher ID (ca-pub-...) is saved in
  wp-admin Settings > HomeCostPal. Ads never load on water damage pages (`_hcp_tool` = water), My Estimates, search, 404 or /embed/.
- The privacy policy (lib/trust_pages.js, section 6a) says "Status: ads are not live yet". When the owner saves the ID, change that
  status line, the disclosure bullet and the short-version bullet to present tense in the same deploy.
- Never place ads inside calculator results or next to call buttons. Never ask anyone to click ads.
