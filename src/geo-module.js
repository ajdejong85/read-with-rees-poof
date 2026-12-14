/* ===== geo: begin =====
   Owned by the "Add geography as a third subject" thread. Source: src/geo-module.js, CSS: src/geo-module.css, injected by src/inject-geo.py.
   Geography is the third subject. Everything feeds the critter loop: geography work trains the team and warms Explorer eggs,
   every critter has a real homeland that the child finds on a Montessori puzzle map, critters train in their home habitat,
   each level ends with a geography boss (Hero trial), and every boss beaten opens the next expedition region of the world map.
   Data: content/geo-map.js (window.GEO_MAP, Natural Earth) and content/geo-content.js (window.GEO_CONTENT).
   Critter hooks go through window.CCX when the critters block offers it; without it geography still works on its own. */
{
const GC=window.GEO_CONTENT,GM=window.GEO_MAP;
if(GC&&GM){
const gE=s=>esc(s);
const CX=()=>window.CCX||null;
const GDEF={little:3,big:7};
const NAMES_C={AF:'Africa',AS:'Asia',EU:'Europe',NA:'North America',SA:'South America',OC:'Australia and Oceania',AN:'Antarctica'};
const CSHORT={...NAMES_C,OC:'Australia'};
const REGIONS=['SA','OC','NA','AF','EU','AS'];
const INFO=GM.info;
/* ---------- pictures: extra 3D pictures for geography (same set as the rest of the app) ---------- */
['1f998','1f43c','1f43b-200d-2744','1f999','1f42a','1f994','1f9a5','1f9ad','1f3dc','1f3dd','1f3d4','26f0','1f30b','1f3de','1f335','1f334','1f9ed','1f30e','1f30f','1f30a','1f9ca','2744','1f321','1f4cd','1f99c','1f33e','1f985','1f42b','26cf','2600','1f327','1f4c8','1f3ed','1f6e2'].forEach(k=>{try{EMO.add(k)}catch(e){}});
/* explorer critters can live in the city like the others */
GC.CRITTERS.forEach(c=>{if(!BYID[c.id]){const it={id:c.id,e:c.e,en:c.an,nl:c.an,cost:9,cat:'animals',sz:1.1,f:'',qty:1,geo:1};ITEMS.push(it);BYID[c.id]=it}});

/* ---------- state ---------- */
const gP=()=>{const p=P();if(!p.geo)p.geo={};const g=p.geo;
  if(!g.max){g.max=GDEF[S.mode];g.cur=g.max}g.done=g.done||{};g.lv=g.lv||{};g.hist=g.hist||{};g.tlock=g.tlock||{};g.exp=g.exp||{placed:{},done:[]};
  g.exp.placed=g.exp.placed||{};g.exp.done=g.exp.done||[];g.homes=g.homes||{};g.hab=g.hab||{};g.trials=g.trials||[];g.beat=g.beat||{};g.kst=g.kst||{};
  if(g.lb==null)g.lb=g.max;g.lb=Math.min(g.lb,g.max);return g};
const gLv=()=>{const g=gP();return Math.min(g.max,g.cur||g.max)};
const lvName=n=>GC.LEVELS[n-1].nm;
const big=()=>S.mode==='big';
window.geoAxes=()=>{try{const g=gP();return Math.max(0,g.max-g.lb)}catch(e){return 0}};
const xy=(lat,lon)=>[(lon+180)/360*GM.world.w,(GM.world.latN-lat)/360*GM.world.w];
const mxy=(m,lat,lon)=>[(lon-m.lw)*m.cos*m.k,(m.ln-lat)*m.k];
const flagSrc=k=>{k=k.toLowerCase();return 'img/flags/'+k+(k==='es'||k==='mx'?'.webp':'.svg')};
const FLAGS=new Set('us ca mx br ar cl pe co gb fr de it es pt nl be ch at se no fi dk ie pl gr ru ua tr cn jp kr in id th vn ph sa eg ng ke za ma et gh au nz is cu jm ve'.split(' '));
const hasFlag=k=>FLAGS.has(k.toLowerCase());
const flagImg=(k,cls)=>`<img class="gflag ${cls||''}" src="${flagSrc(k)}" alt="" draggable="false">`;
const known=lv=>{let a=[];for(const k in GC.KNOWN)if(+k<=lv)a=a.concat(GC.KNOWN[k]);return a.filter(k=>INFO[k])};
const cname=k=>INFO[k]?INFO[k].n:k;
const plain=s=>s.replace(/\*/g,'');
const gapWord=s=>(s.match(/\*([^*]+)\*/)||[])[1]||'';

/* ---------- small drawings: land and water forms (Montessori brown land, blue water), landforms, water pictures ---------- */
const LAND='#b9874b',WATER='#3d9be0',SKY='#cfeeff';
function formSVG(nm){const W=(d,c)=>`<path d="${d}" fill="${c}"/>`;let s='';
  const box=c=>`<rect width="120" height="90" fill="${c}"/>`;
  switch(nm){
   case'island':s=box(WATER)+W('M30 45c0-18 20-26 36-22s26 14 24 26-16 20-32 18-28-6-28-22z',LAND);break;
   case'lake':s=box(LAND)+W('M30 45c0-18 20-26 36-22s26 14 24 26-16 20-32 18-28-6-28-22z',WATER);break;
   case'peninsula':s=box(WATER)+W('M0 70h120v20H0zM42 72c0-20 4-40 18-46s18 26 18 46z',LAND);break;
   case'gulf':s=box(LAND)+W('M0 70h120v20H0zM42 72c0-20 4-40 18-46s18 26 18 46z',WATER);break;
   case'cape':s=box(WATER)+W('M0 0h50c10 20 30 30 62 44-32 6-52 18-62 46H0z',LAND);break;
   case'bay':s=box(LAND)+W('M0 0h50c10 20 30 30 62 44-32 6-52 18-62 46H0z',WATER);break;
   case'isthmus':s=box(WATER)+W('M0 0h120v30H0zM0 60h120v30H0zM52 28h16v34H52z',LAND);break;
   case'strait':s=box(LAND)+W('M0 0h120v30H0zM0 60h120v30H0zM52 28h16v34H52z',WATER);break;
   case'archipelago':s=box(WATER)+W('M18 24c4-8 18-8 20 0s-6 12-12 12-10-6-8-12zM58 18c6-6 18-4 18 4s-10 10-16 8-6-8-2-12zM84 44c6-6 20-2 18 8s-14 10-18 4-4-8 0-12zM30 60c4-6 16-6 18 2s-8 12-14 10-8-6-4-12zM64 64c4-4 12-4 12 2s-6 8-10 6-4-4-2-8z',LAND);break;
   case'system of lakes':s=box(LAND)+W('M18 24c4-8 18-8 20 0s-6 12-12 12-10-6-8-12zM58 18c6-6 18-4 18 4s-10 10-16 8-6-8-2-12zM84 44c6-6 20-2 18 8s-14 10-18 4-4-8 0-12zM30 60c4-6 16-6 18 2s-8 12-14 10-8-6-4-12zM64 64c4-4 12-4 12 2s-6 8-10 6-4-4-2-8z',WATER);break;
   case'mountain':s=box(SKY)+W('M0 90L46 18l16 22 12-14 46 64z','#8a6a44')+W('M46 18l10 14-6 4-8-6-6 6zM74 26l8 10-5 3z','#fff');break;
   case'valley':s=box(SKY)+W('M0 90V14l30 10 22 50h16l22-50 30-10v76z','#7d9a4a')+W('M54 74h12l4 16H50z',WATER);break;
   case'plateau':s=box(SKY)+W('M0 90V70h14l12-36h68l12 36h14v20z','#b07a3c')+W('M26 34h68v4H26z','#8bb04a');break;
   case'plain':s=box(SKY)+W('M0 62q60-6 120 0v28H0z','#8bc34a')+W('M0 74q60-4 120 0v16H0z','#7cb342');break;
   case'volcano':s=box(SKY)+W('M0 90l44-58h32l44 58z','#6d4c41')+W('M44 32h32l-6-6H50z','#ff7043')+W('M52 26c-4-10 2-18 10-20 10 2 12 12 6 20z','rgba(120,120,120,.7)')+W('M58 32l-6 18 4 2 6-20z','#ff5722');break;
   case'canyon':s=box(SKY)+W('M0 30h40l6 60H0zM120 30H80l-6 60h46z','#c0603a')+W('M46 84h28l2 6H44z',WATER)+W('M0 30h40v4H0zM80 30h40v4H80z','#a04a2a');break;
   case'delta':s=box(WATER)+W('M0 0h120v40c-14 6-22 4-30 0-8 6-20 6-30 0-10 6-22 6-30 0-10 4-20 4-30 0z',LAND)+W('M56 0h8l2 20 14 20-4 2-12-16-2 18h-4l-2-18-12 16-4-2 14-20z',WATER);break;
   case'hill':s=box(SKY)+W('M0 90c10-30 40-46 60-46s50 16 60 46z','#7cb342');break;
   case'coast':s=box(WATER)+W('M0 0h60c-6 20 10 30 0 50s6 30 0 40H0z',LAND)+W('M58 0c-6 20 10 30 0 50s6 30 0 40h8c6-10-10-20 0-40s-6-30 0-50z','#f2d79a');break;
   case'glacier':s=box(SKY)+W('M0 90L30 10l30 30 30-24 30 74z','#8a8f99')+W('M40 30l20 14 30-20 6 66H34z','#e3f2fd')+W('M48 44l6 40M66 46l-2 38M80 40l4 46','none');break;
  }
  return `<svg class="gform" viewBox="0 0 120 90" aria-hidden="true">${s}<rect width="120" height="90" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/></svg>`}
const ICON={lake:formSVG('lake'),river:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="#8bc34a"/><path d="M-4 20c30 0 30 24 60 24s34 24 68 24" stroke="${WATER}" stroke-width="14" fill="none"/></svg>`,
 sea:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="${WATER}"/><path d="M0 30q15-10 30 0t30 0 30 0 30 0M0 55q15-10 30 0t30 0 30 0 30 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/></svg>`,
 pond:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="#7cb342"/><ellipse cx="60" cy="50" rx="34" ry="20" fill="${WATER}"/><path d="M28 40v-16M32 40v-20M90 44v-14" stroke="#2e7d32" stroke-width="3"/></svg>`,
 oil:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="#ffe9b0"/><path d="M40 84V40h40v44zM40 50h40M40 70h40" stroke="#333" stroke-width="3" fill="#455a64"/><path d="M60 10c-8 12-12 18-12 24a12 12 0 0024 0c0-6-4-12-12-24z" fill="#212121"/></svg>`,
 coal:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="#eceff1"/><path d="M24 70l10-22 18-6 14 10 16-8 16 12 4 14z" fill="#263238"/><path d="M40 52l6-4M70 56l8 2" stroke="#90a4ae" stroke-width="3"/></svg>`,
 gas:`<svg class="gform" viewBox="0 0 120 90"><rect width="120" height="90" fill="#e3f2fd"/><path d="M60 18c-10 16-22 26-22 40a22 22 0 0044 0c0-14-12-24-22-40z" fill="#42a5f5"/><path d="M60 42c-5 8-10 12-10 18a10 10 0 0020 0c0-6-5-10-10-18z" fill="#bbdefb"/></svg>`};
const pic=x=>x&&x[0]==='@'?ICON[x.slice(1)]:`<span class="gpe">${x||''}</span>`;

/* ---------- maps ---------- */
function worldSVG(o){o=o||{};const W=GM.world,ex=o.done||[],lock=o.lock||[];
  let s=`<svg class="gmap" viewBox="0 0 ${W.w} ${W.h}" preserveAspectRatio="xMidYMid meet"><rect width="${W.w}" height="${W.h}" fill="#9fd3f0"/>`;
  if(o.grid){for(let la=-60;la<=80;la+=(o.grid===2?10:30)){const y=xy(la,0)[1];s+=`<line x1="0" x2="${W.w}" y1="${y}" y2="${y}" class="glat${la===0?' eq':''}"/>`}
    for(let lo=-150;lo<=180;lo+=(o.grid===2?10:30)){const x=xy(0,lo)[0];s+=`<line y1="0" y2="${W.h}" x1="${x}" x2="${x}" class="glon${lo===0?' pm':''}"/>`}}
  if(o.countries){for(const k in W.c)s+=`<path d="${W.c[k]}" class="gctry" data-k="${k}"/>`}
  else for(const c in W.cont){const C=W.cont[c];const col=o.mono?'#c8b27a':lock.includes(c)?'#6f8f5f':o.plain?'#e9dfc4':C.col;
    s+=`<path d="${C.d}" fill="${col}" class="gcont${lock.includes(c)?' glock':''}${ex.includes(c)?' gdone':''}" data-k="${c}"/>`}
  if(o.grid){for(let la=-60;la<=60;la+=30){const y=xy(la,0)[1];s+=`<text x="6" y="${y-3}" class="glab">${Math.abs(la)}°${la>0?'N':la<0?'S':''}</text>`}
    for(let lo=-150;lo<=150;lo+=30){const x=xy(0,lo)[0];s+=`<text x="${x+3}" y="${W.h-6}" class="glab">${Math.abs(lo)}°${lo>0?'E':lo<0?'W':''}</text>`}}
  return s+(o.extra||'')+'</svg>'}
function contSVG(c,o){o=o||{};const m=GM.maps[c];let s=`<svg class="gmap" viewBox="0 0 ${m.w} ${m.h}" preserveAspectRatio="xMidYMid meet"><rect width="${m.w}" height="${m.h}" fill="#9fd3f0"/>`;
  for(const k in m.bg)s+=`<path d="${m.bg[k]}" class="gbg"/>`;
  for(const k in m.p)s+=`<path d="${m.p[k].d}" class="${o.cls?o.cls(k):'gpc'}" data-k="${k}" ${o.fill?`fill="${o.fill(k)}"`:''}/>`;
  return s+(o.extra||'')+'</svg>'}

/* ---------- adaptive difficulty (2, 3 or 4 choices), like the reading works ---------- */
function aLv(id){const g=gP(),k=gLv()+':'+id;return g.lv[k]||(gLv()<=2?1:2)}
function adapt(id,first){const g=gP(),k=gLv()+':'+id;const h=(g.hist[k]=(g.hist[k]||[]).concat(first?1:0).slice(-6));let lv=aLv(id);
  if(h.length>=5&&h.slice(-5).every(x=>x)&&lv<3){lv++;g.hist[k]=[]}else if(h.length>=4&&h.slice(-4).filter(x=>!x).length>=3&&lv>1){lv--;g.hist[k]=[]}g.lv[k]=lv}
const nOpts=id=>[0,2,3,4][aLv(id)];

/* ---------- question makers: {q, a, opts, h, fig, why} ---------- */
function fromBank(name,n){const b=GC.B[name];if(!b)return null;const it=rnd(b);return mk(it[0],it[1],it[2],it[3],'',n)}
function mk(q,a,wrong,h,fig,n){const w=shuffle(wrong.filter(x=>x!==a)).slice(0,Math.max(1,(n||4)-1));return {q,a,opts:shuffle([a,...w]),h,fig:fig||''}}
const DIRS=[['north',0,-1],['east',1,0],['south',0,1],['west',-1,0]],DIR8=[['north',0,-1],['northeast',1,-1],['east',1,0],['southeast',1,1],['south',0,1],['southwest',-1,1],['west',-1,0],['northwest',-1,-1]];
const MARKS=[['house','🏠'],['tree','🌳'],['tent','⛺'],['castle','🏰'],['school','🏫'],['fountain','⛲'],['church','⛪'],['volcano','🌋']];
function gridFig(cells,o){o=o||{};const N=5;let s=`<div class="ggrid${o.scale?' sc':''}">`;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=cells.find(m=>m.x===x&&m.y===y);s+=`<span>${c?c.e:''}</span>`}
  s+=`</div>`;return `<div class="ggridw">${s}<svg class="gcomp" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#fff" stroke="#0b5d66" stroke-width="2"/><path d="M30 6l5 24-5 4-5-4z" fill="#ff5a5f"/><path d="M30 54l5-24-5-4-5 4z" fill="#0b5d66"/><text x="30" y="15" text-anchor="middle" font-size="9" font-weight="700">N</text><text x="30" y="53" text-anchor="middle" font-size="9" font-weight="700">S</text><text x="52" y="33" text-anchor="middle" font-size="9" font-weight="700">E</text><text x="8" y="33" text-anchor="middle" font-size="9" font-weight="700">W</text></svg>${o.scale?`<div class="gscale"><i></i>${o.scale}</div>`:''}</div>`}
function gridSet(k){const ms=shuffle(MARKS).slice(0,k);const cells=[];const free=()=>{for(;;){const x=ccR(0,4),y=ccR(0,4);if(!cells.some(c=>c.x===x&&c.y===y))return [x,y]}};
  return {ms,cells,free,put:(m,x,y)=>cells.push({x,y,e:m[1],nm:m[0]})}}
const ccR=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const GEN={
 grid1(n){for(let t=0;t<50;t++){const G=gridSet(4);const [ax,ay]=G.free();G.put(G.ms[0],ax,ay);const d=rnd(DIRS),bx=ax+d[1],by=ay+d[2];if(bx<0||by<0||bx>4||by>4)continue;
   G.put(G.ms[1],bx,by);for(const m of G.ms.slice(2)){let p;do{p=G.free()}while(Math.abs(p[0]-ax)+Math.abs(p[1]-ay)===1);G.put(m,p[0],p[1])}
   if(Math.random()<.5)return mk(`What is just ${d[0]} of the ${G.ms[0][0]}?`,`the ${G.ms[1][0]}`,G.ms.slice(2).map(m=>`the ${m[0]}`).concat(['nothing']),'Put your finger on the first picture. Find the N on the compass and move one square that way.',gridFig(G.cells),n);
   return mk(`Which way is the ${G.ms[1][0]} from the ${G.ms[0][0]}?`,d[0],DIRS.map(x=>x[0]),'Start at the first picture. Look at the compass: which letter points towards the second picture?',gridFig(G.cells),n)}},
 grid2(n){if(Math.random()<.4)return fromBank('map3',n);for(let t=0;t<80;t++){const G=gridSet(4);const [ax,ay]=G.free();const d=rnd(DIRS),k=ccR(2,3),bx=ax+d[1]*k,by=ay+d[2]*k;if(bx<0||by<0||bx>4||by>4)continue;
   G.put(G.ms[0],ax,ay);G.put(G.ms[1],bx,by);for(const m of G.ms.slice(2)){const p=G.free();G.put(m,p[0],p[1])}
   return mk(`Rees starts at the ${G.ms[0][0]} and walks ${k} squares ${d[0]}. Where is she now?`,`at the ${G.ms[1][0]}`,G.ms.slice(2).map(m=>`at the ${m[0]}`).concat(['in the lake']),`Find ${d[0]} on the compass. Count ${k} squares that way, one square at a time.`,gridFig(G.cells),n)}},
 grid3(n){if(Math.random()<.35)return fromBank('comp4',n);for(let t=0;t<80;t++){const G=gridSet(4);const [ax,ay]=G.free();
   if(Math.random()<.6){const d=rnd(DIR8.filter((x,i)=>i%2)),k=ccR(1,3),bx=ax+d[1]*k,by=ay+d[2]*k;if(bx<0||by<0||bx>4||by>4)continue;G.put(G.ms[0],ax,ay);G.put(G.ms[1],bx,by);for(const m of G.ms.slice(2)){const p=G.free();G.put(m,p[0],p[1])}
     return mk(`Which direction is the ${G.ms[1][0]} from the ${G.ms[0][0]}?`,d[0],DIR8.map(x=>x[0]),'Is it up or down from the first picture (north or south)? Is it right or left (east or west)? Put the two together, north or south first.',gridFig(G.cells),n)}
   const d=rnd(DIRS),k=ccR(2,4),sc=rnd([1,2,5,10]),bx=ax+d[1]*k,by=ay+d[2]*k;if(bx<0||by<0||bx>4||by>4)continue;G.put(G.ms[0],ax,ay);G.put(G.ms[1],bx,by);for(const m of G.ms.slice(2)){const p=G.free();G.put(m,p[0],p[1])}
   return mk(`Each square is ${sc} km. How far is it from the ${G.ms[0][0]} to the ${G.ms[1][0]}?`,`${k*sc} km`,[`${k} km`,`${(k+1)*sc} km`,`${(k-1)*sc} km`,`${k+sc} km`],`Count the squares between them, then add ${sc} km for every square.`,gridFig(G.cells,{scale:`1 square = ${sc} km`}),n)}},
 contOf3(n){const k=rnd(known(4));const c=INFO[k].c;return mk(`On which continent is ${cname(k)}?`,CSHORT[c],Object.values(CSHORT).filter(x=>x!==CSHORT[c]&&x!=='Antarctica'),`Think of the puzzle map. Where did you put ${cname(k)}?`,hasFlag(k)?`<div class="gfig">${flagImg(k)}</div>`:'',n)},
 bigger(n){for(let t=0;t<40;t++){const ks=pick(known(5),3).sort((a,b)=>INFO[b].km2-INFO[a].km2);if(INFO[ks[0]].km2<INFO[ks[1]].km2*1.6)continue;
   return mk(`Which country has the biggest area?`,cname(ks[0]),ks.slice(1).map(cname),'Picture each country on the world map. Which one covers the most land?','',n)}},
 flag(n){const ks=known(GENLV()>=5?5:4).filter(hasFlag),k=rnd(ks);return mk('Which country has this flag?',cname(k),pick(ks.filter(x=>x!==k),5).map(cname),'Look at the colours and shapes. Where have you seen this flag?',`<div class="gfig">${flagImg(k,'big')}</div>`,n)},
 flag4(n){return GEN.flag(n)},
 capital(n){const ks=known(GENLV()>=6?5:4).filter(k=>INFO[k].cap),k=rnd(ks);return mk(`What is the capital city of ${cname(k)}?`,INFO[k].cap,pick(ks.filter(x=>x!==k),5).map(x=>INFO[x].cap),'The capital is where the country’s government meets. Think of the capital cards.',hasFlag(k)?`<div class="gfig">${flagImg(k)}</div>`:'',n)},
 hemi(n){for(let t=0;t<40;t++){const k=rnd(known(5)),I=INFO[k];
   if(Math.random()<.5&&Math.abs(I.lat)>=8)return mk(`Is ${cname(k)} in the Northern or the Southern Hemisphere?`,I.lat>0?'Northern Hemisphere':'Southern Hemisphere',[I.lat>0?'Southern Hemisphere':'Northern Hemisphere'],'Is it above the equator (north) or below it (south)?',worldMini(I),n);
   if(Math.abs(I.lon)>=12)return mk(`Is ${cname(k)} in the Eastern or the Western Hemisphere?`,I.lon>0?'Eastern Hemisphere':'Western Hemisphere',[I.lon>0?'Western Hemisphere':'Eastern Hemisphere'],'Is it east (right) or west (left) of the Prime Meridian, the 0° line through London?',worldMini(I),n)}},
 coord(n){const ks=['US','CA','BR','AU','CN','IN','RU','AR','EG','DZ','SA','MN','MX','PE','NG','ET','TR','IR','KZ','ZA','LY','SD','CD','CO','VE','ES','FR','DE','NO','SE','FI','PK','TH','AF'].filter(k=>INFO[k]);
   for(let t=0;t<40;t++){const k=rnd(ks),I=INFO[k];if(k==='RU'){I.lat=62;I.lon=96}const la=Math.round(I.lat/5)*5,lo=Math.round(I.lon/5)*5;const lab=`${Math.abs(la)}°${la>0?'N':la<0?'S':''}, ${Math.abs(lo)}°${lo>0?'E':lo<0?'W':''}`;
     const [x,y]=xy(la,lo);const dot=`<circle cx="${x}" cy="${y}" r="9" fill="#ff1744" stroke="#fff" stroke-width="3"/>`;
     const others=ks.filter(o=>o!==k&&INFO[o].c!==INFO[k].c);
     if(Math.random()<.5)return mk(`The red dot is at about ${lab}. Which country is it in?`,cname(k),pick(others,5).map(cname),'Find the latitude line first (north or south of the equator), then the longitude line (east or west of the Prime Meridian). Where do they cross?',`<div class="gfig wide">${worldSVG({grid:1,extra:dot})}</div>`,n);
     const wr=[[-la,lo],[la,-lo],[lo>0?la:la,lo+60*(lo>100?-1:1)],[la+(la>40?-30:30),lo]].map(([a,b])=>`${Math.abs(a)}°${a>0?'N':a<0?'S':''}, ${Math.abs(b)}°${b>0?'E':b<0?'W':''}`).filter(x=>x!==lab);
     return mk('What are the coordinates of the red dot?',lab,wr,'Read up and down first: how far north or south of the equator? Then across: how far east or west of the Prime Meridian?',`<div class="gfig wide">${worldSVG({grid:1,extra:dot})}</div>`,n)}},
 tz(n){if(Math.random()<.35)return fromBank('time7',n);const lo=rnd([-135,-120,-90,-75,-60,-45,-30,30,45,60,75,90,120,135]),h=12+lo/15;const f=x=>{x=((x%24)+24)%24;const hh=x%12||12;return `${hh} ${x<12?'am':'pm'}`};
   return mk(`It is 12 noon at 0° longitude, in London. What time is it at ${Math.abs(lo)}°${lo>0?'E':'W'}?`,f(h),[f(24-h),f(h+2),f(h-2),f(12+lo/10)].filter(x=>x!==f(h)),`Every 15° is one hour. Divide ${Math.abs(lo)} by 15. East is later in the day, west is earlier.`,'',n)},
 dirTo(n){const ks=known(5);for(let t=0;t<80;t++){const [a,b]=pick(ks,2),A=INFO[a],B=INFO[b];const dy=B.lat-A.lat,dx=((B.lon-A.lon+540)%360)-180;if(Math.hypot(dx,dy)<15)continue;
   const ang=(Math.atan2(dx,dy)*180/Math.PI+360)%360,i=Math.round(ang/45)%8;if(Math.abs(ang-i*45)>12&&Math.abs(ang-i*45)<348)continue;
   return mk(`Which direction would you travel from ${cname(a)} to ${cname(b)}?`,DIR8[i][0],DIR8.map(x=>x[0]),`Find ${cname(a)} on the map, then ${cname(b)}. Is it north or south? East or west? Put them together.`,worldMini(A,B),n)}},
 nb(n){const ks=known(5).filter(k=>INFO[k].nb.length);for(let t=0;t<40;t++){const k=rnd(ks),I=INFO[k],nb=I.nb.filter(x=>INFO[x]);if(!nb.length)continue;const a=rnd(nb);
   const wr=Object.keys(INFO).filter(x=>INFO[x].c===I.c&&x!==k&&!I.nb.includes(x));if(wr.length<3)continue;
   return mk(`Which country shares a border with ${cname(k)}?`,cname(a),pick(wr,5).map(cname),`Picture ${cname(k)} on the map. Which country touches its edge?`,'',n)}}
};
let GENLVv=0;const GENLV=()=>GENLVv||gLv();
function worldMini(A,B){const pt=I=>{const [x,y]=xy(I.lat,I.lon);return `<circle cx="${x}" cy="${y}" r="9" fill="#ff1744" stroke="#fff" stroke-width="3"/>`};
  return `<div class="gfig wide">${worldSVG({grid:1,mono:1,extra:(A?pt(A):'')+(B?pt(B).replace('#ff1744','#2962ff'):'')})}</div>`}
/* a generic item maker for a work or trial source name */
function makeQ(src,n){if(GEN[src])return GEN[src](n);if(GC.B[src])return fromBank(src,n);
  if(src==='forms'){const f=rnd(GC.FORMS.slice(0,gLv()<=2?6:10));return mk('Which land or water form is this?',f[0],GC.FORMS.map(x=>x[0]),'Look at what is all around, and what is in the middle. Brown is land, blue is water.',`<div class="gfig">${formSVG(f[0])}</div>`,n)}
  if(src==='land'){const f=rnd(GC.LANDF);return mk(`Which landform is ${f[1]}?`,f[0],GC.LANDF.map(x=>x[0]),'Picture each landform. Which one matches every word of the description?',`<div class="gfig">${formSVG(f[0])}</div>`,n)}
  if(src==='sort:landwater'){const c=rnd(GC.SORT.landwater.cards);return mk(`Is a ${c[0]} land or water?`,c[2]==='land'?'land':'water',[c[2]==='land'?'water':'land'],'Could you walk on it, or would you swim?',`<div class="gfig">${pic(c[1])}</div>`,2)}
  if(src.startsWith('find:'))return findQ(src.slice(5),n,true);
  return fromBank('globe1',n)}
/* tap-on-map questions used inside trials (as choices, so a trial is one answer per question) */
function findQ(set,n,asMC){if(set==='cont'||set==='contocean'){const c=rnd(Object.keys(NAMES_C));const fig=`<div class="gfig wide">${worldSVG({extra:(()=>{const C=GM.world.cont[c];return `<path d="${C.d}" fill="#ff1744" stroke="#fff" stroke-width="2"/>`})(),mono:1})}</div>`;
    return mk('Which continent is shown in red?',NAMES_C[c],Object.values(NAMES_C),'Look at its shape and where it sits on the globe. Remember the puzzle map.',fig,n)}
  const ks=known(4).filter(k=>INFO[k].km2>250000&&GM.world.c[k]);const k=rnd(ks);
  return mk('Which country is shown in red?',cname(k),pick(ks.filter(x=>x!==k),5).map(cname),'Which continent is it on? Then think about its shape.',`<div class="gfig wide">${worldSVG({countries:1,extra:`<path d="${GM.world.c[k]}" fill="#ff1744" stroke="#fff" stroke-width="1.5"/>`})}</div>`,n)}

/* ---------- the shelf ---------- */
function worksFor(lv){const ws=(GC.WORKS[lv]||[]).slice();return ws}
function geoShelf(){if(needHero(geoShelf))return;
  const g=gP();if(!g.placeDone&&g.cur===GDEF[S.mode]&&!g.trials.length){g.placeDone=1;save();return place0()}
  const lv=gLv(),mx=g.max,ws=worksFor(lv);
  const done=id=>g.done[lv+':'+id]||0;
  const card=(id,pv,nm,ds,extra)=>`<button class="work" data-gw="${gE(id)}">${done(id)?`<span class="dn">✓ ${done(id)}</span>`:''}${extra||''}<div class="pv">${pv}</div><b>${gE(nm)}</b><span>${gE(ds)}</span></button>`;
  const sug=ws.find(w=>!done(w.id));
  let h=ws.map(w=>card(w.id,w.pv,w.nm,w.ds,w===sug?'<span class="sug">Try this</span>':'')).join('');
  const reg=curRegion();
  const exp=lv>=3?(reg?card('expedition','🧭',`Expedition: ${NAMES_C[reg]}`,`${(g.exp.placed[reg]||[]).length} of ${Object.keys(GM.maps[reg].p).length} countries on the puzzle map`):`<button class="work" data-gw="atlas"><div class="pv">🗺️</div><b>Expeditions</b><span>${g.exp.done.length>=6?'You explored every continent!':'Beat the next boss to open a new region'}</span></button>`):'';
  const boss=bossName(lv);
  const trial=`<button class="work test" data-gw="trial">${lv<mx?'<span class="dn">✓</span>':''}<div class="pv"><svg width="54" height="54" viewBox="0 0 24 24"><path d="M12 2l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 15.5 6.7 18.4l1.2-6L3.4 8.3l6-.7z" fill="#ffd23f" stroke="#c99700" stroke-width="1.2"/></svg></div><b>Hero trial: ${gE(boss)}</b><span>${g.tlock[lv]?'Finish one practice work first, then try again.':lv<9?`Beat the boss to unlock level ${lv+1}${lv>=2?' and a new expedition':''}`:'The final geography boss'}</span></button>`;
  h=`<h3 class="wsec">Explore</h3>`+exp+h+`<h3 class="wsec">Critters and bosses</h3>`+card('habitat','🌿','Habitat training','Train a critter in its home habitat')+card('atlas','🗺️','Explorer map','Your expeditions and critter homelands')+trial;
  const quest=CX()&&CX().questHTML?(()=>{try{return CX().questHTML('geo')}catch(e){return ''}})():'';
  gShow(`<section class="gs geos">${gTop(`Geography · Level ${lv}: ${lvName(lv)}`)}${quest}
   <div class="path" id="gpath">${GC.LEVELS.map((x,i)=>{const n=i+1,cls=n<mx?'ok':n===mx?'now':'lock';return `<button class="pt ${cls}${n===lv?' cur':''}" data-gl="${n}" ${n>mx?'disabled':''} aria-label="Level ${n}">${n<mx?'✓':n}</button>`}).join('')}</div>
   ${gRees('gbub')}<p class="note">${gE(GC.LEVELS[lv-1].age)}. Montessori geography: first the globe and the continents, then puzzle maps, then the details.</p><div class="works">${h}</div></section>`);
  backTo(()=>home());
  const gs=$('gscreen');
  try{const q=gs.querySelector('.quest');if(q){q.querySelectorAll('.qteam,.qegg').forEach(x=>x.onclick=()=>CX().nest('geo'));const qb=q.querySelector('.qboss');if(qb)qb.onclick=()=>trial()}}catch(e){}
  gs.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{g.cur=+b.dataset.gl;save();geoShelf()});
  gs.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>openWork(b.dataset.gw));
  const line=lv<mx?'This level is done. Practise here any time, or go back to your newest level.':rnd(['Which work would you like to do?','Every geography work trains your critters.',`Beat ${boss} to open a new part of the world!`]);
  $('gbub').textContent=line;
}
window.geoShelf=geoShelf;
function backTo(f){document.querySelectorAll('#gscreen .gback').forEach(b=>b.onclick=f)}
function openWork(id){const lv=gLv();
  if(id==='trial')return trial();if(id==='expedition')return expedition();if(id==='atlas')return atlas();if(id==='habitat')return habitat();
  const w=worksFor(lv).find(x=>x.id===id);if(!w)return geoShelf();
  ({sort:runSort,puzzle:runPuzzle,cards:runCards,find:runFind,mc:runMC})[w.k](w)}

/* ---------- finishing a work: stars, critter training, egg warming ---------- */
function workDone(w,stars,extraLine){const g=gP(),lv=gLv();g.done[lv+':'+w.id]=(g.done[lv+':'+w.id]||0)+1;
  if(g.tlock[lv])delete g.tlock[lv];
  if(stars)gStar(stars);let news=[];try{if(CX()&&CX().work)news=CX().work('geo')||[]}catch(e){console.warn('geo',e)}save();
  endScreen(`You finished ${w.nm.replace(/[?!.]$/,'')}.`,stars,[extraLine].filter(Boolean),()=>openWork(w.id),news)}
function endScreen(title,stars,lines,again,news,top){
  gShow(`<section class="gs gend">${gTop('Well done!')}<div class="card" style="align-items:center;text-align:center"><svg class="pip" viewBox="0 0 200 200" style="width:140px;height:140px"><use href="#rees"/></svg><h2>${gE(title)}</h2>
   ${top||''}<p class="f" style="font-size:20px;margin:0">${stars==null?'':stars?`You earned ${stars} ${stars===1?'star':'stars'}.`:'Good practice. Stars come from answers right the first time.'}</p>${lines.map(x=>`<p class="ccnews">${gE(x)}</p>`).join('')}</div>
   <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${again?'<button class="btn b1" id="gagain">Do it again</button>':''}<button class="btn b2" id="gshelf">Choose other work</button><button class="btn b3" id="gworld">Go to my world</button></div></section>`);
  backTo(geoShelf);if(again)$('gagain').onclick=again;$('gshelf').onclick=geoShelf;$('gworld').onclick=()=>world();mood('happy',2500);
  if(news&&news.length){const host=$('gscreen').querySelector('.gs');let ok=false;try{if(CX()&&CX().report){CX().report(host,news,'geo');ok=true}}catch(e){}
    if(!ok)host.querySelector('.card').insertAdjacentHTML('beforeend',news.map(x=>`<p class="ccnews">${gE(x)}</p>`).join(''))}say(title+' '+(stars>0?`You earned ${stars} ${stars===1?'star':'stars'}.`:''))}

/* ---------- multiple choice work (with control of error and Show me how) ---------- */
let Q=null;
function runMC(w){const n=6;const src=[w.gen,w.bank].filter(Boolean);
  Q={w,i:0,n,stars:0,src,q:null};nextMC()}
function srcPick(){return Q.src.length>1&&Math.random()<.5?Q.src[1]:Q.src[0]}
function nextMC(){if(Q.i>=Q.n)return workDone(Q.w,Q.stars);let q=null;for(let t=0;t<6&&!q;t++)q=makeQ(srcPick(),nOpts(Q.w.id));Q.q=q;Q.tried=0;Q.helped=false;drawMC()}
function drawMC(){const q=Q.q;
  gShow(`<section class="gs">${gTop(Q.w.nm)}<div class="bar"><i style="width:${Q.i/Q.n*100}%"></i></div><div class="card" id="gcard"><p class="ask">${gE(q.q)}</p>${q.fig}
   <div class="opts${q.opts.some(o=>o.length>14)?' long':''}" id="gopts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}">${gE(o)}</button>`).join('')}</div></div>
   <div class="pipline">${'<svg viewBox="0 0 200 200" class="greesv"><use href="#rees"/></svg>'}<div class="bub" id="gbub"></div><button class="askb" id="ghear"><span>Hear it</span></button><button class="askb how" id="ghow"><span>Show me how</span></button></div></section>`);
  backTo(geoShelf);$('gbub').textContent=rnd(['Take your time.','Look carefully at the picture.','Read every answer.']);say(q.q);
  $('ghear').onclick=()=>say(q.q);$('ghow').onclick=()=>walkMC(q);
  $('gopts').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;answerMC(b)}}
function answerMC(b){const q=Q.q,o=q.opts[+b.dataset.i];
  if(o===q.a){b.classList.add('ok');document.querySelectorAll('#gopts .opt').forEach(x=>x.disabled=true);
    const first=!Q.tried,earn=!Q.helped&&(first||(Q.tried===1&&q.opts.length>=4));if(earn)Q.stars++;adapt(Q.w.id,first);kst(Q.w.id,first);
    $('gbub').textContent=first?rnd(['Yes! Well done.','That is right!','Brilliant, explorer!']):'You found it.';mood('happy');say(first?'That is right!':'You found it.');
    setTimeout(()=>{Q.i++;nextMC()},1300);return}
  Q.tried++;shake(b);lockFor($('gcard'),1700);mood('think');
  if(Q.tried>=3){$('gbub').textContent="Let's try a fresh one. Mistakes help us learn!";say("Let's try a fresh one. Mistakes help us learn!");setTimeout(()=>{adapt(Q.w.id,false);nextMC()},1800);return}
  $('gbub').textContent=q.h;say(q.h);
  if(Q.tried===2){const box=$('gopts');shuffle([...box.children]).forEach(x=>box.appendChild(x));$('ghow').classList.add('pulse')}}
function kst(id,first){const g=gP();const a=g.kst[id]=g.kst[id]||[0,0];a[0]++;if(first)a[1]++}
/* Show me how: a worked example with a different question, then the method for the child's own question */
function walkMC(q){Q.helped=true;let ex=null;for(let t=0;t<8;t++){const e=makeQ(srcPick(),2);if(e&&e.q!==q.q){ex=e;break}}
  const steps=[];if(ex)steps.push({t:`Let me show you with a different question first. ${ex.q}`,html:ex.fig},{t:ex.h,html:ex.fig},{t:`So the answer is: ${ex.a}.`,html:ex.fig});
  steps.push({t:`Now your question. ${q.q}`,html:q.fig},{t:q.h,html:q.fig});
  reesWalk({title:'Let me show you how',steps,done:'Now you try!'})}

/* ---------- sort work: tap a card, then tap its group (or drag it) ---------- */
function runSort(w){const S0=GC.SORT[w.id]||GC.SORT[w.set];const cards=shuffle(S0.cards).slice(0,S0.n);const st={w,cards,i:0,stars:0,miss:{},sel:null};
  const draw=()=>{const c=cards[st.i];
    gShow(`<section class="gs">${gTop(w.nm)}<div class="bar"><i style="width:${st.i/cards.length*100}%"></i></div><div class="card" id="gcard"><p class="ask">Where does it belong?</p>
     <div class="gsortc" id="gsc" draggable="false">${pic(c[1])}<b>${gE(c[0])}</b></div>
     <div class="gbins">${S0.bins.map(b=>`<button class="gbin" data-b="${b[0]}" style="--bc:${b[2]}"><b>${gE(b[1])}</b><span class="gin">${cards.slice(0,st.i).filter(x=>x[2]===b[0]).map(x=>`<i>${x[1][0]==='@'?'':x[1]}</i>`).join('')}</span></button>`).join('')}</div></div>${gRees('gbub')}</section>`);
    backTo(geoShelf);$('gbub').textContent='Tap the right group, or drag the card into it.';say(c[0]);$('gsc').onclick=()=>say(c[0]);
    document.querySelectorAll('.gbin').forEach(b=>b.onclick=()=>drop(b.dataset.b));
    dragTo($('gsc'),'.gbin',el=>drop(el.dataset.b))};
  const drop=b=>{const c=cards[st.i];const el=document.querySelector(`.gbin[data-b="${b}"]`);
    if(b===c[2]){if(!st.miss[st.i])st.stars++;el.classList.add('okb');mood('happy');say(rnd(['Yes!','Right!','Good sorting!']));setTimeout(()=>{st.i++;st.i>=cards.length?workDone(w,st.stars):draw()},700);return}
    st.miss[st.i]=(st.miss[st.i]||0)+1;shake(el);lockFor($('gcard'),1500);const m=st.miss[st.i];
    const hint=w.id==='landwater'||S0===GC.SORT.landwater?'Could you walk on it, or would you need to swim?':'Will it run out one day, or does nature make more of it all the time?';
    if(m>=2){const r=document.querySelector(`.gbin[data-b="${c[2]}"]`);r.classList.add('glow');$('gbub').textContent=m>=3?'Here it goes. Watch where it belongs.':hint;if(m>=3)setTimeout(()=>drop(c[2]),900)}else{$('gbub').textContent=hint;say(hint)}};
  draw()}
/* simple pointer dragging: drag el and call cb(target) when dropped on a matching target */
function dragTo(el,sel,cb){let d=null;
  el.addEventListener('pointerdown',e=>{const r=el.getBoundingClientRect();d={x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,moved:false};el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<8)return;d.moved=true;el.style.transform=`translate(${dx}px,${dy}px)`;el.classList.add('gdrag')});
  el.addEventListener('pointerup',e=>{if(!d)return;const mv=d.moved;d=null;el.style.transform='';el.classList.remove('gdrag');if(!mv)return;
    el.style.visibility='hidden';const t=document.elementFromPoint(e.clientX,e.clientY);el.style.visibility='';const tg=t&&t.closest(sel);if(tg)cb(tg)});
  el.addEventListener('pointercancel',()=>{d=null;el.style.transform='';el.classList.remove('gdrag')})}

/* ---------- three-part cards: picture cards, label cards, then check with the control cards ---------- */
function cardSet(w){const lv=gLv();
  if(w.set==='forms'){const n=w.n||6,all=GC.FORMS.slice(0,n);const use=n<=4?all:pick(all.slice(n-4),2).concat(pick(all.slice(0,n-4),2));return use.map(f=>({k:f[0],pic:formSVG(f[0]),lab:f[0],def:f[1]}))}
  if(w.set==='land')return pick(GC.LANDF,4).map(f=>({k:f[0],pic:formSVG(f[0]),lab:f[0],def:f[1]}));
  if(w.set==='flags')return pick(known(w.lv||4).filter(hasFlag),big()?4:3).map(k=>({k,pic:flagImg(k,'big'),lab:cname(k)}));
  if(w.set==='capitals')return pick(known(w.lv>=6?5:4).filter(k=>INFO[k].cap),4).map(k=>({k,pic:`${hasFlag(k)?flagImg(k):''}<b class="gcn">${gE(cname(k))}</b>`,lab:INFO[k].cap}))}
function runCards(w){const items=cardSet(w);const st={w,items,place:{},sel:null,checks:0,firstOK:0};
  const draw=()=>{const tray=shuffle(items.filter(x=>!Object.values(st.place).includes(x.k)));
    gShow(`<section class="gs">${gTop(w.nm)}<div class="card" id="gcard"><p class="ask">${w.set==='capitals'?'Put each capital city under its country.':'Put each name card under its picture.'}</p>
     <div class="gtpc">${items.map(x=>`<div class="gpc3"><div class="gpp">${x.pic}</div><button class="gslot${st.place[x.k]?' full':''}" data-s="${gE(x.k)}">${st.place[x.k]?gE(items.find(y=>y.k===st.place[x.k]).lab):'?'}</button><span class="gctl hide" data-c="${gE(x.k)}">${gE(x.lab)}</span></div>`).join('')}</div>
     <div class="gtray">${tray.map(x=>`<button class="glabel${st.sel===x.k?' on':''}" data-l="${gE(x.k)}">${gE(x.lab)}</button>`).join('')}</div>
     ${tray.length?'':'<button class="btn b1" id="gchk" style="align-self:center">Check with the control cards</button>'}</div>${gRees('gbub')}</section>`);
    backTo(geoShelf);$('gbub').textContent=tray.length?'Tap a name card, then tap where it goes.':'All placed! Now check with the control cards.';
    document.querySelectorAll('.glabel').forEach(b=>{b.onclick=()=>{st.sel=b.dataset.l;say(items.find(x=>x.k===st.sel).lab);draw()};dragTo(b,'.gslot',s=>{st.sel=b.dataset.l;put(s.dataset.s)})});
    document.querySelectorAll('.gslot').forEach(b=>b.onclick=()=>{const k=b.dataset.s;if(st.place[k]&&!st.sel){delete st.place[k];draw();return}put(k)});
    document.querySelectorAll('.gpp').forEach((p,i)=>p.onclick=()=>{const x=items[i];if(x.def)say(`${x.def}.`)});
    const c=$('gchk');if(c)c.onclick=check};
  const put=k=>{if(!st.sel){$('gbub').textContent='First tap a name card.';return}for(const s in st.place)if(st.place[s]===st.sel)delete st.place[s];st.place[k]=st.sel;st.sel=null;draw()};
  const check=()=>{st.checks++;const wrong=items.filter(x=>st.place[x.k]!==x.k);if(st.checks===1)st.firstOK=items.length-wrong.length;
    document.querySelectorAll('.gctl').forEach(e=>e.classList.remove('hide'));
    items.forEach(x=>{const s=document.querySelector(`.gslot[data-s="${CSS.escape(x.k)}"]`);s.classList.add(st.place[x.k]===x.k?'okb':'no')});
    $('gchk').disabled=true;
    if(!wrong.length){mood('happy');const defs=items.filter(x=>x.def).map(x=>`${x.lab}: ${x.def}.`);say(st.checks===1?'Every card matches the control cards. Well done!':'Now every card matches.');
      $('gbub').textContent='Every card matches!'+(defs.length?' Tap a picture to hear what it means.':'');
      setTimeout(()=>{const box=$('gcard');box.insertAdjacentHTML('beforeend',`${defs.length?`<div class="gdefs">${items.map(x=>`<p><b>${gE(x.lab)}</b>: ${gE(x.def)}</p>`).join('')}</div>`:''}<button class="btn b1" id="gfin" style="align-self:center">Finish</button>`);
        $('gfin').onclick=()=>workDone(w,st.firstOK)},500);return}
    mood('think');const m=`${wrong.length===1?'One card does':wrong.length+' cards do'} not match the control card. Look again and move ${wrong.length===1?'it':'them'}.`;$('gbub').textContent=m;say(m);
    setTimeout(()=>{wrong.forEach(x=>delete st.place[x.k]);draw()},2200)};
  draw()}

/* ---------- find on the map: tap the place ---------- */
function findItems(w){const set=w.set;
  if(set==='contocean'){const cs=Object.keys(NAMES_C).map(c=>({t:'c',k:c,nm:NAMES_C[c]})),os=GC.OCEANS.map(o=>({t:'o',k:o[0],nm:o[0],pts:o.slice(1)}));return shuffle(gLv()<=2?pick(cs,4).concat(pick(os,2)):pick(cs,3).concat(pick(os,3)))}
  if(set==='countries4')return pick(known(4).filter(k=>INFO[k].km2>200000&&GM.world.c[k]),6).map(k=>({t:'k',k,nm:cname(k)}));
  if(set==='phys')return pick(GC.PHYS,6).map(p=>({t:'p',k:p[0],nm:p[0],kind:p[1],pts:[p[2]]}))}
function runFind(w){const items=findItems(w);const st={w,items,i:0,stars:0,miss:0};
  const draw=()=>{const it=items[st.i];st.miss=0;const countries=it.t==='k';
    gShow(`<section class="gs">${gTop(w.nm)}<div class="bar"><i style="width:${st.i/items.length*100}%"></i></div><div class="card" id="gcard"><p class="ask">Tap ${gE(it.nm)}${it.kind?` (${it.kind})`:''}.</p>
     <div class="gfind" id="gfind">${worldSVG({countries,plain:it.t==='p',extra:'<g id="gfx"></g>'})}</div></div>${gRees('gbub')}</section>`);
    backTo(geoShelf);$('gbub').textContent='Find it on the map, then tap it.';say(`Tap ${it.nm}.`);
    $('gfind').onclick=e=>tap(e)};
  const toMap=e=>{const sv=$('gfind').querySelector('svg');const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(sv.getScreenCTM().inverse())};
  const ptsOf=it=>(it.pts||[]).map(p=>xy(p[0],p[1]));
  const tap=e=>{const it=items[st.i],m=toMap(e);const el=e.target.closest('[data-k]');let ok=false,said='';
    if(it.t==='c')ok=el&&el.dataset.k===it.k;
    else if(it.t==='k'){ok=el&&el.dataset.k===it.k;if(!ok){const tp=$('gfind').querySelector(`[data-k="${it.k}"]`);if(tp){const b=tp.getBBox(),pad=10;ok=m.x>b.x-pad&&m.x<b.x+b.width+pad&&m.y>b.y-pad&&m.y<b.y+b.height+pad&&!(el&&el.dataset.k!==it.k&&INFO[el.dataset.k])}}}
    else if(it.t==='o'){if(!el){let best=null,bd=1e9;GC.OCEANS.forEach(o=>o.slice(1).forEach(p=>{const q=xy(p[0],p[1]),d=Math.hypot(q[0]-m.x,q[1]-m.y);if(d<bd){bd=d;best=o[0]}}));ok=best===it.k;if(!ok)said=`That is the ${best}.`}else said=`That is land: ${NAMES_C[el.dataset.k]||cname(el.dataset.k)}.`}
    else if(it.t==='p')ok=ptsOf(it).some(p=>Math.hypot(p[0]-m.x,p[1]-m.y)<55);
    if(!said&&el&&!ok)said=`That is ${it.t==='c'||it.t==='p'?NAMES_C[el.dataset.k]||'':cname(el.dataset.k)}.`;
    if(ok){if(!st.miss)st.stars++;mood('happy');say(rnd(['Yes! You found it.','Well found!','That is it!']));ring(m.x,m.y,'#1fae6b');if(el)el.classList.add('ghit');setTimeout(()=>{st.i++;st.i>=items.length?workDone(w,st.stars):draw()},1100);return}
    st.miss++;lockFor($('gcard'),1400);ring(m.x,m.y,'#ff5a5f');mood('think');
    const hint=findHint(it);$('gbub').textContent=(said?said+' ':'')+hint;say((said?said+' ':'')+hint);
    if(st.miss>=2)glowAt(it);if(st.miss>=3){setTimeout(()=>{st.i++;st.i>=items.length?workDone(w,st.stars):draw()},2600)}};
  const ring=(x,y,c)=>{$('gfx').insertAdjacentHTML('beforeend',`<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${c}" stroke-width="6" class="gring"/>`)};
  const glowAt=it=>{if(it.t==='c'||it.t==='k'){const p=$('gfind').querySelector(`[data-k="${it.k}"]`);if(p)p.classList.add('gglow')}else ptsOf(it).forEach(p=>$('gfx').insertAdjacentHTML('beforeend',`<circle cx="${p[0]}" cy="${p[1]}" r="40" class="gglowc"/>`))};
  draw()}
