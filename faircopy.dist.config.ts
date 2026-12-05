// Second pass on the built HTML (dist/). Catches prose that lives in Markdown front matter
// (answer boxes, FAQs, table summaries), which the source adapters skip. Same rules.
import { defineConfig } from '@faircopy/config'
import { html } from '@faircopy/html'
import { rules } from './faircopy.rules'

export default defineConfig({
  files: ['dist/**/*.html'],
  noGitignore: true,
  adapters: [html()],
  rulesets: ['@faircopy/rules-nlp'],
  rules,
})
