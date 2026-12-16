#!/usr/bin/env python3
# Abgleich der analogen Simulation (sim.js: Transistoren, MOSFETs, Dioden) mit BetterSPICE (ngspice-Herstellermodelle).
# Aufruf: python3 tools/spice_check/check.py [IDs …]   (ohne IDs: alle Bauteile mit Modell in P)
# Braucht: bspice (BetterSPICE, BSPICE=Pfad), libngspice (BSPICE_NGSPICE), Node mit Playwright, python3 -m http.server auf Port 8765
# im Repo-Wurzelverzeichnis (startet das Skript selbst). Herstellermodelle werden nach SPICE_MODELS (Standard ~/.cache/spice_models)
# von onsemi geladen und nicht ins Repo übernommen (Lizenzen der Hersteller). Ergebnis: Tabelle auf stdout und result.json.
import json,subprocess,os,sys,re,math,time,urllib.request
W=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(os.path.join(W,'..','..'))
M=os.environ.get('SPICE_MODELS',os.path.expanduser('~/.cache/spice_models'));B=os.environ.get('BSPICE','bspice');T=os.environ.get('SPICE_TMP','/tmp/spice_check');os.makedirs(M,exist_ok=True);os.makedirs(T,exist_ok=True)
os.environ.setdefault('BSPICE_NGSPICE','/usr/lib/x86_64-linux-gnu/libngspice.so.0')
P={ # id: (modelldatei, Instanzzeile mit {c},{b},{e} bzw. {d},{g},{s} bzw. {a},{k})
 "BC547":("bc547b.lib","Q1 {c} {b} {e} Qbc547b"),"2N3904":("2n3904.lib","Q1 {c} {b} {e} Q2n3904"),"2N3906":("2n3906.lib","Q1 {c} {b} {e} q2n3906"),
 "2N2222":(None,"Q1 {c} {b} {e} Q2N2222"),"2N2907":(None,"Q1 {c} {b} {e} Q2N2907A"),
 "SS8050":("ss8050.lib","Q1 {c} {b} {e} SS8050"),"SS8550":("ss8550.lib","Q1 {c} {b} {e} SS8550"),
 "BD139":("bd139.lib","Q1 {c} {b} {e} Qbd139"),"BD140":("bd140.lib","Q1 {c} {b} {e} Qbd140"),
 "TIP120":("tip120.lib","X1 {c} {b} {e} tip120"),"TIP125":("tip125.lib","X1 {c} {b} {e} tip125"),
 "2N3055":("2n3055.lib","Q1 {c} {b} {e} Q2n3055"),"MJ2955":("mj2955.lib","Q1 {c} {b} {e} Qmj2955"),
 "2N7002":("2n7002.lib","X1 {d} {g} {s} F2N7002"),
 "1N4148":(None,"D1 {a} {k} D1N4148"),"1N5819":("1n5819.lib","D1 {a} {k} D1n5819"),
 "1N4007":("1n4007.lib","D1 {a} {k} d1n4007"),"1N5408":("1n5408.lib","D1 {a} {k} d1n5408"),"1N5822":("1n5822.lib","X1 {a} {k} d1n5822")}
VISHAY={"1n4007.lib":"https://www.vishay.com/docs/89789/1n4007.txt","1n5408.lib":"https://www.vishay.com/docs/88001/1n5408.txt","1n5822.lib":"https://www.vishay.com/docs/88003/1n5822.txt"}
GEN={"2N2222":".model Q2N2222 NPN(Is=14.34f Xti=3 Eg=1.11 Vaf=74.03 Bf=255.9 Ne=1.307 Ise=14.34f Ikf=.2847 Xtb=1.5 Br=6.092 Nc=2 Isc=0 Ikr=0 Rc=1 Cjc=7.306p Mjc=.3416 Vjc=.75 Fc=.5 Cje=22.01p Mje=.377 Vje=.75 Tr=46.91n Tf=411.1p Itf=.6 Vtf=1.7 Xtf=3 Rb=10)"}
# Modelle ohne Datei: allgemeine Modelle aus BetterSPICE (crates/bs-models/data/generic.lib)
GEN["1N4148"]=".model D1N4148 D(Is=2.682n N=1.836 Rs=.5664 Ikf=44.17m Xti=3 Eg=1.11 Cjo=4p M=.3333 Vj=.5 Fc=.5 Isr=1.565n Nr=2 Bv=100 Ibv=100u Tt=11.54n)"   # onsemi 1N4148WT ist nur auf Leckstrom/Kapazität abgestimmt
GEN["2N2907"]=".model Q2N2907A PNP(Is=650.6E-18 Xti=3 Eg=1.11 Vaf=115.7 Bf=231.7 Ne=1.829 Ise=54.81f Ikf=1.079 Xtb=1.5 Br=3.563 Nc=2 Isc=0 Ikr=0 Rc=.715 Cjc=14.76p Mjc=.5383 Vjc=.75 Fc=.5 Cje=19.82p Mje=.3357 Vje=.75 Tr=111.3n Tf=603.7p Itf=.65 Vtf=5 Xtf=1.7 Rb=10)"
def lib(f,name,id):
    if not f: return GEN[id]
    p=os.path.join(M,f)
    if not os.path.exists(p): urllib.request.urlretrieve(VISHAY.get(f,"https://www.onsemi.com/download/models/lib/"+f),p)
    return open(p,errors='ignore').read()
