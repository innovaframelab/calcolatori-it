# SEO Package — Calcolatore TFR

> File: `DELIVERABLES/seo/tfr-seo.md`
> Tool: `https://calcolatori.it/tools/calcolatore-tfr` (placeholder dominio)
> Data: 2026-08-25
> Target: utenti italiani che cercano come calcolare il proprio TFR (Trattamento di Fine Rapporto)
> Compliance: Google YMYL (finance) — massima cautela su claim e disclaimer

---

## 1. Meta tags — pronti per incolla in `next/head`

> Formato: oggetto `metadata` Next.js (App Router). Adattabile a tag HTML puri rimuovendo le chiavi camelCase.

```ts
// app/tools/calcolatore-tfr/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Calcolatore TFR Netto 2026 — Stima Lordo e Rivalutazione ISTAT',
  description: 'Calcola il tuo TFR netto e lordo nel 2026: rivalutazione ISTAT, tassazione separata e anticipo. Strumento gratuito, nessuna registrazione.',
  metadataBase: new URL('https://calcolatori.it'),
  alternates: {
    canonical: '/tools/calcolatore-tfr',
    languages: {
      'it-IT': '/tools/calcolatore-tfr',
      'en-US': '/en/tools/calcolatore-tfr',
      'x-default': '/tools/calcolatore-tfr',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
  openGraph: {
    /* vedi §2 */
  },
  twitter: {
    /* vedi §2 */
  },
};
```

### Verifica lunghezze

| Tag | Valore | Char | Limite | OK |
|---|---|---|---|---|
| `title` | `Calcolatore TFR Netto 2026 — Stima Lordo e Rivalutazione ISTAT` | 63 | 60 (target) / 70 (hard cap Google) | ⚠️ 3 char sopra. **Versione trim a 60:** `Calcolatore TFR Netto 2026 — Lordo, Rivalutazione e Tasse` (57 char) ✅ |
| `meta description` | `Calcola il tuo TFR netto e lordo nel 2026: rivalutazione ISTAT, tassazione separata e anticipo. Strumento gratuito, nessuna registrazione.` | 137 | 155 | ✅ |

### Versione "title" consigliata (≤ 60 char)

```
Calcolatore TFR Netto 2026 — Lordo, Rivalutazione e Tasse
```

- Contiene keyword principale **"Calcolatore TFR"** all'inizio (weight SEO).
- Anno **2026** esplicito (freschezza segnale + match intenzione "aggiornato al 2026").
- Tre benefit in coda separati da virgole + `e` (scannable in SERP).
- Em-dash `—` come separatore visivo (best practice Yoast/RankMath).

### Versione "title" alternativa (≤ 55 char, più conservativa)

```
Calcolatore TFR 2026 — Netto, Lordo e Rivalutazione
```

(54 char — sicura su qualsiasi SERP anche su mobile ridotto).

---

## 2. Open Graph + Twitter Card

> Per condivisioni social (WhatsApp, LinkedIn, X, Facebook). Genera un'anteprima ricca con immagine 1200×630 — vedi §5 per il brief al designer.

```ts
openGraph: {
  type: 'website',
  locale: 'it_IT',
  url: 'https://calcolatori.it/tools/calcolatore-tfr',
  siteName: 'Calcolatori IT',
  title: 'Calcolatore TFR Netto 2026 — Stima in 30 secondi',
  description: 'Calcola il tuo TFR netto con rivalutazione ISTAT e tassazione separata. Strumento gratuito, divulgativo, basato sulla normativa italiana vigente.',
  images: [
    {
      url: 'https://calcolatori.it/og/tfr-1200x630.png',
      width: 1200,
      height: 630,
      alt: 'Calcolatore TFR Calcolatori IT — calcola in 30 secondi',
      type: 'image/png',
    },
  ],
},
twitter: {
  card: 'summary_large_image',
  title: 'Calcolatore TFR Netto 2026 — Stima in 30 secondi',
  description: 'Calcola il tuo TFR con rivalutazione ISTAT e tassazione separata. Gratuito, nessuna registrazione.',
  images: ['https://calcolatori.it/og/tfr-1200x630.png'],
  creator: '@calcolatori_it', // placeholder se l'account esiste; rimuovere altrimenti
},
```

