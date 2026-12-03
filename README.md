# K9 Didactic Studio v1.6.1 — Laboratorio AI universale e PDF compatti

## v1.6.1 — Laboratorio AI universale e PDF compatti
- Scelta ChatGPT, Claude, Gemini o altra AI, con istruzioni indipendenti dal servizio e invio esclusivamente manuale. Importazione da file JSON oppure testo incollato (anche un singolo blocco Markdown JSON).
- Copia/scarica riutilizza una richiesta identica ancora non consumata; le richieste pendenti si possono chiudere. La chiusura non elimina domande e impedisce ulteriori importazioni con quel codice.
- PDF: nome evidenziato, codice prova mostrato una sola volta, codice corsista separato; campi AcroForm invariati e correzione compatibile con schede precedenti.
- Ricerca nominativi, reset dei filtri al cambio progetto, quote e profili indipendenti, aggiornamento copertura dopo revisione. Limite backup singolo allineato al limite globale (200 MiB).
- Nessuna API, OCR, nuova dipendenza o modifica al workflow. La verifica semantica resta compito del docente. Non inviare dispense o dati riservati a servizi esterni senza autorizzazione.
- La pagina corrente della banca domande (fino a dieci quesiti) può essere esportata come istruzioni per una seconda revisione AI, senza includere i dati dei corsisti. Nessuna approvazione automatica.

- Test locali: 135 test unitari/statici, inclusi 2 controlli del layout simulato (nessun PDF reale prodotto dai test di simulazione); 13 scenari Playwright predisposti. Build e collaudo browser da eseguire su GitHub Actions: npm non risolve il dominio e Chromium blocca localhost.


Aggiornamento cumulativo per v1.5.0 (base e6d542d). Caricare tutti i file dello ZIP in un unico commit. Esportare prima un backup. Non modificare workflow, CSP, icone, PWA o dipendenze.

## Procedura per le schede nominative

1. Aprire progetto → Quiz ed esami → Generazione multipla ZIP → Registro corsisti.
2. Inserire un nome e cognome per riga e premere Aggiungi al registro. Ogni corsista riceve un codice K9-C seguito da 32 caratteri esadecimali (UUID). I primi dieci nuovi nominativi vengono selezionati automaticamente. È possibile selezionare altri nominativi oppure riutilizzare esplicitamente le identità di un altro progetto, preservando il codice. Il registro è locale al progetto; persone omonime non vengono fuse automaticamente. La rinomina non modifica il codice o le prove già create. La disattivazione preserva lo storico.
3. Configurare numero quesiti, filtri, quote e soglia; Genera schede ZIP produce una scheda per selezionato (massimo 10 per lotto). Il numero è automatico. Se nessuno è selezionato, la generazione libera precedente resta disponibile.
4. Nei PDF nominativi nome, codice corsista e codice prova sono campi di sola lettura; i campi risposta restano compilabili. Il codice prova è diverso per ogni scheda. I PDF nelle cartelle schede e soluzioni-docente hanno nomi contenenti nome, codice corsista e codice prova. Distribuire solo schede. L'importazione confronta codice prova e codice corsista e conserva il nominativo registrato; i campi di sola lettura non sono una firma digitale né una protezione crittografica contro la manomissione.
5. Archivio → Storico corsisti mostra conteggi e media; il nome apre la ricerca per codice. Correzione singola e multipla restano attive. I PDF e le prove precedenti senza codice corsista rimangono compatibili, ma non vengono associati automaticamente a un nominativo omonimo.

## Correttivi e altre migliorie

