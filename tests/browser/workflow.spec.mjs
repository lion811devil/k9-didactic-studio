import {test,expect} from '@playwright/test';import {PDFDocument,StandardFonts} from 'pdf-lib';
async function fixture(){const doc=await PDFDocument.create();const font=await doc.embedFont(StandardFonts.Helvetica);for(let i=1;i<=3;i++){const p=doc.addPage();p.drawText(`Pagina ${i} - materiale didattico`,{x:50,y:700,font,size:18});}return Buffer.from(await doc.save());}
test('PDF reale: importazione, divisione, salvataggio, estrazione, backup',async({page})=>{await page.goto('./');await expect(page.getByRole('heading',{name:'Laboratorio didattico'})).toBeVisible();await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});await expect(page.locator('#moduleCount')).toHaveText('1 dispense');await page.locator('#blockSize').fill('2');page.once('dialog',d=>d.accept());await page.locator('#split').click();await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await page.locator('#showPage').click();await expect(page.locator('#canvas')).toBeVisible();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 1'}).click();const d=await download;const {readFile}=await import('node:fs/promises');const out=await PDFDocument.load(await readFile(await d.path()));expect(out.getPageCount()).toBe(2);const backup=page.waitForEvent('download');await page.locator('#backup').click();const b=await backup;const bytes=await readFile(await b.path());await page.reload();await page.getByRole('button',{name:/Manuale/}).click();await expect(page.locator('#moduleCount')).toHaveText('2 dispense');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');});

test('scambio ChatGPT: istruzioni, importazione, revisione e persistenza',async({page})=>{
 await page.goto('./');await page.locator('#pdfInput').setInputFiles({name:'Manuale.pdf',mimeType:'application/pdf',buffer:await fixture()});await expect(page.locator('#editor')).toBeVisible({timeout:30000});
 const d=page.waitForEvent('download');await page.locator('#promptDownload').click();const {readFile}=await import('node:fs/promises');const prompt=await readFile(await (await d).path(),'utf8');const projectId=prompt.match(/"projectId": "([^"]+)"/)[1],moduleId=prompt.match(/"moduleId": "([^"]+)"/)[1];expect(prompt).toContain('Pagina 1 - materiale didattico');
 const packet={format:'k9-didactic-questions-v1',projectId,moduleId,start:1,end:3,questions:[{type:'single',polarity:'positive',difficulty:'easy',family:'pagina',question:'Quale dicitura compare nella prima pagina?',options:['Pagina 1 - materiale didattico','Pagina 2','Pagina 3','Pagina 4'],correct:[0],page:1,evidence:'Pagina 1 - materiale didattico',explanation:'La prima pagina contiene questa dicitura.'}]};
 const importFile=async obj=>page.locator('#packageInput').setInputFiles({name:'domande.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await importFile(packet);await expect(page.locator('#bankCount')).toHaveText('1 domande · 0 approvate');await expect(page.locator('#split')).toBeDisabled();await page.getByRole('button',{name:'Approva domanda',exact:true}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');await importFile(packet);await expect(page.locator('#status')).toContainText('duplicata');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
 const b=page.waitForEvent('download');await page.locator('#backup').click();const bytes=await readFile(await (await b).path());await page.reload();await page.getByRole('button',{name:/Manuale/}).click();await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');await page.locator('#backupInput').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:bytes});await expect(page.locator('#status')).toContainText('Backup importato');await expect(page.locator('#bankCount')).toHaveText('1 domande · 1 approvate');
});

test('PWA: manifest, uso offline e persistenza del progetto',async({page,context})=>{
 await page.goto('./');
 const manifest=await page.evaluate(async()=>await (await fetch('./manifest.webmanifest')).json());
 expect(manifest.display).toBe('standalone');expect(manifest.scope).toBe('./');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:45000});
 await expect(page.locator('#pwaStatus')).toContainText('offline');
 await context.setOffline(true);
 try{
   await page.reload();await expect(page.getByRole('heading',{name:'Laboratorio didattico'})).toBeVisible();
   await page.locator('#pdfInput').setInputFiles({name:'Offline.pdf',mimeType:'application/pdf',buffer:await fixture()});
   await expect(page.locator('#editor')).toBeVisible({timeout:30000});
   await page.locator('#save').click();await expect(page.locator('#status')).toContainText('salvato');
   await page.locator('#showPage').click();await expect(page.locator('#canvas')).toBeVisible();
   const download=page.waitForEvent('download');await page.getByRole('button',{name:'Scarica dispensa 1'}).click();await download;
   await page.reload();await page.getByRole('button',{name:/Offline/}).click();await expect(page.locator('#moduleCount')).toHaveText('1 dispense');
 }finally{await context.setOffline(false);}
});