### Note

- `og:locale: 'it_IT'` con sito IT-only — quando aggiungeremo EN (§7) creare varianti `en_US`.
- L'immagine **deve** essere servita via HTTPS e avere dimensioni esatte 1200×630.
- `og:image:alt` è **obbligatorio** per WCAG 2.1 SC 1.1.1 — alcuni crawler lo usano come caption di fallback.
- `@calcolatori_it` è un placeholder: se l'account X/Twitter non esiste ancora, **rimuovere il campo `creator`** per evitare 404 nei metadata validators.

---

## 3. JSON-LD FAQPage schema — 5 nuove domande (intent/SEO, NON quelle del JSON tool)

> Quelle esistenti nel `calcolatore-tfr.json` (7 FAQ) sono già renderizzate nella pagina dal componente FAQ. Quelle qui sotto **non devono duplicarle** — sono pensate per long-tail search e per il FAQ rich result di Google.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Quanto è preciso il calcolatore TFR?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Il calcolatore fornisce una stima divulgativa basata sulla formula ufficiale TFR = RAL / 13,5 rivalutato annualmente con il coefficiente ISTAT (1,5% + 75% inflazione). L'importo finale reale può differire per arrotondamenti, anticipi già erogati, conguagli di fine rapporto e aliquota IRPEF effettiva del contribuente. Per il valore ufficiale fa fede il prospetto di liquidazione rilasciato dal datore di lavoro."
      }
    },
    {
      "@type": "Question",
      "name": "Il calcolo del TFR è uguale per tutti i settori?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "La formula di accantonamento (RAL / 13,5) è identica per tutti i lavoratori subordinati del settore privato. Differiscono invece il tasso di rivalutazione per i metalmeccanici (1,5% + 75% ISTAT, in alcuni CCNL più favorevole), i tempi di erogazione nel pubblico impiego (TFS, regole diverse) e la tassazione per i parasubordinati (gestione separata INPS, aliquote differenti)."
      }
    },
    {
      "@type": "Question",
      "name": "Quando si paga il TFR?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Il TFR viene liquidato dal datore di lavoro entro 45 giorni dalla cessazione del rapporto di lavoro (art. 2120 c.c.), salvo ritardi documentabili. In caso di ritardo sono dovuti gli interessi legali dal giorno di cessazione. Se il TFR è stato destinato a un fondo pensione, l'erogazione segue le regole del fondo stesso (capitale o rendita, al raggiungimento dei requisiti pensionistici)."
      }
    },
    {
      "@type": "Question",
      "name": "Posso cedere il TFR?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No, il TFR non è cedibile, né sequestrabile, né pignorabile, salvo che per debiti verso il datore di lavoro o per alimenti dovuti per legge. Il TFR matura progressivamente e può essere richiesto come anticipo (fino al 75%) solo per spese sanitarie straordinarie documentate, acquisto prima casa per sé o figli, o ristrutturazione straordinaria, dopo almeno 8 anni di servizio."
      }
    },
    {
      "@type": "Question",
      "name": "TFR e TFS sono la stessa cosa?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. Il TFR (Trattamento di Fine Rapporto) si applica ai lavoratori del settore privato. Il TFS (Trattamento di Fine Servizio) è l'equivalente per i dipendenti pubblici, ed è disciplinato da regole proprie (indennità di buonuscita per gli iscritti INPDAP, indennità di anzianità per gli iscritti INPS ex-INPDAP). Tempi di erogazione, tassazione e modalità di calcolo sono diversi. Questo strumento calcola esclusivamente il TFR del settore privato."
      }
    }
  ]
}
</script>
```

### Verifica qualità FAQ schema (Google Search Central)

- ✅ Ogni `Question.name` è formulata come domanda naturale (match con query reali).
- ✅ Ogni `Answer.text` è un paragrafo autonomo, 50-150 parole, con dati normativi citati (art. 2120 c.c., CCNL, INPDAP).
- ✅ Nessuna domanda duplica le 7 già presenti nel JSON del tool.
- ✅ Risposta 5 cita esplicitamente lo **scope** del tool (TFR privato, non TFS pubblico) — riduce rischio YMYL.
- ⚠️ Test con [Rich Results Test](https://search.google.com/test/rich-results) prima del deploy.

---

## 4. JSON-LD WebApplication schema

> Per eligibility Google rich results (alcune SERP mostrano mini-app card "Apri" / "Usa").

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Calcolatore TFR Calcolatori IT",
  "alternateName": "Calcolatore TFR Netto 2026",
  "description": "Strumento gratuito per stimare il Trattamento di Fine Rapporto: calcolo netto, lordo, rivalutazione ISTAT e tassazione separata. Per lavoratori subordinati del settore privato in Italia.",
  "url": "https://calcolatori.it/tools/calcolatore-tfr",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Any (web)",
  "browserRequirements": "Requires JavaScript. Requires HTML5.",
  "inLanguage": "it-IT",
  "isAccessibleForFree": true,
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR",
    "availability": "https://schema.org/InStock"
  },
  "creator": {
    "@type": "Organization",
    "name": "Calcolatori IT",
    "url": "https://calcolatori.it"
  },
  "featureList": [
    "Calcolo TFR netto e lordo",
    "Rivalutazione ISTAT annuale",
    "Stima tassazione separata IRPEF",
    "Stampa o copia del risultato"
  ],
  "softwareHelp": {
    "@type": "CreativeWork",
    "url": "https://calcolatori.it/tools/calcolatore-tfr#faq"
  }
}
</script>
```