- Registro di unicità delle schede, indipendente dall'archivio: conservato nei backup; migrazione delle prove ancora presenti. Anche dopo eliminazione della prova il generatore non ripete la firma visibile. Ambito: progetto corrente, fino a 20.000 firme o 20 MiB; al limite il salvataggio viene bloccato. Non è possibile recuperare firme di prove eliminate prima della migrazione, né coordinare copie indipendenti dello stesso progetto. La generazione tenta prima contenuti diversi, poi ordine, poi alternative. Le quote vengono controllate tenendo conto delle famiglie concettuali condivise.
- Revisione del progetto verificata nella stessa transazione IndexedDB per evitare sovrascritture concorrenti tra finestre v1.6.0. In caso di conflitto esportare il lavoro locale e riaprire il progetto aggiornato. Salvataggio delle risposte prima dell'apertura di un'altra prova; impostazione autosalvataggio conservata sul dispositivo. Chiudere tutte le finestre delle versioni precedenti prima di aggiornare.
- Backup globale da Progetti: include tutti i progetti, PDF originali, registri, richieste, prove, firme, configurazione salvata per progetto. Limite 200 MiB; il ripristino verifica tutti i PDF e crea copie in una singola transazione senza sovrascrivere. Le preferenze del browser (autosalvataggio e riapertura) sono locali al dispositivo. Il backup singolo resta disponibile. Conservare i backup in luogo riservato: contengono nominativi, domande e valutazioni.
- SHA-256 già presente nelle esportazioni banca: se corrisponde al PDF attuale si accettano anche file sorgente rinominati. Le banche storiche prive di impronta richiedono ancora il nome originale. Non equivale a verifica semantica delle risposte.
- Laboratorio: conteggio per dispensa, selezione di quella con meno quesiti e testo utile, elenco richieste pendenti e scaricamento delle istruzioni per la quantità residua (solo se il piano coincide). I conteggi non certificano la copertura semantica. Scambio ChatGPT rimane manuale, senza API.
- Quiz: tre profili rapidi e una configurazione personalizzata memorizzabile per progetto. Quote facili/medie/difficili, filtri e soglia modificabili; profili non garantiscono equivalenza psicometrica. I limiti esistenti dell'archivio (100 prove, 3.000 quesiti e 15 MiB) rimangono; nuovi loghi vengono ridimensionati a 192 px e il logo predefinito viene riutilizzato in memoria nel lotto. Non vengono ricompressi i loghi storici.
- Richiesta di conservazione persistente al browser, quando disponibile; non sostituisce un backup. Nessuna nuova dipendenza, nessun servizio a pagamento. Nessun timer.

## Verifiche

Eseguire `npm test` (123 test) e, su GitHub Actions, `npm run test:browser` (12 scenari). Il nuovo scenario verifica PDF nominativi, campi, correzione multipla, registro e backup globale. Il collaudo browser e il build completo non sono stati eseguiti localmente perché npm non dispone delle dipendenze e Chromium blocca la navigazione locale. Verificare su smartphone anche il rendering dei PDF e i campi AcroForm con lettore compatibile.

---

## Note storiche v1.5.0


Aggiornamento cumulativo per la v1.4.2 (commit base `9ee2f8e`). Nessun cambio a IndexedDB, workflow GitHub Pages, CSP, PWA, dipendenze o icone. Prima di caricare, esportare un backup. Non caricare singoli blocchi in commit separati: applicare tutti i file con un solo commit.

