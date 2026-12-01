import {test,expect} from '@playwright/test';import {PDFDocument,StandardFonts} from 'pdf-lib';
async function go(page,id){await page.locator('#sectionJump').selectOption(id);await expect(page.locator(`#${id}`)).toHaveJSProperty('open',true);}
async function fixture(){const doc=await PDFDocument.create();const font=await doc.embedFont(StandardFonts.Helvetica);for(let i=1;i<=3;i++){const p=doc.addPage();p.drawText(`Pagina ${i} - materiale didattico`,{x:50,y:700,font,size:18});}return Buffer.from(await doc.save());}
test('PDF reale: importazione, divisione, salvataggio, estrazione, backup',async({page})=>{await page.goto('./');await expect(page.getByRole('heading',{name:'Laboratorio didattico'})).toBeVisible();await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#moduleCount')).toHaveText('1 dispense');await go(page,'dispenseSection');await page.locator('#blockSize').fill('2');page.once('dialog',d=>d.accept());await page.locator('#split').click();await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await go(page,'originalSection');await page.locator('#showPage').click();await expect(page.locator('#canvas')).toBeVisible();await go(page,'dispenseSection');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 1'}).click();const d=await download;const {readFile}=await import('node:fs/promises');const out=await PDFDocument.load(await readFile(await d.path()));expect(out.getPageCount()).toBe(2);await go(page,'projectSection');const backup=page.waitForEvent('download');await page.locator('#backup').click();const b=await backup;const bytes=await readFile(await b.path());await page.reload();await page.getByRole('button',{name:/Manuale/}).click();await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');});

test('scambio ChatGPT: istruzioni, importazione, revisione e persistenza',async({page})=>{
 await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 await go(page,'aiPanel');const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const {readFile}=await import('node:fs/promises');const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];expect(prompt).toContain('Pagina 1 - materiale didattico');
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions:[{type:'single',polarity:'positive',difficulty:'easy',family:'pagina',question:'Quale dicitura compare nella prima pagina?',options:['Pagina 1 - materiale didattico','Pagina 2','Pagina 3','Pagina 4'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La prima pagina contiene questa dicitura.'}]};
 const importFile=async obj=>page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await importFile(packet);await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#split')).toBeDisabled();await page.getByRole('button',{name:'Verifica pagina 1'}).click();await expect(page.locator('#originalSection')).toHaveJSProperty('open',true);await expect(page.locator('#canvas')).toBeVisible();await go(page,'bankPanel');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await importFile(packet);await expect(page.locator('#status')).toContainText('duplicata');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
 await go(page,'projectSection');const b=page.waitForEvent('download');await page.locator('#backup').click();const bytes=await readFile(await (await b).path());await page.reload();await page.getByRole('button',{name:/Manuale/}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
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
   await page.reload();await page.getByRole('button',{name:/Offline/}).click();await expect(page.locator('#moduleCount')).toHaveText('1 dispense');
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
 await page.locator('#bankPanel > summary').click();await expect(page.locator('#bankPanel')).toHaveJSProperty('open',true);
 await page.locator('#bankPanel > summary').press('Enter');await expect(page.locator('#bankPanel')).toHaveJSProperty('open',false);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await go(page,'projectSection');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');
});

test('v1.2: piano tematico, documento intero, modifica, approvazione multipla, quiz, PDF e autosave',async({page})=>{
 test.setTimeout(120000);await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Completo.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const {readFile}=await import('node:fs/promises');
 await go(page,'dispenseSection');const planDownload=page.waitForEvent('download');await page.locator('#topicPrompt').click();const planPrompt=await readFile(await (await planDownload).path(),'utf8');const projectId=planPrompt.match(/"projectId": "([^"]+)"/)[1];
 const plan={format:'k9-didactic-topic-plan-v1',projectId,pageCount:3,modules:[{title:'Primo tema',start:1,end:1},{title:'Secondo tema',start:2,end:3}]};page.once('dialog',d=>d.accept());await page.locator('#topicInput').setInputFiles({name:'piano.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan))});await expect(page.locator('#moduleCount')).toHaveText('2 dispense');
 await go(page,'aiPanel');await page.locator('#aiModule').selectOption('whole');const promptDownload=page.waitForEvent('download');await page.locator('#promptDownload').click();const prompt=await readFile(await (await promptDownload).path(),'utf8');expect(prompt).toContain('k9-didactic-document-questions-v1');expect(prompt).toContain('Pagina 3 - materiale didattico');
 const template=JSON.parse(prompt.split('Schema obbligatorio:\n')[1].split('\nQuesiti esistenti')[0]);const base={type:'single',polarity:'positive',difficulty:'easy',options:['Pagina indicata','Altra pagina','Nessuna pagina','Copertina'],correct:[0],explanation:'La pagina indica il materiale didattico.'};
 const packet={...template,questions:[{...base,moduleId:template.modules[0].id,family:'pagina uno',question:'Quale dicitura compare nella prima pagina?',page:1,evidence:'Pagina 1 - materiale didattico'},{...base,moduleId:template.modules[1].id,type:'boolean',options:['Vero','Falso'],family:'pagina due',question:'La pagina 2 contiene materiale didattico.',page:2,evidence:'Pagina 2 - materiale didattico'}]};
 await page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});await expect(page.locator('#bankCount')).toHaveText('2 domande · 0 approvate');await page.locator('#selectDrafts').click();page.once('dialog',d=>d.accept());await page.locator('#approveSelected').click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');await page.locator('#bankFilter').selectOption('all');
 await page.getByRole('button',{name:'Modifica domanda'}).first().click();await page.locator('.edit-fields textarea').first().fill('Quale contenuto compare nella prima pagina?');await page.getByRole('button',{name:'Salva modifica'}).click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 1 approvate');await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');
 const csvDownload=page.waitForEvent('download');await page.locator('#bankCSV').click();expect(await readFile(await (await csvDownload).path(),'utf8')).toContain('Quale contenuto compare');
 await go(page,'quizPanel');await page.locator('#quizN').fill('2');await page.locator('#quizStart').click();await expect(page.locator('.quiz-card')).toHaveCount(2);for(const id of ['quizSheet','quizKey']){const d=page.waitForEvent('download');await page.locator('#'+id).click();const pdf=await PDFDocument.load(await readFile(await (await d).path()));expect(pdf.getPageCount()).toBeGreaterThan(0);}
 await page.locator('.quiz-card').first().locator('input').first().check();page.once('dialog',d=>d.accept());await page.locator('#quizSubmit').click();await expect(page.locator('#quizResult')).toContainText('1 omesse');await expect(page.locator('#quizSubmit')).toBeDisabled();const report=page.waitForEvent('download');await page.locator('#quizReport').click();expect((await PDFDocument.load(await readFile(await (await report).path()))).getPageCount()).toBeGreaterThan(0);
 await go(page,'projectSection');await page.locator('#autoSave').check();await expect(page.locator('#dirty')).toHaveText('Salvato',{timeout:10000});await page.reload();await page.getByRole('button',{name:/Completo/}).click();await expect(page.locator('#bankCount')).toHaveText('2 domande · 2 approvate');
});
