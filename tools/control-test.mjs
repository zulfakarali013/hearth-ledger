// Clicks through every control of the site in headless Chromium and checks each one does what it says.
// Usage: node tools/control-test.mjs   (prints one line per check and a pass count)

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = new URL('../app/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  try { res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(8095);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('dialog', (d) => d.accept());
const results = [];
const check = (name, ok) => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name); };
const go = async (hash) => { await page.goto(`http://localhost:8095/${hash}`); await page.waitForFunction(() => window.__shotReady === true); };
const ready = () => page.waitForFunction(() => window.__shotReady === true);
const count = () => page.evaluate(() => JSON.parse(localStorage.getItem('hearth-ledger-v1') || '{"txns":[]}').txns.length);

await go('#/');
for (const link of ['transactions', 'budget', 'bills', 'goals', 'debts', 'reports', 'guide', 'settings', '']) {
  await page.click(`#nav a[href="#/${link}"]`); await ready();
  check(`nav link #/${link} opens its page`, (await page.locator('main h1').count()) === 1);
}

await go('#/transactions');
const before = (await page.locator('.ledger tbody tr').count());
await page.fill('[name="payee"]', 'Test Bakery'); await page.fill('[name="amount"]', '12.34'); await page.click('[data-save]'); await ready();
check('add transaction adds a ledger row', (await page.locator('.ledger tbody tr').count()) === before + 1 && (await page.locator('text=Test Bakery').count()) > 0);
await page.click('[data-save]'); // empty form
await page.fill('[name="payee"]', 'X'); await page.click('[data-save]');
check('form refuses an empty amount', (await page.locator('[data-error]').innerText()).length > 0);
await page.locator('tr', { hasText: 'Test Bakery' }).locator('[data-edit]').click(); await ready();
await page.fill('[name="amount"]', '20.00'); await page.click('[data-save]'); await ready();
check('edit transaction saves the new amount', (await page.locator('tr', { hasText: 'Test Bakery' }).innerText()).includes('20.00'));
await page.selectOption('[data-f="cat"]', 'groceries');
const rows = await page.locator('.ledger tbody tr .cat').allInnerTexts();
check('category filter shows only that category', rows.length > 0 && rows.every((r) => r === 'Groceries'));
await page.selectOption('[data-f="cat"]', 'all');
await page.fill('[data-f="q"]', 'bakery');
check('search filters by payee', (await page.locator('.ledger tbody tr').count()) === 1);
await page.fill('[data-f="q"]', '');
await page.locator('tr', { hasText: 'Test Bakery' }).locator('[data-del]').click(); await ready();
check('delete removes the row', (await page.locator('.ledger tr', { hasText: 'Test Bakery' }).count()) === 0);
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-export]')]);
check('export CSV downloads a file', dl.suggestedFilename().endsWith('.csv'));
const n0 = await count();
await page.setInputFiles('[data-import]', { name: 'bank.csv', mimeType: 'text/csv', buffer: Buffer.from('Date,Description,Amount,Category\n2026-11-02,Corner shop,-8.50,Groceries\n2026-11-03,Refund,15.00,\nbad,row,x,\n') });
await page.waitForTimeout(400);
check('import CSV adds 2 rows and skips the bad one', (await count()) === n0 + 2);

await go('#/budget');
await page.fill('[data-plan="dining"]', '200'); await page.press('[data-plan="dining"]', 'Tab'); await ready();
check('editing a plan changes the zero-based line', (await page.locator('.zero').innerText()).includes('over-assigned'));
await page.fill('[data-plan="dining"]', '180'); await page.press('[data-plan="dining"]', 'Tab'); await ready();
check('plan back at $0 unassigned', (await page.locator('.zero').innerText()).includes('$0.00 unassigned'));

await go('#/bills');
const overdue = await page.locator('.pill.overdue').count();
await page.locator('tr', { hasText: 'Water & Sewer' }).locator('[data-pay]').click(); await ready();
check('mark bill paid clears the overdue bill', overdue === 1 && (await page.locator('.pill.overdue').count()) === 0);
check('self-check strip clears the overdue flag', !(await page.locator('#audit').innerText()).includes('overdue'));

await go('#/goals');
const g0 = await page.locator('.goal').first().locator('.goal-fig b').innerText();
await page.fill('[data-amt="emergency"]', '100'); await page.click('[data-add="emergency"]'); await ready();
check('add money to a goal raises its saved amount', (await page.locator('.goal').first().locator('.goal-fig b').innerText()) !== g0);

await go('#/debts');
const d0 = await page.locator('.plan-card.chosen .big').innerText();
await page.fill('[data-extra]', '600'); await page.press('[data-extra]', 'Tab'); await ready();
check('raising the extra payment brings debt-free sooner', (await page.locator('.plan-card.chosen .big').innerText()) !== d0);
await page.check('[name="method"][value="snowball"]'); await ready();
check('switching to snowball selects that plan', (await page.locator('.plan-card.chosen h3').innerText()).startsWith('Snowball'));

await go('#/guide');
await page.locator('[data-check]').first().check(); await ready();
check('checklist tick is saved', (await page.locator('.card h2', { hasText: 'Monthly checklist' }).innerText()).includes('1/8'));

await go('#/settings');
await page.selectOption('[data-currency]', 'EUR'); await page.fill('[data-name]', 'Test home'); await page.click('[data-save-household]'); await ready();
check('settings change name and currency', (await page.locator('#household-name').innerText()) === 'Test home' && (await page.locator('.accounts').innerText()).includes('€'));
const [bk] = await Promise.all([page.waitForEvent('download'), page.click('[data-backup]')]);
check('backup downloads JSON', bk.suggestedFilename().endsWith('.json'));
await page.click('[data-reset]'); await ready();
check('reset to demo restores the Reyes household', (await page.locator('#household-name').innerText()) === 'Reyes household');

await go('#/');
await page.selectOption('#month-pick', { index: 2 }); await ready();
check('month picker shows an earlier month', (await page.locator('main h1').innerText()).includes('closed month'));

check('no page errors', errors.length === 0);
if (errors.length) console.log(errors);
console.log(`${results.filter(Boolean).length}/${results.length} pass`);
await browser.close();
server.close();
