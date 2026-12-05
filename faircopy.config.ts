// Prose linter for the site copy. Docs: https://faircopy.dev
// Default rules = errors (build fails). NLP rules = warnings (shown, build passes).
// Run: npm run lint:copy   (also runs inside npm run build)
import { defineConfig } from '@faircopy/config'
import { astro } from '@faircopy/astro'
import { markdown } from '@faircopy/markdown'
import { rules } from './faircopy.rules'

export default defineConfig({
  files: ['src/**/*.astro', 'src/content/**/*.md'],
  ignore: ['src/content/**/_*', 'src/pages/og/**'],
  adapters: [astro({ proseIdentifiers: ['h1', 'lede', 'intro', 'headline'] }), markdown()],
  rulesets: ['@faircopy/rules-nlp'],
  rules,
})
