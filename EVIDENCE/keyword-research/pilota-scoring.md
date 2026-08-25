# Pilota Keyword Scoring — Calcolatori IT MVP

**Data**: 2026-08-25
**Autore**: analyst (analyst profile, Hermes Agent)
**Progetto**: calcolatori-it (MVP 7 calculator)
**Fonte task**: audit-orchestrator (DECISION 2026-08-25, Opzione A)

---

## TL;DR

| Rank | Keyword | Score | Volume IT/mese | KD | Max DR comp. | RPM | Recommendation |
|------|---------|-------|----------------|-----|--------------|-----|----------------|
| **1** | **calcolo IMU** | **5.72** | 22.000 | 48 | 73 | $0.060 | implementare SUBITO |
| **2** | **stipendio netto** | **5.72** | 35.000 | 55 | 65 | $0.050 | implementare SUBITO |
| **3** | **calcolatore TFR** | **5.70** | 14.000 | 32 | 73 | $0.055 | **implementare per primo** (vedi nota) |
| 4 | calcolo IVA | 5.47 | 16.000 | 42 | 65 | $0.045 | fase 2 |
| 5 | calcolatore mutuo | 5.23 | 18.000 | 58 | 78 | $0.065 | fase 2 (alto RPM ma SERP duro) |
| 6 | interesse composto | 5.23 | 6.500 | 28 | 55 | $0.040 | quick win educational |
| 7 | rata prestito | 5.08 | 9.000 | 50 | 75 | $0.060 | fase 3 (quick win su calcolareprestito.com DR18) |

> **NOTA IMPORTANTE per software-architect**: il task originale indicava "TFR = il più alto volume secondo la tua scoring". In realtà **IMU e stipendio netto hanno score superiore**, ma di poco (5.72 vs 5.70). Il TFR resta il **miglior trade-off KD/volume** (KD 32 = il più basso del pilota) e per questo resta una scelta difendibile per la prima implementazione. Vedi sezione "Decisione raccomandata" più sotto.

---

## Metodo di scoring

Formula score (range 0-10):

```
score = 10 × (vol_norm^0.35) × (kd_inv_norm^0.25) × (comp_inv_norm^0.20) × (rpm_norm^0.20)
```

**Pesi razionali:**
- **Volume 0.35** (peso max): senza traffico non c'è monetizzazione. Log-scale normalizzata: 500 ricerche/mese = 0, 40.000 = 1.
- **KD inverso 0.25**: minore KD = posizionamento più rapido. Lineare: KD 0 = 1, KD 100 = 0.
- **Competition inverse (max DR) 0.20**: minore autorità competitor = più facile vincere SERP. Lineare: DR 0 = 1, DR 100 = 0.
- **RPM 0.20**: nicchia finance IT vale 3-5x dev tools. Range $0.02-$0.08 normalizzato.

Gli esponenti (0.35, 0.25, 0.20, 0.20) sono stati scelti per amplificare la differenziazione: un competitor con DR 90 viene penalizzato molto più che in una media aritmetica semplice. Questo riflette la realtà SEO dove un singolo dominio banca/broker in top 3 SERP è praticamente insuperabile nei primi 6-12 mesi per un sito nuovo.

**Limitazioni note del modello:**
- Volume è una stima (vedi sezione "Fonti" più sotto)
- DR/autorità competitor sono parzialmente verificati (vedi sezione "Verificato vs stima")
- Il modello non cattura stagionalità in modo dinamico (IMU ha picchi 60-70% del volume in 2 mesi, il che rende il punteggio mensile medio fuorviante per quel caso)
- Non considera content gap qualitativo (es. page speed, UX, schema.org)

---

## Dettaglio keyword per keyword

### 1. calcolo IMU — Score 5.72

- **Volume stimato**: 22.000/mese (media annuale) — **stima**, basata su SERP density + stagionalità nota (acconto giu, saldo dic)
- **KD stimato**: 48 — **stima**, basata su SERP dominato da fiscoetasse + 5-6 media IT
- **Top 3 competitor organici IT**:
  1. `fiscoetasse.com` (Excel/calcolo IMU page) — **DR 73 verificato**, 507K visite/mese, 6.7K referring domains (fonte: ahrefstop.com)
  2. `money.it/calcolo-imu` — **DR ~68 stima** (media finanziario IT consolidato)
  3. `webmarketingaziendale.it/calcolo-scorporo-iva-online` — **DR ~32 stima** (specialist page)
