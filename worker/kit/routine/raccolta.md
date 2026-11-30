<!-- Raccolta delle prove, metodo v1.0 (29/11/2026). La usano le routine aggiornamenti_ai e dinamiche. -->

RACCOLTA DELLE PROVE (metodo v1.0)

Perché esiste: finora le prove arrivavano solo dalle notizie del giorno. Così una dinamica poteva restare «in bilico» anche quando i dati che la decidono esistono (Jevons, 29/11: le prove raccolte erano 5, mentre i dati aggregati sulla spesa dicevano già da che parte stava la domanda). La raccolta ora ha tre parti: RIFONDAZIONE (una volta per dinamica), CALENDARIO (ogni giro), NOTIZIE (ogni giro).

## 1. RIFONDAZIONE (una volta per ogni dinamica)
Una dinamica va rifondata se non ha "scheda_v1". Al massimo 3 dinamiche per giro di aggiornamenti_ai, 4 per il giro del lunedì di dinamiche, finché TUTTE le dinamiche di tutte le chiavi hanno "scheda_v1" (dal 29/11/2026 l'obiettivo è completarle entro pochi giorni: il cruscotto «Il metodo, chiave per chiave» mostra quante mancano). Ordine: prima quelle che le pagine mostrano come «probabile» o «pende verso» (una lettura forte su prove deboli è il rischio più grande), poi le altre; tra pari, la chiave con il numero più basso. Jevons (t1) per prima.

Per ogni dinamica usa UN agente separato (strumento Agent) a cui passi: il testo di /tmp/routine/chiave-ammissione.md (se manca: worker/kit/routine/chiave-ammissione.md), lo script chiave-ammissione.py, la domanda e le due tesi attuali, le prove attuali con le fonti. L'agente lavora da solo con il budget della procedura e restituisce la SCHEDA che lo script accetta. Tu poi:
1. salvi la scheda: `python3 /tmp/rgdb.py set ai_schede <chiave>-<meccanismo> --file <scheda>`;
2. aggiorni la dinamica nel documento ai_tesi:
   - "scheda_v1": {"data": oggi, "stato": dalla scheda, "id": "<chiave>-<meccanismo>"};
   - "decise": le tesi già decise dai dati, come fatti con le loro fonti (dalla scheda);
   - "cosa_sappiamo": dalla scheda;
   - "domanda": la domanda nuova; "ipotesi"[A,B]: "nome" e "tesi" nuovi; "partenza": 50 se la scheda non dà una base migliore (se la dà, scrivi perché nel registro);
   - "calendario": per ogni fonte che entra in una famiglia che decide {"famiglia", "fonte", "url", "cadenza", "prossima_uscita", "ultima_lettura": null};
   - "tetto_lettura": se la scheda lo prevede;
   - PROVE VECCHIE: per ognuna chiediti se riguarda la stessa popolazione e lo stesso periodo della domanda nuova. Se no, spostala in "fuori_domanda" (stessa forma, più "perche": una riga): non conta più, non si cancella. Se sì, resta, con la sua "famiglia".
   - PROVE NUOVE: per ogni fonte del calendario apri l'ultima edizione e scrivi una prova (scheda completa, "famiglia" = il metodo della fonte). Tutte le prove nuove vanno ai tre giudici (`python3 /tmp/rgdb.py ia-giudici <file>`, pesi.md 1-ter) e poi al calcolo (`python3 /tmp/routine/pesi.py ... --scrivi`).
3. Nello storico dei pesi la riga di questo passaggio ha "causa": "rifondazione". Nel registro una voce (tipo «metodo», titolo «Rifondazione: <meccanismo>») con: stato, domanda vecchia → nuova, tesi decise, famiglie e fonti del calendario, prove spostate fuori domanda, lettura vecchia → nuova.

Stato «chiusa»: la dinamica non ha più bilancia; resta visibile con le tesi decise e le fonti. Stato «osservazione»: nessuna bilancia, si mostra "cosa_sappiamo"; ogni prima domenica del mese si cerca di nuovo il secondo metodo.

## 2. CALENDARIO (ogni giro, dopo la rifondazione)
Per ogni dinamica con "calendario": per ogni fonte con "prossima_uscita" uguale o precedente a oggi, apri la fonte.
- È uscita un'edizione nuova: scrivi la prova (la lettura più recente sostituisce quella vecchia della stessa origine: lo fa lo script), giudici, calcolo. Aggiorna "ultima_lettura" (oggi) e "prossima_uscita" (data annunciata o stimata dalla cadenza).
- Non è ancora uscita: sposta "prossima_uscita" di 3 giorni e scrivilo nel resoconto. Dopo 3 rinvii, segnala la fonte come «in ritardo» nel resoconto.
Nel resoconto: per ogni fonte del calendario controllata, «letta: prova nuova» oppure «non ancora uscita».

## 3. NOTIZIE (ogni giro, come prima, con un filtro in più)
Un fatto dalle notizie entra come prova solo se riguarda la stessa popolazione e lo stesso periodo della domanda della dinamica. Altrimenti va nel contesto della chiave (filone, breve), non nella bilancia. Ogni prova ha la sua "famiglia".

## 4. GIUDIZIO DEGLI ARRETRATI (dal 29/11/2026, ogni giro finché ce ne sono)
Le prove entrate prima del metodo v1.0 non sono passate dai tre giudici. A ogni giro, dopo la rifondazione: prendi fino a 18 prove senza giudizio (le dinamiche con "calcolo.giudici.prove_giudicate" più basso rispetto alle prove che hanno, prima quelle che le pagine mostrano come «probabile» o «pende verso»), mandale ai giudici a blocchi (`python3 /tmp/rgdb.py ia-giudici <file>`, pesi.md 1-ter), ricalcola con pesi.py. Nello storico dei pesi questa riga ha "causa": "giudici arretrati" (la striscia della pagina non la conta come fatto nuovo). Nel resoconto: quante prove giudicate, quante entrate, quante restano.

## 5. PRIORITÀ DI RACCOLTA (dal 29/11/2026, finché il cruscotto non è in ordine)
Quando scegli dove cercare (rifondazione, calendario, notizie), dai precedenza, in quest'ordine:
1. le dinamiche con «prove insufficienti» o senza nessuna famiglia (oggi t8 Polanyi, gli agenti nel lavoro esperto, e t6 leggi esistenti): cerca dati misurati su compiti esperti svolti da agenti (studi controllati, dati di piattaforme, trimestrali che li quantificano);
2. le dinamiche senza fonti primarie: cerca il documento originale (comunicato, deposito, rapporto, dataset), non l'articolo che lo riprende;
3. le dinamiche con una sola famiglia: cerca il secondo metodo (es. un sondaggio accanto ai dati di piattaforma);
4. Europa e Italia: per ogni chiave, se esiste un dato europeo o italiano sulla stessa domanda (Eurostat, Commissione UE, BCE, Banca d'Italia, Istat, Osservatori del Politecnico di Milano, AGID), mettilo nel calendario. I clienti di Francesco sono lì.

## 6. RAPPORTI E ANALISTI (dal 30/11/2026)
Le notizie dicono cosa è successo ieri; i rapporti dicono dove va l'IA nei mercati e nelle aziende. Vanno letti e usati quanto le notizie.
- Il lettore ha un gruppo nuovo «Rapporti e analisti» (laboratori: Anthropic Economic Index, OpenAI, Microsoft Work Trend Index; consulenze: McKinsey, BCG, Bain, Deloitte, PwC, EY, KPMG, Accenture, Capgemini; analisti: Gartner, IDC, Forrester; fondi: Menlo, a16z, Sequoia, Bessemer, ICONIQ; indici: Stanford AI Index, Ramp AI Index, MIT; statistiche ufficiali: Census, Eurostat, OCSE, banche centrali; Italia: Osservatori del Politecnico di Milano, Anitec-Assinform, TEHA, Istat, Banca d'Italia) e un gruppo «IA nelle aziende» (casi, trimestrali, aziende italiane, Corriere, Repubblica).
- A ogni giro: guarda i titoli nuovi di questi due gruppi PRIMA delle testate. Un rapporto nuovo che tocca una chiave si legge (la parte pubblica: comunicato, sintesi, grafici) e se ne estraggono i numeri con la loro popolazione e periodo.
- Ogni rapporto annuale o periodico che tocca una chiave va nel calendario della chiave con il mese di uscita atteso (es. McKinsey State of AI, Stanford AI Index, Menlo State of Enterprise AI, Anthropic Economic Index, Microsoft Work Trend Index, Osservatorio IA del Politecnico).
- Non limitarti a questa lista: se un rapporto citato da altri è rilevante, cercalo alla fonte e aggiungilo al calendario, e scrivi nel resoconto «fonte nuova: …» così Francesco la vede.
- I rapporti delle società di consulenza e dei fondi hanno un interesse (vendere servizi o difendere investimenti): riportalo nel limite della prova. I rapporti a pagamento si usano solo per la parte pubblica.
## 7. REGISTRO DEI NUMERI (dal 30/11/2026)
Ogni numero nuovo va nel registro (`registro.md`) con periodo, popolazione, tipo e copertura, PRIMA di entrare in una lettura. Per ogni misura cerca la fonte con la copertura più alta, non solo le fonti che hai già: il numero delle fonti conta meno della loro rappresentatività.
