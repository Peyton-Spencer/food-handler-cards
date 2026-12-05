#!/usr/bin/env python3
"""Tiny static generator. Run from the repo root:  python3 tools/generate.py
Writes plain HTML into the repo root (GitHub Pages serves main branch root).
All links are relative so the site works under /<repo>/ and on a custom domain later.
Set SITE_URL for sitemap.xml / canonical tags."""
import html, os, sys

SITE_URL = os.environ.get("SITE_URL", "https://foodhandlerguide.com").rstrip("/")
CHECKED = "Dec 5, 2026"
SITE_NAME = "Food Handler Card Rules"
# Public Cloudflare Web Analytics (RUM) site token for foodhandlerguide.com
BEACON_TOKEN = "02e2e7302e8b4b87b4a2e4eaf7ecc780"
BEACON = (
    "<script defer src='https://static.cloudflareinsights.com/beacon.min.js' "
    "data-cf-beacon='{\"token\": \"%s\"}'></script>" % BEACON_TOKEN
)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def esc(s): return html.escape(s, quote=True)

def a(url, text): return f'<a href="{esc(url)}" rel="noopener">{esc(text)}</a>'

def page(path, title, desc, body, depth):
    up = "../" * depth
    canon = f"{SITE_URL}/{path}".replace("index.html", "")
    doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{esc(canon)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canon)}">
<meta property="og:type" content="website">
<link rel="stylesheet" href="{up}style.css">
</head>
<body>
<header class="site"><div class="wrap">
<a class="brand" href="{up}index.html">{SITE_NAME}</a>
<nav><a href="{up}index.html">Home</a> <a href="{up}states/california/index.html">California</a> <a href="{up}about/index.html">About &amp; method</a></nav>
</div></header>
<main class="wrap">
{body}
</main>
<footer class="site"><div class="wrap">
<p>Independent information site. Not a government agency and not affiliated with any health department or training provider. Rules change; confirm with your local health department before you pay for anything. Data last checked {CHECKED}. <a href="{up}about/index.html">How we check</a>.</p>
<p class="foot2"><a href="{up}privacy/index.html">Privacy</a> &middot; <a href="{up}disclosure/index.html">Affiliate disclosure</a> &middot; Contact: <a href="mailto:contact@foodhandlerguide.com">contact@foodhandlerguide.com</a></p>
</div></footer>
{BEACON}
</body>
</html>
"""
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f: f.write(doc)

# ---------------------------------------------------------------- data
NY = "not verified"
STATES = [
 # state, status, deadline, valid, source links [(text,url)], note
 ("California", "Required statewide. San Diego, San Bernardino and Riverside counties run their own cards instead.", "30 days after hire", "3 years",
  [("Health & Safety Code 113948", "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113948")], "california"),
 ("Florida", "Required. Employer must have each food service employee trained and certified.", "60 days after employment", "3 years",
  [("Fla. Stat. 509.049", "https://www.flsenate.gov/Laws/Statutes/2024/509.049")], None),
 ("New Mexico", "Required with listed exemptions. NMED does not cover Bernalillo County or Albuquerque, which have their own food safety programs.", "30 calendar days from start of employment", "3 years",
  [("NMED food handler page", "https://www.env.nm.gov/foodprogram/food-handler-and-food-manager-training/"),
   ("7.6.2.8 NMAC (text via Cornell LII mirror)", "https://www.law.cornell.edu/regulations/new-mexico/N-M-Admin-Code-SS-7.6.2.8")], None),
 ("Oregon", "Required. Cards from any Oregon county are valid statewide; cards from other states are not valid.", "30 days after starting work", "3 years ($10 card per OHA)",
  [("Oregon Health Authority", "https://www.oregon.gov/oha/PH/HEALTHYENVIRONMENTS/FOODSAFETY/Pages/cert.aspx")], None),
 ("Texas", "Required for many food service employees. Courses must be DSHS-accredited or ANSI-accredited; local health jurisdictions may not require a local card or fee if you hold one.", "30 days after getting the job (per DSHS)", NY,
  [("Texas DSHS", "https://www.dshs.texas.gov/food-handlers"), ("Health & Safety Code 438.046", "https://statutes.capitol.texas.gov/Docs/HS/htm/HS.438.htm")], None),
 ("Washington", "Required: a food and beverage service worker's permit to handle unwrapped or unpackaged food.", NY, "Initial permit 2 years; renewal 3 years (5 with extra training)",
  [("RCW 69.06.010", "https://app.leg.wa.gov/rcw/default.aspx?cite=69.06.010")], None),
]
VERIFIED = {s[0] for s in STATES}
ALL_STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"]
assert len(ALL_STATES) == 50
bystate = {s[0]: s for s in STATES}

def status_table(depth):
    up = "../" * depth
    rows = []
    for st in ALL_STATES:
        if st in bystate:
            s = bystate[st]
            name = a(f"{up}states/{s[5]}/index.html", st) if s[5] else esc(st)
            src = "<br>".join(a(u, t) for t, u in s[4])
            rows.append(f'<tr><th scope="row">{name}</th><td>{esc(s[1])}</td><td>{esc(s[2])}</td><td>{esc(s[3])}</td><td>{src}</td><td>{CHECKED}</td></tr>')
        else:
            rows.append(f'<tr class="nc"><th scope="row">{esc(st)}</th><td colspan="5">not yet checked</td></tr>')
    return ('<div class="tablewrap"><table class="status"><thead><tr><th>State</th><th>What the official source says</th><th>Deadline</th><th>Card valid for</th><th>Official source</th><th>Checked</th></tr></thead><tbody>\n'
            + "\n".join(rows) + "\n</tbody></table></div>")

# ---------------------------------------------------------------- home
nver = len(STATES)
home = f"""
<h1>Do you need a food handler card, and which one counts?</h1>
<p class="lead">A food handler card (also called a food handler permit or certificate) is the short food safety course and test that many states and counties make restaurant and other food workers pass. Where you get it matters: some places only accept their own county card, and a cheap online card from the wrong provider can be worthless.</p>
<p>This site collects the rules from official sources only: state statutes, state health department pages and county health department pages. Every row below links to the source, and every claim has a check date. Anything we have not verified says <strong>not yet checked</strong>. We do not guess.</p>

