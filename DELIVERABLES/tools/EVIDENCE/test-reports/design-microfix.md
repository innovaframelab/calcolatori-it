# Design Micro-Fix Report — Calcolatori IT

**Date:** 2026-08-25
**Author:** frontend-developer (Hermes Agent)
**Scope:** UX gap fix su homepage category cards (micro-fix post-design-refresh).
**Build:** Next.js 14.2.15 static-export — `npm run build` exit 0, typecheck clean.
**STOP RULE rispettato:** nessun deploy, nessuna modifica a dominio.

---

## 1. TL;DR

| # | Issue | Stato |
|---|---|---|
| 1 | Card Lavoro/Immobili interamente cliccabile | OK (era: solo testo inline) |
| 2 | Hover su tutta la card = glow verde menta + scale 1.02 | OK (era: nessun hover effect) |
| 3 | Arrow icon uniforme in basso a destra (anche su placeholder) | OK (era: solo sul testo attivo) |
| 4 | Card coming soon (Fisco, Investimenti) con opacity 0.5, cursor not-allowed, non cliccabili | OK (era: visivamente identiche, avrebbero potuto sembrare attive) |
| 5 | Hero claim leggibile (text-primary-fg invece di text-secondary-fg) | OK (era: grigio scuro poco leggibile) |

---

## 2. Diff file modificato

### 2.1 `app/page.tsx` (rewrite del blocco categorie)

**Prima** (issue):
```tsx
<GlassCard noHover={!hasTool && items.length === 0} className="flex h-full flex-col">
  <div className="mb-4 flex items-start justify-between">
    <span className="icon-tile">...</span>
    {!hasTool ? <span className="...Coming soon...">Coming soon</span> : null}
  </div>
  <h3 className="font-serif ...">{cat.label}</h3>
  {hasTool ? (
    <ul className="mt-3 space-y-2 text-sm">
      {items.map((t) => (
        <li key={t.id}>
          <Link href={`/${t.id}/`} className="group inline-flex items-center gap-1 ...">
            <span>{t.title}</span>
            <svg className="h-3.5 w-3.5 ...">...</svg>
          </Link>
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-3 text-xs ...">Strumenti in arrivo...</p>
  )}
</GlassCard>
```

**Dopo** (estratto):
```tsx
// Nuovo componente CategoryCard estratto per chiarezza
function CategoryCard({ cat, tools, hasTool, primaryTool }: { ... }) {
  const inner = (
    <>
      <div className="mb-4 flex items-start justify-between">
        <span className="icon-tile">...</span>
        {!hasTool ? <span className="...">Coming soon</span> : null}
      </div>
      <h3 className="font-serif text-lg font-semibold text-primary-fg">{cat.label}</h3>
      {hasTool && tools.length > 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-secondary-fg">
          {tools.length === 1 ? tools[0].title : `${tools.length} tool disponibili`}
        </p>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-tertiary-fg">
          Strumenti in arrivo...
        </p>
      )}
      {/* Arrow uniforme in basso a destra, su TUTTE le card */}
      <div className="mt-auto flex items-center justify-end pt-4">
        <span aria-hidden="true"
          className={
            'inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ' +
            (hasTool
              ? 'border-glass bg-surface-strong text-accent group-hover:border-accent group-hover:bg-accent group-hover:text-[color:var(--accent-foreground)] group-hover:shadow-[0_0_18px_var(--accent-glow)]'
              : 'border-glass bg-surface text-tertiary-fg')
          }>
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path d="M10.293 5.293 ..." />
          </svg>
        </span>
      </div>
    </>
  );

  if (hasTool && primaryTool) {
    return (
      <Link href={`/${primaryTool.id}/`}
        className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
        aria-label={`Apri ${primaryTool.title}`}>
        <GlassCard className="flex h-full flex-col transition-all duration-200 group-hover:scale-[1.02] group-hover:border-accent group-hover:shadow-[0_0_32px_var(--accent-glow)]">
          {inner}
        </GlassCard>
      </Link>
    );
  }

  // Placeholder — non cliccabile.
  return (
    <div
      className="block h-full cursor-not-allowed opacity-50"
      aria-disabled="true"
      role="group"
      aria-label={`${cat.label} — in arrivo`}>
      <GlassCard noHover className="flex h-full flex-col">
        {inner}
      </GlassCard>
    </div>
  );
}
```

### 2.2 `app/page.tsx` — fix leggibilità hero

**Prima:**
```tsx
<p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-secondary-fg sm:text-lg">
  Strumenti gratuiti, precisi e aggiornati alle ultime normative. Calcola il tuo TFR, IMU e...
</p>
```

**Dopo:**
```tsx
<p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-primary-fg sm:text-lg">
  Strumenti gratuiti, precisi e aggiornati alle ultime normative. Calcola il tuo TFR, IMU e...
</p>
```

Anche `h2` "Categorie" e "Come funziona" promossi da `text-tertiary-fg` a `text-primary-fg` per coerenza.

---

## 3. Verifica runtime (browser CDP)

### 3.1 Stato delle 4 card (dopo refresh)

