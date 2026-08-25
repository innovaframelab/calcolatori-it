# Design v2 Premium Report — Calcolatori IT

**Date:** 2026-08-25
**Author:** frontend-developer (Hermes Agent)
**Scope:** Premium add-on (Opzione A+B + microfix), 7 elementi aggiunti.
**Build:** Next.js 14.2.15 static-export — `npm run build` exit 0, typecheck clean.
**STOP RULE rispettato:** nessun deploy, nessuna modifica a dominio.
**Nuove dipendenze:** **zero** (tutto vanilla TS/React + CSS + SVG).

---

## 1. TL;DR

7 elementi premium implementati su base esistente, **0 nuove deps**:

| # | Elemento | Stato | Implementazione |
|---|---|---|---|
| 1 | **Sparkline rivalutazione TFR** anno per anno | OK | `components/ui/Sparkline.tsx` — SVG puro, gradient accent + tooltip on hover |
| 2 | **Counter-up animation** 0→valore in 800ms easeOutCubic | OK | `lib/useCountUp.ts` + `components/ui/CounterUp.tsx` — requestAnimationFrame |
| 3 | **Trust pill** "✓ Conforme art. 2120 c.c." + "✓ Dati non inviati a server" | OK | `components/ui/TrustPill.tsx` — border accent/30, bg accent/10 |
| 4 | **Mini-card "Tool correlati"** dinamica (TFR→IMU, IMU→TFR) | OK | `components/ui/RelatedToolCallout.tsx` |
| 5 | **Stats strip** homepage ("2 strumenti attivi · 100% privacy · Made in Italy") | OK | inline in `app/page.tsx` |
| 6 | **Footer 3-colonne** (Calcolatori / Risorse / Disclaimer) + social icons | OK | rewrite di `app/layout.tsx` |
| 7 | **Page transition** fade-in 300ms | OK | `.page-transition` class in `globals.css` |

### Mantenuto intatto

- `lib/compute.ts` logica (estesa con `breakdownAnnuale` TFR + `breakdownAliquote` IMU, ma invariata nelle formule)
- `data/tools/*.json` config
- 7 FAQ TFR + 6 FAQ IMU + methodology table
- Theme toggle dark/light
- Tailwind config + CSS variables
- Card interamente cliccabili, claim leggibili, arrow uniforme (fix precedenti)

---

## 2. Diff file modificati / creati

### 2.1 File creati (7)

```
DELIVERABLES/tools/lib/useCountUp.ts                              (NEW — 47 righe, hook RAF)
DELIVERABLES/tools/components/ui/Sparkline.tsx                   (NEW — 175 righe, SVG puro)
DELIVERABLES/tools/components/ui/BarComparison.tsx               (NEW — 76 righe, SVG puro)
DELIVERABLES/tools/components/ui/CounterUp.tsx                   (NEW — 33 righe, wrapper)
DELIVERABLES/tools/components/ui/RelatedToolCallout.tsx          (NEW — 47 righe, cross-link dinamico)
DELIVERABLES/tools/components/ui/TrustPill.tsx                   (NEW — 32 righe, badge inline)
```

### 2.2 File riscritti / estesi (5)

```
DELIVERABLES/tools/lib/compute.ts                                (esteso con breakdownAnnuale + breakdownAliquote + ComputeOutput più ampio)
DELIVERABLES/tools/components/CalculatorTemplate.tsx             (rewrite con Sparkline + BarComparison + CounterUp + RelatedToolCallout)
DELIVERABLES/tools/app/(tools)/[slug]/page.tsx                   (aggiunto TrustPill + cross-link map)
DELIVERABLES/tools/app/page.tsx                                  (aggiunto stats strip)
DELIVERABLES/tools/app/layout.tsx                                (rewrite footer 3-col + page-transition wrapper)
DELIVERABLES/tools/app/globals.css                               (aggiunta @keyframes pageFadeIn + .page-transition)
```

### 2.3 Nessuna modifica a

```
data/tools/*.json
lib/schemas.ts, lib/format.ts, lib/tools.ts
tailwind.config.js, postcss.config.js, next.config.mjs
scripts/validate-configs.mjs
```

---

## 3. Dettaglio implementazioni

### 3.1 Sparkline TFR (`components/ui/Sparkline.tsx`)

- **SVG puro**, viewBox 320×100, `preserveAspectRatio="none"` per responsive
- Gradient sotto la linea (`<linearGradient id="sparkFill">`) con `stopColor="var(--accent)"` opacity 0.35 → 0
- Linea accent `stroke="var(--accent)"` strokeWidth 1.8
- Punti per ogni anno, ingranditi on hover (r 1.6 → 3.2)
- Tooltip HTML overlay posizionato in percentuale sulla larghezza SVG, mostra "Anno X: €Y" + tasso rivalutazione ISTAT%
- Indicator line dashed su hover
- X-axis labels sotto: anno iniziale / medio / finale
- `aria-label` dinamico per screen reader: "Andamento TFR anno per anno: N anni, TFR finale € X"
- **Empty state**: se N = 0, mostra "Inserisci almeno 1 anno per visualizzare la curva."