function findHint(it){if(it.t==='o')return 'Oceans are the big blue spaces between the continents. Which continents does it touch?';
  if(it.t==='c')return 'Remember the colours and shapes of the continent puzzle map.';
  if(it.t==='k'){const c=INFO[it.k].c;return `It is in ${NAMES_C[c]}. Look there first.`}
  return it.kind==='river'?'Rivers flow from mountains to the sea. Which continent is it on?':it.kind==='mountains'?'Mountains often run along the edge of a continent.':'Which continent is it on? Look there first.'}

/* ---------- puzzle maps: drag each piece onto its place (the control map shows every outline) ---------- */
function runPuzzle(w,opts){opts=opts||{};
  const isWorld=w.map==='world';const st={w,stars:0,miss:{},done:new Set(opts.pre||[])};
  const pieces=isWorld?Object.keys(GM.world.cont).map(k=>({k,nm:NAMES_C[k],d:GM.world.cont[k].d,b:GM.world.cont[k].b,col:GM.world.cont[k].col})):
    (opts.keys||[]).map(k=>{const P0=GM.maps[w.map].p[k];return {k,nm:cname(k),d:P0.d,b:[P0.b[0],P0.b[1],P0.b[2],P0.b[3]],col:GM.world.cont[w.map].col}});
  const VB=isWorld?[GM.world.w,GM.world.h]:[GM.maps[w.map].w,GM.maps[w.map].h];
  const board=()=>{let s=`<svg class="gmap" id="gboard" viewBox="0 0 ${VB[0]} ${VB[1]}"><rect width="${VB[0]}" height="${VB[1]}" fill="#9fd3f0"/>`;
    if(isWorld){for(const p of pieces)s+=`<path d="${p.d}" class="gslotp${st.done.has(p.k)?' in':''}" data-k="${p.k}" ${st.done.has(p.k)?`style="fill:${p.col}"`:''}/>`}
    else{const m=GM.maps[w.map];for(const k in m.bg)s+=`<path d="${m.bg[k]}" class="gbg"/>`;for(const k in m.p){const isIn=st.done.has(k)||!pieces.some(p=>p.k===k)&&(opts.placed||[]).includes(k);
      s+=`<path d="${m.p[k].d}" class="gslotp${isIn?' in':''}" data-k="${k}" ${isIn?`style="fill:${GM.world.cont[w.map].col}"`:''}/>`}}
    return s+'<g id="gfx"></g></svg>'};
  const draw=()=>{const left=pieces.filter(p=>!st.done.has(p.k));
    gShow(`<section class="gs gpuz">${gTop(opts.title||w.nm)}<div class="card" id="gcard"><p class="ask">${gE(opts.ask||'Drag each piece to its place on the map.')}</p><div class="gboardw">${board()}</div>
     <div class="gtrayp" id="gtray">${left.map(p=>`<button class="gpiece" data-k="${p.k}" aria-label="${gE(p.nm)}"><svg viewBox="${p.b[0]-2} ${p.b[1]-2} ${p.b[2]-p.b[0]+4} ${p.b[3]-p.b[1]+4}"><path d="${p.d}" fill="${p.col}" stroke="#333" stroke-width="${isWorld?1:1.2}"/></svg>${w.named||big()&&!isWorld?`<i>${gE(p.nm)}</i>`:(isWorld?'':`<i>${gE(p.nm)}</i>`)}</button>`).join('')}</div></div>${gRees('gbub')}</section>`);
    backTo(opts.back||geoShelf);$('gbub').textContent=st.done.size?'Keep going!':'Each piece is the shape of a place. Tap a piece to hear its name.';
    fitBoard();sizePieces();document.querySelectorAll('.gpiece').forEach(el=>wirePiece(el))};
  const fitBoard=()=>{const sv=$('gboard');if(!sv)return;const cw=sv.parentNode.clientWidth||300;const maxW=Math.min(cw,Math.max(260,innerHeight*(isWorld?.42:(innerWidth>700?.5:.36)))*VB[0]/VB[1]);sv.style.width=maxW+'px';sv.style.margin='0 auto'};
  const scale=()=>{const b=$('gboard').getBoundingClientRect();return b.width/VB[0]};
  const sizePieces=()=>{const s=scale();document.querySelectorAll('.gpiece').forEach(el=>{const p=pieces.find(x=>x.k===el.dataset.k);const sv=el.querySelector('svg');
    const wpx=Math.max(26,(p.b[2]-p.b[0]+4)*s),hpx=Math.max(26,(p.b[3]-p.b[1]+4)*s);sv.style.width=wpx+'px';sv.style.height=hpx+'px';el._tiny=wpx<=26||hpx<=26})};
  const wirePiece=el=>{let d=null;const p=pieces.find(x=>x.k===el.dataset.k);
    el.onpointerdown=e=>{e.preventDefault();const r=el.querySelector('svg').getBoundingClientRect();d={x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,moved:false};el.setPointerCapture(e.pointerId)};
    el.onpointermove=e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<6)return;d.moved=true;el.style.transform=`translate(${dx}px,${dy}px)`;el.classList.add('gdrag')};
    el.onpointerup=e=>{if(!d)return;const dd=d;d=null;el.style.transform='';el.classList.remove('gdrag');
      if(!dd.moved){say(p.nm);$('gbub').textContent=p.nm;return}
      const br=$('gboard').getBoundingClientRect(),s=scale();const tx=(e.clientX-dd.ox-br.left)/s+2,ty=(e.clientY-dd.oy-br.top)/s+2;
      const tiny=el._tiny;const err=tiny?Math.hypot((e.clientX-br.left)/s-(p.b[0]+p.b[2])/2,(e.clientY-br.top)/s-(p.b[1]+p.b[3])/2):Math.hypot(tx-p.b[0],ty-p.b[1]);
      const tol=Math.max(VB[0]*.045,24/s);
      if(e.clientY<br.top||e.clientY>br.bottom)return;
      if(err<=tol)placed(p);else wrongDrop(p,el)};
    el.onpointercancel=()=>{d=null;el.style.transform='';el.classList.remove('gdrag')}};
  const placed=p=>{st.done.add(p.k);if(!st.miss[p.k])st.stars++;mood('happy');say(p.nm);if(opts.onPlace)opts.onPlace(p.k);
    const left=pieces.filter(x=>!st.done.has(x.k));if(!left.length){draw();$('gbub').textContent='The puzzle is finished!';setTimeout(()=>opts.onDone?opts.onDone(st.stars):workDone(w,Math.min(st.stars,isWorld?7:8)),900);return}draw()};
  const wrongDrop=(p,el)=>{st.miss[p.k]=(st.miss[p.k]||0)+1;const m=st.miss[p.k];shake(el);mood('think');
    const h=m>=3?`Watch, I will put ${p.nm} in its place.`:m===2?`Look for the outline that glows. That is where ${p.nm} goes.`:isWorld?`Look closely at the shape. Which outline has exactly the same shape?`:`Look at the shape and its neighbours. ${p.nm} must fit exactly.`;
    $('gbub').textContent=h;say(h);
    if(m>=2){const sl=document.querySelector(`#gboard [data-k="${p.k}"]`);if(sl)sl.classList.add('gglow')}
    if(m>=3)setTimeout(()=>placed(p),1200)};
  draw();const rs=()=>{if(!$('gboard'))return removeEventListener('resize',rs);fitBoard();sizePieces()};addEventListener('resize',rs)}

