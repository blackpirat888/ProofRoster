/* ProofRoster · Colibri Labs. Plain script for GitHub Pages and file://. */
(() => {
'use strict';
const BASE_URL = "https://blackpirat888.github.io/ProofRoster";
const MAX_ROWS = 5000, MAX_COLS = 50, MAX_BYTES = 5 * 1024 * 1024;
const MAX_URL = 7600, MAX_PROOF = 256 * 1024;
const defaults = {small:10, adult:14, plate:24, invoice:''};
const modes = ['team','hoodie','plate'];
const fields = {
  name:['Name','Имя'], number:['Number','Номер'], size:['Size','Размер'],
  role:['Role','Роль'], team:['Team','Команда'], qty:['Qty','Кол-во'],
  dept:['Department','Отдел'], fit:['Fit','Крой'], color:['Color','Цвет'],
  line1:['Line 1','Строка 1'], line2:['Line 2','Строка 2'], line3:['Line 3','Строка 3'],
  skip:['Ignore','Пропустить']
};
const templates = {
  team:['name','number','size','role','qty'],
  hoodie:['name','dept','size','fit','color','qty'],
  plate:['line1','line2','line3','qty']
};
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trim = v => String(v ?? '').replace(/[\u200B\uFEFF]/g,'').replace(/\s+/gu,' ').trim();
const caps = v => trim(v).toUpperCase();
function normalize(v, type) {
  if (type === 'title') return trim(v).toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_,p,c)=>p+c.toUpperCase());
  return type === 'upper' ? caps(v) : trim(v);
}
const alias = {
  name:'name|player|player name|full name|last name|surname|employee|back name|jersey name|name on back|print name|имя|фамилия|фамилия имя|фио|ф и о|игрок|сотрудник|надпись|имя на спине|фамилия на спине|персонализация',
  number:'no|#|№|number|num|player no|jersey|jersey no|jersey number|player number|shirt number|uniform number|номер|игровой номер|номер игрока|номер на спине|номер формы',
  role:'role|position|captain|роль|амплуа|позиция|капитан|должность',
  team:'team|group|club|squad|команда|клуб|группа|состав',
  size:'size|shirt size|jersey size|apparel size|размер|размер формы|размер изделия|ростовка|размер футболки',
  qty:'quantity|qty|count|pcs|units|amount|шт|количество|кол во|кол|тираж|количество шт',
  dept:'department|dept|division|отдел|подразделение',
  fit:'fit|cut|gender|style|крой|фасон|пол|модель',
  color:'color|colour|shirt color|цвет|цвет изделия',
  line1:'line 1|line1|engraving|engraving 1|engraving line 1|text 1|строка 1|строка1|гравировка|гравировка 1|текст 1|1 строка|первая строка',
  line2:'line 2|line2|engraving 2|engraving line 2|text 2|строка 2|строка2|гравировка 2|текст 2|2 строка|вторая строка',
  line3:'line 3|line3|engraving 3|engraving line 3|text 3|строка 3|строка3|гравировка 3|текст 3|3 строка|третья строка'
};
function mapHeaders(headers) {
  const seen = new Set();
  return headers.map(h => {
    const s = trim(h.toLowerCase().replace(/[._/-]/g,' '));
    const k = Object.keys(alias).find(k => alias[k].split('|').includes(s));
    if (!k || seen.has(k)) return 'skip';
    seen.add(k);
    return k;
  });
}
function decodeBytes(bytes) {
  try {return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch {return new TextDecoder('windows-1251').decode(bytes);}
}
// Count separators outside quoted fields across logical records.
function delimiter(s) {
  const scores = {'\t':[], ';':[], ',':[]};
  let quoted = false, n = 0;
  for (let i=0; i<s.length && n<12; i++) {
    const ch=s[i];
    if (ch==='"') {
      if (quoted && s[i+1]==='"') i++;
      else quoted=!quoted;
    } else if (!quoted) {
      if (ch==='\n' || (ch==='\r' && s[i+1]!=='\n')) n++;
      else if (Object.hasOwn(scores,ch)) scores[ch][n]=(scores[ch][n]||0)+1;
    }
  }
  const weight = a => a.filter(Boolean).length*1000 + (a[0]||0)*2 + Math.max(0,...a.filter(Boolean));
  return Object.keys(scores).sort((a,b)=>weight(scores[b])-weight(scores[a]))[0];
}
function parseCSV(text, sep) {
  const s = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  sep = sep || delimiter(s);
  const rows = [];
  let line=[], value='', quoted=false, closed=false;
  for (let i=0; i<=s.length; i++) {
    const ch=s[i] ?? '\n';
    if (quoted) {
      if (ch!=='"') value+=ch;
      else if(s[i+1]==='"') {value+='"'; i++;}
      else {quoted=false; closed=true;}
    } else if (ch===sep || ch==='\n') {
      line.push(value); value=''; closed=false;
      if (line.length>MAX_COLS) throw Error('limits');
      if(ch==='\n') {
        if(line.some(v=>v.trim())) rows.push(line);
        if(rows.length>MAX_ROWS+1) throw Error('limits');
        line=[];
      }
    } else if (closed) {
      if(!/\s/.test(ch)) throw Error('quotes');
    } else if(ch==='"' && value==='') quoted=true;
    else value+=ch;
  }
  if(quoted) throw Error('quotes');
  if(!rows.length) throw Error('empty');
  const width=rows.reduce((w,row)=>Math.max(w,row.length),0);
  for(const row of rows) while(row.length<width) row.push('');
  return rows;
}

function foreignLetters(text) {
  const bad=[];
  for(const m of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
    const latin=[], cyr=[];
    let pos=m.index;
    for (const c of m[0]) {
      if (/\p{Script=Latin}/u.test(c)) latin.push(pos);
      if (/\p{Script=Cyrillic}/u.test(c)) cyr.push(pos);
      pos+=c.length;
    }
    if (latin.length && cyr.length) bad.push(...(latin.length===cyr.length ? [...latin,...cyr] : latin.length>cyr.length ? cyr : latin));
  }
  return bad.sort((a,b)=>a-b);
}
function marked(s, indexes) {
  let start=0, html='';
  for (const i of indexes) {
    const c=String.fromCodePoint(s.codePointAt(i));
    html+=esc(s.slice(start,i))+'<mark>'+esc(c)+'</mark>';
    start=i+c.length;
  }
  return html+esc(s.slice(start));
}
const cyrToLat={'А':'A','В':'B','С':'C','Е':'E','Н':'H','К':'K','М':'M','О':'O','Р':'P','Т':'T','Х':'X','У':'Y','І':'I','Ј':'J','Ѕ':'S','а':'a','с':'c','е':'e','о':'o','р':'p','х':'x','у':'y','і':'i','ј':'j','ѕ':'s','к':'k'};
const latToCyr={'A':'А','B':'В','C':'С','E':'Е','H':'Н','K':'К','M':'М','O':'О','P':'Р','T':'Т','X':'Х','Y':'У','I':'І','a':'а','c':'с','e':'е','o':'о','p':'р','x':'х','y':'у','k':'к'};
function unifyScript(text) {
  return String(text ?? '').replace(/\p{L}[\p{L}\p{M}]*/gu, word => {
    let lat=0, cyr=0;
    for (const c of word) {
      if (/\p{Script=Latin}/u.test(c)) lat++;
      else if (/\p{Script=Cyrillic}/u.test(c)) cyr++;
    }
    if (!lat || !cyr || lat===cyr) return word;
    const map = lat > cyr ? cyrToLat : latToCyr;
    let out = '';
    for (const c of word) out += Object.hasOwn(map, c) ? map[c] : c;
    return foreignLetters(out).length ? word : out;
  });
}
const datePattern=/^(?:\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?|\d{4}-\d{1,2}-\d{1,2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|янв|фев|мар|апр|ма[йя]|ию[нл]|авг|сен|окт|ноя|дек)\p{L}*\.?[- .]\d{1,4}|\d{1,2}[- .](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|янв|фев|мар|апр|ма[йя]|ию[нл]|авг|сен|окт|ноя|дек)\p{L}*\.?(?: \d{2,4})?)$/iu;
const sizes=['4XS','3XS','2XS','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','OS'];
function sizeCode(v) {
  return caps(v).replace(/[ХЛМС]/g,c=>({'Х':'X','Л':'L','М':'M','С':'S'}[c]))
    .replace(/^X{2,8}([LS])$/,(_,a)=> (_.length-1)+'X'+a).replace(/^ONE SIZE$/,'OS');
}
const smallSize = v => /^(?:[234]?XS|Y\S+)$/.test(v) || /^\d{2,3}$/.test(v) && +v>=80 && +v<=152;
const validSize = v => sizes.includes(v) || /^Y(?:XS|S|M|L|XL)$/.test(v) || /^\d{2,3}$/.test(v) && +v>=20 && +v<=210;
const validQty = v => /^\d+$/.test(trim(v)) && +trim(v)>0 && +trim(v)<=999999;
const bySize=(a,b)=>{
  const weight=x=>sizes.includes(x)?sizes.indexOf(x):100;
  return weight(a)-weight(b) || a.localeCompare(b,'en',{numeric:true});
};
function asRecord(roles,row) {
  return Object.fromEntries(roles.flatMap((k,j)=> k==='skip'?[]:[[k,row[j]]]));
}
function matrix(records, mode) {
  let total=0, invalid=0;
  const counts=new Map(), groups=new Map();
  for(const r of records) {
    const qty=r.qty===undefined?'1':r.qty;
    if(!validQty(qty)) {invalid++; continue;}
    const q=Number(trim(qty));
    const size=mode==='plate' && !('size' in r)?'—':sizeCode(r.size)||'?';
    const fit=trim(r.fit)||'—', color=trim(r.color)||'—';
    const key=JSON.stringify([caps(fit),caps(color)]);
    if(!groups.has(key)) groups.set(key,{fit,color,counts:new Map(),total:0});
    const group=groups.get(key);
    group.counts.set(size,(group.counts.get(size)||0)+q);
    group.total+=q; total+=q;
    counts.set(size,(counts.get(size)||0)+q);
  }
  return {total,invalid,groups:[...groups.values()],counts:[...counts].sort(([a],[b])=>bySize(a,b))};
}
function inspect({mode,roles,rows,rules=defaults,allowed=[]}) {
  const items=rows.map(row=>asRecord(roles,row));
  const issues=items.map(()=>[]), nums=new Map(), full=new Map();
  const wide=items.some(r=>/^\d{2,}$/.test(trim(r.number)));
  const layout=matrix(items,mode);
  const nameFields=roles.filter(k=>['name','line1','line2','line3','dept'].includes(k));
  const caseStyles = new Map();
  for (const k of nameFields) {
    const counts=[0,0,0];
    for (const r of items) {
      const s=trim(r[k]);
      if(s.toUpperCase()!==s.toLowerCase()) counts[s===caps(s)?0:s===s.toLowerCase()?1:2]++;
    }
    caseStyles.set(k,counts.indexOf(Math.max(...counts)));
  }
  const group=(map,key,i)=>{if(!map.has(key)) map.set(key,[]); map.get(key).push(i);};
  items.forEach((r,i)=>{
    const report=(key,field,level='error',extra={})=>issues[i].push({key,field,level,...extra});
    const number=trim(r.number);
    if(number) {
      group(nums,JSON.stringify([caps(r.team),caps(number)]),i);
      if(wide && /^\d$/.test(number)) report('zero','number','warn',{fix:'0'+number});
      else if(!/^\d+$/.test(number) && !datePattern.test(number)) report('badNumber','number');
    } else if(mode==='team' && 'number' in r) report('missing','number');
    group(full,JSON.stringify(Object.values(r).map(caps)),i);
    const size=sizeCode(r.size);
    if(mode!=='plate' || 'size' in r) {
      if(!validSize(size)) report('size','size');
      else if(/[^\x00-\x7f]/.test(r.size) || trim(r.size)!==caps(r.size)) report('size','size','error',{fix:size});
    }
    if('qty' in r && !validQty(r.qty)) report('qty','qty');
    if(!trim(r[mode==='plate'?'line1':'name'])) report('missing',mode==='plate'?'line1':'name');
    for (const [k,v] of Object.entries(r)) {
      const s=trim(v);
      if(datePattern.test(s) && k!=='qty') report('date',k);
      const indexes=foreignLetters(v);
      if(indexes.length && k!=='size') {
        const unified=unifyScript(s);
        report('mixed',k,'error',unified!==s && !foreignLetters(unified).length?{indexes,fix:unified}:{indexes});
      }
      if(v!==s) report('space',k,'warn',{fix:s});
      if(!nameFields.includes(k)) continue;
      const limit=k.startsWith('line')?rules.plate:k==='name'?(smallSize(size)?rules.small:rules.adult):0;
      const length=Array.from(s.normalize('NFC')).length;
      if(limit && length>limit) report('long',k,'warn',{limit,length});
      if(s.toUpperCase()!==s.toLowerCase()) {
        const style=s===caps(s)?0:s===s.toLowerCase()?1:2;
        const typical=caseStyles.get(k);
        if(style!==typical) report('case',k,'warn',{fix:typical===0?caps(s):typical===1?s.toLowerCase():normalize(s,'title')});
      }
    }
  });
  const permits=new Set(allowed);
  for (const [key,ids] of nums) if(ids.length>1) {
    const token=JSON.stringify([key,ids.map(i=>[i,items[i].name])]);
    if(!permits.has(token)) for (const i of ids) issues[i].push({key:'duplicate',field:'number',level:'error',ids,token});
  }
  for (const ids of full.values()) if(ids.length>1) for(const i of ids) issues[i].push({key:'clone',field:roles.find(k=>k!=='skip'),level:'error',ids});
  const status=issues.map(list=>list.some(x=>x.level==='error')?'error':list.length?'warn':'ok');
  return {items,issues,status,layout,mismatch:rules.invoice!=='' && rules.invoice!=null && Number(rules.invoice)!==layout.total};
}
function proofModel({mode,title,roles,rows}) {
  const keep=roles.map((k,j)=>k==='skip'?-1:j).filter(j=>j>=0);
  return [mode,trim(title),keep.map(j=>roles[j]),rows.map(r=>keep.map(j=>r[j]))];
}
function checkModel(m) {
  if(!Array.isArray(m) || m.length!==4) throw Error('invalid');
  const [mode,title,roles,rows]=m;
  if (!modes.includes(mode) || typeof title!=='string' || !Array.isArray(roles) ||
      !roles.every(k=>typeof k==='string' && k!=='skip' && Object.hasOwn(fields,k)) ||
      new Set(roles).size!==roles.length || !roles.includes(mode==='plate'?'line1':'name') ||
      !Array.isArray(rows) || !rows.length || rows.length>50 ||
      !rows.every(r=>Array.isArray(r) && r.length===roles.length && r.every(s=>typeof s==='string'))) throw Error('invalid');
  if(rows.some(r=>roles.includes('qty') && !validQty(r[roles.indexOf('qty')]))) throw Error('invalid');
  return m;
}
const utf8=new TextEncoder();
const k256=Uint32Array.from([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);
function sha256Bytes(msg) {
  const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
  const bits=msg.length*8, pad=(((msg.length+9+63)>>6)<<6);
  const buf=new Uint8Array(pad), dv=new DataView(buf.buffer);
  buf.set(msg); buf[msg.length]=0x80;
  dv.setUint32(pad-8,Math.floor(bits/4294967296),false);
  dv.setUint32(pad-4,bits>>>0,false);
  const H=Uint32Array.from([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const W=new Uint32Array(64);
  for(let off=0;off<pad;off+=64) {
    for(let i=0;i<16;i++) W[i]=dv.getUint32(off+i*4,false);
    for(let i=16;i<64;i++) {
      const s0=rotr(W[i-15],7)^rotr(W[i-15],18)^(W[i-15]>>>3);
      const s1=rotr(W[i-2],17)^rotr(W[i-2],19)^(W[i-2]>>>10);
      W[i]=(W[i-16]+s0+W[i-7]+s1)>>>0;
    }
    let [a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++) {
      const S1=rotr(e,6)^rotr(e,11)^rotr(e,25), ch=(e&f)^((~e)&g);
      const t1=(h+S1+ch+k256[i]+W[i])>>>0;
      const S0=rotr(a,2)^rotr(a,13)^rotr(a,22), maj=(a&b)^(a&c)^(b&c);
      const t2=(S0+maj)>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
    H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
  }
  return Array.from(H,v=>v.toString(16).padStart(8,'0')).join('').toUpperCase();
}
async function digest(model) {
  const raw=utf8.encode(JSON.stringify(model));
  if(globalThis.crypto && globalThis.crypto.subtle && typeof globalThis.crypto.subtle.digest==='function') {
    try {
      const bytes=await globalThis.crypto.subtle.digest('SHA-256',raw);
      return Array.from(new Uint8Array(bytes),c=>c.toString(16).padStart(2,'0')).join('').toUpperCase();
    } catch {}
  }
  return sha256Bytes(raw);
}
function code(hash,total) {return 'PROOF-'+hash.slice(0,8)+'-'+total+'PCS';}


// RFC 1951 fallback. Emit fixed codes with LZ77 matches. Read stored, fixed
// and dynamic blocks, including links produced by browsers with native streams.
const lens=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const dists=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const le=i=>i===28?0:Math.max(0,(i>>2)-1), de=i=>Math.max(0,(i>>1)-1);
const fixed=Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8);
function huffman(widths) {
  const counts=Array(16).fill(0), next=[0], lookup=new Map();
  widths.forEach(n=>{if(n) counts[n]++;});
  for(let n=1;n<=15;n++) {
    next[n]=(next[n-1]+counts[n-1])<<1;
    if(next[n]+counts[n]>1<<n) throw Error('invalid');
  }
  const codes=widths.map((n,i)=>{
    if(!n) return 0;
    const c=next[n]++;
    lookup.set((1<<n)+c,i);
    return c;
  });
  return {lookup,codes};
}
function packRaw(bytes) {
  const out=[], codes=huffman(fixed).codes, seen=new Map();
  let pos=0;
  function put(val,n,reverse=false) {
    for(let i=0;i<n;i++,pos++) {
      const bit=(val>>(reverse?n-1-i:i))&1;
      out[pos>>3]|=bit<<(pos&7);
    }
  }
  const symbol=i=>put(codes[i],fixed[i],true);
  put(3,3);
  for(let i=0;i<bytes.length;) {
    const key=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2], at=seen.get(key);
    seen.set(key,i);
    let n=0;
    if(at!==undefined && i-at<=32768) while(n<258 && i+n<bytes.length && bytes[at+n]===bytes[i+n]) n++;
    if(n<3) {symbol(bytes[i++]); continue;}
    const d=i-at;
    let l=0,j=0;
    while(lens[l+1]<=n) l++;
    while(dists[j+1]<=d) j++;
    symbol(257+l); put(n-lens[l],le(l)); put(j,5,true); put(d-dists[j],de(j));
    i+=n;
  }
  symbol(256);
  return Uint8Array.from(out);
}
function unpackRaw(bytes) {
  let pos=0,last=0;
  const out=[];
  function bits(n) {
    if(pos+n>bytes.length*8) throw Error('invalid');
    let v=0;
    for(let i=0;i<n;i++,pos++) v|=((bytes[pos>>3]>>(pos&7))&1)<<i;
    return v;
  }
  function read(tree) {
    let c=1;
    for(let i=0;i<15;i++) {
      c=(c<<1)|bits(1);
      if(tree.has(c)) return tree.get(c);
    }
    throw Error('invalid');
  }
  function emit(b) {if(out.length>=MAX_PROOF) throw Error('invalid'); out.push(b);}
  while(!last) {
    last=bits(1);
    const type=bits(2);
    if(type===3) throw Error('invalid');
    if(!type) {
      pos=(pos+7)&~7;
      const n=bits(16);
      if((n^bits(16))!==65535) throw Error('invalid');
      for(let i=0;i<n;i++) emit(bits(8));
      continue;
    }
    let lit=fixed, dist=Array(32).fill(5);
    if(type===2) {
      const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4;
      const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
      const sizes=Array(19).fill(0);
      for(let i=0;i<c;i++) sizes[order[i]]=bits(3);
      const tree=huffman(sizes).lookup, list=[];
      while(list.length<a+b) {
        const k=read(tree);
        if(k<16) list.push(k);
        else {
          if(k===16 && !list.length) throw Error('invalid');
          const count=k===16?bits(2)+3:k===17?bits(3)+3:bits(7)+11;
          list.push(...Array(count).fill(k===16?list[list.length-1]:0));
        }
      }
      if(list.length!==a+b || !list[256]) throw Error('invalid');
      lit=list.slice(0,a); dist=list.slice(a);
    }
    const lt=huffman(lit).lookup, dt=huffman(dist).lookup;
    while(true) {
      const k=read(lt);
      if(k<256) emit(k);
      else if(k===256) break;
      else {
        const l=k-257;
        if(l>=lens.length) throw Error('invalid');
        const n=lens[l]+bits(le(l)), j=read(dt);
        if(j>=dists.length) throw Error('invalid');
        const back=dists[j]+bits(de(j));
        if(back>out.length) throw Error('invalid');
        for(let i=0;i<n;i++) emit(out[out.length-back]);
      }
    }
  }
  if(Math.ceil(pos/8)!==bytes.length) throw Error('invalid');
  return Uint8Array.from(out);
}
async function transform(bytes,unpack) {
  let stream;
  try {stream=unpack?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw');}
  catch {return unpack?unpackRaw(bytes):packRaw(bytes);}
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks=[];
  let length=0;
  for(;;) {
    const {value,done}=await reader.read();
    if(done) break;
    length+=value.length;
    if(length>MAX_PROOF) {await reader.cancel(); throw Error(unpack?'invalid':'pdf');}
    chunks.push(value);
  }
  const result=new Uint8Array(length);
  let offset=0;
  for(const chunk of chunks) {result.set(chunk,offset);offset+=chunk.length;}
  return result;
}
async function makeLink(m,lang='en') {
  if(m[3].length>50) throw Error('pdf');
  checkModel(m);
  const data=utf8.encode(JSON.stringify([lang,m]));
  if(data.length>MAX_PROOF) throw Error('pdf');
  const packed=await transform(data,false);
  if(packed.length>MAX_URL) throw Error('pdf');
  const payload=btoa(String.fromCharCode(...packed)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const url=BASE_URL+'/proof/#v1.'+(await digest(m)).slice(0,16)+'.'+payload;
  if(url.length>MAX_URL) throw Error('pdf');
  return url;
}
async function readLink(fragment) {
  if(fragment.length>MAX_URL) throw Error('invalid');
  const parts=/^#v1\.([A-F0-9]{16})\.([A-Za-z0-9_-]+)$/.exec(fragment);
  if(!parts) throw Error('invalid');
  const raw=atob(parts[2].replace(/-/g,'+').replace(/_/g,'/'));
  const data=await transform(Uint8Array.from(raw,c=>c.charCodeAt(0)),true);
  const [language,model]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
  const hash=await digest(checkModel(model));
  if(hash.slice(0,16)!==parts[1] || !['ru','en'].includes(language)) throw Error('invalid');
  return {language,model,hash};
}

function demo(mode) {
  const title={team:'Northside FC',hoodie:'Forma Studio',plate:'Summit Awards'}[mode];
  let rows;
  if(mode==='team') {
    const names=['MILLER','IVАNOV','ANDERSON','WILSON','HARRIS','CHRISTOPHERSON','DAVIS','BROWN','LEWIS','SMITH','KIM','PARKER','TAYLOR','MARTIN','WALKER','WHITE','JONES','GARCIA'];
    const nums='07 12 10 5 10 21 00 18 14 11 23 02 15 06 19 01 09 17'.split(' ');
    const sz='M L S M XL XS M L S M XS L XL M S L M S'.split(' ');
    rows=names.map((name,i)=>[name,nums[i],sz[i],i===0?'Captain':i===6?'Keeper':'','1']);
  } else if(mode==='hoodie') {
    rows=['A. Cooper','M. Young','E. Green','R.  Bell','A. Wu','L. Gray','K. King','J. Lin','S. Taylor','I. Park','N. Smith','M. Cole'].map((name,i)=>
      [name,['Design','Sales','Product'][i%3],['M','XL','ХЛ','L','XS','S'][i%6],['Unisex','Women','Men'][i%3],i%2?'Navy':'Blue','2']);
  } else {
    rows=Array.from({length:15},(_,i)=>[['Design','Research','Engineering'][i%3],['First Place','Runner-up','Finalist','Mentor','Jury'][Math.floor(i/3)],'Summit 2027','1']);
    rows[1][1]='Outstanding Technical Achievement';
    rows[4][1]='Runner-up\n ';
    rows[6][0]='Dеsign';
  }
  return {title,mode,roles:templates[mode].slice(),rows,headers:[],allowed:[],rules:{...defaults},demo:true};
}


// Original vector templates. Every instance owns its gradients and clipping paths.
let serial=0;
const digitPaths=[
 'M8 0H34L42 8V60L34 68H8L0 60V8ZM13 12V56H29V12Z',
 'M4 9L18 0H29V56H39V68H4V56H15V16L4 21Z',
 'M0 8L8 0H34L42 8V32L13 51V56H42V68H0V44L29 25V12H13V22H0Z',
 'M0 0H42V28L36 34L42 40V60L34 68H8L0 60V48H13V56H29V40H13V28H29V12H0Z',
 'M0 0H13V36H26V0H39V36H43V48H39V68H26V48H0Z',
 'M0 0H42V12H13V26H34L42 34V60L34 68H8L0 60V49H13V56H29V38H0Z',
 'M8 0H34L42 8V20H29V12H13V27H34L42 35V60L34 68H8L0 60V8ZM13 39V56H29V39Z',
 'M0 0H42V12L20 68H6L28 12H12V22H0Z',
 'M8 0H34L42 8V28L36 34L42 40V60L34 68H8L0 60V40L6 34L0 28V8ZM13 12V28H29V12ZM13 40V56H29V40Z',
 'M8 0H34L42 8V60L34 68H8L0 60V49H13V56H29V41H8L0 33V8ZM13 12V29H29V12Z'
];
function art(mode,r) {
  const u='v'+(++serial), ref=k=>'url(#'+u+k+')';
  const name=trim(mode==='plate'?r.line1:r.name), num=trim(r.number);
  const label=(v,y,size,w,fill='#fff',weight=800)=>{
    const value=trim(v);
    if(!value) return '';
    const space=Math.min(w,Array.from(value).length*size*.64);
    return '<text x="150" y="'+y+'" text-anchor="middle" font-family="Arial, sans-serif" font-weight="'+weight+'" font-size="'+size+'" fill="'+fill+'" textLength="'+space+'" lengthAdjust="spacingAndGlyphs">'+esc(value)+'</text>';
  };
  const grad=(id,colors,vertical=false)=>'<linearGradient id="'+u+id+'" '+(vertical?'x2="0%" y2="100%"':'')+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const wrap=(defs,body)=>'<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 268" aria-hidden="true"><defs>'+defs+'</defs>'+body+'</svg>';
  if(mode==='plate') {
    const steel=grad('s',['#8ca6c9','#eaf2ff','#abc1d9','#f4f8ff','#9baecd']);
    return wrap(steel+grad('p',['#22426f','#0d1f40'],true),
      '<rect x="16" y="44" rx="10" width="268" height="188" fill="#233858"/><rect x="16" y="38" rx="10" width="268" height="188" fill="'+ref('s')+'"/><rect x="22" y="44" rx="7" width="256" height="176" fill="'+ref('p')+'"/><rect x="32" y="54" rx="3" width="236" height="156" stroke="#aec2e4" fill="none"/>'+
      [[42,64],[258,64],[42,200],[258,200]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+ref('s')+'"/>').join('')+
      '<path d="M124 80h17m18 0h17M150 73l6 7-6 7-6-7Z" fill="none" stroke="#8abfff" stroke-width="2"/>'+
      label(name,119,23,207)+label(r.line2,148,17,207,'#e0f2fe',600)+label(r.line3,179,14,207,'#bed5f6',500));
  }
  const shirt='M119 14Q150 23 181 14L232 31Q244 35 251 50L285 110Q267 124 236 132L223 108L227 246Q151 259 73 246L77 108L64 132Q33 124 15 110L49 50Q56 35 68 31Z';
  const hoodie='M117 18L183 18L232 38Q245 42 250 66L280 225L243 234L223 127L228 246Q150 257 72 246L77 127L57 234L20 225L50 66Q55 42 68 38Z';
  const hood=mode==='hoodie', outline=hood?hoodie:shirt;
  const dark=/navy|black|ч[её]рн|графит/i.test(r.color);
  const defs=grad('base',dark?['#152342','#304776','#132043']:['#174dd2','#245bf2','#103cb7'],true)+
    grad('fold',['#081e5c','#3478ee','#082d9e','#2e71ed','#2b68f1','#1742a8','#4487ff','#0a226b'])+
    grad('collar',['#0b2875','#1b47bc','#061d62'])+
    '<pattern id="'+u+'mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#001843" opacity=".34"/></pattern>'+
    '<clipPath id="'+u+'clip"><path d="'+outline+'"/></clipPath>';
  const side='<path d="M76 31Q97 64 77 108L71 245L92 251L85 169L93 100Q102 65 76 31" fill="#071f71" opacity=".52"/>'+
    '<path d="M75 111L82 96L81 172L86 246L76 247Z" fill="#09246c" opacity=".76"/>'+
    '<path d="M79 108L83 101L83 183L79 171Z" fill="#a0ddff"/>'+
    '<path d="M69 27Q87 53 75 109L57 71L36 54Z" fill="#488bff" opacity=".2"/>'+
    '<path d="M73 28Q91 49 77 108M75 117L45 71L71 128" fill="none" stroke="#092576" opacity=".48"/>'+
    '<path d="M110 15L54 34L41 53L60 43L118 22Z" fill="#f6fbff"/><path d="M106 26L56 44L48 53L112 29Z" fill="#d5eaff"/>'+
    (hood?'<path d="M20 220L57 228L53 247L17 239Z" fill="#081c57"/>':
    '<path d="M12 105Q35 120 69 125L63 138L11 117Z" fill="#09276d"/><path d="M17 105Q40 118 68 124M22 97Q43 109 72 116" stroke="#f5faff" stroke-width="4" fill="none"/>')+
    '<path d="M86 146L103 207L91 188L94 242L86 235ZM91 230L126 235L94 236Z" fill="#031d68" opacity=".23"/>';
  const pattern=Array.from({length:13},(_,i)=>'<path d="M70 '+(i*15+20)+'l80 38 80-38" stroke="#a1ccff" stroke-width="6" fill="none" opacity=".068"/>').join('');
  const neck=hood?'<path d="M99 53Q94 19 114 11Q150 0 186 11Q206 19 201 53L181 87L150 102L119 87Z" fill="'+ref('fold')+'" stroke="#0e3284" stroke-width="2"/><path d="M104 46Q150 61 196 46L150 95Z" fill="#0b2d7c" opacity=".44"/>':
    '<path d="M115 13Q150 2 185 13L190 25Q150 41 110 25Z" fill="'+ref('collar')+'"/><path d="M117 14Q150 5 183 14L181 19Q150 14 119 19Z" fill="#061b55"/><path d="M112 22Q150 36 188 22" stroke="#ecf8ff" stroke-width="3" fill="none"/>';
  let ink=label(name,hood?137:79,hood?22:21,130);
  if(hood) ink+=label(r.dept,162,15,125,'#cde4ff',600);
  if(!hood && /^\d{1,3}$/.test(num)) {
    const w=num.length*50-8, scale=Math.min(1.36,126/w);
    ink+='<g transform="translate('+(150-w*scale/2)+' 95) scale('+scale+')" fill-rule="evenodd">'+
      Array.from(num,(c,i)=>'<g transform="translate('+i*50+' 0)"><path d="'+digitPaths[c]+'" fill="#f8fbff" stroke="#092d91" stroke-width="3"/><path d="'+digitPaths[c]+'" fill="#fff" stroke="#fff" stroke-width=".6"/></g>').join('')+'</g>';
  } else if(num) ink+=label(num,hood?208:157,hood?36:40,124);
  if(trim(r.size)) {
    ink+='<rect x="135" y="213" width="30" height="17" rx="3" fill="#082867" opacity=".7"/>'+label(r.size,225,11,25,'#fff',700);
  }
  return wrap(defs,'<g clip-path="'+ref('clip')+'"><path d="'+outline+'" fill="'+ref('base')+'"/>'+
    '<path d="'+outline+'" fill="'+ref('fold')+'" opacity=".45"/>'+pattern+side+
    '<g transform="translate(300 0) scale(-1 1)">'+side+'</g><path d="M70 235Q150 246 230 235V265H70Z" fill="#082b88" opacity=".52"/><path d="M72 239Q150 251 228 239" fill="none" stroke="#90bfff" stroke-dasharray="2 1" opacity=".6"/>'+
    '<path d="'+outline+'" fill="'+ref('mesh')+'"/></g><path d="'+outline+'" stroke="#0c3198" stroke-width=".65" fill="none"/>'+neck+ink);
}
const core={BASE_URL,templates,fields,defaults,normalize,mapHeaders,decodeBytes,parseCSV,foreignLetters,marked,unifyScript,sha256Bytes,
  matrix,inspect,proofModel,digest,code,packRaw,unpackRaw,makeLink,readLink,demo,art,asRecord};
if(typeof document==='undefined') {globalThis.ProofRoster=core;return;}


const paths={
  shield:'M12 2l8 3v6q0 7-8 11Q4 18 4 11V5Z M8.5 11.5l2.5 2.5 4.8-5',
  moon:'M20.8 14A9 9 0 0110 3.2 9 9 0 1020.8 14Z',
  sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  paste:'M8 5H6a2 2 0 00-2 2v13a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 2h6l1 5H8ZM8 12h8M8 16h6',
  upload:'M12 16V3M7 8l5-5 5 5M4 14v5a2 2 0 002 2h12a2 2 0 002-2v-5',
  download:'M12 3v13M7 11l5 5 5-5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4',
  sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M11 6a2 2 0 11-4 0 2 2 0 014 0M17 12a2 2 0 11-4 0 2 2 0 014 0M13 18a2 2 0 11-4 0 2 2 0 014 0',
  printer:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1',
  link:'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-2 2M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l2-2',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18L18 6',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  eye:'M2 12Q12-4 22 12 12 28 2 12ZM15.2 12a3.2 3.2 0 11-6.4 0 3.2 3.2 0 016.4 0',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
  left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
  team:'M8 3Q12 9 16 3l6 4-2 5-3-1v10H7V11l-3 1-2-5Z M9 10h2v6m2-6h2l-1 6',
  hoodie:'M8 6Q7 1 12 2q5-1 4 4l4 3 2 10-4 1-1-6v8H7v-8l-1 6-4-1L4 9ZM8 6l4 4 4-4M10 16h4l1 3H9Z',
  plate:'M18 9a6 6 0 11-12 0 6 6 0 0112 0ZM8 14L6 22l6-3 6 3-2-8M10 9l1.5 1.5L14 8',
  error:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7.5v5m0 3v.5',
  warn:'M10.3 4Q12 1 13.7 4l8 14q1.3 2.5-1.7 2.5H4q-3 0-1.7-2.5ZM12 9v4m0 3v.3',
  ok:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M8 12l3 3 5-6',
  check:'M5 12l4 4L19 6',
  edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
  columns:'M3 4h18v16H3ZM9 4v16M15 4v16',
  wand:'M3 18l12-12 3 3L6 21ZM12 9l3 3M6 2v6M3 5h6M19 14v6m-3-3h6M19 2v3m-1.5-1.5h3',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  undo:'M3 11l6-6M3 11l6 6M3 11h11q7 0 7 8',copy:'M9 9h12v12H9ZM5 15H3V3h12v2',
  row:'M4 5h16M4 12h16M4 19h16',more:'M5 12h.2M12 12h.2M19 12h.2',
  send:'M3 3l18 9-18 9 3-9ZM6 12h15'
};
function icon(k) {
  return '<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
}
const $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel));
const page=document.body.dataset.page, modal=$('#modal');
const storePref=(key,v)=>{try{if(v) localStorage.setItem('pr-'+key,v);return localStorage.getItem('pr-'+key);}catch{return null;}};
const langParam=()=>new URLSearchParams(location.search).get('lang');
const knownLang=x=>x==='ru'||x==='en';
const navLang=()=>typeof navigator!=='undefined' && /^ru\b/i.test(navigator.language||'')?'ru':'en';
let lang=knownLang(langParam())?langParam():knownLang(storePref('lang'))?storePref('lang'):navLang();
let dark=storePref('theme')==='dark',toastTimer;
const t=(en,ru)=>lang==='ru'?ru:en;
const field=k=>t(...fields[k]);
const modeName=k=>t(...({team:['Team jerseys','Спортивная форма'],hoodie:['Company hoodies','Корпоративные худи'],plate:['Award plaques','Наградные плашки']})[k]);
const units=q=>q+t(' pcs',' шт.');
const tool=(action,ico,name,more='')=>'<button type="button" class="tool" data-act="'+action+'" title="'+esc(name)+'" aria-label="'+esc(name)+'" '+more+'>'+icon(ico)+'</button>';
const btn=(action,label,ico='',style='')=>'<button type="button" class="btn '+style+'" data-act="'+action+'">'+(ico?icon(ico):'')+label+'</button>';
function toast(v) {
  clearTimeout(toastTimer);
  (modal.open?modal:document.body).append($('#toast'));
  $('#toast').textContent=v; $('#toast').hidden=false;
  toastTimer=setTimeout(()=>$('#toast').hidden=true,3900);
}
modal.addEventListener('close',()=>{
  const notice=$('#toast');
  if(notice && notice.parentNode===modal) document.body.append(notice);
});
function show(title,html,wide=false) {
  if(modal.contains($('#toast'))) document.body.append($('#toast'));
  modal.className=wide?'wide':'';
  modal.innerHTML='<div class="modaltop"><h2 id="modalTitle">'+esc(title)+'</h2>'+tool('close','close',t('Close','Закрыть'))+'</div><div class="modalbody">'+html+'</div>';
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function bind(action,fn) {
  const el=modal.querySelector('[data-act="'+action+'"]');
  if(el) el.onclick=fn;
}
modal.addEventListener('click',e=>{if(e.target.closest('[data-act="close"]')) modal.close();});
const footer=html=>'<div class="modalfoot">'+html+'</div>';
const option=(k,label,current)=>'<option value="'+esc(k)+'" '+(k===current?'selected':'')+'>'+esc(label)+'</option>';
const selectMode=mode=>'<label>'+t('Product','Тип изделия')+'<select id="mode">'+modes.map(k=>option(k,modeName(k),mode)).join('')+'</select></label>';
function theme() {
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').title=dark?t('Light theme','Светлая тема'):t('Dark theme','Тёмная тема');
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
function language() {
  document.documentElement.lang=lang;
  document.title=$('title').dataset[lang];
  const desc=$('meta[name="description"]');
  desc.content=desc.dataset[lang];
  $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  $$('a[data-local]').forEach(a=>{
    const url=new URL(a.href);
    url.searchParams.set('lang',lang);
    a.href=url.href;
  });
  theme();
}
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
$('#theme').onclick=()=>{dark=!dark;storePref('theme',dark?'dark':'light');theme();};
$$('[data-lang]').forEach(b=>b.onclick=()=>{
  lang=b.dataset.lang;storePref('lang',lang);
  try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);}catch{}
  language();
  if(page==='app') render();
  if(page==='proof') renderReview();
});
language();
async function copyText(value,success) {
  try {await navigator.clipboard.writeText(value); toast(success);return true;}
  catch {
    const a=document.createElement('textarea');
    (modal.open?modal:document.body).append(a);
    a.value=value;a.select();
    let ok=false;
    try {ok=document.execCommand('copy');} catch {}
    a.remove();
    if(ok) {toast(success);return true;}
    show(t('Copy manually','Скопируйте вручную'),'<textarea id="manual" rows="7" readonly>'+esc(value)+'</textarea>');
    $('#manual').select();
    return false;
  }
}
function stockTable(m) {
  const split=m.groups.some(g=>g.fit!=='—'||g.color!=='—');
  return '<div class="overflow"><table class="matrix"><thead><tr>'+(split?'<th>'+field('fit')+'</th><th>'+field('color')+'</th>':'')+
    m.counts.map(([s])=>'<th>'+esc(s)+'</th>').join('')+'<th>'+t('Total','Итого')+'</th></tr></thead><tbody>'+
    (split?m.groups.map(g=>'<tr><td>'+esc(g.fit)+'</td><td>'+esc(g.color)+'</td>'+m.counts.map(([s])=>'<td>'+(g.counts.get(s)||'·')+'</td>').join('')+'<td>'+g.total+'</td></tr>').join(''):'')+
    '<tr>'+(split?'<th colspan="2">'+t('Total','Итого')+'</th>':'')+m.counts.map(([,v])=>'<td>'+v+'</td>').join('')+'<td>'+m.total+'</td></tr></tbody></table></div>';
}
function summary(m) {
  return m.counts.map(([s,n])=>esc(s)+' × '+n).join('  ·  ');
}
function details(r) {
  return Object.entries(r).filter(([k,v])=>trim(v) && !['name','line1','qty'].includes(k))
    .map(([k,v])=>'<span><small>'+field(k)+'</small> '+esc(v)+'</span>').join('');
}
function card(mode,r,i,extra='') {
  return '<article class="proofcard"><div class="cardpic">'+art(mode,r)+'<b class="index">#'+(i+1)+'</b><b class="quantity">× '+esc(trim(r.qty??'1'))+'</b></div><div class="carddata"><h3>'+esc(r.name||r.line1||'—')+'</h3><div class="details">'+details(r)+'</div>'+extra+'</div></article>';
}


const labels={
  zero:['Missing zero?','Пропал ноль?'],duplicate:['Duplicate no.','Дубль номера'],clone:['Duplicate row','Дубль строки'],
  mixed:['Mixed scripts','Алфавиты'],long:['Too long','Длинная строка'],space:['Whitespace','Пробелы'],
  case:['Letter case','Регистр'],date:['Excel date?','Дата Excel?'],size:['Check size','Размер'],
  qty:['Invalid qty','Количество'],missing:['Missing value','Нет значения'],badNumber:['Check number','Номер'],
  ok:['Clear','Чисто'],warn:['Warnings','Внимание'],error:['Errors','Ошибки'],all:['All rows','Все строки']
};
const label=k=>t(...labels[k]);
let fullGrid=false, job=demo('team'), result, active=0, filter='all', offset=0, historyStack=[], hashTicket=0;
const perPage=60;
function save() {
  historyStack.push(JSON.stringify(job));
  if(historyStack.length>15 || historyStack.reduce((n,v)=>n+v.length,0)>12500000) historyStack.shift();
}
function undo() {
  if(!historyStack.length) return;
  job=JSON.parse(historyStack.pop()); active=Math.min(active,job.rows.length-1);
  filter='all'; offset=Math.floor(active/perPage)*perPage;
  render();
}
function commitJob(next) {
  historyStack=[]; job=next; active=offset=0; filter='all';
  if(modal.open) modal.close();
  render();
}
function replaceJob(next) {
  if(job.demo) return commitJob(next);
  show(t('Replace current roster?','Заменить текущий тираж?'),
    '<p>'+t('Export any edits you want to keep to CSV before loading another roster.','Сначала сохраните нужные правки в CSV перед загрузкой другого списка.')+'</p>'+
    footer(btn('close',t('Cancel','Отмена'))+btn('confirmReplace',t('Replace roster','Заменить тираж'),'check','main')));
  bind('confirmReplace',()=>commitJob(next));
}
const idsFor=k=>result.status.flatMap((s,i)=>k==='all'||k===s?[i]:[]);
function refresh() {
  result=inspect(job);
  const m=result.layout;
  $('#filters').innerHTML=['all','error','warn','ok'].map(k=>
    '<button class="filter '+k+'" data-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+
    (k==='all'?'':icon(k))+label(k)+' <b>'+idsFor(k).length+'</b></button>').join('');
  $('#tools').innerHTML=(job.mode==='team' && job.roles.join()===templates.team.join()?'<button class="textbtn morecols" data-act="morecols">'+t(fullGrid?'Less':'All fields',fullGrid?'Свернуть':'Все поля')+'</button>':'')+tool('undo','undo',t('Undo edit','Отменить правку'),historyStack.length?'':'disabled')+
    tool('normalize','wand',t('Normalize text','Очистить текст'))+tool('mapping','columns',t('Map columns','Назначить столбцы'));
  $('#breakdown').innerHTML='<div class="sizes">'+m.counts.map(([s,n])=>'<div><span>'+esc(s)+'</span><b>'+n+'</b></div>').join('')+
    '</div><div class="total">'+t('Total blanks','Всего заготовок')+' <strong>'+units(m.total)+'</strong></div>'+
    (m.invalid?'<p class="error">'+t('Excluded, invalid quantity: ','Исключено строк с неверным количеством: ')+m.invalid+'</p>':'');
  $('#notice').innerHTML=result.mismatch?'<div class="alert error">'+icon('error')+t('Invoice mismatch. Expected ','Расхождение со счётом. Ожидалось ')+esc(job.rules.invoice)+t(', counted ', ', в списке ')+units(m.total)+'</div>':'';
  $('#cardCount').textContent='('+job.rows.length+')';
  const ticket=++hashTicket;
  $('#revision').textContent='…';
  digest(proofModel(job)).then(hash=>{
    if(hashTicket===ticket) $('#revision').textContent=code(hash,m.total);
  }).catch(()=>{$('#revision').textContent=t('Use HTTPS or open locally','Откройте через HTTPS или локально');});
}
function render() {
  active=Math.max(0,Math.min(active,job.rows.length-1));
  $('#samples').innerHTML='<span>'+t('Try a demo','Примеры')+'</span>'+modes.map((k,i)=>
    '<button data-sample="'+k+'" aria-pressed="'+(job.demo && k===job.mode)+'">'+icon(k)+modeName(k)+'<b>'+[18,24,15][i]+'</b></button>').join('');
  $('#rename').innerHTML=esc(job.title)+icon('edit');
  $('#demoTag').hidden=!job.demo;
  $('#expand').title=t('Blank stock breakdown','Сводка по заготовкам');
  $('#expand').setAttribute('aria-label',$('#expand').title);
  refresh(); grid(); preview();
}
function cellData(i,j) {
  const list=result.issues[i].filter(x=>x.field===job.roles[j]);
  const mixed=list.find(x=>x.indexes);
  const v=job.rows[i][j];
  return {
    style:list.some(x=>x.level==='error')?'error':list.length?'warn':'',
    html:mixed?marked(v,mixed.indexes):esc(v)
  };
}
function badge(i) {
  const s=result.status[i], list=result.issues[i];
  const first=list.find(x=>x.level===s);
  return '<button aria-label="'+esc(label(first?.key||s))+'" class="badge '+s+'" data-issue="'+i+'">'+icon(s)+esc(label(first?.key||s))+(list.length>1?' +'+(list.length-1):'')+'</button>';
}
function grid() {
  const ids=idsFor(filter);
  if(offset>=ids.length) offset=Math.max(0,Math.floor((ids.length-1)/perPage)*perPage);
  const visible=ids.slice(offset,offset+perPage);
  $('#grid').classList.toggle('compact',!fullGrid && job.mode==='team' && job.roles.join()===templates.team.join());
  $('#grid').innerHTML='<thead><tr><th>#</th>'+job.roles.map((k,j)=>
    '<th class="col-'+k+'"><button data-map="'+j+'">'+esc(k==='skip'?job.headers[j]||field(k):field(k))+icon('down')+'</button></th>').join('')+
    '<th class="flag">'+t('Status','Статус')+'</th><th></th></tr></thead><tbody>'+
    (visible.length?visible.map(i=>'<tr data-i="'+i+'" class="'+(i===active?'selected':'')+'"><td><button class="rowid" data-pick="'+i+'">'+String(i+1).padStart(2,'0')+'</button></td>'+
      job.rows[i].map((v,j)=>{
        const d=cellData(i,j), k=job.roles[j];
        return '<td class="cell col-'+k+' '+d.style+'"><div><span aria-hidden="true">'+d.html+'</span><input data-j="'+j+'" spellcheck="false" autocomplete="off" aria-label="'+esc(field(k))+' '+(i+1)+'" value="'+esc(v.replace(/[\r\n]/g,' '))+'"></div></td>';
      }).join('')+'<td class="status">'+badge(i)+'</td><td>'+tool('row','more',t('Row actions','Действия со строкой')+' '+(i+1))+'</td></tr>').join(''):
      '<tr><td class="empty" colspan="'+(job.roles.length+3)+'">'+t('No rows in this view','Нет строк в этом разделе')+'</td></tr>')+'</tbody>';
  $('#pager').innerHTML=ids.length>perPage?tool('prevPage','left',t('Previous page','Предыдущая страница'),!offset?'disabled':'')+
    (offset+1)+'–'+(offset+visible.length)+' / '+ids.length+tool('nextPage','right',t('Next page','Следующая страница'),offset+perPage>=ids.length?'disabled':''):'';
}
function preview() {
  const r=result.items[active];
  $('#stepper').innerHTML=tool('prev','left',t('Previous item','Предыдущее изделие'))+
    '<span>'+(active+1)+' / '+job.rows.length+'</span>'+tool('next','right',t('Next item','Следующее изделие'));
  $('#canvas').innerHTML=art(job.mode,r)+
    '<span class="corner">'+(r.size?esc(r.size):'× '+esc(r.qty||'1'))+'</span>'+
    '<div class="canvastext">'+esc(trim(r.name||r.line1)||'—')+(r.number?' <span>·</span> #'+esc(r.number):'')+'</div>';
  $$('#grid tr[data-i]').forEach(tr=>tr.classList.toggle('selected',+tr.dataset.i===active));
}
function pick(i,scroll=false) {
  active=i;
  if(scroll) {
    if(!idsFor(filter).includes(i)) {filter='all';refresh();}
    offset=Math.floor(idsFor(filter).indexOf(i)/perPage)*perPage; grid();
    const line=$('#grid tr[data-i="'+i+'"]');
    if(line) {
      const sc=$('#scroll'), rect=line.getBoundingClientRect(), b=sc.getBoundingClientRect();
      if(rect.bottom>b.bottom || rect.top<b.top+44) sc.scrollTop+=rect.top-b.top-70;
    }
  }
  preview();
}
function editIssue(i) {
  active=i;preview();
  const r=result.items[i], list=result.issues[i];
  show(t('Row ','Строка ')+(i+1)+' · '+(r.name||r.line1||'—'),
    (list.length?list.map((x,n)=>{
      const v=r[x.field];
      const explanations={
        date:t('Compare with the original. A spreadsheet may have converted this value to a date.','Сверьте с оригиналом. Возможно, Excel превратил значение в дату.'),
        mixed:t('The marked letters come from another alphabet and can print as blank boxes. Apply the 1-click fix or edit manually.','Выделенные буквы из другого алфавита (при печати могут дать пустой квадрат). Исправьте в 1 клик или вручную.'),
        long:t('Characters / limit','Символов / лимит')+' · '+x.length+' / '+x.limit,
        duplicate:t('Same number in rows ','Одинаковый номер в строках '),
        clone:t('Matching rows ','Совпадающие строки '),
        size:t('Enter a size such as XS, M, 2XL or 140.','Укажите размер, например XS, M, 2XL или 140.'),
        qty:t('Enter a whole number from 1 to 999999.','Укажите целое число от 1 до 999999.'),
        zero:t('Confirm the number with the client before adding a zero.','Уточните номер у клиента, прежде чем вернуть ноль.'),
        badNumber:t('Use digits for a jersey number.','Укажите игровой номер цифрами.'),
        space:t('Extra spaces, line breaks or invisible characters.','Лишние пробелы, переносы или невидимые символы.'),
        case:t('Different capitalization in this column.','Регистр отличается от других строк в столбце.'),
        missing:t('Fill in the empty field.','Заполните пустое поле.')
      };
      return '<section class="finding"><strong class="'+x.level+'">'+icon(x.level)+label(x.key)+' · '+field(x.field)+'</strong>'+
        '<p class="value">'+(x.indexes?marked(v,x.indexes):esc(v))+'</p><p>'+explanations[x.key]+(x.ids?x.ids.map(k=>k+1).join(', '):'')+'</p>'+
        (x.fix!==undefined?btn('fix'+n,t('Apply ','Исправить на ')+esc(x.fix),'check','main'):'')+
        (x.token?btn('allow'+n,t('Different kits · allow number','Разные комплекты · разрешить'),'check'):'')+
        btn('cell'+n,t('Edit','Изменить'),'edit','bare')+'</section>';
    }).join(''):'<p class="ok">'+t('No issues found in this row.','Замечаний по этой строке нет.')+'</p>')+
    footer(btn('remove',t('Delete row','Удалить строку'),'trash','danger')+btn('rowedit',t('Edit row','Изменить строку'),'edit')));
  list.forEach((x,n)=>{
    bind('fix'+n,()=>{save();job.rows[i][job.roles.indexOf(x.field)]=x.fix;modal.close();render();});
    bind('allow'+n,()=>{save();job.allowed.push(x.token);modal.close();render();});
    bind('cell'+n,()=>editRow(i,x.field));
  });
  bind('remove',()=>{
    if(job.rows.length===1){toast(t('Keep at least one row.','Нужна хотя бы одна строка.'));return;}
    modal.close();save();job.rows.splice(i,1);active=Math.min(i,job.rows.length-1);render();
  });
  bind('rowedit',()=>editRow(i));
}
function editRow(i,focus) {
  show(t('Edit row ','Изменить строку ')+(i+1),'<div class="formpair">'+job.rows[i].map((v,j)=>
    '<label>'+esc(job.roles[j]==='skip'?job.headers[j]||field('skip'):field(job.roles[j]))+'<textarea rows="2" data-value="'+j+'">'+esc(v)+'</textarea></label>').join('')+'</div>'+
    footer(btn('update',t('Save changes','Сохранить'),'check','main')));
  if(focus) modal.querySelector('[data-value="'+job.roles.indexOf(focus)+'"]').focus();
  bind('update',()=>{save();job.rows[i]=$$('[data-value]').map(el=>el.value); modal.close();render();});
}
function rules(rename=false) {
  const d=job.rules;
  const number=(key,txt)=>'<label>'+txt+'<input type="number" min="1" step="1" id="'+key+'" value="'+esc(d[key])+'"></label>';
  show(t('Order & check rules','Заказ и правила проверки'),
    '<div class="formpair"><label>'+t('Order name','Название заказа')+'<input id="order" maxlength="140" value="'+esc(job.title)+'"></label>'+selectMode(job.mode)+
    number('small',t('4XS–XS · characters','4XS–XS · символов'))+number('adult',t('Adult · characters','Взрослые · символов'))+
    number('plate',t('Engraving · per line','Гравировка · на строку'))+number('invoice',t('Invoice qty · optional','По счёту · необязательно'))+'</div>'+
    '<p class="fine">'+t('Limits flag long text. Check actual print width with your production font.','Лимиты отмечают длинные строки. Проверьте ширину в макете с производственным шрифтом.')+'</p>'+
    (job.allowed.length?'<label class="row"><input type="checkbox" id="resetAllowed">'+t('Recheck allowed numbers','Проверить разрешённые дубли заново')+'</label>':'')+
    footer(btn('apply',t('Save rules','Сохранить'),'check','main')));
  if(rename) $('#order').select();
  bind('apply',()=>{
    const next={};
    for(const k of Object.keys(d)) {
      const el=$('#'+k);
      if(!(k==='invoice' && !el.value) && !(Number.isSafeInteger(+el.value)&&+el.value>0)) {el.focus();return;}
      next[k]=el.value===''?'':+el.value;
    }
    if(!trim($('#order').value)) {$('#order').focus();return;}
    const update={...job,title:trim($('#order').value),rules:next,mode:$('#mode').value,allowed:$('#resetAllowed')?.checked?[]:job.allowed};
    if(update.mode!==job.mode) return mapping(null,null,update);
    save();job=update;modal.close();render();
  });
}
function normalizeDialog() {
  show(t('Normalize text','Очистка текста'),'<p>'+t('Trim whitespace, fix mixed Cyrillic/Latin lookalikes, or unify capitalization in mapped text columns. Review the result before printing.','Уберём лишние пробелы, исправим случайные буквы из чужой раскладки или приведём регистр имён, отделов и гравировки к единому виду.')+'</p>'+
    '<div class="stack">'+btn('homoglyphs',t('Fix mixed alphabets & spaces','Исправить алфавиты и пробелы'),'check','main')+btn('space',t('Trim spaces only','Только пробелы'))+btn('upper',t('UPPERCASE','ВЕРХНИЙ РЕГИСТР'))+btn('title',t('Title Case','С Заглавной Буквы'))+'</div>');
  for(const type of ['homoglyphs','space','upper','title']) bind(type,()=>{
    save();
    job.rows=job.rows.map(row=>row.map((v,j)=>{
      const role=job.roles[j];
      if(role==='skip') return v;
      if(type==='homoglyphs') return role==='size'?sizeCode(v):unifyScript(trim(v));
      return normalize(v,['name','dept','line1','line2','line3'].includes(role)?type:'space');
    }));
    modal.close();render();
  });
}


function mapping(raw=null,focus=null,source=job,title='') {
  const auto=raw?mapHeaders(raw[0]):source.roles;
  const hasHeader=raw && raw.length>1 && auto.some(k=>k!=='skip');
  const mode=raw && hasHeader?(auto.includes('line1')?'plate':auto.includes('number')||auto.includes('team')?'team':auto.includes('dept')||auto.includes('fit')||auto.includes('color')?'hoodie':auto.includes('size') && source.mode==='plate'?'team':source.mode):source.mode;
  let roles=auto.slice();
  const width=roles.length;
  show(t('Map columns','Назначение столбцов'),
    '<div class="formpair">'+selectMode(mode)+(raw?'<label>'+t('Order name','Название заказа')+'<input id="order" maxlength="140" value="'+esc(title)+'"></label>':'')+'</div>'+
    (raw?'<label class="row"><input type="checkbox" id="headers" '+(hasHeader?'checked':'')+'>'+t('First row contains headers','Первая строка содержит заголовки')+'</label>':'')+
    '<p class="fine">'+t('Ignored columns stay out of client links and approval sheets. With no quantity column, each row counts as one.','Пропущенные столбцы не попадут в ссылку и печатный лист. Без столбца количества каждая строка считается одной единицей.')+'</p>'+
    '<div id="maps"></div><p class="error" id="mappingError" role="alert"></p>'+
    footer(btn('mapSave',t('Check roster','Проверить тираж'),'check','main')));
  function draw(reset=false) {
    const h=raw?$('#headers').checked:false, m=$('#mode').value;
    if(raw && reset) roles=h?auto.slice():raw[0].map((_,j)=>templates[m][j]||'skip');
    if(raw && !h && m==='team') {
      if(width===2) roles=['name','size'];
      if(width===4 && raw.every(row=>validQty(row[3]))) roles=['name','number','size','qty'];
    }
    if(m==='plate' && !roles.includes('line1')) roles=roles.map(k=>k==='name'?'line1':k);
    if(m!=='plate' && !roles.includes('name')) roles=roles.map(k=>k==='line1'?'name':k);
    $('#maps').innerHTML=roles.map((k,j)=>{
      const colTitle=raw?(h?raw[0][j]:'#'+(j+1)):(source.headers[j]||field(source.roles[j]));
      const sample=(raw?raw[h?1:0]:source.rows[0])?.[j]||'—';
      return '<label class="map"><span>'+esc(colTitle)+'<small>'+esc(sample.slice(0,70))+'</small></span><select data-col="'+j+'">'+
       Object.keys(fields).map(f=>option(f,field(f),k)).join('')+'</select></label>';
    }).join('');
    $$('[data-col]').forEach(el=>el.onchange=()=>{roles[+el.dataset.col]=el.value;});
  }
  draw(!!raw);
  if(raw) $('#headers').onchange=()=>draw(true);
  $('#mode').onchange=()=>draw(!!raw && !$('#headers').checked);
  if(focus!=null) $('[data-col="'+focus+'"]').focus();
  bind('mapSave',()=>{
    const mode=$('#mode').value, h=raw && $('#headers').checked;
    const cols=roles.filter(k=>k!=='skip'), need=mode==='plate'?['line1']:['name','size'];
    const rows=raw?(h?raw.slice(1):raw):source.rows;
    const fail=s=>$('#mappingError').textContent=s;
    if(!rows.length) return fail(t('No items below the header.','Под заголовком нет данных.'));
    if(rows.length>MAX_ROWS) return fail(t('Limit: 5,000 rows.','Лимит — 5 000 строк.'));
    if(new Set(cols).size!==cols.length) return fail(t('Assign each role only once.','Каждую роль можно выбрать только один раз.'));
    if(!need.every(k=>cols.includes(k))) return fail(t('Required columns: ','Обязательные поля: ')+need.map(field).join(', '));
    const next={...source,mode,roles,rows,allowed:[]};
    if(raw) {
      next.demo=false;next.headers=h?raw[0]:roles.map((_,j)=>'#'+(j+1));
      next.title=trim($('#order').value)||t('New order','Новый заказ');next.rules={...source.rules,invoice:''};
      replaceJob(next);
    } else {save();job=next;filter='all';modal.close();render();}
  });
}
function importText(s,title) {
  try {
    if(utf8.encode(s).length>MAX_BYTES) throw Error('limits');
    mapping(parseCSV(s),null,job,title||t('New order','Новый заказ'));
  } catch(e) {
    const messages={quotes:t('Unbalanced or misplaced quotes. Check the source file.','Проверьте кавычки в исходной таблице.'),limits:t('Limit: 5 MB, 5,000 items and 50 columns.','Лимит — 5 МБ, 5 000 строк и 50 столбцов.'),empty:t('No data found.','Нет данных.')};
    const msg=messages[e.message]||t('Cannot read this table.','Не удалось прочитать таблицу.');
    if(modal.open && $('#pasteError')) $('#pasteError').textContent=msg;
    else show(t('Import','Импорт'),'<p>'+msg+'</p>');
  }
}
async function importFile(f) {
  if(!f) return;
  if(!/\.(csv|tsv)$/i.test(f.name) || f.size>MAX_BYTES) return toast(t('Choose a CSV or TSV up to 5 MB.','Выберите CSV или TSV до 5 МБ.'));
  try {importText(decodeBytes(new Uint8Array(await f.arrayBuffer())),f.name.replace(/\.\w+$/,''));}
  catch {toast(t('Could not open the file.','Не удалось открыть файл.'));}
}
function pasteDialog() {
  show(t('Paste data','Вставить данные'),'<p>'+t('Copy a range from Excel or Google Sheets, including the headers if available.','Скопируйте диапазон из Excel или Google Таблиц вместе с заголовками, если они есть.')+'</p>'+
    '<textarea id="pasted" autofocus rows="8" placeholder="Ctrl + V / ⌘ + V"></textarea><p class="error" id="pasteError" role="alert"></p>'+
    footer(btn('parse',t('Map columns','Назначить столбцы'),'right','main')));
  $('#pasted').focus();bind('parse',()=>importText($('#pasted').value));
}
function exportCSV() {
  // Escape formula-like values when the CSV is opened by spreadsheet software.
  const quote=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":'')+v.replace(/"/g,'""')+'"';
  const headers=job.roles.map((k,j)=>k==='skip'?job.headers[j]||field(k):field(k));
  const csv=[headers,...job.rows].map(row=>row.map(quote).join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  a.download=job.title.replace(/[^\p{L}\d_-]+/gu,'-')+'-checked.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast(t('Import number fields as text in Excel to keep leading zeros.','Чтобы сохранить нули, импортируйте в Excel столбец номеров как текст.'));
}
function gallery(start=0) {
  const end=Math.min(start+60,job.rows.length);
  show(job.title+' · '+units(result.layout.total),'<p class="fine">'+t('Text proofs only. Confirm garment colors, type and placement against the final artwork.','Карточки для сверки текста. Согласуйте цвета изделия, шрифт и расположение по итоговому макету.')+'</p>'+
    '<div class="cards">'+result.items.slice(start,end).map((r,n)=>card(job.mode,r,start+n)).join('')+'</div>'+
    footer((start?btn('previous',t('Previous','Назад'),'left'):'')+(end<job.rows.length?btn('more',t('Next','Далее'),'right'):'')+btn('close',t('Done','Готово'),'check','main')),true);
  bind('previous',()=>gallery(start-60));bind('more',()=>gallery(end));
}
async function createSheet() {
  const model=proofModel(job), m=result.layout;
  const revision=code(await digest(model),m.total);
  const paper=$('#paper');
  paper.innerHTML='<header><div><b>ProofRoster · '+t('Client sign-off','Лист согласования')+'</b><h1>'+esc(model[1])+'</h1></div><div><b>'+revision+'</b><p>'+modeName(model[0])+' · '+units(m.total)+'</p></div></header>'+
    stockTable(m)+'<p>'+t('Check every inscription, size and quantity. Images are schematic.','Сверьте надписи, размеры и количество. Изображения условные.')+'</p>'+
    '<div class="cards">'+model[3].map((r,i)=>card(model[0],asRecord(model[2],r),i)).join('')+'</div>'+
    '<div class="sign"><b>'+t('Approved for production','Тираж утверждён в производство')+' · '+revision+'</b><div>'+t('Client name','Заказчик')+' ____________________ &nbsp; '+t('Signature','Подпись')+' ______________ &nbsp; '+t('Date','Дата')+' ____________</div>'+
    '<small>Checked with ProofRoster · '+BASE_URL.replace('https://','')+'/</small></div>';
  if(modal.open) modal.close();
  window.print();
}
const privacy=()=>t('Anyone with this link can read the roster. Share it only with the intended reviewer.','По ссылке можно прочитать весь тираж. Передайте её только ответственному за согласование.');
async function sendLink() {
  const url=await makeLink(proofModel(job),lang);
  const local=location.protocol==='file:';
  const testHref=new URL('proof/index.html',location.href).href+url.slice(url.indexOf('#'));
  show(t('Client proof link','Ссылка для клиента'),'<p>'+privacy()+'</p><textarea rows="3" id="url" readonly>'+esc(url)+'</textarea>'+
    (local?'<p class="fine">'+t('The public link works after deployment. Preview this copy locally below.','Публичная ссылка заработает после выкладки сайта. Ниже можно открыть локальную копию.')+'</p>':'')+
    footer('<a class="btn" href="'+esc(testHref)+'" target="_blank" rel="noopener noreferrer">'+icon('eye')+t('Preview','Открыть')+'</a>'+btn('recopy',t('Copy link','Скопировать'),'copy','main')));
  const copy=()=>copyText(url,t('Proof link copied','Ссылка скопирована'));
  bind('recopy',copy);await copy();
}
async function deliver(type,confirmed=false) {
  const errors=idsFor('error').length, warns=idsFor('warn').length;
  if(result.layout.invalid || result.mismatch) {
    show(t('Check quantities first','Сверьте количество'),'<p>'+t('Correct invalid quantities and any difference from the invoice before sending a proof.','Исправьте неверное количество и расхождение со счётом до согласования.')+'</p>'+footer(btn('close',t('Back to roster','К списку'))));
    return;
  }
  if(!confirmed && (errors || warns)) {
    show(t('Review flagged rows','Проверьте отмеченные строки'),'<p>'+label('error')+' · '+errors+' &nbsp; '+label('warn')+' · '+warns+'</p><p>'+
      t('The proof will include the current text exactly as shown. Resolve issues first, or continue if these values are intentional.','В карточки попадут текущие значения. Исправьте ошибки или продолжите, если данные указаны верно.')+'</p>'+
      (type==='link'?'<p class="fine">'+privacy()+'</p>':'')+footer(btn('close',t('Back','Назад'))+btn('continue',type==='link'?t('Copy proof link','Скопировать ссылку'):t('Print / PDF','Печать / PDF'),type==='link'?'link':'printer','main')));
    bind('continue',()=>deliver(type,true));return;
  }
  try {
    if(type==='link') await sendLink();
    else await createSheet();
  } catch(e) {
    if(e.message==='pdf') {
      show(t('Use an approval sheet','Используйте лист согласования'),'<p>'+t('This order exceeds 50 rows or the safe link length. Choose Save as PDF in the print dialog.','Больше 50 строк или ссылка слишком длинная. Выберите «Сохранить как PDF» в окне печати.')+'</p>'+footer(btn('toPrint',t('Print / PDF','Печать / PDF'),'printer','main')));
      bind('toPrint',()=>deliver('pdf',true));
    } else show(t('Cannot prepare proof','Не удалось подготовить карточки'),'<p>'+t('Use the local files or an HTTPS page in a recent browser.','Откройте локальные файлы или HTTPS-страницу в современном браузере.')+'</p>');
  }
}
function workspace() {
  // In-page navigation must not reload a local, unsaved order.
  $$('a[data-local]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const url=new URL(a.href);
    if(url.pathname!==new URL('index.html',location.href).pathname) return;
    e.preventDefault();
    if(url.hash==='#pricing') $('#pricing').scrollIntoView();
    else window.scrollTo(0,0);
  }));
  $('#grid').addEventListener('focusin',e=>{
    const tr=e.target.closest('tr[data-i]');
    if(!tr || +tr.dataset.i>=job.rows.length) return;
    if(e.target.matches('input')) e.target.dataset.started='';
    pick(+tr.dataset.i);
  });
  $('#grid').addEventListener('input',e=>{
    const input=e.target, tr=input.closest('tr'), i=+tr.dataset.i, j=+input.dataset.j;
    if(!input.dataset.started) {save();input.dataset.started='1';}
    job.rows[i][j]=input.value;
    refresh();preview();
    for(const line of $$('#grid tr[data-i]')) {
      const n=+line.dataset.i;
      line.querySelector('.status').innerHTML=badge(n);
      line.querySelectorAll('td.cell').forEach((td,k)=>{
        const d=cellData(n,k);td.className='cell col-'+job.roles[k]+' '+d.style;
        td.querySelector('span').innerHTML=d.html;
      });
    }
  });
  $('#grid').addEventListener('keydown',e=>{
    if(e.key==='Enter' && e.target.matches('input')) {
      const row=e.target.closest('tr').nextElementSibling;
      if(filter!=='all') {e.target.blur();grid();}
      else if(row) row.querySelector('input[data-j="'+e.target.dataset.j+'"]').focus();
      else e.target.blur();
    }
  });
  $('#grid').addEventListener('focusout',e=>{
    if(filter!=='all' && e.target.dataset.started && result.status[+e.target.closest('tr').dataset.i]!==filter)
      setTimeout(()=>{if(!$('#grid').contains(document.activeElement)) grid();},160);
  });
  $('#desk').addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target) return;
    const d=target.dataset;
    if(d.filter) {
      filter=d.filter;offset=0;refresh();
      const filtered=idsFor(filter);
      if(filtered.length && !filtered.slice(0,perPage).includes(active)) active=filtered[0];
      grid();preview();$('#scroll').scrollTop=0;
    }
    if(d.map!=null) mapping(null,+d.map);
    if(d.issue!=null) editIssue(+d.issue);
    if(d.pick!=null) pick(+d.pick);
    const handler={
      undo,morecols:()=>{fullGrid=!fullGrid;refresh();grid();$('#scroll').scrollLeft=0;},normalize:normalizeDialog,mapping:()=>mapping(),row:()=>editIssue(+target.closest('tr').dataset.i),
      prev:()=>pick((active+job.rows.length-1)%job.rows.length,true),next:()=>pick((active+1)%job.rows.length,true),
      prevPage:()=>{offset-=perPage;grid();$('#scroll').scrollTop=0;},
      nextPage:()=>{offset+=perPage;grid();$('#scroll').scrollTop=0;}
    }[d.act];
    if(handler) handler();
  });
  $('#add').onclick=()=>{
    if(job.rows.length>=MAX_ROWS) return toast(t('Row limit reached.','Достигнут лимит строк.'));
    save();job.rows.push(job.roles.map(k=>k==='qty'?'1':''));
    active=job.rows.length-1;filter='all';offset=Math.floor(active/perPage)*perPage;
    render();$('#scroll').scrollTop=$('#scroll').scrollHeight;
    $('#grid .selected input').focus();
  };
  $('#rules').onclick=()=>rules();$('#rename').onclick=()=>rules(true);
  $('#gallery').onclick=()=>gallery();
  $('#expand').onclick=()=>show(t('Blank stock breakdown','Сводка по заготовкам'),stockTable(result.layout)+'<p>'+units(result.layout.total)+'</p>',true);
  $('#export').onclick=exportCSV;
  $('#print').onclick=()=>deliver('pdf');$('#share').onclick=()=>deliver('link');
  $('#samples').onclick=e=>{const el=e.target.closest('[data-sample]');if(el) replaceJob(demo(el.dataset.sample));};
  $('#paste').onclick=pasteDialog;$('#import').onclick=()=>$('#file').click();
  $('#file').onchange=e=>{importFile(e.target.files[0]);e.target.value='';};
  document.addEventListener('paste',e=>{
    if(modal.open) return;
    const v=e.clipboardData.getData('text/plain');
    if(e.target.matches?.('input,textarea') && !/[\t\n]/.test(v.trim())) return;
    if(v){e.preventDefault();importText(v);}
  });
  document.addEventListener('dragover',e=>{e.preventDefault();if(!modal.open) $('#drop').hidden=false;});
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget) $('#drop').hidden=true;});
  document.addEventListener('drop',e=>{e.preventDefault();$('#drop').hidden=true;if(!modal.open) importFile(e.dataTransfer.files[0]);});
  window.addEventListener('afterprint',()=>$('#paper').replaceChildren());
  render();
}


