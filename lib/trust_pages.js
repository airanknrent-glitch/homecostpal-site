/* Trust and legal pages: About, Contact, Privacy Policy, Terms of Use, Disclaimer.
   Facts here must stay true to how the site actually works (checked 6 Dec 2026):
   no analytics, no ad scripts, no cookies for visitors, no third-party scripts or fonts,
   calculators store ZIP and saved estimates in localStorage only, comments are closed,
   phone numbers route to independent providers through a call-routing partner. */
module.exports = function ({ simple, CONTACT, E, SITE }) {
  const EFFECTIVE = "6 December 2026";
  const tools = E.TOOLS.filter(t => !t.info);
  const toolLinks = tools.map(t => `<a href="/${t.slug}/">${t.name.toLowerCase()}</a>`).join(", ");
  const box = (title, body) => `<div class="card" style="margin:18px 0;padding:16px 18px"><p><b>${title}</b></p>${body}</div>`;
  const toc = items => `<nav aria-label="On this page"><p><b>On this page</b></p><ol class="list">${items.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ol></nav>`;
  const h = (id, t) => `<h2 class="h3" id="${id}">${t}</h2>`;

  /* ---------------- About ---------------- */
  simple("about", "about", "About HomeCostPal",
    { title: "About HomeCostPal: Free Home Cost Calculators | HomeCostPal", desc: "Who runs HomeCostPal, why we build free home cost calculators for U.S. homeowners, where our prices come from and how the site is funded." },
    `<section class="card prose">
<p>HomeCostPal is an independent website that helps U.S. homeowners answer one question before they call a contractor: <b>what should this project cost where I live?</b> We build free cost calculators and plain-English guides for common home projects, from a kitchen remodel to an emergency water damage cleanup. Every estimate shows its line items, adjusts labor and materials for your ZIP code, and lists the source and date behind each price.</p>
${box("HomeCostPal at a glance", `<ul class="list"><li><b>What we publish:</b> ${tools.length} free cost calculators, cost guides and an annual <a href="/home-cost-index/">home project cost index</a>.</li><li><b>Coverage:</b> the United States, with local pricing for 33,642 ZIP codes.</li><li><b>Data:</b> published cost guides plus public data from the U.S. Bureau of Labor Statistics, the U.S. Bureau of Economic Analysis and the U.S. Census Bureau.</li><li><b>Cost to you:</b> nothing. No account, no sign-up form, no email required.</li><li><b>Founded:</b> 2026.</li></ul>`)}
${h("why", "Why we built HomeCostPal")}
<p>Most cost pages give one national average, hide the math and never say where the number came from. That is not much help when a roofer quotes you $14,000 and you have no idea whether that is fair for your town. We wanted a tool that works the way a careful estimator thinks: break the job into its parts, price each part from real published data, adjust for local wages, and show the low, likely and high cost side by side.</p>
<p>So that is what we built. You can see every line, change the inputs, save estimates to compare, and take the breakdown with you when you collect written quotes.</p>
${h("what", "What you will find here")}
<ul class="list"><li><b>Cost calculators:</b> ${toolLinks}. Each one updates as you change options and lists its sources at the bottom of the page.</li><li><b>Cost guides:</b> in-depth <a href="/guides/">guides</a> that explain what drives a price, what questions to ask a contractor and when a repair makes more sense than a replacement.</li><li><b>Local pricing:</b> enter a ZIP code and labor and materials are scaled with federal wage and price data. Our <a href="/methodology/">methodology page</a> explains every step.</li><li><b>Saved estimates:</b> keep estimates in <a href="/my-estimates/">My Estimates</a> to add up a whole project. They stay in your own browser.</li><li><b>Free calculators for other websites:</b> bloggers and local businesses can <a href="/embed-calculators/">embed our calculators</a> at no cost.</li></ul>
${h("who", "Who runs HomeCostPal")}
<p>HomeCostPal was founded in 2026 by Abdul Samad, who works in research, search marketing and lead generation for U.S. home-service businesses. The site is run by a small independent team. Calculators, data updates and guides are produced and checked by the HomeCostPal Research team, which is responsible for every page we publish.</p>
<p>We are a publisher, not a contractor. We do not perform repairs, remodels, roofing, restoration or any other home project, and we are not an insurance company, lender or law firm.</p>
${h("standards", "Our standards")}
<ul class="list"><li><b>Sources first.</b> Every price comes from a named source with the date we checked it. We do not invent numbers. When sources disagree, we show the full range.</li><li><b>Estimates, clearly labeled.</b> A calculator result is an estimate for planning, never a quote. We say so on every tool.</li><li><b>Regular updates.</b> We review prices every quarter, regional price levels every December and wage data every May.</li><li><b>Corrections.</b> If something is wrong, we fix it and note the change. See our <a href="/editorial-policy/">editorial policy</a>.</li><li><b>Honest about tools.</b> We use software, including AI writing assistants, to help draft and check pages. A person checks every figure against its source before it goes live.</li></ul>
${h("money", "How HomeCostPal is funded")}
<p>The site is free because some pages show a phone number. When you call it, a call-routing partner connects you with an independent local service provider, and we may be paid for that call. We may also show labeled advertising in the future. Money never changes an estimate, a source or what we write: every visitor gets the same math from the same data. The details are in our <a href="/disclosure/">advertising and referral disclosure</a> and our <a href="/disclaimer/">disclaimer</a>.</p>
${h("find", "Find us elsewhere")}
<p>We share cost tips and new guides on <a href="https://www.pinterest.com/homecostpal/" rel="me">Pinterest</a>, <a href="https://www.youtube.com/@homecostpal" rel="me">YouTube</a>, <a href="https://bsky.app/profile/homecostpal.com" rel="me">Bluesky</a> and <a href="https://medium.com/homecostpal" rel="me">Medium</a>. Our company profile is on <a href="https://www.crunchbase.com/organization/homecostpal" rel="me">Crunchbase</a>.</p>
${h("contact", "Get in touch")}
<p>Questions, corrections, data partnerships or press: email <a href="mailto:${CONTACT}">${CONTACT}</a> or use our <a href="/contact/">contact page</a>. We read every message.</p>
</section>`,
    { lede: "Free, transparent home cost calculators for U.S. homeowners, with a dated source for every price.", type: "AboutPage" });

  /* ---------------- Contact ---------------- */
  simple("contact", "contact", "Contact Us",
    { title: "Contact HomeCostPal: Questions and Corrections | HomeCostPal", desc: "Contact HomeCostPal by email for questions, price corrections, data, embed and press requests. We reply within two business days." },
    `<section class="card prose">
${box("Email us", `<p style="font-size:1.15em"><a href="mailto:${CONTACT}">${CONTACT}</a></p><p>We read every message and usually reply within two business days (Monday to Friday, U.S. time). Email is the only way to reach the HomeCostPal team.</p>`)}
${h("topics", "What to contact us about")}
<div class="tw"><table class="ptable lefttbl"><thead><tr><th>Topic</th><th style="text-align:left">What to include in your email</th></tr></thead><tbody>
<tr><td><b>A price or fact looks wrong</b></td><td style="text-align:left">The page link, the figure you think is wrong and, if you have one, a source or a recent written quote. Start the subject line with "Correction".</td></tr>
<tr><td><b>A calculator is not working</b></td><td style="text-align:left">The calculator, your browser and device, the ZIP code you entered and what you saw. A screenshot helps.</td></tr>
<tr><td><b>Data and research</b></td><td style="text-align:left">Questions about our <a href="/methodology/">methodology</a>, the <a href="/home-cost-index/">home cost index</a> or using our figures with credit.</td></tr>
<tr><td><b>Embedding a calculator</b></td><td style="text-align:left">Your website address and the calculator you want. Most sites can add one in minutes from our <a href="/embed-calculators/">embed page</a>.</td></tr>
<tr><td><b>Press and media</b></td><td style="text-align:left">Your outlet, your deadline and the topic. We can explain our data and provide cost figures with sources.</td></tr>
<tr><td><b>Privacy requests</b></td><td style="text-align:left">What you would like us to do, such as access or delete information. See our <a href="/privacy-policy/">privacy policy</a>.</td></tr>
<tr><td><b>Advertising or partnerships</b></td><td style="text-align:left">Your company and what you have in mind. We never sell changes to an estimate or a source.</td></tr>
</tbody></table></div>
${h("corrections", "How we handle corrections")}
<p>We check every correction we receive against the original source. If the report is right, we update the page, note the change and, where it matters, tell you what we changed. If the source still supports our figure, we will explain why. Our full process is in the <a href="/editorial-policy/">editorial policy</a>.</p>
${h("quotes", "We cannot give quotes or book contractors by email")}
<p>HomeCostPal is a publisher, not a contractor. We cannot inspect your home, give a firm price, schedule work or settle a dispute with a contractor. For a planning number, use any of our calculators. For a real price, get at least three written quotes from licensed and insured local pros and compare them line by line with your estimate.</p>
${h("emergency", "Water damage emergency right now?")}
<p>If water is actively coming in, shut off the water supply if you can do so safely, and keep away from water near outlets or appliances. If anyone is in danger, call 911. For water extraction and drying, you can call the 24/7 line on our <a href="/water-damage-restoration/">water damage help page</a>. Calls connect you with independent local service providers, not with HomeCostPal staff. Read our <a href="/disclosure/">disclosure</a>.</p>
${h("before", "Before you write")}
<p>Many answers are already on the site: how estimates work is on our <a href="/methodology/">methodology page</a>, how the site is funded is on our <a href="/disclosure/">disclosure page</a>, and what an estimate can and cannot tell you is in our <a href="/disclaimer/">disclaimer</a>.</p>
</section>`,
    { lede: "Questions, corrections or ideas? Email the HomeCostPal team. We reply within two business days.", type: "ContactPage" });

  /* ---------------- Privacy Policy ---------------- */
  simple("privacy-policy", "privacy-policy", "Privacy Policy",
    { title: "Privacy Policy: What We Collect and Why | HomeCostPal", desc: "How HomeCostPal handles data: no accounts or tracking cookies, ZIP codes kept in your browser, server logs, calls to local providers and your rights." },
    `<section class="card prose">
<p><b>Effective date:</b> ${EFFECTIVE}</p>
<p>This privacy policy explains what information HomeCostPal ("HomeCostPal", "we", "us") handles when you use homecostpal.com and any HomeCostPal calculator embedded on another website (together, the "site"), why we handle it and the choices you have. If you have a question, email <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
${box("The short version", `<ul class="list"><li>You can use every calculator without an account, a form or an email address.</li><li>The ZIP code you type and the estimates you save stay in your own browser. They are not sent to us.</li><li>We do not use analytics, advertising or tracking cookies, and we do not load third-party trackers.</li><li>Our web host keeps standard technical logs to run and protect the site.</li><li>If you call a phone number on the site, a call-routing partner and an independent local provider receive call details so they can help you.</li><li>We do not sell your personal information.</li></ul>`)}
${toc([["collect", "Information we collect"], ["device", "Information that stays on your device"], ["logs", "Server logs"], ["calls", "Phone calls to local providers"], ["email", "Email you send us"], ["cookies", "Cookies, analytics and advertising"], ["embeds", "Calculators embedded on other websites"], ["links", "Links to other websites"], ["use", "How we use information"], ["share", "When we share information"], ["retention", "How long we keep information"], ["security", "Security"], ["rights", "Your privacy rights"], ["state", "Notice for U.S. state residents"], ["children", "Children"], ["intl", "Visitors outside the United States"], ["changes", "Changes to this policy"], ["contact", "Contact us"]])}
${h("collect", "1. Information we collect")}
<p>We collect very little. We do not ask for your name, address or payment details, and the site has no user accounts, newsletter form or comment section. The information involved is described below: data kept in your browser, technical logs created when your browser requests a page, details of phone calls you choose to make, and the contents of any email you send us.</p>
${h("device", "2. Information that stays on your device")}
<p>To make the calculators work, your browser stores a few items in its local storage: the ZIP code you entered, your calculator choices and any estimates you save to <a href="/my-estimates/">My Estimates</a>. This data lives only on your device. It is not sent to HomeCostPal or to anyone else.</p>
<p>To price your ZIP code, your browser downloads our public ZIP price file and matches the ZIP code on your device. We never receive the ZIP code you typed. You can delete this data at any time by clearing the site data for homecostpal.com in your browser settings, or by removing estimates on the My Estimates page.</p>
${h("logs", "3. Server logs")}
<p>Like nearly every website, our hosting provider automatically records technical information when your browser requests a page. This can include your IP address, browser and device type, the page requested, the referring page, the date and time, and whether the request succeeded. Our server may also use a cache and security tools that process the same information to block attacks and keep the site fast. We use logs only to operate, secure and fix the site, and we do not combine them with other information to identify you.</p>
${h("calls", "4. Phone calls to local providers")}
<p>Some pages show a phone number, such as our 24/7 water damage line. If you choose to call, your call is routed by a call-routing partner to an independent local service provider in your area. To connect, route and bill the call, the partner and the provider may receive your phone number, the number you called, the date, time and length of the call, and your general area. Calls may be recorded by the routing partner or the provider for quality, training and billing purposes, and you may hear a notice about this when you call.</p>
<p>Anything you tell the provider, such as your address or details of the damage, is shared with that provider, not with HomeCostPal. Their own privacy practices apply to it. We may receive limited call records, such as the date, length and general area of a call, to confirm and get paid for the referral. We do not use those records to market to you.</p>
${h("email", "5. Email you send us")}
<p>If you email us, we receive your email address, your name if it is included, and your message. We use it only to reply, fix a problem you report or act on your request. We do not add you to a mailing list.</p>
${h("cookies", "6. Cookies, analytics and advertising")}
<p>We do not set cookies for visitors, and we do not use analytics services, advertising networks, social media pixels, session recording or any other tracking technology on the site. Our pages do not load scripts or fonts from third parties. The only cookies our software sets are login cookies for site administrators.</p>
<p>If we ever add analytics or advertising, such as Google Analytics or Google AdSense, we will update this policy before it goes live and explain what is collected and how to opt out. Third-party vendors such as Google can then use cookies to serve and measure ads, and you would be able to manage personalized ads in your Google ad settings.</p>
${h("embeds", "7. Calculators embedded on other websites")}
<p>Other websites can embed a HomeCostPal calculator. When you use an embedded calculator, your browser loads it from homecostpal.com, so our server logs the request as described above. The embedded calculator keeps your inputs in your browser and sets no cookies. The only message it sends to the host page is its own height, so the page can size the frame. The website that embeds the calculator has its own privacy policy, which covers anything that site collects.</p>
${h("links", "8. Links to other websites")}
<p>We link to our sources, such as government data and published cost guides, and to our profiles on Pinterest, YouTube, Bluesky, Medium and Crunchbase. These links are ordinary links: nothing is sent to those sites unless you click. Once you leave our site, the other site's privacy policy applies.</p>
${h("use", "9. How we use information")}
<ul class="list"><li>To provide the calculators, guides and saved estimates.</li><li>To connect your call with a local provider when you choose to call.</li><li>To answer your emails and act on correction, support and privacy requests.</li><li>To keep the site secure, prevent abuse and fix errors.</li><li>To meet legal obligations and enforce our <a href="/terms/">terms of use</a>.</li></ul>
${h("share", "10. When we share information")}
<p>We do not sell personal information, and we do not share it for cross-context behavioral advertising. We share information only:</p>
<ul class="list"><li>with service providers that run the site for us, such as our web host, under their own confidentiality and security terms;</li><li>with the call-routing partner and local provider when you choose to call a number on the site, as described in section 4;</li><li>if the law requires it, such as a valid court order, or to protect the rights, safety and property of our visitors, HomeCostPal or others;</li><li>with a buyer or successor if HomeCostPal is ever sold or merged, under the promises in this policy.</li></ul>
${h("retention", "11. How long we keep information")}
<p>Browser data stays on your device until you clear it. Server logs are kept by our host for a limited period, typically no longer than needed for security and troubleshooting. Emails are kept as long as needed to handle your request and our records, and you can ask us to delete them. Call records held by the routing partner and providers follow their own retention policies.</p>
${h("security", "12. Security")}
<p>The whole site is served over HTTPS, so pages travel encrypted between our server and your browser. We keep our software updated and limit administrator access. No website can promise perfect security, but because we collect so little, very little personal information exists for anyone to misuse.</p>
${h("rights", "13. Your privacy rights")}
<p>Depending on where you live, you may have the right to know what personal information we hold about you, to get a copy, to correct it, to delete it and to opt out of its sale or sharing. Because the calculators keep your data in your own browser, you can view and delete that data yourself at any time. For anything else, such as an email you sent us, write to <a href="mailto:${CONTACT}">${CONTACT}</a> with "Privacy request" in the subject line. We may need to confirm your request before acting on it, we will reply within the time the law requires, and we will not treat you differently for using your rights. You may also use an authorized agent where the law allows.</p>
${h("state", "14. Notice for U.S. state residents")}
<p>Residents of California and other states with consumer privacy laws, including Virginia, Colorado, Connecticut, Utah and Texas, have the rights described in section 13. In the past 12 months, the only categories of personal information involved in using the site were identifiers and internet activity (such as IP address and pages requested, in server logs) and, if you called or emailed us, contact details and call records. These came from you and your device and were used for the purposes in section 9. We have not sold personal information or shared it for cross-context behavioral advertising, and we do not knowingly collect sensitive personal information. Because we do not track visitors, there is nothing for a Global Privacy Control signal to switch off, but we will honor it if we ever add tracking.</p>
${h("children", "15. Children")}
<p>The site is meant for adults planning home projects. It is not directed to children under 13, and we do not knowingly collect personal information from children. If you believe a child has sent us personal information, email us and we will delete it.</p>
${h("intl", "16. Visitors outside the United States")}
<p>The site is built for U.S. homeowners. Our host and partners may process information on servers in the United States or in other countries. If you visit from elsewhere, your information may be processed in countries with different data protection laws than yours.</p>
${h("changes", "17. Changes to this policy")}
<p>If we change how we handle information, we will update this page and the effective date at the top before the change takes effect. Significant changes, such as adding analytics or advertising, will be described clearly at the top of this policy.</p>
${h("contact", "18. Contact us")}
<p>Questions or requests about privacy: <a href="mailto:${CONTACT}">${CONTACT}</a>. You can also read our <a href="/terms/">terms of use</a>, <a href="/disclaimer/">disclaimer</a> and <a href="/disclosure/">advertising and referral disclosure</a>.</p>
</section>`,
    { lede: "What we collect, what stays in your browser, and your choices. Written in plain English." });

  /* ---------------- Terms of Use ---------------- */
  simple("terms", "terms", "Terms of Use",
    { title: "Terms of Use: Rules for Using the Site | HomeCostPal", desc: "Terms for using HomeCostPal: estimates are not quotes, independent providers and calls, embedding our calculators, content use and limits of liability." },
    `<section class="card prose">
<p><b>Effective date:</b> ${EFFECTIVE}</p>
<p>These terms of use ("terms") are an agreement between you and HomeCostPal ("HomeCostPal", "we", "us") and govern your use of homecostpal.com, our calculators, guides and embeddable widgets, and any phone number shown on the site (together, the "site"). Please read them carefully. By using the site, you agree to these terms, our <a href="/privacy-policy/">privacy policy</a> and our <a href="/disclaimer/">disclaimer</a>. If you do not agree, please do not use the site.</p>
${toc([["about", "About the site"], ["eligibility", "Who may use the site"], ["estimates", "Estimates are not quotes"], ["advice", "No professional advice"], ["providers", "Independent service providers and phone calls"], ["emergency", "Emergencies and safety"], ["ip", "Our content and how you may use it"], ["embed", "Embedding our calculators"], ["conduct", "Acceptable use"], ["thirdparty", "Third-party links and data"], ["warranty", "Disclaimer of warranties"], ["liability", "Limitation of liability"], ["indemnity", "Indemnity"], ["changes", "Changes to the site and these terms"], ["general", "General terms"], ["contact", "Contact"]])}
${h("about", "1. About the site")}
<p>HomeCostPal publishes free cost calculators and guides that help U.S. homeowners estimate what home projects may cost. We are a publisher. We do not perform home improvement, repair, roofing, plumbing, tree, mold or water damage work, and we are not a contractor, insurer, lender, law firm or licensed adviser of any kind.</p>
${h("eligibility", "2. Who may use the site")}
<p>The site is intended for adults in the United States. You may use it for your own personal, non-commercial planning, or to research costs for clients, readers or your business, as long as you follow these terms.</p>
${h("estimates", "3. Estimates are not quotes")}
<p>Calculator results and the prices in our guides are estimates based on published price ranges and public data, adjusted for location by the method on our <a href="/methodology/">methodology page</a>. They are for planning and comparison only. They are not offers, bids, appraisals or guarantees. Actual costs depend on the condition of your home, access, local codes and permits, material choices, timing, insurance and the contractor you hire, and may be higher or lower than any estimate we show. Always get written quotes from licensed and insured professionals before you make a decision.</p>
${h("advice", "4. No professional advice")}
<p>Content on the site is general information. It is not construction, engineering, legal, insurance, tax, financial, medical or safety advice, and it does not create a professional relationship of any kind. For decisions about your home, your insurance claim or your health, consult a qualified professional who can review your situation.</p>
${h("providers", "5. Independent service providers and phone calls")}
<p>Some pages show a phone number. When you call it, a call-routing partner connects you with an independent local service provider. These providers are separate businesses. HomeCostPal does not employ, train, supervise, license, insure, endorse or guarantee them, and we do not control their prices, availability, response times or the quality of their work. We cannot promise that a provider will be available in your area at any given time.</p>
<p>Any estimate, contract, payment, warranty or dispute is between you and the provider. Before you agree to work, confirm the provider's license and insurance, ask for a written estimate and scope of work, and read the contract. We may be paid for calls, as explained in our <a href="/disclosure/">disclosure</a>. By calling, you understand that the call may be recorded by the routing partner or provider for quality and billing purposes, as described in our <a href="/privacy-policy/">privacy policy</a>.</p>
${h("emergency", "6. Emergencies and safety")}
<p>The site is not an emergency service. If there is a fire, gas leak, electrical hazard, structural collapse, medical emergency or any risk to life, leave the area and call 911 or your local emergency number first. Never enter standing water that may be in contact with electricity. Work involving electricity, gas, roofs, trees, sewage or mold can be dangerous and may require licensed professionals.</p>
${h("ip", "7. Our content and how you may use it")}
<p>The text, calculators, code, data compilations, design, logo and other materials on the site are owned by HomeCostPal or our licensors and are protected by copyright and other laws. You may:</p>
<ul class="list"><li>use the site and print or save pages for your own reference;</li><li>link to any page;</li><li>quote short passages or cite individual figures with credit to HomeCostPal and a link to the page.</li></ul>
<p>You may not copy, republish, sell or distribute substantial parts of the site, our calculators or our datasets, or present them as your own, without our written permission. Facts and figures from the sources we cite belong to those sources and remain subject to their own terms. "HomeCostPal" and our logo are our marks. Please do not use them in a way that suggests we endorse you.</p>
${h("embed", "8. Embedding our calculators")}
<p>We grant you a free, non-exclusive, revocable license to place our calculators on your website using the code from our <a href="/embed-calculators/">embed page</a>, as long as you: keep the code and the visible HomeCostPal credit link unchanged; do not alter, frame around or obscure results, sources or notices; do not present the calculator as your own quote or imply that HomeCostPal endorses your business; and do not place it on sites with illegal, deceptive or adult content. We may change, update or stop any embedded calculator, and we may revoke this license for any site at any time.</p>
${h("conduct", "9. Acceptable use")}
<p>When using the site, you agree not to:</p>
<ul class="list"><li>break any law or use the site to deceive or defraud anyone;</li><li>copy or scrape the site, calculators or data in bulk, or use automated tools in a way that burdens our servers, except for search engine indexing that follows our robots.txt file;</li><li>try to gain unauthorized access to the site or its systems, or interfere with its security or operation;</li><li>upload or send malware, spam or harmful code;</li><li>make prank, abusive or fraudulent calls to phone numbers shown on the site, or misuse them to harass providers;</li><li>misrepresent HomeCostPal estimates as quotes, or misstate our figures.</li></ul>
${h("thirdparty", "10. Third-party links and data")}
<p>We link to government data, published cost guides and other websites so you can check our figures. We do not control those sites and are not responsible for their content, accuracy, availability or practices. Third-party data can change after we check it. A link is not an endorsement.</p>
${h("warranty", "11. Disclaimer of warranties")}
<p>The site and everything on it are provided "as is" and "as available". To the fullest extent the law allows, HomeCostPal disclaims all warranties, express or implied, including warranties of accuracy, completeness, merchantability, fitness for a particular purpose and non-infringement. We work hard to keep the site accurate and available, but we do not promise that it will be error-free, uninterrupted or current at all times.</p>
${h("liability", "12. Limitation of liability")}
<p>To the fullest extent the law allows, HomeCostPal and its owners, team members and partners will not be liable for any indirect, incidental, special, consequential or punitive damages, or for lost profits, lost savings or property damage, arising from your use of, or inability to use, the site, from any estimate, or from any work, delay or conduct of a service provider you contact through the site, even if we were told such damages were possible. Our total liability for any claim related to the site will not exceed one hundred U.S. dollars (US$100). Some states do not allow certain limits, so some of these limits may not apply to you.</p>
${h("indemnity", "13. Indemnity")}
<p>You agree to defend and hold HomeCostPal harmless from claims, losses and costs, including reasonable legal fees, that arise from your misuse of the site, your breach of these terms or your violation of anyone else's rights.</p>
${h("changes", "14. Changes to the site and these terms")}
<p>We may add, change or remove calculators, guides, phone numbers and features at any time. We may also update these terms. When we do, we will post the new version here with a new effective date. Your continued use of the site after a change means you accept the updated terms.</p>
${h("general", "15. General terms")}
<p>If any part of these terms is found unenforceable, the rest stays in effect. Our failure to enforce a term is not a waiver of it. These terms, together with our privacy policy, disclaimer and disclosure, are the entire agreement between you and HomeCostPal about the site. You may not transfer your rights under these terms. We may transfer ours, for example if the site is sold.</p>
${h("contact", "16. Contact")}
<p>Questions about these terms: <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
</section>`,
    { lede: "The rules for using HomeCostPal's calculators, guides, phone numbers and embeddable widgets." });

  /* ---------------- Disclaimer ---------------- */
  simple("disclaimer", "disclaimer", "Disclaimer",
    { title: "Disclaimer: Estimates, Sources and Providers | HomeCostPal", desc: "HomeCostPal disclaimer: cost estimates are for planning, not quotes or professional advice. How we use third-party data and work with local providers." },
    `<section class="card prose">
<p><b>Effective date:</b> ${EFFECTIVE}</p>
${box("In plain words", `<p>HomeCostPal gives free cost <b>estimates</b> to help you plan and budget. An estimate is not a quote, and our content is not professional advice. Phone numbers on the site connect you with <b>independent</b> local providers, and we may be paid for those calls. Always get written quotes from licensed and insured pros before you decide.</p>`)}
${h("info", "General information only")}
<p>Everything on homecostpal.com, including calculators, guides, tables, the home cost index, videos and social posts, is provided for general information and planning. It is published in good faith, but it is not tailored to your home or your situation.</p>
${h("estimates", "Cost estimates are not quotes")}
<p>Our calculators combine published price ranges with federal wage and price data for your area, as described on our <a href="/methodology/">methodology page</a>. The result is a planning range, not a bid. Real prices can be higher or lower because of:</p>
<ul class="list"><li>the size, age, layout and hidden condition of your home;</li><li>access, site conditions, debris removal and the season;</li><li>local building codes, permits and inspections;</li><li>the materials, brands and finishes you choose;</li><li>contractor overhead, demand, availability and emergency or after-hours rates;</li><li>damage found only after work begins.</li></ul>
<p>Use our estimate to set a budget and to compare written quotes line by line. Do not treat it as the price a contractor must charge.</p>
${h("advice", "Not professional advice")}
<p>We are not contractors, engineers, inspectors, insurance agents, adjusters, lawyers, tax advisers, financial advisers or health professionals. Nothing on the site is construction, structural, legal, insurance, tax, financial, medical or safety advice. In particular:</p>
<ul class="list"><li><b>Insurance:</b> our guides explain how homeowners policies usually treat certain losses. Whether your loss is covered depends on your own policy, endorsements and state law. Ask your insurer or agent.</li><li><b>Mold, sewage and water damage:</b> these can affect health. Follow guidance from public health agencies and qualified professionals, especially if anyone in your home is pregnant, very young, elderly or has a health condition.</li><li><b>Structural, electrical, gas and roof work:</b> these can be dangerous and often require licensed pros and permits.</li></ul>
${h("data", "Third-party data and sources")}
<p>We build estimates from named third-party sources, such as published cost guides and data from the U.S. Bureau of Labor Statistics and the U.S. Bureau of Economic Analysis, and we show the date we checked each one. We do not control those sources, and their figures can change, be revised or contain errors. We review our prices on a set schedule, but the site may not reflect the latest changes at every moment. Where sources disagree, we show the range.</p>
${h("providers", "Independent service providers")}
<p>Some pages show a phone number. Calls are connected through a call-routing partner to independent local service providers. HomeCostPal does not employ, supervise, license, insure, endorse or guarantee these providers, and we are not responsible for their prices, availability, response times, workmanship or conduct. Any agreement is between you and the provider. Before work begins, check their license and insurance, get a written estimate and scope of work, and read the contract.</p>
${h("money", "Referral fees and advertising")}
<p>We may be paid when you call a phone number on the site, and we may show labeled advertising in the future. This is how the site stays free. It never changes how an estimate is calculated or which sources we use. See our full <a href="/disclosure/">advertising and referral disclosure</a>.</p>
${h("ai", "How our content is produced")}
<p>Our team uses software tools, including AI writing assistants, to help draft, format and check pages. Every figure is checked against its cited source before it is published, and the HomeCostPal Research team is responsible for every page. Videos and audio on our channels may use AI-generated voiceovers and are labeled where the platform requires it.</p>
${h("links", "External links")}
<p>Links to other websites are provided so you can check our sources or learn more. We do not control or endorse those websites and are not responsible for their content or practices.</p>
${h("errors", "Errors and corrections")}
<p>We work to keep every page accurate, but mistakes can happen. If you find one, email <a href="mailto:${CONTACT}">${CONTACT}</a> and we will check it and correct it if needed. See our <a href="/editorial-policy/">editorial policy</a>.</p>
${h("liability", "Your responsibility")}
<p>You are responsible for the decisions you make using information from the site. To the fullest extent the law allows, HomeCostPal is not liable for any loss or damage that results from relying on it. Our <a href="/terms/">terms of use</a> describe the full warranty disclaimer and limits of liability.</p>
</section>`,
    { lede: "What our estimates can and cannot tell you, and how we work with independent local providers." });
};
