import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { ogPng } from '../../lib/og';
import { VERDICT_LABEL, fmtDate } from '../../lib/site';

type Card = { kicker: string; title: string; verdict?: string; footer: string };

export const getStaticPaths = (async () => {
  const states = await getCollection('states', (e) => e.data.page && !e.data.draft);
  const counties = await getCollection('counties', (e) => !e.data.draft);
  const certs = await getCollection('certifications', (e) => !e.data.draft);
  const all = await getCollection('states');
  const n = all.filter((s) => s.data.abbr !== 'DC').length;
  const dc = all.some((s) => s.data.abbr === 'DC') ? ' + DC' : '';
  const v = (a: { verdict: keyof typeof VERDICT_LABEL; headline: string }) => VERDICT_LABEL[a.verdict];
  const cards: [string, Card][] = [
    ['home', { kicker: 'By state, from official sources', title: 'Do you need a food handler card, and which one counts?', footer: `${n} of 50 states${dc} checked` }],
    ['about', { kicker: 'About', title: 'How we source and check every rule', footer: 'Primary sources only' }],
    ['privacy', { kicker: 'Privacy', title: 'No cookies, no accounts, no forms', footer: 'Privacy policy' }],
    ['disclosure', { kicker: 'Affiliate disclosure', title: 'No affiliate links today', footer: 'How links would be marked' }],
    ['404', { kicker: 'Not found', title: 'Page not found', footer: '' }],
    ['states', { kicker: 'All states', title: 'Food handler card rules by state', footer: `${n} of 50 states${dc} checked` }],
    ['counties', { kicker: 'County rules', title: 'Counties that run their own food handler card', footer: `${counties.length} county guides` }],
    ['alcohol-server', { kicker: 'Alcohol server training', title: 'Who needs alcohol server training, by state', footer: 'From each state alcohol agency' }],
    ['food-manager', { kicker: 'Food manager certification', title: 'Certified food manager rules by state', footer: 'From official state sources' }],
    ['states/no-statewide-card', { kicker: 'State list', title: 'States with no statewide food handler card', footer: `${all.filter((s) => s.data.status === 'not-required' && s.data.abbr !== 'DC').length} states checked` }],
    ...states.map((s): [string, Card] => [`states/${s.id}`, { kicker: 'State guide', title: s.data.answer!.question, verdict: v(s.data.answer!), footer: `Checked ${fmtDate(s.data.checked)}` }]),
    ...counties.map((c): [string, Card] => [`states/${c.id}`, { kicker: 'County guide', title: c.data.answer.question, verdict: v(c.data.answer), footer: `Checked ${fmtDate(c.data.checked)}` }]),
    ...certs.map((c): [string, Card] => [`certifications/${c.id}`, { kicker: c.data.shortName, title: c.data.answer.question, verdict: v(c.data.answer), footer: `Checked ${fmtDate(c.data.checked)}` }]),
  ];
  return cards.map(([slug, card]) => ({ params: { slug }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await ogPng((props as { card: Card }).card);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
