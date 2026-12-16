#!/usr/bin/env python3
# Passt die Modellgrößen der Simulation (tr.sp in data.js) an Herstellermodelle an (ngspice-Kennlinienfelder).
# Bipolartransistor (sim.js, icOf): IC = IB·ρ·(1 + UCE/va) mit ρ = (x − 1 − 1/βR)/(x/βF + 1/βR), x = exp((UCE − vo − rc·IC)/UT),
#   βF = bf/(1 + IC/ik)  → sp = {bf, ik, br, rc, va, vo}
# Diode: UF = n·UT·ln(1 + I/IS) + rs·I → sp = {is, n, rs}
# Aufruf: python3 tools/spice_check/fit.py [IDs …]  → druckt sp je Bauteil als JSON (Modelle wie check.py aus ~/.cache/spice_models)
import json,os,re,subprocess,sys,math,tempfile
import numpy as np
from scipy.optimize import minimize
W=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,W)
M=os.environ.get('SPICE_MODELS',os.path.expanduser('~/.cache/spice_models'));UT=0.025852
SRC={"BC547":("bc547b.lib","Q1 {c} {b} {e} Qbc547b","npn",290,0.1,45),"2N3904":("2n3904.lib","Q1 {c} {b} {e} Q2n3904","npn",150,0.2,40),
 "2N3906":("2n3906.lib","Q1 {c} {b} {e} q2n3906","pnp",150,0.2,40),"2N2222":("@2N2222","Q1 {c} {b} {e} Q2N2222","npn",150,1,40),
 "2N2907":("@2N2907","Q1 {c} {b} {e} Q2N2907A","pnp",150,0.6,60),"SS8050":("ss8050.lib","Q1 {c} {b} {e} SS8050","npn",180,1.5,25),
 "SS8550":("ss8550.lib","Q1 {c} {b} {e} SS8550","pnp",160,1.5,25),"BD139":("bd139.lib","Q1 {c} {b} {e} Qbd139","npn",100,1.5,80),
 "BD140":("bd140.lib","Q1 {c} {b} {e} Qbd140","pnp",100,1.5,80),"TIP120":("tip120.lib","X1 {c} {b} {e} tip120","npn",1000,5,60),
 "TIP125":("tip125.lib","X1 {c} {b} {e} tip125","pnp",1000,5,60),"2N3055":("2n3055.lib","Q1 {c} {b} {e} Q2n3055","npn",50,15,60),
 "MJ2955":("mj2955.lib","Q1 {c} {b} {e} Qmj2955","pnp",50,15,60),
 "2N7002":("2n7002.lib","X1 {d} {g} {s} F2N7002","f",0.115,60),
 "1N4148":("@1N4148","D1 {a} {k} D1N4148","d",0.3),"1N4007":("1n4007.lib","D1 {a} {k} d1n4007","d",1),"1N5408":("1n5408.lib","D1 {a} {k} d1n5408","d",3),
 "1N5819":("1n5819.lib","D1 {a} {k} D1n5819","d",1),"1N5822":("1n5822.lib","X1 {a} {k} d1n5822","d",3)}
GEN={"@1N4148":".model D1N4148 D(Is=2.682n N=1.836 Rs=.5664 Ikf=44.17m Xti=3 Eg=1.11 Cjo=4p M=.3333 Vj=.5 Fc=.5 Isr=1.565n Nr=2 Bv=100 Ibv=100u Tt=11.54n)","@2N2222":".model Q2N2222 NPN(Is=14.34f Xti=3 Eg=1.11 Vaf=74.03 Bf=255.9 Ne=1.307 Ise=14.34f Ikf=.2847 Xtb=1.5 Br=6.092 Nc=2 Isc=0 Ikr=0 Rc=1 Cjc=7.306p Mjc=.3416 Vjc=.75 Fc=.5 Cje=22.01p Mje=.377 Vje=.75 Tr=46.91n Tf=411.1p Itf=.6 Vtf=1.7 Xtf=3 Rb=10)",
 "@2N2907":".model Q2N2907A PNP(Is=650.6E-18 Xti=3 Eg=1.11 Vaf=115.7 Bf=231.7 Ne=1.829 Ise=54.81f Ikf=1.079 Xtb=1.5 Br=3.563 Nc=2 Isc=0 Ikr=0 Rc=.715 Cjc=14.76p Mjc=.5383 Vjc=.75 Fc=.5 Cje=19.82p Mje=.3357 Vje=.75 Tr=111.3n Tf=603.7p Itf=.65 Vtf=5 Xtf=1.7 Rb=10)"}