<h2>Who usually needs one</h2>
<p>It depends on the state, and sometimes the county. Where a rule exists it usually covers people who prepare, store or serve food. The details (who is exempt, how many days you get after hire) are written into each jurisdiction's own rule. Examples from the sources we checked:</p>
<ul>
<li>California covers food handlers at food facilities, and exempts groups such as grocery store employees, public and private school cafeterias and certified farmers' markets ({a("https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113948", "HSC 113948(d)-(e)")}).</li>
<li>New Mexico exempts, among others, people who only handle non-TCS foods and people with a valid Certified Food Protection Manager certification ({a("https://www.env.nm.gov/foodprogram/food-handler-and-food-manager-training/", "NMED")}).</li>
<li>Oregon accepts a valid food manager certificate in place of a food handler card ({a("https://www.oregon.gov/oha/PH/HEALTHYENVIRONMENTS/FOODSAFETY/Pages/cert.aspx", "OHA")}).</li>
</ul>

<h2>State status table</h2>
<p>{nver} of 50 states checked so far: {", ".join(sorted(VERIFIED))}. The other {50-nver} say "not yet checked". We add more over time. A cell that says "not verified" means that one detail was not on the official page we read.</p>
{status_table(0)}

<h2>First full guide</h2>
<p><a href="states/california/index.html">California food handler card: state rules, the three counties with their own cards, cost and providers</a>. County by county pages for other states will follow, only when we can source them.</p>

<h2>Why trust this</h2>
<p>You should not, blindly. Open the source link, check the date, and call your health department if money or a job depends on it. See <a href="about/index.html">About &amp; method</a> for how we collect and check the data, and what we disclose.</p>
"""
page("index.html", f"{SITE_NAME}: who needs a card, which one counts, by state",
     "Official-source food handler card rules by state and county: who needs one, deadlines, validity, cost and which providers are accepted. Every row linked and dated.", home, 0)

# ---------------------------------------------------------------- about
about = f"""
<h1>About and method</h1>
<h2>What this is</h2>
<p>A small directory of food handler card rules. One person and one assistant run it as a public experiment: can a plain, accurate reference site like this earn anything? We will publish how it goes, including if the answer is no.</p>

