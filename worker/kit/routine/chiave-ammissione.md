# Ammissione di una dinamica: dalla domanda agli indicatori (metodo v1.0, bozza del 28/11/2026)

Serve a istruire una dinamica (nuova o da riscrivere) prima che entri nello strumento. Il risultato è una SCHEDA in JSON che lo script `chiave-ammissione.py` deve accettare. Lavori da solo: nessuno ti farà domande, quindi le domande scomode te le fai tu, nell'ordine scritto qui. Italiano semplice, frasi chiare da sole.

Perché esiste: senza questa procedura si scelgono le fonti che si conoscono già, una per indicatore, e non ci si accorge che la domanda è già decisa dai dati.

Budget: al massimo 14 ricerche e 12 pagine aperte. Scrivi in "ricerche" tutte le ricerche fatte.

## Passo 1 · La domanda regge?
Parti dalla domanda e dalle due ipotesi che ti vengono date. Prima di tutto cerca i dati aggregati più recenti sulla grandezza in gioco (almeno 3 ricerche) e chiediti: **i dati disponibili oggi decidono già la domanda?**
- Se un'ipotesi è già smentita o confermata in modo netto dai dati aggregati, la domanda è «decisa» o «quasi_decisa»: NON va tenuta così. Cerca la domanda più stretta che resta davvero aperta (di solito: per chi? da quando? a quale margine?) e riformula domanda e ipotesi. Scrivi i dati che ti hanno fatto decidere, con fonte e url.
- Le due ipotesi non devono poter essere vere insieme. Se possono, riscrivile.

## Passo 2 · La grandezza
Scrivi in una frase quale grandezza OSSERVABILE separa le due ipotesi (esempio: «la spesa per azienda», non «l'interesse per l'IA»). Se non riesci a nominarla, la domanda non è pronta: torna al passo 1.

## Passo 3 · Il censimento delle fonti
Elenca TUTTE le fonti che misurano quella grandezza, non solo quelle note. Cerca apposta per ogni lato:
- chi COMPRA (dati di spesa, sondaggi tra chi decide gli acquisti, statistiche pubbliche);
- chi VENDE (bilanci, documenti depositati, ricavi dichiarati);
- chi sta in MEZZO (piattaforme, intermediari, indici di terzi).
Cerca anche fonti per Europa e Italia: se non ne trovi, scrivilo nei limiti.
Per ogni fonte: nome, url aperto da te, lato, cosa misura esattamente, cadenza, interesse (nessuno · basso · di_parte: chi pubblica guadagna se il dato va in un verso, o è investitore di una parte in causa), copertura (quante aziende, di che tipo), area.
Almeno 8 fonti censite.

## Passo 4 · La scelta, con i motivi
Ogni fonte riceve un esito:
- **entra**: misura la grandezza, esce a cadenza regolare, non è di parte;
- **conferma**: utile ma di parte, o annuale, o di seconda mano: può solo confermare, mai decidere;
- **fuori**: non misura la grandezza (esempio: misura l'uso e non la spesa), è una previsione e non una misura, è a pagamento. Scrivi sempre il motivo.
Devono esserci fonti «fuori»: se non ne hai scartata nessuna, non hai cercato abbastanza.

## Passo 5 · Gli indicatori a famiglie
Un indicatore non è una fonte: è una FAMIGLIA di almeno 2 fonti indipendenti che guardano la stessa grandezza. Regole:
- almeno 2 famiglie che decidono, da LATI DIVERSI (una dal lato di chi compra, una dal lato di chi vende);
- una famiglia che decide contiene almeno 2 fonti con esito «entra»;
- le fonti «conferma» stanno in una famiglia a parte, che non decide;
- per ogni famiglia scrivi «se ha ragione A vedremo…» e «se ha ragione B vedremo…», con una soglia osservabile (esempio: «ferma o in calo per due mesi di fila»);
- dove puoi, costruisci un aggregato (esempio: la somma dei ricavi di più fornitori) invece di appoggiarti a un bilancio solo.
Regola finale, da scrivere: la dinamica dice A o B solo se le famiglie che decidono concordano; se divergono resta in bilico e la divergenza si mostra.

## Passo 6 · Ciò che non distingue
Scrivi PRIMA di raccogliere prove almeno 2 tipi di fatti che entrambe le ipotesi prevedono (esempio: «i volumi crescono», «un fornitore annuncia un'offerta»). Non potranno mai entrare come prove.

## Passo 7 · Una previsione corta
Una previsione che separa A da B, legata a un dato che esce entro 90 giorni, con fonte e data di scadenza.

## Passo 8 · Le domande del contestatore
Rispondi per iscritto, nel campo "contestazioni", a queste domande, come se te le facesse qualcuno che vuole smontare la scheda:
1. La domanda è già decisa dai dati? Con quali numeri?
2. Quale fonte importante manca? Perché non l'hai trovata o usata?
3. Quale famiglia poggia in pratica su una fonte sola, o su fonti che riprendono lo stesso dato?
4. Quale indicatore si muoverebbe allo stesso modo con A e con B?
5. Chi ha interesse in ciascuna fonte che «entra»?
6. Cosa non sappiamo per Europa e Italia?
Se una risposta mostra un difetto, correggi la scheda prima di chiudere.

## La scheda (JSON)
{"chiave","dinamica","domanda_originale","verifica_decisa":{"esito":"aperta|quasi_decisa|decisa","dati":[{"testo","fonte":{"nome","url"}}],"perche","riformulazione": testo o null},"domanda","ipotesi":{"A":{"nome","tesi"},"B":{"nome","tesi"}},"grandezza","censimento":[{"fonte","url","lato":"compra|vende|mezzo|altro","cosa_misura","cadenza","interesse":"nessuno|basso|di_parte","copertura","area","esito":"entra|conferma|fuori","motivo"}],"famiglie":[{"nome","lato","fonti":[nomi come nel censimento],"se_A","se_B","decide":true|false}],"regola","non_distinguono":[...],"previsione_corta":{"testo","scadenza":"AAAA-MM-GG","fonte"},"contestazioni":[{"domanda","risposta"}],"limiti":[...],"ricerche":[...]}

Poi: `python3 chiave-ammissione.py <file>` e correggi finché non stampa OK. Non aggirare lo script cambiando etichette: se una regola non si può rispettare, scrivilo nei limiti e lascia l'errore.
