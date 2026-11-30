#!/usr/bin/env python3
"""Calcolo della bilancia A/B di una dinamica dal bilancio delle prove (metodo v1.0: pesi.md).

Uso:
  python3 /tmp/routine/pesi.py tesi.json            # stampa il calcolo, non scrive nulla
  python3 /tmp/routine/pesi.py tesi.json --scrivi   # aggiorna "peso" e "calcolo" nel file

tesi.json puo' essere un documento ai_tesi (con "dinamiche") oppure una singola dinamica.
Ogni prova deve avere: tipo, diag, livello, data, origine, forza, debolezza, ragionamento.
Contano le prove in "prove" (le 3 mostrate) e in "archivio" (le altre): nessuna si butta, l'eta' ne riduce il peso.
Le schede sono congelate: se una cambia rispetto al calcolo precedente serve una voce in "revisioni" di oggi.
Calcola anche la forchetta (quanto la stima dipende dai diag), la lettura a parole e la solidita' della base.
Con --scrivi aggiunge una riga a "storico_pesi" quando il peso cambia, con la prova che l'ha spostato.
Se manca qualcosa lo script si ferma e dice cosa: il peso non si inventa.
"""
import json, math, sys, datetime, random, hashlib

DIAG = {1: 1.0, 1.5: 1.5, 2: 2.0, 3: 3.0, 5: 5.0}
TIPO = {"misurato": 1.0, "calcolo": 0.7, "inferito": 0.4}
LIVELLO = {"primaria": 1.0, "testata": 0.8, "secondaria": 0.6}
SCALA = [1.0, 1.5, 2.0, 3.0, 5.0]
GIRI = 4000
PREGIUDIZIO = 1.5  # test del giudice di parte: spinte di chi e' in testa divise per 1,5, quelle dell'altra moltiplicate per 1,5  # ricalcoli con i diag spostati di un gradino, per la forchetta
CAMPI = ("tipo", "diag", "livello", "data", "origine", "forza", "debolezza", "ragionamento")


def eta(data, oggi):
    """Calo graduale: il peso di una prova si dimezza ogni 6 mesi (minimo 0,1)."""
    try:
        p = [int(x) for x in str(data)[:10].split("-")]
        d = datetime.date(p[0], p[1] if len(p) > 1 else 6, p[2] if len(p) > 2 else 15)
    except Exception:
        raise ValueError(f"data non leggibile: {data!r} (serve AAAA-MM o AAAA-MM-GG)")
    mesi = max(0.0, (oggi - d).days / 30.4)
    return max(0.1, 0.5 ** (mesi / 6))


def chiave(p):
    return ((p.get("fonte") or {}).get("url") or "") + "|" + str(p.get("testo", ""))[:60]


def impronta(p):
    return "|".join(str(p.get(c, "")) for c in ("tipo", "diag", "livello", "data", "origine"))


FAMIGLIE = ("transazioni", "documenti_depositati", "sondaggio", "statistica_pubblica", "piattaforma", "ricerca", "stampa", "altro")
SOGLIA = 0.15  # contributo di famiglia sotto il quale la famiglia non spinge (circa una prova 1,5 riportata da una testata): evita che una prova debole decida il disaccordo


def logit(pct):
    pct = min(99.0, max(1.0, float(pct)))
    return math.log(pct / (100 - pct))


def pct(x):
    return 100 / (1 + math.exp(-x))


def per_famiglia(T, dgs=None):
    """Metodo v1.0: ogni famiglia di fonti (stesso metodo di misura) da' UN contributo, la media delle sue prove.
    Cosi' dieci prove dello stesso tipo non valgono dieci volte. dgs: diag alternativi (per la forchetta)."""
    F = {}
    for i, v in enumerate(T):
        dg = v["dg"] if dgs is None else dgs[i]
        F.setdefault(v["fam"], []).append(math.log(dg) * v["fisso"])
    return {f: sum(x) / len(x) for f, x in F.items()}