<h2>How the data is sourced</h2>
<ul>
<li><strong>Primary sources only for rules.</strong> State statutes and regulations, state health department pages, county health department pages and county ordinances. Provider marketing pages and other directories are not used as proof of a rule.</li>
<li><strong>Every claim links to the page we read</strong>, and each row shows the date we read it ("checked {CHECKED}").</li>
<li><strong>If we could not confirm something, we say so.</strong> A cell reads "not verified" or "not yet checked" instead of a guess. We do not invent listings, prices or numbers.</li>
<li><strong>Re-checks.</strong> Rules and fees change. Each page carries its own check date. If a date is old, treat the page as stale and use the source link.</li>
<li><strong>No reviews, no ratings.</strong> We do not publish provider reviews or star ratings, and there are no testimonials on this site.</li>
</ul>

<h2>Affiliate disclosure</h2>
<p>This site has <strong>no affiliate links today</strong>. The full policy, and how links will be marked if that changes, is on the <a href="../disclosure/index.html">affiliate disclosure page</a>.</p>

<h2>Corrections</h2>
<p>If you find a rule that is out of date or wrong, we want to know, with a link to the official source you saw. Email <a href="mailto:contact@foodhandlerguide.com">contact@foodhandlerguide.com</a>.</p>

<h2>Not legal advice</h2>
<p>This is general information, not legal or compliance advice. The health department that inspects your workplace has the final say.</p>

<h2>Privacy</h2>
<p>See the <a href="../privacy/index.html">privacy page</a>.</p>
"""
page("about/index.html", f"About and method | {SITE_NAME}",
     "How this food handler card directory sources its data, what 'not yet checked' means, and its affiliate disclosure.", about, 1)

# ---------------------------------------------------------------- California
HSC = "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113948"
CDPH = "https://www.cdph.ca.gov/Programs/CEH/DFDCS/CDPH%20Document%20Library/FDB/FoodSafetyProgram/RetailFood/RetailFoodSafetyTraining.pdf"
LAC = "https://publichealth.lacounty.gov/eh/docs/business/ca-food-handler-card-en.pdf"
SD = "https://www.sandiegocounty.gov/content/sdc/deh/fhd/food/foodhandler.html"
SB = "https://ehs.sbcounty.gov/food-handlers-managers/"
SBFAQ = "https://ehs.sbcounty.gov/faq-category/food-handlers/"
SB476 = "https://www.sbcounty.gov/uploads/dph/EHS/Programs/Food/FoodFacilities/sb-476-faq.pdf"
RIV = "https://rivcoeh.org/food-handler-certification"
RIVPDF = "https://rivcoeh.org/sites/g/files/aldnop361/files/2026-04/Food-Handler-Certification.pdf"

sd_providers = [
 ("1 AAA Food Handler","8952"),("AboveTraining / StateFoodSafety.com","1020"),("EduClasses","1135"),("FoodSafePal","9176"),
 ("My FoodServiceLicense","9154"),("National Registry of Food Safety Professionals","0656"),("Responsible Training / Safeway Certifications, LLC","1042"),
 ("ServSafe / National Restaurant Association","0655"),("The Always Food Safety Company, LLC","1203"),("Trust20","9065"),("Userve","9064"),
 ("World Food Safety Organization","9129"),("360training.com, Inc. (Learn2Serve)","0975")]
sd_rows = "\n".join(f"<tr><td>{esc(n)}</td><td>{i}</td></tr>" for n, i in sd_providers)

ca = f"""
<p class="crumb"><a href="../../index.html">Home</a> / California</p>
<h1>California food handler card: who needs it, what counts, what it costs</h1>
<p class="meta">Checked {CHECKED}. Sources are official; every claim below links to one.</p>

