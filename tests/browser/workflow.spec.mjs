import {test,expect} from '@playwright/test';import {PDFDocument,StandardFonts} from 'pdf-lib';
async function go(page,id){await page.locator('#sectionJump').selectOption(id);await expect(page.locator(`#${id}`)).toHaveJSProperty('open',true);}
async function fixture(){const doc=await PDFDocument.create();const font=await doc.embedFont(StandardFonts.Helvetica);for(let i=1;i<=3;i++){const p=doc.addPage();p.drawText(`Pagina ${i} - materiale didattico`,{x:50,y:700,font,size:18});}return Buffer.from(await doc.save());}
test('PDF reale: importazione, divisione, salvataggio, estrazione, backup',async({page})=>{await page.goto('./');await expect(page.getByRole('heading',{name:'Laboratorio didattico'})).toBeVisible();await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#moduleCount')).toHaveText('1 dispense');await go(page,'dispenseSection');await page.locator('#blockSize').fill('2');page.once('dialog',d=>d.accept());await page.locator('#split').click();await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await go(page,'originalSection');await page.locator('#showPage').click();await expect(page.locator('#canvas')).toBeVisible();await go(page,'dispenseSection');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 1'}).click();const d=await download;const {readFile}=await import('node:fs/promises');const out=await PDFDocument.load(await readFile(await d.path()));expect(out.getPageCount()).toBe(2);await go(page,'projectSection');const backup=page.waitForEvent('download');await page.locator('#backup').click();const b=await backup;const bytes=await readFile(await b.path());await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');});

test('scambio ChatGPT: istruzioni, importazione, revisione e persistenza',async({page})=>{
 await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 await go(page,'aiPanel');const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const {readFile}=await import('node:fs/promises');const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];expect(prompt).toContain('Pagina 1 - materiale didattico');
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions:[{type:'single',polarity:'positive',difficulty:'easy',family:'pagina',question:'Quale dicitura compare nella prima pagina?',options:['Pagina 1 - materiale didattico','Pagina 2','Pagina 3','Pagina 4'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La prima pagina contiene questa dicitura.'}]};
 const importFile=async obj=>page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await importFile(packet);await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#split')).toBeDisabled();await page.getByRole('button',{name:'Verifica pagina 1'}).click();await expect(page.locator('#originalSection')).toHaveJSProperty('open',true);await expect(page.locator('#canvas')).toBeVisible();await go(page,'bankPanel');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await importFile(packet);await expect(page.locator('#status')).toContainText('duplicata');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
 await go(page,'projectSection');const b=page.waitForEvent('download');await page.locator('#backup').click();const bytes=await readFile(await (await b).path());await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
});

test('PWA: manifest, uso offline e persistenza del progetto',async({page,context})=>{
 test.setTimeout(120000);
 await page.goto('./');
 const manifest=await page.evaluate(async()=>await (await fetch('./manifest.webmanifest')).json());
 expect(manifest.display).toBe('standalone');expect(manifest.scope).toBe('./');
 // Polling dal runner Playwright: non usa eval nel contesto della pagina.
 await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
   message: 'Il service worker deve controllare la pagina prima della prova offline', timeout:45000
 }).toBe(true);
 await expect(page.locator('#pwaStatus')).toHaveText(/^(App installata\. )?Risorse locali pronte per l’uso offline\.$/, {timeout:10000});
 await context.setOffline(true);
 try{
   await page.reload();await expect(page.getByRole('heading',{name:'Laboratorio didattico'})).toBeVisible();
   await page.locator('#pdfInput').setInputFiles({name:'Offline.pdf',mimeType:'application/pdf',buffer:await fixture()});
   await expect(page.locator('#editor')).toBeVisible({timeout:30000});
   await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');
   await go(page,'originalSection');await page.locator('#showPage').click();await expect(page.locator('#canvas')).toBeVisible();
   await go(page,'dispenseSection');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 1'}).click();await download;
   await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#moduleCount')).toHaveText('1 dispense');
 }finally{await context.setOffline(false);}
});


test('Menu richiudibili: navigazione mobile, modifiche conservate e accesso alla fonte',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./');
 await expect(page.locator('#projectsSection')).toHaveJSProperty('open',true);
 await expect(page.locator('#sectionJump option[value="bankPanel"]')).toBeDisabled();
 await page.locator('#pdfInput').setInputFiles({name:'Menu.pdf',mimeType:'application/pdf',buffer:await fixture()});
 await expect(page.locator('#projectSection')).toHaveJSProperty('open',true,{timeout:30000});
 await page.locator('#title').fill('Titolo modificato');
 await go(page,'dispenseSection');await expect(page.locator('#projectSection')).toHaveJSProperty('open',false);
 await page.locator('#blockSize').fill('2');
 await go(page,'aiPanel');await page.locator('#aiCount').fill('17');
 await go(page,'dispenseSection');await expect(page.locator('#blockSize')).toHaveValue('2');
 await go(page,'aiPanel');await expect(page.locator('#aiCount')).toHaveValue('17');
 await go(page,'projectSection');await expect(page.locator('#title')).toHaveValue('Titolo modificato');
 await expect(page.locator('#dirty')).toHaveText('Da salvare');
 await page.locator('#collapseSections').click();await expect(page.locator('details.section-menu[open]')).toHaveCount(0);
 await page.locator('.area-menu > summary').click();await page.locator('[data-area=lab]').click();await expect(page.locator('#aiPanel')).toHaveJSProperty('open',true);await page.locator('#bankPanel > summary').click();await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);
 await page.locator('#bankPanel > summary').press('Enter');await expect(page.locator('#bankPanel')).toHaveJSProperty('open',false);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');
});