- Percorso guidato in sei fasi mantenuto; accesso rapido alle aree richiudibile. Riapertura ultimo progetto e sezione, disattivabile nelle impostazioni progetto.
- Generazione ChatGPT: richiesta e consumo cumulativo salvati in IndexedDB e backup, anche al ripristino con nuovo ID. I pacchetti con codice generati prima della 1.5.0 vanno rigenerati, perché non esiste un registro del consumo storico. I pacchetti senza codice restano importabili come bozze, con avviso di parametri non verificati. Quote facili/medie/difficili opzionali, somma 100%, arrotondamento a somma esatta, meno domande se la fonte è insufficiente.
- Le anomalie producono sia un report descrittivo sia un pacchetto da correggere e reimportare; i duplicati sono esclusi dal pacchetto di recupero. Il limite è il residuo della richiesta originaria. Una citazione trovata non dimostra la correttezza semantica. I richiami lessicali a varianti della stessa pagina sono suggerimenti, non eliminazioni automatiche.
- Banca JSON reimportabile come bozze, con riassegnazione per pagina originale, validazione delle citazioni e rimozione duplicati testuali. I nuovi export contengono SHA-256 del PDF; per gli export storici si controllano nome del PDF e citazioni. Filtro combinato stato, dispensa, testo, difficoltà e tipo. La modifica aperta di una domanda va salvata o annullata prima di lasciare la revisione.
- Prove singole e multiple distinte rispetto alle prove ancora archiviate nello stesso progetto. I lotti hanno per impostazione iniziale un profilo comune di difficoltà, dispensa e tipo; quote percentuali opzionali. Il profilo viene selezionato da un insieme ammissibile, non è una misura psicometrica della difficoltà. Se il profilo non consente altre combinazioni, ridurre il lotto, ampliare la banca oppure disattivare l'equivalenza. Non esiste garanzia di unicità tra progetti diversi o dopo eliminazione delle prove storiche. La generazione non crea un lotto parziale in caso di insufficienza.
- Esportazione ZIP dispense (fino a 100 MiB), ricerca dispensa, indice PDF anche annidato. Importazione di più PDF compilati (fino a 100): i validi sono corretti e salvati, i non elaborabili sono riportati in un file JSON. Il PDF deve mantenere i campi AcroForm originali. Il nominativo della nuova prova è distinto da quello della prova aperta.
- Archivio con stato esportazione registrato, filtri per esito, CSV dei risultati. Esportazione registrata non significa consegna al corsista, e per i PDF esportati prima della 1.5.0 la data non è nota. I limiti di 100 prove, 3000 quesiti e 15 MiB per archivio restano invariati. Stima spazio browser, limite di backup export/import coerente a 100 MiB. Conservare periodicamente backup esterni.
- Ottimizzazioni: normalizzazione del testo delle pagine una sola volta per validazione della banca; caricamento sorgente una sola volta per ZIP dispense; statistiche archivio memorizzate per riferimento; eliminata una normalizzazione ridondante durante il salvataggio delle prove.

**Verifica locale:** `npm test` (113 test), controllo sintassi JavaScript. Il registro npm non era raggiungibile (EAI_AGAIN): build con dipendenze e test Playwright non eseguiti localmente. I test browser precedenti sono stati adeguati alla riapertura automatica e al menu secondario, con scenario aggiuntivo per il registro richieste. Attendere la spunta verde di GitHub Actions prima di utilizzare la nuova versione per prove reali.

---

# Aggiornamento 1.4.2 – Schede multiple sempre distinte

Per la v1.4.1 già installata. La generazione multipla ZIP confronta il contenuto visibile delle nuove schede con tutte le prove presenti nell’archivio del progetto e con le altre schede del lotto. Il nome e il codice non contano come differenza. L’algoritmo privilegia quesiti meno utilizzati e insiemi di domande nuovi; quando sono esauriti, usa ordini nuovi, e solo in ultima istanza permuta le alternative (Vero/Falso resta fisso). I filtri, la regola di una domanda per famiglia e le chiavi di correzione sono rispettati. Nessun limite arbitrario di tentativi casuali. Se non esistono abbastanza combinazioni, l’intero lotto è rifiutato prima di creare PDF o salvare prove. La ristampa delle prove esistenti non è modificata. Il controllo riguarda il progetto corrente e le prove conservate nel suo archivio; non copre schede eliminate o altri progetti/dispositivi. Nessun nuovo schema dati. Prima dell’aggiornamento esportare un backup. Non modificare pages.yml.

---

# Aggiornamento 1.4.1 – Percorso didattico guidato

Pacchetto cumulativo per la repository 1.3.3: include tutte le modifiche della 1.4.0 non ancora installata. Non occorre caricare prima la 1.4.0.

## Procedura essenziale

1. **Progetto:** apri un progetto esistente o carica un PDF con le pagine desiderate. Controlla il titolo. Il pulsante di avanzamento salva le modifiche valide prima di passare alla fase successiva.
2. **Dispense:** controlla gli intervalli e modifica titoli o suddivisione. La visualizzazione è paginata a sei dispense; gli indici e le pagine fisiche non cambiano. Se esiste già una banca, usa Modifica dispense, poi Applica o Annulla. Il percorso segnala piani incompleti e modifiche non applicate.
3. **Generazione:** scegli il materiale e i parametri, scarica o copia le istruzioni, apri ChatGPT e invia manualmente le istruzioni e il PDF autorizzato. Importa il JSON ricevuto. Non vengono inviati documenti in automatico. I pacchetti nuovi hanno un identificativo che consente il controllo dei parametri richiesti. Le domande valide entrano come bozze; le anomalie possono essere esportate.
4. **Revisione:** cerca, controlla, modifica e approva le domande. La verifica della fonte offre un ritorno diretto alla banca. Il percorso non approva automaticamente: per proseguire occorre almeno una domanda approvata. Il pulsante di avanzamento salva le modifiche valide.
5. **Quiz ed esami:** verifica il numero di famiglie disponibili, genera una prova, compila e correggi nell’app oppure esporta la scheda PDF e importa quella restituita. Le prove sono archiviate dalla generazione, anche se ancora da correggere. Nessun timer.
6. **Archivio:** consulta prove e statistiche, riapri una prova o esporta un report. Puoi tornare ai quiz in ogni momento.

