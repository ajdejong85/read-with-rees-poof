// Builds reading-game/content/geo-map.js: projected SVG paths for the Montessori puzzle maps (offline).
// Natural Earth via world-atlas (public domain). Equirectangular so lat/long lines are straight and easy to invert.
const topo=require('topojson-client'),d3=require('d3-geo'),pc=require('polygon-clipping'),iso=require('i18n-iso-countries'),CL=require('countries-list');
const fs=require('fs');
const TS=require('topojson-simplify');const W110=require('world-atlas/countries-110m.json');let W50=require('world-atlas/countries-50m.json');
W50=TS.simplify(TS.presimplify(W50),+(process.env.MINW||0.02));
const FIX={'Somaliland':'SO','N. Cyprus':'CY','Kosovo':'XK'};
const CONT_OVR={RU:'EU',TR:'AS',CY:'EU',GL:'NA',XK:'EU',AM:'AS',GE:'AS',AZ:'AS',KZ:'AS',EG:'AF',PA:'NA',TT:'NA',AQ:'AN',TF:'AN',FK:'SA',NC:'OC'};
const NAMES={US:'United States',GB:'United Kingdom',CD:'DR Congo',CG:'Republic of the Congo',CF:'Central African Republic',KR:'South Korea',KP:'North Korea',
 RU:'Russia',IR:'Iran',SY:'Syria',LA:'Laos',VN:'Vietnam',BO:'Bolivia',VE:'Venezuela',TZ:'Tanzania',MD:'Moldova',CZ:'Czechia',MK:'North Macedonia',CI:"Côte d'Ivoire",
 BA:'Bosnia and Herzegovina',DO:'Dominican Republic',SS:'South Sudan',XK:'Kosovo',PS:'Palestine',TW:'Taiwan',BN:'Brunei',SZ:'Eswatini',TL:'Timor-Leste',GQ:'Equatorial Guinea',
 EH:'Western Sahara',FK:'Falkland Islands',NC:'New Caledonia',TF:'French Southern Lands',AQ:'Antarctica',GL:'Greenland',PR:'Puerto Rico',SB:'Solomon Islands'};
const a2=g=>FIX[g.properties.name]||(g.id?iso.numericToAlpha2(g.id):null);
function feats(T){const fc=topo.feature(T,T.objects.countries);const by={};
  for(const f of fc.features){const k=a2(f);if(!k)continue;
    if(by[k]){by[k].geometry=mergeGeom(by[k].geometry,f.geometry)}else by[k]={type:'Feature',id:k,geometry:f.geometry}}
  return by}
function unwrap(poly){return poly.map(r=>{const xs=r.map(c=>c[0]);if(Math.min(...r.map(c=>c[1]))>-85&&Math.max(...xs)-Math.min(...xs)>180)return r.map(([x,y])=>[x<0?x+360:x,y]);return r})}
function polys(g){return (g.type==='Polygon'?[g.coordinates]:g.coordinates).map(unwrap)}
function mergeGeom(a,b){return {type:'MultiPolygon',coordinates:polys(a).concat(polys(b))}}
const contOf=k=>CONT_OVR[k]||(CL.countries[k]&&CL.countries[k].continent)||null;
// split Russia at the Ural line (about 60°E, south along the Ural river to the Caspian)
const URAL=[[60,85],[60,68],[59,60],[59.5,55],[60,51],[52,47],[50,45],[47.5,42],[40,41],[30,42],[0,42],[0,85]];
function clipEurope(g,keepEu){const ring=URAL.concat([URAL[0]]);
  const eu=[[ [ -30,30],[-30,85],...URAL.slice().reverse().map(p=>p) ] ];
  const box=[[[20,30],[20,85],[60,85],[60,68],[59,60],[59.5,55],[60,51],[52,47],[50,45],[47.5,42],[40,38],[20,30]]];
  const P=polys(g).map(p=>p);
  const r=keepEu?pc.intersection(P,box):pc.difference(P,box);
  return {type:'MultiPolygon',coordinates:r}}
// ---------- projections ----------
const R1=v=>Math.round(v*10)/10;
function compact(d){if(!d)return '';d=d.replace(/-?\d+(\.\d+)?/g,m=>String(Math.round(+m)));
  // drop repeated points after rounding
  return d.replace(/L(-?\d+),(-?\d+)/g,'L$1,$2').split(/(?=[MLZ])/).reduce((a,seg)=>{if(seg[0]==='L'&&a.length&&a[a.length-1].slice(1)===seg.slice(1))return a;a.push(seg);return a},[]).join('')}
