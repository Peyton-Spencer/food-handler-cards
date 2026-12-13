# foodhandlerguide.com

Food handler card rules by state and county, from official sources only. Built with [Astro](https://astro.build) 7, deployed to GitHub Pages by GitHub Actions. Live at https://foodhandlerguide.com/.

## Commands

```sh
npm ci              # install (Node >= 22.23.4; CI uses Node 24)
npm run dev         # local dev server at http://localhost:4321
npm run build       # copy lint (source) -> astro build -> tools/check-dist.mjs -> copy lint (built HTML). Any error stops the deploy.
npm run lint:copy   # faircopy prose lint on src/ (.astro + Markdown bodies), errors and warnings
npm run lint:copy:dist  # same rules on dist/**/*.html (covers front-matter text: answer boxes, FAQs, table rows)
npm run preview     # serve dist/ locally
```

`dist/` is build output. It is git-ignored and never committed.

## Deploy

Push to `main`. `.github/workflows/deploy.yml` builds with `withastro/action` and publishes to GitHub Pages (Settings > Pages > Source: GitHub Actions). The custom domain comes from `public/CNAME` and the repo's Pages settings; HTTPS is enforced there. A failed build or failed check means nothing deploys and the previous version stays live.

## Layout

```
src/content.config.ts          schemas for every content type (read this first)
src/content/states/<state>.md  one file per checked state (home table + map; `page: true` = its own page)
src/content/counties/<state>/<county>.md   county pages  -> /states/<state>/<county>/
src/content/certifications/<slug>.md       TABC, CA RBS, BASSET, food manager... -> /certifications/<slug>/
src/pages/                     routes: index, about, privacy, disclosure, 404, dynamic state/county/cert pages,
                               og/[...slug].png.ts (generated share images), robots.txt, sitemap.xml
src/layouts/Guide.astro        shared template for state, county and certification pages
src/components/                AnswerBox, Breadcrumbs, CheckedBadge, Sources, Faq, UsMap, CountyMap, LocationFinder, Icon, RelatedLinks
src/lib/geo.ts                 build-time map shapes (us-atlas, U.S. Census boundaries)
src/lib/guides.ts              list of all guides (related-guides boxes)
src/lib/site.ts                site constants (name, analytics token, contact), the 50-state list + map grid
public/                        CNAME, favicon, fonts (copied as-is)
docs/examples/                 example files to copy (not built)
tools/check-dist.mjs           post-build checks
tools/lastmod.mjs              sitemap lastmod = each page's `checked:` date
tools/generate.py              DEPRECATED stub; exits with an error
```

Files or folders under `src/content/` whose name starts with `_` are ignored. `draft: true` also keeps a page out of the build.

## Add a page

Every page is **one Markdown file**. Front matter holds the structured data (answer box, sources, FAQ); the body is the guide text in Markdown. The URL comes from the file path.

1. Read the official sources first. Rules from statutes, state or county health department pages only. Write down the date you read them.
2. Create the file:
   - **State with its own page:** `src/content/states/<state-slug>.md` with `page: true`. Copy `src/content/states/california.md` and replace everything.
     If the state already has a table-only file (e.g. `texas.md`), add `page: true` plus the page fields to that same file. URL: `/states/<state-slug>/`.
   - **State, table row only:** `src/content/states/<state-slug>.md` with just the table fields (copy `florida.md`). It appears in the home table and map, no page.
   - **County:** `src/content/counties/<state-slug>/<county-slug>.md` with `state: <state-slug>` (the state file must exist). Copy `src/content/counties/california/riverside.md`. URL: `/states/<state-slug>/<county-slug>/`. The state page and sibling counties link to it automatically.
   - **Adjacent certification (TABC, CA RBS, BASSET, food manager):** `src/content/certifications/<slug>.md`. Copy `docs/examples/certification.md`. URL: `/certifications/<slug>/`. Set `states: [<state-slug>]` so it cross-links with that state.
   - Slugs: lowercase, hyphens, e.g. `new-york`, `los-angeles`, `tabc-certification`.
3. Fill the front matter (schema in `src/content.config.ts`; the build fails if a required field is missing or too long):
   - `title` (<=60 chars) and `description` (70-155 chars; `tools/check-dist.mjs` fails the build outside these limits, and on a "| Food Handler Card Rules" suffix): unique on the site; say the actual answer.
   - `h1`, `checked: YYYY-MM-DD` (the day you read the sources).
   - `answer`: `question` ("Do I need a food handler card in X?"), `verdict` (`yes`/`no`/`depends`/`not-verified`), one-sentence `headline`, and `facts` with labels **Deadline**, **Cost**, **How long it takes**, **Valid for**, **Where to get one** (add `source:` URLs; write `not verified` when the source does not say).
   - `sources`: every official page you used (title + url). Rendered in the Sources section.
   - `faqs`: only questions the sources actually answer. They render on the page and as FAQPage JSON-LD.
   - Optional, county files: `cities: [..]` (main cities in that county; the home-page finder sends them to the county page).
   - Optional, state files: `fips: "06"` (state FIPS code; draws the county map in the "check your county first" box) and `localNote: { title, text }` (box above the answer when county programs override the state rule; the state's county guides are listed under it automatically).
   - Where the official source does not give a detail, do not write a bare "not verified": say what is missing and where to ask, e.g. `Fee not published; ask Riverside County Environmental Health, (888) 722-4234`.
4. Write the body in Markdown. Link each claim inline to its source (reference-style links at the bottom are easiest). Include a `## What we could not verify` section. HTML tables are allowed for complex cells; use `<div class="tablewrap">` around them. Provider lists: link a provider's website only if the official source lists that URL (`<a href="..." rel="nofollow noopener">`); otherwise plain text. Never add prices the source does not give.
5. `npm run build`. Fix anything the schema or the checks report. Optionally `npm run preview` and look at the page.
6. Commit only the new/changed source files and push to `main`. Actions deploys in about a minute. The page lands in `sitemap-0.xml` automatically with `lastmod` = `checked`.

No invented numbers, listings, prices or reviews. If it is not on an official page, it says "not verified" or the page does not ship.

## Rules for content

- Each claim links its source and the page shows the date it was checked.
- Anything unconfirmed says "not verified" or "not yet checked". Never guess.
- No fake reviews, no invented listings or prices. No affiliate links yet. Some pages carry an HTML comment marking an old affiliate slot; leave those comments alone. Affiliate links go only through the `affiliateProviders` field (below). Update `/disclosure/` before any affiliate link goes live.

## Affiliate provider links (`affiliateProviders`)

State, county and certification pages accept an optional front-matter list, `affiliateProviders`. `src/components/AffiliateProviders.astro`, rendered by `src/layouts/Guide.astro` after the guide text and before the FAQ, turns it into a small box of provider links.

- **Missing or empty (every page today):** nothing renders. No box, no heading, no links.
- **Filled:** each link gets `rel="sponsored nofollow noopener"` and `target="_blank"`. A plain disclosure sits right above the links ("Affiliate links: if you buy a course through one of these links, we may earn a commission...") and links to `/disclosure/`. Each link is followed by "(affiliate link)", as `/disclosure/` promises.

```yaml
affiliateProviders:
  - name: Example Provider
    url: https://example.com/course
    note: Listed on the state approved-provider page   # optional
```

Rules:

- Add a provider only for a program marked **accepted** in `/workspace/boring-bot/log/affiliates.md`. Applied, drafted or pending is not enough.
- Before the first link goes live, update `/disclosure/` to name each program, and check `/privacy/`.
- Link a provider only where an official source says the state or county accepts it. URLs must be `https://`.
- Never add prices, ratings or reviews to these entries.
- Every page must keep the Cloudflare Web Analytics beacon (in `src/layouts/Base.astro`) and the footer links; `npm run build` checks this.

## Copy lint (faircopy)

Every word on the site goes through [faircopy](https://faircopy.dev), a prose linter. `npm run build` runs it twice, so a nightly page with a copy error never deploys:

1. `faircopy lint --quiet` on `src/**/*.astro` (Astro adapter) and `src/content/**/*.md` bodies (Markdown adapter).
2. After `astro build`, `faircopy lint --quiet --config faircopy.dist.config.ts` on `dist/**/*.html`. This pass catches text in Markdown front matter (answer box, FAQs, table summary), which the source adapters skip.

Config: `faircopy.config.ts` (source), `faircopy.dist.config.ts` (built HTML), shared rules in `faircopy.rules.ts`.

- **Errors (build fails):** the 10 default rules: no em dashes, weasel words, rhetorical scaffolding, non-inclusive terms, padded phrases, clichés, filler words, repeated sentence openers, dense sentences, passive voice.
- **Warnings (shown by `npm run lint:copy`, build passes):** the NLP rules (hedges, vague quantifiers, stacked adjectives, sentence length...). Fix them when the fix keeps the meaning.
- **Tuned for legal wording:**
  - Passive voice allows phrases the law uses: "is required", "is not accepted", "be hired", "is valid", etc. (`legalPassive` in `faircopy.rules.ts`). Add a phrase there only when the official source uses it.
  - Dense sentences: grade 16 max, sentences of 14+ words only, because agency names ("San Bernardino County Environmental Health Services") score high on their own.
  - `no-noun-strings` is off: "food handler card" and "certified food protection manager" are legal names.
- To skip one element in an `.astro` file, add `data-faircopy-ignore`. Use it for quoted law text only.

Fix copy errors by rewriting the sentence, not by loosening the config. Quoted official text keeps its wording.

## Freshness check

`tools/check-dist.mjs` reads every `checked:` date in `src/content/`. It warns at 75 days and **fails the build at 90 days**, because the site promises every source is re-read at least every 90 days. Re-read the sources, then update `checked:`.