test('v1.2: piano tematico, documento intero, modifica, approvazione multipla, quiz, PDF e autosave',async({page})=>{
 test.setTimeout(120000);await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Completo.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');
 await go(page,'dispenseSection');await page.locator('#topicOptions > summary').click();const planDownload=page.waitForEvent('download');await page.locator('#topicPrompt').click();const planPrompt=await readFile(await (await planDownload).path(),'utf8');const projectId=planPrompt.match(/"projectId": "([^"]+)"/)[1];
 const plan={format:'k9-didactic-topic-plan-v1',projectId,pageCount:3,modules:[{title:'Primo tema',start:1,end:1},{title:'Secondo tema',start:2,end:3}]};page.once('dialog',d=>d.accept());await page.locator('#topicInput').setInputFiles({name:'piano.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan))});await expect(page.locator('#moduleCount')).toHaveText('2 dispense');
 await go(page,'aiPanel');await page.locator('#aiModule').selectOption('whole');const promptDownload=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await promptDownload).path(),'utf8');expect(prompt).toContain('k9-didactic-document-questions-v1');expect(prompt).toContain('Pagina 3 - materiale didattico');
 const template=JSON.parse(prompt.split('Schema obbligatorio:\n')[1].split('\nQuesiti esistenti')[0]);const base={type:'single',polarity:'positive',difficulty:'easy',options:['Pagina indicata','Altra pagina','Nessuna pagina','Copertina'],correct:[0],explanation:'La pagina indica il materiale didattico.'};
 const packet={...template,questions:[{...base,moduleId:template.modules[0].id,family:'pagina uno',question:'Quale dicitura compare nella prima pagina?',page:1,evidence:'Pagina 1 - materiale didattico'},{...base,moduleId:template.modules[1].id,type:'boolean',options:['Vero','Falso'],family:'pagina due',question:'La pagina 2 contiene materiale didattico.',page:2,evidence:'Pagina 2 - materiale didattico'}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankCount')).toHaveText('2 domande · 0 approvate');await page.locator('#selectDrafts').click();page.once('dialog',d=>d.accept());await page.locator('#approveSelected').click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');await page.locator('#bankFilter').selectOption('all');
 await page.getByRole('button',{name:'Modifica domanda'}).first().click();await page.locator('.edit-fields textarea').first().fill('Quale contenuto compare nella prima pagina?');await page.getByRole('button',{name:'Salva modifica'}).click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 1 approvate');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');
 await page.locator('#bankTools > summary').click();const csvDownload=page.waitForEvent('download');await page.locator('#bankCSV').click();expect(await readFile(await (await csvDownload).path(),'utf8')).toContain('Quale contenuto compare');
 await go(page,'quizPanel');await page.locator('#quizN').fill('2');await page.locator('#quizStart').click();await expect(page.locator('.quiz-card')).toHaveCount(2);for(const id of ['quizSheet','quizKey']){const d=page.waitForEvent('download');await page.locator('#'+id).click();const pdf=await PDFDocument.load(await readFile(await (await d).path()));expect(pdf.getPageCount()).toBeGreaterThan(0);}
 await page.locator('.quiz-card').first().locator('input').first().check();page.once('dialog',d=>d.accept());await page.locator('#quizSubmit').click();await expect(page.locator('#quizResult')).toContainText('1 omesse');await expect(page.locator('#quizSubmit')).toBeDisabled();const report=page.waitForEvent('download');await page.locator('#quizReport').click();expect((await PDFDocument.load(await readFile(await (await report).path()))).getPageCount()).toBeGreaterThan(0);
 await go(page,'projectSection');await page.locator('#projectTools > summary').click();await page.locator('#autoSave').check();await expect(page.locator('#dirty')).toHaveText('Salvato',{timeout:10000});await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');
});

