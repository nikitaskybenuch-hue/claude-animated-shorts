import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs'; import path from 'path'; import url from 'url';
const dir = path.dirname(url.fileURLToPath(import.meta.url));
let [,, mode, a, b, outDir] = process.argv; if (mode==='still'||mode==='events') outDir = outDir || b;
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const ctxB = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: mode === 'still' ? 1 : 2 });
const page = await ctxB.newPage();
page.on('console', m => console.log('page:', m.text())); page.on('pageerror', e => console.log('ERR', e.message));
await page.goto('file://' + dir + '/index.html');
const info = await page.evaluate(() => window.dry());
if (mode === 'events') { fs.writeFileSync(outDir + '/events.json', JSON.stringify(info)); console.log('events', info.ev.length, 'kicks', info.kicks.length); await browser.close(); process.exit(0); }
if (mode === 'still') { for (const t of a.split(',').map(Number)) { await page.evaluate(t => window.at(t), t); await page.screenshot({ path: `${outDir}/s_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }); } }
else { const f0 = +a, f1 = +b; for (let f = f0; f < f1; f++) { await page.evaluate(t => window.at(t), f / 30); await page.screenshot({ path: `${outDir}/f_${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); } }
await browser.close();
