#!/usr/bin/env python3
"""DEPRECATED (Dec 5, 2026). The site is now built with Astro; this generator is gone.
Its content moved to src/content/ and src/pages/. See README.md: "Add a page"."""
import sys
sys.stderr.write(
    "tools/generate.py is deprecated: the site is built with Astro now.\n"
    "Add a page by creating one Markdown file under src/content/ (see README.md, 'Add a page'),\n"
    "then run: npm ci && npm run build   (build also runs the checks), commit, push to main.\n"
    "GitHub Actions deploys it. Do not write HTML into the repo root.\n"
)
sys.exit(1)
