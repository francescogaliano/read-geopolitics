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
4. "se_compri" e "se_vendi": cosa ne fa un'azienda dalle due parti, concreto.
5. "fiducia": alta | media | bassa e perché, in una riga (copertura delle fonti, accordo tra fonti).
6. "cambiato": se la lettura cambia rispetto alla volta prima, scrivi cosa dicevi e perché è cambiato. Mai cancellare senza dirlo.
7. "freschezza": ultimo dato e prossimi dati attesi (dal calendario).

## L'ANALISTA CRITICO (obbligatorio prima di salvare una lettura nuova o cambiata)
Lancia un subagente (strumento Agent) con questo compito, passandogli la bozza della lettura e le osservazioni del registro che usa:
«Sei un analista di settore scettico. Per questa lettura: (1) i numeri coprono la popolazione di cui parla il testo? quale fonte più rappresentativa manca (bilanci, documenti ufficiali, statistiche pubbliche, rapporti di analisti e consulenze)? (2) periodi e unità sono confrontabili? (3) quali spiegazioni alternative danno lo stesso fatto? (4) cosa manca su Europa e Italia? (5) il «se compri / se vendi» segue davvero dai dati? Rispondi con una lista di buchi e, per ognuno, la ricerca precisa da fare.»
Poi FAI le ricerche che indica (budget: 10 ricerche, 8 pagine), registra i numeri nuovi, correggi la lettura. Se resta un buco, scrivilo nella "fiducia". Un secondo giro dell'analista solo se la lettura è cambiata di senso. Nel resoconto: buchi trovati, ricerche fatte, cosa è cambiato.

## Quando (dal 1/12/2026: tutte le chiavi, tutti i giorni)
1. CONTROLLO QUOTIDIANO (routine «aggiornamenti_ai», giro delle 11:22, il primo del giorno). Per OGNI chiave con letture:
   a) prendi i fatti delle ultime 24 ore che la toccano (edizione del mattino `ai_oggi/<oggi>`, i giri di ieri pomeriggio `ai_agg/<ieri>`, il calendario `ai_agenda` del giorno) e i dati nuovi delle sue "misure" (registro.md);
   b) se è uscito un dato nuovo di una misura: registralo come osservazione, poi aggiorna nella lettura numeri, grafico e "freschezza"; "controllata.esito" = «numeri aggiornati»;
   c) se un fatto o un dato cambia il SENSO della lettura (la risposta, il verso, il «se compri / se vendi»): riscrivila con l'analista critico, compila "cambiato", aggiorna "risposta" della chiave; "controllata.esito" = «riscritta»;
   d) se non c'è niente: "controllata" = {data: oggi, esito: «nessun fatto nuovo»}. Una riga sola, ma si scrive sempre: così si vede che la chiave è stata guardata.
   L'analista gira solo nel caso c). Budget del controllo: al massimo 2 ricerche per chiave, più quelle dell'analista quando serve.
2. GIRI DEL POMERIGGIO (15:22 e 19:22): se un fatto nuovo cambia il senso di una lettura, fai il punto 1c su quella chiave. Altrimenti niente letture.
3. RIPASSO DEL LUNEDÌ (routine «dinamiche»): dopo i pesi, per ogni lettura non riscritta negli ultimi 7 giorni, giro completo con l'analista critico; per le letture "da_riscrivere" (dinamica tolta o rifondata), riscrivila sulla dinamica nuova o annota perché resta archiviata.
4. CHIAVI SENZA LETTURE: finché ne resta una, scrivila nel ripasso del lunedì o nel giro delle 11:22, una chiave per giro, partendo dalle dinamiche e dal registro.
5. Scrivi sempre con get + update --if-version e riscrivi la lista "dinamiche" intera COSÌ COM'È, con "insight" dentro: mai ricostruire una dinamica senza copiarne la lettura.
