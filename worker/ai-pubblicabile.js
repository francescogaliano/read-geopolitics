/* Controllo di pubblicabilità delle letture (insight) delle chiavi IA — dal 01/12/2026.
   Gira a ogni salvataggio di un documento ai_tesi (dbPlan in worker.js) e scrive su ogni
   dinamiche[i].insight il campo
     pubblicabile: { si: true|false, blocchi: [..], controllato: "AAAA-MM-GG", regole: "v1" }
   Non blocca mai il salvataggio: dice solo se la lettura può uscire fuori dal sito privato.
   I nomi riservati (clienti e datore di lavoro) non stanno qui: vengono da ai_clienti e da ai_config/riservati. */

export const SOGLIA_GIORNI = 90; // l'ultimo dato (fatto o uscita di una fonte) non può essere più vecchio di così

const TESTI = ["titolo", "per_domanda", "cosa_vuol_dire", "aspettati", "se_compri", "se_vendi", "smentita", "risposta_bilancia"];
const RE_NUM = /[+\-−]?\d+(?:[.,]\d+)?(?=\s?(?:%|‰|punti\b|pt\b|mld|miliard|milion|\$|€|x\b|volte\b))/gi;
const RE_TUTTI = /\d+(?:[.,]\d+)?/g;

const norm = (s) => { const v = parseFloat(String(s).replace("−", "-").replace(/^\+/, "").replace(",", ".")); return isNaN(v) ? null : Math.abs(v); };
const giorno = (s) => { const m = String(s || "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/); return m ? Date.parse(`${m[1]}-${m[2]}-${m[3] || "01"}T12:00:00Z`) : NaN; };
const testoInsight = (I) => [...TESTI.map((k) => I[k] || ""), (I.fatto && I.fatto.testo) || "", ...(I.numeri || []).map((n) => `${n.valore || ""} ${n.testo || ""}`)].join(" \n ");

function chiaviOss(I) {
  const s = new Set(I.osservazioni || []);
  for (const n of I.numeri || []) { if (n.osservazione) s.add(n.osservazione); for (const k of n.osservazioni || []) s.add(k); }
  for (const v of ((I.grafico || {}).voci || [])) if (v.osservazione) s.add(v.osservazione);
  return [...s];
}

/* Logica pura: T = documento ai_tesi, d = la dinamica, I = il suo insight, oss = Map(chiave -> osservazione),
   riservati = lista di nomi da non pubblicare, oggi = "AAAA-MM-GG". Restituisce l'elenco dei blocchi. */
export function blocchiInsight(T, d, I, oss, riservati, oggi) {
  const B = [], keys = chiaviOss(I), usate = keys.map((k) => [k, oss.get(k)]);
  // 1. ogni numero nel testo esiste nel registro
  if (!keys.length) B.push("nessuna osservazione del registro collegata alla lettura");
  for (const [k, o] of usate) if (!o) B.push(`osservazione inesistente nel registro: ${k}`);
  for (const n of I.numeri || []) if (!n.osservazione && !(n.calcolato && n.conto)) B.push(`numero grande senza osservazione: ${n.valore}`);
  const pool = new Set();
  for (const [, o] of usate) if (o) {
    pool.add(norm(o.valore));
    for (const f of [o.unita, o.variazione, o.limiti]) for (const x of String(f || "").match(RE_TUTTI) || []) pool.add(norm(x));
  }
  for (const n of I.numeri || []) if (n.calcolato && n.conto) pool.add(norm(n.valore));
  const fuori = new Set();
  for (const x of testoInsight(I).match(RE_NUM) || []) { const v = norm(x); if (v != null && !pool.has(v)) fuori.add(x.trim()); }
  for (const x of fuori) B.push(`numero nel testo non presente nel registro: ${x}`);
  // 2. ogni fatto ha il link alla fonte originale, aperta davvero
  const F = I.fatto || {}, ff = F.fonti || (F.fonte ? [F.fonte] : []);
  if (!ff.length || ff.some((f) => !f.url)) B.push("il fatto non ha il link alla fonte");
  else if (ff.some((f) => !f.aperta)) B.push("la fonte del fatto non risulta aperta (manca «aperta» con la data)");
  // 3. fonti di seconda mano: zero, oppure dichiarate
  const dich = new Set(I.seconde_mani || []);
  for (const [k, o] of usate) if (o) {
    if (o.non_pubblicabile) B.push(`osservazione segnata non pubblicabile: ${k}`);
    else if (!(o.fonte && o.fonte.originale === true) && !(o.fonte_originale && o.fonte_originale.aperta) && !dich.has(k)) B.push(`fonte non verificata sull'originale o di seconda mano non dichiarata: ${k}`);
  }
  // 4. un grafico = una popolazione, oppure pannelli separati; 5. valori calcolati marcati con il conto
  const G = I.grafico;
  if (G && (G.voci || []).length) {
    if (!G.popolazione) B.push("il grafico non dichiara la popolazione");
    const pan = new Map();
    for (const v of G.voci) {
      if (!v.osservazione && !(v.calcolato && v.conto)) B.push(`voce del grafico senza osservazione né conto: ${v.etichetta || v.testo}`);
      const o = v.osservazione && oss.get(v.osservazione);
      if (o) { const p = v.pannello || ""; if (!pan.has(p)) pan.set(p, new Set()); pan.get(p).add(o.popolazione || ""); }
    }
    for (const [p, s] of pan) if (s.size > 1) B.push(`il grafico mescola popolazioni diverse${p ? " nel pannello «" + p + "»" : ""}`);
  }
  // 6. la smentita ha una data di verifica legata al calendario
  const V = I.verifica || {};
  if (!V.data || isNaN(giorno(V.data))) B.push("la smentita non ha una data di verifica");
  else {
    const cal = [...(d.calendario || []), ...(T.calendario || [])];
    if (cal.length && !cal.some((c) => c.prossima_uscita && String(c.prossima_uscita).slice(0, 7) === String(V.data).slice(0, 7))) B.push("la data di verifica non corrisponde a un'uscita del calendario");
    if (giorno(V.data) < giorno(oggi)) B.push("la data di verifica è già passata: va letto l'esito");
  }
  // 7. stato
  if (I.da_riscrivere) B.push("la lettura è segnata «da riscrivere»");
  // 8. risposta e bilancia non si contraddicono senza spiegazione
  const L = (d.calcolo && d.calcolo.lettura) || {}, pA = d.calcolo && d.calcolo.peso_A != null ? d.calcolo.peso_A : ((d.ipotesi || [])[0] || {}).peso;
  const incerta = /insufficienti/i.test(L.testo || "") || (pA != null && pA >= 40 && pA <= 60);
  if (incerta && !I.risposta_bilancia) B.push("la bilancia è in equilibrio o con prove insufficienti e la lettura non spiega perché la risposta è netta");
  // 9. niente clienti né datore di lavoro
  const tutto = JSON.stringify(I).toLowerCase();
  for (const n of riservati) { const x = String(n || "").trim().toLowerCase(); if (x.length >= 3 && new RegExp("(^|[^a-zà-ù0-9])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-zà-ù0-9])").test(tutto)) B.push("compare un nome riservato (cliente o datore di lavoro)"); }
  // 10. freschezza
  const date = [giorno(F.data), ...usate.map(([, o]) => o && giorno((o.fonte_originale || o.fonte || {}).uscita || (o.fonte || {}).uscita))].filter((x) => !isNaN(x));
  const ult = date.length ? Math.max(...date) : NaN;
  if (isNaN(ult)) B.push("nessuna data per l'ultimo dato");
  else if ((giorno(oggi) - ult) / 864e5 > SOGLIA_GIORNI) B.push(`l'ultimo dato ha più di ${SOGLIA_GIORNI} giorni`);
  return [...new Set(B)];
}

/* Wrapper per il Worker: legge registro e nomi riservati e scrive il campo su ogni insight di T. */
export async function controllaTesi(env, T, nowIso) {
  const D = T && T.dinamiche; if (!Array.isArray(D)) return null;
  const oggi = String(nowIso || new Date().toISOString()).slice(0, 10);
  const keys = [...new Set(D.flatMap((d) => (d && d.insight ? chiaviOss(d.insight) : [])))];
  const oss = new Map();
  for (let i = 0; i < keys.length; i += 80) {
    const part = keys.slice(i, i + 80), ph = part.map((_, j) => "?" + (j + 1)).join(",");
    const r = await env.DB.prepare("SELECT key, data FROM rdocs WHERE type='ai_osservazioni' AND key IN (" + ph + ")").bind(...part).all();
    for (const x of r.results || []) { try { oss.set(x.key, JSON.parse(x.data)); } catch (e) {} }
  }
  const nomi = [];
  const c = await env.DB.prepare("SELECT data->>'$.nome' n FROM rdocs WHERE type='ai_clienti'").all();
  for (const x of c.results || []) if (x.n) nomi.push(x.n);
  const r = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ai_config' AND key='riservati'").first();
  if (r) { try { nomi.push(...(JSON.parse(r.data).nomi || [])); } catch (e) {} }
  const out = [];
  for (const d of D) if (d && d.insight) {
    const blocchi = blocchiInsight(T, d, d.insight, oss, nomi, oggi);
    d.insight.pubblicabile = { si: !blocchi.length, blocchi, controllato: oggi, regole: "v1" };
    out.push(d.insight.pubblicabile);
  }
  return out;
}
