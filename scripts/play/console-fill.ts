#!/usr/bin/env npx tsx
/**
 * Headed Play Console filler (shared). You sign in once; the script fills App content.
 *
 * From an app folder:
 *   npm run play:console
 *   npm run play:console -- --login-only
 *   npm run play:console -- --sections=privacy,ads,iarc
 *
 * Session: ~/.playwright/play-console (override PLAY_CONSOLE_PROFILE).
 * Does not complete internal/production rollout.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import type { PlayConsoleAnswers } from './types';

const LOGIN_MS = 12 * 60 * 1000;
const STEP_MS = 25_000;
const args = new Set(process.argv.slice(2));
const loginOnly = args.has('--login-only');
const keepOpen = args.has('--keep-open') || loginOnly;
const sectionsArg = process.argv.find((a) => a.startsWith('--sections='))?.slice('--sections='.length);
const wanted = sectionsArg
  ? new Set(sectionsArg.split(',').map((s) => s.trim()))
  : null;

const PROFILE =
  process.env.PLAY_CONSOLE_PROFILE ?? join(homedir(), '.playwright/play-console');
const SHOTS = join(process.cwd(), 'store/play/console-run');

function answersPath(): string {
  const flag = process.argv.find((a) => a.startsWith('--answers='));
  if (flag) return flag.slice('--answers='.length);
  const idx = process.argv.indexOf('--answers');
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return join(process.cwd(), 'scripts/play/console-answers.ts');
}

async function loadAnswers(): Promise<PlayConsoleAnswers> {
  const file = answersPath();
  const abs = isAbsolute(file) ? file : resolve(process.cwd(), file);
  const mod = (await import(pathToFileURL(abs).href)) as { answers?: PlayConsoleAnswers };
  if (!mod.answers) throw new Error(`${abs} must export const answers`);
  return mod.answers;
}

type Page = import('playwright').Page;
type Locator = import('playwright').Locator;

function want(id: string): boolean {
  return wanted == null || wanted.has(id);
}

function log(msg: string) {
  console.log(`[play:console] ${msg}`);
}

async function visible(loc: Locator): Promise<boolean> {
  try {
    return await loc.first().isVisible({ timeout: 800 });
  } catch {
    return false;
  }
}

async function clickFirst(page: Page, labels: string[], role?: 'button' | 'link' | 'radio'): Promise<boolean> {
  for (const name of labels) {
    const exact = role
      ? page.getByRole(role, { name, exact: true })
      : page.getByRole('button', { name, exact: true });
    if (await visible(exact)) {
      const el = exact.first();
      if (!(await el.isEnabled().catch(() => false))) continue;
      await el.click({ timeout: 5_000 });
      return true;
    }
    const fuzzy = role
      ? page.getByRole(role, { name: new RegExp(`^${escapeRe(name)}$`, 'i') })
      : page.getByRole('button', { name: new RegExp(escapeRe(name), 'i') });
    if (await visible(fuzzy)) {
      const el = fuzzy.first();
      if (!(await el.isEnabled().catch(() => false))) continue;
      await el.click({ timeout: 5_000 });
      return true;
    }
    const text = page.getByText(name, { exact: true });
    if (await visible(text)) {
      await text.first().click({ timeout: 5_000 });
      return true;
    }
  }
  return false;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function dismiss(page: Page) {
  await clickFirst(page, [
    'Got it',
    'I understand',
    'Accept all',
    'Accept',
    'Not now',
    'No thanks',
    'Close',
    'Anladım',
    'Kabul et',
    'Tümünü kabul et',
    'Şimdi değil',
  ]);
}

async function shot(page: Page, name: string) {
  mkdirSync(SHOTS, { recursive: true });
  const file = join(SHOTS, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch(() => undefined);
}

async function clickNext(page: Page): Promise<boolean> {
  return clickFirst(page, ['Save and next', 'Save', 'Next', 'Continue', 'Kaydet ve sonraki', 'Kaydet', 'Sonraki', 'Devam']);
}

async function clickSubmit(page: Page): Promise<boolean> {
  return clickFirst(page, ['Submit', 'Apply', 'Save', 'Confirm', 'Gönder', 'Uygula', 'Kaydet', 'Onayla']);
}

async function chooseYesNo(page: Page, yes: boolean): Promise<boolean> {
  const labels = yes ? ['Yes', 'Evet'] : ['No', 'Hayır'];
  if (await clickFirst(page, labels, 'radio')) return true;
  return clickFirst(page, labels);
}

async function fillInput(page: Page, value: string, names: string[]): Promise<boolean> {
  for (const name of names) {
    const byRole = page.getByRole('textbox', { name: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') });
    if (await visible(byRole)) {
      await byRole.first().fill(value);
      return true;
    }
    const byPlaceholder = page.getByPlaceholder(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
    if (await visible(byPlaceholder)) {
      await byPlaceholder.first().fill(value);
      return true;
    }
    const byLabel = page.getByLabel(name, { exact: false });
    const n = await byLabel.count();
    for (let i = 0; i < n; i++) {
      const el = byLabel.nth(i);
      if (!(await visible(el))) continue;
      const tag = await el.evaluate((node) => node.tagName.toLowerCase());
      if (tag === 'a' || tag === 'button') continue;
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        await el.fill(value);
        return true;
      }
    }
  }
  const box = page.locator('input[type="url"], input[type="email"], input[type="text"], textarea').first();
  if (await visible(box)) {
    await box.fill(value);
    return true;
  }
  return false;
}

async function cardAction(page: Page, heading: string[]): Promise<'skip' | 'opened' | 'missing'> {
  for (const h of heading) {
    const head = page.getByRole('heading', { name: h, exact: false }).first();
    if (!(await visible(head))) continue;
    const card = page.locator('section, mat-card, [class*="card"], [class*="Card"]').filter({ has: page.getByRole('heading', { name: h, exact: false }) }).first();
    const scope = (await card.count()) ? card : head.locator('xpath=ancestor::*[self::section or contains(@class,"card") or contains(@class,"Card")][1]');
    const done = scope.getByText(/completed|tamamlandı|complete/i);
    if (await visible(done)) {
      log(`skip ${h} (already completed)`);
      return 'skip';
    }
    const start = scope.getByRole('button', {
      name: /^(start|manage|başla|yönet|edit|düzenle|start declaration|start questionnaire|beyan başlat|ankete başla)$/i,
    }).first();
    if (await visible(start)) {
      await start.click();
      await page.waitForTimeout(800);
      return 'opened';
    }
    const decl = scope.getByRole('button', { name: /declaration|questionnaire|beyan|anket|start|başla|manage|yönet/i }).first();
    if (await visible(decl)) {
      await decl.click();
      await page.waitForTimeout(800);
      return 'opened';
    }
    const anyBtn = scope.getByRole('button').first();
    if (await visible(anyBtn)) {
      await anyBtn.click();
      await page.waitForTimeout(800);
      return 'opened';
    }
  }
  return 'missing';
}

async function gotoWithRetry(page: Page, url: string) {
  log(`navigating ${url}`);
  try {
    await page.goto(url, { waitUntil: 'commit', timeout: 90_000 });
  } catch (err) {
    log(`goto commit failed (${err instanceof Error ? err.message : err}); retrying`);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  }
  log(`url now ${page.url()}`);
}

async function acceptConsoleTerms(page: Page) {
  const url = page.url();
  if (!/accept-terms/.test(url)) return;
  log('Play Console terms page — accepting');
  const box = page.getByRole('checkbox').first();
  if (await visible(box)) {
    const on = await box.isChecked().catch(() => false);
    if (!on) await box.check({ force: true }).catch(async () => box.click());
  }
  await clickFirst(page, [
    'Accept',
    'I agree',
    'Agree',
    'Continue',
    'Kabul et',
    'Kabul ediyorum',
    'Devam',
  ]);
  await page.waitForTimeout(1500);
}

async function waitForSignedIn(page: Page) {
  let last = '';
  const deadline = Date.now() + LOGIN_MS;
  while (Date.now() < deadline) {
    const url = page.url();
    if (url !== last) {
      log(`waiting for console, url: ${url || 'about:blank'}`);
      if (/accounts\.google\.com/.test(url)) {
        log('Google sign-in is showing. Complete login / 2FA in that window.');
      }
      last = url;
    }
    await dismiss(page);
    if (/accept-terms/.test(page.url())) {
      try {
        await acceptConsoleTerms(page);
      } catch (err) {
        log(`terms click skipped (${err instanceof Error ? err.message : err})`);
      }
    }
    const onConsole =
      /play\.google\.com\/console/.test(page.url()) && !/accounts\.google\.com/.test(page.url());
    const pastTerms = onConsole && !/accept-terms/.test(page.url());
    if (pastTerms) return;
    await page.waitForTimeout(1500);
  }
  throw new Error(`Still not in Play Console after login wait. Last URL: ${page.url()}`);
}

function consoleUnit(page: Page): string {
  return page.url().match(/\/u\/(\d+)\//)?.[1] ?? '1';
}

function appIdFromUrl(page: Page): string | undefined {
  return page.url().match(/\/app\/(\d+)/)?.[1];
}

function appContentUrl(page: Page, developerId: string, appId: string, path = 'overview'): string {
  const unit = consoleUnit(page);
  return `https://play.google.com/console/u/${unit}/developers/${developerId}/app/${appId}/app-content/${path}?hl=en`;
}

async function gotoAppContentPath(page: Page, a: PlayConsoleAnswers, path: string) {
  const appId = a.appId || appIdFromUrl(page);
  if (!appId) return false;
  await gotoWithRetry(page, appContentUrl(page, a.developerId, appId, path));
  await page.waitForTimeout(1200);
  await dismiss(page);
  return true;
}

async function dumpAppList(page: Page) {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, '01-app-list.png'), fullPage: true }).catch(() => undefined);
  const info = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a')].map((a) => ({
      href: a.href,
      text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140),
    }));
    const debug = [...document.querySelectorAll('[debug-id]')]
      .slice(0, 120)
      .map((el) => ({
        id: el.getAttribute('debug-id'),
        tag: el.tagName,
        text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100),
      }));
    const rows = [...document.querySelectorAll('[role="row"], tr, console-app-list-item, [class*="app-row"]')].map((el) =>
      (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160),
    );
    return {
      title: document.title,
      url: location.href,
      walkLinks: links.filter((x) => /app\//i.test(`${x.href} ${x.text}`)).slice(0, 40),
      debug: debug.filter((x) => /app|walk|list/i.test(`${x.id} ${x.text}`)).slice(0, 60),
      rows: rows.filter(Boolean).slice(0, 30),
    };
  });
  writeFileSync(join(SHOTS, 'app-list.json'), JSON.stringify(info, null, 2));
  log(`dumped app list (${info.walkLinks.length} links, ${info.rows.length} rows)`);
}

async function openListedApp(page: Page, a: PlayConsoleAnswers) {
  await page.waitForTimeout(2500);
  await dumpAppList(page);
  await clickFirst(page, ['Draft', 'Taslak']);
  await page.waitForTimeout(800);

  const tries: Array<{ name: string; loc: Locator }> = [
    { name: 'row', loc: page.getByRole('row', { name: new RegExp(escapeRe(a.listingTitle), 'i') }) },
    { name: 'link-role', loc: page.getByRole('link', { name: a.listingTitle, exact: true }) },
    { name: 'href-app', loc: page.locator('a[href*="/app/"]').filter({ hasText: a.listingTitle }) },
    { name: 'pkg', loc: page.getByText(a.packageName, { exact: true }) },
    { name: 'title-text', loc: page.getByText(a.listingTitle, { exact: true }) },
  ];

  for (const t of tries) {
    if (!(await t.loc.count())) continue;
    log(`trying click ${t.name}`);
    await t.loc.first().click({ force: true }).catch(() => undefined);
    try {
      await page.waitForURL(/\/app\/\d+/, { timeout: 8_000 });
      log(`opened app ${page.url()}`);
      return;
    } catch {
      log(`still ${page.url()} after ${t.name}`);
    }
  }

  await dumpAppList(page);
  throw new Error(`Clicked but still on ${page.url()} — ${a.listingTitle} did not open. See store/play/console-run/app-list.json`);
}

async function openAppContent(page: Page, a: PlayConsoleAnswers) {
  const list = `https://play.google.com/console/u/1/developers/${a.developerId}/app-list?hl=en`;
  log('Open Play Console. Sign in in the Chrome window if asked (2FA included).');
  await page.bringToFront();
  await gotoWithRetry(page, list);
  await waitForSignedIn(page);
  const signedList = `https://play.google.com/console/u/${consoleUnit(page)}/developers/${a.developerId}/app-list?hl=en`;
  if (!/app-list/.test(page.url())) await gotoWithRetry(page, signedList);
  log('Signed in.');
  await page.waitForTimeout(2000);
  await shot(page, '01-app-list');
  await openListedApp(page, a);
  await dismiss(page);
  await shot(page, '02-app-home');

  if (!/\/app\/\d+/.test(page.url()) && a.appId) {
    await gotoWithRetry(
      page,
      `https://play.google.com/console/u/${consoleUnit(page)}/developers/${a.developerId}/app/${a.appId}/app-dashboard`,
    );
  }
  if (!/\/app\/\d+/.test(page.url())) {
    throw new Error(`Not inside an app dashboard: ${page.url()}`);
  }
  log(`dashboard ${page.url()}`);
  await page.waitForTimeout(2000);
  const nav = await page.evaluate(() =>
    [...document.querySelectorAll('a, [role="link"], [debug-id]')].map((el) => ({
      href: (el as HTMLAnchorElement).href || el.getAttribute('href'),
      text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      debug: el.getAttribute('debug-id'),
    })).filter((x) => x.text || x.debug),
  );
  mkdirSync(SHOTS, { recursive: true });
  writeFileSync(join(SHOTS, 'dashboard-nav.json'), JSON.stringify(nav.slice(0, 200), null, 2));
  await shot(page, '02-app-home');

  const navHit = nav.find((x) =>
    /app content|uygulama içeriği|policy|politika|privacy policy|gizlilik/i.test(`${x.text} ${x.debug}`),
  );
  log(`nav hint: ${navHit ? `${navHit.text} ${navHit.href ?? ''} ${navHit.debug ?? ''}` : 'none'}`);

  await clickFirst(page, ['Monitor and improve', 'İzle ve iyileştir'], 'link');
  await page.waitForTimeout(400);
  await clickFirst(page, ['Policy and programs', 'Policy & programs', 'Politika ve programlar', 'Policy', 'Politika'], 'link');
  await page.waitForTimeout(400);
  const opened = await clickFirst(page, ['App content', 'Uygulama içeriği'], 'link');
  if (!opened && navHit?.href && /play\.google\.com/.test(navHit.href)) {
    await gotoWithRetry(page, navHit.href);
  }
  await page.waitForTimeout(2000);
  if (!/\/app\/\d+/.test(page.url()) || /app-list/.test(page.url())) {
    throw new Error(`Bounced back to ${page.url()} instead of staying in ${a.listingTitle}. See store/play/console-run/dashboard-nav.json`);
  }
  await dismiss(page);
  await shot(page, '03-app-content');
  log(`app content ${page.url()}`);
}

async function fillPrivacy(page: Page, a: PlayConsoleAnswers) {
  const appId = a.appId || appIdFromUrl(page);
  if (appId) {
    const unit = consoleUnit(page);
    const direct = `https://play.google.com/console/u/${unit}/developers/${a.developerId}/app/${appId}/app-content/privacy-policy?hl=en`;
    await gotoWithRetry(page, direct);
    await page.waitForTimeout(1500);
    await dismiss(page);
  } else {
    const opened = await cardAction(page, ['Privacy policy', 'Gizlilik politikası']);
    if (opened === 'skip') return;
    if (opened === 'missing') {
      // Overview cards often use "Start declaration" — try a loose click.
      const loose = await clickFirst(page, ['Start declaration', 'Beyan başlat', 'Privacy policy', 'Gizlilik politikası']);
      if (!loose) log('privacy card not found — trying anyway');
      await page.waitForTimeout(1000);
    }
  }
  const filled = await fillInput(page, a.privacyUrl, [
    'Privacy policy URL',
    'Gizlilik politikası URL',
    'Privacy policy',
    'Website',
    'URL',
  ]);
  if (!filled) throw new Error(`Could not find a privacy URL field. Paste: ${a.privacyUrl}`);
  const saved = await clickSubmit(page);
  if (!saved) {
    // Save often enables only after blur; try again.
    await page.keyboard.press('Tab');
    await page.waitForTimeout(300);
    await clickSubmit(page);
  }
  await page.waitForTimeout(800);
  await shot(page, 'privacy');
  log('privacy policy saved');
}

async function fillAds(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'ads');
  const opened = await cardAction(page, ['Ads', 'Reklamlar']);
  if (opened === 'skip') return;
  await chooseYesNo(page, a.ads);
  await clickSubmit(page);
  await page.waitForTimeout(800);
  await shot(page, 'ads');
  log('ads saved');
}

async function fillAppAccess(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'app-access');
  const opened = await cardAction(page, ['App access', 'Uygulama erişimi', 'Sign in details']);
  if (opened === 'skip') return;
  const allAvailable =
    (await clickFirst(page, [
      'All functionality is available without any access restrictions',
      'All of my app’s functionality is available without special access',
      'No, all functionality is available',
      'All users will be able to understand and access my app’s full functionality',
    ])) || (await chooseYesNo(page, false));
  if (!allAvailable) log('app access: pick “no restricted access” if the script missed it');
  await clickSubmit(page);
  await page.waitForTimeout(800);
  await shot(page, 'app-access');
  log('app access saved');
}

function iarcShouldYes(question: string): boolean {
  const q = question.toLowerCase();
  if (/i agree|terms of|iarc.*agree|accept the/i.test(q)) return true;
  return false;
}

async function fillIarc(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'content-rating');
  const opened = await cardAction(page, ['Content ratings', 'İçerik derecelendirmeleri', 'Content rating']);
  if (opened === 'skip') return;
  await clickFirst(page, ['Start questionnaire', 'Start', 'Ankete başla', 'Başla']);
  await fillInput(page, a.contactEmail, ['Email', 'E-mail', 'E-posta']);
  await clickFirst(page, [
    'All Other App Types',
    'All other app types',
    'Diğer Tüm Uygulama Türleri',
    'Other',
  ]);
  await clickNext(page);

  for (let i = 0; i < 40; i++) {
    await dismiss(page);
    const body = ((await page.locator('h1, h2, h3, [class*="question"], main').allInnerTexts()).join('\n') || '').slice(0, 4000);
    if (/pegi|esrb|usar|classind|iarc rating|calculated rating|derecelendirme özeti/i.test(body)) {
      await shot(page, 'iarc-summary');
      await clickSubmit(page);
      log('IARC summary submitted');
      return;
    }
    const yes = iarcShouldYes(body);
    await chooseYesNo(page, yes);
    if (!(await clickNext(page))) {
      if (await clickSubmit(page)) {
        log('IARC submitted');
        return;
      }
      break;
    }
    await page.waitForTimeout(400);
  }
  await shot(page, 'iarc');
  log('IARC pass finished (confirm the certificate page if still open)');
}

async function fillAudience(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'target-audience-content');
  const opened = await cardAction(page, ['Target audience and content', 'Hedef kitle ve içerik', 'Target audience']);
  if (opened === 'skip') return;
  await chooseYesNo(page, a.designedForChildren);
  await clickNext(page);

  const groupMap: Record<string, string[]> = {
    '13-15': ['13-15', '13 – 15'],
    '16-17': ['16-17', '16 – 17'],
    '18+': ['18 and over', '18+', '18 and older', '18 ve üzeri'],
  };
  for (const g of a.ageGroups) {
    for (const label of groupMap[g] ?? [g]) {
      const box = page.getByRole('checkbox', { name: new RegExp(escapeRe(label), 'i') });
      if (await visible(box)) {
        await box.first().check({ force: true }).catch(async () => box.first().click());
        break;
      }
      await clickFirst(page, [label]);
    }
  }
  const under13 = page.getByRole('checkbox', { name: /under 13|12 and under|13 yaşından küçük/i });
  if (await visible(under13)) {
    const checked = await under13.first().isChecked().catch(() => false);
    if (checked) await under13.first().uncheck({ force: true }).catch(async () => under13.first().click());
  }
  await clickNext(page);

  await clickFirst(page, [
    'No, my app does not appeal to children',
    'It does not appeal to children',
    'Not appeal to children',
    'Çocuklara hitap etmiyor',
  ]);
  await chooseYesNo(page, a.appealsToChildren);
  await clickNext(page);
  await clickSubmit(page);
  await page.waitForTimeout(800);
  await shot(page, 'audience');
  log('target audience saved');
}

async function fillYesNoCard(page: Page, headings: string[], yes: boolean, shotName: string) {
  const opened = await cardAction(page, headings);
  if (opened === 'skip') return;
  // When we already navigated to the form URL, heading card may be absent — still answer.
  await chooseYesNo(page, yes);
  await clickSubmit(page);
  await page.waitForTimeout(600);
  await shot(page, shotName);
  log(`${shotName} saved`);
}

async function fillHealth(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'health');
  const opened = await cardAction(page, ['Health', 'Sağlık']);
  if (opened === 'skip') return;
  if (opened === 'missing') {
    // Already on direct path — continue
  }
  await chooseYesNo(page, a.medicalDevice);
  await clickNext(page);
  await chooseYesNo(page, a.medicalAdvice);
  await clickSubmit(page);
  await page.waitForTimeout(600);
  await shot(page, 'health');
  log('health saved');
}

async function expandAndCheck(page: Page, group: string, type: string) {
  const header = page.getByText(group, { exact: false }).first();
  if (await visible(header)) await header.click().catch(() => undefined);
  const box = page.getByRole('checkbox', { name: new RegExp(escapeRe(type), 'i') });
  if (await visible(box)) {
    await box.first().check({ force: true }).catch(async () => box.first().click());
    return;
  }
  await clickFirst(page, [type]);
}

async function fillDataSafety(page: Page, a: PlayConsoleAnswers) {
  await gotoAppContentPath(page, a, 'data-safety');
  const opened = await cardAction(page, ['Data safety', 'Veri güvenliği']);
  if (opened === 'skip') return;
  await chooseYesNo(page, a.dataSafety.collectsOrShares);
  await clickNext(page);

  if (a.dataSafety.collectsOrShares) {
    for (const t of a.dataSafety.types) {
      await expandAndCheck(page, t.group, t.type);
      if (t.otherDescription) {
        const other = page.getByLabel(/describe|açıkla|other info/i);
        if (await visible(other)) await other.first().fill(t.otherDescription);
      }
    }
    await clickNext(page);

    for (const t of a.dataSafety.types) {
      await clickFirst(page, ['Collected', 'Collected only', 'Toplanıyor'], 'radio').catch(() => undefined);
      if (t.collected && !t.shared) {
        await clickFirst(page, ['Collected', 'Data collected', 'Toplanan veri']);
      }
      const shared = page.getByRole('checkbox', { name: /shared|paylaş/i });
      if (await visible(shared)) {
        const on = await shared.first().isChecked().catch(() => false);
        if (on && !t.shared) await shared.first().uncheck({ force: true }).catch(async () => shared.first().click());
      }
      await chooseYesNo(page, t.ephemeral);
      if (t.optional) {
        await clickFirst(page, [
          'Users can choose whether this data is collected',
          'Optional',
          'Users can choose',
          'Kullanıcılar seçebilir',
        ]);
      }
      for (const p of t.purposes) {
        const box = page.getByRole('checkbox', { name: new RegExp(escapeRe(p), 'i') });
        if (await visible(box)) await box.first().check({ force: true }).catch(async () => box.first().click());
        else await clickFirst(page, [p]);
      }
      await clickNext(page);
    }
  }

  await chooseYesNo(page, a.dataSafety.encryptedInTransit);
  await clickNext(page);
  await chooseYesNo(page, a.dataSafety.usersCanRequestDeletion);
  await clickNext(page);
  await chooseYesNo(page, a.dataSafety.independentSecurityReview);
  await clickSubmit(page);
  await page.waitForTimeout(800);
  await shot(page, 'data-safety');
  log('data safety saved — review the preview before leaving');
}

async function backToHub(page: Page, a: PlayConsoleAnswers) {
  const id = appIdFromUrl(page) ?? a.appId;
  if (id) {
    await gotoWithRetry(page, appContentUrl(page, a.developerId, id, 'overview'));
    await page.waitForTimeout(800);
    return;
  }
  await clickFirst(page, ['App content', 'Uygulama içeriği'], 'link');
}

async function fillStoreSettings(page: Page, a: PlayConsoleAnswers) {
  const id = a.appId || appIdFromUrl(page);
  if (!id) return;
  const unit = consoleUnit(page);
  await gotoWithRetry(
    page,
    `https://play.google.com/console/u/${unit}/developers/${a.developerId}/app/${id}/store-settings?hl=en`,
  );
  await page.waitForTimeout(1500);
  await clickFirst(page, ['Game', 'Oyun']);
  await page.waitForTimeout(400);
  await clickFirst(page, ['Puzzle', 'Bulmaca']);
  await fillInput(page, a.contactEmail, ['Email', 'E-mail', 'E-posta', 'Support email']);
  await fillInput(page, 'https://muhtalipdede.github.io', ['Website', 'Web sitesi', 'Phone']);
  await clickSubmit(page);
  await page.waitForTimeout(800);
  await shot(page, 'store-settings');
  log('store settings saved (category/contact — verify in Console)');
}

async function runSection(id: string, fn: () => Promise<void>) {
  if (!want(id)) return;
  try {
    log(`→ ${id}`);
    await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log(`! ${id} failed: ${msg}`);
    writeFileSync(join(SHOTS, `${id}-error.txt`), msg);
  }
}

async function main() {
  const answers = await loadAnswers();
  log(`app ${answers.listingTitle} (${answers.packageName})`);
  mkdirSync(PROFILE, { recursive: true });
  mkdirSync(SHOTS, { recursive: true });

  let playwright: typeof import('playwright');
  try {
    playwright = await import('playwright');
  } catch {
    console.error(
      'Install Playwright in google-play-console:\n  cd ../google-play-console && npm install && npx playwright install chrome',
    );
    process.exit(1);
  }

  const launchOpts = {
    headless: false,
    viewport: { width: 1440, height: 960 },
    locale: 'en-US',
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-first-run',
      '--no-default-browser-check',
    ],
  };

  let context;
  try {
    context = await playwright.chromium.launchPersistentContext(PROFILE, {
      ...launchOpts,
      channel: 'chrome',
    });
  } catch (err) {
    log(`System Chrome launch failed (${err instanceof Error ? err.message : err}); using Chromium.`);
    context = await playwright.chromium.launchPersistentContext(PROFILE, launchOpts);
  }

  context.on('page', (p) => {
    log(`new tab: ${p.url() || 'about:blank'}`);
  });

  const page = context.pages()[0] ?? (await context.newPage());
  page.setDefaultTimeout(STEP_MS);
  await page.bringToFront();

  try {
    await openAppContent(page, answers);
    if (loginOnly) {
      log('Login saved. Re-run without --login-only to fill forms.');
      return;
    }

    await runSection('privacy', () => fillPrivacy(page, answers));
    await backToHub(page, answers);
    await runSection('ads', () => fillAds(page, answers));
    await backToHub(page, answers);
    await runSection('access', () => fillAppAccess(page, answers));
    await backToHub(page, answers);
    await runSection('iarc', () => fillIarc(page, answers));
    await backToHub(page, answers);
    await runSection('news', async () => {
      await gotoAppContentPath(page, answers, 'news-app');
      await fillYesNoCard(page, ['News apps', 'News', 'Haber'], answers.newsApp, 'news');
    });
    await backToHub(page, answers);
    await runSection('covid', async () => {
      await gotoAppContentPath(page, answers, 'covid-19-apps');
      await fillYesNoCard(page, ['COVID-19', 'Covid'], answers.covidApp, 'covid');
    });
    await backToHub(page, answers);
    await runSection('government', async () => {
      await gotoAppContentPath(page, answers, 'government-apps');
      await fillYesNoCard(page, ['Government apps', 'Government', 'Devlet'], answers.governmentApp, 'government');
    });
    await backToHub(page, answers);
    await runSection('financial', async () => {
      await gotoAppContentPath(page, answers, 'financial-features');
      await fillYesNoCard(page, ['Financial features', 'Financial', 'Finansal'], answers.financialFeatures, 'financial');
    });
    await backToHub(page, answers);
    await runSection('health', () => fillHealth(page, answers));
    await backToHub(page, answers);
    await runSection('data-safety', () => fillDataSafety(page, answers));
    await backToHub(page, answers);
    await runSection('audience', () => fillAudience(page, answers));
    await backToHub(page, answers);
    await runSection('store-settings', () => fillStoreSettings(page, answers));
    await shot(page, '99-done');
    log('Done. Confirm App content statuses in the Chrome window.');
    log('Then: Dashboard → finish checklist → Publishing overview → Send for review.');
  } catch (err) {
    const msg = err instanceof Error ? err.stack ?? err.message : String(err);
    log(`failed: ${msg}`);
    log(`last url: ${page.url()}`);
    mkdirSync(SHOTS, { recursive: true });
    writeFileSync(join(SHOTS, 'error.txt'), `${msg}\n${page.url()}\n`);
    await shot(page, 'error');
  } finally {
    if (keepOpen) {
      log('Leaving Chrome open. Ctrl+C here when you are finished.');
      await new Promise(() => undefined);
    } else {
      await context.close();
    }
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
