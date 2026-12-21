'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const src=read('app.js');
function runtime(native){
 const scope=vm.createContext({TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,Blob,atob,btoa,
   ...(native?{CompressionStream,DecompressionStream}:{})});
 vm.runInContext(src.replace('globalThis.ProofRoster=core;', 'globalThis.ProofRoster={...core,localWords,localeCode};'),scope);
 return scope.ProofRoster;
}
const a=runtime(true), b=runtime(false);
const langs=['en','ru','de','es','zh','ja','ko'];
const words=a.localWords;
for(const [k,row] of Object.entries(words)){
 assert.equal(row.length,langs.length-2,k);
 assert(row.every(value=>value.trim()),k);
}
for(const m of src.matchAll(/\bt\(('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,/g)){
 const k=vm.runInNewContext(m[1]);assert(Object.hasOwn(words,k),'Missing UI translation: '+k);
}
for(const [lc,file] of langs.map(l=>[l,l==='en'?'index.html':l+'/index.html'])){
 const html=read(file);
 const links=Array.from(html.matchAll(/<a [^>]*data-lang="(\w+)"[^>]*>([^<]+)<\/a>/g));
 assert.deepEqual(links.map(x=>x[1]),langs,file+' nav order');
 assert.deepEqual(links.map(x=>x[2]),['EN','RU','DE','ES','中文','日本語','한국어'],file+' nav labels');
 assert(html.includes('languages.css'));
 assert(!html.includes('<span lang="'),file+' pure single-language DOM');
 for(const lang of langs){
   const hl=lang==='zh'?'zh-Hans':lang;
   const target=lang==='en'?'https://blackpirat888.github.io/ProofRoster/':'https://blackpirat888.github.io/ProofRoster/'+lang+'/';
   assert(html.includes('hreflang="'+hl+'" href="'+target+'"'),file+' hreflang '+hl);
 }
}
for(const file of ['csv-roster-check/index.html','proof/index.html','legal/index.html','gallery.html']){
 const html=read(file);
 const count=lang=>html.split('<span lang="'+lang+'">').length-1;
 assert(count('en')>0);
 const buttons=Array.from(html.matchAll(/<button [^>]*data-lang="(\w+)"[^>]*>([^<]+)<\/button>/g));
 assert.deepEqual(buttons.map(x=>x[1]),langs,file+' order');
 assert.deepEqual(buttons.map(x=>x[2]),['EN','RU','DE','ES','中文','日本語','한국어'],file+' language labels');
 assert(html.includes('languages.css'));
 for(const lang of langs){
   assert.equal(count(lang),count('en'),file+' '+lang);
   assert(html.includes('data-'+lang+'="'),file+' metadata');
   const hl=lang==='zh'?'zh-Hans':lang;
   if(file!=='gallery.html' && file!=='proof/index.html') assert(html.includes('hreflang="'+hl+'"'),file+' alternate '+hl);
   assert(read('languages.css').includes('html:not([lang|='+lang+'])'),file+' visibility rules');
 }
}
for(const code of ['zh-Hans','zh_CN','zh-sg'])assert.equal(a.localeCode(code),'zh');
assert.equal(a.localeCode('ja-JP'),'ja');
assert.equal(a.localeCode('ko-KR'),'ko');
assert.equal(a.localeCode('unknown'),'');
assert.equal(a.localeCode('de-AT'),'de');
assert.equal(a.localeCode('es_MX'),'es');
assert.equal(a.localeCode('es-419'),'es');
for(const headers of [
 ['Spielername','Rückennummer','Größe','Mannschaft','Stückzahl'],
 ['Name','Trikotnummer','Groesse','Team','Stück'],
 ['Jugador','Número','Talla','Equipo','Unidades'],
 ['Apellido','Numero','Talle','Plantilla','Cant.']
]) assert.deepEqual(Array.from(a.mapHeaders(headers)),['name','number','size','team','qty']);
assert.equal(a.corner('Rot'),'R');
assert.equal(a.corner('Rojo'),'R');
assert.equal(a.corner('Blau'),'B');
assert.equal(a.corner('Azul'),'B');
const list=['name','number','size','team','qty'];
const log=JSON.stringify;
async function run(){
 let checks=0;
 for(const [i,l] of langs.slice(2).entries()){
   const captain=['Kapitän','Capitán','队长','主将','주장'][i], deputy=['Vizekapitän','Subcapitán','副队长','副主将','부주장'][i];
   assert(a.art('hockey',{role:captain},'F').includes('>C</text>'));
   assert(a.art('hockey',{role:deputy},'F').includes('>A</text>'));
   const roles=Object.keys(a.fields).filter(k=>k!=='skip');
   const headers=roles.map(k=>words[a.fields[k][0]][i]);
   assert.deepEqual(Array.from(a.mapHeaders(headers)),roles,'Export headers: '+l);
   const [head,...rows]=a.parseCSV(a.decodeBytes(Buffer.from(read('examples/team-'+l+'.csv'))));
   assert.deepEqual(Array.from(a.mapHeaders(head)),list);
   assert.equal(rows[0][1],'07');
   assert.equal(rows[0][0],['Müller','Muñoz','李明','佐藤 葵','김민서'][i]);
   const d=a.demo('team');d.roles=list;d.rows=rows;d.title=['Süd','León','星光','青空','한강'][i];
   const model=a.proofModel(d),link=await a.makeLink(model,l);
   const opened=await b.readLink(new URL(link).hash);
   assert.equal(opened.language,l);
   assert.equal(log(opened.model),log(model));
   assert.equal(opened.model[3][0][1],'07');
   assert.equal(a.corner(['Paar','Par','一对','ペア','한 쌍'][i]),'RB');
   assert.equal(a.faces(['Beide','Ambas','双面','両面','양면'][i]),'FB');
   assert.equal(a.faces(['Vorderseite','Anverso','正面','前面','앞면'][i]),'F');
   assert.equal(a.faces(['Rückseite','Reverso','背面','背面','뒷면'][i]),'B');
   const examples=Array.from(read('csv-roster-check/index.html').matchAll(new RegExp('<pre lang="'+l+'">([^<]+)</pre>','g')));
   assert.equal(examples.length,2);
   for(const [n,m] of examples.entries()){
     const columns=a.mapHeaders(a.parseCSV(m[1].replaceAll('&quot;', '"'))[0]);
     assert.deepEqual(Array.from(columns),n?['line1','line2','line3','qty']:list);
   }
 }
 for(const mode of Object.keys(a.templates)){
   const d=a.demo(mode);
   d.title='Größe · Peña · 테스트 · 校正 · 校样 · Проверка';
   d.rows[0][0]='Müller Muñoz 김민서 佐藤 陈';
   const m=a.proofModel(d),hash=await a.digest(m);
   for(const lang of langs){
     for(const [encoder,decoder] of [[a,b],[b,a]]){
       const url=await encoder.makeLink(m,lang);
       const p=await decoder.readLink(new URL(url).hash);
       assert.equal(p.hash,hash);
       assert.equal(p.language,lang);
       assert.equal(log(p.model),log(m));
       checks++;
     }
   }
 }
 console.log('PASS: '+Object.keys(words).length+' UI strings, 11 pages, 5 localized CSV files, 10 guide examples, '+checks+' cross-codec proof link round trips.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