def body(f):
    t=GEN[f] if f.startswith('@') else open(os.path.join(M,f),errors='ignore').read()   # Modelle wie in check.py (onsemi, Vishay) – vorher check.py einmal laufen lassen
    return '\n'.join(l for l in t.splitlines() if not re.match(r'(?i)^\s*\.end\s*$',l))
def ngs(net):
    d=tempfile.mkdtemp();p=os.path.join(d,'n.cir');open(p,'w').write(net)
    open(os.path.join(d,'.spiceinit'),'w').write('set ngbehavior=psa\n')   # PSpice-Schreibweise der Herstellermodelle
    r=subprocess.run(['ngspice','-b',p],capture_output=True,text=True,cwd=d)
    out=os.path.join(d,'o.txt');return np.loadtxt(out) if os.path.exists(out) else None
def bjt_data(f,inst,sym,hfe,ic,vce):
    vmax=min(8,vce);pts=[]
    for frac,beta in [(0.01,hfe),(0.1,hfe),(0.3,hfe),(0.6,hfe),(0.1,30),(0.3,10),(0.6,10)]:
        ib=frac*ic/beta;s=-1 if sym=='pnp' else 1
        net=f"* d\nIB 0 b {s*ib}\nVC c 0 0\n"+inst.format(c='c',b='b',e='0')+"\n"+body(f)+f"\n.control\ndc VC 0 {s*vmax} {s*0.01}\nwrdata o.txt -i(VC)\n.endc\n.end\n"
        d=ngs(net)
        if d is None: continue
        for v,i in zip(d[:,0],d[:,1]): pts.append((ib,abs(v),abs(i)))
    return pts
def rho(v,bfe,br):
    if v/UT>40: return bfe
    x=math.exp(v/UT);return max(0.0,(x-1-1/br)/(x/bfe+1/br))
def icm(ib,vce,p):
    bf,ik,br,rc,va,vo=p;a,b=0.0,bf*ib*(1+vce/va)
    for _ in range(50):
        m=(a+b)/2
        if ib*rho(vce-vo-rc*m,bf/(1+m/ik),br)*(1+vce/va)>m: a=m
        else: b=m
    return (a+b)/2
def fit_bjt(id):
    f,inst,sym,hfe,ic,vce=SRC[id];pts=bjt_data(f,inst,sym,hfe,ic,vce);dar=hfe>=500
    # Bereich: UCE ab 50 mV (bei 0 V fließt der Basisstrom über die Kollektordiode ab), bis 3 V dicht, danach jede Volt;
    # IC höchstens 1,2·IC max; nur Kennlinien, die verstärken (IC max ≥ 10·IB – beim Darlington fließt kleiner Basisstrom über die internen Widerstände ab)
    pts=[q for q in pts if q[1]>=0.05 and (q[1]<=3.0 or abs(q[1]-round(q[1]))<1e-6) and q[2]<=1.2*ic]
    mx={};[mx.__setitem__(q[0],max(mx.get(q[0],0),q[2])) for q in pts]
    pts=[q for q in pts if mx[q[0]]>=10*q[0]]
    def cost(lp):
        p=list(np.exp(lp[:5]))+[lp[5] if dar else 0.0]
        return sum(((icm(ib,v,p)-i)/mx[ib])**2 for ib,v,i in pts)
    x0=[math.log(hfe*(2.5 if dar else 1)),math.log(ic),math.log(3),math.log(max(0.05,0.3/ic*0.2)),math.log(100),0.6 if dar else 0]
    bnd=[(math.log(hfe/5),math.log(hfe*8)),(math.log(ic/100),math.log(ic*20)),(math.log(0.05),math.log(50)),(math.log(1e-3),math.log(50)),(math.log(20),math.log(1000)),(0,1.5) if dar else (0,0)]
    # zweistufig: erst ohne Early-Effekt (va fest 1000 V), dann va frei ab diesem Ergebnis – der bessere Lauf gilt
    b0=list(bnd);b0[4]=(math.log(1000),math.log(1000));x0[4]=math.log(1000)
    r0=minimize(cost,x0,method='Powell',bounds=b0,options={'maxiter':20000,'xtol':1e-4,'ftol':1e-7})
    r1=minimize(cost,r0.x,method='Powell',bounds=bnd,options={'maxiter':20000,'xtol':1e-4,'ftol':1e-7})
    r=r1 if r1.fun<r0.fun else r0
    p=list(np.exp(r.x[:5]))+[r.x[5] if dar else 0.0]
    return {"bf":round(p[0]),"ik":float(f"{p[1]:.3g}"),"br":float(f"{p[2]:.3g}"),"rc":float(f"{p[3]:.3g}"),"va":round(p[4]),**({"vo":round(p[5],3)} if dar else {})},math.sqrt(r.fun/len(pts))
