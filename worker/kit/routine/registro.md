# REGISTRO DEI NUMERI (dal 30/11/2026)

Ogni numero che entra in una lettura passa prima dal registro. Il registro è la base dei grafici e dei numeri grandi delle chiavi; le letture citano le osservazioni, non riscrivono i numeri a mano.

## Collezioni
- `ai_misure/<id>`: la scheda di una misura. Campi: nome, definizione, unita, frequenze, chiavi, meccanismi, copertura {alta, media, bassa: che fonti stanno in ogni livello}, regole, creata.
- `ai_osservazioni/<misura>--<fonte>-<periodo>`: un numero. Campi:
  - misura (id della scheda), valore (numero), unita (testo: «miliardi $ annualizzati», «% sul mese prima»…), variazione {valore, unita, note} se serve;
  - periodo {da, a} (date AAAA-MM-GG del periodo a cui il numero si riferisce, NON la data di uscita), frequenza (settimanale | mensile | trimestrale | annuale);
  - popolazione (chi copre, a parole: «aziende USA clienti di Ramp»), area;
  - tipo: dichiarato (dall'azienda in un documento) | misurato (dalla fonte sui suoi dati) | stimato dalla fonte | fonti anonime | calcolato da noi (con il conto in "calcolo");
  - copertura: alta | media | bassa, secondo la scheda della misura;
  - fonte {nome, url, uscita, aperta (data in cui hai aperto la pagina), originale (true solo se è il documento originale, non un articolo che lo riprende)}; se il numero l'hai letto di seconda mano e poi verificato sull'originale, aggiungi fonte_originale {nome, url, aperta}; conflitto (se la fonte ha un interesse: investe nei soggetti misurati, li vende…); limiti; registrata.
  - classe della fonte (dal 1/12/2026), in fonte.classe o fonte_originale.classe: «P» primaria (enti pubblici, documenti depositati, rapporti pubblicati dall'autore), «S» stampa o sintesi che riporta dati altrui, «E» esclusa (licenza solo personale, condizioni che vietano la citazione, serie di dati altrui ricostruita per intero). Una fonte E NON blocca la lettura: diventa un giallo «fonte da sostituire» e la prossima routine cerca una fonte P o S che dia lo stesso dato (o uno equivalente) e la sostituisce, annotando la scheda vecchia. Se non hai letto le condizioni d'uso, metti S e scrivilo nella nota.
- Esempi già scritti: misure `spesa-modelli-ia`, `spesa-ia-aziende`; 10 osservazioni (Anthropic S-1, OpenAI, Menlo, Ramp, OpenRouter).

## Regole
1. Prima di scrivere o aggiornare una lettura, cerca la fonte con la copertura più ALTA per quella misura (documenti ufficiali e bilanci dei soggetti che incassano davvero, statistiche ufficiali, poi stime di mercato, poi piattaforme parziali). Se non c'è, la lettura lo dice nella «fiducia».
2. Quando la fonte più rappresentativa contraddice quelle parziali, vince la più rappresentativa, e la lettura dice perché le altre divergono (es. 30/11/2026: Anthropic +14% in ottobre contro OpenRouter ≈0%: la spesa si sposta dai router ai contratti diretti).
3. Non sommare né mediare osservazioni con popolazioni diverse: si affiancano, come forchetta.
4. Mese con mese, trimestre con trimestre: un dato settimanale non si mette accanto a uno mensile senza scriverlo.
5. «Annualizzato» non è «incassato»: va sempre scritto (ultimo mese × 12).
6. Conflitti di interesse in chiaro nel campo "conflitto".
7. Le osservazioni non si cancellano. Se una fonte corregge un numero, si scrive una nuova osservazione con "rivede": <id vecchio> e la data.
8. Le date di uscita incerte si scrivono solo fino al mese (AAAA-MM), mai inventate.

## Come si scrive
`python3 /tmp/rgdb.py set ai_osservazioni <id> --data '<json>'` (e `get`/`list` per leggere). Una misura nuova si crea con `set ai_misure <id>` prima delle sue osservazioni.

## Nelle letture
Il campo "insight" di ogni dinamica (titolo, numeri[], cosa_vuol_dire, aspettati, chiave, smentita, fiducia, misure[]) cita le osservazioni per id in numeri[].osservazione. Il formato delle letture è in `chiavi-cosa-sono` (documento di progetto): il fatto, la chiave, cosa vuol dire, cosa aspettarsi, cosa la smentirebbe, da dove viene.
