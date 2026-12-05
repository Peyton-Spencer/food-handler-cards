# foodhandlerguide.com

Food handler card rules by state and county, from official sources only. Built with [Astro](https://astro.build) 7, deployed to GitHub Pages by GitHub Actions. Live at https://foodhandlerguide.com/.

## Commands

```sh
npm ci              # install (Node >= 22.23.4; CI uses Node 24)
npm run dev         # local dev server at http://localhost:4321
npm run build       # build to dist/ AND run tools/check-dist.mjs (fails on missing beacon, SEO tags, broken links, REPLACE text)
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
   - `title` (<=100 chars) and `description` (70-200 chars): unique on the site; say the actual answer.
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
- No fake reviews, no invented listings or prices. No affiliate links yet; there is a marked placeholder comment in the California page. Update `/disclosure/` before any affiliate link goes live.
- Every page must keep the Cloudflare Web Analytics beacon (in `src/layouts/Base.astro`) and the footer links; `npm run build` checks this.
