#!/usr/bin/env python3
# Schreibt die Ergebnisse von fit.py (/tmp/spice_fit.json oder Datei als Argument) als tr.sp in src/data.js (vorhandenes sp wird ersetzt).
import json,sys,os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));p=os.path.join(R,'src','data.js')
res=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/spice_fit.json'));s=open(p).read()
for id,sp in res.items():
    a=s.index('{id:"'+id+'"');b=s.index('tr:{',a);e=s.index('}',b)
    if s[b:e].find(',sp:{')>=0: c=b+s[b:e].find(',sp:{');e=s.index('}',e+1);s=s[:c]+s[e:];e=c   # altes sp entfernen
    s=s[:e]+',sp:{'+','.join(f'{k}:{v}' for k,v in sp.items())+'}'+s[e:]
open(p,'w').write(s);print(len(res),'Bauteile')
