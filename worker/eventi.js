/* Eventi ed ecosistema — sezione PRIVATA del sito IA (dal 09/12/2026). Solo Francesco, con sessione: in modo pubblico non esiste.
   Collezioni private (rdocs, mai sul sito pubblico, mai in DB_SITE):
     ev_eventi/<id>     eventi trovati dalla ricerca (origine "ricerca") o aggiunti a mano (origine "manuale"):
                        nome, cat, dal, al (AAAA-MM-GG o AAAA-MM-GGTHH:MM, ora di Roma salvo tz), tz, citta, livello (1 Milano, 2 Nord, 3 Italia, 4 Europa/mondo),
                        luogo, org, prezzo, iscrizione, sito, programma, pubblico, lingua, speaker, breve, descrizione, verifica (stato), fonti [[nome,url]],
                        verificato_il, punteggi {net,fi,coe,for,log,eco} 0-10, provvisorio, motivi, K/N/O, note, community
     ev_impegni/<id>    impegni privati o di lavoro (solo per vedere le sovrapposizioni): nome, dal, al, citta, luogo, nota
     ev_mio/<id>        il mio rapporto con un evento: stato, nota, preferito, nascosto, sovr [{con, nota}] (sovrapposizioni segnate a mano e come le risolvo)
     ev_community/<id>  le community (le scrive la ricerca); ev_seguo/<id> {segui} lo scrivo io
     ev_config/pesi     i pesi del punteggio
   Ogni modifica fatta dalla pagina lascia la versione precedente in rrevisions. */

const STATI = ["Da valutare", "Interessato", "Da iscriversi", "Iscritto", "Partecipazione confermata", "Partecipato", "Non parteciperò"];
const CAT = ["ai", "st", "vc", "co", "ri", "in", "pe"];
const PESI0 = { net: 25, fi: 25, coe: 20, for: 15, log: 10, eco: 5 };
const DATA = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;
const s = (x, n) => String(x == null ? "" : x).trim().slice(0, n);
const jp = (t, d) => { try { return JSON.parse(t); } catch (e) { return d; } };

async function tutti(env, type) {
  const r = await env.DB.prepare("SELECT key, data, updated_at FROM rdocs WHERE type=?1").bind(type).all();
  return (r.results || []).map((x) => ({ ...jp(x.data, {}), id: x.key, _agg: x.updated_at }));
}
async function scrivi(env, type, key, obj) {
  const now = new Date().toISOString(), old = await env.DB.prepare("SELECT version, data FROM rdocs WHERE type=?1 AND key=?2").bind(type, key).first();
  const v = old ? (old.version || 1) + 1 : 1, txt = JSON.stringify(obj), st = [];
  if (old) st.push(env.DB.prepare("INSERT OR IGNORE INTO rrevisions (type,key,version,data,created_at) VALUES (?1,?2,?3,?4,?5)").bind(type, key, old.version || 1, old.data, now));
  st.push(env.DB.prepare("INSERT OR REPLACE INTO rdocs (type,key,version,hash,data,updated_at) VALUES (?1,?2,?3,'',?4,?5)").bind(type, key, v, txt, now));
  st.push(env.DB.prepare("INSERT OR REPLACE INTO rrevisions (type,key,version,data,created_at) VALUES (?1,?2,?3,?4,?5)").bind(type, key, v, txt, now));
  await env.DB.batch(st);
  return v;
}
const rid = () => Math.random().toString(36).slice(2, 10);

