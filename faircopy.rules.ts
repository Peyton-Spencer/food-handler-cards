// Shared rule settings for faircopy.config.ts (source) and faircopy.dist.config.ts (built HTML).
import type { RuleConfig } from '@faircopy/core'

// Wording that rules flag but that the law or the official source uses. Keep it.
const legalPassive = [
  'is required', 'are required', 'is not required', 'are not required', 'be required',
  'is issued', 'are issued', 'is accepted', 'are accepted', 'is approved', 'are approved',
  'is valid', 'is accredited', 'are accredited', 'is certified', 'be certified', 'is licensed',
  'is permitted', 'are permitted', 'is exempt', 'are exempt', 'is employed', 'are employed',
  'is hired', 'are hired', 'be hired', 'being hired', 'were hired', 'was hired', 'was checked', 'were checked', 'is checked', 'are checked',
  'is located', 'is based', 'is linked', 'are linked', 'is listed', 'are listed',
  'is not accepted', 'are not accepted', 'is recognized', 'are recognized', 'is not recognized',
]

const defaults: Record<string, RuleConfig> = {
  'no-em-dash': 'error',
  'no-weasel-words': 'error',
  'no-rhetorical-scaffolding': 'error',
  'no-non-inclusive-language': 'error',
  'no-redundant-phrases': 'error',
  'no-cliches': 'error',
  'no-filler-words': 'error',
  'no-repetitive-sentence-startings': 'error',
  // Agency names ("San Bernardino County Environmental Health Services") and statute titles push
  // grade level up on their own. Allow grade 16 and score only sentences of 14+ words.
  'no-complex-sentences': ['error', { maxGradeLevel: 16, minWords: 14 }],
  // Rules copy is full of legal passives ("a card is required"). Allow those phrases.
  '@faircopy/rules-default/no-passive-voice': ['error', { allowedPhrases: legalPassive }],
}

const nlp = [
  'no-absolute-intensifiers', 'no-adverb-overuse', 'no-buzzword-stacks', 'no-complex-readability',
  'no-empty-transformation-claims', 'no-expletive-openers', 'no-filter-words', 'no-future-promises',
  'no-hedge-words', 'no-jargon', 'no-llm-speak', 'no-meaningless-modifiers', 'no-n-things',
  'no-nominalized-phrases', 'no-non-inclusive-language-nlp',
  'no-overly-complex-sentences', 'no-overused-adverbs', 'no-pronoun-led-claims', 'no-qualifier-creep',
  'no-redundant-pairs', 'no-stacked-adjectives', 'no-superlative-claims', 'no-vague-comparatives',
  'no-vague-quantifiers', 'no-weak-modals', 'no-weak-verbs', 'sentence-complexity',
]

export const rules: Record<string, RuleConfig> = {
  ...defaults,
  ...Object.fromEntries(nlp.map((id) => [id, 'warn' as RuleConfig])),
  '@faircopy/rules-nlp/no-passive-voice': 'warn',
}

// Off: "food handler card", "county health department", "certified food protection manager"
// are the legal names of the things this site covers. no-noun-strings flags every one.
rules['no-noun-strings'] = 'off'
