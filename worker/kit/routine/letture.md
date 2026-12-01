# LE LETTURE DELLE CHIAVI (dal 30/11/2026)

La chiave è un INSIGHT: un fatto, un modello noto che spiega perché succede, cosa viene dopo, cosa ne fa chi decide. Bilance, pesi, giudici e registro sono la macchina di controllo: stanno dietro. Documento di riferimento: «chiavi-cosa-sono» nel progetto.

## Dove si scrive
- Su ogni dinamica: "insight" = {titolo, fatto {data, testo}, numeri [max 3: {valore, testo, fonte («periodo · chi»), colore up|dn|mut, osservazione}], grafico, per_domanda, cosa_vuol_dire, aspettati, se_compri, se_vendi, fiducia, cambiato, freschezza, chiave, smentita, misure [id del registro], registro (false finché i numeri non sono nel registro), aggiornato (ultima riscrittura), controllata {data, esito: «nessun fatto nuovo» | «numeri aggiornati» | «riscritta», nota} (ultimo controllo quotidiano)}.
- La lettura appartiene alla dinamica ma non si perde mai: se una dinamica viene tolta o rifondata, la sua lettura va con lei in "dinamiche_tolte", con "da_riscrivere": true.
- Sulla chiave: "risposta" = {per_ora (la risposta di oggi alla domanda, 1-2 frasi), sintesi (2-3 frasi che uniscono le letture), fiducia (alta|media|bassa), aggiornato}.
- grafico = {tipo: "barre" | "pendenza", titolo, voci, nota, didascalia}.
  - barre: voci [{etichetta, sotto, valore (numero, anche negativo), testo, copertura alta|media|bassa oppure colore}]. Con valori negativi la pagina disegna barre divergenti.
  - pendenza (inizio = 100): voci [{etichetta, a (valore finale), colore}], da, a (etichette delle due colonne).
  - Il grafico deve far VEDERE il fatto, non elencare fonti. I numeri vengono dal registro (registro.md).

## Regole di scrittura
1. Il titolo è già l'insight, una frase sola (max 140 caratteri; meglio sotto 100). Niente gergo: il nome del meccanismo sta nell'etichetta, la spiegazione in "chiave".
2. Ogni numero grande porta sotto periodo e fonte; il testo non dice più di quanto il numero copre («su OpenRouter», non «le aziende»).
3. "per_domanda" risponde in una riga alla domanda della chiave.
4. "se_compri" e "se_vendi": cosa ne fa un'azienda dalle due parti, concreto. Devono AGIRE SULLA CAUSA indicata dal modello della lettura ("chiave"), non limitarsi a misurarla: se la causa è riorganizzare il lavoro (Solow), il consiglio è ridisegnare il processo, non un pilota sul processo di prima. Ciò che i dati della lettura non sostengono si scrive come ipotesi. (dal 1/12/2026)
4-bis. "trappola": in una o due frasi, il modo tipico in cui il consiglio viene applicato male e fallisce, con la prova se esiste (numero del registro) o «non c'è ancora una misura diretta». "consiglio_causa": {data, esito «agisce sulla causa» | «misura soltanto», nota} lo scrive l'analista critico.
5. "fiducia": alta | media | bassa e perché, in una riga (copertura delle fonti, accordo tra fonti).
6. "cambiato": se la lettura cambia rispetto alla volta prima, scrivi cosa dicevi e perché è cambiato. Mai cancellare senza dirlo.
7. "freschezza": ultimo dato e prossimi dati attesi (dal calendario).

