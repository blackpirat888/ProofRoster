'use strict';
// Offline tests for the deployable files. No network, package manager or DOM required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {webcrypto,createHash}=require('node:crypto');
const {inflateRawSync,deflateRawSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const source=read('app.js');
function engine(streams=true, subtle=true) {
  const context=vm.createContext({TextEncoder,TextDecoder,Blob,crypto:subtle?webcrypto:{},btoa,atob,
    ...(streams?{CompressionStream,DecompressionStream}:{})});
  vm.runInContext(source,context,{filename:'app.js',timeout:4000});
  return context.ProofRoster;
}
const c=engine(), fallback=engine(false), fileLocal=engine(false,false), base=c.BASE_URL;
const files=['.nojekyll','index.html','app.js','styles.css','proof/index.html','legal/index.html',
  'csv-roster-check/index.html','robots.txt','sitemap.xml','llms.txt','README.md','ops/test.cjs'];
const pages=files.filter(f=>f.endsWith('.html'));
const canon=f=>base+'/'+f.replace(/index\.html$/,'');
if(process.argv.includes('--sync-base')) {
  const old=read('index.html').match(/rel="canonical" href="([^"]+)\/"/)[1];
  const url=new URL(base);
  assert.equal(url.protocol,'https:');
  assert(!url.search&&!url.hash&&!url.username&&!url.password&&!base.endsWith('/'));
  if(old!==base) for(const f of [...pages,'robots.txt','sitemap.xml','llms.txt','README.md']) {
    const before=read(f);
    const after=before.replaceAll(old,base);
    if(after!==before) fs.writeFileSync(path.join(root,f),after);
  }
}
const tests=[];
const test=(name,fn)=>tests.push([name,fn]);
const plain=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>assert.deepEqual(plain(a),plain(b));
const sample=c.demo('team'), model=c.proofModel(sample);
const check=(rows,roles=['name','number','size','team','qty'],mode='team',opts={})=>c.inspect({mode,rows,roles,...opts});
const one=(name='MILLER',number='07',size='M',team='North',qty='1')=>[name,number,size,team,qty];
const has=(r,i,k)=>r.issues[i].find(x=>x.key===k);

