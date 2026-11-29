# rgdb.py — il database delle routine di Read Geopolitics, sul Worker rg-api (D1). Sostituisce ArtifactData.
# Nessun permesso da chiedere: passa dal token della routine. Ogni scrittura su una collezione del sito
# (briefings, stories, threads, …) aggiorna anche il sito, con gli stessi filtri di rgsite.py.
#
# Uso (stampa sempre JSON; esce con codice 1 se qualcosa va storto e scrive l'errore su stderr):
#   python3 rgdb.py collezioni                              elenco delle collezioni con quanti documenti
#   python3 rgdb.py get COLL ID [--out DIR]                 un documento {doc_id, version, data}
#   python3 rgdb.py list COLL [--limit N] [--cursor C] [--all] [--where JSON] [--order CAMPO] [--desc] [--out DIR]
#                                                           --where '[["stato","eq","attivo"]]' (operatori come ArtifactData:
#                                                           eq ne lt lte gt gte in not-in array-contains)
#                                                           --all segue i cursori fino alla fine (non con --order)
#                                                           --out DIR salva DIR/<coll>/<id>.json (il documento) e stampa l'elenco
#   python3 rgdb.py set COLL ID (--data JSON | --file F) [--if-version V]
#   python3 rgdb.py update COLL ID (--data JSON | --file F) [--if-version V]     unione profonda; {"__delete__":true} toglie un campo
#   python3 rgdb.py delete COLL ID [--if-version V]
#   python3 rgdb.py str_replace COLL ID --field F --old TESTO --new TESTO [--all] [--if-version V]
#                   (oppure --old-file / --new-file per testi lunghi)
#   python3 rgdb.py batch FILE                              FILE = {"writes":[{op,collection,doc_id,data|file_path,if_version}]}
#                                                           fino a 50 scritture, tutte o nessuna
#   python3 rgdb.py push DIR [--solo-nuovi]                 scrive (set) ogni DIR/<coll>/<id>.json, a gruppi di 50;
#                                                           con --solo-nuovi crea solo i documenti che mancano (op create)
#   python3 rgdb.py rassegna [ORE] [MIN]                    rassegna dei feed: titoli delle ultime ORE (24) raggruppati per storia, solo storie con almeno MIN fonti (1)
#   python3 rgdb.py ia-giudice FILE                         sezione IA: giudice alla cieca esterno (OpenAI), metodo precedente
#   python3 rgdb.py ia-giudici FILE                         sezione IA, metodo v1.0: tre giudici alla cieca, due ordini, due su tre
#   python3 rgdb.py ia-voci [ORE]                           sezione IA (privata): titoli dei feed IA delle ultime ORE (36), per gruppo di fonti
#   python3 rgdb.py inv-contesto                            sezione Investimenti (privata): strumenti, ultimi prezzi, ipotesi aperte
#   python3 rgdb.py inv-radar FILE                          giro del radar: {opportunita, osservati, rimossi, richieste_fatte, ipotesi}
#   python3 rgdb.py inv-chiavi FILE                         chiavi di lettura e micro-fatti: {chiavi, fatti, richieste_fatte, ipotesi}
#   python3 rgdb.py inv-verticale FILE                      raccoglitore di una verticale: {verticale, agenda, agenda_tolte, atti}
#   python3 rgdb.py inv-prezzi SIMBOLO [FILE]               il Worker scarica e salva i prezzi di un titolo prima di usarlo;
#                                                            con FILE li carichi tu: risposta JSON di Yahoo «chart»
#                                                            (query1.finance.yahoo.com/v8/finance/chart/SIMBOLO?range=2y&interval=1d)
#                                                            oppure [["AAAA-MM-GG", chiusura], …]
#   python3 rgdb.py inv-ipotesi FILE                        registra ipotesi {"ipotesi":[{strumento,direzione,orizzonte,fiducia,meccanismo,origine}]}
#                                                           (non si modificano dopo: il Worker mette data, ora e prezzo di partenza)
# Variabili d'ambiente: RG_API, RG_TOKEN (mai stampate).
import json, os, sys, time, urllib.request, urllib.error, urllib.parse

