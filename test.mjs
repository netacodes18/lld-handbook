// Browser tests against dist/ using the locally installed Edge or Chrome.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dist = path.resolve('dist');
const at = f => pathToFileURL(path.join(dist, f)).href;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
// Stub the visit counter so tests stay offline.
await page.route('https://gc.zgo.at/**', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
const errors = [];
page.on('pageerror', e => errors.push(`${page.url()}: ${e.message}`));
page.on('console', m => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));

let failed = 0;
async function test(name, fn) {
  try { await fn(); console.log('ok  ', name); }
  catch (e) { failed++; console.log('FAIL', name, '-', e.message.split('\n')[0]); }
}
const count = s => page.locator(s).count();

await test('every page loads, with content and no broken local links', async () => {
  const bad = [];
  for (const f of fs.readdirSync(dist).filter(f => f.endsWith('.html') && !/^google\w+\.html$/.test(f))) {
    await page.goto(at(f));
    if (!(await page.locator('main h1').count())) bad.push(f + ' has no heading');
    const refs = await page.$$eval('a[href], img[src]', els => els.map(e => e.getAttribute('href') || e.getAttribute('src')));
    for (const r of refs) if (r && !/^(https?:|data:|#)/.test(r) && !fs.existsSync(path.join(dist, r))) bad.push(`${f} -> ${r}`);
  }
  assert.deepEqual(bad.slice(0, 5), []);
});

await test('search finds a page and Enter opens it', async () => {
  await page.goto(at('index.html'));
  await page.keyboard.press('Control+k');
  await page.fill('#q', 'splitwise');
  await page.keyboard.press('Enter');
  await page.waitForURL(/p-splitwise\.html/);
});

await test('listing filters by name and difficulty', async () => {
  await page.goto(at('problems.html'));
  await page.fill('#filter', 'chess');
  assert.equal(await count('.row:visible'), 1);
  assert.equal(await count('.group:visible'), 1);
  await page.fill('#filter', '');
  await page.click('[data-g="Easy"]');
  assert.equal(await count('.row:visible'), 7);
  await page.fill('#filter', 'zzzz');
  assert.ok(await page.isVisible('#empty'));
});

await test('tabs, language, file picker and diagram zoom', async () => {
  await page.goto(at('p-parking-lot.html'));
  await page.click('[data-tab="code"]');
  await page.click('[data-lang="python"]');
  assert.match(await page.textContent('.codebar span'), /\.py/);
  await page.click('[data-file="1"]');
  assert.equal(await page.getAttribute('[data-file="1"]', 'class'), 'on');
  await page.click('[data-tab="diagram"]');
  await page.click('.diagram');
  assert.ok(await page.isVisible('#zoom img'));
  await page.keyboard.press('Escape');
  assert.ok(!(await page.isVisible('#zoom')));
});

await test('mark as done persists and updates progress', async () => {
  await page.goto(at('dp-strategy.html'));
  await page.click('#mark');
  await page.reload();
  assert.match(await page.textContent('#mark'), /Completed/);
  await page.goto(at('index.html'));
  assert.match(await page.textContent('.progress'), /1\/67/);
});

await test('progress exports, imports by merging, and rejects bad files', async () => {
  await page.goto(at('index.html'));
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
  assert.deepEqual(JSON.parse(fs.readFileSync(await download.path(), 'utf8')).done, ['dp-strategy']);
  const upload = text => page.setInputFiles('#import', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await upload(JSON.stringify({ done: ['p-atm', 'nonsense'] }));
  await page.waitForFunction(() => document.querySelector('.progress').textContent.includes('2/67'));
  await upload('not json');
  await page.waitForFunction(() => document.querySelector('#backupmsg').textContent.includes('not a progress'));
  assert.match(await page.textContent('.progress'), /2\/67/);
});

await test('guides render and their shortcuts scroll', async () => {
  await page.goto(at('concepts.html'));
  assert.equal(await count('.guides h2'), 6);
  await page.click('[data-jump] >> nth=5');
  await page.waitForFunction(() => scrollY > 500);
});

await test('theme toggle persists across pages', async () => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const before = await theme();
  await page.click('#theme');
  await page.goto(at('oop.html'));
  assert.notEqual(await theme(), before);
});

await test('old #links redirect', async () => {
  await page.goto(at('index.html') + '#p-atm');
  await page.waitForURL(/p-atm\.html/);
});

await test('no horizontal scrolling on a phone, and the menu opens', async () => {
  await page.setViewportSize({ width: 375, height: 700 });
  for (const f of ['index.html', 'problems.html', 'p-parking-lot.html', 'oop-interfaces.html', 'concepts.html']) {
    await page.goto(at(f));
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(extra <= 0, `${f} overflows by ${extra}px`);
  }
  await page.click('#menu');
  assert.ok(await page.isVisible('#side'));
});

await test('no script errors', async () => assert.deepEqual(errors.slice(0, 5), []));
await browser.close();
process.exit(failed ? 1 : 0);