Il percorso è consigliato, non un blocco rigido: i cinque pulsanti di area e il selettore consentono di raggiungere direttamente gli strumenti esistenti, comprese installazione e impostazioni. Il salvataggio rapido e il backup manuale rimangono disponibili. Non cambiano schema IndexedDB, workflow GitHub Pages, motore PDF, iconografia e CSP. Le spiegazioni richiudibili rimangono nelle dieci sottosezioni. L'avanzamento non sostituisce la verifica didattica delle fonti. I pacchetti legacy senza identificativo restano importabili, con indicazione esplicita che i parametri originali non sono verificabili.

### Installazione e collaudo

Esportare prima un backup. Applicare solo i file inclusi nello ZIP 1.4.1 nelle cartelle corrispondenti. Non sostituire `.github/workflows/pages.yml`. `npm test` e `node --check` sono stati eseguiti con Node 22. Il registro npm non era raggiungibile; l'accesso HTTP locale di Chromium è stato bloccato dall'ambiente. Il build completo, la suite browser e la prova PWA devono essere confermati su GitHub Actions. Il nuovo scenario browser è incluso, non dichiarato superato.

---

# K9 Academy · Didactic Studio — 1.4.0 LAB

Applicazione indipendente per la preparazione dei materiali didattici. Non modifica K9 Area Studio Corsisti o K9 Academy Esami. Nessuna API AI: ChatGPT è utilizzato separatamente tramite scambio manuale di file. Questa versione include tutto il contenuto della v1.0.0.

## Installazione GitHub Pages

1. Crea un repository nuovo `k9-didactic-studio` con ramo `main` (oppure usa quello della v1.0.0). Per GitHub Free usa un repository pubblico. Non inserire PDF, backup, istruzioni contenenti testo riservato o chiavi API nel repository.
2. Estrai lo ZIP e carica il contenuto nella radice, rispettando le cartelle. Verifica in particolare `.github/workflows/pages.yml`: se la cartella nascosta non viene caricata, crea il file con Add file → Create new file, scrivendo il percorso completo e incollando il contenuto corrispondente. Non eliminare file della v1.0.0.
3. Settings → Pages → Build and deployment → Source → GitHub Actions.
4. Actions → Test e pubblicazione GitHub Pages → Run workflow → main. Il workflow pubblica solo dopo installazione, test, build e test browser.
5. Se tutto è verde, apri il link del job deploy oppure Settings → Pages.

Documentazione ufficiale: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Primo collaudo con ChatGPT

1. Carica un PDF con testo selezionabile, preferibilmente 3–10 pagine, senza dati riservati. Controlla la suddivisione e salva il progetto.
2. In Generazione assistita da ChatGPT seleziona la dispensa, chiedi 10 domande miste e scarica le istruzioni TXT. Il TXT contiene gli identificativi, lo schema JSON e il testo estratto con numeri di pagina.
3. In ChatGPT allega il PDF originale e il TXT. Chiedi di seguire il TXT e restituire un file JSON conforme. Nessun collegamento automatico e nessuna chiave API.
4. Nell'app seleziona lo stesso progetto e importa il JSON ricevuto. Un pacchetto errato viene rifiutato integralmente, con indicazione della prima domanda non valida; chiedi a ChatGPT di correggerlo senza cambiare gli identificativi. Importazioni valide vengono aggiunte come bozze.
5. Verifica ogni domanda: pagina fisica, citazione, spiegazione, alternative e risposta. Approva o elimina. Per correggere una domanda non valida semanticamente, eliminala e richiedi una nuova versione. L'approvazione è manuale e reversibile.
6. Salva il progetto, ricarica la pagina, riaprilo e verifica lo stato. Esporta il backup completo, poi reimportalo: il ripristino crea un nuovo progetto con nuovo ID ma conserva le dispense, domande e approvazioni. Genera nuove istruzioni per il progetto ripristinato; i vecchi pacchetti sono legati all'ID precedente.
7. Esporta la banca JSON per uso esterno. Il formato banca non è un pacchetto AI e non può essere importato da solo in questa versione: per ripristino usa il backup completo.

