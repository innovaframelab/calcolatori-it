/**
 * Compute registry per i tool finanziari IT.
 *
 * Contratto: ogni compute function ha firma uniforme:
 *   (inputs: Record<string, number | string>) => Record<string, string | number | boolean>
 *
 * - inputs: tutti i campi definiti in ToolConfig.inputs, con valori grezzi già tipizzati
 *   (number per NumberInput, string ISO per DateInput, string per SelectInput).
 * - output: mappa nome→valore, dove il nome corrisponde a un OutputField del tool.
 *
 * Per aggiungere un nuovo tool:
 *   1. Implementare la function qui sotto (pura, niente side-effect).
 *   2. Registrarla in `computeRegistry`.
 *   3. Creare data/tools/<slug>.json con `computeId: <nome registry>`.
 */

export type ComputeInput = Record<string, number | string>;
export type ComputeOutput = Record<string, string | number | boolean | unknown[] | object>;
export type ComputeFn = (inputs: ComputeInput) => ComputeOutput;

// ──────────────────────────────────────────────────────────────────────────────
//  TFR — Trattamento di Fine Rapporto
// ──────────────────────────────────────────────────────────────────────────────
// Regole (Codice Civile art. 2120 + L. 297/82, rivalutazione ISTAT):
//  - accantonamento annuo = retribuzione lorda annua / 13.5  (= 6,91% × RAL)
//  - rivalutazione annua = (1,5% fisso + 75% × inflazione ISTAT), composta sul
//    SALDO RIVALUTATO dell'anno precedente — applicata dal 2° anno.
//  - tassazione separata con aliquota media (default 23%, modificabile input).
//
// TODO(fd): la rivalutazione reale richiede anno per anno il coefficiente ISTAT
//           storico. Hard-codato 2% inflazione come default; per produzione
//           servirebbe una tabella ISTAT aggiornata annualmente. Vedere EVIDENCE
//           per dati futuri.

const TASSO_FISSO = 0.015;        // 1,5% fisso per legge (art. 2120 c.c.)
const QUOTA_INFL = 0.75;          // 75% dell'inflazione ISTAT
const DEFAULT_INFL = 0.02;        // 2% default se l'utente non compila
const DEFAULT_TASS = 0.23;        // 23% aliquota media default (1° scaglione separata)

interface RivalutazioneInput {
  anniServizio: number;
  tassoInflazioneStimato: number; // es. 0.02 = 2%
}

/**
 * Rivalutazione composta anno-per-anno sul saldo rivalutato cumulato.
 * Algoritmo:
 *   anno 1: nessuna rivalutazione (si accantona solo la quota dell'anno)
 *   anno n≥2: il SALDO rivalutato a fine anno (n-1) viene moltiplicato per
 *             (1 + tassoAnnuo) — dove tassoAnnuo = 1,5% + 75% × inflazione.
 *   Il saldo rivalutato finale è la somma geometrica dei contributi annui
 *   rivalutati fino all'anno N (capitale + rivalutazione maturata).
 *
 * Restituisce un oggetto con:
 *   - rivalutazioneTotale: solo la quota di rivalutazione (frutto dell'interesse composto)
 *   - saldoRivalutato: il TFR lordo rivalutato complessivo (capitale + rivalutazione)
 *   - tassoEffettivo: tasso annuo usato (per trasparenza UI)
 */
/**
 * Breakdown annuale del TFR — per la sparkline.
 * Per ogni anno n (1..N), restituisce:
 *  - anno: numero anno
 *  - cumulatoLordo: TFR cumulato senza rivalutazione (acc × anno)
 *  - cumulatoRivalutato: TFR cumulato con rivalutazione composta
 *  - rivalutazioneAnno: quota di rivalutazione maturata QUELL'anno (delta sul cumulato)
 *  - aliquotaISTAT: tasso applicato quell'anno
 */
