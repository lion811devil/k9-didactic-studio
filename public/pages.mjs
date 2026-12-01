// Physical PDF page numbers (1-based), never renumbered after selection.
// null/undefined means the entire original document (legacy projects).
function pageCount(n){if(!Number.isInteger(n)||n<1||n>600)throw Error('Numero di pagine non valido.');}
export function normalizeSelection(value,n){
 pageCount(n);if(value==null)return null;
 if(!Array.isArray(value)||!value.length||value.length>n||value.some((p,i)=>!Number.isInteger(p)||p<1||p>n||(i>0&&p<=value[i-1])))throw Error('Selezione pagine non valida.');
 return value.length===n?null:[...value];
}
export function parseSelection(text,n){
 pageCount(n);if(typeof text!=='string'||text.length>5000)throw Error('Selezione pagine non valida.');
 if(!text.trim())return null;
 const pages=new Set();for(const part of text.split(',')){
  const match=part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/u);
  if(!match)throw Error('Usa pagine o intervalli separati da virgole, ad esempio 3-10, 15, 20-30.');
  const a=Number(match[1]),b=Number(match[2]??match[1]);
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<a||b>n)throw Error(`Intervallo ${part.trim()} non valido: il PDF ha ${n} pagine.`);
  for(let i=a;i<=b;i++)pages.add(i);
 }return normalizeSelection([...pages].sort((a,b)=>a-b),n);
}
export function pageNumbers(selection,n){return normalizeSelection(selection,n)??Array.from({length:n},(_,i)=>i+1);}
export function pageRuns(selection,n){const out=[];for(const p of pageNumbers(selection,n)){const r=out.at(-1);if(r&&r.end+1===p)r.end=p;else out.push({start:p,end:p});}return out;}
export function formatSelection(selection,n){return pageRuns(selection,n).map(r=>r.start===r.end?String(r.start):`${r.start}-${r.end}`).join(', ');}
export function intervalAllowed(start,end,selection,n){return Number.isInteger(start)&&Number.isInteger(end)&&start>=1&&end>=start&&end<=n&&pageRuns(selection,n).some(r=>start>=r.start&&end<=r.end);}
export function checkCoverage(modules,selection,n){
 const wanted=pageNumbers(selection,n);let index=0;
 for(const m of modules){if(!intervalAllowed(m?.start,m?.end,selection,n))return 'Intervallo non valido: contiene pagine escluse o inesistenti.';
  for(let page=m.start;page<=m.end;page++){if(wanted[index++]!==page)return 'Le dispense devono coprire le pagine selezionate in ordine, una sola volta.';}
 }return index===wanted.length?'':'Mancano pagine selezionate nel piano.';
}
export function selectedText(p,start=1,end=p.pages.length){return pageNumbers(p.selectedPages,p.pages.length).filter(page=>page>=start&&page<=end).map(page=>({page,text:p.pages[page-1]}));}