test('v1.3: PDF compilabile, tutte le tipologie, reimportazione, archivio e backup',async({page})=>{
 test.setTimeout(120000);await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Assessment.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');await go(page,'aiPanel');const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];
 const base={polarity:'positive',difficulty:'easy',page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La pagina indica il materiale didattico.'};const packet={format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions:[{...base,type:'single',family:'numero',question:'Qual è il numero indicato nella prima pagina?',options:['1','2','3','4'],correct:[0]},{...base,type:'multiple',family:'dicitura',question:'Quali parole sono presenti nella prima pagina?',options:['materiale','didattico','esame','correzione'],correct:[0,1]},{...base,type:'boolean',family:'contenuto',question:'La pagina è dedicata a materiale didattico.',options:['Vero','Falso'],correct:[0]}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankCount')).toHaveText('3 domande · 0 approvate');await page.locator('#selectDrafts').click();page.once('dialog',d=>d.accept());await page.locator('#approveSelected').click();await expect(page.locator('#bankCount')).toHaveText('3 domande · 3 approvate');
 await go(page,'quizPanel');await expect(page.locator('#timerStart,#timerDisplay,#minutes')).toHaveCount(0);await expect(page.locator('#quizAdvanced')).toHaveJSProperty('open',false);await expect(page.locator('#quizBatchOptions')).toHaveJSProperty('open',false);await page.locator('#quizAdvanced > summary').click();await expect(page.locator('#quizDifficulty')).toBeVisible();await page.locator('#quizAdvanced > summary').click();await page.locator('#quizN').fill('3');await page.locator('#threshold').fill('70');await page.locator('#quizStart').click();await expect(page.locator('.quiz-card')).toHaveCount(3);const records=await page.evaluate(async()=>{const {all}=await import('./db.mjs');return (await all())[0].assessments;});expect(records).toHaveLength(1);const r=records[0];expect(r.minutes).toBe(0);await expect(page.locator('.quiz-card input').first()).toBeEnabled();
 const sheet=page.waitForEvent('download');await page.locator('#quizSheet').click();const doc=await PDFDocument.load(await readFile(await (await sheet).path()));const form=doc.getForm();expect(form.getTextField('k9_id').getText()).toBe(r.id);expect(form.getTextField('k9_id').isReadOnly()).toBe(true);expect(form.getFields()).toHaveLength(8);form.getTextField('k9_candidate').setText('Corsista di prova');
 for(const [i,q] of r.questions.entries()){if(q.type==='multiple'){for(const j of q.correct)form.getCheckBox(`q${i}_${j}`).check();}else form.getRadioGroup(`q${i}`).select(String(q.correct[0]));}
 const filled=Buffer.from(await doc.save());page.once('dialog',d=>d.accept());await page.locator('#quizPDFInput').setInputFiles({name:'compilato.pdf',mimeType:'application/pdf',buffer:filled});await expect(page.locator('#quizResult')).toContainText('3/3 corrette');await expect(page.locator('#quizResult')).toContainText('IDONEO');await expect(page.locator('#status')).toContainText('PDF importato');
 await go(page,'archivePanel');await expect(page.locator('#archiveList')).toContainText('Corsista di prova');await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await go(page,'archivePanel');await expect(page.locator('#archiveList')).toContainText('100%');await page.getByRole('button',{name:'Apri prova'}).click();await expect(page.locator('#quizResult')).toContainText('3/3 corrette');
 await go(page,'projectSection');const backup=page.waitForEvent('download');await page.locator('#backup').click();const bytes=await readFile(await (await backup).path());const parsed=JSON.parse(bytes.toString());expect(parsed.project.assessments[0].state).toBe('graded');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');await expect(page.locator('#archiveCount')).toHaveText('1 prove');
 // Two ZIPs generated under the same filters, with different candidate names.
 // Stored ZIP format: verify each PDF's code against the archived snapshot.
 await go(page,'quizPanel');await page.locator('#quizN').fill('2');
 // The original coverage test requires unrestricted selection across all three
 // question types. The v1.5 default balances the types within each lot instead.
 if(!await page.locator('#quizAdvanced').evaluate(el=>el.open))await page.locator('#quizAdvanced > summary').click();
 await expect(page.locator('#quizBalanced')).toBeChecked();
 await page.locator('#quizBalanced').uncheck();
 await page.locator('#quizAdvanced > summary').click();
 if(!await page.locator('#quizBatchOptions').evaluate(el=>el.open))await page.locator('#quizBatchOptions > summary').click();
 await page.locator('#batchN').fill('2');
 const codes=[];
 for(const name of ['Primo lotto','Secondo lotto']){
  await page.locator('#candidate').fill(name);const zipped=page.waitForEvent('download');await page.locator('#quizBatch').click();const z=await readFile(await (await zipped).path());
  let off=0,keys=0;while(z.readUInt32LE(off)===0x04034b50){const size=z.readUInt32LE(off+18),nl=z.readUInt16LE(off+26),xl=z.readUInt16LE(off+28),path=z.subarray(off+30,off+30+nl).toString('utf8'),start=off+30+nl+xl;const pdf=await PDFDocument.load(z.subarray(start,start+size));if(path.startsWith('schede/')){codes.push(pdf.getForm().getTextField('k9_id').getText());}else if(path.startsWith('soluzioni-docente/'))keys++;off=start+size;}expect(keys).toBe(2);
 }
 // Restoring a backup creates a new project with a new UUID. IndexedDB getAll()
 // sorts by key, not by the active project or the latest insertion.
 const projects=await page.evaluate(async()=>{const {all}=await import('./db.mjs');return (await all()).map(p=>({id:p.id,assessments:p.assessments}));});
 expect(projects).toHaveLength(2);
 const original=projects.find(p=>p.id===projectId);
 const restored=projects.find(p=>p.id!==projectId);
 expect(original).toBeDefined();
 expect(restored).toBeDefined();
 expect(original.assessments.map(r=>r.id)).toEqual([r.id]);
 expect(restored.assessments).toHaveLength(5);
 expect(restored.assessments.filter(r=>r.state==='graded').map(r=>r.id)).toEqual([r.id]);
 const batch=restored.assessments.filter(r=>codes.includes(r.id));
 expect(codes).toHaveLength(4);
 expect(new Set(codes).size).toBe(4);
 expect(batch).toHaveLength(4);
 expect(new Set(batch.map(r=>JSON.stringify(r.questions.map(q=>[q.question,q.options])))).size).toBe(4);
 expect(new Set(batch.map(r=>JSON.stringify(r.questions.map(q=>q.question).sort()))).size).toBe(3);
 // Also exercise the actual v1.5 default: equivalent category profiles within
 // a lot, distinct visible sheets, and correct PDF identities after restore.
 await page.locator('#quizAdvanced > summary').click();
 await page.locator('#quizBalanced').check();
 await page.locator('#quizAdvanced > summary').click();
 await page.locator('#candidate').fill('Lotto equilibrato');
 const balancedDownload=page.waitForEvent('download');
 await page.locator('#quizBatch').click();
 const balancedZip=await readFile(await (await balancedDownload).path());
 const balancedCodes=[];let offset=0,balancedKeys=0;
 while(balancedZip.readUInt32LE(offset)===0x04034b50){
  const size=balancedZip.readUInt32LE(offset+18),nl=balancedZip.readUInt16LE(offset+26),xl=balancedZip.readUInt16LE(offset+28),path=balancedZip.subarray(offset+30,offset+30+nl).toString('utf8'),start=offset+30+nl+xl;
  const pdf=await PDFDocument.load(balancedZip.subarray(start,start+size));
  if(path.startsWith('schede/'))balancedCodes.push(pdf.getForm().getTextField('k9_id').getText());
  else if(path.startsWith('soluzioni-docente/'))balancedKeys++;
  offset=start+size;
 }
 expect(balancedKeys).toBe(2);expect(balancedCodes).toHaveLength(2);expect(new Set([...codes,...balancedCodes,r.id]).size).toBe(7);
 const finalRecords=await page.evaluate(async(id)=>{const {all}=await import('./db.mjs');return (await all()).find(p=>p.id===id).assessments;},restored.id);
 expect(finalRecords).toHaveLength(7);
 const balanced=finalRecords.filter(r=>balancedCodes.includes(r.id));expect(balanced).toHaveLength(2);
 const profile=r=>r.questions.map(q=>JSON.stringify([q.difficulty,q.moduleId,q.type])).sort();
 expect(profile(balanced[0])).toEqual(profile(balanced[1]));
 expect(new Set(finalRecords.map(r=>JSON.stringify(r.questions.map(q=>[q.question,q.options])))).size).toBe(7);
});