api = os.environ.get("RG_API", "").rstrip("/")
tok = os.environ.get("RG_TOKEN", "")


def die(msg):
    sys.stderr.write("ERRORE: " + msg + "\n")
    sys.exit(1)


def call(method, path, body=None, q=None):
    if not api or not tok:
        die("mancano RG_API o RG_TOKEN")
    url = api + path + ("?" + urllib.parse.urlencode(q) if q else "")
    last = ""
    for n in range(4):
        try:
            h = {"user-agent": "rg-db/1", "authorization": "Bearer " + tok}
            data = None
            if body is not None:
                h["content-type"] = "application/json"
                data = json.dumps(body, ensure_ascii=False).encode()
            return json.load(urllib.request.urlopen(urllib.request.Request(url, data, h, method=method), timeout=90))
        except urllib.error.HTTPError as e:
            txt = e.read().decode("utf-8", "replace")[:400]
            if e.code == 404 and method == "GET" and '"not_found"' in txt:
                return {"ok": False, "error": "not_found"}
            if e.code < 500:
                die("%s %s → %s %s" % (method, path, e.code, txt))
            last = "%s %s" % (e.code, txt)
        except Exception as e:
            last = str(e)[:200]
        time.sleep(2 * (n + 1))
    die("Worker non raggiungibile su %s (%s)" % (path, last))


def p(coll, did=None, extra=""):
    s = "/v1/db/" + urllib.parse.quote(coll, safe="")
    if did is not None:
        s += "/" + urllib.parse.quote(did, safe="")
    return s + extra


def out(o):
    print(json.dumps(o, ensure_ascii=False, indent=1))


def opt(a, name, default=None):
    if name in a:
        i = a.index(name)
        if i + 1 >= len(a):
            die("manca il valore di " + name)
        v = a[i + 1]
        del a[i:i + 2]
        return v
    return default


def flag(a, name):
    if name in a:
        a.remove(name)
        return True
    return False


def loadjson(s, what):
    try:
        return json.loads(s)
    except Exception as e:
        die("%s non è JSON valido (%s)" % (what, e))


def docdata(a):
    d, f = opt(a, "--data"), opt(a, "--file")
    if (d is None) == (f is None):
        die("serve --data JSON oppure --file F")
    x = loadjson(d, "--data") if d is not None else loadjson(open(f, encoding="utf-8").read(), f)
    if isinstance(x, dict) and set(x) >= {"doc_id", "data"} and isinstance(x["data"], dict):
        x = x["data"]  # un file salvato da get/list --out: si scrive il documento, non la busta
    if not isinstance(x, dict):
        die("il documento deve essere un oggetto JSON")
    return x


def iv(a):
    v = opt(a, "--if-version")
    return int(v) if v not in (None, "") else None


def save(dst, coll, d):
    os.makedirs(os.path.join(dst, coll), exist_ok=True)
    fn = os.path.join(dst, coll, d["doc_id"] + ".json")
    with open(fn, "w", encoding="utf-8") as fh:
        json.dump({"doc_id": d["doc_id"], "version": d["version"], "data": d["data"]}, fh, ensure_ascii=False, indent=1)
    return fn


