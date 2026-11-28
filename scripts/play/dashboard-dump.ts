#!/usr/bin/env npx tsx
/** Dump Merge Colors dashboard checklist blockers. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

async function main() {
  const PROFILE = join(homedir(), '.playwright', 'play-console');
  const shots = join(process.cwd(), '../merge-colors-app/store/play/console-run');
  mkdirSync(shots, { recursive: true });
  const context = await chromium.launchPersistentContext(PROFILE, {
    headless: false,
    channel: 'chrome',
    viewport: { width: 1440, height: 960 },
    locale: 'en-US',
  });
  const page = context.pages()[0] ?? (await context.newPage());
  const url =
    'https://play.google.com/console/u/0/developers/6862159926694466208/app/4973440454306079306/app-dashboard?hl=en';
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: join(shots, 'dashboard-checklist.png'), fullPage: true });
  const text = await page.evaluate(() => (document.querySelector('main')?.innerText || document.body.innerText || '').slice(0, 5000));
  writeFileSync(join(shots, 'dashboard-checklist.txt'), text);
  console.log(text);
  await context.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
