// US state borders. Each pair is listed once and made symmetric below.
const borders: [string, string][] = [];
const rows: Record<string, string> = {
  alabama: 'florida georgia mississippi tennessee',
  alaska: '',
  arizona: 'california nevada new-mexico utah',
  arkansas: 'louisiana mississippi missouri oklahoma tennessee texas',
  california: 'nevada oregon',
  colorado: 'kansas nebraska new-mexico oklahoma utah wyoming',
  connecticut: 'massachusetts new-york rhode-island',
  delaware: 'maryland new-jersey pennsylvania',
  'district-of-columbia': 'maryland virginia',
  florida: 'georgia',
  georgia: 'north-carolina south-carolina tennessee',
  hawaii: '',
  idaho: 'montana nevada oregon utah washington wyoming',
  illinois: 'indiana iowa kentucky missouri wisconsin',
  indiana: 'kentucky michigan ohio',
  iowa: 'minnesota missouri nebraska south-dakota wisconsin',
  kansas: 'missouri nebraska oklahoma',
  kentucky: 'missouri ohio tennessee virginia west-virginia',
  louisiana: 'mississippi texas',
  maine: 'new-hampshire',
  maryland: 'pennsylvania virginia west-virginia',
  massachusetts: 'new-hampshire new-york rhode-island vermont',
  michigan: 'minnesota ohio wisconsin illinois',
  minnesota: 'north-dakota south-dakota wisconsin',
  mississippi: 'tennessee',
  missouri: 'nebraska oklahoma tennessee',
  montana: 'north-dakota south-dakota wyoming',
  nebraska: 'south-dakota wyoming',
  nevada: 'oregon utah',
  'new-hampshire': 'vermont',
  'new-jersey': 'new-york pennsylvania',
  'new-mexico': 'oklahoma texas',
  'new-york': 'pennsylvania vermont',
  'north-carolina': 'south-carolina tennessee virginia',
  'north-dakota': 'south-dakota',
  ohio: 'pennsylvania west-virginia',
  oklahoma: 'texas',
  oregon: 'washington',
  pennsylvania: 'west-virginia',
  tennessee: 'virginia',
  utah: 'wyoming',
};
for (const [a, list] of Object.entries(rows)) {
  for (const b of list.split(' ').filter(Boolean)) borders.push([a, b]);
}

export const NEIGHBORS: Record<string, string[]> = {};
for (const a of Object.keys(rows)) NEIGHBORS[a] = [];
for (const [a, b] of borders) {
  (NEIGHBORS[a] ??= []).push(b);
  (NEIGHBORS[b] ??= []).push(a);
}

// States with no US state borders: nearby or commonly compared states, used to fill the list.
export const NO_BORDER_FALLBACK: Record<string, string[]> = {
  alaska: ['washington', 'oregon', 'california', 'hawaii', 'idaho', 'montana'],
  hawaii: ['california', 'washington', 'oregon', 'alaska', 'nevada', 'arizona'],
};