def calcola(din, oggi):
    errori, voci, schede, cieche = [], [], {}, []
    prima = ((din.get("calcolo") or {}).get("schede")) or {}
    for ip in din.get("ipotesi", []):
        verso = 1 if ip.get("id") == "A" else -1
        for i, p in enumerate(list(ip.get("prove", [])) + list(ip.get("archivio", []))):
            nome = f"{ip.get('id')} «{str(p.get('testo', ''))[:50]}»"
            manca = [c for c in CAMPI if p.get(c) in (None, "")]
            if manca:
                errori.append(f"{nome}: mancano {', '.join(manca)}"); continue
            try:
                dg = float(p["diag"])
                if dg not in DIAG: raise ValueError(f"diag {p['diag']} non ammesso (1, 1.5, 2, 3, 5)")
                if p["tipo"] not in TIPO: raise ValueError(f"tipo {p['tipo']!r} non ammesso ({', '.join(TIPO)})")
                if p["livello"] not in LIVELLO: raise ValueError(f"livello {p['livello']!r} non ammesso ({', '.join(LIVELLO)})")
                fam = p.get("famiglia")
                if fam not in (None, "") and fam not in FAMIGLIE: raise ValueError(f"famiglia {fam!r} non ammessa ({', '.join(FAMIGLIE)})")
                c = verso * math.log(DIAG[dg]) * TIPO[p["tipo"]] * LIVELLO[p["livello"]] * eta(p["data"], oggi)
            except ValueError as e:
                errori.append(f"{nome}: {e}"); continue
            k, imp = chiave(p), impronta(p)
            schede[k] = imp
            g = p.get("giudizio") or {}
            if prima and k not in prima:  # prova nuova: serve il giudizio esterno alla cieca
                if g.get("metodo") == "v1.0":  # tre giudici, due ordini, due su tre (pesi.md, 1-ter)
                    if g.get("esito") != "entra" or g.get("verso") != ip.get("id"):
                        errori.append(f"{nome}: i giudici dicono {g.get('esito')!r} verso {g.get('verso')!r}: la prova non entra qui"); continue
                    if dg > float(g.get("diag", 0)):
                        errori.append(f"{nome}: diag {dg} piu' alto di quello dei giudici ({g.get('diag')})"); continue
                else:  # metodo precedente: un giudice cieco + il giudizio di chi raccoglie
                    cc = p.get("cieco") or {}
                    if not cc or "diag_primo" not in p:
                        errori.append(f"{nome}: prova nuova senza \"giudizio\" dei tre giudici (python3 /tmp/rgdb.py ia-giudici, pesi.md 1-ter)"); continue
                    if cc.get("verso") != ip.get("id"):
                        errori.append(f"{nome}: il giudice alla cieca dice {cc.get('verso')!r}: la prova non entra, va in \"neutro\""); continue
                    if dg > float(cc.get("diag", 0)) or dg > float(p["diag_primo"]):
                        errori.append(f"{nome}: diag {dg} piu' alto del piu' basso tra i due giudici ({p['diag_primo']}, {cc.get('diag')})"); continue
            if g.get("metodo") == "v1.0":
                cieche.append(g.get("concordi", 2) == 3)
            elif p.get("cieco") and "diag_primo" in p:
                cieche.append(float(p["cieco"].get("diag", 0)) == float(p["diag_primo"]))
            if k in prima and prima[k] != imp and not any(r.get("data") == oggi.isoformat() for r in p.get("revisioni") or []):
                errori.append(f"{nome}: scheda cambiata ({prima[k]} -> {imp}) senza una voce in \"revisioni\" di oggi {{data, prima, motivo}}")
            org = str(p["origine"]).strip().lower()
            voci.append({"prova": nome, "k": k, "ip": ip.get("id"), "origine": org, "c": c, "data": str(p["data"]),
                         "fam": fam if fam else "origine:" + org, "senza_fam": not fam,
                         "dg": dg, "fisso": verso * TIPO[p["tipo"]] * LIVELLO[p["livello"]] * eta(p["data"], oggi), "lv": p["livello"]})
    if errori:
        return None, errori
    # una fonte d'origine conta una volta sola nella dinamica: la sua lettura piu' recente (a parita', la piu' forte).
    tenute = {}
    for v in voci:
        t = tenute.get(v["origine"])
        if t is None or (v["data"], abs(v["c"])) > (t["data"], abs(t["c"])):
            tenute[v["origine"]] = v
    T = list(tenute.values())
    scartate = [v["prova"] for v in voci if tenute.get(v["origine"]) is not v]
    partenza = float(din.get("partenza", 50))
    F = per_famiglia(T)
    s = logit(partenza) + sum(F.values())
    grezzo = pct(s)
    pa = int(min(95, max(5, 5 * round(grezzo / 5))))
    (lo, hi), avanti = forchetta(T, din.get("meccanismo", ""), partenza)
    pg = pregiudizio(F, s, partenza)
    sp = senza_principale(F, partenza)
    attive = {f: c for f, c in F.items() if abs(c) >= SOGLIA}
    disaccordo = any(c > 0 for c in attive.values()) and any(c < 0 for c in attive.values())
    n = len({v["origine"] for v in T})
    prim = sum(v["lv"] == "primaria" for v in T) / len(T) if T else 0
    L = lettura(grezzo, avanti, pg, sp, len(attive), disaccordo)
    stato = ((din.get("scheda_v1") or {}).get("stato"))
    if din.get("tetto_lettura") == "pende verso" and L["testo"] in ("probabile", "molto probabile"):
        L = {"testo": "pende verso", "verso": L["verso"], "perche": "una famiglia decide con una fonte sola (tutela)"}
    if stato == "osservazione":
        L = {"testo": "in osservazione", "verso": None, "perche": "oggi un solo metodo di misura da' numeri: si mostra cosa sappiamo, senza bilancia"}
    elif stato == "chiusa":
        L = {"testo": "decisa", "verso": None, "perche": "la domanda e' decisa dai dati: si mostra come fatto"}
    return {
        "metodo": "v1.0",
        "partenza": partenza,
        "peso_A": pa,
        "punteggio": round(s, 2),
        "forchetta": [lo, hi],
        "lettura": {**L, "avanti_A": avanti, "pregiudizio_A": pg, "senza_principale_A": sp, "famiglie": len(attive), "disaccordo": disaccordo},
        "solidita": {"livello": solidita(n, prim, hi - lo, len(attive)), "origini": n, "primarie": round(100 * prim), "famiglie": len(attive)},
        "famiglie": [{"famiglia": f, "c": round(c, 2), "prove": sum(v["fam"] == f for v in T)} for f, c in sorted(F.items(), key=lambda x: -abs(x[1]))],
        "senza_famiglia": sum(v["senza_fam"] for v in T),
        "giudici": {"prove_giudicate": len(cieche), "accordo_pieno": sum(cieche)},
        "contributi": [{"prova": v["prova"], "k": v["k"], "c": round(v["c"], 2), "famiglia": v["fam"]} for v in sorted(T, key=lambda v: -abs(v["c"]))],
        "non_contate": scartate,
        "schede": schede,
        "data": oggi.isoformat(),
    }, []