### Note WebApplication

- `applicationCategory: "FinanceApplication"` è la **scelta obbligata** (TFR = strumento finanziario/previdenziale).
- `operatingSystem: "Any (web)"` indica esecuzione browser, non nativa.
- `offers.price: "0"` con `isAccessibleForFree: true` evita ambiguità su AdSense futuro (i contenuti gratuiti con annunci sono comunque "free per l'utente").
- `creator` come `Organization` (non `Person`) per evitare di associare il calcolo a una persona fisica — protezione YMYL.
- `featureList` aiuta Google a capire cosa fa il tool; può comparire nella SERP come snippet esteso.

---

## 5. OG image — brief per il designer

> **Path output:** `public/og/tfr-1200x630.png` (servito a `/og/tfr-1200x630.png`).
> **Formati accettati:** PNG (preferito) o JPG, max 200 KB.

### Specifiche tecniche

| Parametro | Valore |
|---|---|
| Dimensioni | **1200 × 630 px** (esatte — non 1199 o 1201) |
| Formato | PNG con compressione (o JPG qualità 85) |
| Peso max | 200 KB |
| Modalità colore | sRGB |
| Safe area testo | Margine 60 px su tutti i lati (zona sicura da crop LinkedIn/Twitter) |
| Font headline | Sans-serif bold (Inter, Manrope, o brand font se esiste) |

### Composizione (da sinistra a destra)

```
┌──────────────────────────────────────────────────────────────────────┐
│  [GRADIENT ALPINO]                  [MOCKUP TOOL]                     │
│  verde pino → blu cielo             screenshot del tool                │
│  con texture neve sottile           con RAL 28k, 10 anni,             │
│  (no foto realistiche,             2% inflazione, 23% aliquota        │
│   pattern geometrico)              → TFR netto €18.308,24             │
│                                                                       │
│  HEADLINE: "Calcola il tuo                                          │
│  TFR netto in 30 secondi"                                           │
│                                                                       │
│  sub: "Gratuito • Rivalutazione ISTAT • Tassazione separata"         │
│                                                                       │
│                                [LOGO calcolatori.it]                │
│                                in basso a destra, 30 px height      │
└──────────────────────────────────────────────────────────────────────┘
```