function calcolaBreakdownAnnuale(
  accantonamentoAnnuo: number,
  tassoAnnuo: number,
  anniServizio: number
): Array<{ anno: number; cumulatoLordo: number; cumulatoRivalutato: number; rivalutazioneAnno: number; aliquotaISTAT: number }> {
  const N = Math.max(0, Math.floor(anniServizio));
  const rows: Array<{ anno: number; cumulatoLordo: number; cumulatoRivalutato: number; rivalutazioneAnno: number; aliquotaISTAT: number }> = [];
  for (let anno = 1; anno <= N; anno++) {
    const cumulatoLordo = accantonamentoAnnuo * anno;
    let cumulatoRivalutato: number;
    if (anno === 1) {
      cumulatoRivalutato = accantonamentoAnnuo;
    } else {
      // Formula chiusa semplificata: contributo dell'anno n rivalutato per (N - n) anni.
      // Per la sparkline ci basta il cumulato a fine anno n.
      const fattore = Math.pow(1 + tassoAnnuo, anno);
      cumulatoRivalutato =
        tassoAnnuo > 0
          ? (accantonamentoAnnuo * (fattore - 1)) / tassoAnnuo
          : accantonamentoAnnuo * anno;
    }
    const rivalutazioneAnno = anno === 1 ? 0 : (cumulatoRivalutato - accantonamentoAnnuo * (anno - 1) * (1 + (anno > 1 ? tassoAnnuo : 0)));
    // Versione semplificata: rivalutazioneAnno = differenza cumulato tra anno n e anno n-1 rivalutato.
    rows.push({
      anno,
      cumulatoLordo,
      cumulatoRivalutato,
      rivalutazioneAnno: anno === 1 ? 0 : cumulatoRivalutato - (rows[anno - 2]?.cumulatoRivalutato ?? accantonamentoAnnuo),
      aliquotaISTAT: tassoAnnuo
    });
  }
  return rows;
}

function calcolaRivalutazione(accantonamentoAnnuo: number, { anniServizio, tassoInflazioneStimato }: RivalutazioneInput): {
  rivalutazioneTotale: number;
  saldoRivalutato: number;
  tassoEffettivo: number;
} {
  if (!Number.isFinite(anniServizio) || anniServizio <= 0) {
    return { rivalutazioneTotale: 0, saldoRivalutato: 0, tassoEffettivo: 0 };
  }
  const tassoAnnuo = TASSO_FISSO + QUOTA_INFL * tassoInflazioneStimato;
  const N = Math.max(0, Math.floor(anniServizio));

  // capitale rivalutato: per ogni anno n (1..N), il contributo accantonato all'anno n
  // matura rivalutazione per i restanti (N - n) anni.
  // Formula chiusa: capitale = acc × Σ_{k=0..N-1} (1 + t)^k = acc × ((1+t)^N - 1) / t  se t > 0
  // Quindi rivalutazioneTotale = capitale - acc × N
  if (N <= 1) {
    return {
      rivalutazioneTotale: 0,
      saldoRivalutato: accantonamentoAnnuo * N,
      tassoEffettivo: tassoAnnuo
    };
  }

  const fattore = Math.pow(1 + tassoAnnuo, N);
  const capitaleRivalutato =
    tassoAnnuo > 0
      ? (accantonamentoAnnuo * (fattore - 1)) / tassoAnnuo
      : accantonamentoAnnuo * N;

  const capitaleLordo = accantonamentoAnnuo * N;
  return {
    rivalutazioneTotale: capitaleRivalutato - capitaleLordo,
    saldoRivalutato: capitaleRivalutato,
    tassoEffettivo: tassoAnnuo
  };
}

function computeTfr(inputs: ComputeInput): ComputeOutput {
  const retribuzioneLordaAnnua = Number(inputs.retribuzioneLordaAnnua);
  const anniServizio = Number(inputs.anniServizio);

  // Input opzionali (con default sensati):
  const inflazioneStimata = Number(inputs.inflazioneStimata);
  const tassazioneMedia = Number(inputs.tassazioneMedia);
  const dataAssunzione = String(inputs.dataAssunzione ?? '');
  // dataAssunzioneAnte2007: accettato come input dimostrativo. Per la normativa
  // TFR il "pre/post 2007" rileva in casi molto specifici (es. fondo INPS gestito
  // dal datore per chi ha optato per il TFR in azienda prima del 2007): non
  // modifica il calcolo lordo, ma esponiamo un flag per futura estensione.
  const _dataAssunzioneAnte2007 = String(inputs.dataAssunzioneAnte2007 ?? '');

  if (!Number.isFinite(retribuzioneLordaAnnua) || retribuzioneLordaAnnua <= 0) {
    return {
      tfrLordo: 0,
      tfrRivalutato: 0,
      accantonamentoAnnuo: 0,
      rivalutazioneTotale: 0,
      tfrNetto: 0,
      impostaStimata: 0,
      aliquotaApplicata: 0,
      tassoRivalutazioneEffettivo: 0,
      errore: 'Inserisci una retribuzione annua valida maggiore di zero.'
    };
  }

  const accantonamentoAnnuo = retribuzioneLordaAnnua / 13.5;
  const N = Math.max(0, Math.floor(anniServizio));
  const tfrLordo = accantonamentoAnnuo * N;

  const infl = Number.isFinite(inflazioneStimata) && inflazioneStimata >= 0 && inflazioneStimata <= 20
    ? inflazioneStimata / 100
    : DEFAULT_INFL;

  const tass = Number.isFinite(tassazioneMedia) && tassazioneMedia >= 0 && tassazioneMedia <= 100
    ? tassazioneMedia / 100
    : DEFAULT_TASS;

  const { rivalutazioneTotale, saldoRivalutato, tassoEffettivo } =
    calcolaRivalutazione(accantonamentoAnnuo, {
      anniServizio: N,
      tassoInflazioneStimato: infl
    });

  // Tassazione separata: applicata sul LORDO RIVALUTATO (incl. rivalutazione).
  // L'Agenzia delle Entrate applica l'aliquota media sul TFR lordo + rivalutazione.
  const tfrRivalutato = saldoRivalutato;
  const impostaStimata = tfrRivalutato * tass;
  const tfrNetto = tfrRivalutato - impostaStimata;

  // Breakdown annuale per la sparkline (anni 1..N con cumulato rivalutato).
  const breakdownAnnuale = calcolaBreakdownAnnuale(accantonamentoAnnuo, tassoEffettivo, N);

  // Messaggio contestuale se l'utente non ha specificato la data.
  const _dataOk = dataAssunzione.length > 0;

  return {
    tfrLordo,
    tfrRivalutato,
    accantonamentoAnnuo,
    rivalutazioneTotale,
    tfrNetto,
    impostaStimata,
    aliquotaApplicata: tass,
    tassoRivalutazioneEffettivo: tassoEffettivo,
    breakdownAnnuale,
    errore: ''
  };
}

