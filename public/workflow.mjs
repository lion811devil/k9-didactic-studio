import {checkModules} from './core.mjs';
// The guided route is derived from actual data, not a manually checked flag.
export const stages=[
 {name:'Progetto',section:'projectSection'},
 {name:'Dispense',section:'dispenseSection'},
 {name:'Generazione',section:'aiPanel'},
 {name:'Revisione',section:'bankPanel'},
 {name:'Quiz ed esami',section:'quizPanel'},
 {name:'Archivio',section:'archivePanel'}
];
const stageBySection={projectsSection:0,empty:0,projectSection:0,dispenseSection:1,originalSection:1,aiPanel:2,bankPanel:3,quizPanel:4,archivePanel:5};
export function workflowState(section,p,{dirty=false,editing=false,returnToBank=false,awaitingResult=false}={}){
 const step=stageBySection[section]??0;
 const bank=p?.bank??[],approved=bank.filter(q=>q.status==='approved').length,proofs=p?.assessments?.length??0;
 const valid=!!p&&!!p.title?.trim()&&!checkModules(p.modules,p.pages.length,p.selectedPages).length;
 const base={step,total:stages.length,name:stages[step].name,approved,questions:bank.length,proofs,back:step?stages[step-1].section:(p&&section!=='projectsSection'?'projectsSection':null),next:null,label:'Continua',note:'',save:false};
 const route=(next,label,note,save=true)=>({...base,next,label,note,save:save&&dirty});
 const stop=(label,note)=>({...base,label,note});
 if(section==='installSection')return {...base,step:null,name:'Impostazioni',back:null,next:'projectsSection',label:'Torna ai progetti',note:'Installazione e uso offline.'};
 if(!p)return {...base,back:null,next:'@pdf',label:'Carica PDF',note:'Scegli un progetto salvato o carica un documento.'};
 if(section==='projectsSection'||section==='empty')return route('projectSection','Apri dati progetto','Controlla il progetto attivo.',false);
 if(section==='originalSection'&&returnToBank)return {...base,step:3,name:'Verifica fonte',back:'bankPanel',next:'bankPanel',label:'Torna alla revisione',note:'Confronta la fonte e ritorna alle domande.'};
 if(step===5)return route('quizPanel','Torna ai quiz',`${proofs} prove nell’archivio.`,false);
 if(editing)return stop('Applica il piano','Applica o annulla le modifiche alle dispense prima di proseguire.');
 if(!valid){if(!p.title?.trim())return step===0?stop('Inserisci il titolo','Inserisci il titolo del progetto.'):route('projectSection','Correggi il titolo','Il titolo del progetto è obbligatorio.',false);return step===1?stop('Correggi il piano','Verifica la copertura delle pagine.'):route('dispenseSection','Correggi il piano','Il piano delle dispense non è valido.',false);}
 if(step===0)return route('dispenseSection',dirty?'Salva e continua':'Continua alle dispense','Controlla titolo e pagine del progetto.');
 if(step===1)return route('aiPanel',dirty?'Salva e continua':'Genera domande','Controlla il piano e i titoli delle dispense.');
 if(step===2)return bank.length&&!awaitingResult?route('bankPanel','Rivedi le domande',`${bank.length} domande già presenti. Puoi importarne altre.`):route('@questions','Importa risultato JSON','Prepara le istruzioni, inviale all’AI scelta e importa il risultato.',false);
 if(step===3)return approved?route('quizPanel',dirty?'Salva e continua':'Crea una prova',`${approved} approvate su ${bank.length}. Verifica le bozze prima di approvarle.`):stop('Approva una domanda',bank.length?'Verifica le fonti e approva almeno una domanda.':'Torna alla generazione per importare le domande.');
 const pending=(p.assessments||[]).filter(r=>r.state==='draft').length;
 return proofs?route('archivePanel',dirty?'Salva e continua':'Apri archivio',pending?`${pending} prove da correggere. Compila qui o importa il PDF restituito.`:`${proofs} prove archiviate.`):stop('Genera una prova','Imposta la prova e premi Genera prova.');
}
export function moduleWindow(length,page,size=6){
 if(!Number.isInteger(length)||length<0||!Number.isInteger(size)||size<1)throw Error('Paginazione non valida');
 const count=Math.max(1,Math.ceil(length/size)),index=Math.max(0,Math.min(count-1,Number.isInteger(page)?page:0));
 return {index,count,start:index*size,end:Math.min(length,(index+1)*size)};
}