<div class="answer">
<h2>Short answer</h2>
<ul>
<li>Most California food workers need a <strong>state food handler card within 30 days of being hired</strong>. It is valid for <strong>3 years</strong> and must come from an ANSI-accredited provider ({a(HSC, "HSC 113948(a)-(b)")}).</li>
<li><strong>Three counties do not use the state card:</strong> San Diego, San Bernardino and Riverside run their own programs. Work there and you need that county's card. Los Angeles County is <em>not</em> one of them ({a(LAC, "LA County Environmental Health, May 2025")}).</li>
<li>Your employer must pay for the training and for your time spent on it, and cannot require you to already have a card to be hired ({a(HSC, "HSC 113948(i)")}).</li>
</ul>
</div>

<h2>Who needs a card</h2>
<p>The law covers a food handler employed by a food facility, or an organized camp ({a(HSC, "HSC 113948(d)")}). The Los Angeles County guide lists servers, chefs and cooks, bartenders, and hosts who handle food, and says bussers and general managers or other supervisors may also need one. Managers who already hold a Food Protection Manager Certification do not need a separate card ({a(LAC, "LA County")}).</p>
<h3>Exempt from the state card law</h3>
<p>Per {a(HSC, "HSC 113948(e)")}, the state card requirement does not apply to employees of:</p>
<ul>
<li>certified farmers' markets, commissaries, licensed health care facilities, mobile support units, restricted food service facilities;</li>
<li>grocery stores, including convenience stores (but not separately owned food facilities inside a grocery store);</li>
<li>public and private school cafeterias;</li>
<li>pharmacy-majority retail stores and venues with snack bars where most sales are admission tickets (not sit-down restaurant areas);</li>
<li>food facilities with qualifying in-house training approved in another state, or covered by a collective bargaining agreement;</li>
<li>city, county, state or regional adult or juvenile confinement facilities, and elderly nutrition programs run under the Older Americans Act.</li>
</ul>
<p>The statute has conditions on several of these. Read the {a(HSC, "full text")} if your job is near the line.</p>

<h2>The state rules at a glance</h2>
<div class="tablewrap"><table>
<tbody>
<tr><th scope="row">Deadline</th><td>Within 30 days after the date of hire. Keep a valid card for as long as you work as a food handler. ({a(HSC, "113948(a)(1)")})</td></tr>
<tr><th scope="row">Valid for</th><td>3 years from issue, even if you change employers. The card belongs to you and is recognized statewide except in the three counties above. ({a(HSC, "113948(a)(2)-(3)")}; {a(CDPH, "CDPH")})</td></tr>
<tr><th scope="row">Who may issue it</th><td>An ANSI-accredited training provider that meets ASTM E2659-09 for certificate programs. ({a(HSC, "113948(b)(2)")})</td></tr>
<tr><th scope="row">Course and test</th><td>Designed to take about 2.5 hours; at least 40 exam questions; 70% minimum to pass; includes major food allergen handling. Can be classroom, online, or mixed; online exams do not require a live proctor. ({a(HSC, "113948(b)-(c)")})</td></tr>
<tr><th scope="row">Employer duties</th><td>Pay for the course and exam and the employee's time (paid as hours worked), keep a record that each handler holds a valid card, and show it to inspectors on request. ({a(HSC, "113948(g), (i)")})</td></tr>
</tbody></table></div>

<h2>What it costs</h2>
<ul>
<li><strong>State card:</strong> providers set their own prices. The statute requires at least one course and exam, card included, that costs <strong>$15 or less</strong>. If none is available at that price, the card requirement does not apply ({a(HSC, "113948(h)(2)")}). We do not list provider prices here because we have not verified any from an official source.</li>
<li><strong>San Bernardino County:</strong> $22 for training and test, every three years ({a(SB, "county page")}; {a(SB476, "county SB 476 FAQ")}).</li>
<li><strong>San Diego County:</strong> a county training packet is $2.00 at the county office; fees for county-authorized schools are set by each school ({a(SD, "county page")}).</li>
<li><strong>Riverside County:</strong> the county says there is an exam fee ({a(RIVPDF, "county PDF")}). The amount is set in the county fee ordinance, which we have not read, so: not verified.</li>
<li><strong>Who pays:</strong> since Jan 1, 2024 California employers must cover training costs ({a(HSC, "113948(i)")}). San Bernardino County confirms this applies to its $22 card ({a(SB476, "FAQ")}).</li>
</ul>

