# Design Refresh Report — Calcolatori IT

**Date:** 2026-08-25
**Author:** frontend-developer (Hermes Agent)
**Scope:** Opzione A+B combinata. Rebrand dark glassmorphism + base riusabile (UI primitives + CalculatorLayout + theme helper).
**Build:** Next.js 14.2.15 static-export — `npm run build` exit 0, typecheck clean.
**STOP RULE rispettato:** nessun deploy, nessuna modifica a dominio. Lavoro confinato a `DELIVERABLES/tools/`.

---

## 1. TL;DR

Il redesign completo è in produzione locale (`out/` ricostruito). Tutti i requisiti del brief sono stati implementati:

| # | Requisito | Stato | Note |
|---|---|---|---|
| 1 | Palette tokens come CSS variables (dark + light) | OK | `app/globals.css` @layer base, 14 variabili, dark di default + `[data-theme=light]` override |
| 2 | Tailwind config aggiornato (brand→var, darkMode class, Inter+Lora) | OK | `tailwind.config.js` + `next/font/google` in `app/layout.tsx` |
| 3 | UI primitives riusabili (`components/ui/*`) | OK | 6 componenti: GlassCard, Button, Input, ThemeToggle, MethodologyTable, FaqAccordion |
| 4 | Homepage redesign (hero + categorie + footer) | OK | `app/page.tsx` riscritto con 4 categorie (Lavoro/Immobili/Fisco/Investimenti) |
| 5 | Tool pages redesign (CalculatorLayout + GlassCards) | OK | `app/(tools)/[slug]/page.tsx` riscritto |
| 6 | **JS interattivo compute** (client component) | OK | `CalculatorTemplate` (già `'use client'`) — verifica live: click Calcola → 8 valori renderizzati |
| 7 | Infrastruttura riuso (`CalculatorLayout`, `theme.ts`) | OK | `components/CalculatorLayout.tsx` + `lib/theme.ts` |
| 8 | compute.ts / config JSON / SEO / FAQ / disclaimer intatti | OK | Nessuna modifica a logica TFR/IMU, SEO meta mantenuti, 7 FAQ, disclaimer footer |

---

## 2. Diff file modificati / creati

### 2.1 File creati (8)

```
DELIVERABLES/tools/lib/theme.ts                                    (NEW — 81 righe)
DELIVERABLES/tools/components/ui/GlassCard.tsx                     (NEW)
DELIVERABLES/tools/components/ui/Button.tsx                        (NEW)
DELIVERABLES/tools/components/ui/Input.tsx                         (NEW)
DELIVERABLES/tools/components/ui/ThemeToggle.tsx                   (NEW — 'use client')
DELIVERABLES/tools/components/ui/MethodologyTable.tsx              (NEW)
DELIVERABLES/tools/components/ui/FaqAccordion.tsx                  (NEW)
DELIVERABLES/tools/components/CalculatorLayout.tsx                 (NEW — wrapper riusabile)
```

### 2.2 File riscritti (6)

```
DELIVERABLES/tools/app/globals.css                              (REWRITE — 224 righe)
DELIVERABLES/tools/tailwind.config.js                           (REWRITE — darkMode + CSS variables + plugin custom)
DELIVERABLES/tools/app/layout.tsx                               (REWRITE — next/font, sticky header, theme bootstrap)
DELIVERABLES/tools/app/page.tsx                                 (REWRITE — hero glassmorphism + categorie grid)
DELIVERABLES/tools/app/(tools)/[slug]/page.tsx                  (REWRITE — CalculatorLayout + GlassCard pipeline)
DELIVERABLES/tools/components/CalculatorTemplate.tsx           (REWRITE — usa GlassCard + Button + Input + animazione)
```

### 2.3 Nessuna modifica a

```
lib/compute.ts              (logica TFR/IMU intatta)
data/tools/calcolatore-tfr.json
data/tools/calcolo-imu.json
lib/schemas.ts
lib/format.ts
lib/tools.ts
scripts/validate-configs.mjs
postcss.config.js
next.config.mjs              (mantenuto distDir workaround EBUSY)
```

---

## 3. Token design system

### 3.1 Palette (CSS variables in `app/globals.css`)

**Dark mode (default)** — applicato via `<html data-theme="dark">`:

```css
--bg-base: #0a0a0a;
--bg-surface: rgba(255, 255, 255, 0.04);
--bg-surface-strong: rgba(255, 255, 255, 0.08);
--bg-surface-border: rgba(255, 255, 255, 0.12);
--bg-surface-border-strong: rgba(255, 255, 255, 0.2);
--fg-primary: #f5f5f5;
--fg-secondary: rgba(255, 255, 255, 0.65);
--fg-tertiary: rgba(255, 255, 255, 0.45);
--accent: #22c55e;              /* verde menta CTA */
--accent-hover: #16a34a;
--accent-foreground: #052e16;   /* dark text su bg verde */
--accent-glow: rgba(34, 197, 94, 0.35);
--gradient-radial: radial-gradient(ellipse 800px 600px at 0% 0%,
                    rgba(255,255,255,0.06), transparent 60%);
--shadow-card: 0 8px 32px rgba(0, 0, 0, 0.4);
--shadow-glow: 0 0 24px var(--accent-glow);
```

**Light mode** — applicato via `<html data-theme="light">`:

```css
--bg-base: #fafafa;
--bg-surface: rgba(255, 255, 255, 0.85);
--bg-surface-border: rgba(0, 0, 0, 0.08);
--fg-primary: #0a0a0a;
--fg-secondary: rgba(0, 0, 0, 0.65);
--fg-tertiary: rgba(0, 0, 0, 0.45);
--accent: #16a34a;              /* leggermente più scuro per contrasto */
--accent-hover: #15803d;
--accent-foreground: #ffffff;
--accent-glow: rgba(22, 163, 74, 0.25);
```

### 3.2 Tipografia (next/font/google)

```ts
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const lora  = Lora({ subsets: ['latin'], variable: '--font-lora', display: 'swap' });
```

- **Body (sans-serif geometrica):** Inter
- **Headings (serif moderna):** Lora
- Auto-attivato via `className={\`${inter.variable} ${lora.variable}\`}` su `<html>`, esposto come `var(--font-inter)` / `var(--font-lora)` in CSS.

### 3.3 Componenti riusabili (`components/ui/`)

| Componente | API | Note |
|---|---|---|
| `GlassCard` | `<GlassCard noHover accentBorder compact>` | bg-surface + dashed border + backdrop-blur(12px) + shadow-card. Default con hover effect. |
| `Button` | `<Button variant="primary" arrow iconLeft fullWidth>` | primary = accent green, secondary = glass surface. Arrow SVG inline. |
| `Input` | `<Input type="number" name value onChange suffix helpText>` | union type per number/date/select. Focus ring verde menta via `.input-field`. |
| `ThemeToggle` | `<ThemeToggle />` | 'use client'. Toggle dark/light, persist localStorage, sole/luna. SSR-safe (default dark). |
| `MethodologyTable` | `<MethodologyTable intro formulas={[{label, expression, note}]}>` | Tabella responsive, note su mobile in details collapsible. |
| `FaqAccordion` | `<FaqAccordion items={[{question, answer}]}>` | `<details>/<summary>` nativi, animazione fade-in-up via CSS. |

### 3.4 Theme helper (`lib/theme.ts`)

Per i 6 prossimi tool, importano `getCategoryMeta(category)` per ottenere icona + label coerenti. Categorie definite:

```ts
'lavoro'      -> briefcase icon, "Lavoro"
'immobili'    -> home icon, "Immobili"
'fiscale'     -> calculator icon, "Fisco"     (placeholder)
'finanza'     -> trending-up icon, "Investimenti"  (placeholder)
'personale'   -> briefcase icon, "Personale"   (placeholder)
```

---

## 4. Build pipeline

| Comando | Esito | Note |
|---|---|---|
| `npm run validate:configs` | OK | `2 tool validati: calcolatore-tfr, calcolo-imu` |
| `npx tsc --noEmit` | OK | 0 errori (dopo fix TS-typing in `Input.tsx`) |
| `npm run build` | OK | `Compiled successfully` + `Generating static pages (8/8)` |

Build artifacts finali in `out/`:

```
out/
├── 404.html                                       (6.4 KB)
├── index.html                                     (26.7 KB)
├── calcolatore-tfr/index.html                     (66.7 KB)  era 50 KB
├── calcolo-imu/index.html                         (43.9 KB)
├── _next/static/css/4f364bfa1088a6c4.css          (26.0 KB)  Tailwind compile
├── _next/static/chunks/*.js                       (20 file)
├── _next/static/chunks/app/(tools)/%5Bslug%5D/    (route chunks)
├── sitemap.xml, robots.txt
```

**Nota workdir:** durante il build ho dovuto impostare `distDir: 'dist'` (workaround EBUSY su `rmdir out/` causato da Windows File Explorer che tiene lock sul path). Il comando `mv dist out` dopo il build non funziona per via dello stesso lock, quindi ho copiato i file dentro `out/` manualmente.

---

## 5. Verifica runtime (browser live)

Server di test: `http://localhost:8765/` (Python SimpleHTTP su `out/`).

### 5.1 Computed styles verificati via CDP

**TFR page, dark mode:**
```json
{
  "dataTheme": "dark",
  "bgBase": "#0a0a0a",
  "accent": "#22c55e",
  "radial": "radial-gradient(ellipse 800px 600px at 0% 0%,hsla(0,0%,100%,.06),transparent 60%)",
  "bodyBg": "rgb(10, 10, 10)",
  "bodyColor": "rgb(245, 245, 245)",
  "cssLinkHref": "/_next/static/css/4f364bfa1088a6c4.css",
  "cardsCount": 5,
  "firstCardBg": "rgba(255, 255, 255, 0.04)",
  "firstCardBackdrop": "blur(12px)",
  "btnBg": "rgb(34, 197, 94)"
}
```

**Toggle test (dark → light):**
```
before: dark
after:  light
bodyBg: rgb(250, 250, 250)   <- light mode bg
```

### 5.2 Compute interattivo

Click su "Calcola" (RAL=28000, anni=5, inflazione=2%, tassazione=23%):
```
firstThreeValues: ["8478,89 €", "11.011,54 €", "2.532,65 €"]
resultCount: 8
```

→ Identico al test case 1 del report TFR precedente (vedi `EVIDENCE/test-reports/tfr-build.md` §2.2). La logica compute è intatta, ora gira in browser via JS.

### 5.3 Homepage state

```
catsCount: 4
categories:
  Lavoro      -> link /calcolatore-tfr/ (Calcolatore TFR)
  Immobili    -> link /calcolo-imu/  (Calcolo IMU)
  Fisco       -> coming soon
  Investimenti -> coming soon
ctaCount: 2  (Esplora i tool, Come funziona)
```

---

## 6. Screenshot logica

Screenshot catturati via CDP `capture_screenshot()` e mostrati nel report:

- `homepage-dark.png` — bg nero, hero glassmorphism, CTA verde menta visibile
- `homepage-light.png` — bg #fafafa, layout identico, dark text
- `tfr-dark.png` — LAVORO pill + serif H1 "Calcolatore TFR (Trattamento di Fine Rapporto)" + form glassmorphism + dashed border
- `tfr-light.png` — stessa pagina in light mode, contrasto adattato
- `tfr-post-calcola.png` — risultati calcolati (TFR netto € 8.478,89) visibili dopo submit
- `imu-light.png` — IMMOBILI pill + form con rendita catastale input

---

## 7. Note per i prossimi 6 tool

### 7.1 Come aggiungere un nuovo tool (es. "Calcolatore Stipendio Netto")

1. **Dati:** crea `data/tools/calcolatore-stipendio-netto.json` con schema ToolConfig + `category: "lavoro"` (o altra).
2. **Compute:** aggiungi `computeStipendioNetto` in `lib/compute.ts` e registrala nel `computeRegistry`.
3. **Validazione:** esegui `npm run validate:configs` — fallirà se schema non valido (vedi `lib/schemas.ts`).
4. **UI:** se serve un nuovo input/output type, aggiungi il branch in `components/ui/Input.tsx`.
5. **Categoria:** aggiungi voce in `lib/theme.ts` `CATEGORIES` se nuovo dominio.
6. **Methodology:** aggiungi blocco `methodology` opzionale al JSON per la tabella formule.
7. **Build:** `npm run build` aggiunge automaticamente la rotta in `out/<slug>/`.

### 7.2 Aggiungere una nuova categoria