## PUBBLICABILITÀ E REGISTRO DEI BLOCCHI (dal 1/12/2026, regole v2)
(v2.4) Una osservazione di fonte di classe E dà il giallo «fonte da sostituire»: non si blocca, si sostituisce con una fonte ammessa al primo giro utile.
ESITI DELLE VERIFICHE (v2.5): quando arriva la data di verifica, leggi l'uscita indicata e aggiungi a verifica.esiti un elemento {data, esito, dato, fonte {nome, url, aperta}, nota}. esito è sempre una di tre parole: «confermata» (il dato va nel verso della lettura e supera la soglia), «smentita» (scatta la smentita), «non decisiva» (dato uscito ma sotto soglia, o uscita rinviata). Mai cancellare un esito; se la lettura cambia per l'esito, scrivilo in «cambiato». Poi fissa la verifica successiva (nuova data dal calendario). Una verifica passata senza esito è un giallo «verifica scaduta».
STORICO E FOTOGRAFIE: ogni lunedì il Worker salva ai_fotografie/AAAA-Www e il primo del mese ai_fotografie/AAAA-MM (risposte, fiducia, pesi, gradi, numeri di ogni lettura; la mensile elenca i cambi rispetto al mese prima). Non si riscrivono. Per questo «cambiato», rrevisions e il registro dei blocchi non si tagliano mai, e gli orari scritti sono sempre l'ora vera.
Obiettivo: ogni lettura deve poter uscire dal sito privato. Lo stato è PRIVATO (solo per Francesco: il modo pubblico non lo mostra mai).
Il Worker (worker/ai-pubblicabile.js) controlla ogni lettura a ogni salvataggio di `ai_tesi` e una volta al giorno per TUTTE le chiavi, e scrive:
- su ogni insight "pubblicabile" = {grado A|B|C, rossi, gialli, numeri_verificati {si, su}, note_lettore [..], blocchi [{codice, gravita, testo}], controllato, regole}. Non scriverlo a mano;
- il REGISTRO DEI BLOCCHI `ai_blocchi/<chiave>`: per ogni lettura i blocchi aperti (con «dal») e quelli risolti (con «risolto»), lo storico dei gradi. È la lista da cui partono i fix. Non si modifica a mano.
GRADI: A = pubblicabile; B = pubblicabile con note (le "note_lettore" vanno nel testo esportato); C = solo uso interno.
GRAVITÀ:
- ROSSO (fa C): nome riservato (ai_clienti, ai_config/riservati); numero nel testo o nel grafico che non esiste nel registro; osservazione inesistente o segnata "non_pubblicabile"; grafico che mescola popolazioni nello stesso pannello; valore calcolato senza "conto".
- GIALLO (fa B): manca la "trappola"; l'analista ha scritto in "consiglio_causa" che il consiglio misura soltanto; numero presente nel registro ma non collegato alla lettura; fatto senza link o senza "aperta"; osservazione non verificata sull'originale; grafico senza "popolazione"; smentita senza "verifica" datata sul calendario o con data passata; "da_riscrivere"; bilancia in equilibrio (peso 40-60 o «prove insufficienti») senza "risposta_bilancia".
- GRIGIO (avviso): ultimo dato oltre 90 giorni; fonte di seconda mano dichiarata in "seconde_mani".
CAMPI CHE TOLGONO I BLOCCHI: "osservazioni" [id] sulla lettura e "osservazione" su ogni numero grande e ogni voce del grafico; "fatto": {data, testo, fonte {nome, url, aperta}, fonti [..]}; nelle osservazioni "fonte.originale": true o "fonte_originale" {nome, url, aperta}; "grafico.popolazione" e "pannello" sulle voci se le popolazioni sono diverse; "calcolato": true + "conto"; "verifica" {data, uscita, url, soglia, nota} (la smentita non si riscrive); "risposta_bilancia"; "trappola"; "consiglio_causa"; "seconde_mani" [id] se una fonte resta di seconda mano.
REGOLE DI LAVORO:
1. Cancello solo sui ROSSI: una lettura nuova o cambiata che esce con un rosso non si salva; resta la versione precedente e il blocco va nel resoconto. Gialli e grigi non fermano mai.
2. Prima di ogni lavoro su una chiave leggi `ai_blocchi/<chiave>`: i fix partono da lì (prima i rossi, poi i gialli più vecchi per «dal»).
3. Ripasso del lunedì: per ogni chiave, togli tutti i rossi e almeno due gialli per lettura; nessuna chiave resta indietro (le chiavi in C hanno la precedenza).
4. Nel resoconto di ogni giro: «Letture: A x · B y · C z» (somma dei "riepilogo" di ai_blocchi) e i blocchi nuovi o risolti dal giro precedente.

