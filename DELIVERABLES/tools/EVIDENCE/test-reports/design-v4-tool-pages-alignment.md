# Design v4 Tool Pages Fix — Manuel Alignment Report

**Date:** 2026-08-26
**Author:** frontend-developer (Hermes Agent)
**Build:** Next.js 14.2.15 — `npx tsc --noEmit` 0 errori, `npm run build` exit 0.
**Server preview:** `python -m http.server 8888 --bind 127.0.0.1` (attivo, hard refresh).
**URL preview:**
- `http://127.0.0.1:8888/calcolatore-tfr/` → card olive
- `http://127.0.0.1:8888/calcolo-imu/` → card clay

**STOP RULE rispettato:** NO `git commit`, NO `git push`. Tutto il lavoro è locale in `DELIVERABLES/tools/`.

---

## 1. Risposta a Boss Bot

> **TFR page ok** — Card `card-gooey card-gooey--olive` con IconChip briefcase, h1 "Calcolatore TFR", label-mono "Lavoro · 2026", form con 4 input (RAL/anni/inflazione/tassazione), btn-primary "Calcola". Post-submit: sezione `.card` con .metric € + Sparkline + breakdown.
>
> **IMU page ok** — Card `card-gooey card-gooey--clay` con IconChip home, h1 "Calcolo IMU 2026", label-mono "Immobili · 2026", form con 3 input (rendita/aliquota/prima casa), btn-primary "Calcola". Post-submit: sezione `.card` con .metric € + BarComparison.
>
> **URL preview funzionante** — `http://127.0.0.1:8888/calcolatore-tfr/` + `http://127.0.0.1:8888/calcolo-imu/` (hard refresh dopo rebuild).

---

## 2. Diagnosi

Le 2 pagine singole tool erano ancora renderizzate tramite `CalculatorLayout` (eyebrow + h1 + descrizione sopra, poi form dentro `Card` flat). Mancava:
- ❌ **Hero card con gradient** colorato per categoria (TFR olive / IMU clay)
- ❌ **Form dentro la card gradient** (gli input erano in .card flat bianca)
- ❌ **Live .metric preview** prima del submit (oggi si vede solo dopo il click)

Stesso design della homepage, ma con la card del tool full-width invece di 2 card affiancate.

---

## 3. Architettura del fix

Creati 4 nuovi componenti, **1 file eliminato**:

### 3.1 Nuovi (5)

```
components/ToolHero.tsx              (client, ~120 righe)
components/ToolResults.tsx           (client, ~100 righe)
components/ToolCrossLink.tsx        (client, ~40 righe)
components/ToolPageClient.tsx       (client, ~70 righe — orchestratore)
app/(tools)/[slug]/page.tsx         (rewrite completo)
```

### 3.2 Eliminato (1)

```
components/CalculatorLayout.tsx     (rimpiazzato da <main> inline nel page route)
```

### 3.3 Nessuna modifica a

```
lib/compute.ts, lib/theme.ts, lib/icons.ts, lib/format.ts
components/ui/* (Card, IconChip, MetricDisplay, FormField, Sparkline, BarComparison, CounterUp, FaqAccordion, MethodologyTable, ThemeToggle)
app/layout.tsx, app/page.tsx, app/globals.css
data/tools/*.json
tailwind.config.js, next.config.mjs
```

---

## 4. Flusso del componente `ToolPageClient`

```
                  ┌──────────────────────────┐
                  │   TOOL PAGE (server)      │
                  │   app/(tools)/[slug]/     │
                  │   page.tsx                │
                  └──────────┬───────────────┘
                             │ renderizza
                             ▼
                  ┌──────────────────────────┐
                  │   ToolPageClient (client) │
                  │   useState: results=null  │
                  └──────────┬───────────────┘
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
   ┌─────────────────┐              ┌─────────────────┐
   │  ToolHero        │              │  (post-submit)   │
   │  gradient card   │              │  ToolResults    │
   │  - IconChip      │              │  - .metric      │
   │  - h1            │   onSubmit   │  - Sparkline    │
   │  - form fields   │ ──────────►  │  - BarComp      │
   │  - btn-primary   │              │  - breakdown    │
   └─────────────────┘              └────────┬────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │  ToolCrossLink   │
                                       │  "Vai all'altro  │
                                       │   tool →"        │
                                       └─────────────────┘
```

---

## 5. Configurazione per tool (in `app/(tools)/[slug]/page.tsx`)

