import {normalizeRoster,normalizeQuizPreferences} from './registry.mjs';
import {normalizeSheetRegistry} from './quiz.mjs';
import {normalizeSelection,pageRuns,checkCoverage} from './pages.mjs';
import {normalizeArchive,settings} from './assessment.mjs';
import {normalizeBank,normalizeRequests} from './didactic.mjs';
export const MAX_BYTES=40*1024*1024;
export const MAX_PAGES=600;
export const uid=()=>crypto.randomUUID();
export const titleOf=(name)=>name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' ').trim().slice(0,160)||'Nuovo progetto';
export const cleanTitle=(s)=>String(s??'').trim().slice(0,160);
export function splitEven(n,size=12){
 if(!Number.isInteger(n)||n<1||n>MAX_PAGES||!Number.isInteger(size)||size<1)throw Error('Intervallo non valido');
 const out=[];for(let start=1;start<=n;start+=size)out.push({id:uid(),title:`Dispensa ${String(out.length+1).padStart(2,'0')}`,start,end:Math.min(start+size-1,n)});return out;
}
export function splitOutline(n,outline){
 const sorted=[...outline].filter(x=>Number.isInteger(x.page)&&x.page>=1&&x.page<=n&&cleanTitle(x.title)).sort((a,b)=>a.page-b.page);
 const unique=sorted.filter((x,i)=>i===0||x.page!==sorted[i-1].page);
 if(!unique.length)return splitEven(n);
 if(unique[0].page>1)unique.unshift({page:1,title:'Introduzione'});
 return unique.map((x,i)=>({id:uid(),title:cleanTitle(x.title),start:x.page,end:i+1<unique.length?unique[i+1].page-1:n}));
}
// A slide-by-slide outline is not a chapter outline. Keep the explicit index option.
export function isDenseSlideOutline(n,outline){
 const slides=outline.filter(o=>/^\s*(slide|diapositiva)\s*\d+\b/i.test(o.title)&&Number.isInteger(o.page)&&o.page>=1&&o.page<=n);
 return n>=4&&new Set(slides.map(o=>o.page)).size>=Math.ceil(n*0.75);
}
export function splitSelected(n,size,selection){
 if(!Number.isInteger(size)||size<1)throw Error('Intervallo non valido');
 const out=[];for(const r of pageRuns(selection,n))for(let start=r.start;start<=r.end;start+=size)out.push({id:uid(),title:`Dispensa ${String(out.length+1).padStart(2,'0')}`,start,end:Math.min(start+size-1,r.end)});return out;
}
export function outlineSelected(n,outline,selection){
 if(selection==null)return splitOutline(n,outline);
 const runs=pageRuns(selection,n),original=splitOutline(n,outline),out=[];
 for(const r of runs)for(const m of original){const start=Math.max(r.start,m.start),end=Math.min(r.end,m.end);if(start<=end)out.push({...m,id:uid(),start,end});}return out;
}
export function suggestModules(n,outline,selection){return isDenseSlideOutline(n,outline)?splitSelected(n,4,selection):outline.length?outlineSelected(n,outline,selection):splitSelected(n,12,selection);}
export function mergeAdjacent(modules,index){
 const a=modules[index],b=modules[index+1];
 if(!a||!b||!Number.isInteger(a.start)||!Number.isInteger(a.end)||!Number.isInteger(b.start)||!Number.isInteger(b.end)||a.start>a.end||b.start>b.end||a.end+1!==b.start)throw Error('Le dispense devono essere consecutive e valide.');
 return [...modules.slice(0,index),{...a,end:b.end},...modules.slice(index+2)];
}
export function checkModules(modules,n,selection){
 if(selection!=null){
  const errors=[],ids=new Set();if(!Array.isArray(modules)||!modules.length)return ['Aggiungi almeno una dispensa.'];
  for(const [i,m] of modules.entries()){if(!m||typeof m.id!=='string'||ids.has(m.id))errors.push(`Dispensa ${i+1}: identificativo non valido.`);else ids.add(m.id);if(!cleanTitle(m?.title))errors.push(`Dispensa ${i+1}: titolo mancante.`);}
  try{const e=checkCoverage(modules,selection,n);if(e)errors.push(e);}catch(e){errors.push(e.message);}return errors;
 }
 const errors=[];const seen=new Set();let expected=1;
 if(!Array.isArray(modules)||!modules.length)return ['Aggiungi almeno una dispensa.'];
 for(const [i,m] of modules.entries()){
  if(!m||typeof m.id!=='string'||seen.has(m.id))errors.push(`Dispensa ${i+1}: identificativo non valido.`);else seen.add(m.id);
  if(!cleanTitle(m?.title))errors.push(`Dispensa ${i+1}: titolo mancante.`);
  if(!Number.isInteger(m?.start)||!Number.isInteger(m?.end)||m.start<1||m.end>n||m.start>m.end){errors.push(`Dispensa ${i+1}: pagine non valide.`);continue;}
  if(m.start!==expected)errors.push(`Dispensa ${i+1}: attesa pagina ${expected}, trovata ${m.start}.`);
  expected=m.end+1;
 }
 if(expected!==n+1)errors.push('Le dispense devono coprire tutte le pagine del documento.');return errors;
}
export function filename(s){return cleanTitle(s).replace(/[^\p{L}\p{N} ._-]/gu,'_').replace(/^\.+/,'').slice(0,100)||'documento';}
export function validateProject(p){
 if(!p||p.schema!==1||typeof p.id!=='string'||!cleanTitle(p.title)||typeof p.sourceName!=='string'||!(p.pdf instanceof Blob)||p.pdf.size<5||p.pdf.size>MAX_BYTES||!Array.isArray(p.pages)||!p.pages.length||p.pages.length>MAX_PAGES||!p.pages.every(x=>typeof x==='string')||!Array.isArray(p.outline)||!p.outline.every(o=>o&&typeof o.title==='string'&&Number.isInteger(o.page)&&o.page>=1&&o.page<=p.pages.length)||checkModules(p.modules,p.pages.length,p.selectedPages).length)throw Error('Progetto non valido o incompatibile.');
 normalizeSelection(p.selectedPages,p.pages.length);
 return p;
}
export function normalizeProject(p){validateProject(p);return {schema:1,id:p.id,title:cleanTitle(p.title),sourceName:p.sourceName.slice(0,240),pdf:p.pdf,pages:p.pages,selectedPages:normalizeSelection(p.selectedPages,p.pages.length),outline:p.outline.map(o=>({title:cleanTitle(o.title),page:o.page})),modules:p.modules.map(m=>({id:m.id,title:cleanTitle(m.title),start:m.start,end:m.end})),bank:normalizeBank(p.bank,p),generationRequests:normalizeRequests(p.generationRequests),assessments:normalizeArchive(p.assessments),assessmentSettings:settings(p.assessmentSettings),roster:normalizeRoster(p.roster),quizPreferences:normalizeQuizPreferences(p.quizPreferences),sheetRegistry:normalizeSheetRegistry(p.sheetRegistry,p.assessments||[]),revision:Number.isSafeInteger(p.revision)&&p.revision>=0?p.revision:0,createdAt:typeof p.createdAt==='string'?p.createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};}
export function arrayToBase64(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
export function base64ToArray(s){if(typeof s!=='string'||s.length>Math.ceil(MAX_BYTES/3)*4)throw Error('Backup troppo grande o non valido');const b=atob(s);return Uint8Array.from(b,c=>c.charCodeAt(0));}

// A plan edit never changes source pages or historical assessment snapshots.
// Validate the old bank, the complete new plan and all reassigned questions before returning.
export function reconcilePlan(p,modules){
 const errors=checkModules(modules,p.pages.length,p.selectedPages);
 if(errors.length)throw Error(errors.join(' '));
 const oldBank=normalizeBank(p.bank,p);
 const next=modules.map(m=>({id:m.id,title:cleanTitle(m.title),start:m.start,end:m.end}));
 const byPage=new Map();for(const m of next)for(let page=m.start;page<=m.end;page++)byPage.set(page,m.id);
 const reassigned=oldBank.map(q=>{const moduleId=byPage.get(q.page);if(!moduleId)throw Error('Pagina di una domanda assente dal nuovo piano.');return {...q,moduleId};});
 const bank=normalizeBank(reassigned,{...p,modules:next});
 return {modules:next,bank};
}
