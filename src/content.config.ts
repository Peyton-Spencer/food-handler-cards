import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Files or folders starting with "_" are ignored (use them for drafts/examples).
const pattern = ['**/*.{md,mdx}', '!**/_*', '!**/_*/**'];

const source = z.object({
  title: z.string(),
  url: z.url(),
});

/** One fact in the answer box. `value` may contain inline HTML (links). */
const fact = z.object({
  label: z.string(), // e.g. "Deadline", "Cost", "Valid for", "Where to get one"
  value: z.string(),
  source: z.url().optional(), // optional link shown as "source" next to the fact
});

/** The answer box at the top of every guide page. */
const answer = z.object({
  question: z.string(), // "Do I need a food handler card in California?"
  verdict: z.enum(['yes', 'no', 'depends', 'not-verified']),
  headline: z.string(), // one sentence after the Yes/No
  facts: z.array(fact).min(1),
  points: z.array(z.string()).default([]), // short-answer bullets, inline HTML allowed
});

/** Real questions with answers that also appear on the page (rendered + FAQPage JSON-LD). */
const faq = z.object({ q: z.string(), a: z.string() });

const pageFields = {
  title: z.string().max(60), // <title>, unique per page, 60 chars max
  description: z.string().min(70).max(155), // meta description, unique per page, 155 chars max
  h1: z.string(),
  answer,
  sources: z.array(source).min(1),
  faqs: z.array(faq).default([]),
  draft: z.boolean().default(false),
  /**
   * Optional affiliate provider links (AffiliateProviders.astro). Omit it, or leave it empty, and the page shows nothing.
   * Add entries only for programs marked accepted in /workspace/boring-bot/log/affiliates.md.
   */
  affiliateProviders: z
    .array(
      z.object({
        name: z.string().min(1), // provider name shown as the link text
        url: z.url().startsWith('https://', 'affiliate links must use https://'),
        note: z.string().optional(), // short plain note, e.g. which official list accepts this provider
      }),
    )
    .optional(),
};

/**
 * One file per state we have checked: src/content/states/<state-slug>.md
 * Every file shows up in the home table + map. Set `page: true` (and fill the page fields
 * and body) to also publish /states/<slug>/.
 */
const states = defineCollection({
  loader: glob({ pattern, base: './src/content/states' }),
  schema: z
    .object({
      name: z.string(),
      abbr: z.string().length(2),
      status: z.enum(['required', 'partial', 'not-required', 'varies', 'per-shift']), // per-shift: one certified person must be on duty, not every worker
      summary: z.string(), // home table: "What the official source says"
      deadline: z.string(),
      validFor: z.string(),
      tableSources: z.array(source).min(1), // home table: "Official source"
      checked: z.coerce.date(),
      page: z.boolean().default(false),
      related: z.array(z.string()).default([]), // other state slugs to link to
      fips: z.string().length(2).optional(), // state FIPS code; enables the county map on the state page (e.g. "06")
      // Box shown above the answer on the state page when local programs override the state rule. Inline HTML allowed.
      localNote: z.object({ title: z.string(), text: z.string() }).optional(),
      ...Object.fromEntries(Object.entries(pageFields).map(([k, v]) => [k, v.optional()])),
    })
    .refine((d) => !d.page || (d.title && d.description && d.h1 && d.answer && d.sources), {
      message: 'page: true needs title, description, h1, answer and sources',
    }),
});

/** One file per county page: src/content/counties/<state-slug>/<county-slug>.md -> /states/<state>/<county>/ */
const counties = defineCollection({
  loader: glob({ pattern, base: './src/content/counties' }),
  schema: z.object({
    name: z.string(), // "San Diego County"
    state: reference('states'),
    cities: z.array(z.string()).default([]), // main cities in the county; the home finder maps them to this page
    checked: z.coerce.date(),
    ...pageFields,
  }),
});

/** Adjacent certifications (TABC, CA RBS, BASSET, food manager): src/content/certifications/<slug>.md -> /certifications/<slug>/ */
const certifications = defineCollection({
  loader: glob({ pattern, base: './src/content/certifications' }),
  schema: z.object({
    name: z.string(), // "Texas TABC seller-server certification"
    shortName: z.string(), // "TABC"
    kind: z.enum(['alcohol-server', 'food-manager', 'other']),
    states: z.array(z.string()).default([]), // state slugs this applies to; linked when that state has a page
    checked: z.coerce.date(),
    ...pageFields,
  }),
});

export const collections = { states, counties, certifications };