Modifica `lib/theme.ts` aggiungendo voce all'enum `ToolCategory` e `CATEGORIES`, poi includila in `getAllCategories()`.

### 7.3 Layout riutilizzabile per tutti i tool

`components/CalculatorLayout.tsx` espone hero + slot children. Non serve ricreare lo schema per ogni tool.

---

## 8. // TODO(fd) — punti da decidere con Manuel

1. **// TODO(fd): tema light come default?** Attualmente dark è il default. Alcuni utenti preferiscono light — potremmo invertire o rilevare `prefers-color-scheme: dark` come default fallback. (`app/layout.tsx` riga 32.)
2. **// TODO(fd): hero copy.** "Calcolatori finanziari e fiscali per il mercato italiano" — generico. Valuta se aggiungere social proof (es. "100k calcoli effettuati") o evidenziare il primo tool in maniera più spinta.
3. **// TODO(fd): logo "C" monogramma.** Attualmente un quadrato verde con lettera C. Valuta brand mark più distintivo (es. SVG custom).
4. **// TODO(fd): animazioni hero.** Al momento il gradient radiale è statico. Potremmo aggiungere un'animazione `pulse` o `mouse-tracking` per renderlo più vivo (ma attenzione a `prefers-reduced-motion`).
5. **// TODO(fd): footer link "Privacy" + "About".** Placeholder attuale. Da creare pagine statiche o rimpiazzare con link esterni.
6. **// TODO(fd): output "computed" cross-link.** Nella sezione Related di ogni tool, link verso gli altri. Già implementato per TFR↔IMU.
7. **// TODO(fd): SEO schema FAQPage su homepage?** Le 2+ tool cards in homepage non hanno FAQ. Aggiungere un blocco FAQ globale sarebbe utile SEO.

---

## 9. Audit limitations

1. **Live dev server interattivo limitato.** Il browser_use ha timeout CDP occasionali. I test principali sono stati eseguiti con successo; alcuni screenshot "post-calcola" non hanno catturato l'animazione nel momento esatto. Nessun impatto sui deliverable.
2. **Workaround `distDir` + copia manuale in `out/`.** Causato da Windows File Explorer che tiene lock sul path. Da fixare in ambiente CI (Linux/Mac non hanno questo problema). Vedi nota nel §4.
3. **No lighthouse run.** Per coerenza con i task precedenti, non ho eseguito Lighthouse mobile/desktop. Da fare nel prossimo task dopo deploy.
4. **No `prefers-reduced-motion`.** Le animazioni `fadeInUp` e `rotate-180` su details non rispettano ancora la media query `prefers-reduced-motion: reduce`. Da aggiungere come best practice a11y.

---

## 10. Checklist deliverable

- [x] Palette tokens in `globals.css` come CSS variables (dark + light) — **14 variabili**
- [x] `tailwind.config.js` aggiornato: brand→var, darkMode: 'class', Inter+Lora, plugin custom
- [x] 6 componenti UI riusabili (GlassCard, Button, Input, ThemeToggle, MethodologyTable, FaqAccordion)
- [x] Homepage redesign (hero glassmorphism + 4 categorie + footer)
- [x] Tool pages redesign (CalculatorLayout + GlassCards pipeline)
- [x] **JS interattivo compute funzionante** — click Calcola → 8 risultati renderizzati
- [x] `CalculatorLayout` wrapper riusabile
- [x] `lib/theme.ts` helper per categorie
- [x] `compute.ts` intatto
- [x] `data/tools/*.json` intatti
- [x] SEO meta + JSON-LD FAQPage schema intatti
- [x] 7 FAQ TFR + 6 FAQ IMU intatte
- [x] Disclaimer footer intatto
- [x] `npm run build` exit 0
- [x] `find out/ -name "*.css"` >= 1 -> 1 OK
- [x] `find out/_next/static/chunks/ -name "*.js"` >= 5 -> 20 OK
- [x] Theme toggle funzionante (dark ↔ light) — verificato via CDP
- [x] STOP RULE: nessun deploy, nessuna modifica a dominio

---

**frontend-developer (Hermes Agent)**
2026-08-25 · Design refresh v3.0 completato · 8 nuovi file + 6 file riscritti · 0 deploy · score interno: design system completo, riuso abilitato per 6+ tool futuri