function pathFor(proj){const gp=d3.geoPath(proj);return f=>compact(gp(f))}
// world: equirectangular, lon -170..190 shifted? keep -180..180, lat 84..-80
const WW=1000,LATN=84,LATS=-80,WH=Math.round(WW*(LATN-LATS)/360);
const pw=d3.geoTransform({point(x,y){this.stream.point((x+180)/360*WW,(LATN-y)/360*WW)}});
const F1=feats(W110),F5=feats(W50);
const out={src:'Natural Earth (public domain) via world-atlas',world:{w:WW,h:WH,latN:LATN,latS:LATS,cont:{},c:{}},maps:{},info:{}};
const CN={AF:['Africa','#4caf50'],AS:['Asia','#ffd23f'],EU:['Europe','#e53935'],NA:['North America','#ff9800'],SA:['South America','#f48fb1'],OC:['Australia and Oceania','#a0522d'],AN:['Antarctica','#ffffff']};
const wp=pathFor(pw);
// continent shapes (union of countries; Russia split)
const contGeo={};for(const k in CN)contGeo[k]=[];
for(const k in F1){let c=contOf(k);if(!c){console.warn('no continent',k);continue}
  if(k==='RU'){contGeo.EU.push(...clipEurope(F1[k].geometry,true).coordinates);contGeo.AS.push(...clipEurope(F1[k].geometry,false).coordinates);continue}
  for(const pl of polys(F1[k].geometry)){const lon=pl[0][0][0];contGeo[(k==='FR'&&lon<-30)?'SA':c].push(pl)}}
for(const c in contGeo){const u=pc.union(...contGeo[c].map(p=>[p]));const f={type:'Feature',geometry:{type:'MultiPolygon',coordinates:u}};
  const [[x0,y0],[x1,y1]]=d3.geoPath(pw).bounds(f);const cen=d3.geoPath(pw).centroid(f);
  out.world.cont[c]={n:CN[c][0],col:CN[c][1],d:wp(f),b:[R1(x0),R1(y0),R1(x1),R1(y1)],cx:R1(cen[0]),cy:R1(cen[1])}}
// fix label anchors for odd shapes
for(const k in F1){const f=F1[k];out.world.c[k]=wp({type:'Feature',geometry:{type:'MultiPolygon',coordinates:polys(f.geometry)}})}
// ---------- country info ----------
const nb=topo.neighbors(W50.objects.countries.geometries);const geoms=W50.objects.countries.geometries;
for(const k in F5){const f=F5[k];const ci=CL.countries[k]||{};const cont=contOf(k);if(!cont)continue;
  const [lon,lat]=d3.geoCentroid(f);const area=d3.geoArea(f)*510072000/(4*Math.PI);
  const ns=new Set();geoms.forEach((g,i)=>{if(a2(g)===k)nb[i].forEach(j=>{const o=a2(geoms[j]);if(o&&o!==k)ns.add(o)})});
  out.info[k]={n:NAMES[k]||ci.name||k,cap:ci.capital||'',c:cont,lat:R1(lat),lon:R1(lon),km2:Math.round(area),nb:[...ns]}}
out.info.RU.c='EU';out.info.RU.both=1;out.info.TR.both=1;
// ---------- continent maps (zoomed, 50m) ----------
const BOX={AF:[-20,38,52,-36],EU:[-25,72,45,34],AS:[25,78,150,-11],NA:[-170,84,-52,7],SA:[-82,13,-34,-56],OC:[110,0,180,-48],AN:[-180,-60,180,-90]};
for(const c of ['AF','EU','AS','NA','SA','OC']){const [lw,ln,le,ls]=BOX[c];const lat0=(ln+ls)/2,cos=Math.cos(lat0*Math.PI/180);
  const MW=800,k=MW/((le-lw)*cos),MH=Math.round((ln-ls)*k);
  // x = (lon-lw)*cos*k, y=(ln-lat)*k  (simple, invertible)
  const proj=d3.geoTransform({point(x,y){this.stream.point((x-lw)*cos*k,(ln-y)*k)}});
  const gp=d3.geoPath(proj);
  const clip=f=>{const box=[[[lw,ls],[le,ls],[le,ln],[lw,ln],[lw,ls]]];let g=f.geometry;
    try{const r=pc.intersection(polys(g),box);if(!r.length)return null;return {type:'Feature',geometry:{type:'MultiPolygon',coordinates:r}}}catch(e){return null}};
  const m={w:MW,h:MH,lw,ln,cos:+cos.toFixed(5),k:+k.toFixed(5),p:{},bg:{}};
  for(const kk in F5){const cont=out.info[kk]&&out.info[kk].c;let f=clip(F5[kk]);if(!f)continue;
    let d=compact(gp(f));if(!d)continue;
    const area=gp.area(f),b=gp.bounds(f),cen=gp.centroid(f);
    const own=cont===c||(kk==='RU'&&(c==='EU'))||(kk==='TR'&&c==='AS');
    if(own&&area>=(c==='EU'?40:60))m.p[kk]={d,a:Math.round(area),cx:R1(cen[0]),cy:R1(cen[1]),b:b.flat().map(R1)};
    else m.bg[kk]=d}
  out.maps[c]=m}
// Russia appears in Europe map as a piece; in Asia map as background
const js='/* Geography map data: Natural Earth (public domain) via world-atlas. Built by src/geo-mkmap.js. Do not edit by hand. */\nwindow.GEO_MAP='+JSON.stringify(out)+';\n';
fs.writeFileSync(process.argv[2]||'geo-map.js',js);
console.log('bytes',js.length,Object.fromEntries(Object.entries(out.maps).map(([c,m])=>[c,Object.keys(m.p).length+'/'+Object.keys(m.bg).length])));