/* ---------- expeditions: each region is a country puzzle map done in legs of 6 pieces ---------- */
function regionsOpen(){const g=gP();const beaten=Object.keys(g.beat).length;return Math.min(6,1+beaten)}
function curRegion(){const g=gP();const n=regionsOpen();for(let i=0;i<n;i++){const r=REGIONS[i];if(!g.exp.done.includes(r))return r}return null}
function expedition(){const g=gP(),r=curRegion();if(!r)return atlas();
  const all=Object.keys(GM.maps[r].p).sort((a,b)=>GM.maps[r].p[b].a-GM.maps[r].p[a].a);const placed=g.exp.placed[r]=g.exp.placed[r]||[];
  const leg=all.filter(k=>!placed.includes(k)).slice(0,6);const w={id:'expedition',nm:`Expedition: ${NAMES_C[r]}`,map:r};
  runPuzzle(w,{keys:leg,placed,title:w.nm,ask:`Put these countries of ${NAMES_C[r]} on the map. ${placed.length?`${placed.length} are already in place.`:'Start with the biggest.'}`,
    onPlace:k=>{if(!placed.includes(k))placed.push(k);save()},
    onDone:stars=>{const left=all.filter(k=>!placed.includes(k));let line='';
      if(!left.length){g.exp.done.push(r);line=`Expedition complete! ${NAMES_C[r]} is on your Explorer map.`;
        try{if(CX()&&CX().findEgg){const f=CX().findEgg('geo',`You explored ${NAMES_C[r]}.`);if(f)line+=' '+f}}catch(e){}}
      else line=`${left.length} more ${left.length===1?'country':'countries'} to explore in ${NAMES_C[r]}.`;
      workDone(w,Math.min(stars,6),line)}})}