## Controlli e limiti

- Scelta singola: 4 alternative, 1 corretta. Scelta multipla: 4 alternative, 2 o 3 corrette. Vero/falso: 2 alternative. Formulazioni positive e negative; livelli facile, medio, difficile. Famiglie concettuali registrate, non ancora usate per estrarre prove.
- 100 domande per pacchetto, 5000 per progetto e 25 MiB di banca. Controlli strutturali: identificativi, intervalli, pagina, riscontro testuale della citazione (normalizzazione Unicode/spazi), indici corretti, alternative e duplicati testuali normalizzati. Non equivalgono a verifica semantica o fattuale. Le formulazioni, la difficoltà e il rispetto del numero richiesto sono da verificare dal docente. Tutti gli import sono bozze, anche quando il JSON dichiara approvazione.
- Il piano delle dispense è bloccato in presenza di domande, per evitare riferimenti obsoleti. Per modificarlo, esporta prima un backup e svuota la banca.
- Elaborazione locale nel browser con PDF.js e pdf-lib. I PDF non vengono inviati al server dall'app. Nessun login o sincronizzazione: chi usa lo stesso profilo browser ha accesso ai progetti. IndexedDB può essere cancellato dal browser; backup e istruzioni non sono cifrati. Custodiscili localmente. Limiti sperimentali: 40 MiB e 600 pagine per PDF, 100 MiB per backup, 15 MiB per pacchetto domande. OCR e PDF cifrati non supportati. L'estrazione non garantisce di preservare firme digitali, segnalibri, moduli o metadati. Suddivisione da segnalibri di primo livello o blocchi di pagine, non AI semantica.
- Non ancora inclusi: riscrittura didattica delle dispense, modifica diretta dei quesiti, generatore quiz, correzione automatica, deduplicazione semantica automatica, importazione verso altre app. Nessuna API AI o Netlify/Supabase. GitHub e ChatGPT sono soggetti alle condizioni e ai limiti del piano.

## Sviluppo locale

Node 22: `npm install`, `npm test`, `npm run build`, `npm start`. Test browser: `npx playwright install chromium`, `npm run test:browser`.

## Verifiche

31 test unitari superati (28 precedenti + 3 nuovi). Sintassi JavaScript e corrispondenza degli ID statici dell'interfaccia verificati. Build completa e tre test browser con PDF reale devono essere verificati tramite GitHub Actions: non eseguiti localmente per assenza delle dipendenze npm. Il deploy non è stato eseguito in questo ambiente.

## v1.1.1 — PWA e identità grafica

Interfaccia blu reflex e rosso lava; icona K9 approvata. Il manifest e il service worker sono pubblicati sotto la stessa cartella GitHub Pages. Aprire online una prima volta e attendere la conferma di preparazione offline; poi installare tramite Chrome o Safari. Il build include il motore PDF e le sue risorse nel cache offline. ChatGPT continua a richiedere un passaggio esterno e una connessione. I dati IndexedDB non sono modificati; esportare comunque un backup prima di aggiornare. L'aggiornamento non forza il riavvio delle schede aperte: salvare, chiudere tutte le finestre e riaprire. La disponibilità offline dipende dalla conservazione del cache da parte del browser.

Per indici composti prevalentemente da voci Slide/Diapositiva, la nuova importazione suggerisce blocchi da quattro pagine; il pulsante Usa indice PDF conserva l’opzione originale. Unisci ↓ accorpa dispense consecutive, solo se la banca è vuota. Nessuna modifica automatica ai progetti salvati. Non è analisi semantica.

## v1.1.2 — Menu a tendina