def main():
    a = sys.argv[1:]
    if not a:
        die("comando mancante (vedi l'intestazione del file)")
    cmd = a.pop(0)
    if cmd == "collezioni":
        out(call("GET", "/v1/db"))
    elif cmd == "get":
        dst = opt(a, "--out")
        if len(a) != 2:
            die("uso: get COLL ID")
        r = call("GET", p(a[0], a[1]))
        if dst and r.get("ok"):
            r = {"ok": True, "file": save(dst, a[0], r), "version": r["version"]}
        out(r)
        if not r.get("ok"):
            sys.exit(1)
    elif cmd == "list":
        lim, cur, wh, order = opt(a, "--limit", "100"), opt(a, "--cursor"), opt(a, "--where"), opt(a, "--order")
        desc, tutto, dst = flag(a, "--desc"), flag(a, "--all"), opt(a, "--out")
        if len(a) != 1:
            die("uso: list COLL [opzioni]")
        if wh:
            loadjson(wh, "--where")
        docs = []
        while True:
            q = {"limit": lim}
            if cur:
                q["cursor"] = cur
            if wh:
                q["where"] = wh
            if order:
                q.update({"order_by": order, "dir": "desc" if desc else "asc"})
            r = call("GET", p(a[0]), q=q)
            docs += r.get("docs", [])
            cur = r.get("next_cursor")
            if not (tutto and cur and not order):
                break
        if dst:
            out({"ok": True, "collection": a[0], "n": len(docs), "files": [save(dst, a[0], d) for d in docs], "next_cursor": cur})
        else:
            out({"ok": True, "collection": a[0], "n": len(docs), "docs": docs, "next_cursor": cur})
    elif cmd in ("set", "update"):
        v = iv(a)
        d = docdata(a)
        if len(a) != 2:
            die("uso: %s COLL ID --data/--file" % cmd)
        out(call("PUT" if cmd == "set" else "PATCH", p(a[0], a[1]), {"data": d, "if_version": v}))
    elif cmd == "delete":
        v = iv(a)
        if len(a) != 2:
            die("uso: delete COLL ID")
        out(call("DELETE", p(a[0], a[1]), q={"if_version": v} if v else None))
    elif cmd == "str_replace":
        v, field = iv(a), opt(a, "--field")
        old, new = opt(a, "--old"), opt(a, "--new")
        of, nf = opt(a, "--old-file"), opt(a, "--new-file")
        if of:
            old = open(of, encoding="utf-8").read()
        if nf:
            new = open(nf, encoding="utf-8").read()
        allr = flag(a, "--all")
        if len(a) != 2 or not field or old is None or new is None:
            die("uso: str_replace COLL ID --field F --old T --new T")
        out(call("POST", p(a[0], a[1], "/str_replace"), {"field": field, "old_str": old, "new_str": new, "replace_all": allr, "if_version": v}))
    elif cmd == "batch":
        if len(a) != 1:
            die("uso: batch FILE")
        b = loadjson(open(a[0], encoding="utf-8").read(), a[0])
        W = b.get("writes") if isinstance(b, dict) else b
        if not isinstance(W, list) or not 1 <= len(W) <= 50:
            die("writes: da 1 a 50 scritture")
        for w in W:
            fp = w.pop("file_path", None)
            if fp:
                x = loadjson(open(fp, encoding="utf-8").read(), fp)
                w["data"] = x["data"] if isinstance(x, dict) and set(x) >= {"doc_id", "data"} and isinstance(x["data"], dict) else x
        out(call("POST", "/v1/db/batch", {"writes": W}))
    elif cmd == "push":
        nuovi = flag(a, "--solo-nuovi")
        if len(a) != 1:
            die("uso: push DIR")
        W = []
        for c in sorted(os.listdir(a[0])):
            d = os.path.join(a[0], c)
            if not os.path.isdir(d):
                continue
            for f in sorted(os.listdir(d)):
                if f.endswith(".json"):
                    x = loadjson(open(os.path.join(d, f), encoding="utf-8").read(), c + "/" + f)
                    if isinstance(x, dict) and set(x) >= {"doc_id", "data"} and isinstance(x["data"], dict):
                        x = x["data"]
                    W.append({"op": "create" if nuovi else "set", "collection": c, "doc_id": f[:-5], "data": x})
        tot, grp, size = {}, [], 0
        def send(g):
            r = call("POST", "/v1/db/batch", {"writes": g})
            for x in r.get("results", []):
                tot[x["status"]] = tot.get(x["status"], 0) + 1
        for w in W:
            n = len(json.dumps(w, ensure_ascii=False))
            if grp and (len(grp) == 50 or size + n > 3000000):
                send(grp)
                grp, size = [], 0
            grp.append(w)
            size += n
        if grp:
            send(grp)
        out({"ok": True, "documenti": len(W), "esiti": tot})
    elif cmd == "rassegna":
        ore = a[0] if len(a) > 0 else "24"
        mn = a[1] if len(a) > 1 else "1"
        out(call("GET", "/v1/rassegna", q={"ore": ore, "min": mn}))
    elif cmd == "ia-giudice":
        if len(a) != 1:
            die("uso: ia-giudice FILE   (FILE = {prove:[{id,testo,val,fonte,data,s1,s2}]}; s1/s2 = le due tesi nell'ordine tirato a sorte)")
        out(call("POST", "/v1/ia/giudice", loadjson(open(a[0], encoding="utf-8").read(), a[0])))
    elif cmd == "ia-giudici":
        # metodo v1.0: tre giudici alla cieca, due ordini, regola due su tre. FILE = {prove:[{id,testo,val,fonte,data,a,b}]}
        # a/b = le tesi delle due letture (A e B): l'ordine lo inverte il Worker, non serve tirarlo a sorte.
        if len(a) != 1:
            die("uso: ia-giudici FILE   (FILE = {prove:[{id,testo,val,fonte,data,a,b}]}; a/b = tesi delle letture A e B)")
        d = loadjson(open(a[0], encoding="utf-8").read(), a[0])
        P = d.get("prove") or []
        if not P:
            die("nessuna prova nel file")
        esiti, errori = [], []
        for i in range(0, len(P), 6):
            r = call("POST", "/v1/ia/giudice", {"metodo": "v1", "prove": P[i:i + 6]})
            if isinstance(r, dict) and r.get("ok"):
                esiti += r.get("esiti") or []
            else:
                errori.append(r)
        out({"ok": not errori, "metodo": "v1.0", "esiti": esiti, "errori": errori,
             "conteggio": {k: sum(1 for e in esiti if e.get("esito") == k) for k in ("entra", "fuori", "in_attesa")}})
    elif cmd == "ia-voci":
        out(call("GET", "/v1/ia/voci", q={"ore": a[0] if a else "36"}))
    elif cmd == "inv-contesto":
        out(call("GET", "/v1/inv/contesto"))
    elif cmd == "inv-radar":
        if len(a) != 1:
            die("uso: inv-radar FILE   (FILE = {opportunita, osservati, rimossi, richieste_fatte, ipotesi})")
        out(call("POST", "/v1/inv/radar", loadjson(open(a[0], encoding="utf-8").read(), a[0])))
    elif cmd == "inv-chiavi":
        if len(a) != 1:
            die("uso: inv-chiavi FILE   (FILE = {chiavi, fatti, richieste_fatte, ipotesi})")
        out(call("POST", "/v1/inv/chiavi", loadjson(open(a[0], encoding="utf-8").read(), a[0])))
    elif cmd == "inv-verticale":
        if len(a) != 1:
            die("uso: inv-verticale FILE   (FILE = {verticale, agenda, agenda_tolte, atti})")
        out(call("POST", "/v1/inv/verticale", loadjson(open(a[0], encoding="utf-8").read(), a[0])))
    elif cmd == "inv-prezzi":
        if len(a) not in (1, 2):
            die("uso: inv-prezzi SIMBOLO [FILE]   (es. NVDA, RHM.DE, LDO.MI; FILE = JSON di Yahoo chart o [[data, chiusura], ...])")
        body = {"ticker": a[0]}
        if len(a) == 2:
            body["p"] = loadjson(open(a[1], encoding="utf-8").read(), a[1])
        out(call("POST", "/v1/inv/prezzi", body))
    elif cmd == "inv-ipotesi":
        if len(a) != 1:
            die("uso: inv-ipotesi FILE   (FILE = {\"ipotesi\": [...]})")
        x = loadjson(open(a[0], encoding="utf-8").read(), a[0])
        out(call("POST", "/v1/inv/ipotesi", x if isinstance(x, dict) else {"ipotesi": x}))
    else:
        die("comando sconosciuto: " + cmd)


main()
