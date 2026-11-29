# Ammissione di una dinamica: dalla domanda agli indicatori (metodo v1.0, 29/11/2026)

Serve a istruire una dinamica (nuova o da riscrivere) prima che entri nello strumento. Il risultato è una SCHEDA in JSON che lo script `chiave-ammissione.py` deve accettare. Lavori da solo: nessuno ti farà domande, quindi le domande scomode te le fai tu, nell'ordine scritto qui. Italiano semplice, frasi chiare da sole.

Perché esiste: senza questa procedura si scelgono le fonti che si conoscono già, una per indicatore, e non ci si accorge che la domanda è già decisa dai dati.

Budget: al massimo 20 ricerche e 24 pagine aperte. Le pagine che non si aprono non contano. Scrivi in "ricerche" tutte le ricerche fatte. Se una candidata vista solo nei titoli resta da aprire quando il budget finisce, scrivila nei limiti: verrà aperta al giro mensile.

Regole che valgono in tutta la procedura:
- «Metodo possibile» = un metodo che OGGI dà un numero sulla grandezza (non un metodo teorico).
- Un documento senza numeri sulla grandezza non è una fonte: non va nel censimento.
- Chi investe in una delle parti in causa è «di_parte».
- Una fonte letta di seconda mano: scrivi l'url dell'originale e, nel motivo, dove l'hai letta.
- Se nessuna formulazione della domanda può essere misurata con due metodi, la dinamica non decide: stato «osservazione» (vedi passo 9).

