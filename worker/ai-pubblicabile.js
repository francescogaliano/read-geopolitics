/* Controllo di pubblicabilità delle letture (insight) delle chiavi IA — dal 01/12/2026, regole v2.
   Ogni lettura riceve un GRADO:
     A = pubblicabile (nessun blocco rosso né giallo)
     B = pubblicabile con note (nessun rosso; i gialli diventano note per il lettore)
     C = solo uso interno (almeno un rosso)
   Gravità dei blocchi: rosso = inaffidabile o rischioso fuori; giallo = manca tracciabilità; grigio = avviso.
   Dove si scrive:
     - a ogni salvataggio di ai_tesi (dbPlan in worker.js): dinamiche[i].insight.pubblicabile;
     - nel REGISTRO DEI BLOCCHI ai_blocchi/<chiave> (a ogni salvataggio e ogni giorno dal cron, per TUTTE le chiavi):
       blocchi aperti con la data in cui sono comparsi, blocchi risolti con la data di chiusura. Non si cancella niente.
   Tutto è privato: il modo pubblico del sito non mostra mai questi campi (soloPubblico in ai.js).
   I nomi riservati non stanno qui: vengono da ai_clienti e da ai_config/riservati. */

export const REGOLE = "v2.5";
export const SOGLIA_GIORNI = 90;

