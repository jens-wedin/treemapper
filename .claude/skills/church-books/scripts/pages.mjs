// Opens people's pages in a browser: node pages.mjs <address> <tree> <ids...>
import { chromium } from '@playwright/test';
const [, , base, tree, ...ids] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage();
const bad = [];
page.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
for (const id of ids) {
  await page.goto(`${base}/${tree}/person/${id}`, { waitUntil: 'networkidle' });
  console.log(id, await page.evaluate(() => `${document.querySelector('h1')?.textContent}, ${document.images.length} pictures, ${[...document.images].filter(i => i.complete && !i.naturalWidth).length} broken`));
}
const issues = await (await fetch(`${base}/api/issues?tree=${tree}`)).json();
console.log('issues', issues.total, JSON.stringify(issues.severityCounts));
console.log(bad.length ? 'BAD ' + bad.join('\n') : 'all answers fine');
await browser.close();
process.exit(bad.length ? 1 : 0);
