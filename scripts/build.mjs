import {cp,mkdir,rm,access} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
await mkdir('dist/vendor',{recursive:true});
for(const f of ['pdf.mjs','pdf.worker.mjs']) await cp(`node_modules/pdfjs-dist/legacy/build/${f}`,`dist/vendor/${f}`);
for(const f of ['cmaps','standard_fonts','wasm']) await cp(`node_modules/pdfjs-dist/${f}`,`dist/vendor/${f}`,{recursive:true});
await cp('node_modules/pdf-lib/dist/pdf-lib.min.js','dist/vendor/pdf-lib.min.js');
for(const pkg of ['pdfjs-dist','pdf-lib']){let found=false;for(const name of ['LICENSE','LICENSE.md','LICENSE.txt']){const path=`node_modules/${pkg}/${name}`;try{await access(path);}catch{continue;}await cp(path,`dist/vendor/LICENSE-${pkg}`);found=true;break;}if(!found)throw Error(`Licenza ${pkg} non trovata`);}
console.log('Build pronto in dist/');
