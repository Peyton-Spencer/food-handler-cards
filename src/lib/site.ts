export const SITE_NAME = 'Food Handler Card Rules';
export const SITE_URL = 'https://foodhandlerguide.com';
export const CONTACT_EMAIL = 'hello@foodhandlerguide.com'; // Cloudflare Email Routing alias, forwards to the owner (receive-only)
/** Public Cloudflare Web Analytics (RUM) site token for foodhandlerguide.com */
export const BEACON_TOKEN = '02e2e7302e8b4b87b4a2e4eaf7ecc780';

export type Status = 'required' | 'partial' | 'not-required' | 'varies' | 'per-shift';

export const STATUS_LABEL: Record<Status | 'unchecked', string> = {
  required: 'Required',
  partial: 'Required in some areas',
  'not-required': 'No state requirement',
  'per-shift': 'One certified person per shift',
  varies: 'Varies by county',
  unchecked: 'Not yet checked',
};

export const VERDICT_LABEL = {
  yes: 'Yes',
  no: 'No',
  depends: 'It depends',
  'not-verified': 'Not verified',
} as const;

/** All 50 states with tile-map positions [col,row] on an 11x8 grid. */
export const ALL_STATES: { name: string; abbr: string; col: number; row: number }[] = [
  ['Alaska', 'AK', 0, 0], ['Maine', 'ME', 10, 0],
  ['Wisconsin', 'WI', 5, 1], ['Vermont', 'VT', 9, 1], ['New Hampshire', 'NH', 10, 1],
  ['Washington', 'WA', 0, 2], ['Idaho', 'ID', 1, 2], ['Montana', 'MT', 2, 2], ['North Dakota', 'ND', 3, 2], ['Minnesota', 'MN', 4, 2],
  ['Illinois', 'IL', 5, 2], ['Michigan', 'MI', 6, 2], ['New York', 'NY', 8, 2], ['Massachusetts', 'MA', 9, 2],
  ['Oregon', 'OR', 0, 3], ['Nevada', 'NV', 1, 3], ['Wyoming', 'WY', 2, 3], ['South Dakota', 'SD', 3, 3], ['Iowa', 'IA', 4, 3],
  ['Indiana', 'IN', 5, 3], ['Ohio', 'OH', 6, 3], ['Pennsylvania', 'PA', 7, 3], ['New Jersey', 'NJ', 8, 3], ['Connecticut', 'CT', 9, 3], ['Rhode Island', 'RI', 10, 3],
  ['California', 'CA', 0, 4], ['Utah', 'UT', 1, 4], ['Colorado', 'CO', 2, 4], ['Nebraska', 'NE', 3, 4], ['Missouri', 'MO', 4, 4],
  ['Kentucky', 'KY', 5, 4], ['West Virginia', 'WV', 6, 4], ['Virginia', 'VA', 7, 4], ['Maryland', 'MD', 8, 4], ['Delaware', 'DE', 9, 4],
  ['Arizona', 'AZ', 1, 5], ['New Mexico', 'NM', 2, 5], ['Kansas', 'KS', 3, 5], ['Arkansas', 'AR', 4, 5], ['Tennessee', 'TN', 5, 5],
  ['North Carolina', 'NC', 6, 5], ['South Carolina', 'SC', 7, 5],
  ['Oklahoma', 'OK', 3, 6], ['Louisiana', 'LA', 4, 6], ['Mississippi', 'MS', 5, 6], ['Alabama', 'AL', 6, 6], ['Georgia', 'GA', 7, 6],
  ['Hawaii', 'HI', 0, 7], ['Texas', 'TX', 3, 7], ['Florida', 'FL', 8, 7],
].map(([name, abbr, col, row]) => ({ name: name as string, abbr: abbr as string, col: col as number, row: row as number }));

if (ALL_STATES.length !== 50) throw new Error('ALL_STATES must list 50 states');

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** "Dec 5, 2026" (dates in content are calendar dates, so format in UTC) */
export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Strip HTML tags for meta/JSON-LD use. */
export const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export const ogPath = (path: string) => `/og/${path === '/' ? 'home' : path.replace(/^\/|\/$/g, '')}.png`;