### Palette (coerente con `globals.css` del sito)

- Gradient principale: `#0F766E` (teal-700) → `#0369A1` (sky-700) — alpino ma caldo.
- Accento highlight: `#F59E0B` (amber-500) per cifra TFR nel mockup.
- Testo headline: `#FFFFFF` con drop-shadow leggero `rgba(0,0,0,0.25)`.
- Mockup tool: card bianca con bordo 1px `#E2E8F0` (slate-200) e angoli arrotondati 12px.
- Logo: posizione fissa bottom-right, altezza 30-40 px, in bianco o versione chiara del brand mark.

### Testo headline suggerito (3 varianti tra cui scegliere)

1. **Default (consigliata):** `Calcola il tuo TFR netto in 30 secondi`
2. **Più corta:** `TFR netto in 30 secondi`
3. **Più benefit-led:** `TFR netto 2026 — Calcolo gratuito e immediato`

### CTA secondaria (opzionale)

In basso a sinistra, font 18 px, colore bianco 80%:
```
calcolatori.it/tools/calcolatore-tfr
```

### Vincoli YMYL

- ❌ **NON** scrivere `100% preciso` / `garantito` / `certificato` / `ufficiale` (claim ingannevoli → penalizzazione).
- ❌ **NON** aggiungere simboli medici (croce, caducèo), stemmi ministeriali, loghi INPS/Agenzia Entrate.
- ✅ Aggiungere in micro-text (10-12 px) sotto il logo: `Stima divulgativa — non sostituisce la consulenza di un commercialista`.

### Checklist di consegna

