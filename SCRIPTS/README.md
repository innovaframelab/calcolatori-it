# SCRIPTS

Script Playwright / browser-use / lighthouse usati dai worker durante gli audit.

## File principali

- `audit.mjs` (19KB) — Script principale Playwright per navigare il sito, fare screenshot, raccogliere HTML/CSS/headers
- `check-axe.cjs` (1.8KB) — Script axe-core injection
- `lighthouse.mjs` (2.9KB) — Wrapper Lighthouse CLI via Playwright
- `recapture-mobile.mjs` / `recapture-mobile-v2.mjs` — Re-capture mobile screenshots
- `run-axe.cjs` (4.2KB) — Esegue axe-core e salva JSON

## Riusabilità

Tutti questi script funzionano con qualsiasi URL, basta cambiare la costante all'inizio. Riusabili per testare fix o per re-runs.