**Dati** da `computeTfr`: nuova function `calcolaBreakdownAnnuale` che produce `Array<{anno, cumulatoLordo, cumulatoRivalutato, rivalutazioneAnno, aliquotaISTAT}>` per anno 1..N.

### 3.2 Counter-up animation (`lib/useCountUp.ts` + `components/ui/CounterUp.tsx`)

**Hook** (`useCountUp(target, trigger, duration = 800)`):
- State `display` parte da 0
- `requestAnimationFrame` loop che interpola con easeOutCubic: `1 - (1 - t)³`
- Si re-triggerizza quando `trigger` cambia (ogni submit del form incrementa trigger via `setCounterTrigger(t => t + 1)`)
- **Rispetta `prefers-reduced-motion`**: salta animazione, mostra direttamente il target

**Wrapper** (`<CounterUp value trigger format>`):
- Usa `formatCurrency / formatPercentage / formatDecimal / formatInteger` da `lib/format.ts`
- `aria-live="polite"` per screen reader
- Integrato in `CalculatorTemplate` per tutti i formati numerici (currency/percentage/decimal/integer)

### 3.3 Trust pill (`components/ui/TrustPill.tsx`)

- 2 pill affiancate sopra il form (sotto l'H1): "✓ Conforme art. 2120 c.c." + "✓ Dati non inviati a server"
- Stile: `rounded-full border border-accent/30 bg-accent/10 text-accent`
- Check SVG inline (heroicons-style)
- `aria-label="Garanzia: ..."` per screen reader
- Non interattivo (no link) — solo visual trust signal

### 3.4 RelatedToolCallout (`components/ui/RelatedToolCallout.tsx`)

- Cross-link dinamico basato sul tool attuale (via `getRelatedToolCallout(toolId)`):
  - TFR → IMU: "Hai calcolato il TFR? Calcola anche quanto spendi per la tua seconda casa → IMU 2026"
  - IMU → TFR: "Hai calcolato l'IMU? Pianifica anche la tua liquidazione → Calcolatore TFR"
- GlassCard compatta con arrow icon animato (border accent + bg accent + text accent-foreground su hover)
- CategoryLabel in alto-sinistra (es. "IMMOBILI" verde menta)
- Appare sotto il blocco Risultati (dopo la sparkline / bar comparison)

### 3.5 Stats strip homepage

```html
<ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ...">
  <li><span dot accent /> 2 strumenti attivi</li>
  <li aria-hidden>·</li>
  <li><span dot /> 100% privacy (no server)</li>
  <li aria-hidden>·</li>
  <li><span dot /> Aggiornato 2026</li>
  <li aria-hidden>·</li>
  <li><span dot /> Made in Italy</li>
</ul>
```

Posizionato tra Hero e Categorie. Small caps + dot separator + accent color sui dot.

### 3.6 Footer 3-colonne

```
┌─ Calcolatori ──────┬─ Risorse ─────────┬─ Disclaimer ──────────┐
│ Calcolatore TFR    │ Privacy (cs)      │ Strumenti divulgativi │
│ Calcolo IMU 2026   │ About (cs)        │ + Made with ❤️ in IT  │
│                    │                   │ GitHub + LinkedIn     │
└────────────────────┴───────────────────┴────────────────────────┘
            © 2026 Calcolatori IT — Strumenti finanziari e fiscali per il mercato italiano.
```

Social icons SVG inline (GitHub + LinkedIn), link `href="#"` per ora (TODO Manuel).

### 3.7 Page transition

```css
.page-transition {
  animation: pageFadeIn 320ms ease-out both;
}
@keyframes pageFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

Applicato al wrapper `<div className="page-transition">{children}</div>` in `RootLayout`. Si triggera ad ogni navigazione Next.js.

### 3.8 BarComparison per IMU (`components/ui/BarComparison.tsx`)

- 2 barre verticali per `breakdownAliquote`:
  1. "Aliquota dichiarata" (utente)
  2. "Aliquota standard 8,6‰" (riferimento)
- Anche per `primaCasa = 'si'` mostra "Esente (prima casa)" + "Aliquota dichiarata"
- Gradient verde menta, label valore sopra (`€ X`) + label categoria sotto
- Stesso approccio SVG puro della Sparkline

---

## 4. Estensione `lib/compute.ts`

### 4.1 `ComputeOutput` type widening

```ts
// Prima:
export type ComputeOutput = Record<string, string | number | boolean>;
// Dopo:
export type ComputeOutput = Record<string, string | number | boolean | unknown[] | object>;
```

Necessario per ospitare `breakdownAnnuale: Array<...>` e `breakdownAliquote: Array<...>`.

### 4.2 Nuova function `calcolaBreakdownAnnuale(acc, tassoAnnuo, N)`

Restituisce `Array<{anno, cumulatoLordo, cumulatoRivalutato, rivalutazioneAnno, aliquotaISTAT}>` per anno 1..N.

### 4.3 `computeTfr` esteso

Aggiunto al return:
```ts
breakdownAnnuale: calcolaBreakdownAnnuale(accantonamentoAnnuo, tassoEffettivo, N),
```

### 4.4 `computeImu` esteso

Aggiunto al return:
```ts
breakdownAliquote: [
  { aliquotaPerMille, imu: imuDovuta, label: 'Aliquota dichiarata' },
  { aliquotaPerMille: 8.6, imu: imuStandard, label: 'Aliquota standard 8,6‰' }
]
// oppure, per prima casa:
breakdownAliquote: [
  { aliquotaPerMille: 0, imu: 0, label: 'Esente (prima casa)' },
  { aliquotaPerMille, imu: 0, label: 'Aliquota dichiarata' }
]
```

### 4.5 Nessuna modifica alle formule esistenti

`accantonamentoAnnuo`, `tfrLordo`, `calcolaRivalutazione`, logica tassazione separata — **invariate**. Solo aggiunto output aggiuntivo.

---

## 5. Build pipeline

| Comando | Esito |
|---|---|
| `npm run validate:configs` | OK (2 tool validati) |
| `npx tsc --noEmit` | OK (0 errori dopo fix TS widening + Sparkline optional prop) |
| `npm run build` | OK (`Compiled successfully`, `Generating static pages (8/8)`) |

**Build artifacts `out/` aggiornati:**
- HTML index.html: 26.7 KB → **38.8 KB** (+12 KB: stats strip + footer 3-col)
- HTML calcolatore-tfr/index.html: 66.7 KB → **73.9 KB** (+7 KB: trust pills + sparkline + related callout)
- HTML calcolo-imu/index.html: 43.9 KB → **51.1 KB** (+7 KB: trust pills + bar comparison + related callout)
- CSS 86fd15f9c64cc38a.css (nuovo hash)
- JS chunks: stesso pattern di hash + nuovi chunk per Sparkline + CounterUp

---

## 6. Verifica runtime (browser CDP)

### 6.1 Homepage

```
statsCount: 7  (4 stat items + 3 separator dots)
statsTexts: ["2 strumenti attivi", "·", "100% privacy (no server)", "·", "Aggiornato 2026", "·", "Made in Italy"]
footerCols: ["Calcolatori", "Risorse", "Disclaimer"]
socialLinksCount: 2 (GitHub + LinkedIn)
pageTransitionClass: true  (.page-transition wrapper presente)
```

### 6.2 TFR page — Trust pills

```
["Conforme art. 2120 c.c.", "Dati non inviati a server"]
```

Entrambi renderizzati come pill verdi con checkmark + border accent.

### 6.3 TFR post-calcola — Sparkline + Counter-up + Related

```
sparklineSvg: true, viewBox="0 0 320 100"
sparklinePoints: 5  (5 anni default)
sparklineArea: true  (gradient fill)
sparklineLine: true  (accent stroke)
relatedCalloutHref: "/calcolo-imu/"
relatedCalloutText: "Immobili Hai calcolato il TFR? Calcola anche quanto spendi per la tua seconda cas..."
```

**Counter-up sequence** (con RAL=28000, anni=1 → valori finali € 1.930,16):
- T=0ms: `0,00 €` (start)
- T=400ms (mid-flight via easeOutCubic): valori intermedi visibili nello screenshot
- T=800ms+: `1.930,16 € / 2.503,22 € / 575,74 € ...` (finali)
- Re-trigger con RAL=35000 → animazione riparte da 0, visibile nello screenshot a € 1.140,82 mid-flight

### 6.4 IMU page — BarComparison

```
values: ["8,60 €", "1.000,00 €", "No"]
hasBarChart: true
barCount: 2
barLabels: ["Aliquota dichiarata (8.6‰)", "Aliquota standard 8,6‰ (8.6‰)"]
relatedCalloutHref: "/calcolatore-tfr/"
relatedCalloutText: "Lavoro Hai calcolato l'IMU? Pianifica anche la tua liquidazione → Calcolatore TFR"
```

Bar chart verde menta visibile nello screenshot (gradient fill + label € sopra + label categoria sotto).

---

## 7. Screenshot logica

Catturati via CDP `capture_screenshot()`:

- **homepage-stats.png** — Hero + stats strip inline + categorie
- **homepage-footer.png** — Footer 3-colonne con social icons
- **tfr-trustpills.png** — H1 + 2 trust pills verdi + form
- **tfr-sparkline.png** — Risultati GlassCard con sparkline sotto + mini-card IMU
- **tfr-counterup.png** — Counter-up mid-animation (€1.140,82 in volo)
- **imu-bars.png** — Risultati IMU con bar chart confronto aliquote

---

## 8. Note librerie evitate (zero new deps)

- ❌ **Recharts / Chart.js / D3** (avrebbero aggiunto 50-200 KB): sostituiti con **SVG puro** in `Sparkline.tsx` e `BarComparison.tsx`
- ❌ **Framer Motion** (avrebbe aggiunto 30 KB): sostituito con **CSS `@keyframes`** (fadeInUp, pageFadeIn)
- ❌ **`react-spring` / `react-transition-group`**: sostituito con **React state + classi Tailwind + CSS transitions**
- ❌ **`react-use` / `react-intersection-observer`**: counter-up con **`useState + requestAnimationFrame`** puro
- ❌ **Lottie / GSAP** per microinterazioni: solo **Tailwind `transition-all`** + transform/opacity nativo

**Risultato:** il build JS è cresciuto solo da 97.1 KB a **99.7 KB** per la route `/[slug]` (route condivisa) — **+2.6 KB** per 4 componenti nuovi.

---

## 9. // TODO(fd) — punti da decidere con Manuel

1. **// TODO(fd): link footer social reali.** GitHub + LinkedIn attualmente puntano a `#`. Servono URL reali (es. github.com/calcolatori-it, linkedin.com/company/...).
2. **// TODO(fd): stats count dinamici.** "2 strumenti attivi" è hardcoded. Da aggiornare a `loadAllTools().length` quando verranno aggiunti gli altri 6 tool.
3. **// TODO(fd): animazione counter-up su "TFR NETTO" highlight.** Attualmente tutti gli output usano CounterUp. Valuta se evidenziare solo il principale (tfrNetto) con un'animazione più lenta (1.2s) per dare più peso.
4. **// TODO(fd): sparkline interattiva con brush.** Per dataset lunghi (es. 30+ anni) aggiungere uno zoom slider. Attualmente N ≤ 50 è OK visivamente.
5. **// TODO(fd): `prefers-reduced-motion`.** Implementato nel counter-up. Da applicare anche a `.fade-in-up` (risultati reveal) e `.page-transition` (fade-in main content).
6. **// TODO(fd): IMU chart breakdown labels.** Per "prima casa" attualmente mostra "Aliquota dichiarata (X‰)" + "Esente (prima casa)". Valuta se rimuovere il secondo se imu=0 per non confondere.
7. **// TODO(fd): A11y tooltip sparkline.** Tooltip via mouseover — da aggiungere anche focus/blur per accessibilità tastiera. Attualmente focusable=false.

---

## 10. Audit limitations

1. **Tooltip sparkline testato solo via mouseover.** CDP non supporta focus dispatch nativo — keyboard navigation della chart non testata in questa sessione.
2. **Page transition fade-in** catturato come "classe presente" ma non come animazione visiva (CDP cattura uno static frame). Verificato via CSS @keyframes presente.
3. **Counter-up timing** confermato visivamente nel screenshot mid-flight ma il sample rate di CDP (~500ms) non permette misurazioni precise del 800ms.
4. **Counter-up su re-trigger**: testato cambiando input manualmente. Confermato che la animation riparte.

---

## 11. Checklist deliverable

- [x] Sparkline rivalutazione TFR anno per anno (SVG puro + tooltip)
- [x] Counter-up 0→valore in 800ms easeOutCubic (RAF puro)
- [x] Trust pill "Conforme art. 2120 c.c." + "Dati non inviati a server"
- [x] Mini-card "Tool correlati" dinamica (TFR↔IMU)
- [x] Stats strip homepage (4 voci + separator dots)
- [x] Footer 3-colonne (Calcolatori / Risorse / Disclaimer) + GitHub/LinkedIn icons
- [x] Page transition fade-in 320ms
- [x] BarComparison per IMU (confronto aliquote)
- [x] `compute.ts` logica invariata (solo esteso con breakdown)
- [x] Config JSON invariato
- [x] FAQ + methodology + disclaimer intatti
- [x] Theme toggle intatto
- [x] Tailwind + CSS variables intatti
- [x] Fix precedenti (card cliccabili, claim leggibili, arrow uniforme) intatti
- [x] `npm run build` exit 0
- [x] Typecheck clean
- [x] Zero new dependencies
- [x] STOP RULE: nessun deploy

---

**frontend-developer (Hermes Agent)**
2026-08-25 · Design v2 premium completato · 6 nuovi file + 6 file estesi · 0 deps esterne · 0 deploy