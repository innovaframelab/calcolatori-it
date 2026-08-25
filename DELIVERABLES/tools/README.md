# Calcolatori IT — Monorepo Next.js (Boring Tool Empire)

Sito statico di calcolatori finanziari e fiscali italiani, modello **Boring Tool Empire** (@sairahul1 su X).

> Monorepo Next.js App Router, **output: 'export'**, deploy target: Cloudflare Pages (€0/mese).
> 1 template × N tool. Aggiungere un nuovo tool = 2 file.

---

## Indice

1. [Quick start](#quick-start)
2. [Architettura](#architettura)
3. [Aggiungere un nuovo tool](#aggiungere-un-nuovo-tool)
4. [Convenzioni di naming](#convenzioni-di-naming)
5. [Struttura del progetto](#struttura-del-progetto)
6. [SEO & JSON-LD](#seo--json-ld)
7. [Deploy su Cloudflare Pages](#deploy-su-cloudflare-pages)
8. [Roadmap e TODO](#roadmap-e-todo)

---

## Quick start

```bash
cd DELIVERABLES/tools
npm install
npm run dev          # http://localhost:3000 — hot reload
npm run validate:configs   # (opzionale) valida tutti i JSON
npm run build        # genera out/ per Cloudflare Pages
npm run typecheck    # tsc --noEmit
```

Il sito è già navigabile su `http://localhost:3000/calcolatore-tfr` con due tool pilota.

## Architettura

```
JSON (data/tools/*.json)                          ← dichiara cosa calcolare
       │
       ▼
lib/schemas.ts (Zod)                              ← valida la forma
       │
       ▼
lib/tools.ts                                      ← loader server-side (build-time)
       │
       ▼
app/(tools)/[slug]/page.tsx (Server Component)    ← genera metadata, FAQ JSON-LD,
       │                                            chiama CalculatorTemplate
       ▼
components/CalculatorTemplate.tsx (Client)        ← form + compute + render risultati
       │
       ▼
lib/compute.ts (computeRegistry)                   ← funzioni pure di calcolo
```

**Vincoli chiave:**

- **Tutti i tool sono pre-renderizzati a build time** (`generateStaticParams`).
  `output: 'export'` vieta API routes, middleware server, ISR e `dynamic = 'force-dynamic'`.
- **Il calcolo è client-side** (no backend), perché il deploy è su Pages edge: nessuna complessità, tutto si replica come file statici.
- **Schema valido = build OK**. Se un JSON è rotto o un `computeId` manca nel registry, `next build` fallisce con messaggio chiaro (v. `lib/tools.ts`).

### Pattern registrato per compute

Tutte le funzioni nel registry hanno firma uniforme:

```ts
type ComputeFn = (inputs: Record<string, number | string>) => Record<string, string | number | boolean>;
```

Il `ToolConfig` dichiara i *nomi* degli input/output; la firma del compute è typed ma *agnostica* sui nomi. Questo è ciò che permette di aggiungere un tool senza toccare il template.

## Aggiungere un nuovo tool

**3 passi:**

1. **Scrivi il config JSON** in `data/tools/<slug>.json`:
   ```bash
   cp data/tools/calcolatore-tfr.json data/tools/calcolatore-stipendio-netto.json
   # poi modifica: id, title, inputs, outputs, faq, seo, computeId
   ```
2. **Aggiungi la compute function** in `lib/compute.ts`:
   ```ts
   function computeStipendioNetto(inputs: ComputeInput): ComputeOutput {
     const ral = Number(inputs.retribuzioneLordaAnnua);
     const irpefLorda = ral * 0.23; // semplificazione
     const netto = ral - irpefLorda;
     return { ral, irpefLorda, stipendioNetto: netto, errore: '' };
   }
   // ...
   export const computeRegistry = { computeTfr, computeImu, computeStipendioNetto };
   ```
3. **Ricostruisci**: `npm run build`. Tutto il resto (route, sitemap, robots, JSON-LD FAQ) è generato.

> Aggiungere un tool = 1 file JSON + 1 entry nel registry. Nessuna modifica a pagine/componenti/template.

## Convenzioni di naming

| Tipo | Convention | Esempio |
|---|---|---|
| **slug URL** | kebab-case | `calcolatore-tfr`, `calcolo-imu`, `calcolo-stipendio-netto` |
| **id (in JSON)** | kebab-case (== slug) | `"calcolatore-tfr"` |
| **computeId** | camelCase, prefisso `compute*` | `computeTfr`, `computeImu`, `computeStipendioNetto` |
| **campi input/output** | camelCase | `retribuzioneLordaAnnua`, `anniServizio` |
| **prefisso slug** | verbi IT (`calcolatore-*`, `calcolo-*`) | ✅ `calcolatore-tfr` <br> ❌ `tfr-calculator` |
| **categoria** | enum in `lib/schemas.ts` | `fiscale` \| `lavoro` \| `immobili` \| `finanza` \| `personale` |
| **date** | ISO 8601 (`YYYY-MM-DD`) | `2026-08-25` |

Perché queste scelte:
- **kebab-case** per gli slug è SEO-friendly (Google separa parole); camelCase sarebbe un macello da leggere in un URL.
- **camelCase per gli input** evita un adattatore snake_case ↔ camelCase e mappa 1:1 con i nomi in JS.
- **prefisso `calcolo*`/`calcolatore*`** perché è il pattern di ricerca dominante in IT per questo tipo di tool (verificato su fiscoetasse.com, calcolatriceonline.it).

## Struttura del progetto

```
DELIVERABLES/tools/
├── app/                                # Next.js App Router
│   ├── layout.tsx                       # Root layout (italiano, metadati base)
│   ├── globals.css                      # Tailwind base
│   ├── page.tsx                         # Home: lista tool per categoria
│   ├── sitemap.ts                       # Generato da data/tools/*.json
│   ├── robots.ts                        # robots.txt programmatico
│   ├── not-found.tsx                    # 404
│   └── (tools)/
│       └── [slug]/page.tsx              # Pagina tool parametrica
├── components/
│   └── CalculatorTemplate.tsx           # Template riutilizzabile (client)
├── lib/
│   ├── schemas.ts                       # Zod: ToolConfig, FAQ JSON-LD, SEO
│   ├── compute.ts                       # Registry delle funzioni compute
│   ├── tools.ts                         # Loader server-side dei config JSON
│   └── format.ts                        # Formattatori (EUR, %, decimali)
├── data/
│   └── tools/
│       ├── calcolatore-tfr.json         # Tool pilota #1 (calcolo TFR)
│       └── calcolo-imu.json             # Tool pilota #2 (calcolo IMU)
├── scripts/
│   └── validate-configs.mjs             # CLI per validare i JSON
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── next.config.mjs                      # output: 'export' per static export
└── README.md                            # questo file
```

## SEO & JSON-LD

Ogni pagina tool inietta automaticamente:

- `<title>` + `<meta name="description">` da `tool.seo.{title,description}`
- Open Graph `{title, description, image, locale: it_IT}`
- `application/ld+json` di tipo `FAQPage` (schema.org) con tutte le voci `tool.faq`
- `<link rel="canonical">` opzionale da `tool.seo.canonical`
- Sitemap dinamico (`app/sitemap.ts`) che elenca tutti gli slug
- `robots.txt` programmatico (`app/robots.ts`)

> **Per Google**: dopo aver pubblicato su Cloudflare Pages, invia la sitemap via Search Console e verifica la validazione FAQPage con [Google Rich Results Test](https://search.google.com/test/rich-results).

## Deploy su Cloudflare Pages

```bash
npm install
npm run build
# out/ è la directory pronta per Pages.
# Triggera il deploy con:
npx wrangler pages deploy out --project-name calcolatori-it
```

In alternativa: connetti il repo a Cloudflare Pages; build command = `npm run build`, output dir = `out`.

Config consigliata per Pages:
- Build command: `npm run build`
- Output dir: `out`
- Env vars: nessuna (statico)
- Node version: 20

## Roadmap e TODO

Le TODO segnate come `// TODO(sa):` nel codice sono punti di evoluzione noti:

- **TFR**: aggiungere input per rivalutazione ISTAT reale anno-per-anno (serve dataset ISTAT aggiornato in `data/`).
- **TFR**: aliquota media tassazione separata (richiede storico redditi utente, forse form guidato o import CSV).
- **IMU**: scaglioni per categoria catastale + anno di riferimento.
- **IMU**: detrazione €200 prima casa per A/1, A/8, A/9.
- **`data/istat.json`**: dataset rivalutazioni ISTAT storiche per rendere il TFR preciso.
- **Più tool pilota**: Stipendio Netto, Mutuo, IVA, Rata Prestito, Interesse Composto (roadmap BRIEF.md).

---

Vedi `BRIEF.md` (project root), `DECISIONS.md` e `NEXT-STEPS.md` per il contesto completo del progetto Calcolatori IT.
