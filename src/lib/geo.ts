// Build-time map geometry. Boundaries: US Census Bureau cartographic boundary files (public domain),
// packaged as us-atlas (ISC license, https://github.com/topojson/us-atlas). Albers USA projection, 975x610.
import { feature } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';
import { geoPath, geoIdentity } from 'd3-geo';
import statesTopo from 'us-atlas/states-albers-10m.json';
import countiesTopo from 'us-atlas/counties-albers-10m.json';

export const MAP_CREDIT = 'Map boundaries: U.S. Census Bureau (public domain), via us-atlas (ISC license).';

export function statePaths(): { name: string; d: string; cx: number; cy: number }[] {
  const topo = simplify(presimplify(statesTopo as any), 2) as any;
  const fc = feature(topo, topo.objects.states) as any;
  const path = geoPath(null).digits(0);
  return fc.features
    .filter((f: any) => f.properties.name !== 'District of Columbia')
    .map((f: any) => {
      const [cx, cy] = path.centroid(f);
      return { name: f.properties.name as string, d: path(f) as string, cx: Math.round(cx), cy: Math.round(cy) };
    });
}

/** Counties of one state (FIPS prefix, e.g. "06" = California), re-fit to a w x h box. */
export function countyPaths(fipsPrefix: string, w = 400, h = 460) {
  const topo = simplify(presimplify(countiesTopo as any), 0.5) as any;
  const all = (feature(topo, topo.objects.counties) as any).features.filter((f: any) => String(f.id).startsWith(fipsPrefix));
  const fc = { type: 'FeatureCollection', features: all };
  const proj = geoIdentity().fitSize([w, h], fc as any);
  const path = geoPath(proj).digits(1);
  return all.map((f: any) => {
    const [cx, cy] = path.centroid(f);
    return { name: f.properties.name as string, d: path(f) as string, cx: Math.round(cx), cy: Math.round(cy) };
  });
}
