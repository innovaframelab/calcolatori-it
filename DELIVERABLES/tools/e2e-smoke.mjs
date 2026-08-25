// Interactive E2E test for /out/calcolatore-tfr.html (static export)
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const URL = process.env.E2E_URL || 'http://localhost:8765/calcolatore-tfr.html';

const out = {};
console.log('[e2e] loading', URL);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();

const consoleErrors = [];
const pageErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => pageErrors.push(String(e.message || e)));

try {
  const r = await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
  out.httpStatus = r?.status();
  out.url = page.url();
  // Wait for hydration
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(2000);

  // Check form fields exist
  const fieldIds = ['retribuzioneLordaAnnua', 'anniServizio', 'dataAssunzione', 'inflazioneStimata', 'tassazioneMedia'];
  const fieldInfo = {};
  for (const id of fieldIds) {
    const el = await page.locator(`#${id}`).first();
    const exists = await el.count() > 0;
    const value = exists ? await el.inputValue().catch(() => null) : null;
    const type = exists ? await el.getAttribute('type').catch(() => null) : null;
    fieldInfo[id] = { exists, value, type };
  }
  out.fieldInfo = fieldInfo;

  // Find Calcola button
  const calcolaBtn = page.locator('button:has-text("Calcola")').first();
  const btnExists = await calcolaBtn.count() > 0;
  out.calcolaButton = { exists: btnExists };

  if (btnExists) {
    // Fill values
    await page.locator('#retribuzioneLordaAnnua').fill('28000');
    await page.locator('#anniServizio').fill('10');
    await page.locator('#dataAssunzione').fill('2014-01-01');
    // Click Calcola
    await calcolaBtn.click();
    await page.waitForTimeout(1500);

    // Check for TFR result
    const resultText = await page.locator('body').innerText();
    out.resultTextSnippet = resultText.substring(0, 2500);

    // Look for € sign + a number > 0
    const tfrMatch = resultText.match(/[Tt][Ff][Rr]\s*(?:netto|lordo|rivalutato|stimato|complessivo)?[^€\d]{0,40}([0-9.,]+)\s*€?/);
    out.tfrRegexHit = tfrMatch ? tfrMatch[1] : null;
    out.tfrNettoFound = /TFR\s*netto/i.test(resultText);
    out.importoEuroFound = /€\s*[0-9]/i.test(resultText);
  }

  out.consoleErrors = consoleErrors;
  out.pageErrors = pageErrors;
} catch (e) {
  out.fatal = String(e.message || e);
  out.stack = e.stack;
}

await browser.close();
console.log(JSON.stringify(out, null, 2));