test('v1.3.2: selezione fisica, pagine escluse, esportazione e backup',async({page})=>{
 test.setTimeout(120000);await page.goto('./');
 await page.locator('#pageSelection').fill('1, 3');
 await page.locator('#pdfInput').setInputFiles({name:'Selezione.pdf',mimeType:'application/pdf',buffer:await fixture()});
 await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 await expect(page.locator('#selectionSummary')).toContainText('2 di 3');
 await expect(page.locator('#moduleCount')).toHaveText('2 dispense');
 await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');
 const stored=await page.evaluate(async()=>{const {all}=await import('./db.mjs');const p=(await all())[0];return {selectedPages:p.selectedPages,pages:p.pages,modules:p.modules};});
 expect(stored.selectedPages).toEqual([1,3]);expect(stored.pages[1]).toBe('');expect(stored.pages[2]).toContain('Pagina 3');expect(stored.modules.map(m=>[m.start,m.end])).toEqual([[1,1],[3,3]]);
 await go(page,'dispenseSection');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 2'}).click();const {readFile}=await import('node:fs/promises');const out=await PDFDocument.load(await readFile(await (await download).path()));expect(out.getPageCount()).toBe(1);
 await go(page,'aiPanel');await page.locator('#aiModule').selectOption('whole');const promptDownload=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=(await readFile(await (await promptDownload).path())).toString();expect(prompt).toContain('Pagina 3 - materiale didattico');expect(prompt).not.toContain('Pagina 2 - materiale didattico');
 await go(page,'projectSection');const backup=page.waitForEvent('download');await page.locator('#backup').click();const bytes=await readFile(await (await backup).path());expect(JSON.parse(bytes.toString()).project.selectedPages).toEqual([1,3]);
 await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');await expect(page.locator('#selectionSummary')).toContainText('2 di 3');await expect(page.locator('#moduleCount')).toHaveText('2 dispense');
});