function atlas(){const g=gP(),open=regionsOpen(),locked=REGIONS.filter((r,i)=>i>=open);
  const pins=[];const cc=(P().cc&&P().cc.eggs)||{};
  for(const id in g.homes){const h=GC.HOMES[id];if(!h)continue;const [x,y]=xy(h.lat,h.lon);const it=BYID[id];pins.push(`<g class="gpin"><circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="#ff5a5f" stroke-width="3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="18">${it?it.e:'📍'}</text></g>`)}
  const hatched=Object.keys(cc).filter(id=>(cc[id].tier||0)>=1&&GC.HOMES[id]);
  const todo=hatched.filter(id=>!g.homes[id]);
  gShow(`<section class="gs">${gTop('Explorer map')}<div class="card"><p class="ask">Your world</p><div class="gatlas">${worldSVG({lock:locked,done:g.exp.done,extra:pins.join('')})}</div>
   <div class="glegend"><span><i style="background:#6f8f5f"></i>Still wild: beat a boss to explore it</span><span><i style="background:linear-gradient(90deg,#f48fb1,#ff9800,#ffd23f)"></i>Coloured: open to explore</span><span>📍 Critter homelands you found</span></div>
   <p>${g.exp.done.length} of 6 regions explored. ${curRegion()?`Now exploring: ${NAMES_C[curRegion()]}.`:''}</p></div>
   ${todo.length?`<h3 class="wsec">Find your critters’ homelands</h3><div class="works">${todo.map(id=>{const it=BYID[id];return `<button class="work" data-home="${id}"><div class="pv">${it?it.e:'🥚'}</div><b>Where is ${gE(critName(id))} from?</b><span>Find its homeland on the map</span></button>`}).join('')}</div>`:hatched.length?'':`<p class="note">Hatch critters in the Critter nest, then find their homelands here.</p>`}
   ${gRees('gbub')}</section>`);
  backTo(geoShelf);$('gbub').textContent=todo.length?'Every critter comes from a real place. Can you find it?':'Explore a region to colour it in.';
  document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>geoHome(b.dataset.home,atlas));
  document.querySelectorAll('.gatlas [data-k]').forEach(p=>p.onclick=()=>{const k=p.dataset.k;if(k===curRegion())expedition();else say(NAMES_C[k]+(locked.includes(k)?'. Beat the next boss to explore it.':''))})}
