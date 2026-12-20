'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
function core(native){
 const ctx=vm.createContext({TextEncoder,TextDecoder,crypto:webcrypto,Blob,atob,btoa,...(native?{CompressionStream,DecompressionStream}:{})});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),ctx);
 return ctx.ProofRoster;
}
const api=core(true), js=core(false);
const read=x=>JSON.stringify(x);
const checks=[];
const test=(k,fn)=>checks.push([k,fn]);
test('Legacy v1 fixture from original release',async()=>{
 const ref=JSON.parse(fs.readFileSync(path.join(__dirname,'legacy.json'),'utf8'));
 for(const codec of [api,js])for(const [mode,hash] of Object.entries(ref)){
  const out=await codec.readLink(hash);
  assert.equal(read(out.model),read(api.proofModel(api.demo(mode))));
  assert.equal(out.language,'ru');
 }
});
test('Local weight and ignored fields excluded',()=>{
 const d=api.demo('wrestle'),m=api.proofModel(d);
 assert(!m[2].includes('weight'));
 d.rows[0][2]='101';assert.equal(read(api.proofModel(d)),read(m));
});
test('CIS sizes, slash ambiguity and normalization',()=>{
 for(const [size,height] of [['48–50 / 170–176',''],['48-50','170/176'],['48‑50/170-176','170-176']]){
 const d=api.dimensions({size,height});assert(d.sizeOK&&d.heightOK);assert.equal(d.key,'48-50/170-176');}
 assert(!api.dimensions({size:'48-50/170-176',height:'182-188'}).heightOK);
 assert(!api.dimensions({size:'50-48'}).sizeOK);
 assert(!api.dimensions({size:'48-50',height:'176-170'}).heightOK);
});
test('Workwear size is not a date',()=>{
 const d=api.demo('jacket');d.rows=[['А. НҰРОВ','МАСТЕР','48-50/170-176','','2']];
 const x=api.inspect(d);assert.equal(x.status[0],'ok');assert.equal(x.layout.total,2);
 d.rows[0][3]='182-188';assert.equal(api.inspect(d).layout.invalid,1);
});
test('Pair totals per physical blank',()=>{
 const d=api.demo('wrestle'),x=api.inspect(d);assert.equal(x.layout.total,16);
 for(const group of x.layout.groups)assert.equal(group.total,8);
 d.rows[0][4]='Red + Blue set';d.rows[0][5]='2';d.rules.invoice=18;
 assert.equal(api.inspect(d).mismatch,false);
 d.rows[0][4]='?';assert.equal(api.inspect(d).layout.invalid,1);
});
test('Both side selection and mixed-script safeguards',()=>{
 const d=api.demo('tee');d.roles.push('side');d.rows.forEach(row=>row.push('Спина'));
 const r=api.inspect(d);assert.equal(r.status[2],'error');
 assert(api.art('tee',r.items[0],'B').includes('MORGAN'));assert(!api.art('tee',r.items[0],'F').includes('VECTOR'));
});
test('Apparel stock unaffected by viewing side, visible print fields revise digest',async()=>{
 const d=api.demo('polo'),base=await api.digest(api.proofModel(d));api.art(d.mode,api.inspect(d).items[0],'F');
 assert.equal(base,await api.digest(api.proofModel(d)));d.rows[0][1]='TEA';
 assert.notEqual(base,await api.digest(api.proofModel(d)));
});
test('All exported SVGs are standalone 1–3 KB, with no executable content',()=>{
 for(const m of api.newModes)for(const face of ['B','F'])for(const a of ['R','B']){
   const r=api.inspect(api.demo(m)).items[0],s=api.art(m,r,face,a);
   assert(Buffer.byteLength(s)>=1024&&Buffer.byteLength(s)<=3000);
   assert(s.includes('viewBox="0 0 300 268"')&&!/href=|<image|<script/i.test(s));
   const bad=api.art(m,{...r,name:'<script>',ink:'url(https://a)',color:'url(https://b)'},face,a);
   assert(!/<script|https:/i.test(bad));
 }
});
test('Cyrillic and English headers',()=>{
 assert.equal(api.mapHeaders(['Фамилия','Код','Вес, кг','Размер','Угол','Кол-во']).join(','),'name,noc,weight,size,corner,qty');
 assert.equal(api.mapHeaders(['Name','Dept','Size','Height','Color','Ink','Side','Qty']).join(','),'name,dept,size,height,color,ink,side,qty');
});
for(const k of api.newModes)test('50 rows, native ↔ fallback · '+k,async()=>{
 const d=api.demo(k);
 d.rows=Array.from({length:50},(_,i)=>{const row=[...d.rows[i%10]]; row[0]=['МҰРАТ','LEE','ҚАЙРАТ','KIM','ОЛЕГ','ÉMILE'][i%6]+' '+(i+1);return row;});
 const m=api.proofModel(d), lengths=[];
 for(const [a,b] of [[api,js],[js,api]]){
  const url=await a.makeLink(m,'ru'),hash=new URL(url).hash;
  assert(url.length<=7600&&hash.startsWith('#v2.'));
  const round=await b.readLink(hash);assert.equal(read(m),read(round.model));
  await assert.rejects(b.readLink(hash.replace('#v2.','#v1.')));
  lengths.push(url.length);
 }
 console.log('  '+k+' | '+lengths.join(' | '));
});
test('50 high-entropy rows and 51-row orders require PDF',async()=>{
 const d=api.demo('tee');d.rows=Array.from({length:50},(_,i)=>['X'+i,'0','1','2','3','4','1']);
 for(const codec of [api,js]){
  d.rows[0][0]='X';d.rows.push([...d.rows[0]]);await assert.rejects(codec.makeLink(api.proofModel(d)),/pdf/);d.rows.pop();
  let x=91827;for(const r of d.rows)r[0]=Array.from({length:220},()=>String.fromCharCode(33+((x=x*16807%2147483647)%90))).join('');
  await assert.rejects(codec.makeLink(api.proofModel(d)),/pdf/);
 }
});

