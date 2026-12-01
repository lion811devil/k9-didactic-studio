let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('k9-didactic-studio-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};resolve(r.result)};r.onerror=()=>{dbPromise=null;reject(r.error)};r.onblocked=()=>{dbPromise=null;reject(Error('Chiudi le altre schede dell’app e riprova.'))};});return dbPromise;}
async function tx(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('projects',mode);let req;try{req=fn(t.objectStore('projects'));}catch(e){reject(e);return}t.oncomplete=()=>resolve(req.result);t.onerror=()=>reject(t.error||req.error);t.onabort=()=>reject(t.error||Error('Salvataggio interrotto'));});}
export const all=()=>tx('readonly',s=>s.getAll());
export const put=p=>tx('readwrite',s=>s.put(p));
export const remove=id=>tx('readwrite',s=>s.delete(id));
