# Calcolatori IT — Project Brief

**Status:** Pilot (week 0 — bootstrap)
**Score:** 0 (no audit yet — primo sito web da zero)
**Stack target:** Next.js static export + Cloudflare Pages (€0/mese) + AdSense
**Dominio TBD:** calcolatori.it o calcolatori-online.it (verificare disponibilità)

---

## What we are building

Un sito italiano di calcolatori/utility tool finanziari e fiscali, monetizzato con AdSense. Target: utenti italiani che cercano "calcolatore TFR", "calcolo IMU", "stipendio netto" su Google. MVP = 7 calcolatori pilota pubblicati nelle prime 2 settimane.

## Why this project

- **Modello provato**: calculator.net fa $1M/mese, sleepcalculator.com $36K/mese (DR 6, 0 backlink). Boring tool empire è la nicchia #1 tra le 9 elencate nel post di @sairahul1 (https://x.com/sairahul1/status/2091831460055671085).
- **95% automatizzabile**: il contenuto è procedurale (template + dati), non creativo. Perfetto per la nostra squad.
- **Nichia finance IT meno satura** di quella USA/EN. Competitor principali: fiscoetasse.com (articoli, non tool), calcolatriceonline.it (vecchio, PHP 5.6). Vantaggio competitivo se pubblichiamo tool statici moderni e veloci.
- **RPM alto**: $0.04-0.06 in nicchia finance/insurance/legale IT (3-5x dev tools).
- **Time horizon realistico**: 6 mesi per $500-2K/mese, 12 mesi per $3-8K/mese.

## Squad

| Bot | Role | SOUL | Status attuale |
|---|---|---|---|
| `audit-orchestrator` | Boss bot — orchestrator, project bootstrap, dispatch | `profiles/audit-orchestrator/SOUL.md` | stopped — da avviare per primo |
| `researcher` | Keyword research + scraping prompt Rahul | `profiles/researcher/SOUL.md` | stopped |
| `analyst` | Scoring competition + RPM forecast | `profiles/analyst/SOUL.md` | stopped |
| `software-architect` | Monorepo Next.js template | `profiles/software-architect/SOUL.md` | stopped |
| `frontend-developer` | Implementa singoli tool dal template | `profiles/frontend-developer/SOUL.md` | **running** |
| `test-automation-engineer` | Smoke test E2E | `profiles/test-automation-engineer/SOUL.md` | **running** |
| `content-creator` | Meta description, FAQ schema, OG | `profiles/content-creator/SOUL.md` | **running** |
| `chief-of-staff` | Check-in a Manuel, report aggregati | `profiles/chief-of-staff/SOUL.md` | **running** |

**STOP RULE canonico del post Rahul**: ogni bot DRAFTA, non pubblica. Solo Manuel approva.

## Workflow

1. **researcher** → estrae i prompt Kimi Swarm operativi dal post Rahul + post linkato (https://x.com/sairahul1/status/2089995692874068433), tramite **agent-reach → opencli twitter thread/article** (NO Scrapling per i social).
2. **researcher** → genera lista di 50 keyword "quick win" (search>500/mese IT, KD<20, intent=tool).
3. **analyst** → score competition + RPM potenziale, top 10.
4. **Manuel** → approva top 10.
5. **software-architect** → progetta template monorepo (1 template × N tool).
6. **frontend-developer** → implementa 7 tool pilota, compila solo i dati nel template.
7. **test-automation-engineer** → smoke test E2E.
8. **content-creator** → meta description, JSON-LD FAQ, OG image.
9. **chief-of-staff** → check-in con Manuel con link preview per approvazione finale.
10. **Manuel** → approva/declina. Deploy via Cloudflare Pages.

**Cadenza:** 1 tool al giorno = 30 tool/mese = 180 tool in 6 mesi.

## File structure

```
calcolatori-it/
├── BRIEF.md                      ← questo file
├── DECISIONS.md                  ← log decisioni architetturali
├── NEXT-STEPS.md                 ← cosa fare adesso
├── README.md
├── DELIVERABLES/
│   ├── tools/                    ← codice sorgente dei singoli calculator
│   ├── seo/                      ← sitemap, robots, structured data
│   └── reports/                  ← report settimanali ranking + revenue
├── EVIDENCE/
│   ├── keyword-research/         ← CSV con 50 keyword + score
│   ├── competitor-analysis/      ← screenshot/dump competitor IT
│   └── traffic-logs/             ← Search Console export
├── SCRIPTS/
│   ├── deploy.sh                 ← Cloudflare Pages deploy
│   ├── adsense-apply.md          ← procedura申請 AdSense
│   └── keyword-research.py       ← wrapper opencli + scoring
├── NOTES/
│   ├── tools-pipeline.md         ← note implementazione monorepo
│   └── learnings.md              ← lesson imparate
└── SOURCES/
    ├── rahul-post-x-2091831460055671085.md   ← dump agente-reach
    └── rahul-followup-2089995692874068433.md ← dump agente-reach
```

## Top 5 priorities

1. **Recuperare prompt Kimi Swarm** dal post Rahul + followup tramite agent-reach → opencli twitter thread/article (settimana 0)
2. **Verificare dominio** calcolatori.it / calcolatori-online.it disponibile (settimana 0)
3. **Setup monorepo Next.js** + 1 template calculator riutilizzabile (settimana 1)
4. **Pubblicare 3 tool pilota** (TFR, IMU, Stipendio Netto) entro settimana 2
5. **Apply AdSense** dopo aver pubblicato almeno 5-10 tool (settimana 3-4)

## How to resume after time off

1. Leggi BRIEF.md (questo file)
2. Leggi DECISIONS.md per capire cosa è già stato deciso
3. Leggi NEXT-STEPS.md per sapere cosa fare adesso
4. Chiedi a Manuel se vuole continuare da NEXT-STEPS o ripartire da capo
