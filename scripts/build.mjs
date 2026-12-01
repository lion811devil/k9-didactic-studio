import {cp,mkdir,rm,access} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
await mkdir('dist/vendor',{recursive:true});
for(const f of ['pdf.mjs','pdf.worker.mjs']) await cp(`node_modules/pdfjs-dist/legacy/build/${f}`,`dist/vendor/${f}`);
for(const f of ['cmaps','standard_fonts','wasm']) await cp(`node_modules/pdfjs-dist/${f}`,`dist/vendor/${f}`,{recursive:true});
await cp('node_modules/pdf-lib/dist/pdf-lib.min.js','dist/vendor/pdf-lib.min.js');
for(const pkg of ['pdfjs-dist','pdf-lib']){let found=false;for(const name of ['LICENSE','LICENSE.md','LICENSE.txt']){const path=`node_modules/${pkg}/${name}`;try{await access(path);}catch{continue;}await cp(path,`dist/vendor/LICENSE-${pkg}`);found=true;break;}if(!found)throw Error(`Licenza ${pkg} non trovata`);}
console.log('Build pronto in dist/');

// Inventario del build effettivo, inclusi motore PDF e risorse necessarie offline.
const {readdir,readFile,writeFile}=await import('node:fs/promises');
const {createHash}=await import('node:crypto');
async function files(dir,prefix=''){
  const list=[];
  for(const entry of await readdir(dir,{withFileTypes:true})){
    if(entry.name.startsWith('.')) continue;
    const rel=prefix+entry.name;
    if(entry.isDirectory()) list.push(...await files(`${dir}/${entry.name}`,rel+'/'));
    else if(entry.isFile()) list.push(rel);
  }
  return list.sort();
}
const assets=(await files('dist')).filter(f=>f!=='sw.js');
const sw=await readFile('dist/sw.js','utf8');
const hash=createHash('sha256').update(sw);
for(const file of assets) hash.update(file+'\0').update(await readFile(`dist/${file}`));
await writeFile('dist/sw.js',sw.replace('__K9_BUILD_HASH__',hash.digest('hex').slice(0,20)).replace('/*__K9_ASSETS__*/ []',JSON.stringify(assets)));
console.log(`PWA: ${assets.length} risorse incluse nel pacchetto offline`);
