# Keyword Research — Metodo & Fonti

**Cartella**: `EVIDENCE/keyword-research/`
**Scopo**: documentare scoring competition per keyword pilota del MVP calcolatori-it, con metodo trasparente e riusabile per future keyword (fase 2+).

## File in questa cartella

| File | Contenuto |
|------|-----------|
| `pilota-scoring.md` | Scoring completo delle 7 keyword pilota con score, KD, top 3 competitor, RPM, raccomandazione priorità |
| `score_calc.py` | Script Python che calcola lo score (formula riproducibile) |
| `README.md` | Questo file — metodo + fonti |

## Metodo di scoring (riproducibile)

### Formula

```
score (0-10) = 10 × (vol_norm^0.35) × (kd_inv_norm^0.25) × (comp_inv_norm^0.20) × (rpm_norm^0.20)
```

### Componenti

1. **Volume normalizzato** (`vol_norm`, log scale 500→40000)
   - 500 ricerche/mese = 0.0
   - 40.000 ricerche/mese = 1.0
   - Log scale perché la differenza tra 1K e 10K è molto più significativa di quella tra 30K e 40K

2. **KD inverso normalizzato** (`kd_inv_norm`, lineare 0→100)
   - KD 0 = 1.0 (facilissimo)
   - KD 100 = 0.0 (impossibile per sito nuovo)

3. **Competition inverse** (`comp_inv_norm`, basata su max DR competitor in top 3 SERP)
   - DR competitor max = 100 → 0.0
   - DR competitor max = 0 → 1.0
   - Razionale: se il competitor più forte in SERP ha DR 80, ci vorranno 12-18 mesi per scalfirlo

4. **RPM normalizzato** (`rpm_norm`, lineare $0.02→$0.08)
   - $0.02 = 0.0 (dev tools, nicchia povera AdSense)
   - $0.08 = 1.0 (insurance/mutui premium IT)

### Pesi razionali

- **Volume 0.35** (max): senza traffico non c'è monetizzazione
- **KD inverso 0.25**: minore KD = posizionamento più rapido = ROI più veloce
- **Competition inverse 0.20**: correlato a KD ma misura diversamente (qualità backlink top player vs media SERP)
- **RPM 0.20**: nicchia finance IT vale 3-5x dev tools, ma è secondaria al volume

Gli esponenti rendono la curva più "spigolosa" = amplificano le differenze. Un competitor con DR 90 viene penalizzato molto più che in una media aritmetica.

### Come eseguire

```bash
cd /c/Users/cadau/Projects/calcolatori-it/EVIDENCE/keyword-research
python3 score_calc.py
```

Output: tabella formattata con tutte le keyword + top 3 priorità.

Per aggiungere nuove keyword: modifica il dict `keywords` in `score_calc.py` (campi: kw, vol, kd, comp_max_dr, top3, rpm, intent_score, notes).

## Fonti dati (ordine di affidabilità)

### Tier 1: verificato (fonti primarie)
- **DR competitor**: Ahrefs public API / ahrefstop.com (dati riportati in `pilota-scoring.md`)
  - fiscoetasse.com: DR 73 verificato
  - ilsole24ore.com: DR 89 verificato
- **RPM range finance IT**: BRIEF.md + Rahul post (`SOURCES/rahul-post-x-2091831460055671085.md`), confermato da conoscenza mercato AdSense IT
- **Casistica TFR**: marcomanetti.it/casi-studio-seo (caso studio verificato: 300 visite/mese con 1 calcolatore TFR su dominio terzo livello)

### Tier 2: stima motivata (web SERP analysis)
- **Search volume mensile IT**: SERP density + cross-check con range Mangools/Semrush pubblici. Tutte stime, da validare con Google Search Console a 30-60 giorni post-deploy.
- **DR competitor non verificati direttamente**: stima per similar profile (media IT consolidato = DR 60-75, banca corporate = DR 65-78, vertical media = DR 40-65, exact-match domain = DR 15-30).
- **KD keyword**: stima basata su qualità/quantità backlink dei top 10 SERP, intent, presenza di brand trust signals.

### Tier 3: gap documentati
- **Prompt Kimi Swarm** (menzionati nel BRIEF come fonte operativa Rahul): non accessibili direttamente, dump in `SOURCES/` sono placeholder. Gap accettato dal Boss Bot nel DECISION 2026-08-25 (non blocca MVP).
- **Tool SEO completi** (Mangools/Semrush/Ahrefs paid): non disponibili in questo profilo analyst. Validazione fase 2 con accesso acquistato.

## Limitazioni note del modello

1. **Volume è una stima**, non misurato. Validare con Google Search Console.
2. **Stagionalità** non è modellata dinamicamente. IMU e TFR hanno picchi del 50-100% del volume medio in certi mesi. Considerare il timing di pubblicazione.
3. **DR competitor** sono per lo più stime, non tutti verificati via Ahrefs.
4. **Modello non cattura content gap qualitativo**: page speed, UX, schema.org, freshness dei dati. Un tool con DR 0 ma UX 10x superiore può vincere contro DR 60 con UX mediocre.
5. **Singolo mercato (IT)**: nessuna validazione per espansione futura (EN, ES, DE).

## Roadmap fase 2

Quando avremo accesso a tool SEO paid:
1. Ricalibrare volumi con dati Mangools/Semrush/Ahrefs esatti
2. Verificare DR di tutti i 21 competitor identificati
3. Aggiungere keyword long-tail (es. "calcolatore TFR netto 2026", "IMU seconda casa comodato d'uso")
4. Validare RPM per singola keyword con AdSense API (post-apply)
5. Modello dinamico stagionalità: pesare il volume mensile atteso vs annuale

## Workflow per prossimi task keyword

Per ogni nuova batch di keyword da analizzare:

1. Web search SERP IT per la keyword → identifica top 10
2. Per ciascun top 3, cerca DR (Ahrefs public API o stima motivata)
3. Stima volume mensile (SERP density + Trends IT + competitor ranking)
4. Stima KD (qualità backlink top 10 + intent)
5. Stima RPM (categoria nicchia + cross-check con range noti)
6. Inserisci in `score_calc.py` → run → leggi output
7. Scrivi/aggiorna markdown report con raccomandazione priorità

## Handoff

- **software-architect**: inizio progettazione monorepo (decisione TFR-first)
- **frontend-developer**: implementa TFR (template monorepo già pronto)
- **test-automation-engineer**: smoke test E2E TFR + Stipendio Netto + IVA
- **content-creator**: JSON-LD Calculator schema + FAQ per TFR
- **chief-of-staff**: aggrega report per Manuel, richiedi approvazione deploy

---

**Ultimo aggiornamento**: 2026-08-25 18:55 (Europe/Rome)
**Autore**: analyst profile, Hermes Agent
**Version**: 1.0 (Pilot MVP)