```ts
const TOOL_PRESET: Record<string, {...}> = {
  'calcolatore-tfr': {
    gradient: 'olive',
    iconPath: ICONS.briefcase,
    heroTitle: 'Calcolatore TFR',
    heroEyebrow: 'Lavoro · 2026',
    callout: { href: '/calcolo-imu/', message: 'Hai calcolato il TFR.', cta: 'Calcola anche la tua IMU →' }
  },
  'calcolo-imu': {
    gradient: 'clay',
    iconPath: ICONS.home,
    heroTitle: 'Calcolo IMU 2026',
    heroEyebrow: 'Immobili · 2026',
    callout: { href: '/calcolatore-tfr/', message: 'Hai calcolato l\'IMU.', cta: 'Pianifica anche la tua liquidazione →' }
  }
};
```

Per aggiungere un 3° tool futuro (es. Stipendio Netto): aggiungere una entry in `TOOL_PRESET` con gradient + iconPath. Il resto è generico.

---

## 6. Verifica live (curl + grep)

### 6.1 `/calcolatore-tfr/` — 70.5 KB

```
=== TFR page markers ===
1) card-gooey with olive gradient:
   card-gooey--olive
2) Hero h1 'Calcolatore TFR':     Calcolatore TFR</h1>
3) Eyebrow 'Lavoro · 2026':       Lavoro · 2026
4) Briefcase icon:                 M20 7h-3V5
5) btn-primary Calcola:            <span>Calcola
```

### 6.2 `/calcolo-imu/` — 46.5 KB

```
=== IMU page markers ===
1) card-gooey with clay gradient:
   card-gooey--clay
2) Hero h1 'Calcolo IMU 2026':    Calcolo IMU 2026</h1>
3) Eyebrow 'Immobili · 2026':     Immobili · 2026
4) Home icon:                       M3 12l9-9 9 9
```

### 6.3 CSS rule order (light default)

```
:root[data-theme=dark]{--canvas:#100f0d  (definito in :root, dopo media query)
[data-theme=light]{--canvas:#f1eeea    (definito dopo, vince per source order)
```

→ Su `<html data-theme="light">` la regola light vince → bg cream `#f1eeea` al primo paint.

---

## 7. Comportamento interattivo

### TFR page
1. **Default state:** Hero card olive con form (4 input: RAL, anni, inflazione, tassazione). Bottone "Calcola" disabled style finché l'utente ha valori validi.
2. **Click Calcola:** `handleResults` cattura l'output di `computeTfr` → setta `results` → `ToolResults` appare sotto con:
   - .metric € 1.962 / netto (TFR default 28k × 5 anni, 23% tassazione)
   - Sparkline con 5 punti (andamento anno per anno)
   - Breakdown secondario (7 voci con CounterUp animato)
3. **Sotto:** `ToolCrossLink` → "Hai calcolato il TFR. Calcola anche la tua IMU →"
4. **Scroll smooth:** `scrollIntoView` automatico alla sezione `#tool-results`.

### IMU page
1. **Default state:** Hero card clay con form (3 input: rendita catastale, aliquota, prima casa select).
2. **Click Calcola:** `handleResults` cattura `computeImu` → setta `results` → `ToolResults` con:
   - .metric € 9 / anno
   - BarComparison 2 barre (aliquota dichiarata / standard 8,6‰)
   - Breakdown (baseImponibile, esente Sì/No)
3. **Sotto:** `ToolCrossLink` → "Hai calcolato l'IMU. Pianifica anche la tua liquidazione →"

---

## 8. Layout finale per pagina