<h2>County exceptions</h2>
<p>The state law does not apply to food handlers covered by a local program that took effect before Jan 1, 2009 ({a(HSC, "113948(f)")}). Those counties are:</p>
<div class="tablewrap"><table class="status">
<thead><tr><th>County</th><th>What counts</th><th>Deadline</th><th>Valid for</th><th>Source</th></tr></thead>
<tbody>
<tr><th scope="row">San Diego</th><td>A food handler card from a county-authorized training school, or a County of San Diego food handler test given by a certified food safety manager. "Not all courses in California are accepted here."</td><td>not verified (not on the county page we read)</td><td>3 years; renewal is a 3-hour course and test from an approved school</td><td>{a(SD, "County of San Diego")}</td></tr>
<tr><th scope="row">San Bernardino</th><td>Only a card from San Bernardino County Environmental Health Services. Cards from other counties, programs or companies are not accepted. Online training and test: 40 questions, you may miss at most 8, two attempts per payment.</td><td>14 calendar days from start of employment</td><td>3 years (the county fee is "every three years")</td><td>{a(SB, "county page")}, {a(SBFAQ, "FAQ")}, {a(SB476, "SB 476 FAQ")}</td></tr>
<tr><th scope="row">Riverside</th><td>Only the Riverside County Food Handler Certificate is valid to work in Riverside County. Take the county online exam through the county website link, or in person at a county Environmental Health office with photo ID (50-question exam, 35 correct to pass).</td><td>7 days from beginning employment</td><td>2 years</td><td>{a(RIV, "county page")}, {a(RIVPDF, "county PDF (rev 03/2022)")}</td></tr>
</tbody></table></div>
<p>Working in one of these counties <em>and</em> somewhere else in California? San Bernardino and Riverside each say only their own card is valid in their county. We did not find an official page spelling out how it works when you work in more than one jurisdiction, so call the health departments involved. Treat the combined case as <strong>not verified</strong>.</p>

<h2>Approved providers: where the official lists are</h2>
<h3>Statewide (everywhere except the three counties)</h3>
<p>California's health department says the courses must come from an ANSI-accredited provider and points to ANSI's directory of accredited food handler training ({a(CDPH, "CDPH: Retail Food Safety Training, rev. 11/2024")}). The statute also requires CDPH to post that link ({a(HSC, "113948(h)(1)")}). <strong>We could not load the ANSI/ANAB directory to copy a provider list</strong>, so we do not list statewide providers here rather than copy an unofficial list. Use the CDPH PDF link above to reach the official directory, and check that the provider is accredited for <em>food handler</em> training.</p>
<h3>San Diego County: the county's published provider list</h3>
<p>The County of San Diego lists these providers with their ANSI IDs on its {a(SD, "food handler page")} (read {CHECKED}). The county warns that not every California-approved course is accepted in San Diego County, so confirm on that page before you pay.</p>
<div class="tablewrap"><table><thead><tr><th>Provider</th><th>ANSI ID (as listed)</th></tr></thead><tbody>
{sd_rows}
</tbody></table></div>
<h3>San Bernardino and Riverside</h3>
<p>No provider list: take the county's own training. San Bernardino sends you to its county training portal ({a(SB, "county page")}); Riverside sends you to its county online exam link or an office ({a(RIV, "county page")}).</p>
<!-- AFFILIATE SLOT: no affiliate links yet. If a program is approved, any link goes here, labeled, below the official lists, and the disclosure on /about/ must be updated first. -->

<h2>Quick checklist</h2>
<ol>
<li>Which county is the workplace in? San Diego, San Bernardino or Riverside: use that county's card. Anywhere else: state card.</li>
<li>Tell your employer you need it. They must pay for it and give you paid time.</li>
<li>Pick a provider from the official list for that place. Cheap and fast is fine only if it is on the list.</li>
<li>Keep the card; it is yours and lasts 3 years (Riverside: 2).</li>
</ol>

