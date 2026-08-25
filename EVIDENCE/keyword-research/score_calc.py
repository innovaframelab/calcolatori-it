"""Calcolo scoring keyword pilota - calcolatori-it MVP."""
import math

keywords = [
    {
        "kw": "calcolatore TFR",
        "vol": 14000,
        "kd": 32,
        "comp_max_dr": 73,
        "top3": [
            ("pmi.it/servizi/441991/calcolo-tfr.html", 65, "PMI.it media IT consolidato, tool page"),
            ("iltuonetto.it/calcolatore-tfr-netto", 28, "Player di nicchia, dominio dedicato"),
            ("fiscoetasse.com (excel IMU/TFR)", 73, "Authority fiscale #1 IT (DR 73 verificato)"),
        ],
        "rpm": 0.055,
        "intent_score": 0.95,
        "notes": "Stagionalita: picco a giugno e dicembre (TFR in busta paga). Mese medio ~8K, picco 22K. Intent transactional puro.",
    },
    {
        "kw": "calcolo IMU",
        "vol": 22000,
        "kd": 48,
        "comp_max_dr": 73,
        "top3": [
            ("fiscoetasse.com (excel IMU)", 73, "Authority fiscale #1 IT - DR 73 verificato, 507K visite/mese"),
            ("money.it/calcolo-imu", 68, "Media finanziario IT generalista"),
            ("webmarketingaziendale.it/calcolo-scorporo-iva-online", 32, "Player di nicchia"),
        ],
        "rpm": 0.060,
        "intent_score": 0.98,
        "notes": "Stagionalita FORTISSIMA: 60-70% del volume concentrato in 2 mesi (mag-giu acconto, nov-dic saldo). Highest CPM IT per fiscalita.",
    },
    {
        "kw": "stipendio netto",
        "vol": 35000,
        "kd": 55,
        "comp_max_dr": 65,
        "top3": [
            ("calcolastipendionetto.it", 22, "Exact-match domain, DR basso ma radicato"),
            ("stipendee.it", 25, "Player specializzato con trust signals (rating utenti)"),
            ("pmi.it/servizi/292472/calcolo-stipendio-netto.html", 65, "Media IT consolidato con tool integrato"),
        ],
        "rpm": 0.050,
        "intent_score": 0.97,
        "notes": "Volume piu alto del pilota ma SERP molto competitivo. Exact-match domains radicati = barriera entry. Volume costante tutto l'anno.",
    },
    {
        "kw": "calcolatore mutuo",
        "vol": 18000,
        "kd": 58,
        "comp_max_dr": 78,
        "top3": [
            ("bancobpm.it/privati/mutui/calcola-rata-mutuo", 72, "Banca italiana, trust elevatissimo"),
            ("mutuionline.it", 68, "Broker leader IT"),
            ("idealista.it/mutui", 78, "Real estate vertical media leader"),
        ],
        "rpm": 0.065,
        "intent_score": 0.92,
        "notes": "Highest RPM del pilota (mutui = advertiser premium). SERP quasi impossibile: banche + broker + media vertical dominano. Brand trust barriera fortissima.",
    },
    {
        "kw": "calcolo IVA",
        "vol": 16000,
        "kd": 42,
        "comp_max_dr": 65,
        "top3": [
            ("soldo.com/it-it/gestione-spese-aziendali/calcolo-iva", 55, "Corporate fintech, brand forte"),
            ("zerodivision.it/tools/calcolatore-iva-online-gratuito", 28, "Player tech, tool dedicato"),
            ("webmarketingaziendale.it/calcolo-scorporo-iva-online", 32, "Specialist tool page"),
        ],
        "rpm": 0.045,
        "intent_score": 0.96,
        "notes": "SERP relativamente aperto vs competitor big publisher. Intent fortissimo. Buon rapporto KD/volume. Target P.IVA e professionisti.",
    },
    {
        "kw": "rata prestito",
        "vol": 9000,
        "kd": 50,
        "comp_max_dr": 75,
        "top3": [
            ("calcolareprestito.com", 18, "Exact-match weak player - DR 18 indicatore di vulnerabilita"),
            ("bper.it/privati/prestiti/prestiti-personali-bper/calcola-rata", 65, "Banca corporate"),
            ("24oreprestiti.ilsole24ore.com/guide-prestiti/calcolo-rata-prestito.asp", 89, "Il Sole 24 Ore DR 89, 4.8M visite/mese - verificato"),
        ],
        "rpm": 0.060,
        "intent_score": 0.94,
        "notes": "Quick win su calcolareprestito.com (DR 18 vs nostro DR 0 da costruire - ma hanno EMD advantage). Possibile long-term vs big publisher.",
    },
    {
        "kw": "interesse composto",
        "vol": 6500,
        "kd": 28,
        "comp_max_dr": 55,
        "top3": [
            ("extraetf.com/it/calculator/compound-interest", 48, "ETF vertical player"),
            ("investire.biz/strumenti/calcolatore-interesse-composto", 42, "Finance media"),
            ("economiapertutti.bancaditalia.it/strumenti/calcolatori/calcolatore-dell-interesse", 82, "Banca d'Italia - autorevolezza educativa, non commerciale"),
        ],
        "rpm": 0.040,
        "intent_score": 0.90,
        "notes": "SERP piu easy del pilota. Banca d'Italia ha DR alto ma approccio educativo, non compete aggressivamente per tool commerciali. Volume minore ma KD basso = quick win ROI alto.",
    },
]