def fit_diode(id):
    f,inst,_,ifm=SRC[id]
    net="* d\nVA a 0 0\n"+inst.format(a='a',k='0')+"\n"+body(f)+"\n.control\ndc VA 0 2.5 0.002\nwrdata o.txt -i(VA)\n.endc\n.end\n"
    d=ngs(net);pts=[(v,i) for v,i in zip(d[:,0],d[:,1]) if 1e-6<=i<=1.3*ifm]
    def uf(i,p): IS,n,rs=p;return n*UT*math.log(1+i/IS)+rs*i
    def cost(lp):
        p=[math.exp(lp[0]),math.exp(lp[1]),math.exp(lp[2])];return sum((uf(i,p)-v)**2 for v,i in pts)
    r=minimize(cost,[math.log(1e-9),math.log(1.8),math.log(0.1)],method='Nelder-Mead',options={'maxiter':4000,'xatol':1e-6,'fatol':1e-10})
    p=[math.exp(x) for x in r.x];return {"is":float(f"{p[0]:.3g}"),"n":round(p[1],3),"rs":float(f"{p[2]:.3g}")},math.sqrt(r.fun/len(pts))
def fit_fet(id):
    # MOSFET (sim.js idf): ID = K·(2·(UGS−Vth)·UDS − UDS²) bzw. K·(UGS−Vth)² → sp = {vth, k}
    f,inst,_,idm,vds=SRC[id];pts=[]
    for vg in (2.5,3,3.5,4.5,6,10):
        net=f"* d\nVG g 0 {vg}\nVD d 0 0\n"+inst.format(d='d',g='g',s='0')+"\n"+body(f)+"\n.control\ndc VD 0 5 0.02\nwrdata o.txt -i(VD)\n.endc\n.end\n"
        d=ngs(net)
        if d is None: continue
        pts+=[(vg,v,i) for v,i in zip(d[:,0],d[:,1]) if 0<i<=1.5*idm and v>0]
    def idf(u,d,p):
        vth,K=p;o=u-vth
        return 0 if o<=0 else (K*(2*o*d-d*d) if d<o else K*o*o)
    mx=max(q[2] for q in pts)
    cost=lambda x:sum(((idf(u,d,[x[0],math.exp(x[1])])-i)/mx)**2 for u,d,i in pts)
    r=minimize(cost,[2.0,math.log(0.05)],method='Nelder-Mead',options={'maxiter':3000})
    return {"vth":round(r.x[0],3),"k":float(f"{math.exp(r.x[1]):.3g}")},math.sqrt(r.fun/len(pts))
if __name__=="__main__":
    ids=sys.argv[1:] or list(SRC);res={}
    for id in ids:
        sp,e={'d':fit_diode,'f':fit_fet}.get(SRC[id][2],fit_bjt)(id);res[id]=sp;print(id,json.dumps(sp),f"Restfehler {e:.3g}",flush=True)
    json.dump(res,open('/tmp/spice_fit.json','w'))