Tutte le sezioni funzionali sono richiudibili e una sola resta aperta. Il selettore rapido resta visibile durante lo scorrimento. «Chiudi» richiude tutto; le intestazioni continuano a mostrare i contatori e lo stato del progetto. Le modifiche non salvate rimangono in memoria quando si passa da una sezione all’altra; per conservarle dopo la chiusura dell’app occorre ancora usare Salva progetto. Aprire un progetto porta alla sezione Progetto didattico; importare domande apre la banca; Verifica pagina apre il documento originale. Nessuna modifica al database, ai formati, al motore didattico o al workflow Ubuntu 24.04.

Test unitari: 31/31. I test browser GitHub sono aggiornati per la navigazione a tendina, con un nuovo scenario mobile. Il collaudo completo del build con le dipendenze PDF e Playwright npm resta demandato a GitHub Actions.

Controllo sullo ZIP GitHub ricevuto: sei file da sostituire; tutti gli altri file applicativi e il workflow sono identici. Verificati 31 test unitari, sintassi JavaScript, ID univoci e corrispondenza delle nove sezioni con il selettore. Il tentativo di collaudo Chromium locale è stato bloccato dalla politica di navigazione dell’ambiente (ERR_BLOCKED_BY_ADMINISTRATOR); i quattro scenari browser devono quindi essere eseguiti su GitHub Actions.


## Versione 1.2.0 — Laboratorio avanzato e prove

- **Intero documento**: nel Laboratorio ChatGPT scegli l’ambito Intero documento. Esporta il TXT, invia anche il PDF originale e importa il JSON ricevuto. Il pacchetto v2 (format `k9-didactic-document-questions-v1`) include una fotografia degli ID/intervalli delle dispense, e ogni domanda ha `moduleId`. I vecchi pacchetti v1 per singola dispensa rimangono supportati. Massimo 100 quesiti per importazione e 5000 per progetto; ripeti la generazione per ampliare la banca. Le istruzioni per documento intero sono limitate a 1.000.000 caratteri; in caso di superamento usa le singole dispense. Nessuna chiamata API.
- **Piano tematico**: prima di popolare la banca, esporta le istruzioni nella sezione Dispense e importa il piano JSON restituito da ChatGPT. L’app controlla tutti gli intervalli e la copertura; la coerenza didattica è da verificare. Se la banca è già popolata il piano resta bloccato per non perdere riferimenti; puoi creare un altro progetto dallo stesso PDF. Il PDF estratto non è riscritto.
- **Banca domande**: modifica testo, alternative, soluzioni, formulazione, difficoltà, famiglia, pagina, citazione e spiegazione; tipo e dispensa restano invariati. Ogni modifica torna in bozza. Seleziona le bozze verificate anche su pagine diverse e approvale con conferma; esportazione CSV con neutralizzazione delle formule.
- **Quiz ed esami**: seleziona numero (1–100), dispensa, tipo e difficoltà. Solo domande approvate, massimo una per famiglia concettuale (confronto normalizzato delle etichette), alternative mescolate salvo Vero/Falso. La prova conserva una copia delle domande al momento della generazione. Quadretti: punteggio intero solo se tutte e sole le risposte corrette sono selezionate. Omissioni errate; tutte le domande hanno uguale peso, nessuna penalità extra. Report a fine prova con errori, spiegazioni e fonte.
- **PDF**: scheda A4 non compilabile digitalmente (stampabile), soluzioni separate, report degli errori. Font PDF standard: alcuni caratteri non supportati (es. emoji) vengono sostituiti con `?`. Prove temporanee: scarica i PDF prima di cambiare progetto o chiudere. Non ancora archivio esami, timer o soglia di idoneità.
- **Autosave**: opzione facoltativa disattivata all’avvio, salva il progetto valido dopo circa un secondo dall’ultima modifica; il pulsante manuale resta disponibile. Attendi lo stato Salvato prima di uscire. Nessuna migrazione di IndexedDB.

Collaudo locale: 44 test unitari. Test browser GitHub: mantenuti i quattro precedenti (incluso `expect.poll` per CSP), aggiunto un quinto test per piano tematico, generazione su tutto il PDF, revisione, quiz, esportazione PDF e autosave. L’esecuzione completa dei test browser e la compilazione con le dipendenze npm vanno verificate su GitHub Actions. Mantieni `pages.yml` con Ubuntu 24.04. Prima di aggiornare esporta un backup.

