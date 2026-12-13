// Collects every fixed line the app can speak (words, stories, Rees's lines, numbers)
// by loading index.html in a headless browser and reading its text tables.
// Usage: node collect.js ../../index.html lines.json
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const {units}=require('./norm');
(async()=>{
  const src=path.resolve(process.argv[2]||'../../index.html'),out=process.argv[3]||'lines.json';
  let h=fs.readFileSync(src,'utf8');const mk='const mt=()=>MT[L()];';
  if(!h.includes(mk))throw new Error('Marker not found in index.html: '+mk);
  h=h.replace(mk,mk+'window.__V={T,C,MT,G,AVT,ITEMS,STAGES,PETS,FURN};');
  const tmp=path.join(require('os').tmpdir(),'voice-collect.html');fs.writeFileSync(tmp,h);
  const b=await chromium.launch();const p=await b.newPage();
  const lib=n=>path.join(__dirname,'node_modules',n);
  await p.route(/cdnjs\.cloudflare\.com/,r=>r.fulfill({contentType:'application/javascript',
    path:r.request().url().includes('three')?lib('three/build/three.min.js'):lib('matter-js/build/matter.min.js')}));
  await p.route(/^https?:/,r=>/cdnjs/.test(r.request().url())?r.fallback():r.abort());
  await p.goto('file://'+tmp);await p.waitForFunction(()=>window.__V,null,{timeout:15000});
  const raw=await p.evaluate(()=>{
    const res={en:[],nl:[]};
    const add=(l,s)=>{if(typeof s==='string')res[l].push(s)};
    const walk=(l,o,d=0)=>{if(d>8||o==null)return;if(typeof o==='string')return add(l,o);if(Array.isArray(o))return o.forEach(x=>walk(l,x,d+1));if(typeof o==='object')Object.values(o).forEach(x=>walk(l,x,d+1))};
    const V=window.__V;for(const k of ['T','C','MT','G','AVT'])for(const l of ['en','nl'])if(V[k][l])walk(l,V[k][l]);
    V.ITEMS.forEach(i=>{add('en',i.en);add('nl',i.nl)});V.STAGES.forEach(s=>{add('en',s.en);add('nl',s.nl)});
    V.PETS.forEach(x=>{add('en',x[2]);add('nl',x[3])});V.FURN.forEach(x=>{add('en',x[2]);add('nl',x[3])});
    for(let i=0;i<=100;i++){add('en',String(i));add('nl',String(i))}
    /* maths: whole sentences for the small sums and all times tables, plus the pieces say() joins for bigger sums */
    for(const l of ['en','nl']){const M=V.MT[l];if(!M||!M.say)continue;
      for(let c=4;c<=10;c++){for(let a=1;a<c;a++){add(l,M.say['+'](a,c-a));add(l,M.sayAns['+'](a,c-a,c));add(l,M.say['-'](c,a))}
        for(let k=1;k<=c;k++)add(l,M.sayAns['-'](c,k,c-k))}
      for(let a=2;a<=9;a++)for(let b=2;b<=10;b++){if(b===10&&a>5)continue;add(l,M.say['×'](a,b));add(l,M.sayAns['×'](a,b,a*b))}
      for(let a=2;a<=9;a++)for(let b=2;b<=9;b++){add(l,M.say['÷'](a*b,a));add(l,M.sayAns['÷'](a*b,a,b))}
      if(M.fell)for(let n=1;n<=40;n++)add(l,M.fell(n));
      for(const op in M.say)for(const f of [M.say[op],M.sayAns[op]])f('#A','#B','#C').split(/(#[ABC])/).map(x=>x.trim()).filter(x=>x&&!/^#[ABC]$/.test(x)).forEach(x=>res[l].push('\u0000'+x))}
    return res});
  await b.close();
  const res={};
  for(const l of Object.keys(raw)){const set=new Set();
    raw[l].forEach(s=>{if(s[0]==='\u0000'){set.add(s.slice(1));return}
      if(!/[a-zA-Z0-9]/.test(s)||/[<>{}]|^#|^https?:|\.(png|svg|js)$/.test(s))return;
      units(s).forEach(u=>{if(u.length===1&&!/\d/.test(u))return;set.add(u)})});  // lone letters stay on the device voice
    res[l]=[...set]}
  fs.writeFileSync(out,JSON.stringify(res,null,1));
  for(const l in res)console.log(`${l}: ${res[l].length} lines, ${res[l].join('').length} characters`);
})().catch(e=>{console.error(e);process.exit(1)});