def forchetta(T, seme, partenza=50):
    """Quanto cambia la stima se ogni diag fosse un gradino piu' su o piu' giu' (probabilita' 1/4 ciascuno).
    I diag sono giudizi: la forchetta dice quanto la percentuale dipende da quei giudizi. 10o-90o percentile, A in %.
    Il seme e' fisso: a dati uguali, risultato uguale."""
    if not T:
        return [int(partenza), int(partenza)], 50
    rnd = random.Random(hashlib.sha256((seme + "|" + "|".join(sorted(v["k"] for v in T))).encode()).hexdigest())
    out, base = [], logit(partenza)
    for _ in range(GIRI):
        dgs = []
        for v in T:
            i = SCALA.index(v["dg"]); r = rnd.random()
            i = max(0, i - 1) if r < .25 else min(len(SCALA) - 1, i + 1) if r > .75 else i
            dgs.append(SCALA[i])
        out.append(pct(base + sum(per_famiglia(T, dgs).values())))
    out.sort()
    avanti = round(100 * sum(x > 50 for x in out) / GIRI)  # su 100 ricalcoli, quante volte A resta sopra il 50%
    return [int(round(out[int(.1 * GIRI)])), int(round(out[int(.9 * GIRI)]))], avanti


def pregiudizio(F, s, partenza=50):
    """Se chi giudica avesse favorito sistematicamente chi e' in testa: le sue spinte valgono 1,5 volte meno, quelle dell'altra 1,5 volte di piu'.
    Si applica ai contributi delle famiglie. Ritorna la percentuale di A in quel caso."""
    if not F: return int(partenza)
    testa = 1 if s >= logit(partenza) else -1
    tot = logit(partenza) + sum(c / PREGIUDIZIO if (c > 0) == (testa > 0) else c * PREGIUDIZIO for c in F.values())
    return int(round(pct(tot)))


def senza_principale(F, partenza=50):
    """La stima togliendo la famiglia che pesa di piu': dice se la lettura poggia su un solo pilastro."""
    if not F: return int(partenza)
    top = max(F, key=lambda f: abs(F[f]))
    return int(round(pct(logit(partenza) + sum(c for f, c in F.items() if f != top))))


def lettura(centro, avanti, pg=None, sp=None, nfam=2, disaccordo=False):
    """La bilancia a parole. 'avanti' = su 100 ricalcoli con giudizi diversi, quante volte A resta sopra il 50%.
    Tetti del metodo v1.0: nessuna famiglia -> prove insufficienti; famiglie che si contraddicono -> in bilico;
    una sola famiglia -> al massimo pende verso. Probabile: avanti in 90 ricalcoli su 100, centro almeno 60,
    regge al giudice di parte e anche togliendo la famiglia principale."""
    if nfam == 0: return {"testo": "prove insufficienti", "verso": None}
    if disaccordo: return {"testo": "in bilico", "verso": None, "perche": "le famiglie di fonti non sono d'accordo"}
    v, av, c = ("A", avanti, centro) if avanti >= 50 else ("B", 100 - avanti, 100 - centro)
    lato = lambda x: x is None or (x > 50 if v == "A" else x < 50)
    regge = lato(pg) and lato(sp) and nfam >= 2
    if not regge: return {"testo": "pende verso", "verso": v} if av >= 80 else {"testo": "in bilico", "verso": None}
    if av >= 99 and c >= 80: return {"testo": "molto probabile", "verso": v}
    if av >= 90 and c >= 60: return {"testo": "probabile", "verso": v}
    if av >= 80: return {"testo": "pende verso", "verso": v}
    return {"testo": "in bilico", "verso": None}