function critName(id){try{const c=GC.CRITTERS.find(x=>x.id===id)||GC.HOMES[id];if(c&&c.nm)return `${c.nm} the ${c.an}`}catch(e){}const it=BYID[id];return it?it.en:id}

/* ---------- homelands: find where a critter comes from (continent, then country) ---------- */
function geoHome(id,done){const h=GC.HOMES[id];if(!h){if(done)done();return}const g=gP();const nm=critName(id);let miss=0;
  const step2=()=>{const m=GM.maps[h.c];if(!m||!m.p[h.k]||!big()&&h.c!=='AN'){finish();return}miss=0;
    gShow(`<section class="gs">${gTop('Homeland of '+nm)}<div class="card" id="gcard"><p class="ask">Now tap ${gE(cname(h.k))}.</p><div class="gfind" id="gfind">${contSVG(h.c)}</div></div>${gRees('gbub')}</section>`);
    backTo(()=>done?done():geoShelf());$('gbub').textContent=`${nm} comes from ${h.place}.`;say(`${nm} comes from ${h.place}. Tap ${cname(h.k)}.`);
    $('gfind').onclick=e=>{const el=e.target.closest('[data-k]');if(el&&el.dataset.k===h.k){el.classList.add('ghit');finish()}else{miss++;lockFor($('gcard'),1300);const s=el?`That is ${cname(el.dataset.k)}. `:'';$('gbub').textContent=s+'Look again.';say(s+'Look again.');if(miss>=2){const t=$('gfind').querySelector(`[data-k="${h.k}"]`);if(t)t.classList.add('gglow')}}}};
  const finish=()=>{const first=!g.homes[id];g.homes[id]=1;if(first&&!miss)gStar(1);save();let news=[];try{if(CX()&&CX().train)news=CX().train(id,1)||[]}catch(e){}
    const b=GC.BIOMES[h.b];endScreen(`You found ${nm}'s homeland!`,first&&!miss?1:0,[`${nm} comes from ${h.place}, in ${NAMES_C[h.c]}. Its habitat is the ${b?b.nm:'wild'}.`,...news],()=>habitat(id))};
  gShow(`<section class="gs">${gTop('Homeland of '+nm)}<div class="card" id="gcard"><p class="ask">${gE(nm)} comes from ${gE(h.place)}. Tap the continent ${gE(NAMES_C[h.c])}.</p><div class="gfind" id="gfind">${worldSVG({})}</div></div>${gRees('gbub')}</section>`);
  backTo(()=>done?done():geoShelf());$('gbub').textContent='Every critter comes from a real place on Earth.';say(`${nm} comes from ${h.place}. Tap ${NAMES_C[h.c]}.`);
  $('gfind').onclick=e=>{const el=e.target.closest('[data-k]');if(el&&el.dataset.k===h.c){el.classList.add('ghit');mood('happy');setTimeout(step2,700)}
    else{miss++;lockFor($('gcard'),1300);const s=el?`That is ${NAMES_C[el.dataset.k]}. `:'That is the ocean. ';$('gbub').textContent=s+'Look again.';say(s+'Look again.');if(miss>=2){const t=$('gfind').querySelector(`[data-k="${h.c}"]`);if(t)t.classList.add('gglow')}}}}
