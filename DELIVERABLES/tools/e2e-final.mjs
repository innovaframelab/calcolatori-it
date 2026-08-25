// Final interactive E2E with screenshot + better result detection
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const URL = process.env.E2E_URL || 'http://localhost:8765/calcolatore-tfr.html';
const SHOT_DIR = path.join(__dirname, 'EVIDENCE', 'e2e-screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGE: ' + (e.message || e)));

console.log('[e2e-final] loading', URL);
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
await page.waitForTimeout(1500);

// Screenshot BEFORE (default values)
await page.screenshot({ path: path.join(SHOT_DIR, '01-before-click.png'), fullPage: false });
console.log('[e2e-final] screenshot 01-before-click.png');

// Fill the test case
await page.locator('#retribuzioneLordaAnnua').fill('28000');
await page.locator('#anniServizio').fill('10');
await page.locator('#dataAssunzione').fill('2014-01-01');
await page.waitForTimeout(300);

// Screenshot AFTER fill, BEFORE click
await page.screenshot({ path: path.join(SHOT_DIR, '02-filled-pre-click.png'), fullPage: false });
console.log('[e2e-final] screenshot 02-filled-pre-click.png');

// Click Calcola
await page.locator('button:has-text("Calcola")').first().click();
await page.waitForTimeout(2000);

// Screenshot AFTER click
await page.screenshot({ path: path.join(SHOT_DIR, '03-after-click.png'), fullPage: true });
console.log('[e2e-final] screenshot 03-after-click.png');

// Extract result values via text scraping — look for currency values
const text = await page.locator('body').innerText();

// Find lines with "€" or numbers near TFR labels
const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);
const result = {};
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (/TFR\s*netto/i.test(l) && i+1 < lines.length) result.tfrNetto = lines[i+1];
  if (/TFR\s*lordo\s*rivalutato/i.test(l) && i+1 < lines.length) result.tfrRivalutato = lines[i+1];
  if (/imposta\s*sostitutiva/i.test(l) && i+1 < lines.length) result.impostaStimata = lines[i+1];
  if (/rivalutazione\s*ISTAT\s*complessiva/i.test(l) && i+1 < lines.length) result.rivalutazioneTotale = lines[i+1];
  if (/TFR\s*lordo\s*\(senza/i.test(l) && i+1 < lines.length) result.tfrLordo = lines[i+1];
  if (/accantonamento\s*annuo/i.test(l) && i+1 < lines.length) result.accantonamentoAnnuo = lines[i+1];
  if (/tasso\s*di\s*rivalutazione\s*effettivo/i.test(l) && i+1 < lines.length) result.tassoRivalutazioneEffettivo = lines[i+1];
  if (/aliquota\s*media\s*applicata/i.test(l) && i+1 < lines.length) result.aliquotaApplicata = lines[i+1];
}

console.log('[e2e-final] result:', JSON.stringify(result, null, 2));
console.log('[e2e-final] console errors:', errors.length);

await browser.close();

const out = { url: URL, result, consoleErrors: errors.length, errorSamples: errors.slice(0, 3) };
fs.writeFileSync(path.join(SHOT_DIR, 'e2e-result.json'), JSON.stringify(out, null, 2));
console.log('[e2e-final] done. screenshots in', SHOT_DIR);