## Versione 1.3.0 — Assessment e PDF interattivi

- **Quiz ed esami**: crea una prova con codice UUID, corsista facoltativo, soglia 0–100% (default 70%) e timer 0–180 minuti (default disattivo). La generazione e la correzione salvano l’intero progetto sul dispositivo; le risposte durante la prova sono autosalvate dopo circa un secondo. Attendi lo stato Salvato prima di uscire. La soglia usa il rapporto esatto corrette/totale, non la percentuale arrotondata. Il timer inizia con Avvia timer, conserva la data di avvio e corregge alla scadenza mentre la prova è aperta; se chiudi l’app, alla riapertura della prova controlla nuovamente la scadenza. Non è un sistema di proctoring. Le schede PDF non hanno timer e non possono essere reimportate per una prova con timer già avviato nell’app.
- **PDF professionali**: intestazione blu reflex, fascia rosso lava, logo K9 predefinito o personalizzabile PNG/JPEG (ridotto a 256 px e salvato come PNG nel progetto). Il logo e le impostazioni sono fotografati nella prova, non cambiano retroattivamente. Scheda A4 AcroForm con nome, codice in sola lettura, radio per singola/vero-falso, checkbox per multiple. Soluzioni e report separati. La scheda non contiene la soluzione; il codice identifica il record locale, non costituisce una firma digitale né prova antimanomissione. Usa un lettore PDF che conserva AcroForm (es. Acrobat Reader mobile); restituisci il PDF salvato, non una stampa/scansione. I PDF appiattiti o senza campi sono rifiutati. I font standard mantengono le lettere italiane supportate; altri caratteri possono diventare ?. Prima di usare i PDF per valutazioni reali, verifica l’effettiva compatibilità del lettore mobile.
- **Importa PDF compilato**: nella sezione Quiz ed esami seleziona il PDF restituito; l’app ricerca il codice nell’archivio del progetto, controlla il set dei campi, chiede conferma del corsista e corregge sulle soluzioni conservate localmente. Una prova già corretta non viene sovrascritta; genera un nuovo codice per un nuovo tentativo. Conserva un backup del progetto: senza il record originale non è possibile correggere il PDF.
- **Archivio prove**: sezione 08 richiudibile. Ricerca per corsista, titolo o codice, filtra per stato; apri una prova per riprendere la compilazione o scaricare nuovamente i PDF. Elimina una prova solo dopo conferma. L’archivio conserva una fotografia delle domande, anche se la banca cambia; report e statistiche sono ricalcolati dai dati storici. Statistiche per domanda/versione, massimo 100 righe visibili. Limiti per progetto: 100 prove, 3.000 quesiti complessivi e 15 MiB di archivio. Il backup include archivio e impostazioni. Nessuna migrazione di IndexedDB.
- **Genera schede ZIP**: fino a 10 prove, distinte per ordine dei quesiti e/o alternative (se la banca consente abbastanza combinazioni). Ogni prova ha un codice e viene archiviata. Lo ZIP contiene `schede/` e `soluzioni-docente/`: distribuire ai corsisti esclusivamente i PDF di `schede/`, non l’intero ZIP. I PDF sono compilabili; l’archivio ZIP è generato localmente senza nuove dipendenze.

### Collaudo e aggiornamento

55 test unitari superati (44 precedenti, 11 nuovi). Sintassi JavaScript e corrispondenza degli ID HTML verificate. Il sesto scenario browser verifica le tre tipologie, il round-trip del modulo PDF, archivio, riapertura e backup. Il build e i test browser non sono stati eseguiti localmente: npm non risolve il dominio del registro e Chromium blocca la navigazione a localhost. Verificare su GitHub Actions prima di utilizzare la versione. L’aspetto effettivo dei nuovi PDF e la compatibilità con lettori Android/iPhone non sono ancora collaudati. Nessuna nuova dipendenza, nessun servizio a pagamento. Non sostituire `pages.yml` (Ubuntu 24.04). Prima di aggiornare esportare un backup dalla v1.2.0; non cancellare i dati del browser e non disinstallare la PWA. La versione precedente non conosce l’archivio: non tornare indietro senza un backup della nuova versione.

