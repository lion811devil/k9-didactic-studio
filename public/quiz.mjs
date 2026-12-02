import {compact,normalizeBank} from './didactic.mjs';
const familyKey=q=>compact(q.family).toLocaleLowerCase('it').replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/gu,' ').trim();
export function availableQuestions(bank,{moduleId='all',difficulty='all',type='all'}={}){return new Set((bank||[]).filter(q=>q.status==='approved'&&(moduleId==='all'||q.moduleId===moduleId)&&(difficulty==='all'||q.difficulty===difficulty)&&(type==='all'||q.type===type)).map(q=>familyKey(q)||q.id)).size;}
function shuffle(items,random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function candidatesFor(p,{count,moduleId='all',difficulty='all',type='all'}){
 if(!Number.isInteger(count)||count<1||count>100)throw Error('Scegli da 1 a 100 domande.');
 const candidates=normalizeBank(p.bank,p).filter(q=>q.status==='approved'&&(moduleId==='all'||q.moduleId===moduleId)&&(difficulty==='all'||q.difficulty===difficulty)&&(type==='all'||q.type===type));
 const groups=new Map();for(const q of candidates){const k=familyKey(q)||q.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);}
 if(groups.size<count)throw Error(`Disponibili ${groups.size} famiglie approvate con questi filtri: riduci il numero di domande.`);
 return [...groups.values()];
}
function reorder(q,indices){return {...q,options:indices.map(i=>q.options[i]),correct:indices.map((i,j)=>q.correct.includes(i)?j:-1).filter(j=>j>=0)};}
function randomOptions(q,random){return reorder(q,q.type==='boolean'?[0,1]:shuffle(q.options.map((_,i)=>i),random));}
function quizOf(p,questions){return {title:p.title,createdAt:new Date().toISOString(),questions};}
export function createQuiz(p,{count,moduleId='all',difficulty='all',type='all'},random=Math.random){
 if(!Number.isInteger(count)||count<1||count>100)throw Error('Scegli da 1 a 100 domande.');
 const candidates=normalizeBank(p.bank,p).filter(q=>q.status==='approved'&&(moduleId==='all'||q.moduleId===moduleId)&&(difficulty==='all'||q.difficulty===difficulty)&&(type==='all'||q.type===type));
 const families=new Set(),out=[];for(const q of shuffle(candidates,random)){const key=familyKey(q)||q.id;if(families.has(key))continue;families.add(key);const indices=q.type==='boolean'?[0,1]:shuffle(q.options.map((_,i)=>i),random);out.push({...q,options:indices.map(i=>q.options[i]),correct:indices.map((i,j)=>q.correct.includes(i)?j:-1).filter(j=>j>=0)});if(out.length===count)break;}
 if(out.length!==count)throw Error(`Disponibili ${out.length} famiglie approvate con questi filtri: riduci il numero di domande.`);
 return {title:p.title,createdAt:new Date().toISOString(),questions:out};
}
// Signatures describe the visible sheet, not record IDs, candidate, dates or answer keys.
const questionKey=q=>compact(q.question).toLocaleLowerCase('it').replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/gu,' ').trim();
const optionKey=s=>compact(s).toLocaleLowerCase('it');
const orderKey=qs=>JSON.stringify(qs.map(questionKey));
const setKey=qs=>JSON.stringify(qs.map(questionKey).sort());
export const sheetSignature=qs=>JSON.stringify(qs.map(q=>[questionKey(q),q.options.map(optionKey)]));
// Lazy enumeration: an unused signature is found after at most the number of
// occupied signatures + 1 distinct candidates. No arbitrary random retry cap.
function* combinations(items,n,start=0,prefix=[]){
 if(!n){yield prefix;return;}
 for(let i=start;i<=items.length-n;i++)yield* combinations(items,n-1,i+1,[...prefix,items[i]]);
}
function* product(groups,i=0,prefix=[]){
 if(i===groups.length){yield prefix;return;}
 for(const value of groups[i])yield* product(groups,i+1,[...prefix,value]);
}
function* permutations(items,prefix=[]){
 if(!items.length){yield prefix;return;}
 for(let i=0;i<items.length;i++)yield* permutations([...items.slice(0,i),...items.slice(i+1)],[...prefix,items[i]]);
}
function* selections(groups,count,quota=null,keyOf=q=>q.difficulty){
 if(!quota){for(const combo of combinations(groups,count))yield* product(combo);return;}
 // Match category slots to distinct families. Prune impossible branches before enumerating.
 function possible(start,left){const slots=Object.entries(left).flatMap(([k,n])=>Array(n).fill(k)),matched=new Map();const keys=groups.map(g=>new Set(g.map(keyOf)));function assign(k,seen){for(let i=start;i<groups.length;i++)if(keys[i].has(k)&&!seen.has(i)){seen.add(i);if(!matched.has(i)||assign(matched.get(i),seen)){matched.set(i,k);return true;}}return false;}return slots.every(k=>assign(k,new Set()));}
 function* visit(start,left,prefix){if(prefix.length===count){yield prefix;return;}if(!possible(start,left))return;for(let i=start;i<=groups.length-(count-prefix.length);i++)for(const q of groups[i]){const k=keyOf(q);if(!(left[k]>0))continue;yield* visit(i+1,{...left,[k]:left[k]-1},[...prefix,q]);}}
 yield* visit(0,quota,[]);
}
// Exact visible signatures, retained independently of the assessment archive.
export function registryEntry(qs){return [setKey(qs),orderKey(qs),sheetSignature(qs)];}
export function normalizeSheetRegistry(rows=[],archive=[]){if(!Array.isArray(rows))throw Error('Registro schede non valido.');const map=new Map();for(const r of [...rows,...archive.map(r=>registryEntry(r.questions))]){if(!Array.isArray(r)||r.length!==3||r.some(x=>typeof x!=='string'||!x.length))throw Error('Firma scheda non valida.');map.set(r[2],r);}const out=[...map.values()];if(out.length>20000||new TextEncoder().encode(JSON.stringify(out)).length>20*1024*1024)throw Error('Registro unicità pieno: conserva il progetto e crea una nuova edizione.');return out;}
export function quotaFeasible(bank,config){if(config.invalidQuota)return false;if(!config.quotas)return true;const groups=new Map();for(const q of bank||[]){if(q.status!=='approved'||(config.moduleId!=='all'&&config.moduleId!=null&&q.moduleId!==config.moduleId)||(config.type!=='all'&&config.type!=null&&q.type!==config.type))continue;const k=familyKey(q)||q.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);}const slots=Object.entries(config.quotas).flatMap(([k,n])=>Array(n).fill(k)),matched=new Map(),g=[...groups.values()];function assign(k,seen){for(let i=0;i<g.length;i++)if(!seen.has(i)&&g[i].some(q=>q.difficulty===k)){seen.add(i);if(!matched.has(i)||assign(matched.get(i),seen)){matched.set(i,k);return true;}}return false;}return slots.length===config.count&&slots.every(k=>assign(k,new Set()));}
function alternatives(q,random){const indices=q.options.map((_,i)=>i);return q.type==='boolean'?[reorder(q,indices)]:Array.from(permutations(shuffle(indices,random)),a=>reorder(q,a));}
export function distinctQuizzes(p,config,n,history=p.assessments||[],random=Math.random){
 const original=candidatesFor(p,config),sets=new Set(),orders=new Set(),visible=new Set(),usage=new Map();
 function remember(qs){sets.add(setKey(qs));orders.add(orderKey(qs));visible.add(sheetSignature(qs));for(const q of qs){const k=questionKey(q);usage.set(k,(usage.get(k)||0)+1);}}
 for(const r of history)remember(r.questions);
 for(const [set,order,sig] of p.sheetRegistry||[]){sets.add(set);orders.add(order);visible.add(sig);}
 const used=q=>usage.get(questionKey(q))||0, out=[];
 let quota=config.quotas||null,keyOf=q=>q.difficulty;
 if(quota&&(!Object.values(quota).every(n=>Number.isInteger(n)&&n>=0)||Object.values(quota).reduce((a,b)=>a+b,0)!==config.count))throw Error('Quote prova non valide.');
 if(config.balanced){const first=selections(shuffle(original,random).map(g=>shuffle(g,random)),config.count,quota,keyOf).next().value;if(!first)throw Error('Banca insufficiente per le quote richieste.');keyOf=q=>JSON.stringify([q.difficulty,q.moduleId,q.type]);quota={};for(const q of first){const k=keyOf(q);quota[k]=(quota[k]||0)+1;}}
 for(let i=0;i<n;i++){
  // Least-used questions first; shuffle ties to avoid a fixed question pattern.
  const groups=shuffle(original,random).map(g=>shuffle(g,random).sort((a,b)=>used(a)-used(b))).sort((a,b)=>used(a[0])-used(b[0]));
  let chosen=null;const oldSets=[];
  for(const qs of selections(groups,config.count,quota,keyOf)){
   if(!sets.has(setKey(qs))){chosen=shuffle(qs,random).map(q=>randomOptions(q,random));break;}
   oldSets.push(qs);
  }
  if(!chosen){
   const oldOrders=[];
   outer:for(const qs of oldSets)for(const order of permutations(shuffle(qs,random))){
    if(!orders.has(orderKey(order))){chosen=order.map(q=>randomOptions(q,random));break outer;}
    oldOrders.push(order);
   }
   if(!chosen){
    outer:for(const order of oldOrders)for(const variant of product(order.map(q=>alternatives(q,random)))){
     if(!visible.has(sheetSignature(variant))){chosen=variant;break outer;}
    }
   }
  }
  if(!chosen)throw Error(`Banca insufficiente: disponibili solo ${i} nuove schede distinte rispetto all’archivio. Riduci il numero di schede o aggiungi domande approvate. Nessuna scheda del lotto è stata creata.`);
  // The final guard also covers any unexpected signature collision.
  if(visible.has(sheetSignature(chosen)))throw Error('Impossibile creare una scheda distinta. Nessuna scheda del lotto è stata creata.');
  remember(chosen);out.push(quizOf(p,chosen));
 }
 return out;
}
export function gradeQuiz(quiz,answers){
 const rows=quiz.questions.map(q=>{const raw=answers[q.id]||[];if(!Array.isArray(raw)||new Set(raw).size!==raw.length||raw.some(i=>!Number.isInteger(i)||i<0||i>=q.options.length)||(q.type!=='multiple'&&raw.length>1))throw Error('Risposta non valida');const selected=[...raw].sort((a,b)=>a-b),correct=selected.length===q.correct.length&&selected.every((v,i)=>v===q.correct[i]);return {question:q,selected,correct,unanswered:!selected.length};});
 const correct=rows.filter(r=>r.correct).length,total=rows.length;if(!total)throw Error('Prova vuota');return {total,correct,wrong:total-correct,unanswered:rows.filter(r=>r.unanswered).length,percent:Math.round(correct/total*10000)/100,rows};
}