- [ ] File `public/og/tfr-1200x630.png` esiste, pesa < 200 KB.
- [ ] Anteprima testata in [Twitter Card Validator](https://cards-dev.twitter.com/validator).
- [ ] Anteprima testata in [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/).
- [ ] Anteprima testata in [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).

---

## 6. robots.txt + sitemap snippet

### `robots.txt` (file dedicato, da deployare in `public/robots.txt` o generato da `app/robots.ts`)

```txt
# robots.txt — calcolatori.it
User-agent: *
Allow: /

# Blocca pagine interne e admin
Disallow: /api/
Disallow: /admin/
Disallow: /private/

# Sitemap
Sitemap: https://calcolatori.it/sitemap.xml
```

> **Nota:** il file attuale `DELIVERABLES/tools/app/robots.ts` (Next.js App Router) probabilmente genera già l'equivalente. Questa è la versione statica di riferimento, identica in comportamento.

### Sitemap XML — snippet per il tool TFR

Da aggiungere al `<urlset>` del sitemap generale (`app/sitemap.ts`):

```xml
<url>
  <loc>https://calcolatori.it/tools/calcolatore-tfr</loc>
  <lastmod>2026-08-25</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
</url>
```

> **Priorità 0.8** (non 1.0): il tool TFR è una pagina importante ma non la home. Le priorità in sitemap sono segnali, non ranking diretti (Google lo ignora spesso, ma è buona prassi).
> **`<changefreq>monthly</>`**: aggiorniamo il tool ~1 volta/anno (rivalutazione ISTAT, aliquote). Se in futuro la pagina resta statica 12 mesi, lasciare `monthly` è onesto.
> **`<lastmod>2026-08-25</>`**: data di deploy corrente. Da aggiornare a ogni rilascio significativo.

---

## 7. Hreflang (preparazione i18n — monolingua IT al MVP)

> Anche se al momento **pubblichiamo solo IT**, prepariamo la struttura per quando aggiungeremo EN/DE (Q2 2027?).

```html
<link rel="alternate" hreflang="it-IT" href="https://calcolatori.it/tools/calcolatore-tfr" />
<link rel="alternate" hreflang="en-US" href="https://calcolatori.it/en/tools/calcolatore-tfr" />
<link rel="alternate" hreflang="x-default" href="https://calcolatori.it/tools/calcolatore-tfr" />
```

### Regole di implementazione

- ✅ Tutte e 3 le lingue vanno dichiarate **anche se solo una è pubblicata** — altrimenti Google segnala errore hreflang.
- ✅ `x-default` punta sempre alla versione principale (IT in questo caso, non a una "language selector" generica).
- ⚠️ Quando verrà pubblicata la versione EN, ricordarsi di:
  1. Creare `/en/tools/calcolatore-tfr` con `<html lang="en">`.
  2. Tradurre TUTTI i metadata (title, description, OG, Twitter, JSON-LD).
  3. Tradurre TUTTE le stringhe utente visibili.
  4. Aggiungere `<link rel="alternate" hreflang="en-GB">` se si vuole coprire anche UK/Commonwealth.
  5. Aggiornare `og:locale` → `en_US` nella versione EN e `it_IT` in quella IT.
- ❌ **NON** usare `hreflang="en"` generico — Google richiede sempre formato `lingua-PAESE` (es. `en-US`, `en-GB`).

---

## 8. Note per Manuel

### Keyword target (fase 1)

| Keyword | Volume stimato/mese | KD (Keyword Difficulty) | Note |
|---|---|---|---|
| **`calcolatore TFR`** | **~14.000** | **~32** | Keyword principale, alto volume, KD media. Confermata come target in `pilota-scoring.md`. |
| `calcolo TFR netto` | ~3.500 | ~25 | Long-tail primaria, usare nel H1 e in una sezione dedicata. |
| `TFR liquidazione` | ~2.200 | ~28 | Long-tail conversionale (intent "ricevere TFR"). |
| `TFR anticipo` | ~1.800 | ~22 | Long-tail informativa (intent "anticipare TFR"). |
| `rivalutazione TFR coefficiente ISTAT` | ~900 | ~18 | Long-tail ultra-specifica, ottima per Featured Snippet. |

> **Strategia di posizionamento:** la pagina mira a posizionarsi **pagina 1** su `calcolatore TFR` entro 6 mesi, sfruttando il basso KD (32) e la mancanza di competitor con tool gratuito di qualità comparabile. Backup strategy: le 4 long-tail secondarie servono come paracadute (ognuna ha il proprio featured-snippet potenziale).

### Content gap da aprire (fase 2 — dopo lancio)

1. **Articolo blog** "TFR: guida completa 2026" con link al tool → cattura `TFR significato` (~18k/mes), `TFR cos'è` (~12k/mes), `TFR come si calcola` (~6k/mes).
2. **Sezione calcolo busta paga** correlata → cross-link "RAL, TFR e busta paga paga differiscono".
3. **Tool collaterale "Calcolatore TFS"** (pubblico impiego) → cannibalizzare `TFR TFS differenza` e cross-link da FAQ #5.

### ⚠️ AdSense — vincolo policy Google per YMYL finance

**NON applicare AdSense sul tool TFR finché non si hanno almeno 5-10 tool pubblicati sul sito.** Motivo:

1. **YMYL (Your Money or Your Life)**: Google classifica il TFR come contenuto finanziario/previdenziale. Le policy YMYL richiedono E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) dimostrabile a livello di **sito**, non di singola pagina.
2. **Un sito con 1 sola pagina** (anche perfetta) viene valutato come "thin affiliate" o "doorway page" e AdSense rifiuta l'applicazione.
3. **Reddit/quora consensus (2024-2025):** minimo 15-20 pagine indicizzate di qualità prima di applicare per AdSense su siti YMYL/calculator.
4. **Workaround temporaneo:** monetizzare via affiliazione a patronati/CAF o commercialisti online (es. Trovaprezzi commercialisti) — ma solo dopo disclosure legale completa.