window.geoHome=geoHome;

/* ---------- habitat training: a critter learns about its home biome; finishing trains it ---------- */
function habitat(only){const g=gP(),cc=(P().cc&&P().cc.eggs)||{};
  const hs=Object.keys(cc).filter(id=>(cc[id].tier||0)>=1&&GC.HOMES[id]);
  if(only&&GC.HOMES[only])return habTrain(only);
  gShow(`<section class="gs">${gTop('Habitat training')}<p class="note">Critters grow strong in their home habitat. Choose a critter. You learn about its habitat, and it trains with you.</p>
   ${hs.length?`<div class="works">${hs.map(id=>{const h=GC.HOMES[id],b=GC.BIOMES[h.b],it=BYID[id],n=(g.hab[id]||0);return `<button class="work" data-hb="${id}">${n?`<span class="dn">✓ ${n}</span>`:''}<div class="pv" style="background:${b.col}">${it?it.e:''} ${b.pic}</div><b>${gE(critName(id))}</b><span>Habitat: ${gE(b.nm)} in ${gE(NAMES_C[h.c])}</span></button>`}).join('')}</div>`
   :`<div class="card"><p>You have no critters yet. Finish works to find an egg, and hatch it in the Critter nest. Until then, train with Rees in any habitat.</p></div><div class="works">${Object.keys(GC.BIOMES).map(b=>`<button class="work" data-bb="${b}"><div class="pv" style="background:${GC.BIOMES[b].col}">${GC.BIOMES[b].pic}</div><b>${gE(GC.BIOMES[b].nm)}</b><span>Learn about this habitat</span></button>`).join('')}</div>`}
   ${gRees('gbub')}</section>`);
  backTo(geoShelf);$('gbub').textContent='Which critter would you like to train?';
  document.querySelectorAll('[data-hb]').forEach(b=>b.onclick=()=>habTrain(b.dataset.hb));document.querySelectorAll('[data-bb]').forEach(b=>b.onclick=()=>habTrain(null,b.dataset.bb))}