test('Hockey jersey mode · sleeve numbers, captain C/A mark and required number',()=>{
 const d=api.demo('hockey'),r=api.inspect(d);
 assert.equal(r.layout.total,10);
 const back=api.art('hockey',r.items[0],'B'),front=api.art('hockey',r.items[0],'F');
 assert.equal((back.match(/>91</g)||[]).length,3); // back number + 2 sleeve numbers
 assert.equal((front.match(/>91</g)||[]).length,2); // 2 sleeve numbers on front too
 assert(front.includes('>C<')&&front.includes('УРАЛ'));
 const miss=api.inspect({mode:'hockey',roles:['name','number','size','qty'],rows:[['ORLOV','','L','1']]});
 assert(miss.issues[0].some(x=>x.key==='missing'&&x.field==='number'));
});
test('Basketball 0 + 00 conflict (zeroPair) and NFHS / FIVB league rules',()=>{
 const roles=['name','number','size','team','qty'];
 const bball=api.inspect({mode:'tank',roles,rows:[['SMITH','0','L','A','1'],['JONES','00','XL','A','1'],['LEE','0','M','B','1']]});
 assert(bball.issues[0].some(x=>x.key==='zeroPair'));
 assert(bball.issues[1].some(x=>x.key==='zeroPair'));
 assert(!bball.issues[2].some(x=>x.key==='zeroPair'));
 const nfhs=api.inspect({mode:'tank',roles,rows:[['SMITH','25','L','A','1'],['JONES','26','L','A','1']],rules:{...api.defaults,league:'nfhs'}});
 assert(!nfhs.issues[0].some(x=>x.key==='leagueNum'));
 assert(nfhs.issues[1].some(x=>x.key==='leagueNum'));
 const fivb=api.inspect({mode:'team',roles,rows:[['SMITH','20','L','A','1'],['JONES','24','L','A','1']],rules:{...api.defaults,league:'fivb'}});
 assert(!fivb.issues[0].some(x=>x.key==='leagueNum'));
 assert(fivb.issues[1].some(x=>x.key==='leagueNum'));
});
test('UWW § 2.4.2 long uppercase surname offers Title Case fix and B&W R/B band mark',()=>{
 const d=api.demo('wrestle'),r=api.inspect(d);
 const longIssue=r.issues[4].find(x=>x.key==='long'&&x.field==='name');
 assert.equal(longIssue.fix,'Nurmagambetov');
 assert(api.art('wrestle',r.items[0],'B','R').includes('>R<'));
 assert(api.art('wrestle',r.items[0],'B','B').includes('>B<'));
});
test('GOST 31399-2009 dual-size step warning catches odd or wide steps',()=>{
 const roles=['name','dept','size','height','qty'];
 const clean=api.inspect({mode:'jacket',roles,rows:[['ОРЛОВ','ИТР','48-50','170-176','1']]});
 assert(!clean.issues[0].some(x=>x.key==='gostStep'));
 const odd=api.inspect({mode:'jacket',roles,rows:[['ОРЛОВ','ИТР','49-51','170-176','1']]});
 assert(odd.issues[0].some(x=>x.key==='gostStep'&&x.level==='warn'));
 const wide=api.inspect({mode:'vest',roles,rows:[['ОРЛОВ','ИТР','48-52','170-176','1']]});
 assert(wide.issues[0].some(x=>x.key==='gostStep'&&x.level==='warn'));
});

(async()=>{let n=0;for(const [key,run]of checks){try{await run();n++;console.log('PASS',key);}catch(e){console.error('FAIL',key,e.message);process.exitCode=1;}}console.log(n+'/'+checks.length);})();