## Versione 1.3.1 — Interfaccia essenziale

- Eliminato il timer dall’interfaccia e dal flusso di valutazione: le nuove prove partono senza attese e si correggono solo su richiesta. I vecchi metadati delle prove restano leggibili per compatibilità con i backup, senza applicare scadenze.
- Quiz: ambito, numero, corsista e soglia subito visibili; difficoltà, tipologia e logo in Opzioni avanzate; generazione multipla in un pannello separato.
- Laboratorio: tipologie e formulazioni richiudibili, tutte attive inizialmente. Dispense: piano tematico richiudibile. Banca: export e svuotamento in un pannello separato. Progetto: impostazioni e cancellazione raccolte in un pannello. Rimossi i promemoria sulle prossime fasi.
- Nessuna modifica al formato del database, PDF, PWA, logo o workflow. Esporta un backup prima di aggiornare.
- Test unitari e sintassi controllati localmente; test browser da eseguire su GitHub Actions.

## Versione 1.3.2 — Selezione pagine (cumulativa dalla 1.3.0)

Prima di caricare il PDF, lascia vuoto il campo Pagine da utilizzare per analizzare tutto il documento, oppure inserisci intervalli e pagine fisiche, es. `5-12, 18, 25-30`. Doppioni vengono unificati e le pagine ordinate. Intervalli inesistenti o invertiti vengono rifiutati. Il PDF completo rimane disponibile per anteprima e download; viene estratto il testo delle sole pagine selezionate. La numerazione fisica non cambia. Le dispense non attraversano pagine escluse; i piani tematici, i pacchetti domande e le esportazioni rispettano la selezione. La selezione è salvata nel progetto e nel backup. Per cambiarla dopo l’importazione, crea un nuovo progetto dallo stesso PDF, così non si alterano domande o prove già archiviate. I vecchi progetti continuano a utilizzare tutte le pagine. Mantiene tutte le semplificazioni della 1.3.1, compresa la rimozione del timer.


## v1.3.3 — Guida per sezione e modifica protetta del piano
Ogni sezione contiene una guida richiudibile. Se il progetto contiene domande, aprire **03 · Suddivisione dispense → Modifica dispense**. Si lavora su una copia del piano, con **Applica modifiche** e **Annulla modifiche**. Il nuovo piano deve coprire esattamente le pagine selezionate: nessuna lacuna, sovrapposizione o pagina esclusa. All’applicazione, le domande vengono ricollegate alla dispensa che contiene la pagina fisica citata; ID, contenuto, citazioni e approvazioni restano invariati. Le prove storiche non vengono riscritte. Il piano viene salvato in IndexedDB solo dopo la validazione completa; eventuali errori non cancellano i dati. I pacchetti di domande generati prima della modifica degli intervalli devono essere rigenerati se non corrispondono più al piano. La selezione iniziale delle pagine resta immutabile.

## v1.4.0 — Cinque aree operative e generazione più controllata
- Navigazione Progetti, Dispense, Laboratorio, Quiz e Archivio; il selettore conserva i singoli pannelli e l’installazione. Salvataggio rapido del progetto aperto.
- Banca: ricerca per testo, famiglia e pagina; spiegazioni e citazioni richiudibili. Quiz: disponibilità di famiglie approvate prima di generare.
- Nuove istruzioni con identificativo della richiesta salvato localmente: quantità massima per pacchetto, tipo, formulazione e difficoltà specifica verificati all’importazione. I pacchetti precedenti senza identificativo restano importabili con avviso di mancata verifica dei parametri. Se il codice richiesta non è disponibile o il piano cambia, rigenerare le istruzioni. I metadati delle richieste non fanno parte del backup.
- Importazione selettiva: progetto e piano devono corrispondere; le righe valide sono bozze, le anomalie sono scaricabili come rapporto JSON (non direttamente reimportabile come banca). Nessuna approvazione automatica; la verifica semantica rimane del docente.
- Nessuna modifica allo schema del database o al motore PDF; nessun costo API. Verificare il browser su GitHub Actions.