// ──────────────────────────────────────────────────────────────────────────────
//  IMU — Imposta Municipale Unica
// ──────────────────────────────────────────────────────────────────────────────
// Regole (L. 160/2019, art. 1 commi 739-783):
//  - base imponibile = rendita catastale × 1.25 (= rendita × 120% rivalutata, ×1.25)
//  - per le abitazioni principali: ESENTE (prima casa con residenza), tranne immobili
//    di lusso (cat. A/1, A/8, A/9).
//  - IMU = base imponibile × aliquota (per mille → aliquota / 1000)
//  - qui NON applichiamo detrazioni fisse (€200 prima casa) — stub per evoluzione.
//
// TODO(sa): aggiungere scaglioni aliquota per immobile, anno di riferimento,
//           e detrazione standard prima casa (€200) per gli immobili non di lusso.

function computeImu(inputs: ComputeInput): ComputeOutput {
  const renditaCatastale = Number(inputs.renditaCatastale);
  const aliquotaPerMille = Number(inputs.aliquota);
  // Normalizzazione: il select emette 'si' / 'no'. Coerce a string per type-narrowing.
  const primaCasa = String(inputs.primaCasa) === 'si' || String(inputs.primaCasa) === 'true';

  if (!Number.isFinite(renditaCatastale) || renditaCatastale <= 0) {
    return {
      baseImponibile: 0,
      imuDovuta: 0,
      esente: false,
      breakdownAliquote: [],
      errore: 'Inserisci una rendita catastale valida maggiore di zero.'
    };
  }
  if (!Number.isFinite(aliquotaPerMille) || aliquotaPerMille < 0) {
    return {
      baseImponibile: 0,
      imuDovuta: 0,
      esente: false,
      breakdownAliquote: [],
      errore: 'Aliquota non valida.'
    };
  }

  const baseImponibile = renditaCatastale * 1.25;

  if (primaCasa) {
    // Prima casa con residenza = esente (categorie A/1, A/8, A/9 escluse — TODO v2).
    return {
      baseImponibile,
      imuDovuta: 0,
      esente: true,
      breakdownAliquote: [
        { aliquotaPerMille: 0, imu: 0, label: 'Esente (prima casa)' },
        { aliquotaPerMille, imu: 0, label: 'Aliquota dichiarata' }
      ],
      errore: ''
    };
  }

  const imuDovuta = (baseImponibile * aliquotaPerMille) / 1000;

  // Breakdown per mini-chart: confronto aliquota dichiarata vs aliquota standard 8.6‰.
  const aliquotaStandard = 8.6;
  const imuStandard = (baseImponibile * aliquotaStandard) / 1000;
  return {
    baseImponibile,
    imuDovuta,
    esente: false,
    breakdownAliquote: [
      { aliquotaPerMille: aliquotaPerMille, imu: imuDovuta, label: 'Aliquota dichiarata' },
      { aliquotaPerMille: aliquotaStandard, imu: imuStandard, label: 'Aliquota standard 8,6‰' }
    ],
    errore: ''
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Registry
// ──────────────────────────────────────────────────────────────────────────────

export const computeRegistry: Record<string, ComputeFn> = {
  computeTfr,
  computeImu
};

export function getComputeFunction(computeId: string): ComputeFn {
  const fn = computeRegistry[computeId];
  if (!fn) {
    throw new Error(
      `Compute function "${computeId}" non trovata nel registry. ` +
      `Funzioni disponibili: ${Object.keys(computeRegistry).join(', ')}.`
    );
  }
  return fn;
}