test('v1.3.3: guida per sezione, modifica protetta, annullamento, riassegnazione e persistenza',async({page})=>{
 test.setTimeout(120000);await page.goto('./');
 await page.locator('#pdfInput').setInputFiles({name:'Modifica.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');await go(page,'aiPanel');const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions:[{type:'single',polarity:'positive',difficulty:'easy',family:'pagina tre',question:'Quale dicitura compare nella terza pagina?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:3,evidence:'Pagina 3 - materiale didattico',explanation:'La pagina indica il materiale didattico.'}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
 await go(page,'quizPanel');await page.locator('#quizN').fill('1');await page.locator('#quizStart').click();await expect(page.locator('.quiz-card')).toHaveCount(1);
 const snapshot=await page.evaluate(async()=>{const {all}=await import('./db.mjs');const p=(await all())[0];return {bank:p.bank,assessments:p.assessments,modules:p.modules};});
 await go(page,'dispenseSection');await expect(page.locator('#dispenseSection .section-help')).toHaveJSProperty('open',false);await page.locator('#dispenseSection .section-help summary').click();await expect(page.locator('#dispenseSection .section-help p')).toBeVisible();await page.locator('#dispenseSection .section-help summary').click();
 await expect(page.locator('#split')).toBeDisabled();await page.locator('#planEdit').click();await expect(page.locator('#split')).toBeEnabled();await page.locator('#modules input[type=number]').last().fill('2');await expect(page.locator('#planApply')).toBeDisabled();await page.locator('#planCancel').click();await expect(page.locator('#modules input[type=number]').last()).toHaveValue('3');
 await page.locator('#planEdit').click();await page.locator('#blockSize').fill('2');page.once('dialog',d=>d.accept());await page.locator('#split').click();await expect(page.locator('#moduleCount')).toContainText('2 dispense');await page.locator('#modules input[type=text]').first().fill('Introduzione');await page.locator('#planApply').click();await expect(page.locator('#status')).toContainText('Piano applicato e salvato');
 const saved=await page.evaluate(async()=>{const {all}=await import('./db.mjs');const p=(await all())[0];return {bank:p.bank,assessments:p.assessments,modules:p.modules};});expect(saved.bank).toEqual([{...snapshot.bank[0],moduleId:saved.modules[1].id}]);expect(saved.assessments).toEqual(snapshot.assessments);expect(saved.modules.map(m=>[m.start,m.end])).toEqual([[1,2],[3,3]]);expect(saved.modules[0].title).toBe('Introduzione');
 await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await expect(page.locator('#archiveCount')).toHaveText('1 prove');await expect(page.locator('details.section-menu .section-help')).toHaveCount(10);
});

 test('v1.4: aree compatte, richiesta tracciata, importazione parziale e ricerca',async({page})=>{
 await page.goto('./');await expect(page.locator('[data-area]')).toHaveCount(5);await expect(page.locator('[data-area=lab]')).toBeDisabled();
 await page.locator('#pdfInput').setInputFiles({name:'Rapido.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 await page.locator('.area-menu > summary').click();await page.locator('[data-area=lab]').click();await expect(page.locator('#aiPanel')).toBeVisible();await expect(page.locator('#dispenseSection')).toBeHidden();await page.locator('#aiCount').fill('2');
 const {readFile}=await import('node:fs/promises');const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1],requestId=prompt.match(/"requestId": "([^"]+)"/)[1];
 const q={type:'single',polarity:'positive',difficulty:'easy',family:'pagina',question:'Quale dicitura compare nel testo?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La pagina indica il materiale didattico.'};
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,requestId,start:1,end:3,questions:[q,{...q,question:'Quale altra dicitura compare?',evidence:'Citazione inventata e non presente'}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#issueSummary')).toContainText('1 valide, 1 da rivedere');await page.locator('#bankSearch').fill('inesistente');await expect(page.locator('#bankMatches')).toHaveText('0 domande corrispondenti');await page.locator('#bankSearch').fill('');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();
 await page.locator('[data-area=quiz]').click();await expect(page.locator('#quizAvailability')).toContainText('1 famiglie');await page.locator('#quizN').fill('2');await expect(page.locator('#quizStart')).toBeDisabled();await page.locator('#quizN').fill('1');await expect(page.locator('#quizStart')).toBeEnabled();await page.locator('#quickSave').click();await expect(page.locator('#status')).toContainText('salvato');
 });

test('v1.4.1: percorso sequenziale, salvataggio, blocchi e ritorno alla revisione',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./');
 await expect(page.locator('#flowStep')).toHaveText('Fase 1 di 6 · Progetto');
 await page.locator('#pdfInput').setInputFiles({name:'Percorso.pdf',mimeType:'application/pdf',buffer:await fixture()});
 await expect(page.locator('#projectSection')).toHaveJSProperty('open',true,{timeout:30000});
 await page.locator('#flowNext').click();await expect(page.locator('#dispenseSection')).toHaveJSProperty('open',true);await expect(page.locator('#dirty')).toHaveText('Salvato');
 await page.locator('#modules input[type=number]').last().fill('2');await expect(page.locator('#flowNext')).toBeDisabled();
 await page.locator('#modules input[type=number]').last().fill('3');await page.locator('#flowNext').click();await expect(page.locator('#aiPanel')).toHaveJSProperty('open',true);
 await page.locator('#aiCount').fill('1');const dl=page.waitForEvent('download');await page.locator('#promptDownload').click();const {readFile}=await import('node:fs/promises');const prompt=await readFile(await (await dl).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1],requestId=prompt.match(/"requestId": "([^"]+)"/)[1];
 await expect(page.locator('#flowNext')).toHaveText('Importa risultato JSON');
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,requestId,start:1,end:3,questions:[{type:'single',polarity:'positive',difficulty:'easy',family:'pagina',question:'Quale dicitura compare nella prima pagina?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La pagina indica il materiale didattico.'}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);await expect(page.locator('#flowNext')).toBeDisabled();
 await page.getByRole('button',{name:'Verifica pagina 1'}).click();await expect(page.locator('#canvas')).toBeVisible();await expect(page.locator('#flowNext')).toHaveText('Torna alla revisione');await page.locator('#flowNext').click();await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);
 await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await page.locator('#flowNext').click();await expect(page.locator('#quizPanel')).toHaveJSProperty('open',true);await expect(page.locator('#flowNext')).toBeDisabled();await page.locator('#quizN').fill('1');await page.locator('#quizStart').click();await expect(page.locator('#quizCount')).toHaveText('1 domande');await page.locator('#flowNext').click();await expect(page.locator('#archivePanel')).toHaveJSProperty('open',true);await expect(page.locator('#archiveCount')).toHaveText('1 prove');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('v1.5: registro richieste, recupero anomalie, esportazione dispense e ripresa',async({page})=>{
 test.setTimeout(120000);await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Registro.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');await go(page,'aiPanel');await page.locator('#aiCount').fill('2');const dl=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await dl).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1],requestId=prompt.match(/"requestId": "([^"]+)"/)[1];
 const q={type:'single',polarity:'positive',difficulty:'easy',family:'dicitura',question:'Quale dicitura compare nella prima pagina?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La pagina indica il materiale didattico.'};
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,requestId,start:1,end:3,questions:[q,{...q,question:'Quale altra dicitura compare?',family:'seconda',evidence:'Citazione inventata e non presente'}]};
 const importFile=async obj=>page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await importFile(packet);await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#status')).toContainText('salvate');const retry=page.waitForEvent('download');await page.locator('#issueRetry').click();const obj=JSON.parse(await readFile(await (await retry).path(),'utf8'));expect(obj.questions).toHaveLength(1);expect(obj.requestId).toBe(requestId);obj.questions[0].evidence=q.evidence;await importFile(obj);await expect(page.locator('#bankCount')).toHaveText('2 domande · 0 approvate');await expect(page.locator('#status')).toContainText('salvate');
 await importFile({...obj,questions:[{...q,question:'Domanda ulteriore non consentita?'}]});await expect(page.locator('#status')).toContainText('esaurita');await expect(page.locator('#bankCount')).toHaveText('2 domande · 0 approvate');
 await go(page,'dispenseSection');const zip=page.waitForEvent('download');await page.locator('#moduleZip').click();const bytes=await readFile(await (await zip).path());expect(bytes.readUInt32LE(0)).toBe(0x04034b50);const size=bytes.readUInt32LE(18),start=30+bytes.readUInt16LE(26)+bytes.readUInt16LE(28);expect((await PDFDocument.load(bytes.subarray(start,start+size))).getPageCount()).toBe(3);
 await go(page,'projectSection');const backup=page.waitForEvent('download');await page.locator('#backup').click();const saved=JSON.parse(await readFile(await (await backup).path(),'utf8'));expect(saved.project.generationRequests.find(r=>r.id===requestId).used).toBe(2);await go(page,'bankPanel');await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);await expect(page.locator('#bankCount')).toHaveText('2 domande · 0 approvate');
});

test('v1.6: registro nominativo, schede ZIP distinte, campi bloccati, correzione e backup globale',async({page})=>{
 test.setTimeout(120000);await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Corsisti.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');await go(page,'aiPanel');const req=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await req).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];
 const questions=Array.from({length:3},(_,i)=>({type:'single',polarity:'positive',difficulty:'easy',family:'pagina '+(i+1),question:'Quale dicitura compare nella pagina '+(i+1)+'?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:i+1,evidence:`Pagina ${i+1} - materiale didattico`,explanation:'La pagina indica il materiale didattico.'}));
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions}))});await expect(page.locator('#bankCount')).toHaveText('3 domande · 0 approvate');for(let i=0;i<3;i++)await page.getByRole('button',{name:'Approva domanda',exact:true}).first().click();await expect(page.locator('#bankCount')).toHaveText('3 domande · 3 approvate');
 await go(page,'quizPanel');await page.locator('#quizN').fill('2');await page.locator('#quizBatchOptions > summary').click();await page.locator('#rosterPanel > summary').click();await page.locator('#studentNames').fill('Anna Rossi\nMario Bianchi');await page.locator('#studentAdd').click();await expect(page.locator('#studentSelection')).toContainText('2 corsisti selezionati');await expect(page.locator('#batchN')).toBeDisabled();
 const zipped=page.waitForEvent('download');await page.locator('#quizBatch').click();const bytes=await readFile(await (await zipped).path());const stored=await page.evaluate(async(id)=>(await (await import('./db.mjs')).all()).find(p=>p.id===id),projectId);expect(stored.roster).toHaveLength(2);expect(stored.assessments).toHaveLength(2);expect(stored.sheetRegistry).toHaveLength(2);const docs=[];
 let off=0;while(bytes.readUInt32LE(off)===0x04034b50){const size=bytes.readUInt32LE(off+18),nl=bytes.readUInt16LE(off+26),xl=bytes.readUInt16LE(off+28),path=bytes.subarray(off+30,off+30+nl).toString('utf8'),start=off+30+nl+xl;if(path.startsWith('schede/')){const doc=await PDFDocument.load(bytes.subarray(start,start+size)),form=doc.getForm(),record=stored.assessments.find(r=>r.id===form.getTextField('k9_id').getText());expect(record).toBeDefined();expect(form.getTextField('k9_candidate').getText()).toBe(record.candidate);expect(form.getTextField('k9_candidate').isReadOnly()).toBe(true);expect(form.getTextField('k9_student').getText()).toBe(record.studentCode);expect(form.getTextField('k9_student').isReadOnly()).toBe(true);expect(form.getTextField('k9_id').isReadOnly()).toBe(true);for(const [i,q] of record.questions.entries())form.getRadioGroup(`q${i}`).select(String(q.correct[0]));docs.push({name:`${record.id}.pdf`,mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});}off=start+size;}expect(docs).toHaveLength(2);
 page.once('dialog',d=>d.accept());await page.locator('#quizPDFInput').setInputFiles(docs);await expect(page.locator('#status')).toContainText('2 PDF corretti');await expect(page.locator('#archiveList')).toContainText('Anna Rossi');await expect(page.locator('#archiveList')).toContainText('Mario Bianchi');
 await go(page,'projectsSection');const global=page.waitForEvent('download');await page.getByText('Backup globale',{exact:true}).click();await page.locator('#backupAll').click();const backup=await readFile(await (await global).path());expect(JSON.parse(backup.toString()).projects[0].project.roster).toEqual(stored.roster);await page.locator('#restoreAllInput').setInputFiles({name:'globale.json',mimeType:'application/json',buffer:backup});await expect(page.locator('#status')).toContainText('1 progetti ripristinati');const all=await page.evaluate(async()=>(await (await import('./db.mjs')).all()).map(p=>({roster:p.roster,registry:p.sheetRegistry,assessments:p.assessments})));expect(all).toHaveLength(2);for(const p of all){expect(p.roster).toEqual(stored.roster);expect(p.registry).toHaveLength(2);expect(p.assessments.every(r=>r.state==='graded')).toBe(true);}
});