## L'ANALISTA CRITICO (obbligatorio prima di salvare una lettura nuova o cambiata)
Lancia un subagente (strumento Agent) con questo compito, passandogli la bozza della lettura e le osservazioni del registro che usa:
«Sei un analista di settore scettico. Per questa lettura: (1) i numeri coprono la popolazione di cui parla il testo? quale fonte più rappresentativa manca (bilanci, documenti ufficiali, statistiche pubbliche, rapporti di analisti e consulenze)? (2) periodi e unità sono confrontabili? (3) quali spiegazioni alternative danno lo stesso fatto? (4) cosa manca su Europa e Italia? (5) il «se compri / se vendi» segue davvero dai dati? (6) il consiglio agisce sulla causa indicata dal modello della lettura, o si limita a misurarla? Qual è il modo tipico in cui verrebbe applicato male? Rispondi con una lista di buchi e, per ognuno, la ricerca precisa da fare.»
Aggiungi sempre al compito: «Per ogni numero apri il link della sua osservazione e controlla che cifra, periodo e popolazione siano quelli scritti; rispondi numero per numero «verificato sulla pagina» oppure «non verificato» con il motivo.» Un numero «non verificato» non resta nella lettura finché non lo è.
Poi FAI le ricerche che indica (budget: 10 ricerche, 8 pagine), registra i numeri nuovi, correggi la lettura. Se resta un buco, scrivilo nella "fiducia". Un secondo giro dell'analista solo se la lettura è cambiata di senso. Nel resoconto: buchi trovati, ricerche fatte, cosa è cambiato.

## Quando (dal 1/12/2026: tutte le chiavi, tutti i giorni)
1. CONTROLLO QUOTIDIANO (routine «aggiornamenti_ai», giro delle 11:22, il primo del giorno). Per OGNI chiave con letture:
   a) prendi i fatti delle ultime 24 ore che la toccano (edizione del mattino `ai_oggi/<oggi>`, i giri di ieri pomeriggio `ai_agg/<ieri>`, il calendario `ai_agenda` del giorno) e i dati nuovi delle sue "misure" (registro.md);
   b) se è uscito un dato nuovo di una misura: registralo come osservazione, poi aggiorna nella lettura numeri, grafico e "freschezza"; "controllata.esito" = «numeri aggiornati»;
   c) se un fatto o un dato cambia il SENSO della lettura (la risposta, il verso, il «se compri / se vendi»): riscrivila con l'analista critico, compila "cambiato", aggiorna "risposta" della chiave; "controllata.esito" = «riscritta»;
   d) se non c'è niente: "controllata" = {data: oggi, esito: «nessun fatto nuovo»}. Una riga sola, ma si scrive sempre: così si vede che la chiave è stata guardata.
   L'analista gira solo nel caso c). Budget del controllo: al massimo 2 ricerche per chiave, più quelle dell'analista quando serve.
2. GIRI DEL POMERIGGIO (15:22 e 19:22): se un fatto nuovo cambia il senso di una lettura, fai il punto 1c su quella chiave. Altrimenti niente letture.
3. RIPASSO DEL LUNEDÌ (routine «dinamiche»): dopo i pesi, per ogni lettura non riscritta negli ultimi 7 giorni, giro completo con l'analista critico; poi lavora sul registro dei blocchi (vedi PUBBLICABILITÀ, regola 3); per le letture "da_riscrivere" (dinamica tolta o rifondata), riscrivila sulla dinamica nuova o annota perché resta archiviata.
4. CHIAVI SENZA LETTURE: finché ne resta una, scrivila nel ripasso del lunedì o nel giro delle 11:22, una chiave per giro, partendo dalle dinamiche e dal registro.
5. Scrivi sempre con get + update --if-version e riscrivi la lista "dinamiche" intera COSÌ COM'È, con "insight" dentro: mai ricostruire una dinamica senza copiarne la lettura.