const GRAV = { // codice -> [gravità, nota per il lettore quando è giallo]
  riservato: ["rosso"], numero_fuori: ["rosso"], oss_inesistente: ["rosso"], oss_non_pubbl: ["rosso"], grafico_misto: ["rosso"], calcolo_senza_conto: ["rosso"],
  numero_non_collegato: ["giallo", "Alcuni numeri non sono ancora collegati alla loro scheda di registro."],
  voce_non_collegata: ["giallo", "Alcuni valori del grafico non sono ancora collegati alla loro scheda di registro."],
  nessuna_oss: ["giallo", "I numeri non sono ancora collegati al registro."],
  fatto_senza_link: ["giallo", "La fonte del fatto non è ancora linkata."],
  fatto_non_aperto: ["giallo", "La fonte del fatto non è stata riaperta sull'originale."],
  seconda_mano: ["giallo", "Uno o più numeri sono letti da una fonte secondaria, non ancora verificati sull'originale."],
  grafico_senza_pop: ["giallo", "Il grafico non dichiara la popolazione a cui si riferisce."],
  senza_verifica: ["giallo", "La verifica non ha ancora una data precisa."],
  verifica_fuori_cal: ["giallo", "La data di verifica non corrisponde a un'uscita del calendario."],
  verifica_scaduta: ["giallo", "La data di verifica è passata: l'esito va ancora letto."],
  da_riscrivere: ["giallo", "La lettura è in revisione."],
  bilancia: ["giallo", "La risposta è netta mentre le prove sul futuro sono in equilibrio."],
  senza_trappola: ["giallo", "Manca l'avvertenza sul modo tipico in cui il consiglio fallisce."],
  consiglio_misura: ["giallo", "Il consiglio misura la causa indicata dal modello invece di agire su di essa."],
  fonte_da_sostituire: ["giallo", "Un numero viene da una fonte che non possiamo citare: è in corso la sostituzione con una fonte ammessa."],
  vecchio: ["grigio"], senza_date: ["grigio"], seconda_mano_dich: ["grigio"],
};
/* la smentita non si controlla: contiene soglie («sotto il 60%»), non dati */
const TESTI = ["titolo", "per_domanda", "cosa_vuol_dire", "aspettati", "se_compri", "se_vendi", "trappola", "risposta_bilancia"];
const RE_NUM = /[+\-−]?\d+(?:[.,]\d+)?(?=\s?(?:%|‰|punti\b|pt\b|pb\b|bp\b|mld|miliard|milion|\$|€|x\b|volte\b))/gi;
const RE_TUTTI = /\d+(?:[.,]\d+)?/g;
const norm = (s) => { if (typeof s === "number") return isFinite(s) ? Math.abs(s) : null; let x = String(s).replace("−", "-").replace(/^[+\-]/, ""); if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ""); const v = parseFloat(x.replace(",", ".")); return isNaN(v) ? null : Math.abs(v); };
const dec = (s) => { if (typeof s === "number") { const m = String(s).match(/\.(\d+)$/); return m ? m[1].length : 0; } const m = String(s).match(/[.,](\d+)$/); return m && !/^\D?\d{1,3}(\.\d{3})+$/.test(String(s)) ? m[1].length : 0; };
/* un numero del testo corrisponde a uno del registro se è uguale dopo l'arrotondamento alla precisione del testo (41 ↔ 41,3; 69 ↔ 68,6) */
const trova = (dove, x) => { const t = norm(x), d = dec(x); if (t == null) return null; if (dove.has(t)) return dove.get(t); let best = null; for (const [v, p] of dove) if (v != null && Math.abs(Math.round(v * 10 ** d) / 10 ** d - t) < 1e-9) { if (!best || (p.collegato && !best.collegato) || (p.verificato && !best.verificato)) best = p; } return best; };
const giorno = (s) => { const m = String(s || "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/); return m ? Date.parse(`${m[1]}-${m[2]}-${m[3] || "01"}T12:00:00Z`) : NaN; };
const testoInsight = (I) => [...TESTI.map((k) => I[k] || ""), (I.fatto && I.fatto.testo) || "", ...(I.numeri || []).map((n) => `${n.valore || ""} ${n.testo || ""}`)].join(" \n ");
const verificata = (o) => !!(o && ((o.fonte && o.fonte.originale === true) || (o.fonte_originale && o.fonte_originale.aperta)));
/* Classe della fonte (politica fonti): P primaria, S stampa o sintesi, E esclusa (licenza personale, citazione vietata, serie altrui copiata).
   Si legge da fonte_originale.classe, poi fonte.classe. Una E non blocca: diventa un giallo «da sostituire» finché non c'è una fonte ammessa. */
const classeDi = (o) => String(((o && o.fonte_originale) || {}).classe || ((o && o.fonte) || {}).classe || "").toUpperCase();
const ESITI = new Set(["confermata", "smentita", "non decisiva"]);
const testoDi = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
/* tutti i numeri di un'osservazione: anche valori scritti come testo («55 / 52») e variazioni scritte come oggetto */
const numeriDi = (o) => { const s = new Set([norm(o.valore)]); for (const f of [o.valore, o.unita, o.variazione, o.limiti]) for (const x of testoDi(f).match(RE_TUTTI) || []) s.add(norm(x)); return s; };

export function chiaviOss(I) {
  const s = new Set(I.osservazioni || []);
  for (const n of I.numeri || []) { if (n.osservazione) s.add(n.osservazione); for (const k of n.osservazioni || []) s.add(k); }
  for (const v of ((I.grafico || {}).voci || [])) if (v.osservazione) s.add(v.osservazione);
  return [...s];
}

/* Logica pura. oss = Map(id -> osservazione) con le osservazioni collegate E quelle delle "misure" della lettura. */
export function valutaInsight(T, d, I, oss, riservati, oggi) {
  const B = [], add = (codice, testo) => B.push({ codice, gravita: (GRAV[codice] || ["giallo"])[0], testo });
  const keys = chiaviOss(I), mis = new Set(I.misure || []);
  const collegate = keys.map((k) => [k, oss.get(k)]);
  const delleMisure = [...oss].filter(([k, o]) => o && mis.has(o.misura) && !keys.includes(k));
  if (!keys.length) add("nessuna_oss", "nessuna osservazione del registro collegata alla lettura");
  for (const [k, o] of collegate) if (!o) add("oss_inesistente", `osservazione inesistente nel registro: ${k}`);
  // dove sta ogni numero: chi lo contiene, e se quella fonte è verificata
  const dove = new Map(); // valore -> {collegato, verificato}
  for (const [lista, coll] of [[collegate, true], [delleMisure, false]]) for (const [, o] of lista) if (o && !o.non_pubblicabile) for (const v of numeriDi(o)) {
    const p = dove.get(v) || { collegato: false, verificato: false }; p.collegato = p.collegato || coll; p.verificato = p.verificato || verificata(o); dove.set(v, p);
  }
  for (const n of I.numeri || []) if (n.calcolato && n.conto) dove.set(norm(n.valore), { collegato: true, verificato: true });
  // 1. numeri nel testo e numeri grandi
  const visti = new Map();
  for (const x of testoInsight(I).match(RE_NUM) || []) { const v = norm(x); if (v != null && !visti.has(v)) visti.set(v, x.trim()); }
  let tot = 0, ver = 0;
  for (const [v, x] of visti) {
    tot++; const p = trova(dove, x);
    if (!p) add("numero_fuori", `numero nel testo che non esiste nel registro: ${x}`);
    else { if (p.verificato) ver++; if (!p.collegato) add("numero_non_collegato", `numero presente nel registro ma non collegato alla lettura: ${x}`); }
  }
  for (const n of I.numeri || []) if (!n.osservazione && !(n.calcolato && n.conto)) {
    if (n.calcolato) add("calcolo_senza_conto", `valore calcolato senza il conto: ${n.valore}`);
    else add(trova(dove, String(n.valore).replace(/[^\d.,+\-−]/g, "")) ? "numero_non_collegato" : "numero_fuori", `numero grande senza osservazione: ${n.valore}`);
  }
  // 2. fatto
  const F = I.fatto || {}, ff = F.fonti || (F.fonte ? [F.fonte] : []);
  if (!ff.length || ff.some((f) => !f.url)) add("fatto_senza_link", "il fatto non ha il link alla fonte");
  else if (ff.some((f) => !f.aperta)) add("fatto_non_aperto", "la fonte del fatto non risulta aperta (manca «aperta» con la data)");
  // 3. fonti delle osservazioni collegate
  const dich = new Set(I.seconde_mani || []);
  for (const [k, o] of collegate) if (o) {
    if (o.non_pubblicabile) add("oss_non_pubbl", `osservazione segnata non pubblicabile: ${k}`);
    else if (classeDi(o) === "E") add("fonte_da_sostituire", `fonte di classe E (non citabile), da sostituire: ${k}`);
    else if (!verificata(o)) add(dich.has(k) ? "seconda_mano_dich" : "seconda_mano", `${dich.has(k) ? "fonte di seconda mano dichiarata" : "fonte non verificata sull'originale"}: ${k}`);
  }
  // 4-5. grafico
  const G = I.grafico;
  if (G && (G.voci || []).length) {
    if (!G.popolazione) add("grafico_senza_pop", "il grafico non dichiara la popolazione");
    const pan = new Map();
    for (const v of G.voci) {
      if (v.calcolato && !v.conto) add("calcolo_senza_conto", `valore calcolato del grafico senza il conto: ${v.etichetta || v.testo}`);
      else if (!v.osservazione && !v.calcolato) { const ok = v.valore != null && trova(dove, typeof v.valore === "number" ? v.valore : String(v.valore)); add(ok ? "voce_non_collegata" : "numero_fuori", `valore del grafico ${ok ? "non collegato a un'osservazione" : "che non esiste nel registro"}: ${v.etichetta || ""} ${v.testo != null ? v.testo : (v.valore != null ? v.valore : "senza valore")}`.trim()); }
      const o = v.osservazione && oss.get(v.osservazione);
      if (o) { const p = v.pannello || ""; if (!pan.has(p)) pan.set(p, new Set()); pan.get(p).add(o.popolazione || ""); }
    }
    for (const [p, s] of pan) if (s.size > 1) add("grafico_misto", `il grafico mescola popolazioni diverse${p ? " nel pannello «" + p + "»" : ""}`);
  }
  // 6. verifica
  const V = I.verifica || {};
  if (!V.data || isNaN(giorno(V.data))) add("senza_verifica", "la smentita non ha una data di verifica");
  else {
    const cal = [...(d.calendario || []), ...(T.calendario || [])];
    if (cal.length && !cal.some((c) => c.prossima_uscita && String(c.prossima_uscita).slice(0, 7) === String(V.data).slice(0, 7))) add("verifica_fuori_cal", "la data di verifica non corrisponde a un'uscita del calendario");
    /* esiti: [{data, esito: "confermata" | "smentita" | "non decisiva", dato, fonte, nota}]; la verifica è chiusa se c'è un esito dal giorno della verifica in poi */
    const esiti = (V.esiti || []).filter((e) => e && ESITI.has(e.esito) && giorno(e.data) >= giorno(V.data));
    if (giorno(V.data) < giorno(oggi) && !esiti.length) add("verifica_scaduta", "la data di verifica è passata: va letto e registrato l'esito");
  }
  // 7-8. stato e bilancia
  if (I.da_riscrivere) add("da_riscrivere", "la lettura è segnata «da riscrivere»");
  const L = (d.calcolo && d.calcolo.lettura) || {}, pA = d.calcolo && d.calcolo.peso_A != null ? d.calcolo.peso_A : ((d.ipotesi || [])[0] || {}).peso;
  if ((/insufficienti/i.test(L.testo || "") || (pA != null && pA >= 40 && pA <= 60)) && !I.risposta_bilancia) add("bilancia", "la bilancia è in equilibrio o con prove insufficienti e la lettura non spiega perché la risposta è netta");
  // 8-bis. il consiglio agisce sulla causa (giudizio dell'analista) e dichiara la sua trappola
  if (!String(I.trappola || "").trim()) add("senza_trappola", "manca la «trappola»: il modo tipico in cui il consiglio fallisce");
  if (I.consiglio_causa && /misura/i.test(I.consiglio_causa.esito || "") && !/agisce/i.test(I.consiglio_causa.esito || "")) add("consiglio_misura", "secondo l'analista «se compri / se vendi» misura la causa invece di agire su di essa");
  // 9. nomi riservati
  const tutto = JSON.stringify(I).toLowerCase();
  for (const n of riservati) { const x = String(n || "").trim().toLowerCase(); if (x.length >= 3 && new RegExp("(^|[^a-zà-ù0-9])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zà-ù0-9])").test(tutto)) { add("riservato", "compare un nome riservato (cliente o datore di lavoro)"); break; } }
  // 10. freschezza
  const date = [giorno(F.data), ...collegate.map(([, o]) => o && giorno(((o.fonte_originale && o.fonte_originale.uscita) || (o.fonte || {}).uscita)))].filter((x) => !isNaN(x));
  if (!date.length) add("senza_date", "nessuna data per l'ultimo dato");
  else if ((giorno(oggi) - Math.max(...date)) / 864e5 > SOGLIA_GIORNI) add("vecchio", `l'ultimo dato ha più di ${SOGLIA_GIORNI} giorni`);
  // grado
  const uniq = []; const seen = new Set(); for (const b of B) if (!seen.has(b.testo)) { seen.add(b.testo); uniq.push(b); }
  const r = uniq.filter((b) => b.gravita === "rosso").length, g = uniq.filter((b) => b.gravita === "giallo").length;
  const note = [...new Set(uniq.filter((b) => b.gravita === "giallo").map((b) => (GRAV[b.codice] || [])[1]).filter(Boolean))];
  return { grado: r ? "C" : g ? "B" : "A", si: !r, rossi: r, gialli: g, numeri_verificati: { si: ver, su: tot }, note_lettore: note, blocchi: uniq, controllato: oggi, regole: REGOLE };
}

async function contesto(env, T) {
  const D = (T && T.dinamiche) || [];
  const keys = [...new Set(D.flatMap((d) => (d && d.insight ? chiaviOss(d.insight) : [])))];
  const mis = [...new Set(D.flatMap((d) => (d && d.insight && d.insight.misure) || []))];
  const oss = new Map();
  for (let i = 0; i < keys.length; i += 80) {
    const part = keys.slice(i, i + 80), ph = part.map((_, j) => "?" + (j + 1)).join(",");
    const r = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_osservazioni' AND key IN (" + ph + ")").bind(...part).all();
    for (const x of r.results || []) { try { oss.set(x.key, JSON.parse(x.data)); } catch (e) {} }
  }
  if (mis.length) {
    const ph = mis.map((_, j) => "?" + (j + 1)).join(",");
    const r = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_osservazioni' AND json_extract(data,'$.misura') IN (" + ph + ")").bind(...mis).all();
    for (const x of r.results || []) if (!oss.has(x.key)) { try { oss.set(x.key, JSON.parse(x.data)); } catch (e) {} }
  }
  const nomi = [];
  const c = await env.DB.prepare("SELECT data->>'$.nome' n FROM rdocs WHERE type='ai_clienti'").all();
  for (const x of c.results || []) if (x.n) nomi.push(x.n);
  const rr = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ai_config' AND key='riservati'").first();
  if (rr) { try { nomi.push(...(JSON.parse(rr.data).nomi || [])); } catch (e) {} }
  return { oss, nomi };
}

/* Registro dei blocchi: un documento per chiave. Aperti con «dal», risolti con «risolto». Mai cancellare. */
export function registroBlocchi(prec, chiave, T, ris, oggi) {
  const R = prec && typeof prec === "object" ? prec : { chiave, letture: [] };
  const vecchie = new Map((R.letture || []).map((l) => [l.dinamica, l]));
  const letture = [];
  for (const { dinamica, titolo, v } of ris) {
    const p = vecchie.get(dinamica) || { aperti: [], risolti: [], storia: [] };
    const prima = new Map((p.aperti || []).map((b) => [b.testo, b]));
    const aperti = v.blocchi.map((b) => ({ ...b, dal: (prima.get(b.testo) || {}).dal || oggi }));
    const ora = new Set(aperti.map((b) => b.testo));
    const risolti = [...(p.risolti || []), ...(p.aperti || []).filter((b) => !ora.has(b.testo)).map((b) => ({ ...b, risolto: oggi }))]; /* niente tagli: è lo storico */
    const storia = [...(p.storia || [])];
    if (!storia.length || storia[storia.length - 1].grado !== v.grado) storia.push({ data: oggi, grado: v.grado, rossi: v.rossi, gialli: v.gialli });
    letture.push({ dinamica, titolo, grado: v.grado, rossi: v.rossi, gialli: v.gialli, numeri_verificati: v.numeri_verificati, note_lettore: v.note_lettore, aperti, risolti, storia });
    vecchie.delete(dinamica);
  }
  for (const [, l] of vecchie) letture.push({ ...l, grado: "—", nota: "lettura non più presente nella chiave", aperti: [], risolti: [...(l.risolti || []), ...(l.aperti || []).map((b) => ({ ...b, risolto: oggi }))] });
  const quesito = (T.quesito && T.quesito.testo) || T.titolo || chiave;
  return { chiave, quesito, aggiornato: oggi, regole: REGOLE, letture,
    riepilogo: { A: letture.filter((l) => l.grado === "A").length, B: letture.filter((l) => l.grado === "B").length, C: letture.filter((l) => l.grado === "C").length, senza_lettura: letture.length ? 0 : 1 } };
}

export async function valutaTesi(env, T, nowIso) {
  const D = T && T.dinamiche; if (!Array.isArray(D)) return [];
  const oggi = String(nowIso || new Date().toISOString()).slice(0, 10);
  const { oss, nomi } = await contesto(env, T);
  const out = [];
  D.forEach((d, i) => { if (d && d.insight) out.push({ dinamica: d.meccanismo || d.id || String(i), i, titolo: d.insight.titolo || "", v: valutaInsight(T, d, d.insight, oss, nomi, oggi) }); });
  return out;
}

/* Al salvataggio di ai_tesi: scrive pubblicabile sugli insight e prepara l'aggiornamento del registro dei blocchi. */
export async function controllaTesi(env, T, nowIso, chiave) {
  const ris = await valutaTesi(env, T, nowIso);
  for (const r of ris) T.dinamiche[r.i].insight.pubblicabile = r.v;
  const oggi = String(nowIso || new Date().toISOString()).slice(0, 10);
  const p = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ai_blocchi' AND key=?1").bind(chiave).first();
  const reg = registroBlocchi(p ? JSON.parse(p.data) : null, chiave, T, ris, oggi);
  const stmt = env.DB.prepare("INSERT INTO rdocs (type,key,version,hash,data,updated_at) VALUES ('ai_blocchi',?1,1,'',?2,?3) ON CONFLICT(type,key) DO UPDATE SET version=version+1, data=?2, updated_at=?3").bind(chiave, JSON.stringify(reg), nowIso || new Date().toISOString());
  return { ris, stmt, stmts: [stmt, revBlocchi(env, chiave)] };
}

/* Ogni versione del registro dei blocchi va anche in rrevisions: lo storico non si perde mai. */
const revBlocchi = (env, chiave) => env.DB.prepare("INSERT OR IGNORE INTO rrevisions (type,key,version,data,created_at) SELECT type,key,version,data,updated_at FROM rdocs WHERE type='ai_blocchi' AND key=?1").bind(chiave);

/* Ogni giorno, per TUTTE le chiavi (anche quelle che nessuno ha salvato): aggiorna solo il registro dei blocchi. */
export async function pubblicabilitaGiorno(env, oggiRoma, kvGet, kvSet) {
  const k = "pubbl_giorno", tag = oggiRoma + "|" + REGOLE; if ((await kvGet(env, k)) === tag) return; /* gira di nuovo anche lo stesso giorno se cambiano le regole */
  const r = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_tesi'").all();
  const now = new Date().toISOString();
  for (const x of r.results || []) {
    let T; try { T = JSON.parse(x.data); } catch (e) { continue; }
    const ris = await valutaTesi(env, T, now);
    const p = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ai_blocchi' AND key=?1").bind(x.key).first();
    const reg = registroBlocchi(p ? JSON.parse(p.data) : null, x.key, T, ris, now.slice(0, 10));
    await env.DB.prepare("INSERT INTO rdocs (type,key,version,hash,data,updated_at) VALUES ('ai_blocchi',?1,1,'',?2,?3) ON CONFLICT(type,key) DO UPDATE SET version=version+1, data=?2, updated_at=?3").bind(x.key, JSON.stringify(reg), now).run();
    await revBlocchi(env, x.key).run();
  }
  await kvSet(env, k, tag);
}


/* FOTOGRAFIE: cosa dicevano le chiavi in un momento. Settimanale (ogni lunedì, ai_fotografie/AAAA-Www) e mensile
   (il primo del mese, ai_fotografie/AAAA-MM, con i cambi rispetto al mese prima). Non si riscrivono: una per periodo.
   Servono a raccontare nel tempo «a novembre dicevamo X, a febbraio Y, perché Z». */
function settimanaIso(d) { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); const a = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + "-W" + String(Math.ceil(((t - a) / 864e5 + 1) / 7)).padStart(2, "0"); }
function fotoChiave(key, T, B) {
  const reg = new Map(((B && B.letture) || []).map((l) => [l.dinamica, l]));
  return { chiave: key, quesito: (T.quesito || {}).testo || T.quesito || "", risposta: (T.risposta || {}).per_ora || "", fiducia: (T.risposta || {}).fiducia || "",
    letture: (T.dinamiche || []).map((d, i) => { if (!d || !d.insight) return null; const I = d.insight, id = d.meccanismo || d.id || String(i), r = reg.get(id) || {};
      return { dinamica: id, titolo: I.titolo || "", per_domanda: I.per_domanda || "", fiducia: I.fiducia || "", peso_A: d.calcolo && d.calcolo.peso_A != null ? d.calcolo.peso_A : null,
        lettura_bilancia: ((d.calcolo || {}).lettura || {}).testo || null, grado: r.grado || null, gialli: r.gialli != null ? r.gialli : null,
        numeri: (I.numeri || []).map((n) => ({ valore: n.valore, testo: n.testo, osservazione: n.osservazione || null })),
        smentita: I.smentita || "", verifica: I.verifica || null, esiti: (I.verifica || {}).esiti || [], aggiornato: I.aggiornato || null }; }).filter(Boolean) };
}
export async function fotografie(env, oggiRoma, kvGet, kvSet) {
  const d = new Date(oggiRoma + "T12:00:00Z"), sett = d.getUTCDay() === 1 ? settimanaIso(d) : null, mese = d.getUTCDate() === 1 ? oggiRoma.slice(0, 7) : null;
  const k = "ai_foto_giorno"; if (!sett && !mese) return; if ((await kvGet(env, k)) === oggiRoma) return;
  const t = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_tesi'").all();
  const b = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_blocchi'").all();
  const blocchi = new Map((b.results || []).map((x) => { try { return [x.key, JSON.parse(x.data)]; } catch (e) { return [x.key, null]; } }));
  const chiavi = [];
  for (const x of t.results || []) { try { chiavi.push(fotoChiave(x.key, JSON.parse(x.data), blocchi.get(x.key))); } catch (e) {} }
  const gradi = { A: 0, B: 0, C: 0 }; for (const c of chiavi) for (const l of c.letture) if (gradi[l.grado] != null) gradi[l.grado]++;
  const now = new Date().toISOString(), scrivi = async (id, doc) => {
    await env.DB.prepare("INSERT OR IGNORE INTO rdocs (type,key,version,hash,data,updated_at) VALUES ('ai_fotografie',?1,1,'',?2,?3)").bind(id, JSON.stringify(doc), now).run();
    await env.DB.prepare("INSERT OR IGNORE INTO rrevisions (type,key,version,data,created_at) SELECT type,key,version,data,updated_at FROM rdocs WHERE type='ai_fotografie' AND key=?1").bind(id).run();
  };
  if (sett) await scrivi(sett, { periodo: "settimana", id: sett, data: oggiRoma, gradi, chiavi });
  if (mese) {
    const pm = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
    const p = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ai_fotografie' AND key=?1").bind(pm).first();
    let prima = null; try { prima = p ? JSON.parse(p.data) : null; } catch (e) {}
    const cambi = [];
    if (prima) { const pc = new Map((prima.chiavi || []).map((c) => [c.chiave, c]));
      for (const c of chiavi) { const q = pc.get(c.chiave); if (!q) { cambi.push({ chiave: c.chiave, cosa: "chiave nuova" }); continue; }
        if (q.risposta !== c.risposta) cambi.push({ chiave: c.chiave, cosa: "risposta", prima: q.risposta, ora: c.risposta });
        const ql = new Map((q.letture || []).map((l) => [l.dinamica, l]));
        for (const l of c.letture) { const o = ql.get(l.dinamica); if (!o) { cambi.push({ chiave: c.chiave, dinamica: l.dinamica, cosa: "lettura nuova" }); continue; }
          if (o.per_domanda !== l.per_domanda) cambi.push({ chiave: c.chiave, dinamica: l.dinamica, cosa: "risposta della lettura", prima: o.per_domanda, ora: l.per_domanda });
          if (o.grado !== l.grado) cambi.push({ chiave: c.chiave, dinamica: l.dinamica, cosa: "grado", prima: o.grado, ora: l.grado });
          if (o.peso_A !== l.peso_A) cambi.push({ chiave: c.chiave, dinamica: l.dinamica, cosa: "peso della bilancia", prima: o.peso_A, ora: l.peso_A }); } } }
    await scrivi(mese, { periodo: "mese", id: mese, data: oggiRoma, gradi, chiavi, rispetto_a: prima ? pm : null, cambi });
  }
  await kvSet(env, k, oggiRoma);
}