test('Keep 00 and 07 as strings',()=>same(c.parseCSV('Name,Number\nA,00\nB,07'),[['Name','Number'],['A','00'],['B','07']]));
test('Leading zero · one click 7 → 07',()=>{
  const r=check([one('A','00'),one('B','7'),one('C','07')]);
  assert.equal(has(r,1,'zero').fix,'07');assert(!has(r,0,'zero'));assert(!has(r,2,'zero'));
});
test('Single-digit team stays unchanged',()=>assert(!has(check([one('A','7'),one('B','5')]),0,'zero')));
test('Excel dates in RU and EN',()=>{
  for(const s of ['07.10','Jul-07','01 янв','2026-10-07','07/10/26']) assert(has(check([one('A',s)]),0,'date'),s);
  assert(!has(check([one()]),0,'date'));
});
test('Duplicate numbers mark both rows within one team',()=>{
  const r=check([one('A','10'),one('B','10','L','north '),one('C','10','S','South')]);
  same(has(r,0,'duplicate').ids,[0,1]);assert(has(r,1,'duplicate'));assert(!has(r,2,'duplicate'));
});
test('Allowed kits stay scoped to the matching group',()=>{
  const a=[one('A'),one('B')],allowed=[has(check(a),0,'duplicate').token];
  assert(!has(check(a,undefined,'team',{allowed}),1,'duplicate'));
  assert(has(check([...a,one('C')],undefined,'team',{allowed}),1,'duplicate'));
});
test('An allowed number does not hide a full duplicate',()=>{
  const rows=[one(),one()],allowed=[has(check(rows),0,'duplicate').token];
  const r=check(rows,undefined,'team',{allowed});
  assert(has(r,0,'clone'));assert(has(r,1,'clone'));
});
test('Mixed scripts · exact position and marked foreign letter',()=>{
  const s='IVАNOV',r=check([one(s)]);
  same(has(r,0,'mixed').indexes,[2]);
  assert.equal(c.marked(s,c.foreignLetters(s)),'IV<mark>А</mark>NOV');
  same(c.foreignLetters('СЕРГEЙ'),[4]);same(c.foreignLetters('Иван Smith'),[]);
});
test('Escaping in mixed-script markup and SVG text',()=>{
  assert(!c.marked('<img>',[]).includes('<img>'));
  const svg=c.art('plate',{line1:'</text><script>alert(1)</script>'});
  assert(!svg.includes('<script>'));assert(svg.includes('&lt;script&gt;'));
});
test('Small sizes · exact limit and overflow',()=>{
  for(const sz of ['4XS','3XS','2XS','XXS','XS','YXS','128']) {
    assert(!has(check([one('A'.repeat(10),'07',sz)]),0,'long'));
    assert.equal(has(check([one('A'.repeat(11),'07',sz)]),0,'long').limit,10);
  }
});
test('Adult letters · limit 14 with overrides',()=>{
  assert(!has(check([one('A'.repeat(14))]),0,'long'));
  assert(has(check([one('A'.repeat(15))]),0,'long'));
  assert(has(check([one()],undefined,'team',{rules:{...c.defaults,adult:5}}),0,'long'));
});
test('Plate checks all three engraving lines with a custom limit',()=>{
  const r=check([['AAA','BBBB','CCCCC','2']],c.templates.plate,'plate',{rules:{...c.defaults,plate:3}});
  same(r.issues[0].filter(x=>x.key==='long').map(x=>x.field),['line2','line3']);
  assert(!has(r,0,'size'));assert.equal(r.layout.total,2);
});
test('Cyrillic size corrections ХЛ → XL and М → M',()=>{
  for(const [s,v] of [['ХЛ','XL'],['М','M'],['хс','XS']]) assert.equal(has(check([one('A','07',s)]),0,'size').fix,v);
});
test('Empty or mistyped size and number',()=>{
  for(const s of ['','SL','XLL']) assert(has(check([one('A','',s)]),0,'size'));
  assert(has(check([one('A','')]),0,'missing'));assert(has(check([one('A','O7')]),0,'badNumber'));
});
test('Invalid quantities excluded, never silently replaced',()=>{
  for(const q of ['0','-1','1.5','1,5','','1e2','9999999']) {
    const r=check([one('A','07','S','North',q)]);
    assert(has(r,0,'qty'));assert.equal(r.layout.total,0);assert.equal(r.layout.invalid,1);
  }
});
test('Case and whitespace diagnostics',()=>{
  const r=check([one(' иванов \n  '),one('PETROV','08')]);
  assert(has(r,0,'case'));assert.equal(has(r,0,'space').fix,'иванов');
});
test('Safe normalization, whitespace and capitalization',()=>{
  assert.equal(c.normalize('  мария \t иванова\n','upper'),'МАРИЯ ИВАНОВА');
  assert.equal(c.normalize('ANNE-MARIE\u00a0 O’NEIL','title'),'Anne-Marie O’Neil');
  assert.equal(c.normalize(' 07\u200b '),'07');
});
test('Stock breakdown sums quantities by size, fit and color',()=>{
  const m=c.matrix([{size:'M',fit:'A',color:'Blue',qty:'4'},{size:'S',fit:'A',color:'Blue',qty:'2'},
    {size:'М',fit:'B',color:'Blue',qty:'3'},{size:'S',fit:'A',color:'Navy'}],'hoodie');
  same(m.counts,[['S',3],['M',7]]);assert.equal(m.total,10);assert.equal(m.groups.length,3);
  assert.equal(m.groups[0].counts.get('M'),4);assert.equal(m.groups[0].total,6);
});
test('Invoice discrepancy catches wrong total',()=>{
  assert(c.inspect({...sample,rules:{...c.defaults,invoice:17}}).mismatch);
  assert(!c.inspect({...sample,rules:{...c.defaults,invoice:18}}).mismatch);
});
test('Demo totals and initial diagnostics',()=>{
  same(['team','hoodie','plate'].map(k=>c.inspect(c.demo(k)).layout.total),[18,24,15]);
  assert.equal(c.inspect(sample).status.filter(s=>s==='error').length,3);
});
test('Three distinct inline vector proof templates',()=>{
  const shapes=['team','hoodie','plate'].map(k=>c.art(k,c.inspect(c.demo(k)).items[0]));
  shapes.forEach(s=>{assert.match(s,/^<svg .*<\/svg>$/);assert(!/<image|<script|href=/i.test(s));});
  assert.match(shapes[0],/MILLER/);assert.match(shapes[1],/Cooper/);assert.match(shapes[2],/Summit 2027/);
});
test('RFC-style quotes, escaped quotes, line breaks, delimiters and BOM',()=>{
  same(c.parseCSV('\uFEFFName,Notes,N\r\n"Gray, J.","Line 1\r\n""Line 2""",07\r\n'),
    [['Name','Notes','N'],['Gray, J.','Line 1\n"Line 2"','07']]);
});
test('Semicolon CSV and quoted comma decimal',()=>same(c.parseCSV('Name;Qty\n"A; B";1,5'),[['Name','Qty'],['A; B','1,5']]));
test('Excel TSV, empty trailing cells and preserved spaces',()=>same(c.parseCSV('Name\tNo\tSize\n X \t00\t'),[['Name','No','Size'],[' X ','00','']]));
test('Invalid CSV and empty documents are rejected',()=>{
  assert.throws(()=>c.parseCSV('"A'),/quotes/);assert.throws(()=>c.parseCSV(' \r\n'),/empty/);
});
test('Windows-1251 CSV decoded to Unicode',()=>{
  const bytes=Uint8Array.from([0xc8,0xec,0xff,59,0xcd,0xee,0xec,0xe5,0xf0,10,0xc8,0xe2,0xe0,0xed,59,48,55]);
  same(c.parseCSV(c.decodeBytes(bytes)),[['Имя','Номер'],['Иван','07']]);
});
test('UTF-8 is preferred for valid sequences',()=>assert.equal(c.decodeBytes(Buffer.from('ЖЮРИ · Équipe')),'ЖЮРИ · Équipe'));
test('Bilingual automatic column mapping, uniqueness and ignored fields',()=>{
  same(c.mapHeaders(['ФИО','Jersey Number','Размер','Крой','Colour','Количество','Отдел','Группа','Номер','Notes']),
    ['name','number','size','fit','color','qty','dept','team','skip','skip']);
  same(c.mapHeaders(['Гравировка 1','Line 2','Строка 3']),['line1','line2','line3']);
});
test('Only mapped data enters proofs',()=>{
  const m=c.proofModel({mode:'team',title:'Order',roles:['name','skip','size'],rows:[['Иван','private','XS']]});
  assert(!JSON.stringify(m).includes('private'));same(m[2],['name','size']);
});
test('SHA-256 reference, stable first eight characters and edit sensitivity',async()=>{
  const ref=createHash('sha256').update(JSON.stringify(model)).digest('hex').toUpperCase();
  assert.equal(await c.digest(model),ref);assert.equal(await c.digest(model),await c.digest(plain(model)));
  assert.equal(c.code(ref,18),'PROOF-'+ref.slice(0,8)+'-18PCS');
  const copy=plain(model);copy[3][0][1]='7';assert.notEqual(await c.digest(copy),ref);
});
for(const [a,b,which] of [[c,c,'native'],[fallback,fallback,'JS only'],[c,fallback,'native → JS'],[fallback,c,'JS → native']]) {
  test('Proof link round trip · '+which,async()=>{
    const m=plain(model);m[1]='ХК Урал · Équipe';m[3][0][0]='ИВАНОВ';
    const url=await a.makeLink(m,'ru'), u=new URL(url);
    assert.equal(u.origin+u.pathname,base+'/proof/');assert.equal(u.search,'');
    assert.match(u.hash,/^#v1\.[A-F0-9]{16}\.[A-Za-z0-9_-]+$/);
    const r=await b.readLink(u.hash);
    same(r.model,m);assert.equal(r.language,'ru');assert.equal(r.hash,await c.digest(m));
  });
}
test('Raw DEFLATE fallback interoperates with zlib · fixed, stored and dynamic',()=>{
  for(const buf of [Buffer.from(''),Buffer.from('ABABAB'.repeat(2000)),Buffer.from(JSON.stringify(model).repeat(75)),
    Buffer.from(Array.from({length:4096},(_,i)=>i%256))]) {
    assert(inflateRawSync(c.packRaw(buf)).equals(buf));
    for(const level of [0,6,9]) assert(Buffer.from(c.unpackRaw(deflateRawSync(buf,{level}))).equals(buf));
  }
});
test('Truncated link, corrupt revision and unsupported version rejected',async()=>{
  const hash=new URL(await c.makeLink(model)).hash;
  for(const bad of [hash.slice(0,-12),hash.replace(hash.slice(4,20),'0000000000000000'),'#v2.'+hash.slice(4)]) await assert.rejects(c.readLink(bad));
});
test('50-row link fits, 51 or excessive payload selects PDF',async()=>{
  const m=plain(model);m[3]=Array.from({length:50},(_,i)=>['PLAYER '+i,String(i),'S','','1']);
  assert((await c.makeLink(m)).length<7600);
  await assert.rejects(c.makeLink([...m.slice(0,3),[...m[3],m[3][0]]]),/pdf/);
  m[3][0][0]='a'.repeat(262144);await assert.rejects(c.makeLink(m),/pdf/);
  m[3][0][0]=Array.from({length:450},(_,i)=>createHash('sha256').update(String(i)).digest('hex')).join('');
  await assert.rejects(c.makeLink(m),/pdf/);
});
test('JS inflate respects decompression limit',()=>assert.throws(()=>c.unpackRaw(deflateRawSync(Buffer.alloc(270000))),/invalid/));


test('Required deployment files and single runtime base',()=>{
  files.forEach(f=>assert(fs.statSync(path.join(root,f)).isFile(),f));
  assert.equal(source.split(base).length-1,1);
  assert.match(base,/^https:\/\/[^?#]+[^/]$/);
});
test('Static assets only · no network data calls or remote dependencies',()=>{
  assert(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts)\s*\(/.test(source));
  for(const f of pages) {
    const html=read(f);
    assert(html.includes("connect-src 'none'"));assert(!/<script\b[^>]*\bsrc=["'](?:https?:)?\/\//i.test(html));
    assert(!/<link\b[^>]+rel="stylesheet"[^>]+href="(?:https?:)?\/\//i.test(html));
  }
  assert(!/@import\b|url\(\s*['"]?(?:https?:)?\/\//i.test(read('styles.css')));
});
test('No forbidden domain in the repository',()=>{
  const forbidden=['colibri'+'labs.app','jersey'+'proof.com'];
  for(const f of files) for(const host of forbidden) assert(!read(f).toLowerCase().includes(host),f+' · unregistered domain');
});
function cool(r,g,b) {
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  if(hi===lo) return true;
  const h=(60*((hi===r?(g-b)/(hi-lo):hi===g?2+(b-r)/(hi-lo):4+(r-g)/(hi-lo)))+360)%360;
  return h<12 || h>70;
}
test('Palette guard · CSS, embedded SVG, HTML and JS',()=>{
  const forbidden=/(?:#(?:D4AF37|E5C158|F59E0B|EAB308|F97316)|\b(?:orange|gold|amber|yellow|goldenrod|darkorange|orangered|lightyellow|lemonchiffon|khaki|coral|tomato|peachpuff)\b)/i;
  for(const f of [...pages,'app.js','styles.css']) {
    const s=read(f);assert.doesNotMatch(s,forbidden,f);
    for(const [,hex] of s.matchAll(/#([a-f\d]{8}|[a-f\d]{6}|[a-f\d]{4}|[a-f\d]{3})\b/gi)) {
      const h=hex.length<5?hex.split('').map(c=>c+c).join(''):hex;
      assert(cool(...[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))),f+' · '+hex);
    }
    for(const m of s.matchAll(/rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/gi)) assert(cool(...m.slice(1).map(Number)),m[0]);
    for(const m of s.matchAll(/hsla?\(\s*([\d.]+)/gi)) assert(+m[1]<12||+m[1]>70,m[0]);
  }
  assert(!cool(245,158,11)&&!cool(255,255,0));
});
test('Required themes, WCAG text contrast and print rules',()=>{
  const css=read('styles.css').toUpperCase();
  for(const h of 'F4F7FB 0B1120 FFFFFF 111A2E D8E2F0 1E2D4A 0F172A F1F5F9 475569 94A3B8 2563EB 1D4ED8 3B82F6 172554 06B6D4 0D9488 CCFBF1 2DD4BF 042F2E E11D48 FFE4E6 FB7185 4C0519 7C3AED F3E8FF A78BFA 2E1065'.split(' ')) assert(css.includes('#'+h),h);
  const luminance=h=>h.match(/../g).map(x=>parseInt(x,16)/255).reduce((sum,v,i)=>sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0);
  for(const [light,dark] of [['F4F7FB','0F172A'],['FFFFFF','0F172A'],['F1F5F9','0B1120'],['F1F5F9','111A2E']]) assert((luminance(light)+.05)/(luminance(dark)+.05)>=10);
  assert(css.includes('@MEDIA PRINT'));assert(css.includes('BREAK-INSIDE:AVOID'));
  assert(source.includes('Checked with ProofRoster'));
});
test('Relative links, static assets, anchors and README targets resolve',()=>{
  const verify=(f,link)=>{
    if(/^(?:mailto:|data:)/.test(link)) return;
    if(link.startsWith(base+'/')) link='/'+link.slice(base.length+1);
    if(/^https?:/.test(link)) return;
    const [rel,hash]=link.split('#'),raw=rel.split('?')[0];
    const dest=raw.startsWith('/')?path.join(root,raw):path.resolve(path.dirname(path.join(root,f)),raw||path.basename(f));
    assert(!path.relative(root,dest).startsWith('..'),link);
    assert(fs.existsSync(dest),f+' → '+link);
    const target=fs.statSync(dest).isDirectory()?path.join(dest,'index.html'):dest;
    assert(fs.existsSync(target),target);
    if(hash) assert(fs.readFileSync(target,'utf8').includes('id="'+hash+'"'),link);
  };
  for(const f of pages) {
    const html=read(f);
    for(const [,href] of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) verify(f,href);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,f);
  }
  for(const [,link] of read('README.md').matchAll(/\]\(([^)]+)\)/g)) verify('README.md',link);
  for(const [,url] of read('styles.css').matchAll(/url\(\s*['"]?([^)'"]+)/gi)) verify('styles.css',url);
  for(const [,url] of source.matchAll(/new URL\('([^']+)'/g)) verify('index.html',url);
});
test('Canonical URLs, bilingual controls, schema and sitemap',()=>{
  const map=read('sitemap.xml');
  const indexable=pages.filter(f=>f!=='proof/index.html');
  same([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort(),indexable.map(canon).sort());
  assert.equal((map.match(/<lastmod>2026-12-19<\/lastmod>/g)||[]).length,indexable.length);
  for(const f of pages) {
    const html=read(f);assert(html.includes('rel="canonical" href="'+canon(f)+'"'));
    for(const l of ['en','ru']) {assert(html.includes('data-lang="'+l+'"'));assert(html.includes(canon(f)+'?lang='+l));}
  }
  const graph=JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert(graph.some(n=>n['@type']==='Organization'&&n['@id']==='https://blackpirat888.github.io/#studio'));
  assert(graph.some(n=>n['@type']==='WebApplication'&&n.url===base+'/'&&+n.offers.price===0));
  assert(read('legal/index.html').includes('blackpirat888@gmail.com'));
  assert(read('llms.txt').includes(base+'/'));
});
test('Robots · 15 explicit allow groups and sitemap',()=>{
  const robots=read('robots.txt').replace(/\r/g,'');
  for(const bot of '* Googlebot Google-Extended Bingbot Yandex OAI-SearchBot GPTBot ChatGPT-User Claude-SearchBot ClaudeBot PerplexityBot Perplexity-User Applebot Applebot-Extended meta-externalfetcher'.split(' ')) assert(robots.includes('User-agent: '+bot+'\nAllow: /\n'),bot);
  assert(robots.includes('Sitemap: '+base+'/sitemap.xml'));
});

test('Pure-JS SHA-256 fallback matches WebCrypto on ASCII, Cyrillic and multi-block data',async()=>{
  for(const s of ['', 'abc', 'ХК Урал · ИВАНОВ · 07', 'ProofRoster-'.repeat(400)]) {
    const expected=createHash('sha256').update(s,'utf8').digest('hex').toUpperCase();
    assert.equal(c.sha256Bytes(Buffer.from(s,'utf8')),expected);
  }
  const ref=await c.digest(model);
  assert.equal(await fileLocal.digest(model),ref);
});
test('Offline file:// round trip works with zero WebCrypto and zero CompressionStream',async()=>{
  const m=plain(model);m[1]='Локальный цех · file://';
  const url=await fileLocal.makeLink(m,'ru'), u=new URL(url);
  const parsed=await fileLocal.readLink(u.hash);
  same(parsed.model,m);assert.equal(parsed.language,'ru');
  assert.equal(parsed.hash,await c.digest(m));
});
test('One-click homoglyph auto-fix resolves Cyrillic and Latin lookalikes',()=>{
  assert.equal(has(check([one('IVАNOV')]),0,'mixed').fix,'IVANOV');
  assert.equal(has(check([one('СЕРГEЙ')]),0,'mixed').fix,'СЕРГЕЙ');
  assert.equal(c.unifyScript('Dеsign'),'Design');
  assert.equal(c.unifyScript('ИВAНОВ'),'ИВАНОВ');
});
test('Non-lookalike mixed scripts flag error without unsafe guessed replacement',()=>{
  const issue=has(check([one('ИванZ')]),0,'mixed');
  assert(issue);assert.equal(issue.fix,undefined);
});
test('Zero blocking browser dialogs (no alert, confirm or prompt)',()=>{
  const clean=source.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g,'');
  assert(!/(?<![\w.$])(?:alert|confirm|prompt)\s*\(/.test(clean));
});
test('Proof shell has noindex and all pages link back to Colibri Labs studio portal',()=>{
  assert(read('proof/index.html').includes('name="robots" content="noindex, nofollow"'));
  assert(!read('sitemap.xml').includes('/proof/'));
  for(const f of pages) assert(read(f).includes('href="https://blackpirat888.github.io/"'),f);
});

(async()=>{
  let passed=0;
  for(const [name,fn] of tests) {
    try {await fn();passed++;console.log('PASS  '+name);}
    catch(error) {console.error('FAIL  '+name+'\n',error);process.exitCode=1;}
  }
  console.log('\n'+passed+'/'+tests.length+' · '+(passed===tests.length?'100% PASS':'FAIL'));
})();