test('v1.6.1: laboratorio multi-AI, richiesta riutilizzata, JSON incollato e chiusura',async({page})=>{
 test.setTimeout(120000);
 await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'MultiAI.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});await go(page,'aiPanel');
 await page.locator('#aiCount').fill('2');await page.locator('#aiProvider').selectOption('claude');await expect(page.locator('#aiOpen')).toHaveAttribute('href','https://claude.ai/');
 const {readFile}=await import('node:fs/promises');const getPrompt=async()=>{const dl=page.waitForEvent('download');await page.locator('#promptDownload').click();return readFile(await (await dl).path(),'utf8');};
 const first=await getPrompt();const projectId=first.match(/"projectId": "([^"]+)"/)[1],moduleId=first.match(/"moduleId": "([^"]+)"/)[1],requestId=first.match(/"requestId": "([^"]+)"/)[1];
 await page.locator('#aiProvider').selectOption('gemini');await expect(page.locator('#aiOpen')).toHaveAttribute('href','https://gemini.google.com/');const second=await getPrompt();expect(second).toBe(first);
 await page.locator('#aiProvider').selectOption('other');await expect(page.locator('#aiOpen')).toBeHidden();
 const q={type:'single',polarity:'positive',difficulty:'easy',family:'dicitura',question:'Quale dicitura compare nella prima pagina?',options:['Materiale didattico','Indice','Copertina','Bibliografia'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La pagina indica il materiale didattico.'};
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,requestId,start:1,end:3,questions:[q]};
 await page.locator('#pastePanel > summary').click();await page.locator('#packagePaste').fill('```json\n'+JSON.stringify(packet)+'\n```');await page.locator('#pasteImport').click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#status')).toContainText('salvate');
 await go(page,'aiPanel');await page.locator('#requestPanel > summary').click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Chiudi richiesta',exact:true}).click();await expect(page.locator('#status')).toContainText('Richiesta chiusa');
 await page.locator('#packageInput').setInputFiles({name:'tardivo.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...packet,questions:[{...q,question:'Altra domanda sul materiale didattico?'}]}))});await expect(page.locator('#status')).toContainText('Richiesta chiusa');
 const stored=await page.evaluate(async(id)=>(await (await import('./db.mjs')).all()).find(p=>p.id===id),projectId);expect(stored.generationRequests).toHaveLength(1);expect(stored.generationRequests[0]).toMatchObject({used:1,closed:true});expect(stored.bank).toHaveLength(1);
 await page.reload();await expect(page.locator('#editor')).toBeVisible({timeout:30000});await go(page,'aiPanel');await expect(page.locator('#aiProvider')).toHaveValue('other');
});
