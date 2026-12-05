# Food Handler Card Rules

Plain static site: food handler card rules by state and county, from official sources only. No framework, no build step needed to serve it.

## Layout
- `index.html`, `about/`, `states/<state>/index.html`, `404.html` are generated files and are committed, because GitHub Pages serves the repo as-is.
- `style.css`, `robots.txt`, `sitemap.xml`, `.nojekyll`.
- `tools/generate.py` is the generator. The data and page text live inside it. Edit it, run it, commit the output.

## Edit and preview
```
python3 tools/generate.py                      # regenerate pages, sitemap, robots
python3 -m http.server 8000                    # preview at http://localhost:8000
SITE_URL=https://example.com python3 tools/generate.py   # when the final URL changes
```
All internal links are relative, so the same files work under `/<repo>/` and on a custom domain.

## Deploy to GitHub Pages
1. Push to GitHub on the `main` branch (site files at the repo root).
2. Repo Settings > Pages > Build and deployment > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Live URL is the custom domain if a `CNAME` file is present (currently `https://foodhandlerguide.com/`). Otherwise it is `https://<user>.github.io/<repo>/`. First deploy takes a minute or two.
4. After any change: regenerate, commit, push. Pages redeploys on its own.

## Custom domain (not set up yet, needs owner approval to buy)
1. Buy the domain at a registrar. Do not add a `CNAME` file until the domain is bought.
2. Add a file named `CNAME` at the repo root containing only the domain, for example `example.com`. (Or set it in Settings > Pages > Custom domain, which creates the file.)
3. DNS: for an apex domain add `A` records to GitHub Pages' IPs (see GitHub's docs: "Managing a custom domain for your GitHub Pages site") and a `CNAME` for `www` pointing to `<user>.github.io`. Check the current IPs in those docs, do not copy from old posts.
4. Tick "Enforce HTTPS" once the certificate is issued.
5. Re-run the generator with `SITE_URL=https://example.com` so canonical tags and `sitemap.xml` use the new domain, then commit and push.

## Rules for content
- Rules come from statutes, state or county health department pages only. Each claim links its source and shows the date it was checked.
- Anything unconfirmed says "not verified" or "not yet checked". Never guess.
- No fake reviews, no invented listings or prices. No affiliate links yet; there is a marked placeholder in the California page and in `about/`.
