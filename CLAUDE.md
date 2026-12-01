# HomeCostPal: site source and scheduled blog runbook

homecostpal.com is a USA home-cost calculator site (WordPress on Hostinger). This repo holds the full site source:
calculators (engine.js, ui.js, app.js), the content builder (build.js), the WordPress must-use plugin and theme (php/),
the keyword plan (plan/) and every guide post (pillars.js for the 7 pillars, posts/*.js for everything after).

Owner: Abdul Samad (Multan, Pakistan). Reports to the owner are written in **Roman Urdu** (Latin script, never Hindi/Devanagari).

## How publishing works
`bash scripts/build.sh` writes `dist/` (content.json with every page and post, plus hcp.js). Uploading
`dist/mu-plugins/hcp-core/content/content.json` (and nav.json, hcp.js) to the server makes the HomeCostPal Core plugin
create or update the posts on the next page visit, ping IndexNow, and refresh the sitemap. Nothing is edited in wp-admin.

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
   - `python3 scripts/upload.py "<url>" "<auth_key>" "<rest_auth_key>" "content/content.json,content/nav.json,assets/hcp.js,content/pins.json,hcp-pins/"`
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
- Never change calculator prices, the theme, the plugin or existing pages during a scheduled run; only add one post (and its
  sources). Other changes need the owner.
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
