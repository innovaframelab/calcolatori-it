# Decision Log

Formato: `data | contesto | scelta | why | costo | trust`

---

## 2026-08-25 | Stack tecnico | Next.js static export + Cloudflare Pages | Zero costo hosting, edge cache globale, ottimo per SEO. | €0/mese | 1.0

## 2026-08-25 | Tool chain scraping | agent-reach (opencli twitter thread/article) → fallback browser_* | Tool chain canonica consolidata in 6+ mesi di uso. Scrapling NON sostituisce agent-reach per i social. | 0€ + tempo skill | 1.0

## 2026-08-25 | Modello monetizzazione | AdSense (no affiliate, no lead-gen al MVP) | Modello più semplice, validation più veloce del math ("fa $X con N tool?"). Affiliate/lead-gen in fase 2 se AdSense <500€/mese. | €0 (richiede apply dopo 5-10 tool pubblicati) | 1.0

## 2026-08-25 | Nicchia | Finance + fiscale IT (TFR, IMU, busta paga, mutuo, IVA) | RPM 3-5x superiore a dev tools, domanda stagionale/evergreen verificata (esistono app dedicate sul Play Store), meno competitor specializzati vs USA/EN. | €0 | 1.0

## 2026-08-25 | Approccio first-week | 7 tool pilota (TFR, IMU, Stipendio Netto, Mutuo, IVA, Rata Prestito, Interesse Composto) | Verifica pipeline end-to-end prima di scalare a 1/giorno. | Tempo sviluppo ~3-4h × 7 tool | 1.0

## 2026-08-25 | Linguaggio copy | Italiano (no inglese) | Target = utenti italiani che cercano in italiano. | 0€ | 1.0

## 2026-08-25 | STOP RULE | Ogni bot DRAFTA, mai pubblica. Solo Manuel approva. | Pattern Rahul verificato in caso studio omnicalculator + calculator.net. | 0€ + 30 min/giorno Manuel | 1.0

---

## ADR - Architettura monorepo

### ADR-001: Template parametrico JSON-declarative + compute registry | software-architect | 2026-08-25
**Status**: Accepted

**Context**: dobbiamo pubblicare 7+ tool finanziari IT (TFR, IMU, Stipendio Netto, ...) scalando a 1/giorno. Ogni tool varia per: input fields, output fields, formula matematica, copy SEO, FAQ, link a tool correlati. Tempo/dev per tool deve essere ~1-2h max.

**Decision**: ogni tool e un JSON in `data/tools/<slug>.json` che dichiara inputs/outputs/FAQ/SEO e nomina una compute function per id. Le compute functions vivono in un registry tipizzato (`lib/compute.ts`) con firma uniforme `(Record<string, number | string>) => Record<string, string | number | boolean>`. Il rendering e fatto da un singolo `CalculatorTemplate.tsx` parametrico.

**Trade-off accettati**:
- Compute registry + JSON config -> +1 indirezione (un file in piu da toccare) ma costo per tool = 1 JSON + 1 entry.
- Signature agnostica sui nomi -> rinuncia a type-check puntuale sui field names; mitigato da Zod schema che valida struttura e da `lib/tools.ts` che cross-valida computeId al build.
- Nessuna business logic nel template -> form state client-side, compute client-side (zero backend, edge-deploy gratuito).

**Conseguenze**:
- (+) Aggiungere un tool = 2 file (JSON + compute); resto generato.
- (+) Validazione Zod in build: config rotte non arrivano in produzione.
- (-) Tutti i tool condividono lo stesso layout; personalizzazione visiva richiede evoluzione del template (varianti future: template standard/wizard/comparison).
- (-) Cross-tool business logic (es. "Se TFR > X allora suggerisci fondo pensione") richiede event bus - non supportato in MVP.

**Alternativa scartata**: ogni tool = mini-app Next.js separata. Troppa duplicazione di layout/sitemap/config; boilerplate per tool = 5+ file.

### ADR-002: Compute client-side + JSON-LD server-side | software-architect | 2026-08-25
**Status**: Accepted

**Decision**: route `[slug]` e Server Component (renderizza metadata + FAQ JSON-LD + FAQ visibile), inietta un `CalculatorTemplate.tsx` (`'use client'`) che fa lo stato della form e chiama il compute via registry. Il compute non passa per il server: gira nel browser.

**Trade-off**: il primo byte della pagina contiene gia il rich snippet. Google indicizza FAQ ricche; OG image e metadata sono server-rendered. Rinuncia a A/B test server-side e analytics server-side aggregate (solo browser-side).

### ADR-003: Zod validation al build + script CLI separato | software-architect | 2026-08-25
**Status**: Accepted

**Decision**: ogni `data/tools/*.json` e validato con `ToolConfigSchema.safeParse` in fase di build (`lib/tools.ts`). Aggiunto `npm run validate:configs` che esegue `scripts/validate-configs.mjs`, validazione leggera senza TS - utile in CI/pre-commit.

### ADR-004: Naming - kebab-case slug + camelCase fields + compute* prefix | software-architect | 2026-08-25
**Status**: Accepted

**Decision**: URL slug = kebab-case (`calcolatore-tfr`, `calcolo-imu`), JSON fields = camelCase (`retribuzioneLordaAnnua`), `computeId` prefisso `compute` (`computeTfr`).

**Trade-off**: doppio livello di naming serve due padroni - SEO richiede URL leggibili, TypeScript richiede identificatori JS validi. Il prefisso `compute*` evita collisione tra id della function e id dell'output.

### ADR-005: Semplicita intenzionale sui calcoli TFR/IMU | software-architect | 2026-08-25
**Status**: Accepted (con TODO aperti)

**Decision**: il calcolo TFR usa rivalutazione 1,5% + 75% * inflazione con coefficiente ISTAT fisso al 2% (non anno-per-anno). L'IMU applica l'esenzione prima casa solo se check esplicito, senza distinzione A/1/A/8/A/9.

**Trade-off**: rinuncia a precisione fiscale reale (aliquote personali, rivalutazioni storiche reali, detrazioni) in cambio di pubblicazione immediata di 2 tool funzionanti che il frontend-developer puo testare.

I TODO marcati `// TODO(sa): ...` in `lib/compute.ts` sono backlog punti di evoluzione, non bug.
