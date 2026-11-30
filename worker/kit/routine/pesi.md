<!-- Metodo dei pesi A/B delle dinamiche. Lo usano le routine; la griglia NON si mostra nelle pagine (lì c'è solo la spiegazione del metodo in parole, sezione «Come pesiamo le prove»). -->

METODO DEI PESI (valutazione basata su modello)

Idea: tu valuti ogni singola prova con una griglia fissa; il peso finale lo calcola lo script `python3 /tmp/routine/pesi.py`. Non scegli mai il peso a occhio.

1. SCHEDA DI OGNI PROVA (campi dentro la prova, oltre a testo, val, fonte):
   - "tipo": "misurato" (un numero pubblicato da una fonte che hai aperto) | "calcolo" (un nostro conto su dati misurati) | "inferito" (un nostro ragionamento).
   - "livello": "primaria" (bilanci, documenti ufficiali, statistiche, dati dell'autore) | "testata" (agenzia o giornale principale che riporta) | "secondaria" (blog, aggregatori, riprese).
   - "data": AAAA-MM-GG (o AAAA-MM) del dato, non dell'articolo che lo riprende.
   - "origine": chi ha prodotto il dato in origine (es. «alphabet», «genpact»). Due prove con la stessa origine sulla stessa ipotesi contano una volta sola (la più forte); su ipotesi opposte contano tutte e due. Due articoli sullo stesso fatto (es. lo stesso calo di Borsa) hanno la stessa origine: scrivi l'origine del FATTO, non della testata.
   - "famiglia" (dal metodo v1.0, 29/11/2026): il METODO con cui la fonte misura, una sola parola fra: "transazioni" (pagamenti e spese reali, es. Ramp), "documenti_depositati" (bilanci, prospetti, documenti SEC e simili), "sondaggio" (indagini tra aziende o persone, es. Gartner, Menlo), "statistica_pubblica" (Eurostat, Istat, uffici statistici), "piattaforma" (dati di un servizio sul proprio traffico, es. OpenRouter, GitHub), "ricerca" (studi, benchmark, articoli scientifici), "stampa" (fatto riportato da giornali senza un dato misurato dietro), "altro". Le prove della stessa famiglia valgono insieme UN contributo (la loro media): dieci bilanci non valgono dieci volte. La famiglia non è parte della scheda congelata: se manca, aggiungila (non serve una voce in "revisioni").
   - "diag" (diagnosticità): quanto la prova è più probabile se è vera l'ipotesi in cui la metti che se è vera l'altra. Solo 1, 1.5, 2, 3, 5:
       1 = probabile uguale con tutte e due (allora non è una prova: va in "neutro");
       1.5 = un po' più probabile; 2 = chiaramente più probabile; 3 = difficile da spiegare con l'altra; 5 = quasi impossibile con l'altra (rarissimo).
   - "forza": il punto di forza della prova, max 15 parole (es. «dato di bilancio certificato, trimestre più recente»).
   - "debolezza": il limite principale, max 15 parole (es. «include infrastruttura, non solo uso»). Obbligatoria: ogni prova ne ha una.
   - "ragionamento": perché quel valore di diag, max 25 parole, tenendo conto di forza e debolezza.
   La debolezza deve abbassare il diag quando tocca il punto che la prova dovrebbe dimostrare (es. un ricavo che misura anche altro: 2, non 3).
   - SCHEDA CONGELATA: la scheda si compila UNA volta, quando la prova entra. Ai giri successivi non si ritocca. Si cambia solo per un errore vero (data sbagliata, origine sbagliata, fonte che ha corretto il dato) e allora aggiungi alla prova "revisioni": [{"data":"<oggi>","prima":{i campi cambiati con il valore vecchio},"motivo":"max 20 parole"}]. Senza questa voce lo script si ferma con ERRORE. Mai rivedere una scheda per far tornare un peso.

1-ter. GIUDIZIO ALLA CIECA, METODO v1.0 (dal 29/11/2026, obbligatorio per ogni prova NUOVA; le prove vecchie ci passano con il GIUDIZIO DEGLI ARRETRATI di raccolta.md, sezione 4). Tu PROPONI le prove; il peso lo danno tre giudici esterni (GPT, Gemini, Claude Opus) che non sanno niente della partita.
   - Prepara un file {"prove":[{"id","testo","val","fonte","data","a","b"}]} con TUTTE le prove nuove del giro: "a" e "b" = le "tesi" delle ipotesi A e B della dinamica. Niente lettere, nomi delle ipotesi, pesi, chiave, altre prove né un tuo giudizio. Poi `python3 /tmp/rgdb.py ia-giudici <file>`: il Worker chiede a ogni giudice due volte, con l'ordine delle tesi invertito, e risponde per ogni prova {"id","esito":"entra|fuori|in_attesa","verso":"A|B|nessuna","diag","concordi","giudici":[…]}.
   - REGOLA (la applica il Worker): un giudice conta solo se dà lo stesso verso nei due ordini; la prova entra se almeno due giudici concordano e nessuno dice il verso opposto; "diag" = il più basso tra i concordi.
   - "entra": metti la prova nell'ipotesi del "verso" dei giudici (anche se tu l'avevi proposta per l'altra), con "diag" = quello dei giudici, e riporta nella prova "giudizio": {"metodo":"v1.0","esito":"entra","verso","diag","concordi"}. "fuori": la prova non conta; va in "neutro" con il motivo e in una voce del registro (tipo «scarto»). "in_attesa": un giudice non ha risposto; la prova non entra ora, la riproponi al giro dopo e lo scrivi nel resoconto.
   - Il giudizio non si rifà per farlo tornare. Niente giudice di riserva: se il Worker non risponde, le prove nuove aspettano il giro dopo.
   - Lo script controlla: una prova nuova senza "giudizio" v1.0, con un verso diverso dall'ipotesi o con un diag più alto di quello dei giudici dà ERRORE. Le prove entrate prima del 29/11 con "cieco" e "diag_primo" restano valide.

1-bis. ARCHIVIO. Ogni ipotesi mostra al massimo 3 prove in "prove" (le più forti e recenti). Le altre NON si cancellano: si spostano in "archivio" (stessa forma, scheda compresa) e continuano a contare nel conto, con il peso che cala col tempo. Si toglie una prova solo se è sbagliata o smentita, e lo dici nel resoconto.

2. DOVE VA OGNI PROVA. Una prova sta nell'ipotesi che rende più probabile. Le obiezioni del revisore che poggiano su un dato diventano prove (di solito "calcolo") nell'ipotesi che favoriscono; in "neutro" restano solo i fatti con diag 1.

3. CALCOLO (lo fa lo script, metodo v1.0):
   - PARTENZA: il campo "partenza" della dinamica (percentuale di A prima delle prove, default 50). Se lo cambi, scrivi perché nel registro.
   - UNA FONTE, UN VOTO: la stessa origine conta una volta sola nella dinamica, con la sua lettura più recente (anche se ha prove su A e su B).
   - contributo di una prova = ln(diag) × tipo (1 · 0,7 · 0,4) × livello (1 · 0,8 · 0,6) × età (si dimezza ogni 6 mesi); + per A, − per B. Ogni FAMIGLIA dà la media delle sue prove. Partenza + somma delle famiglie → percentuale di A (funzione logistica, arrotondata a 5, fra 5 e 95).
   - TETTI della lettura: nessuna famiglia che spinge → «prove insufficienti»; famiglie che spingono in versi opposti → «in bilico» (il disaccordo si mostra); una sola famiglia → al massimo «pende verso».
   - FORCHETTA e AVANTI: 4.000 ricalcoli spostando ogni diag di un gradino in su o in giù (1/4 ciascuno); forchetta = 10°-90° percentile di A; avanti = su 100 ricalcoli, quante volte A resta sopra il 50%.
   - GIUDICE DI PARTE: spinte delle famiglie di chi è in testa divise per 1,5, quelle dell'altra moltiplicate per 1,5. SENZA LA PRINCIPALE: la stima togliendo la famiglia che pesa di più.
   - LETTURA: «probabile» se A (o B) resta avanti in almeno 90 ricalcoli su 100, la stima è almeno 60, regge al giudice di parte e senza la famiglia principale, e ci sono almeno due famiglie d'accordo; «molto probabile» se 99 su 100 e almeno 80; «pende verso» se avanti in almeno 80 su 100; altrimenti «in bilico».
   - SOLIDITÀ (separata dalla bilancia): alta = almeno 3 famiglie, 8 origini, metà primarie, forchetta entro 20 punti; media = almeno 2 famiglie, 5 origini, forchetta entro 30; altrimenti bassa.
   - La percentuale NON è una probabilità dell'esito: nelle pagine si mostra la bilancia a parole. Ogni giro ricalcola da capo su tutte le prove (mostrate e in archivio) con le schede congelate.

3-bis. MIGRAZIONE AL METODO v1.0 (una volta sola, su TUTTE le chiavi e TUTTE le loro dinamiche nello stesso giro, anche quelle senza notizie del giorno; al primo giro dopo il 29/11/2026; si riconosce perché il "calcolo" della dinamica non ha "metodo": "v1.0"). Per ogni dinamica di ogni chiave: (a) aggiungi "famiglia" a tutte le prove (anche in archivio) secondo il punto 1; (b) salva peso e lettura vecchi; (c) lancia lo script con --scrivi; (d) scrivi UNA voce nel registro (tipo «metodo», titolo «Passaggio al metodo v1.0») con, per ogni dinamica, «lettura vecchia → lettura nuova» e il motivo principale (famiglie in disaccordo, una sola famiglia, stessa origine contata una volta…). Nello storico dei pesi questo spostamento ha causa «regola cambiata», non «fatto nuovo»: aggiungi alla riga nuova di "storico_pesi" "causa": "metodo v1.0". Riscrivi "peso_perche" in parole sulla bilancia nuova.

4. USO:
   - Scrivi le dinamiche della chiave in un file JSON (/tmp/pesi_<id>.json), lancia `python3 /tmp/routine/pesi.py /tmp/pesi_<id>.json` (il file deve contenere anche il "calcolo" salvato dal giro precedente: serve a controllare le schede congelate): se dice ERRORE completa le schede; poi `--scrivi`, che aggiorna "peso" di A e B e aggiunge "calcolo" (punteggio e contributi, per verifica) e scrive nella dinamica "forchetta", "lettura" e "solidita" (non si scrivono a mano).
   - Rileggi i contributi: se il peso ti sembra sbagliato, NON cambiarlo a mano e non ritoccare le schede. Se manca una prova, cercala e aggiungila; se una scheda è davvero sbagliata, correggila con la voce in "revisioni".
   - STORICO: con --scrivi, quando il peso cambia lo script aggiunge una riga a "storico_pesi" ({quando, da, a, prova, ipotesi, stato: nuova|uscita|invecchiata|rivista}). Non modificarlo a mano. La pagina mostra l'ultimo spostamento.
   - "peso_perche" (una riga, max 20 parole, in parole semplici, senza numeri della griglia) racconta i contributi più grandi: es. «Due bilanci sostengono A; l'obiezione sui prezzi frena».
   - Pareggio (50): "peso_perche" comincia con «Pareggio:» e dice il dato che lo romperebbe.

STORICO PULITO (dal 30/11/2026)
- Lo storico dei pesi non si cancella e non si tronca mai: è la memoria di ogni dinamica. Anche dopo una rifondazione le righe vecchie restano; la pagina conta come «fatti» solo quelle dopo l'ultima riga con causa «rifondazione».
- Una prova entra nel calcolo (e quindi nello storico) solo quando il giudizio dei tre giudici è completo e stabile. Se il giudizio è instabile, la prova resta "in_attesa" fuori dal calcolo: non si fa entrare per poi toglierla (il 29/11 Ramp è entrata alle 18:26 ed è uscita alle 18:30: due righe di rumore).
- Una dinamica con una sola origine di prove si mostra come «primo indizio»: non scrivere in "peso_perche" che la dinamica «pende» o è «probabile»; scrivi cosa dice l'unica fonte e quale seconda fonte manca.