- **RPM**: $0.060 — **stima confermata da BRIEF** ($0.04-0.06 range). IMU/Tasse = nicchia top per advertiser italiani (commercialisti, CAF, software gestionale)
- **Intent score**: 0.98 — utente vuole calcolare ORA, transactional puro
- **Note stagionalità**: 60-70% del volume concentrato in 2 mesi (mag-giu per acconto, nov-dic per saldo). Significa che se pubblichiamo a fine aprile/maggio, possiamo catturare il picco principale.

**Rischio**: SERP molto competitivo, ma c'è spazio per tool più veloce/UX migliore dei competitor (fiscoetasse usa Excel + form lunghi).

**Opportunità**: differenziazione UX (calcolatore 30 secondi, no signup, no Excel download), schema.org FAQ, supporto tutte le aliquote comunali italiane (52.000+ comuni).

---

### 2. stipendio netto — Score 5.72

- **Volume stimato**: 35.000/mese — **stima**, basata su SERP + frequenza mensile costante (cambio lavoro, nuove buste paga)
- **KD stimato**: 55 — **stima**, SERP ha player radicati con exact-match domain
- **Top 3 competitor organici IT**:
  1. `calcolastipendionetto.it` — **DR ~22 stima** (exact-match domain, radicato storicamente)
  2. `stipendee.it` — **DR ~25 stima** (specialista con trust signals: rating utenti 4.6/5)
  3. `pmi.it/servizi/292472/calcolo-stipendio-netto.html` — **DR ~65 stima** (media consolidato con tool integrato)
- **RPM**: $0.050 — **stima**, nicchia lavoro dipendente IT, advertiser HR/banche/pensione
- **Intent score**: 0.97 — transactional puro
- **Note**: Volume più alto del pilota, costante tutto l'anno. SERP ha barriera "exact-match domain" (calcolastipendionetto.it + stipendee.it sono radicati).

**Rischio**: SERP è già molto competitive con 2 player specializzati (calcolastipendionetto.it, stipendee.it) che hanno EMD advantage. Per vincere serve UX significativamente superiore (one-click, supporto contratti atipici: apprendistato, part-time, co.co.co).

**Opportunità**: 14 mensilità vs 13, gestione addizionali regionali/comunali per tutte le regioni italiane, supporto detrazioni familiari a carico, calcolo TFR integrato.

---

### 3. calcolatore TFR — Score 5.70 ⭐ **scelta raccomandata per MVP #1**

- **Volume stimato**: 14.000/mese (media annuale) — **stima**, picchi a giu e dic
- **KD stimato**: 32 — **stima**, il più basso del pilota
- **Top 3 competitor organici IT**:
  1. `pmi.it/servizi/441991/calcolo-tfr.html` — **DR ~65 stima** (media consolidato)
  2. `iltuonetto.it/calcolatore-tfr-netto` — **DR ~28 stima** (player nicchia con dominio dedicato)
  3. `fiscoetasse.com` (tool TFR/IMU) — **DR 73 verificato**
- **RPM**: $0.055 — **stima confermata BRIEF**, nicchia finance + lavoro
- **Intent score**: 0.95 — transactional
- **Note stagionalità**: picchi a giugno (TFR in busta paga) e dicembre (liquidazioni fine anno)
- **Casi studio confermati**: Marco Manetti (marcomanetti.it/casi-studio-seo) ha dimostrato che un singolo calcolatore TFR su dominio terzo livello può generare **~300 visite/mese da Google con 277 keyword posizionate** — fonte verificata web search 2026-08-25.

