# K9 Academy · Didactic Studio — 1.2.0 LAB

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