<h2>What we could not verify</h2>
<ul>
<li>The full list of ANSI-accredited California food handler providers (the official directory would not load for us).</li>
<li>San Diego County's new-hire deadline (not on the page we read).</li>
<li>Riverside County's exam fee amount.</li>
<li>Prices charged by any state-card provider.</li>
<li>How the three county programs interact for people who work in more than one jurisdiction.</li>
</ul>

<h2>Sources</h2>
<ul class="src">
<li>{a(HSC, "California Health and Safety Code 113948 (leginfo.legislature.ca.gov)")}</li>
<li>{a(CDPH, "CDPH Retail Food Safety Training PDF, rev. 11/2024")}</li>
<li>{a(LAC, "Los Angeles County Environmental Health: California Food Handler Card, May 2025")}</li>
<li>{a(SD, "County of San Diego: Food Handler Program")}</li>
<li>{a(SB, "San Bernardino County EHS: Food Handlers &amp; Managers")}; {a(SBFAQ, "FAQ")}; {a(SB476, "SB 476 FAQ PDF")}</li>
<li>{a(RIV, "Riverside County Department of Environmental Health: Food Handler Certification")}; {a(RIVPDF, "program PDF")}</li>
</ul>
"""
page("states/california/index.html", "California food handler card: rules, cost, validity, county exceptions (checked Dec 2026)",
     "California food handler card rules from official sources: 30 days to get it, valid 3 years, employer pays, and the three counties (San Diego, San Bernardino, Riverside) that use their own cards.", ca, 2)

# ---------------------------------------------------------------- privacy
privacy = f"""
<h1>Privacy</h1>
<p class="meta">Last updated {CHECKED}.</p>
<p>This is a small, static information site. It has no accounts, no logins, no comments, no forms and no newsletter. We do not ask you for personal information, and we do not sell any.</p>

<h2>What we measure</h2>
<p>We use <strong>Cloudflare Web Analytics</strong> to count visits and see which pages are read. Cloudflare says this product does not use cookies or local storage and does not track you across sites (see {a("https://blog.cloudflare.com/free-privacy-first-analytics-for-a-better-web/", "Cloudflare's description of how it works")}). We see totals such as page views and visits, broken down by page, referrer, country and browser type. We do not see who you are.</p>

<h2>What our host sees</h2>
<p>Like any website, the servers that deliver these pages receive your IP address and the page you asked for. This site is hosted on GitHub Pages and its DNS is run by Cloudflare. They may keep ordinary server logs under their own policies, which we do not control: {a("https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement", "GitHub's privacy statement")} and {a("https://www.cloudflare.com/privacypolicy/", "Cloudflare's privacy policy")}.</p>

<h2>Cookies</h2>
<p>This site does not set cookies today.</p>

<h2>Links to other sites</h2>
<p>We link to government sources and, in some cases, to training providers. Those sites have their own privacy policies. <strong>If we add affiliate links in the future</strong>, clicking one may set a cookie from the training provider or its affiliate network so they can credit a purchase. That cookie would come from them, not from us. We would label such links and say so on the {a("../disclosure/index.html", "affiliate disclosure page")} before they go live, and update this page.</p>

<h2>Children</h2>
<p>This site is not directed at children under 13 and does not knowingly collect their information.</p>

<h2>Contact</h2>
<p>Questions or corrections: email <a href="mailto:contact@foodhandlerguide.com">contact@foodhandlerguide.com</a>.</p>

<h2>Changes</h2>
<p>If this policy changes we will update this page and its date.</p>
"""
page("privacy/index.html", f"Privacy | {SITE_NAME}",
     "Privacy policy for Food Handler Card Rules: Cloudflare Web Analytics without cookies, no accounts, and what changes if affiliate links are added.", privacy, 1)

# ---------------------------------------------------------------- disclosure
disclosure = f"""
<h1>Affiliate disclosure</h1>
<p class="meta">Last updated {CHECKED}.</p>
<p><strong>Right now this site has no affiliate links.</strong> We earn nothing from any page here, and no provider pays us or has paid us to be listed or ranked.</p>