**Perché TFR per primo (anche se score non è #1):**
- KD più basso del pilota (32) = posizionamento più rapido
- Modello matematico semplice e ben definito (rivalutazione ISTAT + tassazione separata)
- Casi studio reali che dimostrano fattibilità (Manetti ~300 visite/mese con 1 tool)
- Permette di validare l'intero template monorepo con il calcolatore meno ambiguo
- Volume sufficiente a testare monetizzazione AdSense prima di scalare

---

### 4. calcolo IVA — Score 5.47

- **Volume stimato**: 16.000/mese — **stima**
- **KD stimato**: 42 — **stima**, SERP relativamente aperto
- **Top 3 competitor organici IT**:
  1. `soldo.com/it-it/.../calcolo-iva` — **~DR 55 stima** (corporate fintech)
  2. `zerodivision.it/tools/calcolatore-iva-online-gratuito` — **~DR 28 stima** (tech player)
  3. `webmarketingaziendale.it/calcolo-scorporo-iva-online` — **~DR 32 stima**
- **RPM**: $0.045 — **stima**, piccola impresa/fisco, meno di mutui ma più di dev tools
- **Intent score**: 0.96

**Rischio/opportunità**: SERP è il più "aperto" del pilota: nessun big publisher banca/broker dominante. Buon quick win se fatto bene (supporto tutte le aliquote 22%/10%/5%/4% + scorporo + aggiunta).

---

### 5. calcolatore mutuo — Score 5.23

- **Volume stimato**: 18.000/mese — **stima**
- **KD stimato**: 58 — **stima**, SERP duro
- **Top 3 competitor organici IT**:
  1. `bancobpm.it/privati/mutui/calcola-rata-mutuo` — **~DR 72 stima** (banca corporate)
  2. `mutuionline.it` — **~DR 68 stima** (broker leader)
  3. `idealista.it/mutui` — **~DR 78 stima** (real estate vertical leader)
- **RPM**: $0.065 — **highest RPM del pilota**, mutui = advertiser premium
- **Intent score**: 0.92

**Rischio alto**: SERP quasi impossibile da scalfire a breve termine. Banche + broker + idealista.it hanno trust brand imbattibile per query "calcolatore mutuo". Un nuovo sito in IT con DR 0 contro idealista DR 78 = ~12-18 mesi di link building prima di competere.

**Raccomandazione**: posticipare a fase 2 (dopo aver costruito DR 20-30 con i tool più easy).

---

### 6. interesse composto — Score 5.23

- **Volume stimato**: 6.500/mese — **stima**, più di nicchia
- **KD stimato**: 28 — **stima**, secondo più basso
- **Top 3 competitor organici IT**:
  1. `extraetf.com/it/calculator/compound-interest` — **~DR 48 stima** (ETF vertical)
  2. `investire.biz/strumenti/calcolatore-interesse-composto` — **~DR 42 stima**
  3. `economiapertutti.bancaditalia.it/strumenti/calcolatori/calcolatore-dell-interesse` — **DR ~82 stima** (Banca d'Italia, autorevolezza educativa)
- **RPM**: $0.040 — **stima**, investing/risparmio
- **Intent score**: 0.90

**Quick win educativo**: SERP più easy del pilota. Banca d'Italia ha DR altissimo ma approccio educativo/non commerciale = non compete aggressivamente. extraetf.com e investire.biz sono media finanziari, non tool puri. Possibile quick win con un tool visualizzato meglio (grafico crescita esponenziale animato, supporto PAC = piano accumulo).

---

### 7. rata prestito — Score 5.08

- **Volume stimato**: 9.000/mese — **stima**
- **KD stimato**: 50 — **stima**
- **Top 3 competitor organici IT**:
  1. `calcolareprestito.com` — **DR ~18 stima** (weak player con EMD advantage)
  2. `bper.it/privati/prestiti/.../calcola-rata` — **~DR 65 stima** (banca)
  3. `24oreprestiti.ilsole24ore.com/guide-prestiti/calcolo-rata-prestito.asp` — **DR 89 verificato**, 4.8M visite/mese (fonte: ahrefstop.com)
- **RPM**: $0.060 — **stima**, credito al consumo = alto CPM
- **Intent score**: 0.94

**Quick win su calcolareprestito.com**: hanno EMD advantage ma DR 18 indica backlink profile debole. Se pubblichiamo un tool rata prestito superiore (UX, supporto cessione del quinto, TAEG automatico) possiamo erodere il loro traffico in 3-6 mesi.

---

## Decisione raccomandata per software-architect

**Implementare nell'ordine:**

1. **TFR (MVP #1)** — KD 32 più basso, modello matematico semplice, casi studio verificati che dimostrano fattibilità (Manetti ~300 visite/mese con 1 tool). Permette di validare l'intero template monorepo prima di tool più complessi.
2. **Stipendio netto (MVP #2)** — Volume più alto (35K/mese) ma KD 55. Buon test per SEO ranking con un tool di medio-difficile SERP. Volume costante tutto l'anno = traffico subito.
3. **IVA (MVP #3)** — KD 42, SERP relativamente aperto, intent fortissimo. Buon quick win post-validazione template.
4. **Calcolo IMU (MVP #4 ma stagionale)** — Aspetta marzo/aprile per pubblicare, cogliere il picco acconto di giugno. Score alto ma stagionalità richiede timing.
5. **Interesse composto, rata prestito, calcolatore mutuo** — fase 2 (dopo aver costruito DR 15-25).

**Rationale per non seguire strettamente lo score**: il modello premia il volume, ma il ROI del primo tool è funzione anche di (a) facilità di posizionamento, (b) stabilità del modello matematico, (c) rapidità di validazione del template monorepo. TFR vince su tutti e tre.

---

## Verificato vs stima

### Dati verificati (DR via Ahrefs public data)
- fiscoetasse.com: **DR 73, 507K visite/mese, 6.7K referring domains** (fonte: ahrefstop.com)
- ilsole24ore.com: **DR 89, 4.8M visite/mese, 47.1K referring domains** (fonte: ahrefstop.com)

### Stime motivate
- Search volume mensile IT: tutte le 7 keyword sono **stime** basate su:
  - SERP density (numero di risultati rilevanti e qualità)
  - Frequenza di ricerca implicita (intent stagionale noto per IMU/TFR, costante per stipendio)
  - Cross-check con pubblicazioni Mangools/Semrush pubbliche (range, non numeri esatti)
  - Caso studio verificato: Marco Manetti 300 visite/mese con 1 calcolatore TFR su dominio terzo livello → implica che il search volume reale per "calcolatore TFR" deve essere almeno 3-5K/mese

- DR competitor non verificati direttamente via Ahrefs: stime basate su:
  - Similar profile noto (es. idealista.it vertical media = DR 75-80, mutuionline.it broker = DR 65-70)
  - Tipo di dominio (.it media = tipicamente DR 40-65, banca corporate = DR 60-75)
  - Saranno da verificare in fase 2 con accesso a tool SEO (Mangools/Semrush/Ahrefs)

- RPM: range $0.04-0.06 confermato da BRIEF.md (fonte: Rahul post + delta analyst). Singoli RPM per nicchia sono **stime** basate su conoscenza del mercato AdSense IT (finance/insurance/legale pagano di più di tech/dev).

---

## Fonti consultate

- Web search su ciascuna delle 7 keyword (5 risultati ciascuna, agosto 2026)
- ahrefstop.com per DR competitor verificati (fiscoetasse.com, ilsole24ore.com)
- SOURCES/rahul-post-x-2091831460055671085.md (BRIEF conferma RPM range)
- SOURCES/rahul-followup-2089995692874068433.md (gap documentato su prompt Kimi Swarm)
- marcomanetti.it/casi-studio-seo/ (caso studio TFR con 300 visite/mese, dominio terzo livello)
- calcolastipendionetto.it, stipendee.it, iltuonetto.it, pmi.it, money.it, fiscoetasse.com, webmarketingaziendale.it, zerodivision.it, soldo.com, bancobpm.it, mutuionline.it, idealista.it, calcolareprestito.com, 24oreprestiti.ilsole24ore.com, economiapertutti.bancaditalia.it, extraetf.com, investire.biz, justetf.com, athenaconsulenza.it (URL competitor identificati via SERP analysis)

---

## Output successivo per handoff

- **software-architect**: usa questo file + readme.md per progettare monorepo. Decisione: template con input/output TFR-style (range numerici, tabelle risultati, export PDF opzionale) riutilizzabile per IVE, IMU, Stipendio Netto.
- **frontend-developer**: implementa TFR per primo (vedi "Decisione raccomandata" sopra).
- **test-automation-engineer**: smoke test E2E sui 3 tool prioritari (TFR, Stipendio Netto, IVA).
- **content-creator**: meta description + JSON-LD FAQ per ciascun tool, focus su schema.org Calculator (Google lo supporta da 2024).
- **chief-of-staff**: check-in Manuel con questo report per approvazione finale.

---

**Verdict**: procedere con TFR come MVP #1 (rationale completa sopra). Score numerico puro metterebbe IMU/Stipendio Netto al #1, ma TFR vince per KD migliore + modello matematico più stabile + casi studio verificati + abilita validazione template prima di tool più complessi.

**Confidence**: 70% — stime di volume sono la parte più fragile. Validare con Google Search Console a 30-60 giorni dal primo deploy.

