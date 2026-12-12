// Daily per-app Firebase (GA4) numbers for the "Mağaza İndirmeleri" dashboard.
// Usage: npx --yes tsx scripts/analytics/firebase-daily.mts <service-account.json> [startDate] [endDate]
// Prints CSV: date,app,platform,scope,active_users,new_users,sessions,engagement_sec,d1_retention_pct
// The service account needs Viewer on GA4 property 566079835 (muhtalip-dede-games).
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const PROPERTY = '566079835';
const [KEY, START = '7daysAgo', END = 'yesterday'] = process.argv.slice(2);
if (!KEY) throw new Error('usage: firebase-daily.mts <service-account.json> [start] [end]');

// Stream / package → dashboard app name (matches the play dataset).
const APPS: Record<string, string> = {
  'com.muhtalipdede.cargojam': 'Cargo Jam',
  'com.muhtalipdede.harborstack': 'Harbor Stack',
  'com.muhtalipdede.metrocontrol': 'Metro Control',
  'com.muhtalipdede.kelimeyolu': 'Kelime Yolu',
  'com.muhtalipdede.mergeguardians': 'Merge Guardians',
  'com.muhtalipdede.legendsofthesteppe': 'Bozkır Efsaneleri',
  'com.muhtalipdede.dontblink': "Don't Blink",
  'com.muhtalipdede.mergecolors': 'Merge Colors',
  // GA stream names are the app display names; only the ones that differ need mapping.
  'Legends of the Steppe': 'Bozkır Efsaneleri',
  'Bozkir Efsaneleri': 'Bozkır Efsaneleri',
  'Dont Blink': "Don't Blink",
};

async function token(keyFile: string): Promise<string> {
  const sa = JSON.parse(readFileSync(keyFile, 'utf8')) as { client_email: string; private_key: string };
  const now = Math.floor(Date.now() / 1000);
  const b = (s: string | Buffer) => Buffer.from(s).toString('base64url');
  const head = b(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${b(sig)}` }),
  });
  const j = (await res.json()) as { access_token?: string; error_description?: string };
  if (!j.access_token) throw new Error('auth failed: ' + (j.error_description ?? res.status));
  return j.access_token;
}

type Row = { dimensionValues: { value: string }[]; metricValues: { value: string }[] };
async function report(tok: string, body: unknown): Promise<Row[]> {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:runReport`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = (await res.json()) as { rows?: Row[]; error?: { message: string } };
  if (!res.ok) throw new Error(`${res.status}: ${j.error?.message}`);
  return j.rows ?? [];
}

const tok = await token(KEY);
const day = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
const name = (id: string) => APPS[id] ?? id;

// Automated store testing, not players: one device model (OnePlus, no country, not from Play) that
// shows up in bursts around releases. It was 57% of "new users" from 28 Nov to 11 Dec 2026.
const TEST_DEVICES = ['IN2025'];
const dimensionFilter = {
  notExpression: { filter: { fieldName: 'mobileDeviceModel', inListFilter: { values: TEST_DEVICES } } },
};

const main = await report(tok, {
  dimensionFilter,
  dateRanges: [{ startDate: START, endDate: END }],
  dimensions: [{ name: 'date' }, { name: 'streamName' }, { name: 'platform' }],
  metrics: [{ name: 'activeUsers' }, { name: 'newUsers' }, { name: 'sessions' }, { name: 'userEngagementDuration' }],
  limit: 10000,
});

// D1 retention: users whose first_open was day D and who were active on D+1, per stream.
// Covers every day from START (or the last 7) up to two days ago; GA allows 12 cohorts per request.
const DAY = 86400000;
const lastCohort = Date.now() - 2 * DAY;
const firstCohort = /^\d{4}-\d{2}-\d{2}$/.test(START) ? Date.parse(START) : lastCohort - 6 * DAY;
const cohortDays: string[] = [];
for (let t = firstCohort; t <= lastCohort; t += DAY) cohortDays.push(new Date(t).toISOString().slice(0, 10));
const coh: Row[] = [];
for (let i = 0; i < cohortDays.length; i += 12) {
  coh.push(...(await report(tok, {
    dimensionFilter,
    dimensions: [{ name: 'cohort' }, { name: 'cohortNthDay' }, { name: 'streamName' }],
    metrics: [{ name: 'cohortActiveUsers' }],
    cohortSpec: {
      cohorts: cohortDays.slice(i, i + 12).map((d) => ({
        name: d, dimension: 'firstSessionDate', dateRange: { startDate: d, endDate: d },
      })),
      cohortsRange: { granularity: 'DAILY', startOffset: 0, endOffset: 1 },
    },
    limit: 10000,
  })));
}
const d1 = new Map<string, number>();
const base = new Map<string, number>();
for (const r of coh) {
  const [c, nth, stream] = r.dimensionValues.map((v) => v.value);
  const k = `${c}|${stream}`;
  const v = Number(r.metricValues[0].value);
  if (nth === '0000') base.set(k, v);
  if (nth === '0001') d1.set(k, v);
}

console.log('date,app,platform,scope,active_users,new_users,sessions,engagement_sec,d1_retention_pct');
for (const r of main.sort((a, b) => a.dimensionValues[0].value.localeCompare(b.dimensionValues[0].value))) {
  const [date, stream, platform] = r.dimensionValues.map((v) => v.value);
  const [au, nu, se, eng] = r.metricValues.map((v) => Number(v.value));
  const k = `${day(date)}|${stream}`;
  const b0 = base.get(k);
  const ret = b0 ? Math.round(((d1.get(k) ?? 0) / b0) * 1000) / 10 : '';
  const app = name(stream);
  console.log([day(date), app.includes(',') ? `"${app}"` : app, platform, 'daily', au, nu, se, au ? Math.round(eng / au) : '', ret].join(','));
}