def solidita(n, prim, largh, nfam=1):
    """Quanto e' solida la base, separata dalla bilancia: famiglie di fonti, origini indipendenti, quota di primarie, larghezza della forchetta."""
    if nfam >= 3 and n >= 8 and prim >= .5 and largh <= 20: return "alta"
    if nfam >= 2 and n >= 5 and largh <= 30: return "media"
    return "bassa"


def spinta(vecchio, nuovo):
    """La prova che ha spostato di piu' il punteggio rispetto al calcolo precedente.
    Le prove si riconoscono dalla chiave stabile (url|testo), non dal nome mostrato."""
    V = (vecchio or {}).get("contributi") or []
    if not V or any("k" not in c for c in V):
        return {"stato": "ricalcolo"}  # primo calcolo o calcolo di una versione precedente: nessun confronto affidabile
    a = {c["k"]: c for c in V}
    b = {c["k"]: c for c in nuovo.get("contributi", [])}
    diff = {k: (b[k]["c"] if k in b else 0) - (a[k]["c"] if k in a else 0) for k in set(a) | set(b)}
    k = max(diff, key=lambda x: abs(diff[x]))
    stato = "nuova" if k not in a else "uscita" if k not in b else "invecchiata" if abs(b[k]["c"]) < abs(a[k]["c"]) else "rivista"
    ip, _, t = (b.get(k) or a.get(k))["prova"].partition(" ")
    return {"prova": t.strip("«»"), "ipotesi": ip, "stato": stato, "dc": round(diff[k], 2)}


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    path, scrivi = sys.argv[1], "--scrivi" in sys.argv
    doc = json.load(open(path))
    dins = doc["dinamiche"] if "dinamiche" in doc else [doc]
    oggi = datetime.date.today()
    ko = False
    for d in dins:
        r, err = calcola(d, oggi)
        print(f"== {d.get('meccanismo', '?')}")
        if err:
            ko = True
            for e in err: print("  ERRORE", e)
            continue
        vecchio = (d.get("ipotesi") or [{}])[0].get("peso")
        L = r["lettura"]
        print(f"  peso A {vecchio} -> {r['peso_A']}  (punteggio {r['punteggio']:+})  forchetta {r['forchetta'][0]}-{r['forchetta'][1]}  {L['testo']}{' '+L['verso'] if L['verso'] else ''} (A avanti {L['avanti_A']}/100; col giudice di parte A {L['pregiudizio_A']}%; senza la famiglia principale A {L['senza_principale_A']}%; famiglie {L['famiglie']})  solidita {r['solidita']['livello']} ({r['solidita']['origini']} origini, {r['solidita']['primarie']}% primarie)")
        for c in r["contributi"]: print(f"    {c['c']:+.2f}  {c['prova']}")
        for f in r["famiglie"]: print(f"    famiglia {f['famiglia']}: {f['c']:+.2f} ({f['prove']} prove)")
        for n in r["non_contate"]: print(f"    non contata (stessa origine, vale la lettura piu' recente): {n}")
        if r["senza_famiglia"]: print(f"  ATTENZIONE: {r['senza_famiglia']} prove senza \"famiglia\" (contano come famiglia a se'): aggiungila (pesi.md, 1)")
        if r["peso_A"] == 50: print("  PAREGGIO: peso_perche deve cominciare con «Pareggio:»")
        if scrivi:
            if vecchio != r["peso_A"]:
                st = d.setdefault("storico_pesi", [])
                st.append({"quando": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), "da": vecchio, "a": r["peso_A"], **spinta(d.get("calcolo"), r)})
                # dal 30/11/2026 lo storico non si tronca: è la memoria della dinamica (prima teneva solo le ultime 30 righe)
            d["ipotesi"][0]["peso"] = r["peso_A"]
            if len(d["ipotesi"]) > 1: d["ipotesi"][1]["peso"] = 100 - r["peso_A"]
            d["calcolo"] = r
            d["forchetta"], d["lettura"], d["solidita"] = r["forchetta"], r["lettura"], r["solidita"]
    if scrivi and not ko:
        json.dump(doc, open(path, "w"), ensure_ascii=False, indent=1)
        print("scritto", path)
    sys.exit(2 if ko else 0)


if __name__ == "__main__":
    main()