<h2>If that changes</h2>
<p>We may later join affiliate or referral programs run by training providers, so that we earn a commission if you buy a course after clicking a link on this site. If we do:</p>
<ul>
<li>Every such link will be <strong>marked on the page</strong>, next to the link, with the words "affiliate link" or an equivalent plain statement. We will not hide it.</li>
<li>This page will be updated <strong>before the first link goes live</strong>, and will name each program.</li>
<li>The commission comes from the provider. It does not raise your price.</li>
<li>Official government lists of accepted providers will always come first on a page. We will only link to a provider on a page where an official source says it is accepted there. Whether we are paid will never change which providers we report as accepted.</li>
<li>We do not publish reviews or ratings of providers, paid or otherwise.</li>
</ul>

<h2>Why mention it now</h2>
<p>This site is a public experiment in whether a plain, accurate reference page can earn anything. Saying the answer up front, including that today it is zero, is part of the point. See {a("../about/index.html", "About & method")} and the {a("../privacy/index.html", "privacy page")}.</p>
"""
page("disclosure/index.html", f"Affiliate disclosure | {SITE_NAME}",
     "Affiliate disclosure for Food Handler Card Rules: there are currently no affiliate links, and how any future links will be marked.", disclosure, 1)

# ---------------------------------------------------------------- 404, robots, sitemap, css
not_found = '<h1>Page not found</h1><p><a href="/">Back to the home page</a> (or use the links in the header).</p>'
page("404.html", f"Page not found | {SITE_NAME}", "Page not found.", not_found.replace('href="/"', f'href="{SITE_URL}/"'), 0)

urls = ["", "about/", "states/california/", "privacy/", "disclosure/"]
with open(os.path.join(ROOT, "sitemap.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for u in urls:
        f.write(f"  <url><loc>{SITE_URL}/{u}</loc><lastmod>2026-12-05</lastmod></url>\n")
    f.write("</urlset>\n")
with open(os.path.join(ROOT, "robots.txt"), "w") as f:
    f.write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n")
open(os.path.join(ROOT, ".nojekyll"), "w").close()

css = """
:root{--fg:#1d1d1f;--mut:#555;--bg:#fff;--line:#d9d9de;--acc:#0b5cad;--soft:#f4f6f8}
*{box-sizing:border-box}
body{margin:0;font:17px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--fg);background:var(--bg)}
.wrap{max-width:62rem;margin:0 auto;padding:0 1rem}
header.site{border-bottom:1px solid var(--line)}
header.site .wrap{display:flex;flex-wrap:wrap;gap:.5rem 1.5rem;align-items:center;padding-top:.8rem;padding-bottom:.8rem}
.brand{font-weight:700;color:var(--fg);text-decoration:none}
nav a{margin-right:1rem}
a{color:var(--acc)}
h1{font-size:1.8rem;line-height:1.2;margin:1.4rem 0 .6rem}
h2{font-size:1.3rem;margin:2rem 0 .5rem}
h3{font-size:1.08rem;margin:1.4rem 0 .4rem}
.lead{font-size:1.1rem}
.meta,.crumb{color:var(--mut);font-size:.9rem}
.answer{background:var(--soft);border-left:4px solid var(--acc);padding:.2rem 1rem .6rem;margin:1rem 0}
.answer h2{margin-top:.8rem}
.tablewrap{overflow-x:auto;margin:.6rem 0 1rem}
table{border-collapse:collapse;width:100%;font-size:.94rem}
th,td{border:1px solid var(--line);padding:.45rem .6rem;text-align:left;vertical-align:top}
thead th{background:var(--soft)}
tbody th{font-weight:600;white-space:nowrap}
table.status tbody th{white-space:normal}
tr.nc td{color:var(--mut);font-style:italic}
.src li{margin:.3rem 0;word-break:break-word}
footer.site{border-top:1px solid var(--line);margin-top:3rem;color:var(--mut);font-size:.88rem}
footer.site .wrap{padding-top:1rem;padding-bottom:2rem}
@media (max-width:600px){body{font-size:16px}h1{font-size:1.5rem}}
"""
with open(os.path.join(ROOT, "style.css"), "w") as f: f.write(css.strip() + "\n")
print("ok")