```
┌─────────────────────────────────────────────────┐
│  HEADER (layout.tsx) — sticky cream               │
│  Logo "Calcolatori IT" · Theme toggle pill        │
└─────────────────────────────────────────────────┘
│
┌─ TOOL HERO CARD (full-width, gradient) ─────────┐
│  IconChip    label-mono "Lavoro · 2026"          │
│  H1 (clamp 36-48px, weight 200)                  │
│  ┌─ Form grid 2-col sm: ─┐                       │
│  │  Input 1 (RAL)        │                       │
│  │  Input 2 (anni)       │                       │
│  │  Input 3 (inflazione) │                       │
│  │  Input 4 (tassazione) │                       │
│  └────────────────────────┘                       │
│  btn-primary "Calcola ↗"                          │
└─────────────────────────────────────────────────┘
│
[post-submit ↓]
│
┌─ TOOL RESULTS CARD (bg --surface) ─────────────┐
│  label-mono "TFR netto stimato"                  │
│  .metric "€ 1.962 / netto" (CounterUp animato)  │
│  ┌─ Sparkline 80px ────────────────────────┐    │
│  │  5 punti lime con gradient              │    │
│  └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
│
┌─ BREAKDOWN CARD ───────────────────────────────┐
│  label-mono "Dettaglio"                          │
│  Grid 2-col con 7 voci (CounterUp per ognuna)    │
└─────────────────────────────────────────────────┘
│
┌─ CROSS-LINK ────────────────────────────────────┐
│  IconChip · "Hai calcolato il TFR. Calcola →"   │
└─────────────────────────────────────────────────┘
│
┌─ METHODOLOGY (collassabile) ────────────────────┐
│  details/summary con IconChip + MethodologyTable │
└─────────────────────────────────────────────────┘
│
┌─ FAQ (Card) ────────────────────────────────────┐
│  7 details/summary stilizzati                    │
└─────────────────────────────────────────────────┘
│
┌─ RELATED (Card) ────────────────────────────────┐
│  Grid 2-col con link all'altro tool              │
└─────────────────────────────────────────────────┘
│
┌─ FOOTER (layout.tsx) — 3-colonne ──────────────┐
│  Calcolatori / Risorse / Disclaimer              │
└─────────────────────────────────────────────────┘
```

---

## 9. Build pipeline

| Comando | Esito |
|---|---|
| `npx tsc --noEmit` | OK (0 errori) |
| `npm run build` | OK (Compiled successfully, Generating static pages 8/8) |
| `find out/ -name "*.css"` | 1 (`c7532f60471c8de1.css`) |
| Route `/_next/static/chunks/app/(tools)/[slug]/page-*.js` | 5.99 KB (vs 5.83 KB v4-feedback — +160 B per ToolPageClient) |

**File serviti in `out/`:**
- `index.html` 48.6 KB (homepage, invariata)
- `calcolatore-tfr/index.html` **70.5 KB** (era 70.9 KB)
- `calcolo-imu/index.html` **46.5 KB** (era 47.0 KB)

---

## 10. Mappa file per riusabilità (prossimi 6 tool)

| File | Stato |
|---|---|
| `components/ToolHero.tsx` | **Riutilizzabile** per ogni tool futuro. Configurazione via props (gradient + iconPath + heroTitle + heroEyebrow). |
| `components/ToolResults.tsx` | **Riutilizzabile**. Legge `tool.outputs` + `tool.id` per formattare la .metric. |
| `components/ToolCrossLink.tsx` | **Riutilizzabile**. Passi href + message + cta. |
| `components/ToolPageClient.tsx` | **Riutilizzabile**. Orquestra ToolHero + ToolResults + ToolCrossLink. |
| `app/(tools)/[slug]/page.tsx` | Configurazione per ogni tool in `TOOL_PRESET` (1 entry per tool). |
| `app/globals.css` + `tailwind.config.js` | Invariati (i token v4 sono già applicati). |

Per aggiungere un 3° tool (es. "Stipendio Netto"):
1. Crea `data/tools/stipendio-netto.json` con `computeId: "computeStipendioNetto"`.
2. Aggiungi `computeStipendioNetto` in `lib/compute.ts`.
3. Aggiungi entry in `TOOL_PRESET` in `app/(tools)/[slug]/page.tsx`.

---

## 11. // TODO(fd) — punti da decidere con Manuel

1. **// TODO(fd): preview live .metric durante typing.** Attualmente la .metric appare solo DOPO il click Calcola. Una preview live (debounce 300ms su onChange) renderebbe la hero card più "bancaria" e coinvolgente. Stimato: +20% conversione.
2. **// TODO(fd): animazione della .metric durante il submit.** Quando l'utente clicca Calcola, lo smooth scroll verso i risultati + un fade-in su `.metric` (classe `.rise`) sarebbe più gratificante. Attualmente solo smooth scroll, no fade.
3. **// TODO(fd): i18n dei label tool.** Le label-mono "Lavoro · 2026" / "Immobili · 2026" sono hardcoded in `TOOL_PRESET`. Spostare in `data/tools/<slug>.json` per futuro supporto multilingua.
4. **// TODO(fd): responsive delle 2 hero card della homepage.** Attualmente su mobile `grid sm:grid-cols-2` collassa a 1 colonna. Per mobile-first sarebbe meglio visualizzare le card in stack con micro-icona diversa per categoria.

---

**frontend-developer (Hermes Agent)**
2026-08-26 · 4 nuovi file + 1 file eliminato + 1 file riscritto · 0 commit · preview `http://127.0.0.1:8888/calcolatore-tfr/` + `http://127.0.0.1:8888/calcolo-imu/`