/* Read with Rees Poof: offline support. Pages load fresh from the network when online and from the cache when offline. */
const V='rees-poof-v1';
const CORE=['./','index.html','lib/three.min.js','lib/matter.min.js','content/reading-a.js','content/reading-b.js','content/reading-c.js','content/geo-map.js','content/geo-content.js','img/flags/LICENSE-flags.txt','img/flags/ar.svg','img/flags/at.svg','img/flags/au.svg','img/flags/be.svg','img/flags/br.svg','img/flags/ca.svg','img/flags/ch.svg','img/flags/cl.svg','img/flags/cn.svg','img/flags/co.svg','img/flags/cu.svg','img/flags/de.svg','img/flags/dk.svg','img/flags/eg.svg','img/flags/es.webp','img/flags/et.svg','img/flags/fi.svg','img/flags/fr.svg','img/flags/gb.svg','img/flags/gh.svg','img/flags/gr.svg','img/flags/id.svg','img/flags/ie.svg','img/flags/in.svg','img/flags/is.svg','img/flags/it.svg','img/flags/jm.svg','img/flags/jp.svg','img/flags/ke.svg','img/flags/kr.svg','img/flags/ma.svg','img/flags/mx.webp','img/flags/ng.svg','img/flags/nl.svg','img/flags/no.svg','img/flags/nz.svg','img/flags/pe.svg','img/flags/ph.svg','img/flags/pl.svg','img/flags/pt.svg','img/flags/ru.svg','img/flags/sa.svg','img/flags/se.svg','img/flags/th.svg','img/flags/tr.svg','img/flags/ua.svg','img/flags/us.svg','img/flags/ve.svg','img/flags/vn.svg','img/flags/za.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===location.origin;
  if(r.mode==='navigate'||(same&&/\.(html|js|json)$/.test(u.pathname))){
    /* network first, so updates arrive; cache when offline */
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  if(same||/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host)){
    /* pictures, sounds, fonts: cache first, then keep a copy */
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))}
});