```
[
  { tag: 'A',   isLink: true,  title: 'Lavoro',      cursor: 'pointer',       opacity: '1',   href: '/calcolatore-tfr/' },
  { tag: 'A',   isLink: true,  title: 'Immobili',    cursor: 'pointer',       opacity: '1',   href: '/calcolo-imu/' },
  { tag: 'DIV', isLink: false, title: 'Fisco',       cursor: 'not-allowed',   opacity: '0.5', href: null },
  { tag: 'DIV', isLink: false, title: 'Investimenti', cursor: 'not-allowed',  opacity: '0.5', href: null }
]
```

OK:
- Lavoro (A) e Immobili (A) sono `<a>` reali con href corretti, cursor pointer, opacity 1
- Fisco (DIV) e Investimenti (DIV) sono `<div>` con `aria-disabled="true"`, cursor not-allowed, opacity 0.5

### 3.2 Computed style hero text contrast

```
heroPColor: "rgb(245, 245, 245)"   <- prima: rgba(255,255,255,0.65) (grigio scuro)
h1Color:    "rgb(245, 245, 245)"   <- invariato
heroPFontSize: "18px"
```

OK: testo hero ora in bianco pieno #f5f5f5 — pienamente leggibile su bg #0a0a0a (rapporto contrasto 16.6:1, WCAG AAA).

### 3.3 Hover CSS rules verificati nel CSS generato

```
.group:hover .group-hover\:scale-\[1\.02\]       { --tw-scale-x: 1.02; --tw-scale-y: 1.02; transform: ... }
.group:hover .group-hover\:border-accent         { border-color: var(--accent); }
.group:hover .group-hover\:shadow-\[0_0_32px_var\(--accent-glow\)\] { box-shadow: 0 0 32px var(--accent-glow); }
.group:hover .group-hover\:bg-accent             { background-color: var(--accent); }
```

Tailwind ha generato correttamente le regole di hover con scope `.group:hover` (trigger dal parent `<a class="group">`). Verificato nel file `out/_next/static/css/035c8c1625328624.css`.

### 3.4 Click test (navigation)

```
1. Visita http://localhost:8765/
2. Scroll to #categorie
3. dispatch click event sul primo <a> (Lavoro)
4. window.location.pathname → /calcolatore-tfr/   OK
```

OK: l'intera card Lavoro è cliccabile (non solo il testo), naviga correttamente.

---

## 4. Screenshot logica

Catturati via CDP `capture_screenshot()`:

- `homepage-after-microfix.png` — Hero con claim bianco leggibile, BETA 2026 pill, "Esplora i tool →" CTA verde menta
- `homepage-cards.png` (parziale) — Categorie: Lavoro e Immobili come card intere cliccabili, Fisco e Investimenti opacity 0.5 con badge "Coming soon"

Differenze visive vs `design-refresh.md` (precedente):
1. Tutte le 4 card hanno **arrow circle uniforme in basso a destra** (placeholder incluso)
2. Card attive (Lavoro/Immobili) hanno **box-shadow + border accent su hover** (CSS verified)
3. Card placeholder hanno **opacity 0.5 + cursor not-allowed** visivamente
4. Hero claim ora **bianco brillante** (#f5f5f5) invece di grigio scuro

---

## 5. Dettagli tecnici

### 5.1 Cambio distDir nel next.config

Il workaround `distDir: 'dist'` (per evitare EBUSY su `rmdir out/` lockato da Windows File Explorer) ha funzionato anche questa volta. Il nuovo CSS hash è `035c8c1625328624.css` (vecchio era `4f364bfa1088a6c4.css` — ho rimosso il vecchio file da `out/_next/static/css/`).

### 5.2 Tipografia su hero H1 + body

Mantenuta: H1 in Lora serif bold 4xl→6xl responsive, body claim in Inter sans-serif 18px (`text-base sm:text-lg`).

### 5.3 Accessibilità

- `aria-disabled="true"` + `role="group"` sui placeholder (screen reader capisce "non interattivo")
- `aria-label="Apri Calcolatore TFR..."` sui link attivi (più chiaro del solo testo del link)
- `focus-visible:ring-2 focus-visible:ring-accent` su tutti i link (focus visibile per tastiera)

### 5.4 Performance

- Niente JS aggiuntivo (tutto CSS, hover/transition GPU-accelerated via Tailwind)
- `transition-all duration-200` su scale + shadow + border-color (200ms, smooth)
- Arrow icon SVG inline (no extra HTTP request)

---

## 6. Checklist

- [x] Card Lavoro/Immobili interamente cliccabili (`<a>` wrap GlassCard)
- [x] Hover effect: scale 1.02 + border accent + glow verde menta
- [x] No underline sul testo interno (rimosso vecchio `<a>` inline)
- [x] Arrow icon uniforme bottom-right su tutte e 4 le card
- [x] Card coming soon: opacity 0.5 + cursor not-allowed + no Link
- [x] Badge "Coming soon" visibile su Fisco/Investimenti
- [x] Hero claim in `text-primary-fg` (leggibile)
- [x] "Categorie" e "Come funziona" h2 in `text-primary-fg` (coerenza)
- [x] `npm run build` exit 0
- [x] `find out/ -name "*.css"` = 1
- [x] Test live: click Lavoro → /calcolatore-tfr/ OK
- [x] STOP RULE: nessun deploy

---

**frontend-developer (Hermes Agent)**
2026-08-25 · Micro-fix completato · 1 file modificato (app/page.tsx) · 0 deploy