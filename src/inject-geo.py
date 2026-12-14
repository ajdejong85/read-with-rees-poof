#!/usr/bin/env python3
"""Insert (or replace) the geography region in an index.html, and update sw.js next to it.
Usage: inject-geo.py <index.html> [out.html]
JS goes right AFTER '/* ===== critters: end ===== */' (inside the main script block, before '/* ---------- start ---------- */');
CSS goes right before the first </style>; the two data scripts are loaded after content/reading-c.js;
one hook in the 3D world's land growth adds geography levels gained (window.geoAxes)."""
import sys,re,os
src=os.path.dirname(os.path.abspath(__file__))
inp=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else inp
h=open(inp,encoding='utf-8').read()
js=open(os.path.join(src,'geo-module.js'),encoding='utf-8').read().rstrip()+'\n'
css=open(os.path.join(src,'geo-module.css'),encoding='utf-8').read().rstrip()+'\n'
h=re.sub(r'/\* ===== geo: begin =====.*?/\* ===== geo: end ===== \*/\n?','',h,flags=re.S)
h=re.sub(r'/\* ===== geo css: begin ===== \*/.*?/\* ===== geo css: end ===== \*/\n?','',h,flags=re.S)
start='/* ---------- start ---------- */'
assert h.count(start)==1,'start marker not found once'
cend='/* ===== critters: end ===== */\n'
if h.count(cend)==1: h=h.replace(cend,cend+js)
else: h=h.replace(start,js+start)
i=h.index('</style>');h=h[:i]+css+h[i:]
tag='<script src="content/reading-c.js"></script>'
geo='<script src="content/geo-map.js"></script>\n<script src="content/geo-content.js"></script>'
if '<script src="content/geo-map.js">' not in h:
    assert h.count(tag)==1,'reading-c script tag not found'
    h=h.replace(tag,tag+'\n'+geo)
h=re.sub(r'/\*geo-hook\*/.*?/\*geo-end\*/','',h)
a='+(ms-(p.lb.m||ms))-landP().length)'
if h.count(a)==1: h=h.replace(a,'+(ms-(p.lb.m||ms))/*geo-hook*/+(window.geoAxes?window.geoAxes():0)/*geo-end*/-landP().length)')
else: print('warning: land growth hook not placed')
open(out,'w',encoding='utf-8').write(h)
# offline: cache the geography data and flags
sw=os.path.join(os.path.dirname(os.path.abspath(out)),'sw.js')
if os.path.exists(sw):
    s=open(sw,encoding='utf-8').read()
    flags=sorted(f for f in os.listdir(os.path.join(os.path.dirname(os.path.abspath(out)),'img','flags'))) if os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(out)),'img','flags')) else []
    add="'content/geo-map.js','content/geo-content.js'"+''.join(f",'img/flags/{f}'" for f in flags)
    s=re.sub(r",'(content/geo-(map|content)\.js|img/flags/[a-z]+\.(svg|webp))'",'',s)
    s=s.replace("'content/reading-c.js'","'content/reading-c.js',"+add,1)
    open(sw,'w',encoding='utf-8').write(s)
print('ok',len(h))