export async function evApi(env, b) {
  const a = String(b.action || "");
  if (a === "ev_get") {
    const [eventi, impegni, mio, community, seguo, cfg] = await Promise.all([tutti(env, "ev_eventi"), tutti(env, "ev_impegni"), tutti(env, "ev_mio"), tutti(env, "ev_community"), tutti(env, "ev_seguo"), env.DB.prepare("SELECT data FROM rdocs WHERE type='ev_config' AND key='pesi'").first()]);
    const agg = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ev_config' AND key='giro'").first();
    return { ok: true, eventi, impegni, mio: Object.fromEntries(mio.map((m) => [m.id, m])), community, seguo: Object.fromEntries(seguo.map((x) => [x.id, !!x.segui])), pesi: (cfg && jp(cfg.data, null)) || PESI0, stati: STATI, giro: agg ? jp(agg.data, null) : null };
  }
  if (a === "ev_mio") {
    const id = s(b.id, 80); if (!id) return { ok: false, error: "manca l'evento" };
    if (!(await env.DB.prepare("SELECT 1 FROM rdocs WHERE type IN ('ev_eventi','ev_impegni') AND key=?1").bind(id).first())) return { ok: false, error: "evento non trovato" };
    const r = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ev_mio' AND key=?1").bind(id).first(), m = r ? jp(r.data, {}) : {};
    if (b.stato !== undefined) { if (!STATI.includes(b.stato)) return { ok: false, error: "stato non valido" }; m.stato = b.stato; }
    if (b.nota !== undefined) m.nota = s(b.nota, 4000);
    if (b.preferito !== undefined) m.preferito = !!b.preferito;
    if (b.nascosto !== undefined) m.nascosto = !!b.nascosto;
    if (Array.isArray(b.sovr)) m.sovr = b.sovr.slice(0, 20).map((x) => ({ con: s(x && x.con, 80), nota: s(x && x.nota, 1000) })).filter((x) => x.con && x.con !== id);
    m.aggiornato = new Date().toISOString();
    await scrivi(env, "ev_mio", id, m);
    return { ok: true, mio: m };
  }
  if (a === "ev_salva") {
    const tipo = b.tipo === "impegno" ? "ev_impegni" : "ev_eventi", e = b.evento || {};
    let id = s(e.id, 80);
    if (id) { const old = await env.DB.prepare("SELECT data FROM rdocs WHERE type=?1 AND key=?2").bind(tipo, id).first(); if (!old) return { ok: false, error: "non trovato" }; if (tipo === "ev_eventi" && jp(old.data, {}).origine !== "manuale") return { ok: false, error: "gli eventi trovati dalla ricerca non si modificano: usa nota e stato" }; }
    else id = (tipo === "ev_impegni" ? "imp-" : "man-") + rid();
    const nome = s(e.nome, 200), dal = s(e.dal, 16), al = s(e.al, 16);
    if (!nome) return { ok: false, error: "manca il nome" };
    if (!DATA.test(dal)) return { ok: false, error: "data di inizio non valida" };
    if (al && (!DATA.test(al) || al < dal)) return { ok: false, error: "data di fine non valida" };
    const o = { nome, dal, al: al || null, citta: s(e.citta, 80), luogo: s(e.luogo, 200), nota: s(e.nota, 2000) };
    if (tipo === "ev_eventi") Object.assign(o, { origine: "manuale", cat: CAT.includes(e.cat) ? e.cat : "co", iscrizione: /^https?:\/\//.test(e.iscrizione || "") ? s(e.iscrizione, 500) : "", org: s(e.org, 200), verifica: "Aggiunto a mano", livello: [1, 2, 3, 4].includes(+e.livello) ? +e.livello : 1 });
    else o.cat = "pe";
    await scrivi(env, tipo, id, o);
    if (b.stato && STATI.includes(b.stato)) { const r = await env.DB.prepare("SELECT data FROM rdocs WHERE type='ev_mio' AND key=?1").bind(id).first(); await scrivi(env, "ev_mio", id, { ...(r ? jp(r.data, {}) : {}), stato: b.stato, aggiornato: new Date().toISOString() }); }
    return { ok: true, id };
  }
  if (a === "ev_togli") { /* solo ciò che ho aggiunto io; la versione resta in rrevisions */
    const id = s(b.id, 80), tipo = id.startsWith("imp-") ? "ev_impegni" : id.startsWith("man-") ? "ev_eventi" : "";
    if (!tipo) return { ok: false, error: "si tolgono solo eventi e impegni aggiunti a mano" };
    const old = await env.DB.prepare("SELECT version, data FROM rdocs WHERE type=?1 AND key=?2").bind(tipo, id).first(); if (!old) return { ok: false, error: "non trovato" };
    const now = new Date().toISOString();
    await env.DB.batch([env.DB.prepare("INSERT OR IGNORE INTO rrevisions (type,key,version,data,created_at) VALUES (?1,?2,?3,?4,?5)").bind(tipo, id, old.version || 1, old.data, now), env.DB.prepare("DELETE FROM rdocs WHERE type=?1 AND key=?2").bind(tipo, id)]);
    return { ok: true };
  }
  if (a === "ev_segui") { const id = s(b.id, 80); if (!(await env.DB.prepare("SELECT 1 FROM rdocs WHERE type='ev_community' AND key=?1").bind(id).first())) return { ok: false, error: "community non trovata" }; await scrivi(env, "ev_seguo", id, { segui: !!b.segui }); return { ok: true }; }
  if (a === "ev_pesi") {
    const p = {}; let t = 0; for (const k of Object.keys(PESI0)) { const v = Math.round(+((b.pesi || {})[k])); if (!(v >= 0 && v <= 100)) return { ok: false, error: "peso non valido: " + k }; p[k] = v; t += v; }
    if (t !== 100) return { ok: false, error: "i pesi devono sommare 100 (ora " + t + ")" };
    await scrivi(env, "ev_config", "pesi", p); return { ok: true, pesi: p };
  }
  return { ok: false, error: "azione_non_ammessa" };
}