function habTrain(id,biome){const g=gP();const h=id?GC.HOMES[id]:null;const bk=biome||h.b,B0=GC.BIOMES[bk],age=big()?'big':'little';const nm=id?critName(id):'Rees';
  const fact=rnd(B0[age]);const qs=shuffle(GC.HABQ[bk][age]).slice(0,3).map(x=>mk(x[0],x[1],x[2],x[3],'',big()?3:2));
  /* a gap question from the habitat card, like the critter fact cards */
  const gw=gapWord(fact),others=[...new Set(Object.values(GC.BIOMES).flatMap(b=>b[age].map(gapWord)))].filter(x=>x&&x.toLowerCase()!==gw.toLowerCase());
  qs.push({q:'Which word is missing?',a:gw,opts:shuffle([gw,...pick(others,big()?2:1)]),h:'Read the habitat card again in your head. Which word fits?',fig:`<p class="gfact">${gE(fact.split('*')[0])}<span class="gap"></span>${gE(fact.split('*')[2]||'')}</p>`});
  const w={id:'habitat',nm:id?`Train ${critName(id)}`:`Training in the ${B0.nm}`};
  gShow(`<section class="gs">${gTop(w.nm)}<div class="card ghab" style="--hc:${B0.col}"><div class="ghabp">${id&&BYID[id]?`<span class="gpe">${BYID[id].e}</span>`:''}<span class="gpe">${B0.pic}</span></div><h3>Habitat card: the ${gE(B0.nm)}</h3><p class="gfact">${gE(plain(fact))}</p>
   <div class="row" style="display:flex;gap:10px;justify-content:center"><button class="btn b2" id="ghr">Hear it</button><button class="btn b1" id="ggo">I read it. Train!</button></div></div>${gRees('gbub')}</section>`);
  backTo(()=>habitat());$('gbub').textContent=id?`${nm} lives in the ${B0.nm}. Read the habitat card first.`:'Read the habitat card first.';say(plain(fact));
  $('ghr').onclick=()=>say(plain(fact));
  $('ggo').onclick=()=>{Q={w,i:0,n:qs.length,stars:0,src:['habq'],q:null,list:qs};
    const nx=()=>{if(Q.i>=Q.n){g.hab[id||bk]=(g.hab[id||bk]||0)+1;let line=id?`${nm} trained in the ${B0.nm}!`:'';let news=[];try{if(id&&CX()&&CX().train)news=CX().train(id,1)||[]}catch(e){}
        Q.after=null;return workDone({...w,id:'habitat'},Q.stars,[line,...news].filter(Boolean).join(' '))}
      Q.q=Q.list[Q.i];Q.tried=0;Q.helped=false;drawMC();$('ghow').onclick=()=>{Q.helped=true;reesWalk({title:'Let me show you how',steps:[{t:'Here is the habitat card again.',html:`<p class="gfact">${gE(plain(fact))}</p>`},{t:Q.q.h}],done:'Now you try!'})}};
    Q.next=nx;nx()}}
/* the habitat run reuses the multiple choice screen; route "next" through it */
const _nextMC=nextMC;nextMC=function(){if(Q&&Q.next)return Q.next();return _nextMC()};

/* ---------- placement: a short quick check on the first visit ---------- */
function place0(){const g=gP();let lv=g.max,round=0,score=0,k=0,qs=[];
  const mkRound=()=>{GENLVv=lv;qs=[];for(let i=0;i<5;i++){const src=rnd(GC.TRIAL[lv]);let q=null;for(let t=0;t<6&&!q;t++)q=makeQ(src,3);if(q)qs.push(q)}GENLVv=0;k=0;score=0};
  const draw=()=>{const q=qs[k];
    gShow(`<section class="gs">${gTop('Geography quick check')}<div class="bar"><i style="width:${k/qs.length*100}%"></i></div><div class="card" id="gcard"><p class="ask">${gE(q.q)}</p>${q.fig}<div class="opts${q.opts.some(o=>o.length>14)?' long':''}" id="gopts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}">${gE(o)}</button>`).join('')}</div></div>${gRees('gbub')}</section>`);
    backTo(()=>{g.placeDone=1;save();geoShelf()});$('gbub').textContent='Just do your best. This helps me choose your level.';say(q.q);
    $('gopts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const ok=q.opts[+b.dataset.i]===q.a;if(ok)score++;
      document.querySelectorAll('#gopts .opt').forEach(x=>{x.disabled=true;if(q.opts[+x.dataset.i]===q.a)x.classList.add('ok')});if(!ok)b.classList.add('no');
      setTimeout(()=>{k++;if(k<qs.length)return draw();round++;
        if(score>=3||lv<=1||round>=3){g.max=lv;g.cur=lv;g.lb=Math.min(g.lb,lv);g.placeDone=1;save();
          endScreen(`Your geography level is ${lv}: ${lvName(lv)}.`,null,['Rees will help you with every new thing. Choose your first work!'],null);return}
        lv--;mkRound();draw()},900)}};
  gShow(`<section class="gs">${gTop('Geography')}<div class="card" style="align-items:center;text-align:center"><svg viewBox="0 0 200 200" style="width:130px;height:130px"><use href="#rees"/></svg><p class="ask">Welcome, explorer! Let's find the right level for you with a few quick questions.</p><button class="btn b1" id="gstart">Start</button><button class="btn b3" id="gskip">Skip</button></div></section>`);
  backTo(()=>home());say("Welcome, explorer! Let's find the right level for you with a few quick questions.");
  $('gstart').onclick=()=>{mkRound();draw()};$('gskip').onclick=()=>{g.placeDone=1;save();geoShelf()}}

