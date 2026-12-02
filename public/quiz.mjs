import {compact,normalizeBank} from './didactic.mjs';
const familyKey=q=>compact(q.family).toLocaleLowerCase('it').replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/gu,' ').trim();
export function availableQuestions(bank,{moduleId='all',difficulty='all',type='all'}={}){return new Set((bank||[]).filter(q=>q.status==='approved'&&(moduleId==='all'||q.moduleId===moduleId)&&(difficulty==='all'||q.difficulty===difficulty)&&(type==='all'||q.type===type)).map(q=>familyKey(q)||q.id)).size;}
function shuffle(items,random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function createQuiz(p,{count,moduleId='all',difficulty='all',type='all'},random=Math.random){
 if(!Number.isInteger(count)||count<1||count>100)throw Error('Scegli da 1 a 100 domande.');
 const candidates=normalizeBank(p.bank,p).filter(q=>q.status==='approved'&&(moduleId==='all'||q.moduleId===moduleId)&&(difficulty==='all'||q.difficulty===difficulty)&&(type==='all'||q.type===type));
 const families=new Set(),out=[];for(const q of shuffle(candidates,random)){const key=familyKey(q)||q.id;if(families.has(key))continue;families.add(key);const indices=q.type==='boolean'?[0,1]:shuffle(q.options.map((_,i)=>i),random);out.push({...q,options:indices.map(i=>q.options[i]),correct:indices.map((i,j)=>q.correct.includes(i)?j:-1).filter(j=>j>=0)});if(out.length===count)break;}
 if(out.length!==count)throw Error(`Disponibili ${out.length} famiglie approvate con questi filtri: riduci il numero di domande.`);
 return {title:p.title,createdAt:new Date().toISOString(),questions:out};
}
export function gradeQuiz(quiz,answers){
 const rows=quiz.questions.map(q=>{const raw=answers[q.id]||[];if(!Array.isArray(raw)||new Set(raw).size!==raw.length||raw.some(i=>!Number.isInteger(i)||i<0||i>=q.options.length)||(q.type!=='multiple'&&raw.length>1))throw Error('Risposta non valida');const selected=[...raw].sort((a,b)=>a-b),correct=selected.length===q.correct.length&&selected.every((v,i)=>v===q.correct[i]);return {question:q,selected,correct,unanswered:!selected.length};});
 const correct=rows.filter(r=>r.correct).length,total=rows.length;if(!total)throw Error('Prova vuota');return {total,correct,wrong:total-correct,unanswered:rows.filter(r=>r.unanswered).length,percent:Math.round(correct/total*10000)/100,rows};
}