## Passo 1 · La domanda regge?
Parti dalla domanda e dalle due ipotesi che ti vengono date. Prima di tutto cerca i dati aggregati più recenti sulla grandezza in gioco (almeno 3 ricerche) e chiediti: **i dati disponibili oggi decidono già la domanda?**
- Se un'ipotesi è già smentita o confermata in modo netto dai dati aggregati, la domanda è «decisa» o «quasi_decisa»: NON va tenuta così. Cerca la domanda più stretta che resta davvero aperta (di solito: per chi? da quando? a quale margine?) e riformula domanda e ipotesi. Scrivi i dati che ti hanno fatto decidere, con fonte e url.
- Le due ipotesi non devono poter essere vere insieme. Se possono, riscrivile. Non serve che coprano tutti i casi: quando i dati stanno nel mezzo la dinamica resta «in bilico».
- DUE METODI DI MISURA. Una domanda (anche riformulata) è ammessa solo se almeno DUE metodi di misura indipendenti possono rispondere: transazioni, documenti depositati (bilanci, prospetti), sondaggi, statistiche pubbliche, dati di piattaforma. Scrivili in "metodi_possibili". Una domanda a cui può rispondere una sola fonte (esempio: «l'1% delle aziende di una piattaforma») è mal posta, anche se interessante: scegli un'altra formulazione.
- SECONDO GIRO. Dopo ogni riformulazione rifai la verifica sulla domanda NUOVA: i dati la decidono già? Scrivi l'esito in "verifica_decisa"."secondo_giro" (una frase con i dati).

## Passo 2 · La grandezza
Scrivi in una frase quale grandezza OSSERVABILE separa le due ipotesi (esempio: «la spesa per azienda», non «l'interesse per l'IA»). Se non riesci a nominarla, la domanda non è pronta: torna al passo 1.

## Passo 3 · Il censimento delle fonti
Elenca TUTTE le fonti che misurano quella grandezza, non solo quelle note. Cerca apposta per ogni lato:
- chi COMPRA (dati di spesa, sondaggi tra chi decide gli acquisti, statistiche pubbliche);
- chi VENDE (bilanci, documenti depositati, ricavi dichiarati);
- chi sta in MEZZO (piattaforme, intermediari, indici di terzi).
Cerca anche fonti per Europa e Italia: se non ne trovi, scrivilo nei limiti.
Per ogni fonte: nome, url aperto da te, lato, metodo, cosa misura esattamente, cadenza, interesse, copertura (quante aziende, di che tipo), area, letta.
- "metodo": transazioni · documenti_depositati · sondaggio · statistica_pubblica · piattaforma · altro. Una piattaforma di pagamenti che pubblica la spesa dei suoi clienti è lato «compra», metodo «transazioni».
- "interesse": nessuno · basso · di_parte. Di parte = chi pubblica guadagna se il dato va in un verso, o è investitore di una parte in causa. ECCEZIONE: un documento depositato presso un'autorità (bilancio, prospetto, 8-K, 10-Q) vale come dato: interesse «basso», anche se l'azienda ha interesse nei propri ricavi. Comunicati, blog e interviste della stessa azienda restano di parte.
- "letta": «originale» se hai aperto il documento di chi ha prodotto il dato; «riportata» se l'hai letto in un articolo o in un riassunto. Una fonte riportata può entrare solo se l'originale esiste ed è pubblico: scrivi dove l'hai letta nel motivo. Prova sempre ad aprire l'originale.
- "dipendenze": se due fonti contano in parte gli stessi soldi o hanno legami commerciali (un fornitore che vende attraverso l'altro), scrivilo: non sono del tutto indipendenti.
Fai almeno 2 ricerche dedicate a Europa e Italia e scrivile in "ricerche_europa_italia".
Almeno 8 fonti censite.

## Passo 4 · La scelta, con i motivi
Ogni fonte riceve un esito:
- **entra**: misura la grandezza, esce a cadenza regolare, non è di parte;
- **conferma**: utile ma di parte, o annuale, o più vecchia di 12 mesi, o con una sola edizione (cadenza non dimostrata), o di seconda mano senza originale pubblico: può solo confermare, mai decidere;
- **fuori**: non misura la grandezza (esempio: misura l'uso e non la spesa), è una previsione e non una misura, è a pagamento. Scrivi sempre il motivo.
Devono esserci fonti «fuori»: se non ne hai scartata nessuna, non hai cercato abbastanza.

## Passo 5 · Gli indicatori a famiglie
Un indicatore non è una fonte: è una FAMIGLIA di fonti che misurano la stessa grandezza con lo stesso METODO. L'indipendenza che conta è quella del metodo e della popolazione osservata. Regole:
- almeno 2 famiglie che decidono, con METODI DIVERSI (esempio: una di transazioni, una di documenti depositati);
- una famiglia che decide contiene almeno 2 fonti con esito «entra», di cui almeno una letta in originale;
- una fonte sta in una sola famiglia che decide;
- le fonti «conferma» stanno in una famiglia a parte, che non decide;
- per ogni famiglia scrivi «se ha ragione A vedremo…» e «se ha ragione B vedremo…», con una soglia osservabile (esempio: «ferma o in calo per due mesi di fila»);
- dove puoi, costruisci un aggregato (esempio: la somma dei ricavi di più fornitori) invece di appoggiarti a un bilancio solo.
Regola finale, da scrivere: la dinamica dice A o B solo se le famiglie che decidono concordano; se divergono resta in bilico e la divergenza si mostra.

FAMIGLIA CON UNA SOLA FONTE. Di solito vuol dire che la domanda o la famiglia sono costruite male: torna al passo 1 o ridefinisci la famiglia. Solo se, dopo un censimento onesto, la seconda fonte non esiste, la famiglia può decidere con una fonte sola, a tre condizioni scritte in "tutela" dentro la famiglia: {"popolazione": a chi si riferisce davvero quel dato (l'affermazione si ferma lì), "perche_una_sola": perché oggi nessun altro pubblica quella misura, "cercate": almeno 3 fonti candidate che hai aperto e scartato}. In quel caso la scheda porta "tetto_lettura": "pende verso" (la dinamica non potrà mai dire «probabile») e nei limiti scrivi che la ricerca della seconda fonte si ripete a ogni revisione mensile. Al massimo una famiglia sotto tutela.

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
{"chiave","dinamica","domanda_originale","verifica_decisa":{"esito":"aperta|quasi_decisa|decisa","dati":[{"testo","fonte":{"nome","url"}}],"perche","riformulazione": testo o null,"secondo_giro": testo se hai riformulato},"domanda","ipotesi":{"A":{"nome","tesi"},"B":{"nome","tesi"}},"grandezza","metodi_possibili":[...],"censimento":[{"fonte","url","lato":"compra|vende|mezzo|altro","metodo","cosa_misura","cadenza","interesse":"nessuno|basso|di_parte","copertura","area","letta":"originale|riportata","dipendenze","esito":"entra|conferma|fuori","motivo"}],"famiglie":[{"nome","metodo","fonti":[nomi come nel censimento],"se_A","se_B","decide":true|false,"tutela": oggetto o assente}],"tetto_lettura": "pende verso" o assente,"regola","non_distinguono":[...],"previsione_corta":{"testo","scadenza":"AAAA-MM-GG","fonte"},"contestazioni":[{"domanda","risposta"}],"limiti":[...],"ricerche":[...],"ricerche_europa_italia":[...]}
Campi in più (metodo v1.0): "stato": "decide" | "osservazione" | "chiusa"; "decise": [{"testo": la tesi già decisa scritta come fatto, "fonti": [{"nome","url"}] almeno 2, "data"}] quando la domanda originale è decisa o quasi; "cosa_sappiamo": {"testo": stima descrittiva di oggi con una forchetta di valori (es. «la spesa dell'1% più alto è tra 9.900 e 10.200 $ al mese da luglio»), "fonti": [...] anche quelle «conferma»}; "perche_osservazione" se stato = osservazione; nel censimento, per ogni fonte che entra in una famiglia che decide, "cadenza" e "prossima_uscita" (AAAA-MM-GG, anche stimata: scrivi «stimata» nel motivo).

Poi: `python3 chiave-ammissione.py <file>` e correggi finché non stampa OK. Non aggirare lo script cambiando etichette: se una regola non si può rispettare, scrivilo nei limiti e lascia l'errore.


## Passo 9 · Lo stato e la dinamica nuova
Scegli lo stato:
- **decide**: almeno due famiglie che decidono, con metodi diversi (o una sotto tutela, con tetto «pende verso»). La dinamica ha la bilancia.
- **osservazione**: oggi un solo metodo dà numeri. Niente bilancia: si mostra «cosa sappiamo» e si cerca il secondo metodo a ogni revisione mensile. I dati utili non si buttano: stanno in «cosa_sappiamo» e nelle prove.
- **chiusa**: la domanda è decisa e non resta una domanda più stretta che valga la pena. La dinamica mostra il fatto deciso, con le fonti.
Poi controlla con `python3 chiave-ammissione.py <scheda>` finché non stampa OK (o lascia l'errore e spiega nei limiti).
