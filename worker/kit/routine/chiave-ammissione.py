#!/usr/bin/env python3
"""Controllo della scheda di ammissione di una dinamica (chiave-ammissione.md). Uso: python3 chiave-ammissione.py scheda.json [oggi AAAA-MM-GG]"""
import json, sys, datetime

def controlla(s, oggi):
    E = []; A = []
    METODI = ("transazioni", "documenti_depositati", "sondaggio", "statistica_pubblica", "piattaforma", "ricerca", "altro")
    def serve(c, msg):
        if not c: E.append(msg)
    C = s.get("censimento") or []; F = s.get("famiglie") or []; V = s.get("verifica_decisa") or {}
    per = {str(c.get("fonte", "")).strip(): c for c in C}
    serve(len(s.get("ricerche") or []) >= 6, "meno di 6 ricerche dichiarate")
    serve(str(s.get("grandezza", "")).strip(), "manca la grandezza osservabile")
    # passo 1
    serve(V.get("esito") in ("aperta", "quasi_decisa", "decisa"), "verifica_decisa.esito mancante")
    d = V.get("dati") or []
    serve(len(d) >= 2 and all((x.get("fonte") or {}).get("url") for x in d), "verifica_decisa: servono almeno 2 dati con fonte e url")
    if V.get("esito") in ("quasi_decisa", "decisa"):
        serve(V.get("riformulazione") and str(s.get("domanda", "")).strip() != str(s.get("domanda_originale", "")).strip(), "domanda decisa o quasi: va riformulata (riformulazione, e domanda diversa dall'originale)")
        serve(str(V.get("secondo_giro", "")).strip(), "dopo la riformulazione manca il secondo giro di verifica sulla domanda nuova")
    stato = s.get("stato")
    serve(stato in ("decide", "osservazione", "chiusa"), "manca «stato»: decide | osservazione | chiusa")
    if V.get("esito") in ("quasi_decisa", "decisa") or stato == "chiusa":
        dc = s.get("decise") or []
        serve(dc and all(str(x.get("testo", "")).strip() and len(x.get("fonti") or []) >= 2 for x in dc), "«decise»: ogni tesi decisa dai dati va scritta come fatto con almeno 2 fonti")
    if stato == "chiusa":
        return E, A  # domanda decisa e nessuna domanda piu' stretta aperta: resta come fatto, non serve altro
    sa = s.get("cosa_sappiamo") or {}
    serve(str(sa.get("testo", "")).strip() and len(sa.get("fonti") or []) >= 2, "«cosa_sappiamo»: la stima descrittiva di oggi (forchetta di valori) con almeno 2 fonti")
    if stato == "osservazione":
        serve(str(s.get("perche_osservazione", "")).strip(), "stato osservazione: scrivi perche_osservazione (quale secondo metodo manca e cosa lo sbloccherebbe)")
        return E, A
    serve(len(set(s.get("metodi_possibili") or [])) >= 2, "la domanda deve poter essere misurata con almeno 2 metodi indipendenti (metodi_possibili); se non e' possibile, stato = osservazione")
    serve(len(s.get("ricerche_europa_italia") or []) >= 2, "servono almeno 2 ricerche dedicate a Europa e Italia")
    if True:
        pass
    ip = s.get("ipotesi") or {}
    serve(all((ip.get(k) or {}).get("tesi") for k in ("A", "B")), "mancano le tesi di A e B")
    # passi 3-4
    serve(len(C) >= 8, f"censimento: {len(C)} fonti, ne servono almeno 8")
    for c in C:
        n = c.get("fonte", "?")
        serve(str(c.get("url", "")).startswith("http"), f"{n}: manca l'url")
        serve(c.get("lato") in ("compra", "vende", "mezzo", "altro"), f"{n}: lato non valido")
        serve(c.get("interesse") in ("nessuno", "basso", "di_parte"), f"{n}: interesse non valido")
        serve(c.get("metodo") in METODI, f"{n}: metodo non valido")
        serve(c.get("letta") in ("originale", "riportata"), f"{n}: manca «letta» (originale o riportata)")
        serve(c.get("esito") in ("entra", "conferma", "fuori"), f"{n}: esito non valido")
        serve(str(c.get("motivo", "")).strip(), f"{n}: manca il motivo dell'esito")
        serve(not (c.get("esito") == "entra" and c.get("interesse") == "di_parte"), f"{n}: una fonte di parte non può «entrare», al massimo conferma")
    serve(sum(c.get("esito") == "fuori" for c in C) >= 2, "meno di 2 fonti scartate («fuori»): il censimento è troppo stretto")
    lati_entra = {c.get("lato") for c in C if c.get("esito") == "entra"}
    serve({"compra", "vende"} <= lati_entra, "tra le fonti che entrano mancano il lato di chi compra o quello di chi vende")
    # passo 5
    dec = [f for f in F if f.get("decide")]
    serve(len(dec) >= 2, "servono almeno 2 famiglie che decidono")
    serve(len({f.get("metodo") for f in dec}) >= 2, "le famiglie che decidono devono usare metodi di misura diversi")
    usate = {}; tutele = 0
    for f in F:
        n = f.get("nome", "?"); fo = [str(x).strip() for x in f.get("fonti") or []]
        serve(f.get("metodo") in METODI or not f.get("decide"), f"famiglia «{n}»: metodo non valido")
        for x in fo:
            serve(x in per, f"famiglia «{n}»: la fonte «{x}» non è nel censimento")
        ent = [x for x in fo if per.get(x, {}).get("esito") == "entra"]
        if f.get("decide"):
            serve(all(per.get(x, {}).get("esito") == "entra" for x in fo), f"famiglia «{n}»: una famiglia che decide non contiene fonti «conferma» o «fuori»")
            serve(any(per.get(x, {}).get("letta") == "originale" for x in ent), f"famiglia «{n}»: nessuna fonte letta in originale")
            if len(ent) == 1:
                t = f.get("tutela") or {}
                ok = str(t.get("popolazione", "")).strip() and str(t.get("perche_una_sola", "")).strip() and len(t.get("cercate") or []) >= 3
                serve(ok, f"famiglia «{n}»: decide con una fonte sola e manca la tutela completa (popolazione, perche_una_sola, almeno 3 fonti cercate)")
                if ok:
                    tutele += 1; A.append(f"famiglia «{n}» sotto tutela: una sola fonte, affermazione limitata a: {t['popolazione']}")
            else:
                serve(len(ent) >= 2, f"famiglia «{n}»: decide ma non ha fonti che entrano")
            for x in ent:
                serve(x not in usate, f"la fonte «{x}» è in due famiglie che decidono ({usate.get(x)} e {n}): conterebbe due volte")
                usate[x] = n
        if f.get("decide"):
            for x in ent:
                c = per.get(x, {})
                serve(str(c.get("cadenza", "")).strip() and str(c.get("prossima_uscita", "")).strip(), f"«{x}»: per il calendario servono cadenza e prossima_uscita (AAAA-MM-GG, anche stimata)")
        a, b = str(f.get("se_A", "")).strip(), str(f.get("se_B", "")).strip()
        serve(a and b and a != b, f"famiglia «{n}»: se_A e se_B mancanti o uguali")
    serve(tutele <= 1, "più di una famiglia sotto tutela: la domanda va ripensata")
    if tutele:
        serve(s.get("tetto_lettura") == "pende verso", "con una famiglia sotto tutela serve tetto_lettura = «pende verso»")
        serve("mensil" in " ".join(s.get("limiti") or []).lower(), "con una famiglia sotto tutela, nei limiti va scritta la ricerca mensile della seconda fonte")
    serve(str(s.get("regola", "")).strip(), "manca la regola finale")
    # passi 6-8
    serve(len(s.get("non_distinguono") or []) >= 2, "servono almeno 2 fatti che non distinguono")
    p = s.get("previsione_corta") or {}
    try:
        g = (datetime.date.fromisoformat(p.get("scadenza", "")) - oggi).days
        serve(0 < g <= 90, f"previsione corta: scadenza a {g} giorni, deve essere entro 90")
    except Exception:
        E.append("previsione corta: scadenza mancante o non AAAA-MM-GG")
    serve(str(p.get("testo", "")).strip() and str(p.get("fonte", "")).strip(), "previsione corta: mancano testo o fonte")
    serve(len(s.get("contestazioni") or []) >= 6 and all(str(c.get("risposta", "")).strip() for c in s.get("contestazioni") or []), "contestazioni: servono le 6 risposte")
    L = " ".join(s.get("limiti") or []).lower()
    serve(s.get("limiti"), "mancano i limiti")
    if not any(c.get("esito") == "entra" and any(k in str(c.get("area", "")).lower() for k in ("europ", "ital", "ue")) for c in C):
        serve("europ" in L or "ital" in L, "nessuna fonte europea o italiana entra: va scritto nei limiti")
    return E, A

if __name__ == "__main__":
    s = json.load(open(sys.argv[1], encoding="utf-8"))
    oggi = datetime.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else datetime.date.today()
    E, A = controlla(s, oggi)
    for a in A: print("AVVISO:", a)
    if E:
        print("ERRORI:"); [print(" -", e) for e in E]; sys.exit(1)
    print("OK" + (" con tutela" if A else ""))
