import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const font = (w: number) => readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${w}-normal.woff`));
const fonts = [
  { name: 'Inter', data: font(400), weight: 400 as const, style: 'normal' as const },
  { name: 'Inter', data: font(700), weight: 700 as const, style: 'normal' as const },
  { name: 'Inter', data: font(800), weight: 800 as const, style: 'normal' as const },
];

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export async function ogPng(o: { kicker: string; title: string; verdict?: string; footer: string }) {
  const tree = h(
    'div',
    { width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: '#0b3b2e', color: '#fbfaf6', fontFamily: 'Inter' },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 18 }, [
        h('div', { width: 64, height: 46, borderRadius: 10, background: '#f2b53a', display: 'flex', alignItems: 'center', justifyContent: 'center', }, {
          type: 'svg',
          props: { width: 36, height: 36, viewBox: '0 0 24 24', children: { type: 'path', props: { d: 'M5 12.5l4.5 4.5L19 7', fill: 'none', stroke: '#0b3b2e', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' } } },
        }),
        h('div', { fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }, 'Food Handler Card Rules'),
      ]),
      h('div', { display: 'flex', flexDirection: 'column', gap: 22 }, [
        h('div', { fontSize: 26, fontWeight: 700, color: '#f2b53a', textTransform: 'uppercase', letterSpacing: 2 }, o.kicker),
        h('div', { fontSize: o.title.length > 60 ? 58 : 68, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }, o.title),
        ...(o.verdict ? [h('div', { display: 'flex' }, [h('div', { fontSize: 30, fontWeight: 700, background: '#f2b53a', color: '#0b3b2e', padding: '8px 22px', borderRadius: 999 }, o.verdict)])] : []),
      ]),
      h('div', { display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#b9d3c8' }, [h('div', {}, o.footer), h('div', {}, 'foodhandlerguide.com')]),
    ],
  );
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
