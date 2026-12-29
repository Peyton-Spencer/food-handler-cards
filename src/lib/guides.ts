import { getCollection } from 'astro:content';
import { NEIGHBORS, NO_BORDER_FALLBACK } from './neighbors';

export interface GuideLink { href: string; name: string; kind: 'State guide' | 'County guide' | 'Certification'; state?: string; states?: string[]; certKind?: string; note?: string; checked: Date }

/** Every published guide page, for related-guides boxes and the home page. */
export async function allGuides(): Promise<GuideLink[]> {
  const states = await getCollection('states', (e) => e.data.page && !e.data.draft);
  const counties = await getCollection('counties', (e) => !e.data.draft);
  const certs = await getCollection('certifications', (e) => !e.data.draft);
  return [
    ...states.map((s) => ({ href: `/states/${s.id}/`, name: `${s.data.name} statewide`, kind: 'State guide' as const, state: s.id, note: s.data.answer?.headline, checked: s.data.checked })),
    ...counties.map((c) => ({ href: `/states/${c.id}/`, name: c.data.name, kind: 'County guide' as const, state: c.data.state.id, note: c.data.answer.headline, checked: c.data.checked })),
    ...certs.map((c) => ({ href: `/certifications/${c.id}/`, name: c.data.shortName, kind: 'Certification' as const, state: c.data.states[0], states: c.data.states, certKind: c.data.kind, note: c.data.name, checked: c.data.checked })),
  ];
}

const borderCount = (start: string): Map<string, number> => {
  const dist = new Map<string, number>([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const s = queue.shift()!;
    for (const n of NEIGHBORS[s] ?? []) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(s)! + 1);
        queue.push(n);
      }
    }
  }
  return dist;
};

/** Up to six relevant guides, shared by the bottom block and the sidebar. */
export async function relatedGuides(path: string, state?: string): Promise<GuideLink[]> {
  const guides = (await allGuides()).sort((a, b) => a.name.localeCompare(b.name));
  const current = guides.find((g) => g.href === path);
  const picked: GuideLink[] = [];
  const add = (list: GuideLink[]) => {
    for (const g of list) {
      if (g.href !== path && !picked.some((p) => p.href === g.href)) picked.push(g);
    }
  };
  const states = guides.filter((g) => g.kind === 'State guide');
  const counties = guides.filter((g) => g.kind === 'County guide');
  const certs = guides.filter((g) => g.kind === 'Certification');
  const inState = (list: GuideLink[], s: string) => list.filter((g) => g.state === s);
  const certsIn = (s: string) => certs.filter((g) => g.states?.includes(s));

  const origins = current?.kind === 'Certification' && current.states?.length
    ? current.states
    : state ? [state] : [];

  if (current?.kind === 'Certification') {
    for (const s of origins) {
      add(inState(states, s));
      add(inState(counties, s));
      add(certsIn(s));
    }
  } else if (state) {
    if (current?.kind === 'County guide') add(inState(states, state));
    add(inState(counties, state));
  }

  const nearby = (min: number, max: number): string[] => {
    const out: { s: string; d: number }[] = [];
    const all = new Set<string>();
    for (const o of origins) for (const s of borderCount(o).keys()) all.add(s);
    for (const s of all) {
      const d = Math.min(...origins.map((o) => borderCount(o).get(s) ?? Infinity));
      if (d >= min && d <= max) out.push({ s, d });
    }
    return out.sort((a, b) => a.d - b.d).map((x) => x.s);
  };

  const direct = nearby(1, 1);
  add(states.filter((g) => direct.includes(g.state!)));

  if (current?.kind === 'Certification') {
    add(certs.filter((g) => g.certKind === current.certKind && direct.some((s) => g.states?.includes(s))));
  } else {
    for (const s of origins) add(certsIn(s));
  }

  for (const s of origins) {
    for (const fallback of NO_BORDER_FALLBACK[s] ?? []) add(inState(states, fallback));
  }
  for (let d = 2; d <= 20 && picked.length < 6; d++) {
    const ring = nearby(d, d);
    if (!ring.length) break;
    add(states.filter((g) => ring.includes(g.state!)));
  }
  for (const s of direct) add(inState(counties, s));
  add(certs);
  add(states);
  add(counties);
  return picked.slice(0, 6);
}
