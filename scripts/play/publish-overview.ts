#!/usr/bin/env npx tsx
/** Open Publishing overview and attempt Send for review / Publish. */
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

async function main() {
  const PROFILE = join(homedir(), '.playwright', 'play-console');
  const appId = process.argv.find((a) => a.startsWith('--app='))?.slice('--app='.length) ?? '4973440454306079306';
  const developerId = '6862159926694466208';
  const shots = join(process.cwd(), '../merge-colors-app/store/play/console-run');
  mkdirSync(shots, { recursive: true });

  const context = await chromium.launchPersistentContext(PROFILE, {
    headless: false,
    channel: 'chrome',
    viewport: { width: 1440, height: 960 },
    locale: 'en-US',
  });
  const page = context.pages()[0] ?? (await context.newPage());
  const url = `https://play.google.com/console/u/0/developers/${developerId}/app/${appId}/publishing`;
  console.log('goto', url);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForTimeout(5000);
  console.log('url', page.url());
  await page.screenshot({ path: join(shots, 'publishing-overview.png'), fullPage: true });

  for (const label of [
    'Send app for review',
    'Send for review',
    'Publish your app',
    'Publish',
    'Start rollout to Production',
    'Rollout',
    'Roll out',
  ]) {
    const btn = page.getByRole('button', { name: new RegExp(label, 'i') }).first();
    if (await btn.isVisible().catch(() => false)) {
      const disabled = await btn.isDisabled().catch(() => false);
      console.log(`button "${label}" visible disabled=${disabled}`);
      if (!disabled) {
        await btn.click();
        await page.waitForTimeout(2500);
      }
    }
  }

  await page.screenshot({ path: join(shots, 'publishing-after.png'), fullPage: true });
  const text = ((await page.locator('main').innerText().catch(() => page.innerText())) || '').slice(0, 3000);
  console.log('---\n' + text);
  await context.close();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