def run(net):
    open(os.path.join(T,'c.cir'),'w').write(net)
    r=subprocess.run([B,'import','c.cir','--out','c.bsc'],cwd=T,capture_output=True,text=True)
    r=subprocess.run([B,'op','c.bsc'],cwd=T,capture_output=True,text=True)
    try: j=json.loads(r.stdout)
    except Exception: return None,r.stdout[:300]+r.stderr[:300]
    v=dict(zip([n.lower() for n in j['net_names']],j['node_v']));return v,{k.lower():x for k,x in j['currents'].items()}
ids=sys.argv[1:] or list(P)
srv=subprocess.Popen([sys.executable,'-m','http.server','8765'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try: subprocess.run(['node',os.path.join(W,'cases.js'),*ids],cwd=T,check=True,env={**os.environ,'NODE_PATH':subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()})
finally: srv.terminate()
cases=json.load(open(os.path.join(T,'cases.json')))
ours=json.load(open(os.path.join(T,'ours.json')))
rows=[]
for k,cs in enumerate(cases):
    id,sym,inp=cs['id'],cs['sym'],cs['in'];f,inst=P[id];name=inst.split()[-1]
    body=lib(f,name,id);body='\n'.join(l for l in body.splitlines() if not re.match(r'(?i)^\s*\.end\s*$',l))
    if sym in('npn','pnp'):
        Vs,U,RB,RL=inp['VCC'],inp['U'],inp['RB'],inp['RL']
        if sym=='npn': net=f"* t\nVCC vcc 0 {Vs}\nVU u 0 {U}\nRB u b {RB}\nRL vcc c {RL}\n"+inst.format(c='c',b='b',e='0')
        else: net=f"* t\nVCC vcc 0 {Vs}\nVU u 0 {Vs-U}\nRB u b {RB}\nRL c 0 {RL}\n"+inst.format(c='c',b='b',e='vcc')
        net+="\n"+body+"\n.op\n.end\n";v,i=run(net)
        if v is None: rows.append((id,cs['name'],'FEHLER',i));continue
        sp={'IB':abs(i['i(rb)'])*1e3,'IC':abs(i['i(rl)'])*1e3,'VCE':abs(v['vcc']-v['c']) if sym=='pnp' else v['c']}
    elif sym in('nmos','pmos'):
        Vd,Ug,RL=inp['VDD'],inp['UGS'],inp['RL']
        net=f"* t\nVDD vdd 0 {Vd}\nVG g 0 {Ug}\nRL vdd d {RL}\n"+inst.format(d='d',g='g',s='0')+"\n"+body+"\n.op\n.end\n";v,i=run(net)
        if v is None: rows.append((id,cs['name'],'FEHLER',i));continue
        sp={'ID':abs(i['i(rl)'])*1e3,'VDS':v['d']}
    else:
        U,RS=inp['U'],inp['RS']
        net=f"* t\nVU u 0 {U}\nRS u a {RS}\n"+inst.format(a='a',k='0')+"\n"+body+"\n.op\n.end\n";v,i=run(net)
        if v is None: rows.append((id,cs['name'],'FEHLER',i));continue
        sp={'I':abs(i['i(rs)'])*1e3,'UD':v['a']}
    rows.append((id,cs['name'],inp,sp,ours[k]))
json.dump(rows,open(os.path.join(T,'result.json'),'w'),indent=1)
for r in rows:
    if r[2]=='FEHLER': print(r);continue
    id,n,inp,sp,o=r;print(f"{id:7} {n:9} "+"  ".join(f"{k}: SPICE {sp[k]:.4g} / wir {o.get(k,float('nan')):.4g} ({(o.get(k,0)-sp[k])/sp[k]*100 if sp[k] else 0:+.0f}%)" for k in sp))
