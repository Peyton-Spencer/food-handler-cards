import { getCollection } from 'astro:content';

export interface GuideLink { href: string; name: string; kind: 'State guide' | 'County guide' | 'Certification'; state?: string; note?: string; checked: Date }

/** Every published guide page, for related-guides boxes and the home page. */
export async function allGuides(): Promise<GuideLink[]> {
  const states = await getCollection('states', (e) => e.data.page && !e.data.draft);
  const counties = await getCollection('counties', (e) => !e.data.draft);
  const certs = await getCollection('certifications', (e) => !e.data.draft);
  return [
    ...states.map((s) => ({ href: `/states/${s.id}/`, name: `${s.data.name} statewide`, kind: 'State guide' as const, state: s.id, note: s.data.answer?.headline, checked: s.data.checked })),
    ...counties.map((c) => ({ href: `/states/${c.id}/`, name: c.data.name, kind: 'County guide' as const, state: c.data.state.id, note: c.data.answer.headline, checked: c.data.checked })),
    ...certs.map((c) => ({ href: `/certifications/${c.id}/`, name: c.data.shortName, kind: 'Certification' as const, state: c.data.states[0], note: c.data.name, checked: c.data.checked })),
  ];
}
