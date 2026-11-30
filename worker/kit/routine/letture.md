# LE LETTURE DELLE CHIAVI (dal 30/11/2026)

La chiave è un INSIGHT: un fatto, un modello noto che spiega perché succede, cosa viene dopo, cosa ne fa chi decide. Bilance, pesi, giudici e registro sono la macchina di controllo: stanno dietro. Documento di riferimento: «chiavi-cosa-sono» nel progetto.

## Dove si scrive
- Su ogni dinamica: "insight" = {titolo, fatto {data, testo}, numeri [max 3: {valore, testo, fonte («periodo · chi»), colore up|dn|mut, osservazione}], grafico, per_domanda, cosa_vuol_dire, aspettati, se_compri, se_vendi, fiducia, cambiato, freschezza, chiave, smentita, misure [id del registro], registro (false finché i numeri non sono nel registro), aggiornato}.
- Sulla chiave: "risposta" = {per_ora (la risposta di oggi alla domanda, 1-2 frasi), sintesi (2-3 frasi che uniscono le letture), fiducia (alta|media|bassa), aggiornato}.
- grafico = {tipo: "barre" | "pendenza", titolo, voci, nota, didascalia}.
  - barre: voci [{etichetta, sotto, valore (numero, anche negativo), testo, copertura alta|media|bassa oppure colore}]. Con valori negativi la pagina disegna barre divergenti.
  - pendenza (inizio = 100): voci [{etichetta, a (valore finale), colore}], da, a (etichette delle due colonne).
  - Il grafico deve far VEDERE il fatto, non elencare fonti. I numeri vengono dal registro (registro.md).

## Regole di scrittura
1. Il titolo è già l'insight (max 70 caratteri). Niente gergo: il nome del meccanismo sta nell'etichetta, la spiegazione in "chiave".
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

## Quando
- Al giro del mattino: per ogni chiave con fatti nuovi del giorno, aggiorna le letture toccate (analista compreso).
- Finché una chiave non ha letture: scrivile, una chiave per giro, partendo dalle dinamiche già raccolte e dal registro.
