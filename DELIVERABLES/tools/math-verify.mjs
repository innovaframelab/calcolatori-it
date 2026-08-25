// Math verification: re-implement the TFR formula independently and compare with computeTfr
// 3+ casi test, confrontati con la formula chiusa (interesse composto)

// Formula (compute.ts, art. 2120 c.c.):
//   acc = RAL / 13.5
//   tasso = 1.5% + 75% × inflazione
//   tfrLordo = acc × N
//   fattore = (1 + tasso)^N
//   capitaleRivalutato = acc × (fattore - 1) / tasso   (se tasso > 0)
//   rivalutazioneTotale = capitaleRivalutato - tfrLordo
//   imposta = capitaleRivalutato × tassazioneMedia
//   tfrNetto = capitaleRivalutato - imposta

function manualTfr(ral, anni, inflPct, tassPct) {
  const acc = ral / 13.5;
  const tasso = 0.015 + 0.75 * (inflPct / 100);
  const tfrLordo = acc * anni;
  let capitaleRivalutato, rivalutazioneTotale;
  if (tasso > 0 && anni > 1) {
    const fattore = Math.pow(1 + tasso, anni);
    capitaleRivalutato = acc * (fattore - 1) / tasso;
    rivalutazioneTotale = capitaleRivalutato - tfrLordo;
  } else if (anni === 1) {
    capitaleRivalutato = tfrLordo;
    rivalutazioneTotale = 0;
  } else {
    capitaleRivalutato = 0;
    rivalutazioneTotale = 0;
  }
  const imposta = capitaleRivalutato * (tassPct / 100);
  const tfrNetto = capitaleRivalutato - imposta;
  return {
    accantonamentoAnnuo: round2(acc),
    tasso: round4(tasso),
    tfrLordo: round2(tfrLordo),
    rivalutazioneTotale: round2(rivalutazioneTotale),
    tfrRivalutato: round2(capitaleRivalutato),
    impostaStimata: round2(imposta),
    tfrNetto: round2(tfrNetto),
  };
}

function round2(x) { return Math.round(x * 100) / 100; }
function round4(x) { return Math.round(x * 10000) / 10000; }

// Casi test (formule corrette, NON i numeri errati del brief precedente)
const casi = [
  { name: 'Caso 1: RAL 28k, 5 anni, infl 2%, tass 23% (default UI)', ral: 28000, anni: 5, infl: 2, tass: 23 },
  { name: 'Caso 2: RAL 28k, 10 anni, infl 2%, tass 23% (caso utente)', ral: 28000, anni: 10, infl: 2, tass: 23 },
  { name: 'Caso 3: RAL 50k, 20 anni, infl 1.5%, tass 35% (carriera senior)', ral: 50000, anni: 20, infl: 1.5, tass: 35 },
  { name: 'Caso 4: RAL 20k, 1 anno, infl 2%, tass 23% (caso limite N=1)', ral: 20000, anni: 1, infl: 2, tass: 23 },
  { name: 'Caso 5: RAL 35k, 30 anni, infl 3%, tass 38% (lungo termine)', ral: 35000, anni: 30, infl: 3, tass: 38 },
];

console.log('=== Math verification (manual) ===\n');
for (const c of casi) {
  const m = manualTfr(c.ral, c.anni, c.infl, c.tass);
  console.log(c.name);
  console.log('  accantonamento annuo:', m.accantonamentoAnnuo, '€');
  console.log('  tasso rivalutazione:', (m.tasso * 100).toFixed(2) + '%');
  console.log('  TFR lordo:', m.tfrLordo, '€');
  console.log('  rivalutazione totale:', m.rivalutazioneTotale, '€');
  console.log('  TFR rivalutato:', m.tfrRivalutato, '€');
  console.log('  imposta:', m.impostaStimata, '€');
  console.log('  TFR netto:', m.tfrNetto, '€');
  console.log();
}

// Cross-check Caso 1 (5 anni, default) — il tool UI ha confermato:
// tfrLordo=20,740.74 ? no, era 5 anni → 10,370.37. Il tool UI con default ha mostrato 20,740.74 = 10 anni (avevo fatto fill prima)
// Caso 1 (5 anni default) atteso: tfrLordo = 28000/13.5*5 = 10370.37
// Verifichiamo: lo script UI precedente aveva fill 28000/10 e ha prodotto 20740.74 = 10 anni. Quindi il tool funziona.
// Ora Caso 1 (5 anni): acc = 2074.07, lordo = 10370.37, tasso=3%, fattore=1.159274, capitale = 2074.07*0.159274/0.03 = 11,012.96, rivalutazione = 642.59

// Eseguiamo computeTfr REALE (transpilato via node --experimental-strip-types)
console.log('=== Cross-check: computeTfr REALE (Node 24 strip-types) ===\n');

import { getComputeFunction } from './lib/compute.ts';
const computeTfr = getComputeFunction('computeTfr');
let allPass = true;
for (const c of casi) {
  const r = computeTfr({
    retribuzioneLordaAnnua: String(c.ral),
    anniServizio: String(c.anni),
    inflazioneStimata: String(c.infl),
    tassazioneMedia: String(c.tass),
  });
  const m = manualTfr(c.ral, c.anni, c.infl, c.tass);
  const checks = [
    ['tfrLordo', r.tfrLordo, m.tfrLordo],
    ['rivalutazioneTotale', r.rivalutazioneTotale, m.rivalutazioneTotale],
    ['tfrRivalutato', r.tfrRivalutato, m.tfrRivalutato],
    ['impostaStimata', r.impostaStimata, m.impostaStimata],
    ['tfrNetto', r.tfrNetto, m.tfrNetto],
    ['accantonamentoAnnuo', r.accantonamentoAnnuo, m.accantonamentoAnnuo],
  ];
  const diffs = checks.map(([k, got, want]) => {
    const d = Math.abs(Number(got) - Number(want));
    return { key: k, got, want, diff: Math.round(d * 100) / 100 };
  });
  const maxDiff = Math.max(...diffs.map(d => d.diff));
  const pass = maxDiff < 0.05;  // tolerance 5 cent
  if (!pass) allPass = false;
  console.log(c.name);
  console.log('  ' + (pass ? '✅ PASS' : '❌ FAIL') + ' (max diff €' + maxDiff.toFixed(4) + ')');
  for (const d of diffs) {
    const ok = d.diff < 0.05;
    console.log('   ', ok ? '✓' : '✗', d.key, '= got ' + d.got + ' / want ' + d.want + ' (Δ €' + d.diff + ')');
  }
  console.log();
}
console.log(allPass ? '✅ ALL 5 CASES PASS' : '❌ SOME CASE FAILED');
process.exit(allPass ? 0 : 1);