// Client-only review. Decisions are kept in memory for this tab.
let review=null, reviewError=false, reviewSeq=0;
async function loadReview() {
  const seq=++reviewSeq;
  review=null;reviewError=false;
  renderReview();
  if(!location.hash) return;
  try {
    const {language:linkLang,model,hash}=await readLink(location.hash);
    if(seq!==reviewSeq) return;
    if(!knownLang(langParam())) {lang=linkLang;language();}
    const [mode,title,roles,rows]=model;
    const items=rows.map(r=>asRecord(roles,r)), layout=matrix(items,mode);
    review={items,title,mode,layout,revision:code(hash,layout.total),states:items.map(()=>({ok:false,edit:false,comment:''}))};
  } catch {if(seq!==reviewSeq) return;reviewError=true;}
  renderReview();
}
function reply() {
  const {title,layout,revision,states,items}=review;
  const revisions=states.flatMap((s,i)=>s.edit?['#'+(i+1)+' · '+trim(items[i].name||items[i].line1)+
    (items[i].number?' №'+trim(items[i].number):'')+' — '+trim(s.comment)]:[]);
  const sizes=layout.counts.filter(([k])=>k!=='—').map(([k,v])=>k+': '+v).join(', ');
  return [(revisions.length?t('Changes requested. Do not print.','Нужны правки. Не печатать.'):t('Approved for production.','Тираж утверждён в печать.')),
    t('Order: ','Заказ: ')+title+' · '+units(layout.total)+(sizes?' ('+sizes+')':''),
    t('Revision: ','Код ревизии списка: ')+revision,...revisions].join('\n');
}
function decision(i) {
  const s=review.states[i];
  return '<div class="decision"><label class="row"><input type="checkbox" data-ok="'+i+'" '+(s.ok?'checked':'')+'>'+t('Checked','Проверено')+'</label>'+
    '<button class="textbtn" data-change="'+i+'" aria-pressed="'+s.edit+'">'+icon(s.edit?'close':'edit')+
    (s.edit?t('Cancel edit','Отменить'):t('Needs edit','Нужна правка'))+'</button></div>'+
    '<textarea rows="3" maxlength="600" aria-label="'+t('Correction','Правка')+' '+(i+1)+'" data-note="'+i+'" placeholder="'+t('What should change?','Что исправить?')+'" '+(s.edit?'':'hidden')+'>'+esc(s.comment)+'</textarea>';
}
function reviewProgress() {
  const {states}=review;
  const done=states.filter(s=>s.ok || s.edit && trim(s.comment)).length, changes=states.some(s=>s.edit);
  const unflagged=states.filter(s=>!s.edit), allChecked=unflagged.length>0 && unflagged.every(s=>s.ok);
  $('#progress').textContent=done+' / '+states.length+' '+t('reviewed','проверено');
  $('#meter').value=done;
  if($('#checkAll')) {
    $('#checkAll').hidden=!unflagged.length;
    $('#checkAll').textContent=allChecked?t('Uncheck all','Снять отметки'):t('Check all','Отметить все');
  }
  $('#answer').disabled=done!==states.length;
  $('#answer').textContent=changes?t('Copy corrections','Скопировать правки'):t('Copy approval','Скопировать подтверждение');
  if($('#send')) $('#send').disabled=done!==states.length;
  $('#reply').hidden=done!==states.length;
  $('#reply').textContent=done===states.length?reply():'';
}
function renderReview() {
  const main=$('#review');
  if(!review) {
    const bad=reviewError;
    main.innerHTML='<div class="panel info"><h1>'+t('Client proof review','Согласование тиража')+'</h1><p>'+
      (bad?t('This proof link is incomplete or invalid. Request a fresh link or PDF from the shop.','Ссылка неполная или повреждена. Попросите цех прислать новую ссылку или PDF.'):
        location.hash?t('Opening proof…','Открываем тираж…'):t('Open the complete link from your print shop, including everything after #.','Откройте полную ссылку от цеха, включая часть после #.'))+
      '</p><a class="btn" href="../index.html?lang='+lang+'">ProofRoster</a></div>';
    return;
  }
  const {items,title,revision,layout,mode}=review;
  main.innerHTML='<section class="panel info"><b class="stamp">'+revision+'</b><h1>'+esc(title)+'</h1><h2>'+modeName(mode)+' · '+units(layout.total)+'</h2><p>'+
    t('Check each item or request an edit with a comment. Use the text and size labels for approval. Illustrations show approximate placement only.','Отметьте каждую проверенную позицию или укажите правку в комментарии. Сверяйте текст и размеры по подписям. Изображения схематичные.')+'</p>'+
    stockTable(layout)+'</section><div class="cards">'+items.map((r,i)=>card(mode,r,i,decision(i))).join('')+'</div>'+
    '<pre id="reply" hidden></pre><div class="answerbar panel"><div><b id="progress" aria-live="polite"></b><progress id="meter" max="'+items.length+'"></progress></div><div class="row">'+
    '<button id="checkAll" class="btn" type="button"></button><button id="answer" class="btn main" disabled></button>'+(navigator.share?'<button id="send" class="btn" disabled aria-label="'+t('Share','Отправить')+'">'+icon('send')+'</button>':'')+'</div></div>'+
    '<p class="fine">'+t('Send the copied reply to the shop. Closing this tab clears your decisions.','Передайте скопированный ответ в цех. При закрытии вкладки отметки пропадут.')+'</p>';
  const rerender=i=>{
    const body=$$('.carddata')[i];
    body.querySelector('.decision').remove();body.querySelector('textarea').remove();
    body.insertAdjacentHTML('beforeend',decision(i));reviewProgress();
  };
  main.onchange=e=>{
    if(e.target.dataset.ok===undefined) return;
    const i=+e.target.dataset.ok,s=review.states[i];
    s.ok=e.target.checked;s.edit=false;rerender(i);
  };
  main.onclick=e=>{
    const b=e.target.closest('[data-change]');if(!b)return;
    const i=+b.dataset.change,s=review.states[i];s.edit=!s.edit;s.ok=false;rerender(i);
    if(s.edit) $('[data-note="'+i+'"]').focus();
  };
  main.oninput=e=>{
    if(e.target.dataset.note===undefined)return;
    review.states[+e.target.dataset.note].comment=e.target.value;reviewProgress();
  };
  $('#checkAll').onclick=()=>{
    const unflagged=review.states.filter(s=>!s.edit);
    const nextOk=!unflagged.every(s=>s.ok);
    review.states.forEach((s,i)=>{
      if(!s.edit) {
        s.ok=nextOk;
        const cb=main.querySelector('[data-ok="'+i+'"]');
        if(cb) cb.checked=nextOk;
      }
    });
    reviewProgress();
  };
    $('#answer').onclick=()=>copyText(reply(),t('Reply copied. Send it to your print shop.','Ответ скопирован. Отправьте его в цех.'));
  if($('#send')) $('#send').onclick=async()=>{
    try{await navigator.share({text:reply()});}catch(e){if(e.name!=='AbortError') $('#answer').click();}
  };
  reviewProgress();
}
if(page==='app') workspace();
if(page==='proof') {window.addEventListener('hashchange',loadReview);loadReview();}
})();
