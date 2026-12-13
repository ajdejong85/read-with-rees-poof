// Shared by the generator and (copied) by say() in index.html. Keep both in sync.
// Text -> sentence units exactly like say() splits them, and unit -> clip id.
const norm=s=>String(s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim().toLowerCase();
const units=t=>{t=String(t).replace(/\s+/g,' ').trim();if(!t)return[];if(t.split(' ').length<=2)return[t];return(t.match(/[^.!?…]+[.!?…]*\s*/g)||[t]).map(x=>x.trim()).filter(Boolean)};
const clipId=(lang,s)=>{let h=0x811c9dc5;const x=lang+'|'+norm(s);for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
module.exports={norm,units,clipId};
