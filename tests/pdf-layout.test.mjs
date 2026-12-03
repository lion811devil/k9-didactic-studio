// Unit-level PDF layout spy. Uses a simulated engine to check geometry and field
// names without the external browser dependencies; real AcroForms are exercised by Playwright.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fieldNames} from '../public/assessment.mjs';
import {makeQuizPDF} from '../public/pdf.mjs';
const docs=[];
const font={encodeText:()=>{},widthOfTextAtSize:(s,size)=>[...s].length*size*.53};
function documentSpy(){
 const pages=[],fields=new Map();
 const field=(name,type)=>{assert.ok(!fields.has(name));const obj={name,type,value:'',readonly:false,widgets:[],setMaxLength(){},setText(v){this.value=v;},setFontSize(s){this.fontSize=s;},enableReadOnly(){this.readonly=true;},enableMultiline(){},updateAppearances(){},addToPage(p,o){this.widgets.push({...o,page:pages.indexOf(p)});},addOptionToPage(v,p,o){this.addToPage(p,o);}};fields.set(name,obj);return obj;};
 const d={pages,fields,embedFont:async()=>font,embedPng:async()=>({scaleToFit:()=>({width:48,height:48})}),getForm:()=>({createTextField:n=>field(n,'text'),createRadioGroup:n=>field(n,'radio'),createCheckBox:n=>field(n,'check'),updateFieldAppearances(){}}),addPage(size){const p={size,text:[],drawText(s,o){this.text.push({s,...o});},drawRectangle(){},drawLine(){},drawImage(){}};pages.push(p);return p;},getPages:()=>pages,getPageCount:()=>pages.length,save:async()=>new Uint8Array([37,80,68,70,45])};docs.push(d);return d;
}
globalThis.PDFLib={PDFDocument:{create:async()=>documentSpy()},StandardFonts:{Helvetica:'regular',HelveticaBold:'bold'},rgb:(...a)=>a};
globalThis.document={createElement:()=>({}),head:{append:s=>s.onload()}};
globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
const q={id:'q',type:'single',question:'Qual è il riferimento del campione odoroso?',options:['Riferimento individuale','Temperatura','Vento','Terreno'],correct:[0],page:1,evidence:'Il campione odoroso fornisce il riferimento individuale.',explanation:'Fornisce un riferimento individuale.'};
const quiz={id:'2b2505bb-5b71-4eb0-9b53-1b1a022d9edf',studentCode:'K9-C-5981F82EE5DF41BEB4DEEC00CFA094EF',candidate:'Nome Corsista',title:'Manuale Mantrailing',createdAt:'2026-12-02T00:00:00.000Z',threshold:90,questions:[q,{...q,id:'q2',type:'multiple',correct:[0,1]}]};
test('PDF layout simulato: identificativi unici e campi interattivi legacy invariati',async()=>{await makeQuizPDF(quiz,'sheet');const d=docs.at(-1),texts=d.pages.flatMap(p=>p.text.map(x=>x.s));assert.equal(texts.filter(x=>x==='Codice prova').length,1);assert.equal(texts.filter(x=>x.includes(quiz.id)).length,0);assert.equal(texts.filter(x=>x==='Codice corsista').length,1);assert.deepEqual([...d.fields.keys()].sort(),fieldNames(quiz).sort());for(const [k,v] of [['k9_id',quiz.id],['k9_student',quiz.studentCode],['k9_candidate',quiz.candidate]]){assert.equal(d.fields.get(k).value,v);assert.equal(d.fields.get(k).readonly,true);}for(const f of d.fields.values())for(const w of f.widgets){assert.ok(w.x>=0&&w.x+w.width<=595.28&&w.y>=42&&w.y+w.height<=841.89);}});
test('PDF layout simulato: anonimo compilabile, soluzioni e report con identità non duplicata',async()=>{await makeQuizPDF({...quiz,studentCode:undefined,candidate:''},'sheet');let d=docs.at(-1);assert.equal(d.fields.get('k9_candidate').readonly,false);assert.equal(d.fields.has('k9_student'),false);await makeQuizPDF(quiz,'key');d=docs.at(-1);assert.equal(d.fields.size,0);assert.equal(d.pages.flatMap(p=>p.text).filter(x=>x.s.includes(quiz.id)).length,1);const result={percent:0,correct:0,total:2,wrong:2,unanswered:2,rows:[{correct:false,selected:[]},{correct:false,selected:[]}]};await makeQuizPDF(quiz,'report',result);d=docs.at(-1);assert.equal(d.pages.flatMap(p=>p.text).filter(x=>x.s.includes(quiz.id)).length,1);assert.equal(d.fields.size,0);});
