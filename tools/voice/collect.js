// Collects every fixed line the app can speak by loading index.html (and its content/*.js files)
// in a headless browser and reading its text tables. Lines are written most-heard first, so a
// small character budget goes to Rees's own lines before rarer content.
// Usage: node collect.js ../../index.html lines.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {units}=require('./norm');

// Tables Rees speaks from all the time: these go first.
const FIRST=['MT','CHECK','T','G','CTS','AVT','DIGW','C'];

(async()=>{
  const src=path.resolve(process.argv[2]||'../../index.html'),out=process.argv[3]||'lines.json';
  let h=fs.readFileSync(src,'utf8');
  // Export every top-level table of the main script so the page can hand them over.
  const main=h.slice(h.lastIndexOf('<script>'));
  const names=[...new Set([...main.matchAll(/^const ([A-Z][A-Z0-9_]*)=\s*[\[{]/gm)].map(m=>m[1]))];
  const mk='/* ---------- start ---------- */';
  if(!h.includes(mk))throw new Error('Marker not found in index.html: '+mk);
  h=h.replace(mk,'window.__V={'+names.map(n=>`get ${n}(){try{return ${n}}catch(e){return null}}`).join(',')+'};\n'+mk);
  // Spoken literals in the code: say('...'), bub('...').
  const extra=(()=>{try{return fs.readFileSync(path.join(__dirname,'extra-lines.txt'),'utf8').split('\n').map(x=>x.trim()).filter(x=>x&&!x.startsWith('//'))}catch(e){return[]}})();
  const lits=[...extra,...[...main.matchAll(/\b(?:say|bub)\(\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1\s*[,)]/g)].map(m=>m[2].replace(/\\(.)/g,'$1'))];
  const tmp=path.join(path.dirname(src),'.voice-collect.html');fs.writeFileSync(tmp,h);
  const b=await chromium.launch();const p=await b.newPage();
  const lib=n=>path.join(__dirname,'node_modules',n);
  await p.route(/cdnjs\.cloudflare\.com/,r=>r.fulfill({contentType:'application/javascript',
    path:r.request().url().includes('three')?lib('three/build/three.min.js'):lib('matter-js/build/matter.min.js')}));
  await p.route(/^https?:/,r=>/cdnjs/.test(r.request().url())?r.fallback():r.abort());
  try{
    await p.goto('file://'+tmp);await p.waitForFunction(()=>window.__V&&window.__V.MT,null,{timeout:20000});
  }finally{fs.unlinkSync(tmp)}
  const raw=await p.evaluate(({FIRST,names,lits})=>{
    const res={en:[[],[]],nl:[[],[]]};   // [first, later]
    const add=(l,s,t)=>{if(typeof s==='string')res[l][t].push(s)};
    const walk=(l,o,t,d=0)=>{if(d>9||o==null)return;if(typeof o==='string')return add(l,o,t);if(Array.isArray(o))return o.forEach(x=>walk(l,x,t,d+1));if(typeof o==='object')Object.values(o).forEach(x=>walk(l,x,t,d+1))};
    const V=window.__V;
    lits.forEach(s=>add('en',s,0));
    /* maths: whole sentences for small sums, times tables, sharing and squares, plus the pieces say() joins for other sums */
    for(const l of ['en','nl']){const M=V.MT&&V.MT[l];if(!M||!M.say)continue;const S=(op,...x)=>{try{add(l,M.say[op](...x),0)}catch(e){}},A=(op,...x)=>{try{add(l,M.sayAns[op](...x),0)}catch(e){}};
      for(const op in M.say)for(const f of [M.say[op],M.sayAns[op]])f('#A','#B','#C').split(/(#[ABC])/).map(x=>x.trim()).filter(x=>x&&!/^#[ABC]$/.test(x)).forEach(x=>res[l][0].push('\u0000'+x));
      for(let i=0;i<=100;i++)add(l,String(i),0);
      for(let c=4;c<=10;c++)for(let a=1;a<c;a++){S('+',a,c-a);A('+',a,c-a,c);S('-',c,a);A('-',c,a,c-a)}
      for(let a=2;a<=9;a++)for(let b=2;b<=10;b++){S('×',a,b);A('×',a,b,a*b)}
      for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){S('÷',a*b,a);A('÷',a*b,a,b)}
      for(let a=3;a<=15;a++){S('²',a);A('²',a,a,a*a)}
      if(M.fell)for(let n=1;n<=20;n++)try{add(l,M.fell(n),0)}catch(e){}}
    const order=[...FIRST.filter(n=>names.includes(n)),...names.filter(n=>!FIRST.includes(n))];
    for(const n of order){const o=V[n];if(!o||typeof o!=='object')continue;const t=FIRST.includes(n)?0:1;
      if(!Array.isArray(o)&&('en' in o||'nl' in o)){for(const l of ['en','nl'])if(o[l])walk(l,o[l],t)}
      else if(Array.isArray(o)&&o.length&&o[0]&&typeof o[0]==='object'&&!Array.isArray(o[0])&&'en' in o[0]){o.forEach(x=>{add('en',x.en,t);add('nl',x.nl,t)})}
      else walk('en',o,t)}
    if(window.GEO_CONTENT)walk('en',window.GEO_CONTENT,1);
    if(window.READ_EXTRA)walk('en',window.READ_EXTRA,1);
    return res},{FIRST,names,lits});
  await b.close();
  const res={};
  for(const l of Object.keys(raw)){const set=new Set();
    for(const tier of raw[l])tier.forEach(s=>{if(s[0]==='\u0000'){set.add(s.slice(1));return}
      s=s.replace(/\*/g,'');
      if(!/[a-zA-Z0-9]/.test(s)||/[<>{}$]|^#|^https?:|\.(png|svg|js|mp3|webp)$|^[0-9a-f]{4,6}$|^[a-z0-9]+[_-][a-z0-9_-]+$/i.test(s))return;
      units(s).forEach(u=>{if(u.length===1&&!/\d/.test(u))return;set.add(u)})});  // lone letters stay on the device voice
    res[l]=[...set]}
  fs.writeFileSync(out,JSON.stringify(res,null,1));
  for(const l in res)console.log(`${l}: ${res[l].length} lines, ${res[l].join('').length} characters`);
})().catch(e=>{console.error(e);process.exit(1)});
