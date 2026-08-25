# EVIDENCE

Evidence pack completo prodotto dal Pilot 4.0 (2026-08-25 13:00).

## Struttura

- `lighthouse/` — Report Lighthouse desktop + mobile (JSON, 1MB+ ciascuno)
- `axe/` — Report axe-core a11y desktop + mobile (JSON), screenshot overlay
- `evidence/evidence.json` — Master evidence file (90KB) con tutti i CDP probe
- `screenshots/desktop/` — Screenshot desktop 1440x900 (above-fold, full-page, form, cookie banner, slideshow)
- `screenshots/mobile/` — Screenshot mobile 375x812
- `sources/` — File sorgente scaricati (HTML 18KB, headers HTTP, INDEX.md del pack)

## Metriche chiave (Pilot 4.0)

- Lighthouse desktop: Perf 93, A11y 68, BP 96, SEO 92
- Lighthouse mobile: Perf 44, A11y 59, BP 96, SEO 92, LCP 24.9s
- axe-core: 8/8 violazioni desktop, 5/5 mobile
- 5 nuovi P0 scoperti con real browser (vedi `DELIVERABLES/hotelcervo-net-v4-20260825_1300.md`)