/* ---------- Hero trial: the level boss. 8 questions, one answer each, 6 right the first time to win ---------- */
const GBOSS=['Fog Muddle','Drift Muddle','Map Muddle','Compass Muddle','Border Muddle','Grid Muddle','Storm Muddle','Crowd Muddle','Globe Emperor'];
function bossName(lv){try{if(CX()&&CX().bossFor){const b=CX().bossFor('geo',lv);if(b&&b.nm)return b.nm}}catch(e){}return GBOSS[lv-1]}
const TN=8,TP=6;
function trial(){const g=gP(),lv=gLv();if(g.tlock[lv]){toast('Finish one practice work at this level first.');say('Finish one practice work at this level first. Then the boss is ready.');return}
  const go=()=>runTrial(lv);
  try{if(CX()&&CX().pick)return CX().pick('geo',go,lv)}catch(e){}
  go()}
function runTrial(lv){const g=gP();GENLVv=lv;const srcs=GC.TRIAL[lv];const qs=[];for(let i=0;i<TN;i++){const s=srcs[i%srcs.length];let q=null;for(let t=0;t<6&&!q;t++)q=makeQ(s,big()?4:3);if(q)qs.push(q)}GENLVv=0;
  const T={lv,qs,k:0,right:0,cx:false};const top=lv===g.max;
  gShow(`<section class="gs gtrial">${gTop(`Hero trial: ${bossName(lv)}`)}<div class="bar"><i id="gtbar" style="width:0"></i></div><div id="gbossh"></div><div class="card" id="gcard"></div>${gRees('gbub')}</section>`);
  backTo(()=>{try{if(T.cx)CX().boss.end(false,null)}catch(e){}geoShelf()});
  try{if(CX()&&CX().boss&&CX().boss.start){CX().boss.start('geo',TP,$('gscreen').querySelector('.gs'),$('gcard'),lv);T.cx=!!$('ccboss')}}catch(e){T.cx=false}
  if(!T.cx){$('gbossh').innerHTML=`<div class="gboss"><div class="gteam">${heroSVG(P().avatar,'bthero')}<svg viewBox="0 0 200 200" class="gtr"><use href="#rees"/></svg>${teamPics()}</div><div class="gbname"><b>${gE(bossName(lv))}</b><span class="gpips">${Array.from({length:TP},()=>'<i class="on"></i>').join('')}</span></div>${muddleSVG(false)}</div>`;
    $('gbossh').querySelectorAll('svg use[href="#rees"]').forEach(u=>reesify(u.parentNode))}
  window.__gT=()=>qs[T.k]&&qs[T.k].a;
  const draw=()=>{const q=qs[T.k];$('gtbar').style.width=(T.k/qs.length*100)+'%';
    $('gcard').innerHTML=`<p class="ask">${gE(q.q)}</p>${q.fig}<div class="opts${q.opts.some(o=>o.length>14)?' long':''}" id="gopts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}">${gE(o)}</button>`).join('')}</div>`;
    $('gbub').textContent='One try for each question. You can do it!';say(q.q);
    $('gopts').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const ok=q.opts[+b.dataset.i]===q.a;
      document.querySelectorAll('#gopts .opt').forEach(x=>{x.disabled=true;if(q.opts[+x.dataset.i]===q.a)x.classList.add('ok')});
      if(ok){T.right++;hitBoss();mood('happy');say('Hit!')}else{b.classList.add('no');mood('think');$('gbub').textContent="Not this time. The green one is right. Let's go on.";say("Not this time. The green one is right.")}
      setTimeout(()=>{T.k++;T.k<qs.length?draw():end()},ok?1000:2200)}};
  const hitBoss=()=>{if(T.cx){try{CX().boss.hit();return}catch(e){}}const m=$('gbossh').querySelector('.gmud');if(m){m.classList.remove('ouch');void m.offsetWidth;m.classList.add('ouch')}
    const ps=[...$('gbossh').querySelectorAll('.gpips i.on')];if(ps.length)ps[ps.length-1].classList.remove('on');if(T.right>=TP){const mm=$('gbossh').querySelector('.gmud');if(mm)mm.outerHTML=muddleSVG(true)}};
  const end=()=>{const pass=T.right>=TP;g.trials=g.trials.concat({s:lv,sc:T.right,n:qs.length,pass,d:Date.now()}).slice(-30);
    try{if(T.cx)CX().boss.end(pass,null)}catch(e){}
    let lines=[],news=[];
    if(pass){const first=!g.beat[lv];g.beat[lv]=1;if(top&&g.max<9){g.max++;g.cur=g.max;lines.push(`Level ${g.max} is open: ${lvName(g.max)}.`)}
      if(first&&lv>=2){const r=REGIONS[regionsOpen()-1];if(r&&!g.exp.done.includes(r)&&regionsOpen()>1)lines.push(`${bossName(lv)} was guarding ${NAMES_C[r]}. A new expedition is open!`)}
      gStar(T.right);try{if(CX()&&CX().trial)news=CX().trial('geo',lv,top)||[]}catch(e){}
      lines.unshift(`You beat ${bossName(lv)}! It is your friend now.`)}
    else{g.tlock[lv]=1;lines.push(`${bossName(lv)} still needs ${TP-T.right} more ${TP-T.right===1?'hit':'hits'}. Practise one work at this level with your team, then come back.`)}
    save();endScreen(pass?'You won the Hero trial!':'Not yet. Keep training!',pass?T.right:0,lines,()=>trial(),news,T.cx?'':`<div class="gendboss">${muddleSVG(pass)}</div>`)};
  draw()}
function teamPics(){try{const cc=P().cc||{},t=(CX()&&CX().team?CX().team():cc.team)||[];return t.slice(0,3).map(id=>{const it=BYID[id];return it?`<span class="gpe">${it.e}</span>`:''}).join('')}catch(e){return ''}}
const muddleSVG=friend=>`<svg viewBox="0 0 120 100" class="gmud${friend?' friend':''}"><path d="M20 70c-14 0-18-20-4-26-4-16 14-28 28-18 6-14 30-14 36 0 16-8 30 6 24 20 14 6 8 26-6 24z" fill="${friend?'#ff9ed2':'#8fa3b8'}"/><ellipse cx="48" cy="50" rx="7" ry="9" fill="#fff"/><ellipse cx="72" cy="50" rx="7" ry="9" fill="#fff"/><circle cx="49" cy="52" r="3.5" fill="#1d1340"/><circle cx="71" cy="52" r="3.5" fill="#1d1340"/>${friend?'<path d="M48 66q12 10 24 0" stroke="#1d1340" stroke-width="4" fill="none" stroke-linecap="round"/>':'<path d="M50 70q10-6 20 0" stroke="#1d1340" stroke-width="4" fill="none" stroke-linecap="round"/>'}</svg>`;

/* ---------- critters: hand the explorer critters and homelands to the critters block, when it offers the hook ---------- */
window.GEO_HOMES=GC.HOMES;window.GEO_CRITTERS=GC.CRITTERS;
function ccRegister(){try{const X=CX();if(!X||X._geo||!X.addSubject)return;X._geo=1;
  X.addSubject('geo',{name:'geography',mark:'Geo',egg:['#3aa856','#1d6b33'],levels:9,back:()=>geoShelf(),lvl:()=>gLv(),top:()=>gP().max,
    critters:GC.CRITTERS.map(c=>{const h=GC.HOMES[c.id];return Object.assign({},c,{home:{cont:NAMES_C[h.c],place:h.place,lat:h.lat,lon:h.lon,biome:GC.BIOMES[h.b].nm}})})})}catch(e){console.warn('geo critters',e)}}
ccRegister();setTimeout(ccRegister,0);

/* ---------- entry points: a Geography button on home cards and on the welcome card ---------- */
function addHomeButtons(){document.querySelectorAll('#modes .mode').forEach((card,i)=>{const acts=card.querySelector('.acts');if(!acts||acts.querySelector('[data-geo]'))return;const m=['little','big'][i];
  acts.classList.add('acts4');const w=acts.querySelector('.bworld');const b=document.createElement('button');b.className='btn b1 bgeo';b.dataset.geo=m;b.textContent='Geography';
  b.onclick=e=>{e.stopPropagation();S.mode=m;try{localStorage.setItem('rp-last',m)}catch(x){}if(needHero(geoShelf))return;geoShelf()};acts.insertBefore(b,w||null)})}
const _gshow=show;
show=function(id){_gshow(id);try{if(id==='home')addHomeButtons();if(id==='gscreen')parentCard()}catch(e){console.warn('geo',e)}};
new MutationObserver(()=>{const w=document.getElementById('welc');if(!w||w.querySelector('[data-wg="geo"]'))return;const row=w.querySelector('.wrow');if(!row)return;
  const b=document.createElement('button');b.className='btn b2 bgeo';b.dataset.wg='geo';b.textContent='Geography';const mx=row.querySelector('[data-wg="math"]');row.insertBefore(b,mx?mx.nextSibling:null);
  b.addEventListener('click',e=>{e.stopPropagation();w.remove();try{W3.close()}catch(x){}geoShelf()})}).observe(document.body,{childList:true});
/* parents screen: geography levels, trials and a level override */
function parentCard(){const sec=$('gscreen').querySelector('.gs.par');if(!sec||sec.querySelector('.gpar')||!sec.querySelector('.kid,.card'))return;if(!/Reading|level/i.test(sec.textContent))return;
  const keep=S.mode;const row=['little','big'].map(m=>{S.mode=m;const g=gP();const nm=(S.p[m].avatar&&S.p[m].avatar.name)||m;
    const tr=g.trials.slice(-4).reverse().map(x=>`level ${x.s}: ${x.sc} of ${x.n}, ${x.pass?'passed':'not yet'}`).join('; ')||'no trials yet';
    return `<p><b>${gE(nm)}</b>: level ${g.max} (${gE(GC.LEVELS[g.max-1].age)}), ${g.exp.done.length} of 6 regions explored. Trials: ${gE(tr)}. <label>Set level <select data-gpm="${m}">${GC.LEVELS.map((x,i)=>`<option value="${i+1}" ${i+1===g.max?'selected':''}>${i+1}: ${gE(x.age)}</option>`).join('')}</select></label></p>`}).join('');S.mode=keep;
  sec.insertAdjacentHTML('beforeend',`<div class="card gpar"><h3>Geography</h3>${row}</div>`);
  sec.querySelectorAll('[data-gpm]').forEach(s=>s.onchange=()=>{const k=S.mode;S.mode=s.dataset.gpm;const g=gP();g.max=+s.value;g.cur=g.max;g.placeDone=1;S.mode=k;save();toast('Geography level saved')})}
/* test hooks */
window.__geo={state:gP,makeQ,shelf:geoShelf,work:openWork,home:geoHome,trial:runTrial,answer:()=>Q&&Q.q&&Q.q.a,tans:()=>window.__gT&&window.__gT()};
}
}
/* ===== geo: end ===== */