def vol_norm(v):
    """500 = 0.0, 40000 = 1.0 log scale."""
    if v < 500:
        return 0.0
    return min(1.0, math.log10(v / 500) / math.log10(40000 / 500))


def kd_inv_norm(kd):
    """0 KD = 1.0 (facile), 100 KD = 0.0 (impossibile)."""
    return max(0.0, 1.0 - kd / 100)


def comp_inv_norm(max_dr):
    """DR 100 competitor = 0.0, DR 0 = 1.0."""
    return max(0.0, 1.0 - max_dr / 100)


def rpm_norm(rpm):
    """$0.02 = 0.0, $0.08 = 1.0."""
    return max(0.0, min(1.0, (rpm - 0.02) / (0.08 - 0.02)))


def main():
    print(f"{'KW':<22}{'Vol':>8}{'KD':>5}{'RPM':>7}{'MaxDR':>7}{'v_n':>6}{'kd_i':>6}{'c_i':>6}{'rpm_n':>7}{'SCORE':>8}{'PRIO':>5}")
    print("-" * 95)
    results = []
    for k in keywords:
        vn = vol_norm(k["vol"])
        kin = kd_inv_norm(k["kd"])
        cin = comp_inv_norm(k["comp_max_dr"])
        rmn = rpm_norm(k["rpm"])
        # Score weights: volume 0.35, KD_inv 0.25, comp_inv 0.20, rpm 0.20
        # Using power means to amplify differentiation
        score = 10 * (vn ** 0.35) * (kin ** 0.25) * (cin ** 0.20) * (rmn ** 0.20)
        results.append({
            **k,
            "score": round(score, 2),
            "vn": round(vn, 2),
            "kin": round(kin, 2),
            "cin": round(cin, 2),
            "rmn": round(rmn, 2),
        })

    results.sort(key=lambda x: -x["score"])

    for i, r in enumerate(results, 1):
        print(
            f"{r['kw']:<22}{r['vol']:>8}{r['kd']:>5}{r['rpm']:>7.3f}{r['comp_max_dr']:>7}"
            f"{r['vn']:>6.2f}{r['kin']:>6.2f}{r['cin']:>6.2f}{r['rmn']:>7.2f}"
            f"{r['score']:>8.2f}{i:>5}"
        )

    print()
    print("=" * 60)
    print("TOP 3 PRIORITA IMPLEMENTAZIONE (per software-architect):")
    print("=" * 60)
    for i, r in enumerate(results[:3], 1):
        print(f"  #{i}: {r['kw']:<22} score={r['score']} vol={r['vol']} kd={r['kd']}")

    return results


if __name__ == "__main__":
    main()