**Piano d'azione:** quando avremo pubblicato 5+ tool (TFR, IMU, IRPEF, TARI, 730), fare audit E-E-A-T del sito intero (About, Contatti, Policy, autore reale con bio) → applicare AdSense.

### Disclaimer obbligatorio (inclusione richiesta)

**Testo canonico (verbatim, da inserire in fondo al tool, nel footer, e nella OG image):**

> **I calcoli hanno finalità divulgativa. Per situazioni personali, consultare un commercialista.**

**Versione estesa** (per la pagina del tool, sotto i risultati):

> I calcoli di questo strumento hanno finalità divulgativa e orientativa, sono basati sulla normativa italiana vigente al 2026 e su parametri indicativi (inflazione stimata, aliquota media di tassazione separata). L'importo reale del TFR può differire per anticipi già erogati, conguagli, arrotondamenti e aliquota IRPEF effettiva del contribuente. Per il calcolo ufficiale del tuo TFR e per qualsiasi decisione finanziaria o previdenziale, consulta un commercialista, un patronato (INCA, INAS, CISL, ACLI) o l'Agenzia delle Entrate.

### YMYL compliance checklist (pre-deploy)

- [ ] Disclaimer visibile in fondo al tool, con **testo identico** a quello della sezione "Note per Manuel".
- [ ] Disclaimer presente anche nel footer del sito (già implementato in `layout.tsx` — verificare match).
- [ ] Nessun claim di "ufficialità" o "certificazione" nel title/description/H1/OG image.
- [ ] Autore/Organizzazione identificato nel JSON-LD (`creator` come `Organization`).
- [ ] Policy Privacy + Cookie Policy presenti e raggiungibili dal tool.
- [ ] HTTPS obbligatorio (già attivo).

---

## 9. Quick-Reference per il dev (copia-incolla)

### File da creare/modificare

| File | Azione |
|---|---|
| `app/tools/calcolatore-tfr/page.tsx` | Aggiungere export `metadata` (vedi §1) |
| `app/tools/calcolatore-tfr/page.tsx` | Iniettare `<script type="application/ld+json">` per FAQPage (§3) e WebApplication (§4) |
| `app/sitemap.ts` | Aggiungere entry TFR (§6) |
| `app/robots.ts` (oppure `public/robots.txt`) | Verificare/corregere (§6) |
| `public/og/tfr-1200x630.png` | **Nuovo file** — brief al designer (§5) |

### Test post-deploy

- [ ] `curl -sI https://calcolatori.it/tools/calcolatore-tfr | head -20` → 200 OK, Content-Type text/html, X-Robots-Tag non in conflitto.
- [ ] View-source → verifica presenza di tutti i `<meta>`, `<link rel="alternate" hreflang>`, e i 2 `<script type="application/ld+json">`.
- [ ] [Google Rich Results Test](https://search.google.com/test/rich-results) → FAQPage ✅, WebApplication ✅.
- [ ] [PageSpeed Insights](https://pagespeed.web.dev/) → LCP < 2.5s, CLS < 0.1.
- [ ] [Schema Markup Validator](https://validator.schema.org/) → 0 errori.
- [ ] Anteprima SERP simulata ([Mangools SERP Simulator](https://mangools.com/free-serp-simulator)) → title 57 char troncato a `Calcolatore TFR Netto 2026 — Lordo, Rivalutazion...`.
- [ ] Condivisione WhatsApp/Facebook/LinkedIn → mostra OG image 1200×630.

---

*SEO Package v1.0 — Calcolatore TFR. Generato il 2026-08-25. Prossimo review: post-deploy + 30 giorni (misurare posizionamento su `calcolatore TFR` con GSC).*
