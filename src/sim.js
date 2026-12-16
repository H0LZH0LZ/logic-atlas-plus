// ───────────── Simulation der Funktionsblöcke ─────────────
// i: Eingänge (Pinnamen wie in p, "~" = low-aktiv, startet auf 1)
// f(I, S, R, F): I = Pegel der Eingänge, S = Zustand, R(x)/F(x) = steigende/fallende Flanke an x
//               → Ausgänge {Pinname: 0 | 1 | "z"}
const bin=(I,ns)=>ns.reduce((v,k,i)=>v|(I[k]?1<<i:0),0);
const put=(o,ns,v)=>{ns.forEach((k,i)=>o[k]=(v>>i)&1);return o};
const L=s=>s.split(",");
// 7-Segment: Segmente a–g für 0–9 (Bit 0 = a)
const SEG=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
// Flipflop-Bausteine
function jk(S,u,j,k,clk){if(clk){if(j&&k)S[u]^=1;else if(j)S[u]=1;else if(k)S[u]=0}}
function ffOut(o,q,nq,v){o[q]=v;o[nq]=v?0:1}
const SIM={};
const def=(ids,d)=>ids.split(" ").forEach(id=>SIM[id]=d);

// ── Flipflops und Latches
def("7474",{i:L("~1CLR,1D,1CLK,~1PRE,~2CLR,2D,2CLK,~2PRE"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else if(R(`${u}CLK`))S[u]=I[`${u}D`];
    ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("7473",{i:L("1CLK,~1CLR,1J,1K,2CLK,~2CLR,2J,2K"),f:(I,S,R,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],I[`${u}K`],F(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("74107",{i:L("1CLK,~1CLR,1J,1K,2CLK,~2CLR,2J,2K"),f:(...a)=>SIM["7473"].f(...a)});
def("7476 74112",{i:L("1CLK,~1PRE,~1CLR,1J,1K,2CLK,~2PRE,~2CLR,2J,2K"),f:(I,S,R,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],I[`${u}K`],F(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("74113",{i:L("1CLK,~1PRE,1J,1K,2CLK,~2PRE,2J,2K"),f:(I,S,R,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`])S[u]=1;else jk(S,u,I[`${u}J`],I[`${u}K`],F(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("74114",{i:L("CLK,~CLR,~1PRE,1J,1K,~2PRE,2J,2K"),f:(I,S,R,F)=>{const o={};const fe=F("CLK");
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I["~CLR"]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I["~CLR"])S[u]=0;else jk(S,u,I[`${u}J`],I[`${u}K`],fe);ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("74109",{i:L("~1CLR,1J,~1K,1CLK,~1PRE,~2CLR,2J,~2K,2CLK,~2PRE"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(!I[`~${u}PRE`]&&!I[`~${u}CLR`]){o[`${u}Q`]=1;o[`~${u}Q`]=1;continue}
    if(!I[`~${u}PRE`])S[u]=1;else if(!I[`~${u}CLR`])S[u]=0;else jk(S,u,I[`${u}J`],!I[`~${u}K`],R(`${u}CLK`));ffOut(o,`${u}Q`,`~${u}Q`,S[u])}return o}});
def("7475",{i:L("1D,2D,3D,4D,EN12,EN34"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){if(I[u<3?"EN12":"EN34"])S[u]=I[`${u}D`];ffOut(o,`${u}Q`,`~${u}Q`,S[u]||0)}return o}});
def("7477",{i:L("1D,2D,3D,4D,EN12,EN34"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){if(I[u<3?"EN12":"EN34"])S[u]=I[`${u}D`];o[`${u}Q`]=S[u]||0}return o}});
def("74375",{i:L("1D,2D,3D,4D,EN12,EN34"),f:(...a)=>SIM["7475"].f(...a)});
def("4013",{i:L("CLK1,R1,D1,S1,S2,D2,R2,CLK2"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I["S"+u]&&I["R"+u]){o["Q"+u]=1;o["~Q"+u]=1;continue}
    if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;else if(R("CLK"+u))S[u]=I["D"+u];ffOut(o,"Q"+u,"~Q"+u,S[u])}return o}});
def("4027",{i:L("CLK2,R2,K2,J2,S2,S1,J1,K1,R1,CLK1"),f:(I,S,R)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I["S"+u]&&I["R"+u]){o["Q"+u]=1;o["~Q"+u]=1;continue}   // CD4027B Tabelle: S = R = 1 → Q = Q̄ = 1
    if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;else jk(S,u,I["J"+u],I["K"+u],R("CLK"+u));ffOut(o,"Q"+u,"~Q"+u,S[u])}return o}});
def("4043",{i:L("R1,S1,EN,S2,R2,R3,S3,S4,R4"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){S[u]=S[u]||0;if(I["S"+u])S[u]=1;else if(I["R"+u])S[u]=0;o["Q"+u]=I.EN?S[u]:"z"}return o}});

// ── Register
def("74174",{i:L("~CLR,CLK,1D,2D,3D,4D,5D,6D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=6;k++){if(!I["~CLR"])S.q[k]=0;else if(Re("CLK"))S.q[k]=I[k+"D"];o[k+"Q"]=S.q[k]||0}return o}});
def("74175",{i:L("~CLR,CLK,1D,2D,3D,4D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=4;k++){if(!I["~CLR"])S.q[k]=0;else if(Re("CLK"))S.q[k]=I[k+"D"];ffOut(o,k+"Q","~"+k+"Q",S.q[k]||0)}return o}});
def("74173",{i:L("M,N,~G1,~G2,CLK,CLR,1D,2D,3D,4D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const ld=Re("CLK")&&!I["~G1"]&&!I["~G2"];
  for(let k=1;k<=4;k++){if(I.CLR)S.q[k]=0;else if(ld)S.q[k]=I[k+"D"];o[k+"Q"]=I.M||I.N?"z":S.q[k]||0}return o}});
function oct(edge,ctl,dn,qn){return {i:[ctl,edge,...[1,2,3,4,5,6,7,8].map(dn)],f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=8;k++){
    if(ctl==="~CLR"&&!I["~CLR"])S.q[k]=0;
    else if(edge==="LE"?I.LE:Re(edge))S.q[k]=I[dn(k)];
    o[qn(k)]=ctl==="~OE"&&I["~OE"]?"z":S.q[k]||0}return o}}}
SIM["74273"]=oct("CLK","~CLR",k=>k+"D",k=>k+"Q");
SIM["74374"]=oct("CLK","~OE",k=>k+"D",k=>k+"Q");
SIM["74373"]=oct("LE","~OE",k=>k+"D",k=>k+"Q");
SIM["74574"]=oct("CLK","~OE",k=>k+"D",k=>k+"Q");
def("74377",{i:L("~CLKEN,CLK,1D,2D,3D,4D,5D,6D,7D,8D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const ld=Re("CLK")&&!I["~CLKEN"];
  for(let k=1;k<=8;k++){if(ld)S.q[k]=I[k+"D"];o[k+"Q"]=S.q[k]||0}return o}});
def("74379",{i:L("~G,CLK,1D,2D,3D,4D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const ld=Re("CLK")&&!I["~G"];
  for(let k=1;k<=4;k++){if(ld)S.q[k]=I[k+"D"];ffOut(o,k+"Q","~"+k+"Q",S.q[k]||0)}return o}});
SIM["74573"]=oct("LE","~OE",k=>k+"D",k=>k+"Q");
// 74534/74564: 8 D-Flipflops mit invertierenden Tri-State-Ausgängen
def("74534 74564",{i:L("~OE,CLK,1D,2D,3D,4D,5D,6D,7D,8D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=8;k++){if(Re("CLK"))S.q[k]=I[k+"D"];o["~"+k+"Q"]=I["~OE"]?"z":S.q[k]?0:1}return o}});
SIM["74576"]=SIM["74564"];
// 74533/74563/74580: 8 transparente Latches mit invertierenden Tri-State-Ausgängen
def("74533 74563 74580",{i:L("~OE,LE,1D,2D,3D,4D,5D,6D,7D,8D"),f:(I,S)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=8;k++){if(I.LE)S.q[k]=I[k+"D"];o["~"+k+"Q"]=I["~OE"]?"z":S.q[k]?0:1}return o}});
// 74670: 4 × 4-Bit-Registerdatei, Schreiben pegelgesteuert (GW low), Lesen bei GR low
def("74670",{i:L("D1,D2,D3,D4,WA,WB,~GW,RA,RB,~GR"),f:(I,S)=>{S.m=S.m||[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
  if(!I["~GW"])S.m[bin(I,["WA","WB"])]=[I.D1,I.D2,I.D3,I.D4];
  const w=S.m[bin(I,["RA","RB"])],o={};for(let k=0;k<4;k++)o["Q"+(k+1)]=I["~GR"]?"z":w[k];return o}});
// 7489: 16 × 4 RAM, Ausgänge invertiert (Open Collector); ME = 0, WE = 0 schreibt, ME = 0, WE = 1 liest
def("7489",{i:L("A0,A1,A2,A3,~ME,~WE,D1,D2,D3,D4"),f:(I,S)=>{S.m=S.m||Array(16).fill(0);const a=bin(I,L("A0,A1,A2,A3")),d=bin(I,L("D1,D2,D3,D4"));
  if(!I["~ME"]&&!I["~WE"])S.m[a]=d;
  const v=!I["~WE"]?d:!I["~ME"]?S.m[a]:15;return put({},L("~Q1,~Q2,~Q3,~Q4"),I["~ME"]&&I["~WE"]?15:(~v&15))}});
def("74259",{i:L("S0,S1,S2,D,~G,~CLR"),f:(I,S)=>{S.q=S.q||[0,0,0,0,0,0,0,0];const a=bin(I,L("S0,S1,S2"));
  if(!I["~CLR"]&&I["~G"])S.q.fill(0);
  else if(!I["~CLR"]){S.q.fill(0);S.q[a]=I.D}
  else if(!I["~G"])S.q[a]=I.D;
  const o={};S.q.forEach((v,k)=>o["Q"+k]=v);return o}});

// ── Schieberegister
def("74164",{i:L("A,B,CLK,~CLR"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  if(!I["~CLR"])S.r.fill(0);else if(Re("CLK"))S.r=[I.A&&I.B?1:0,...S.r.slice(0,7)];
  const o={};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=S.r[k]);return o}});
def("74165",{i:L("SH/~LD,CLK,CLK INH,SER,A,B,C,D,E,F,G,H"),f:(I,S)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  const ck=I.CLK||I["CLK INH"]?1:0,edge=ck&&!S.ck;S.ck=ck;
  if(!I["SH/~LD"])S.r="ABCDEFGH".split("").map(c=>I[c]);else if(edge)S.r=[I.SER,...S.r.slice(0,7)];
  return {QH:S.r[7],"~QH":S.r[7]?0:1}}});
def("74166",{i:L("SH/~LD,CLK,CLK INH,~CLR,SER,A,B,C,D,E,F,G,H"),f:(I,S)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  const ck=I.CLK||I["CLK INH"]?1:0,edge=ck&&!S.ck;S.ck=ck;
  if(!I["~CLR"])S.r.fill(0);else if(edge)S.r=I["SH/~LD"]?[I.SER,...S.r.slice(0,7)]:"ABCDEFGH".split("").map(c=>I[c]);
  return {QH:S.r[7]}}});
// 74575: Takt ↑ übernimmt D, bei ~CLR = 0 synchron 0; ~OE = 1 hochohmig
def("74575",{i:L("~CLR,~OE,CLK,1D,2D,3D,4D,5D,6D,7D,8D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const r=Re("CLK");
  for(let k=1;k<=8;k++){if(r)S.q[k]=I["~CLR"]?I[k+"D"]:0;o[k+"Q"]=I["~OE"]?"z":S.q[k]||0}return o}});
def("74194",{i:L("~CLR,SR SER,A,B,C,D,SL SER,S0,S1,CLK"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0];
  if(!I["~CLR"])S.r=[0,0,0,0];
  else if(Re("CLK")){const m=I.S1*2+I.S0;
    if(m===1)S.r=[I["SR SER"],...S.r.slice(0,3)];else if(m===2)S.r=[...S.r.slice(1),I["SL SER"]];else if(m===3)S.r=[I.A,I.B,I.C,I.D]}
  return {QA:S.r[0],QB:S.r[1],QC:S.r[2],QD:S.r[3]}}});
def("74195",{i:L("~CLR,J,~K,A,B,C,D,SH/~LD,CLK"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0];
  if(!I["~CLR"])S.r=[0,0,0,0];
  else if(Re("CLK")){if(!I["SH/~LD"])S.r=[I.A,I.B,I.C,I.D];
    else{const a=S.r[0],j=I.J,k=!I["~K"];S.r=[j&&k?1-a:j?1:k?0:a,...S.r.slice(0,3)]}}
  return {QA:S.r[0],QB:S.r[1],QC:S.r[2],QD:S.r[3],"~QD":1-S.r[3]}}});
// 7495: MODE low → Rechtsschieben mit fallender Flanke an CLK 1, MODE high → Laden mit fallender Flanke an CLK 2
def("7495",{i:L("SER,A,B,C,D,MODE,CLK 1,CLK 2"),f:(I,S,Re,Fe)=>{S.r=S.r||[0,0,0,0];
  if(I.MODE){if(Fe("CLK 2"))S.r=[I.A,I.B,I.C,I.D]}else if(Fe("CLK 1"))S.r=[I.SER,...S.r.slice(0,3)];
  return {QA:S.r[0],QB:S.r[1],QC:S.r[2],QD:S.r[3]}}});
// 74299: A/QA … H/QH sind Ein- und Ausgänge; abgeschaltet (Laden oder OE high) treibt die Simulation sie nicht, dann gilt der angeklickte Pegel
def("74299",{i:L("S0,S1,CLK,~CLR,~OE1,~OE2,SR,SL,A/QA,B/QB,C/QC,D/QD,E/QE,F/QF,G/QG,H/QH"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  const io="ABCDEFGH".split("").map(c=>c+"/Q"+c),m=I.S1*2+I.S0;
  if(!I["~CLR"])S.r.fill(0);
  else if(Re("CLK")){if(m===1)S.r=[I.SR,...S.r.slice(0,7)];else if(m===2)S.r=[...S.r.slice(1),I.SL];else if(m===3)S.r=io.map(k=>I[k]===1?1:0)}
  const o={"QA'":S.r[0],"QH'":S.r[7]},off=m===3||I["~OE1"]||I["~OE2"];
  io.forEach((k,j)=>{if(!off)o[k]=S.r[j];else if(!S.off)o[k]="z"});S.off=off;return o}});
// 74323: wie 74299, CLR aber synchron (wirkt mit der steigenden Taktflanke)
def("74323",{i:L("S0,S1,CLK,~CLR,~OE1,~OE2,SR,SL,A/QA,B/QB,C/QC,D/QD,E/QE,F/QF,G/QG,H/QH"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  const io="ABCDEFGH".split("").map(c=>c+"/Q"+c),m=I.S1*2+I.S0;
  if(Re("CLK")){if(!I["~CLR"])S.r.fill(0);else if(m===1)S.r=[I.SR,...S.r.slice(0,7)];else if(m===2)S.r=[...S.r.slice(1),I.SL];else if(m===3)S.r=io.map(k=>I[k]===1?1:0)}
  const o={"QA'":S.r[0],"QH'":S.r[7]},off=m===3||I["~OE1"]||I["~OE2"];
  io.forEach((k,j)=>{if(!off)o[k]=S.r[j];else if(!S.off)o[k]="z"});S.off=off;return o}});
def("74594",{i:L("SER,SRCLK,~SRCLR,RCLK,~RCLR"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(!I["~RCLR"])S.l.fill(0);else if(Re("RCLK"))S.l=S.r.slice();   // Übernahme vor dem Schieben (Schieberegister ist einen Takt voraus)
  if(!I["~SRCLR"])S.r.fill(0);else if(Re("SRCLK"))S.r=[I.SER,...S.r.slice(0,7)];
  const o={"QH'":S.r[7]};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=S.l[k]);return o}});
def("74595",{i:L("SER,SRCLK,~SRCLR,RCLK,~OE"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCLK"))S.l=S.r.slice();          // Übernahme vor dem Schieben (wie beim echten Chip bei gleichzeitigem Takt)
  if(!I["~SRCLR"])S.r.fill(0);else if(Re("SRCLK"))S.r=[I.SER,...S.r.slice(0,7)];
  const o={"QH'":S.r[7]};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=I["~OE"]?"z":S.l[k]);return o}});
// TPIC6B595 (TI SLIS032D, Bild 7-1): wie 74595, Ausgänge DMOS-Open-Drain: Bit 1 und ~G = L → Drain zieht nach Masse (0), sonst aus ("z");
// ~SRCLR löscht nur das Schieberegister, SER OUT = letzte Stufe des Schieberegisters
def("TPIC6B595",{i:L("SER IN,SRCK,~SRCLR,RCK,~G"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCK"))S.l=S.r.slice();
  if(!I["~SRCLR"])S.r.fill(0);else if(Re("SRCK"))S.r=[I["SER IN"],...S.r.slice(0,7)];
  const o={"SER OUT":S.r[7]};for(let k=0;k<8;k++)o["DRAIN"+k]=!I["~G"]&&S.l[k]?0:"z";return o}});
// 74597: Eingangsregister (RCK) → Schieberegister; SRLOAD low lädt direkt, SRCLR hat Vorrang
def("74597",{i:L("A,B,C,D,E,F,G,H,RCK,SER,SRCK,~SRLOAD,~SRCLR"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCK"))S.l="ABCDEFGH".split("").map(c=>I[c]);
  if(!I["~SRCLR"])S.r.fill(0);else if(!I["~SRLOAD"])S.r=S.l.slice();else if(Re("SRCK"))S.r=[I.SER,...S.r.slice(0,7)];
  return {"QH'":S.r[7]}}});
// 74589: Eingangslatch (RCK) → Schieberegister; SLOAD low lädt asynchron aus dem Latch, QH Tri-State
def("74589",{i:L("A,B,C,D,E,F,G,H,RCK,SER,SCK,~SLOAD,~OE"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCK"))S.l="ABCDEFGH".split("").map(c=>I[c]);
  if(!I["~SLOAD"])S.r=S.l.slice();else if(Re("SCK"))S.r=[I.SER,...S.r.slice(0,7)];
  return {QH:I["~OE"]?"z":S.r[7]}}});
// 74673: SER/Q15 ist Ein- und Ausgang; als Eingang (R/W low oder CS high) gilt der angeklickte Pegel
def("74673",{i:L("~CS,SH CLK,R/~W,~STRCLR,MODE/STRCLK,SER/Q15"),f:(I,S,Re,Fe)=>{S.r=S.r||Array(16).fill(0);S.y=S.y||Array(16).fill(0);
  const cs=!I["~CS"],rd=I["R/~W"],sio=I["SER/Q15"]===1?1:0;
  if(!I["~STRCLR"])S.y.fill(0);
  if(cs&&Fe("SH CLK")){if(!rd)S.r=[sio,...S.r.slice(0,15)];else if(!I["MODE/STRCLK"])S.r=[S.r[15],...S.r.slice(0,15)];else S.r=S.y.slice()}
  if(cs&&!rd&&I["~STRCLR"]&&Re("MODE/STRCLK"))S.y=S.r.slice();
  const o={},out=cs&&rd;S.y.forEach((v,k)=>o["Y"+k]=v);
  if(out)o["SER/Q15"]=S.r[15];else if(S.out!==false)o["SER/Q15"]="z";S.out=out;return o}});
def("4015",{i:L("CLKA,RSTA,DA,CLKB,RSTB,DB"),f:(I,S,Re)=>{const o={};
  for(const u of["A","B"]){S[u]=S[u]||[0,0,0,0];
    if(I["RST"+u])S[u]=[0,0,0,0];else if(Re("CLK"+u))S[u]=[I["D"+u],...S[u].slice(0,3)];
    S[u].forEach((v,k)=>o[`Q${k+1}${u}`]=v)}return o}});
// 4094 (TI CD4094B): QS1 = Stufe 8 (steigende Flanke), QS2 übernimmt Stufe 8 erst bei der fallenden Flanke
def("4094",{i:L("D,CP,STR,OE"),f:(I,S,Re,Fe)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("CP"))S.r=[I.D,...S.r.slice(0,7)];if(I.STR)S.l=S.r.slice();
  if(Fe("CP"))S.q2=S.r[7];const o={QS1:S.r[7],QS2:S.q2||0};S.l.forEach((v,k)=>o["QP"+k]=I.OE?v:"z");return o}});

// ── Zähler
def("7490",{i:L("CKA,CKB,R0(1),R0(2),R9(1),R9(2)"),f:(I,S,Re,F)=>{S.a=S.a||0;S.b=S.b||0;
  if(I["R9(1)"]&&I["R9(2)"]){S.a=1;S.b=4}else if(I["R0(1)"]&&I["R0(2)"]){S.a=0;S.b=0}
  else{if(F("CKA"))S.a^=1;if(F("CKB"))S.b=(S.b+1)%5}
  return {QA:S.a,QB:S.b&1,QC:(S.b>>1)&1,QD:(S.b>>2)&1}}});
def("7493",{i:L("CKA,CKB,R0(1),R0(2)"),f:(I,S,Re,F)=>{S.a=S.a||0;S.b=S.b||0;
  if(I["R0(1)"]&&I["R0(2)"]){S.a=0;S.b=0}else{if(F("CKA"))S.a^=1;if(F("CKB"))S.b=(S.b+1)%8}
  return {QA:S.a,QB:S.b&1,QC:(S.b>>1)&1,QD:(S.b>>2)&1}}});
// 7492: ÷2 (CKA → QA) und ÷6 (CKB → QB, QC, QD): ÷3-Teil auf QB/QC, ÷2-Teil auf QD (Zählfolge SDLS940A)
def("7492",{i:L("CKA,CKB,R0(1),R0(2)"),f:(I,S,Re,F)=>{S.a=S.a||0;S.b=S.b||0;
  if(I["R0(1)"]&&I["R0(2)"]){S.a=0;S.b=0}else{if(F("CKA"))S.a^=1;if(F("CKB"))S.b=(S.b+1)%6}
  const t=S.b%3;return {QA:S.a,QB:t&1,QC:t>>1,QD:S.b>=3?1:0}}});
def("74393",{i:L("1CLK,1CLR,2CLK,2CLR"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;if(I[u+"CLR"])S[u]=0;else if(F(u+"CLK"))S[u]=(S[u]+1)&15;
    put(o,[u+"QA",u+"QB",u+"QC",u+"QD"],S[u])}return o}});
function sync(mod,syncClr){return {i:L("~CLR,CLK,A,B,C,D,ENP,ENT,~LOAD"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!syncClr&&!I["~CLR"])S.c=0;
  else if(Re("CLK")){if(!I["~CLR"])S.c=0;else if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));else if(I.ENP&&I.ENT)S.c=(S.c+1)%mod}
  return put({RCO:I.ENT&&S.c===mod-1?1:0},L("QA,QB,QC,QD"),S.c)}}}
SIM["74160"]=sync(10);SIM["74161"]=sync(16);SIM["74163"]=sync(16,true);
SIM["74162"]=sync(10,true);
// CD40160/CD40161: wie 74160/161, Löschen asynchron, Laden synchron, Zählen mit PE = TE = 1, CARRY OUT = TE · Endstand
function sync40(mod){return {i:L("~CLEAR,CLOCK,P1,P2,P3,P4,PE,TE,~LOAD"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!I["~CLEAR"])S.c=0;else if(Re("CLOCK")){if(!I["~LOAD"])S.c=bin(I,L("P1,P2,P3,P4"));else if(I.PE&&I.TE)S.c=(S.c+1)%mod}
  return put({"CARRY OUT":I.TE&&S.c===mod-1?1:0},L("Q1,Q2,Q3,Q4"),S.c)}}}
SIM["40160"]=sync40(10);SIM["40161"]=sync40(16);
// CD40194: wie 74194 (S1 S0: 00 halten, 01 rechts Q0→Q3, 10 links Q3→Q0, 11 laden), Rücksetzen low-aktiv asynchron
def("40194",{i:L("~RESET,SR IN,D0,D1,D2,D3,SL IN,S0,S1,CLOCK"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0];
  if(!I["~RESET"])S.r=[0,0,0,0];
  else if(Re("CLOCK")){const m=I.S1*2+I.S0;
    if(m===1)S.r=[I["SR IN"],...S.r.slice(0,3)];else if(m===2)S.r=[...S.r.slice(1),I["SL IN"]];else if(m===3)S.r=[I.D0,I.D1,I.D2,I.D3]}
  return {Q0:S.r[0],Q1:S.r[1],Q2:S.r[2],Q3:S.r[3]}}});
// CD40105: FIFO 16 × 4 Bit; SI ↑ schreibt D0–D3 (wenn DIR = 1, d. h. nicht voll), SO ↓ entnimmt das ausgegebene Wort,
// DOR = 1, wenn ein Wort am Ausgang steht; MR = 1 leert; ~OE = 1 schaltet Q hochohmig
def("40105",{i:L("~OE,SI,SO,MR,D0,D1,D2,D3"),f:(I,S,Re,Fe)=>{S.q=S.q||[];
  if(I.MR)S.q=[];else{if(Re("SI")&&S.q.length<16)S.q.push(bin(I,L("D0,D1,D2,D3")));if(Fe&&Fe("SO")&&S.q.length)S.q.shift()}
  const w=S.q[0]||0,o={DIR:S.q.length<16?1:0,DOR:S.q.length?1:0};["Q0","Q1","Q2","Q3"].forEach((k,j)=>o[k]=I["~OE"]?"z":(w>>j)&1);return o}});

// 74168/74169: voll synchron, Laden vor Zählen, Zählen bei ENP = ENT = 0; RCO low bei Endwert und ENT low
// 74168: Sprünge aus 10–15 laut Zustandsdiagramm (onsemi SN74LS168/D); RCO aufwärts = QA·QD (auch 11, 13, 15)
function updn169(dec){return {i:L("U/~D,CLK,~LOAD,~ENP,~ENT,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(Re("CLK")){const c=S.c;
    if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
    else if(!I["~ENP"]&&!I["~ENT"])S.c=!dec?(c+(I["U/~D"]?1:15))&15
      :I["U/~D"]?(c<9?c+1:[0,11,4,13,4,15,0][c-9]):(c>0&&c<10?c-1:[9,1,10,3,12,5,14][c?c-9:0])}
  const end=I["U/~D"]?(dec?(S.c&9)===9:S.c===15):S.c===0;
  return put({"~RCO":end&&!I["~ENT"]?0:1},L("QA,QB,QC,QD"),S.c)}}}
SIM["74168"]=updn169(true);SIM["74169"]=updn169(false);
def("74191",{i:L("~CTEN,D/~U,CLK,~LOAD,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
  else if(Re("CLK")&&!I["~CTEN"])S.c=(S.c+(I["D/~U"]?15:1))&15;
  const mm=I["D/~U"]?S.c===0:S.c===15;
  return put({"MAX/MIN":mm?1:0,"~RCO":mm&&!I["~CTEN"]&&!I.CLK?0:1},L("QA,QB,QC,QD"),S.c)}});
function updn(mod){return {i:L("UP,DOWN,CLR,~LOAD,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(I.CLR)S.c=0;else if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
  else if(Re("UP")&&I.DOWN)S.c=(S.c+1)%mod;else if(Re("DOWN")&&I.UP)S.c=(S.c+mod-1)%mod;
  return put({"~CO":S.c===mod-1&&!I.UP?0:1,"~BO":S.c===0&&!I.DOWN?0:1},L("QA,QB,QC,QD"),S.c)}}}
SIM["74192"]=updn(10);SIM["74193"]=updn(16);
// 74190: Sprungziele aus ungültigen Zuständen 10–15 laut Zustandsdiagramm (CD74HC190, Figure 3)
def("74190",{i:L("~CTEN,D/~U,CLK,~LOAD,A,B,C,D"),f:(I,S,Re)=>{S.c=S.c||0;
  if(!I["~LOAD"])S.c=bin(I,L("A,B,C,D"));
  else if(Re("CLK")&&!I["~CTEN"]){const c=S.c;S.c=I["D/~U"]?(c<10?(c+9)%10:[9,10,3,4,5,6][c-10]):(c<10?(c+1)%10:[9,4,9,0,9,0][c-10])}
  const mm=I["D/~U"]?S.c===0:(S.c&9)===9;
  return put({"MAX/MIN":mm?1:0,"~RCO":mm&&!I["~CTEN"]&&!I.CLK?0:1},L("QA,QB,QC,QD"),S.c)}});
def("74390",{i:L("1CKA,1CKB,1CLR,2CKA,2CKB,2CLR"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S["a"+u]=S["a"+u]||0;S["b"+u]=S["b"+u]||0;
    if(I[u+"CLR"]){S["a"+u]=0;S["b"+u]=0}else{if(F(u+"CKA"))S["a"+u]^=1;if(F(u+"CKB"))S["b"+u]=(S["b"+u]+1)%5}
    o[u+"QA"]=S["a"+u];put(o,[u+"QB",u+"QC",u+"QD"],S["b"+u])}return o}});
def("74590",{i:L("CCLK,~CCKEN,~CCLR,RCLK,~OE"),f:(I,S,Re)=>{S.c=S.c||0;S.r=S.r||0;
  if(Re("RCLK"))S.r=S.c;                   // Register übernimmt den Stand vor dem Zählen (Zähler ist einen Takt voraus)
  if(!I["~CCLR"])S.c=0;else if(Re("CCLK")&&!I["~CCKEN"])S.c=(S.c+1)&255;
  const o={"~RCO":S.c===255?0:1};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=I["~OE"]?"z":(S.r>>k)&1);return o}});
// 74592: Eingangsregister (RCK ↑) → Zähler; CCLR und CLOAD asynchron (Löschen hat hier Vorrang), Zählen bei CCK ↑ und CCKEN low
def("74592",{i:L("RCK,~CLOAD,CCK,~CCKEN,~CCLR,A,B,C,D,E,F,G,H"),f:(I,S,Re)=>{S.c=S.c||0;S.r=S.r||0;
  if(Re("RCK"))S.r=bin(I,L("A,B,C,D,E,F,G,H"));
  if(!I["~CCLR"])S.c=0;else if(!I["~CLOAD"])S.c=S.r;else if(Re("CCK")&&!I["~CCKEN"])S.c=(S.c+1)&255;
  return {"~RCO":S.c===255?0:1}}});
// 74593: A/QA … H/QH bidirektional; Ausgabe nur bei G high und ~G low, sonst Eingänge des Registers (RCK ↑ bei ~RCKEN low)
// Zählfreigabe: gesperrt nur bei CCKEN low und ~CCKEN high
def("74593",{i:L("G,~G,RCK,~RCKEN,~CLOAD,CCK,CCKEN,~CCKEN,~CCLR,A/QA,B/QB,C/QC,D/QD,E/QE,F/QF,G/QG,H/QH"),f:(I,S,Re)=>{S.c=S.c||0;S.r=S.r||0;
  const io="ABCDEFGH".split("").map(c=>c+"/Q"+c),out=I.G&&!I["~G"];
  if(Re("RCK")&&!I["~RCKEN"])S.r=out?S.c:io.reduce((v,k,i)=>v|(I[k]===1?1<<i:0),0);
  if(!I["~CCLR"])S.c=0;else if(!I["~CLOAD"])S.c=S.r;else if(Re("CCK")&&(I.CCKEN||!I["~CCKEN"]))S.c=(S.c+1)&255;
  const o={"~RCO":S.c===255?0:1};io.forEach((k,i)=>o[k]=out?(S.c>>i)&1:"z");return o}});
def("4017",{i:L("CLK,~EN,RST"),f:(I,S,Re)=>{S.c=S.c||0;
  if(I.RST)S.c=0;else if(Re("CLK")&&!I["~EN"])S.c=(S.c+1)%10;
  const o={CO:S.c<5?1:0};for(let k=0;k<10;k++)o["Q"+k]=S.c===k?1:0;return o}});
// 4060 (CD4060B Fig. 1): φI → Inverter → φ̄O → Inverter → φO, also φO = φI
function ripple(bitsN,clk,outs){return {i:[clk,"RST"],f:(I,S,Re,F)=>{S.c=S.c||0;
  if(I.RST)S.c=0;else if(F(clk))S.c=(S.c+1)%(1<<bitsN);
  const o={};outs.forEach(k=>o["Q"+k]=(S.c>>(k-1))&1);if(clk==="φI"){o["φO"]=I["φI"];o["~φO"]=I["φI"]?0:1}return o}}}
SIM["4020"]=ripple(14,"CLK",[1,4,5,6,7,8,9,10,11,12,13,14]);
SIM["4040"]=ripple(12,"CLK",[1,2,3,4,5,6,7,8,9,10,11,12]);
// 4060 (TI CD4060B Fig. 12): RC-Oszillator T ≈ 2,2·Rx·Cx (Rs = 2…10·Rx), Q14 = fosc/2^14
{const r=ripple(14,"φI",[4,5,6,7,8,9,10,12,13,14]);SIM["4060"]={i:[...r.i,"Rx","Cx"],f:(I,S,Re,F)=>{const f=1/(2.2*I.Rx*I.Cx);return {...r.f(I,S,Re,F),fosc:f,f14:f/16384}}}}
def("4518",{i:L("1CLK,1EN,1RST,2CLK,2EN,2RST"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I[u+"RST"])S[u]=0;else if((Re(u+"CLK")&&I[u+"EN"])||(F(u+"EN")&&!I[u+"CLK"]))S[u]=(S[u]+1)%10;
    put(o,[u+"Q1",u+"Q2",u+"Q3",u+"Q4"],S[u])}return o}});
def("4029",{i:L("CLK,U/~D,B/~D,PE,~CI,P1,P2,P3,P4"),f:(I,S,Re)=>{S.c=S.c||0;const m=I["B/~D"]?16:10;
  if(I.PE)S.c=bin(I,L("P1,P2,P3,P4"))%m;else if(Re("CLK")&&!I["~CI"])S.c=(S.c+(I["U/~D"]?1:m-1))%m;
  const tc=I["U/~D"]?S.c===m-1:S.c===0;return put({"~CO":tc&&!I["~CI"]?0:1},L("Q1,Q2,Q3,Q4"),S.c)}});

// ── Dekoder, Encoder, Multiplexer
def("74138",{i:L("A,B,C,~G2A,~G2B,G1"),f:I=>{const en=I.G1&&!I["~G2A"]&&!I["~G2B"],a=bin(I,L("A,B,C")),o={};
  for(let k=0;k<8;k++)o["~Y"+k]=en&&a===k?0:1;return o}});
def("74139",{i:L("~1G,1A,1B,~2G,2A,2B"),f:I=>{const o={};
  for(const u of["1","2"]){const a=bin(I,[u+"A",u+"B"]);for(let k=0;k<4;k++)o[`~${u}Y${k}`]=!I[`~${u}G`]&&a===k?0:1}return o}});
def("74239",{i:L("~1G,1A,1B,~2G,2A,2B"),f:I=>{const o={};
  for(const u of["1","2"]){const a=bin(I,[u+"A",u+"B"]);for(let k=0;k<4;k++)o[`${u}Y${k}`]=!I[`~${u}G`]&&a===k?1:0}return o}});
def("74154",{i:L("A,B,C,D,~G1,~G2"),f:I=>{const en=!I["~G1"]&&!I["~G2"],a=bin(I,L("A,B,C,D")),o={};
  for(let k=0;k<16;k++)o["~"+k]=en&&a===k?0:1;return o}});
def("74155",{i:L("A,B,~1G,1C,~2G,~2C"),f:I=>{const a=bin(I,L("A,B")),e1=!I["~1G"]&&I["1C"],e2=!I["~2G"]&&!I["~2C"],o={};
  for(let k=0;k<4;k++){o["~1Y"+k]=e1&&a===k?0:1;o["~2Y"+k]=e2&&a===k?0:1}return o}});
def("74156",{i:L("A,B,~1G,1C,~2G,~2C"),f:(...a)=>SIM["74155"].f(...a)});
def("7442",{i:L("A,B,C,D"),f:I=>{const a=bin(I,L("A,B,C,D")),o={};for(let k=0;k<10;k++)o["~"+k]=a===k?0:1;return o}});
def("4028",{i:L("A,B,C,D"),f:I=>{const a=bin(I,L("A,B,C,D")),o={};for(let k=0;k<10;k++)o["Q"+k]=a===k?1:0;return o}});
def("74148",{i:L("~0,~1,~2,~3,~4,~5,~6,~7,~EI"),f:I=>{
  if(I["~EI"])return {"~A0":1,"~A1":1,"~A2":1,"~GS":1,"~EO":1};
  let h=-1;for(let k=7;k>=0;k--)if(!I["~"+k]){h=k;break}
  if(h<0)return {"~A0":1,"~A1":1,"~A2":1,"~GS":1,"~EO":0};
  return put({"~GS":0,"~EO":1},L("~A0,~A1,~A2"),~h&7)}});
def("74147",{i:L("~I1,~I2,~I3,~I4,~I5,~I6,~I7,~I8,~I9"),f:I=>{
  let h=0;for(let k=9;k>=1;k--)if(!I["~I"+k]){h=k;break}
  return put({},L("~Y0,~Y1,~Y2,~Y3"),~h&15)}});
def("74151",{i:L("A,B,C,~G,D0,D1,D2,D3,D4,D5,D6,D7"),f:I=>{const y=I["~G"]?0:I["D"+bin(I,L("A,B,C"))];return {Y:y,"~W":y?0:1}}});
def("74153",{i:L("A,B,~1G,1C0,1C1,1C2,1C3,~2G,2C0,2C1,2C2,2C3"),f:I=>{const a=bin(I,L("A,B"));
  return {"1Y":I["~1G"]?0:I["1C"+a],"2Y":I["~2G"]?0:I["2C"+a]}}});
def("74157",{i:L("S,~G,1A,1B,2A,2B,3A,3B,4A,4B"),f:I=>{const o={};
  for(let k=1;k<=4;k++)o[k+"Y"]=I["~G"]?0:I[k+(I.S?"B":"A")];return o}});
def("74158",{i:L("S,~G,1A,1B,2A,2B,3A,3B,4A,4B"),f:I=>{const o={};
  for(let k=1;k<=4;k++)o[k+"Y"]=I["~G"]?1:I[k+(I.S?"B":"A")]?0:1;return o}});
def("74237",{i:L("A0,A1,A2,LE,OE0,~OE1"),f:(I,S)=>{if(!I.LE||S.a===undefined)S.a=bin(I,L("A0,A1,A2"));
  const en=I.OE0&&!I["~OE1"],o={};for(let k=0;k<8;k++)o["Y"+k]=en&&S.a===k?1:0;return o}});
def("74137",{i:L("A0,A1,A2,LE,OE0,~OE1"),f:(I,S)=>{if(!I.LE||S.a===undefined)S.a=bin(I,L("A0,A1,A2"));
  const en=I.OE0&&!I["~OE1"],o={};for(let k=0;k<8;k++)o["~Y"+k]=en&&S.a===k?0:1;return o}});
def("74238",{i:L("A0,A1,A2,~G0,~G1,G2"),f:I=>{const en=I.G2&&!I["~G0"]&&!I["~G1"],a=bin(I,L("A0,A1,A2")),o={};
  for(let k=0;k<8;k++)o["Y"+k]=en&&a===k?1:0;return o}});
def("74251",{i:L("A,B,C,~OE,D0,D1,D2,D3,D4,D5,D6,D7"),f:I=>{if(I["~OE"])return {Y:"z","~W":"z"};
  const y=I["D"+bin(I,L("A,B,C"))]?1:0;return {Y:y,"~W":y^1}}});
def("74253",{i:L("A,B,~1OE,1C0,1C1,1C2,1C3,~2OE,2C0,2C1,2C2,2C3"),f:I=>{const a=bin(I,L("A,B"));
  return {"1Y":I["~1OE"]?"z":I["1C"+a]?1:0,"2Y":I["~2OE"]?"z":I["2C"+a]?1:0}}});
def("74257 74258",{i:L("S,~G,1A,1B,2A,2B,3A,3B,4A,4B"),f:(I,S,R,F,id)=>{const o={},n=id==="74258";
  for(let k=1;k<=4;k++){const v=I[k+(I.S?"B":"A")]?1:0;o[k+"Y"]=I["~G"]?"z":n?v^1:v}return o}});
def("74150",{i:["A","B","C","D","~G",...[...Array(16).keys()].map(k=>"E"+k)],f:I=>({"~W":I["~G"]?1:I["E"+bin(I,L("A,B,C,D"))]?0:1})});
def("74352",{i:L("A,B,~1G,1C0,1C1,1C2,1C3,~2G,2C0,2C1,2C2,2C3"),f:I=>{const a=bin(I,L("A,B"));
  return {"1Y":I["~1G"]?1:I["1C"+a]?0:1,"2Y":I["~2G"]?1:I["2C"+a]?0:1}}});
def("74353",{i:L("A,B,~1OE,1C0,1C1,1C2,1C3,~2OE,2C0,2C1,2C2,2C3"),f:I=>{const a=bin(I,L("A,B"));
  return {"1Y":I["~1OE"]?"z":I["1C"+a]?0:1,"2Y":I["~2OE"]?"z":I["2C"+a]?0:1}}});
// 74298: fallende Flanke; 74398/74399: steigende Flanke; WS = 0 → Wort 1, WS = 1 → Wort 2
def("74298 74398 74399",{i:L("WS,CLK,A1,A2,B1,B2,C1,C2,D1,D2"),f:(I,S,R,F,id)=>{const o={},e=id==="74298"?F("CLK"):R("CLK");S.q=S.q||[];
  [..."ABCD"].forEach((x,k)=>{if(e)S.q[k]=I[x+(I.WS?"2":"1")]?1:0;const v=S.q[k]||0;o["Q"+x]=v;if(id==="74398")o["~Q"+x]=v^1});return o}});
function seg(o,names,v,on,blank,tab=SEG){for(let k=0;k<7;k++){const lit=!blank&&v<tab.length&&(tab[v]>>k)&1;o[names[k]]=lit?on:on^1}return o}
// 7446–7449 (TI SDLS111): 6 ohne a, 9 ohne d, 10–14 eigene Zeichen, 15 dunkel
const SEG47=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7c,0x07,0x7f,0x67,0x58,0x4c,0x62,0x69,0x78,0x00];
def("7447 7448",{i:L("A,B,C,D,~LT,~RBI"),f:(I,S,Re,F,id)=>{const v=bin(I,L("A,B,C,D")),lo=id==="7447";
  const names=(lo?"~a,~b,~c,~d,~e,~f,~g":"a,b,c,d,e,f,g").split(",");
  if(!I["~LT"])return seg({"~BI/RBO":1},names,8,lo?0:1,false,SEG47);
  const bl=!I["~RBI"]&&v===0;return seg({"~BI/RBO":bl?0:1},names,v,lo?0:1,bl,SEG47)}});
def("4511",{i:L("A,B,C,D,LE,~LT,~BL"),f:(I,S)=>{if(!I.LE)S.v=bin(I,L("A,B,C,D"));const v=S.v||0,n=L("a,b,c,d,e,f,g");
  // CD4511B: 6 ohne Segment a, 9 ohne Segment d (wie 7447), 10–15 dunkel
  if(!I["~LT"])return seg({},n,8,1,false,SEG47);return seg({},n,v,1,!I["~BL"]||v>9,SEG47)}});

// 7451: UND-ODER-Invertierer; „@t..“ = UND-Terme der Innenschaltung (DRAW["7451"])
def("7451",{i:L("1A,1B,1C,1D,1E,1F,2A,2B,2C,2D"),f:I=>{const t11=+(I["1A"]&&I["1B"]&&I["1C"]),t12=+(I["1D"]&&I["1E"]&&I["1F"]),t21=+(I["2A"]&&I["2B"]),t22=+(I["2C"]&&I["2D"]);
  return {"1Y":t11||t12?0:1,"2Y":t21||t22?0:1,"@t11":t11,"@t12":t12,"@t21":t21,"@t22":t22}}});
// 74367/74368: 4 + 2 Tri-State-Treiber, Freigabe low-aktiv
def("74367 74368",{i:L("~1OE,1A1,1A2,1A3,1A4,~2OE,2A1,2A2"),f:(I,S,R,F,id)=>{const o={},n=id==="74368";
  for(const[g,k]of[[1,4],[2,2]])for(let j=1;j<=k;j++)o[`${g}Y${j}`]=I[`~${g}OE`]?"z":(n?+!I[`${g}A${j}`]:I[`${g}A${j}`]);return o}});
// 74241: 2 × 4 Tri-State-Treiber, 1OE low-aktiv, 2OE high-aktiv
def("74241",{i:L("~1OE,1A1,1A2,1A3,1A4,2OE,2A1,2A2,2A3,2A4"),f:I=>{const o={};
  for(let k=1;k<=4;k++){o["1Y"+k]=I["~1OE"]?"z":I["1A"+k];o["2Y"+k]=I["2OE"]?I["2A"+k]:"z"}return o}});
// 74240/74244 (TI SN74LS240/244 SDLS144D): je Gruppe 4 Treiber, ~1G/~2G low = aktiv, sonst hochohmig (74240 invertierend)
def("74240 74244",{i:L("~1G,~2G,1A1,1A2,1A3,1A4,2A1,2A2,2A3,2A4"),f:(I,S,R,F,id)=>{const o={};
  for(const g of [1,2])for(let k=1;k<=4;k++){const a=I[g+"A"+k];o[g+"Y"+k]=I["~"+g+"G"]?"z":(id==="74240"?+!a:a)}return o}});
// 74540/74541: 8 Treiber, aktiv nur bei OE1 = OE2 = 0 (74540 invertierend)
def("74540 74541",{i:L("~OE1,~OE2,A1,A2,A3,A4,A5,A6,A7,A8"),f:(I,S,R,F,id)=>{const o={},en=!I["~OE1"]&&!I["~OE2"];
  for(let k=1;k<=8;k++)o["Y"+k]=en?(id==="74540"?+!I["A"+k]:I["A"+k]):"z";return o}});
// 74245/74645: nicht invertierender Transceiver, nur Richtung A → B simuliert (DIR = 0: B ist Eingang, hier hochohmig gezeigt)
def("74245 74645 74641",{i:L("DIR,~OE,A1,A2,A3,A4,A5,A6,A7,A8"),f:I=>{const o={};
  for(let k=1;k<=8;k++)o["B"+k]=!I["~OE"]&&I.DIR?I["A"+k]:"z";return o}});
// 74640: invertierender Transceiver, nur Richtung A → B simuliert (DIR = 0: B ist Eingang, hier hochohmig gezeigt)
def("74640",{i:L("DIR,~OE,A1,A2,A3,A4,A5,A6,A7,A8"),f:I=>{const o={};
  for(let k=1;k<=8;k++)o["B"+k]=!I["~OE"]&&I.DIR?(I["A"+k]?0:1):"z";return o}});
// 74366: 6 invertierende Treiber, Freigabe nur bei G1 = G2 = 0
def("74366",{i:L("~G1,~G2,A1,A2,A3,A4,A5,A6"),f:I=>{const o={},en=!I["~G1"]&&!I["~G2"];
  for(let k=1;k<=6;k++)o["Y"+k]=en?+!I["A"+k]:"z";return o}});
// 74242/74243: 4-Bit-Transceiver, nur Richtung A → B simuliert (GAB = 0)
def("74242 74243",{i:L("~GAB,GBA,A1,A2,A3,A4"),f:(I,S,R,F,id)=>{const o={},n=id==="74242";
  for(let k=1;k<=4;k++)o["B"+k]=I["~GAB"]?"z":(n?+!I["A"+k]:I["A"+k]);return o}});
// 74623: Freigabe A → B high-aktiv (OEAB), B → A low-aktiv (OEBA); nur A → B simuliert
def("74623",{i:L("OEAB,~OEBA,A1,A2,A3,A4,A5,A6,A7,A8"),f:I=>{const o={};
  for(let k=1;k<=8;k++)o["B"+k]=I.OEAB?I["A"+k]:"z";return o}});
// 74643: A → B invertierend, B → A nicht invertierend; nur A → B simuliert
def("74643",{i:L("DIR,~OE,A0,A1,A2,A3,A4,A5,A6,A7"),f:I=>{const o={};
  for(let k=0;k<8;k++)o["B"+k]=!I["~OE"]&&I.DIR?+!I["A"+k]:"z";return o}});
// 74543: Latches A → B (CEAB = 0 und LEAB = 0: durchlässig), B aktiv bei CEAB = 0 und OEAB = 0; nur A → B simuliert
def("74543",{i:L("~CEAB,~LEAB,~OEAB,~CEBA,~LEBA,~OEBA,A1,A2,A3,A4,A5,A6,A7,A8"),f:(I,S)=>{const o={};S.a=S.a||[0,0,0,0,0,0,0,0];
  for(let k=1;k<=8;k++){if(!I["~CEAB"]&&!I["~LEAB"])S.a[k-1]=I["A"+k];o["B"+k]=!I["~CEAB"]&&!I["~OEAB"]?S.a[k-1]:"z"}return o}});
// 74646/74651: Transceiver mit Registern; CLKAB ↑ speichert A, SAB wählt direkt/gespeichert; nur A → B simuliert
def("74646",{i:L("CLKAB,SAB,DIR,~OE,SBA,CLKBA,A1,A2,A3,A4,A5,A6,A7,A8"),f:(I,S,R)=>{const o={};S.a=S.a||[0,0,0,0,0,0,0,0];
  const c=R("CLKAB");for(let k=1;k<=8;k++){if(c)S.a[k-1]=I["A"+k];o["B"+k]=!I["~OE"]&&I.DIR?(I.SAB?S.a[k-1]:I["A"+k]):"z"}return o}});
def("74651",{i:L("CLKAB,SAB,OEAB,~OEBA,SBA,CLKBA,A1,A2,A3,A4,A5,A6,A7,A8"),f:(I,S,R)=>{const o={};S.a=S.a||[0,0,0,0,0,0,0,0];
  const c=R("CLKAB");for(let k=1;k<=8;k++){if(c)S.a[k-1]=I["A"+k];o["B"+k]=I.OEAB?+!(I.SAB?S.a[k-1]:I["A"+k]):"z"}return o}});
// 74181: Gatterebene nach dem TI-Logikbild, Pegel direkt an den Pins (Lesart „active-high data“: Cn = L heißt Übertrag)
def("74181",{i:L("~A0,~A1,~A2,~A3,~B0,~B1,~B2,~B3,S0,S1,S2,S3,M,Cn"),f:I=>{const o={};let c=I.Cn?0:1,F=1,gg=0,pp=1;
  for(let k=0;k<4;k++){const a=I["~A"+k],b=I["~B"+k],P=+!(a||(b&&I.S0)||(!b&&I.S1)),G=+!((a&&!b&&I.S2)||(a&&b&&I.S3));
    const kk=!I.M&&!c,f=+!((P^G)^kk);o["~F"+k]=f;F&=f;
    const gen=!G,prop=!P;gg=gen||(prop&&gg);pp=pp&&prop;c=+(gen||(prop&&c))}
  o["A=B"]=F;o["~P"]=+!pp;o["~G"]=+!gg;o["Cn+4"]=+!c;return o}});
// ── Rechnen und Vergleichen
def("7483 74283",{i:L("A1,A2,A3,A4,B1,B2,B3,B4,C0"),f:I=>{const s=bin(I,L("A1,A2,A3,A4"))+bin(I,L("B1,B2,B3,B4"))+I.C0;
  return put({C4:s>>4&1},L("Σ1,Σ2,Σ3,Σ4"),s)}});
def("74183",{i:L("1A,1B,1Cn,2A,2B,2Cn"),f:I=>{const o={};
  for(const u of["1","2"]){const s=(I[u+"A"]?1:0)+(I[u+"B"]?1:0)+(I[u+"Cn"]?1:0);o[u+"Σ"]=s&1;o[u+"Cn+1"]=s>>1}return o}});
// 74583: BCD-Summe; über 9 → −10 und Dezimalübertrag
def("74583",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,Cn"),f:I=>{let s=bin(I,L("A0,A1,A2,A3"))+bin(I,L("B0,B1,B2,B3"))+(I.Cn?1:0),c=0;
  if(s>9){s-=10;c=1}return put({"Cn+4":c},L("S0,S1,S2,S3"),s)}});
def("7485",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,A<Bin,A=Bin,A>Bin"),f:I=>{const a=bin(I,L("A0,A1,A2,A3")),b=bin(I,L("B0,B1,B2,B3"));
  if(a>b)return {"A>Bout":1,"A=Bout":0,"A<Bout":0};if(a<b)return {"A>Bout":0,"A=Bout":0,"A<Bout":1};
  if(I["A=Bin"])return {"A>Bout":0,"A=Bout":1,"A<Bout":0};
  return {"A>Bout":I["A<Bin"]?0:1,"A=Bout":0,"A<Bout":I["A>Bin"]?0:1}}});
def("74182",{i:L("~G0,~P0,~G1,~P1,~G2,~P2,~G3,~P3,Cn"),f:I=>{const g=[0,1,2,3].map(k=>!I["~G"+k]),p=[0,1,2,3].map(k=>!I["~P"+k]);
  const x=g[0]||p[0]&&!!I.Cn,y=g[1]||p[1]&&x,z=g[2]||p[2]&&y,G=g[3]||p[3]&&(g[2]||p[2]&&(g[1]||p[1]&&g[0]));
  return {"Cn+x":+x,"Cn+y":+y,"Cn+z":+z,"~G":G?0:1,"~P":p.every(Boolean)?0:1}}});
// 74381: 8 Funktionen (S2 S1 S0); G/P low-aktiv, je Bit Generate g und Propagate p laut Wahrheitstabelle (74F381)
def("74381",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,S0,S1,S2,Cn"),f:I=>{const a=bin(I,L("A0,A1,A2,A3")),b=bin(I,L("B0,B1,B2,B3")),s=bin(I,L("S0,S1,S2")),c=I.Cn?1:0;
  const F=[0,(b+(~a&15)+c)&15,(a+(~b&15)+c)&15,(a+b+c)&15,a^b,a|b,a&b,15][s];
  const x=[0,~a&15,a,a,a,0,0,0][s],y=[0,b,~b&15,b,b,0,0,0][s];
  let g=x&y,p=x|y;if(s===0){g=15;p=15}else if(s===5||s===7){g=0;p=a&b}else if(s===6){g=~b&15;p=(a|~b)&15}
  let G=0;for(let k=3,pp=1;k>=0;k--){if(pp&&(g>>k&1))G=1;pp=pp&&(p>>k&1)}
  return put({"~G":G?0:1,"~P":p===15?0:1},L("F0,F1,F2,F3"),F)}});
def("74682",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]),f:I=>{const p=bin(I,L("P0,P1,P2,P3,P4,P5,P6,P7")),q=bin(I,L("Q0,Q1,Q2,Q3,Q4,Q5,Q6,Q7"));
  return {"~P=Q":p===q?0:1,"~P>Q":p>q?0:1}}});
def("74688",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]).concat("~G"),f:I=>{let eq=1;for(let k=0;k<8;k++)if(I["P"+k]!==I["Q"+k])eq=0;
  return {"~P=Q":!I["~G"]&&eq?0:1}}});
def("74520",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]).concat("~G"),f:(...a)=>SIM["74688"].f(...a)});
def("74684",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]),f:(...a)=>SIM["74682"].f(...a)});
def("74521",{i:[..."01234567"].flatMap(k=>["P"+k,"Q"+k]).concat("~G"),f:(...a)=>SIM["74688"].f(...a)});
def("74280",{i:L("A,B,C,D,E,F,G,H,I"),f:I=>{const n=L("A,B,C,D,E,F,G,H,I").filter(k=>I[k]).length;return {"ΣEVEN":n%2?0:1,"ΣODD":n%2}}});
// 74180: EVEN/ODD als Kaskadeneingänge (TI SDLS071, Funktionstabelle)
def("74180",{i:L("A,B,C,D,E,F,G,H,EVEN,ODD"),f:I=>{const od=L("A,B,C,D,E,F,G,H").filter(k=>I[k]).length%2,ev=od^1;
  return {"ΣEVEN":I.ODD&&ev||I.EVEN&&od?0:1,"ΣODD":I.EVEN&&ev||I.ODD&&od?0:1}}});

// ── Analogschalter (als Digitalsignal betrachtet: Y → Z, wenn E = 1)
// 4051–4053 (TI CD4051B/52B/53B, Table 7-1): INH high = alle Kanäle aus; nur Richtung Kanal → gemeinsamer Anschluss simuliert
def("4051",{i:L("VDD,A,B,C,INH,0,1,2,3,4,5,6,7"),f:I=>({COM:I.INH?"z":I[String(I.A+2*I.B+4*I.C)]})});
// 4042 (TI CD4042B SCHS040D): CL = CLOCK XNOR POLARITY; CL = 1 → Q folgt D, sonst gespeichert
def("4042",{i:L("D1,CLOCK,POLARITY,D2,D3,D4"),f:(I,S)=>{const o={},cl=(I.CLOCK?1:0)===(I.POLARITY?1:0);
  for(const u of["1","2","3","4"]){if(cl)S[u]=I["D"+u]?1:0;ffOut(o,"Q"+u,"~Q"+u,S[u]||0)}return o}});
// 4021 (TI CD4021B SCHS024C): P/S = 1 lädt PI-1…PI-8 asynchron, P/S = 0 schiebt mit steigender Flanke (Stufe 1 ← SERIAL IN)
def("4021",{i:L("PI-8,PI-4,PI-3,PI-2,PI-1,P/S,CLOCK,SERIAL IN,PI-5,PI-6,PI-7"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  if(I["P/S"])S.r=[1,2,3,4,5,6,7,8].map(k=>I["PI-"+k]?1:0);else if(Re("CLOCK"))S.r=[I["SERIAL IN"]?1:0,...S.r.slice(0,7)];
  return {Q6:S.r[5],Q7:S.r[6],Q8:S.r[7]}}});
// 4503 (TI CD4503B SCHS068C): DIS A sperrt Puffer 1–4, DIS B Puffer 5–6 (high = hochohmig)
def("4503",{i:L("DIS A,D1,D2,D3,D4,D5,D6,DIS B"),f:I=>{const o={};
  for(let k=1;k<=6;k++)o["Q"+k]=I[k<=4?"DIS A":"DIS B"]?"z":(I["D"+k]?1:0);return o}});
// 4585 (TI CD4585B SCHS091B, Wahrheitstabelle + Logikbild Fig. 4): A<B = (A<B) + (A=B)·A<Bin, A=B = (A=B)·A=Bin,
// A>B = A>Bin · nicht A<B · nicht A=B (Ausgänge); einzeln: A<Bin = 0, A=Bin = A>Bin = 1
def("4585",{i:L("B2,A2,A>Bin,A<Bin,A=Bin,A1,B1,A0,B0,B3,A3"),f:I=>{const a=bin(I,L("A0,A1,A2,A3")),b=bin(I,L("B0,B1,B2,B3"));
  const lt=a<b||a===b&&!!I["A<Bin"],eq=a===b&&!!I["A=Bin"],gt=!!I["A>Bin"]&&!lt&&!eq;
  return {"A<Bout":+lt,"A=Bout":+eq,"A>Bout":+gt}}});
def("4510 4516",{i:L("CLK,U/~D,RST,PE,~CI,P1,P2,P3,P4"),f:(I,S,Re,F,id)=>{S.c=S.c||0;const m=id==="4510"?10:16;
  if(I.RST)S.c=0;else if(I.PE)S.c=bin(I,L("P1,P2,P3,P4"))%m;else if(Re("CLK")&&!I["~CI"])S.c=(S.c+(I["U/~D"]?1:m-1))%m;
  const tc=I["U/~D"]?S.c===m-1:S.c===0;return put({"~CO":tc&&!I["~CI"]?0:1},L("Q1,Q2,Q3,Q4"),S.c)}});
def("4555",{i:L("~1E,1A,1B,~2E,2A,2B"),f:I=>{const o={};
  for(const u of["1","2"]){const a=bin(I,[u+"A",u+"B"]);for(let k=0;k<4;k++)o[`${u}Q${k}`]=!I[`~${u}E`]&&a===k?1:0}return o}});
def("4512",{i:L("A,B,C,INH,DIS,D0,D1,D2,D3,D4,D5,D6,D7"),f:I=>({OUT:I.DIS?"z":I.INH?0:I["D"+bin(I,L("A,B,C"))]?1:0})});
def("74HC4066",{i:L("VCC,1Y,1E,2Y,2E,3Y,3E,4Y,4E"),f:I=>{const o={};for(let k=1;k<=4;k++)o[k+"Z"]=I[k+"E"]?I[k+"Y"]:"z";return o}});
def("74HC4051",{i:L("VCC,S0,S1,S2,~E,A0,A1,A2,A3,A4,A5,A6,A7"),f:I=>({COM:I["~E"]?"z":I["A"+(I.S0+2*I.S1+4*I.S2)]})});
def("74HC4067",{i:L("VCC,S0,S1,S2,S3,~E,I0,I1,I2,I3,I4,I5,I6,I7,I8,I9,I10,I11,I12,I13,I14,I15"),f:I=>({COM:I["~E"]?"z":I["I"+(I.S0+2*I.S1+4*I.S2+8*I.S3)]})});
// CD4097: zwei 8-Kanal-Multiplexer, Kanal n = A + 2B + 4C, INHIBIT = 1 trennt beide
def("4097",{i:L("VDD,A,B,C,INHIBIT,X0,X1,X2,X3,X4,X5,X6,X7,Y0,Y1,Y2,Y3,Y4,Y5,Y6,Y7"),f:I=>{const n=I.A+2*I.B+4*I.C;return I.INHIBIT?{X:"z",Y:"z"}:{X:I["X"+n],Y:I["Y"+n]}}});
def("4052",{i:L("VDD,A,B,INH,X0,X1,X2,X3,Y0,Y1,Y2,Y3"),f:I=>{const n=I.A+2*I.B;return I.INH?{X:"z",Y:"z"}:{X:I["X"+n],Y:I["Y"+n]}}});
def("4053",{i:L("VDD,A,B,C,INH,ax,ay,bx,by,cx,cy"),f:I=>{const o={};for(const [s,k] of [["A","a"],["B","b"],["C","c"]])o[k]=I.INH?"z":I[k+(I[s]?"y":"x")];return o}});
// LM393 (TI SLCS005AH): Komparator, Open-Collector-Ausgang mit Pull-up angenommen: high, wenn IN+ > IN−
// Ausgang in Volt: high = V+ (über Pull-up), low = 0,11 V (VOL typ. bei 4 mA)
def("LM393",{i:["V+","1IN+","1IN−","2IN+","2IN−"],f:I=>{const o={};for(const u of ["1","2"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.11;return o}});
// LM358 (TI SLOS068AB) ohne Gegenkopplung (Leerlauf): Ausgang = Verstärkung × (IN+ − IN−), begrenzt auf 0 … V+ − 1,4 V
// Operationsverstärker ohne Gegenkopplung (Leerlauf): Ausgang = A · (IN+ − IN−), begrenzt auf die Aussteuerung lt. Datenblatt
// u = Verstärker-Präfixe, lo/hi(V−, V+) = Aussteuergrenzen, dual = symmetrische Versorgung mit Regler für V−
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const opOL=(u,A,lo,hi,dual)=>({i:["V+",...(dual?["V−"]:[]),...u.flatMap(x=>[x+"IN+",x+"IN−"])],f:I=>{const o={},vp=I["V+"],vm=dual?I["V−"]:0;
  for(const x of u)o[x+"OUT"]=clamp(A*(I[x+"IN+"]-I[x+"IN−"]),lo(vm,vp),hi(vm,vp));return o}});
SIM["741"]=opOL([""],2e5,m=>m+1,(m,p)=>p-1,true);              // ST UA741: ±14 V bei ±15 V, 10 kΩ; AVD 200 V/mV
SIM["LM324"]=opOL(["1","2","3","4"],1e5,()=>0.005,(m,p)=>p-1.5);  // TI SLOS066AE: VOL 5 mV, VOH ≥ VCC − 1,5 V; 100 V/mV
SIM["TL072"]=opOL(["1","2"],2e5,m=>m+1.5,(m,p)=>p-1.5,true);   // TI SLOS080W: ±13,5 V bei ±15 V, 10 kΩ; 200 V/mV
SIM["TL074"]=opOL(["1","2","3","4"],2e5,m=>m+1.5,(m,p)=>p-1.5,true);
SIM["NE5532"]=opOL(["1","2"],1e5,m=>m+1.5,(m,p)=>p-1.5,true);  // onsemi NE5532/D: ±13,5 V bei ±15 V, 2 kΩ; TI 100 V/mV
// MCP6002 (Microchip DS20001733L): Leerlauf, AOL typ. 112 dB (≈ 4·10⁵), Ausgang VSS + 25 mV … VDD − 25 mV (VDD = 5,5 V, RL = 10 kΩ)
def("MCP6002",{i:["VDD","VINA+","VINA−","VINB+","VINB−"],f:I=>{const o={};
  for(const u of ["A","B"])o["VOUT"+u]=clamp(4e5*(I[`VIN${u}+`]-I[`VIN${u}−`]),0.025,I.VDD-0.025);return o}});
// LM331 (TI SNOSBI2C, Bild 14): fOUT = (VIN / 2,09 V) · (RS / RL) · 1/(Rt·Ct); IREF hält 1,90 V, i = 1,90 V / RS
def("LM331",{i:["VS","COMPIN","RS","RL","Rt","Ct"],f:I=>({IREF:1.9,I:1.9/I.RS*1e3,f:I.COMPIN/2.09*(I.RS/I.RL)/(I.Rt*I.Ct)})});
// XR-2206 (Exar Rev. 1.03, S. 10–12): f = 1/(R·C), R1 an Pin 7 aktiv bei FSKI ≥ 2 V (oder offen), R2 an Pin 8 bei FSKI ≤ 1 V (dazwischen bleibt die Wahl);
// Sinus-Amplitude ≈ 60 mV Spitze je kΩ von R3 (Pin 3)
def("XR2206",{i:["VCC","FSKI","R1","R2","C","R3"],f:(I,S)=>{if(I.FSKI>=2)S.r=1;else if(I.FSKI<=1)S.r=2;else if(!S.r)S.r=1;
  return {f:1/((S.r===1?I.R1:I.R2)*I.C),A:0.06*I.R3/1e3}}});
// ICL7660 (Renesas FN3072 Rev.7.00): VOUT = −V+ im Leerlauf, Ausgangswiderstand ROUT typ. 55 Ω (V+ = 5 V) → VOUT = −V+ · RL/(RL + 55 Ω)
def("ICL7660",{i:["V+","RL"],f:I=>({VOUT:-I["V+"]*I.RL/(I.RL+55)})});
// LM35 (TI SNIS159H): VOUT = 10 mV/°C · T (Grundschaltung mit positiver Versorgung, 2–150 °C; darunter 0 V angenommen)
def("LM35",{i:["+VS","T"],f:I=>({VOUT:Math.max(0,0.01*I.T)})});
// LM386 (TI SNAS545D): Verstärkung 20 (GAIN offen), Ausgang ruht bei VS/2; Aussteuerung ≈ VS − 2 V Spitze-Spitze (Näherung aus Fig. 6-3)
def("LM386",{i:["VS","IN+","IN−"],f:I=>{const h=I.VS/2,s=(I.VS-2)/2;return {VOUT:clamp(h+20*(I["IN+"]-I["IN−"]),h-s,h+s)}}});
// LM339 (TI SLCS006Z): Open Collector (Pull-up angenommen): high = V+, low = VOL typ. 0,15 V
def("LM339",{i:["V+","1IN+","1IN−","2IN+","2IN−","3IN+","3IN−","4IN+","4IN−"],f:I=>{const o={};
  for(const u of ["1","2","3","4"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.15;return o}});
// LM311 (TI SLCS007K): Emitter (Pin 1) an Masse, Pull-up am Kollektor angenommen: high = V+, low = VOL typ. 0,23 V
def("LM311",{i:["V+","V−","IN+","IN−"],f:I=>({OUT:I["IN+"]>I["IN−"]?I["V+"]:0.23})});
// 555/556 (TI NE555 SLFS022K, Table 6-1): RESET vor TRIG vor THRES; Schwellen CTRL = ⅔ VCC (offen) und CTRL/2;
// OUT high ≈ VCC − 1,7 V (VOH typ. bei −100 mA), low 0,1 V; DIS leitet (0,15 V) bei OUT low
const t555=(I,S,u)=>{const c=2/3*I.VCC,o={};if(!I[`~${u}RESET`])S[u]=0;else if(I[u+"TRIG"]<c/2)S[u]=1;else if(I[u+"THR"]>c)S[u]=0;
  o[u+"OUT"]=S[u]?I.VCC-1.7:0.1;o[u+"DIS"]=S[u]?"z":0.15;o[u+"CTRL"]=c;return o};
// 555-Beschaltung (TI SLFS022K S. 11–12): astabil f ≈ 1,44/((RA + 2RB)·C), tH ≈ 0,693(RA + RB)C, tL ≈ 0,693·RB·C,
// Tastgrad (RA + RB)/(RA + 2RB); monostabil tw ≈ 1,1·RA·C
def("555",{i:["VCC","TRIG","THR","~RESET","RA","RB","C"],f:(I,S)=>({...t555(I,S,""),f:1.44/((I.RA+2*I.RB)*I.C),D:(I.RA+I.RB)/(I.RA+2*I.RB)*100,
  tH:0.693*(I.RA+I.RB)*I.C,tL:0.693*I.RB*I.C,tw:1.1*I.RA*I.C})});
// 4047 (TI CD4047B SCHS044C): astabil Q/Q̄ f = 1/(4,40·R·C), OSC OUT doppelte Frequenz; monostabil tM = 2,48·R·C
def("4047",{i:["Rt","Ct"],f:I=>({fQ:1/(4.4*I.Rt*I.Ct),fO:2/(4.4*I.Rt*I.Ct),tM:2.48*I.Rt*I.Ct})});
// NE567/LM567 (TI SNOSBQ4F): f0 ≈ 1/(1,1·R1·C1); Bandbreite bis 200 mV eff. 1070·√(Vi/(f0·C2)) % (C2 in µF), max. 14 %,
// darüber Tabelle 9-2 nach f0·C2; Ausgang low (eingerastet), wenn fin im Fenster und Vi ≥ 25 mV eff.
const BW567=[[62,2],[16,4],[7.3,6],[4.1,8],[2.6,10],[1.8,12],[1.3,14]];
def("NE567",{i:["V+","R1","C1","C2","FIN","VI"],f:I=>{const f0=1/(1.1*I.R1*I.C1),c2=I.C2*1e6,vi=I.VI/1000;
  const bw=vi<=0.2?Math.min(14,1070*Math.sqrt(vi/(f0*c2))):(BW567.find(([x])=>f0*c2/1000>=x)||[0,14])[1];
  const lock=I.VI>=25&&Math.abs(I.FIN-100)<=bw/2;return {f0,FI:f0*I.FIN/100,BW:bw,OUTPUT:lock?0:1}}});
def("556",{i:["VCC","1TRIG","1THR","~1RESET","2TRIG","2THR","~2RESET"],f:(I,S)=>({...t555(I,S,"1"),...t555(I,S,"2")})});
// ICM7555 (Renesas FN2867 Rev.10.01, Truth Table S. 4): RESET vor TRIGGER vor THRESHOLD; Schwellen CTRL = ⅔ VDD (offen) und CTRL/2;
// OUT high = VDD − (0,85 − 0,03·VDD) V (VOH typ. 4,3 V bei 5 V, 14,6 V bei 15 V, 0,8 mA), low 0,2 V; DIS (n-MOS) 0,2 V bei OUT low.
// Astabil (EQ. 2, 3) f = 1,44/((RA + 2RB)·C), D = (RA + RB)/(RA + 2RB), daraus tH = D/f, tL = (1 − D)/f; monostabil tw = 1,1·RA·C
def("ICM7555",{i:["VDD","~TRIG","THR","~RESET","RA","RB","C"],f:(I,S)=>{const c=2/3*I.VDD;
  if(!I["~RESET"])S.q=0;else if(I["~TRIG"]<c/2)S.q=1;else if(I.THR>c)S.q=0;
  const f=1.44/((I.RA+2*I.RB)*I.C),D=(I.RA+I.RB)/(I.RA+2*I.RB);
  return {OUT:S.q?I.VDD-Math.max(0.3,0.85-0.03*I.VDD):0.2,DIS:S.q?"z":0.2,CTRL:c,f,D:D*100,tH:D/f,tL:(1-D)/f,tw:1.1*I.RA*I.C}}});
// LM3914 (TI SNVS761B): 10 × 1 kΩ zwischen RHI und RLO, Stufe k aktiv bei SIG > RLO + k·(RHI − RLO)/10;
// MODE high (an V+) = Balken, sonst Punkt (nur höchste aktive Stufe); LED-Ausgang zieht Strom = low; REF OUT 1,25 V über REF ADJ (an Masse)
// LM3915 (TI SNVS740C): Schwellen im Abstand von 3 dB, LED k bei (RHI − RLO)·10^(3(k − 10)/20) über RLO (LED 1: −27 dB)
def("LM3915",{i:["V+","SIG","RLO","RHI","MODE"],f:I=>{const o={"REF OUT":1.25};let top=0;
  for(let k=1;k<=10;k++)if(I.SIG>I.RLO+(I.RHI-I.RLO)*Math.pow(10,3*(k-10)/20))top=k;
  for(let k=1;k<=10;k++)o["LED"+k]=(I.MODE?k<=top:k===top)?0:1;return o}});
// IR2110 (Infineon PD60147 rev. V, Bild 1): HO folgt HIN, LO folgt LIN; SD = 1 zieht beide auf low. Abschaltung flankengesteuert:
// nach SD bleibt ein Ausgang low bis zur nächsten steigenden Flanke seines Eingangs
def("IR2110",{i:["HIN","SD","LIN"],f:(I,S,R)=>{const o={};
  for(const [u,a,q] of [["h","HIN","HO"],["l","LIN","LO"]]){if(I.SD)S[u]=1;else if(R(a))S[u]=0;o[q]=I[a]&&!I.SD&&!S[u]?1:0}return o}});
def("LM3914",{i:["V+","SIG","RLO","RHI","MODE"],f:I=>{const o={"REF OUT":1.25};let top=0;
  for(let k=1;k<=10;k++)if(I.SIG>I.RLO+k*(I.RHI-I.RLO)/10)top=k;
  for(let k=1;k<=10;k++)o["LED"+k]=(I.MODE?k<=top:k===top)?0:1;return o}});
// Optokoppler: Eingang = LED-Strom IF (mA); PC817 (Sharp OP18002EN) IC = CTR · IF (CTR 50–400 %), 4N35 (Vishay 81181) CTR min. 100 %; IC höchstens 50 mA
def("PC817",{i:["A","CTR"],f:I=>({C:Math.min(50,I.CTR/100*I.A)})});
def("4N35",{i:["A"],f:I=>({C:Math.min(50,I.A)})});
// 6N137 (Vishay 84732): Ausgang low (0,2 V) bei IF ≥ ITH (typ. 2,4 mA) und VE ≥ 2 V; sonst high über Pull-up an VCC
def("6N137",{i:["VCC","A","VE"],f:I=>({VO:I.A>=2.4&&I.VE>=2?0.2:I.VCC,"@L":I.A>=2.4?1:0})});
// 6N138 (Broadcom AV02-1359EN): IO = CTR · IF (CTR min. 300 %, typ. 1600 % bei IF = 1,6 mA), IO höchstens 60 mA;
// VO = VCC − IO · RL, nicht unter VOL 0,1 V typ. (Sättigung); LED aus → VO = VCC über den Pull-up
def("6N138",{i:["VCC","A","CTR","RL"],f:I=>{const io=Math.min(60,I.CTR/100*I.A);return {VO:Math.max(0.1,I.VCC-io*I.RL/1000)}}});
// MAX485 (Maxim 19-0122): DE = 1 → A = DI, B = ¬DI; DE = 0 → A/B hochohmig (Buspegel per Klick);
// ~RE = 0 → RO = 1 bei A > B, 0 bei A < B (A = B: unbestimmt, letzter Wert bleibt), ~RE = 1 → RO hochohmig
def("MAX485",{i:L("DI,DE,~RE,A,B"),f:(I,S)=>{const o={};let a=I.A,b=I.B;
  if(I.DE){a=I.DI;b=+!I.DI;o.A=a;o.B=b}
  if(a!==b)S.ro=a?1:0;o.RO=I["~RE"]?"z":(S.ro??1);return o}});
// TJA1050 (Philips/NXP 2003 Oct 22, Table 1): TXD = 0 und S = 0 → dominant (CANH high, CANL low, RXD low);
// sonst rezessiv (beide auf 0,5 VCC über 25 kΩ, hier „z“), RXD high
def("TJA1050",{i:L("TXD,S"),f:I=>{const dom=!I.TXD&&!I.S;return dom?{CANH:1,CANL:0,RXD:0}:{CANH:"z",CANL:"z",RXD:1}}});
// MCP4725 (Microchip DS22039D, Gl. 5-1): VOUT = VREF · Dn / 4096 mit VREF = VDD; Regler D in % von 4096, auf 12 Bit gerundet (0…4095)
def("MCP4725",{i:["VDD","D"],f:I=>({VOUT:I.VDD*Math.min(4095,Math.round(I.D/100*4096))/4096})});
def("LM358",{i:["V+","1IN+","1IN−","2IN+","2IN−"],f:I=>{const o={},top=I["V+"]-1.4;
  for(const u of ["1","2"])o[u+"OUT"]=Math.max(0,Math.min(top,1e5*(I[u+"IN+"]-I[u+"IN−"])));return o}});
def("4016 4066",{i:L("VDD,1Y,1E,2Y,2E,3Y,3E,4Y,4E"),f:I=>{const o={};for(let k=1;k<=4;k++)o[k+"Z"]=I[k+"E"]?I[k+"Y"]:"z";return o}});

// ── Ergänzung 74/40-Reihe (Dezember 2026)
// 4044 (TI CD4044B SCHS041D, Wahrheitstabelle): ~S = 0 setzt, ~R = 0 setzt zurück, beide 0 → Reset gewinnt; EN = 0 → hochohmig
def("4044",{i:L("~S1,~R1,EN,~R2,~S2,~S3,~R3,~R4,~S4"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){S[u]=S[u]||0;if(!I["~R"+u])S[u]=0;else if(!I["~S"+u])S[u]=1;o["Q"+u]=I.EN?S[u]:"z"}return o}});
// 4078 (TI CD4078B SCHS059C): K = ODER, J = NOR aller acht Eingänge
def("4078",{i:L("A,B,C,D,E,F,G,H"),f:I=>{const k=L("A,B,C,D,E,F,G,H").some(n=>I[n])?1:0;return {K:k,J:k?0:1}}});
// 4014 (TI CD4014B SCHS024C): steigende Flanke – P/S = 1 lädt PI-1…PI-8, P/S = 0 schiebt (Stufe 1 ← SERIAL IN)
def("4014",{i:L("PI-8,PI-4,PI-3,PI-2,PI-1,P/S,CLOCK,SERIAL IN,PI-5,PI-6,PI-7"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];
  if(Re("CLOCK"))S.r=I["P/S"]?[1,2,3,4,5,6,7,8].map(k=>I["PI-"+k]?1:0):[I["SERIAL IN"]?1:0,...S.r.slice(0,7)];
  return {Q6:S.r[5],Q7:S.r[6],Q8:S.r[7]}}});
// 4024 (TI CD4024B): 7 Stufen, fallende Flanke
SIM["4024"]=ripple(7,"CLK",[1,2,3,4,5,6,7]);
// 4520 (TI CD4520B): wie 4518, binär 0–15
def("4520",{i:L("1CLK,1EN,1RST,2CLK,2EN,2RST"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I[u+"RST"])S[u]=0;else if((Re(u+"CLK")&&I[u+"EN"])||(F(u+"EN")&&!I[u+"CLK"]))S[u]=(S[u]+1)%16;
    put(o,[u+"Q1",u+"Q2",u+"Q3",u+"Q4"],S[u])}return o}});
// 4536 (TI CD4536B, onsemi MC14536B): fallende Flanke an IN1; SET: Ausgang 1 bis zur ersten Flanke, danach Zählen ab der zweiten;
// DECODE OUT = gewählte Stufe (Monoflop aus, MONO IN an VSS); Stufe N = 9 + DCBA bzw. 1 + DCBA mit 8-BYPASS
def("4536",{i:L("IN1,SET,RESET,8-BYPASS,CLOCK INHIBIT,OSC INHIBIT,A,B,C,D"),f:(I,S,Re,F)=>{S.c=S.c||0;
  const n=bin(I,L("A,B,C,D"))+(I["8-BYPASS"]?1:9);
  if(I.RESET){S.c=0;S.l=0}else if(I.SET){S.c=0;S.l=1}
  else if(F("IN1")&&!I["CLOCK INHIBIT"]&&!I["OSC INHIBIT"]){if(S.l)S.l=0;else S.c=(S.c+1)%16777216}
  return {"DECODE OUT":S.l?1:(S.c>>(n-1))&1}}});
// 4541 (TI CD4541B): steigende Flanke an RS (externer Takt), N = 13/10/8/16 (BA = 00/01/10/11);
// MODE = 1: Ausgang = Stufe N (f/2^N), MODE = 0: Ausgang kippt nach 2^(N−1) Takten einmal und bleibt; Q/Q̄ SELECT invertiert
def("4541",{i:L("RS,MASTER RESET,A,B,MODE,Q/~Q SELECT"),f:(I,S,Re)=>{S.c=S.c||0;
  const n=[13,10,8,16][(I.A?2:0)+(I.B?1:0)];
  if(I["MASTER RESET"]){S.c=0;S.l=0}else if(Re("RS"))S.c=(S.c+1)%65536;
  const q=(S.c>>(n-1))&1;if(I.MODE)S.l=0;else if(q)S.l=1;
  return {OUTPUT:(I.MODE?q:S.l)^(I["Q/~Q SELECT"]?1:0)}}});
// 4514/4515 (TI CD4514B/CD4515B SCHS074A): STROBE = 1 Latches transparent, INHIBIT = 1 alle Ausgänge 0 (4514) bzw. 1 (4515)
def("4514 4515",{i:L("DATA 1,DATA 2,DATA 3,DATA 4,STROBE,INHIBIT"),f:(I,S,Re,Fe,id)=>{if(I.STROBE)S.v=bin(I,L("DATA 1,DATA 2,DATA 3,DATA 4"));
  const v=S.v||0,lo=id==="4515",o={};for(let k=0;k<16;k++){const on=!I.INHIBIT&&v===k;o[(lo?"~S":"S")+k]=lo?(on?0:1):(on?1:0)}return o}});
// 4543 (TI CD4543B SCHS086D): LD = 1 transparent, BI = 1 oder Code 10–15 dunkel, PH = 1 kehrt alle Segmente um; 6 mit a, 9 mit d
def("4543",{i:L("A,B,C,D,LD,BI,PH"),f:(I,S)=>{if(I.LD)S.v=bin(I,L("A,B,C,D"));const v=S.v||0;
  const o=seg({},L("a,b,c,d,e,f,g"),v,1,!!I.BI||v>9);if(I.PH)for(const k in o)o[k]^=1;return o}});
// 4056 (TI CD4056B SCHS048C): STROBE = 1 transparent; Codes 10–15 = L, H, P, A, –, dunkel; DF IN = 1 kehrt die Segmente um
const SEG56=[...SEG,0x38,0x76,0x73,0x77,0x40,0x00];
def("4056",{i:L("2⁰,2¹,2²,2³,STROBE,DF IN"),f:(I,S)=>{if(I.STROBE)S.v=bin(I,L("2⁰,2¹,2²,2³"));
  const o=seg({},L("a,b,c,d,e,f,g"),S.v||0,1,false,SEG56);if(I["DF IN"])for(const k in o)o[k]^=1;return o}});
// 4517 (TI CD4517B SCHS075): steigende Flanke schiebt; WE = 1: Q16/Q32/Q48 sind Eingänge der Stufen 17/33/49, alle Abgriffe hochohmig
def("4517",{i:L("DA,CLA,WEA,Q16A,Q32A,Q48A,DB,CLB,WEB,Q16B,Q32B,Q48B"),f:(I,S,Re)=>{const o={};
  for(const u of["A","B"]){const r=S[u]=S[u]||Array(64).fill(0),we=!!I["WE"+u];
    if(Re("CL"+u)){const n=[I["D"+u]?1:0,...r.slice(0,63)];if(we){n[16]=I["Q16"+u]===1?1:0;n[32]=I["Q32"+u]===1?1:0;n[48]=I["Q48"+u]===1?1:0}S[u]=n}
    const q=S[u];if(!we){o["Q16"+u]=q[15];o["Q32"+u]=q[31];o["Q48"+u]=q[47];o["Q64"+u]=q[63]}
    else if(S["w"+u]!==true)for(const t of["16","32","48","64"])o["Q"+t+u]="z";S["w"+u]=we}return o}});
// 4067 (TI CD4067B SCHS052D): INHIBIT high = alle Kanäle aus; nur Richtung Kanal → COM simuliert
def("4067",{i:L("VDD,A,B,C,D,INHIBIT,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15"),f:I=>({COM:I.INHIBIT?"z":I[String(I.A+2*I.B+4*I.C+8*I.D)]})});
// 74145 (TI SDLS061): wie 7442, Ausgänge Open Collector (1 = aus); 10–15 alle aus
def("74145",{i:L("A,B,C,D"),f:I=>{const a=bin(I,L("A,B,C,D")),o={};for(let k=0;k<10;k++)o["~"+k]=a===k?0:1;return o}});
// 74247 (TI SDLS083): wie 7447, aber 6 mit Segment a und 9 mit Segment d
const SEG247=SEG47.map((v,k)=>k===6?0x7d:k===9?0x6f:v);
def("74247",{i:L("A,B,C,D,~LT,~RBI"),f:I=>{const v=bin(I,L("A,B,C,D")),names=L("~a,~b,~c,~d,~e,~f,~g");
  if(!I["~LT"])return seg({"~BI/RBO":1},names,8,0,false,SEG247);
  const bl=!I["~RBI"]&&v===0;return seg({"~BI/RBO":bl?0:1},names,v,0,bl,SEG247)}});
// 74365: sechs nicht invertierende Treiber, aktiv nur mit G1 = G2 = 0
def("74365",{i:L("~G1,~G2,A1,A2,A3,A4,A5,A6"),f:I=>{const o={},en=!I["~G1"]&&!I["~G2"];
  for(let k=1;k<=6;k++)o["Y"+k]=en?+!!I["A"+k]:"z";return o}});
// 74596 (TI SCASE44): wie 74595, QA–QH Open Drain (1 = aus, Pull-up angenommen), QH' Gegentakt
def("74596",{i:L("SER,SRCLK,~SRCLR,RCLK,~OE"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0,0,0,0,0];S.l=S.l||[0,0,0,0,0,0,0,0];
  if(Re("RCLK"))S.l=S.r.slice();
  if(!I["~SRCLR"])S.r.fill(0);else if(Re("SRCLK"))S.r=[I.SER,...S.r.slice(0,7)];
  const o={"QH'":S.r[7]};"ABCDEFGH".split("").forEach((c,k)=>o["Q"+c]=I["~OE"]?"z":S.l[k]);return o}});
// 74HC4020/4024/4040 (TI CD74HC40xx): wie 4020/4040, Takt CP (fallende Flanke), Rücksetzen MR
{const hc=r=>({i:L("CP,MR"),f:(I,S,Re,Fe)=>r.f({CLK:I.CP,RST:I.MR},S,x=>Re(x==="CLK"?"CP":x),x=>Fe(x==="CLK"?"CP":x))});
 SIM["74HC4020"]=hc(SIM["4020"]);SIM["74HC4040"]=hc(SIM["4040"]);SIM["74HC4024"]=hc(ripple(7,"CLK",[1,2,3,4,5,6,7]))}
// 74HC4094 (TI CD74HC4094): wie 4094, Pinnamen DATA/STROBE und Q0–Q7
def("74HC4094",{i:L("DATA,CP,STROBE,OE"),f:(I,S,Re,Fe)=>{const r=SIM["4094"].f({D:I.DATA,CP:I.CP,STR:I.STROBE,OE:I.OE},S,Re,Fe),o={QS1:r.QS1,QS2:r.QS2};
  for(let k=0;k<8;k++)o["Q"+k]=r["QP"+k];return o}});
// 74HC4511 (TI CD74HC4511 Table 7-1): wie 4511; L̅E̅ = low durchlässig, high hält; 6 ohne a, 9 ohne d
def("74HC4511",{i:L("D0,D1,D2,D3,~LE,~LT,~BL"),f:(I,S)=>SIM["4511"].f({A:I.D0,B:I.D1,C:I.D2,D:I.D3,LE:I["~LE"],"~LT":I["~LT"],"~BL":I["~BL"]},S)});
// 74HC4052/4053 (TI SCHS122O, Table 7-2/7-3): E̅ high = alle Kanäle aus; 4053: S0 → A, S1 → B, S2 → C; nur Richtung Kanal → gemeinsamer Anschluss simuliert
def("74HC4052",{i:L("VCC,S0,S1,~E,A0,A1,A2,A3,B0,B1,B2,B3"),f:I=>{const n=I.S0+2*I.S1;return I["~E"]?{AN:"z",BN:"z"}:{AN:I["A"+n],BN:I["B"+n]}}});
def("74HC4053",{i:L("VCC,S0,S1,S2,~E,A0,A1,B0,B1,C0,C1"),f:I=>{const o={};for(const [s,k] of [["S0","A"],["S1","B"],["S2","C"]])o[k+"N"]=I["~E"]?"z":I[k+(I[s]?"1":"0")];return o}});
// 74HC4316 (TI SCHS212E, Table 16-1): Schalter n ein, wenn nS = 1 und E̅ = 0
def("74HC4316",{i:L("VCC,1Y,1S,2Y,2S,3Y,3S,4Y,4S,~E"),f:I=>{const o={};for(let k=1;k<=4;k++)o[k+"Z"]=!I["~E"]&&I[k+"S"]?I[k+"Y"]:"z";return o}});
// 74LVC4245A (TI SCAS375K, Table 7-1): Funktion wie 74245, nur Richtung A → B simuliert
def("74LVC4245A",{i:L("DIR,~OE,A1,A2,A3,A4,A5,A6,A7,A8"),f:(...a)=>SIM["74245"].f(...a)});

// ── Ergänzung 74/40-Reihe, zweite Welle
// 4022 (CD4022B Fig. 3/4): Johnson-Zähler ÷ 8, CO high bei 0–3; ~EN ↓ zählt, wenn CLK high
def("4022",{i:L("CLK,~EN,RST"),f:(I,S,Re,F)=>{S.c=S.c||0;
  if(I.RST)S.c=0;else if(Re("CLK")&&!I["~EN"]||F("~EN")&&I.CLK)S.c=(S.c+1)%8;
  const o={CO:S.c<4?1:0};for(let k=0;k<8;k++)o["Q"+k]=S.c===k?1:0;return o}});
// 4026/4033 (CD4026B/CD4033B Fig. 1–4): Dezimalzähler, Segmente high-aktiv, 6 mit a, 7 ohne f, 9 mit d (SEG)
function cnt10(I,S,Re,F){S.c=S.c||0;if(I.RST)S.c=0;else if(Re("CLK")&&!I["~EN"]||F("~EN")&&I.CLK)S.c=(S.c+1)%10;return S.c}
def("4026",{i:L("CLK,~EN,RST,DEI"),f:(I,S,Re,F)=>{const v=cnt10(I,S,Re,F);
  return seg({CO:v<5?1:0,DEO:I.DEI?1:0,UCS:(SEG[v]>>2)&1},L("a,b,c,d,e,f,g"),v,1,!I.DEI)}});
def("4033",{i:L("CLK,~EN,RST,~RBI,LT"),f:(I,S,Re,F)=>{const v=cnt10(I,S,Re,F),bl=!I["~RBI"]&&v===0,o={CO:v<5?1:0,"~RBO":bl?0:1};
  return I.LT?seg(o,L("a,b,c,d,e,f,g"),8,1,false):seg(o,L("a,b,c,d,e,f,g"),v,1,bl)}});
// 4018 (CD4018B Fig. 1): 5 Stufen, DATA → Stufe 1, PE lädt JAM (asynchron), RST hat Vorrang; Ausgänge invertiert
def("4018",{i:L("CLK,DATA,RST,PE,JAM1,JAM2,JAM3,JAM4,JAM5"),f:(I,S,Re)=>{S.q=S.q||0;
  if(I.RST)S.q=0;else if(I.PE)S.q=bin(I,L("JAM1,JAM2,JAM3,JAM4,JAM5"));else if(Re("CLK"))S.q=((S.q<<1)|(I.DATA?1:0))&31;
  const o={};for(let k=1;k<=5;k++)o["~Q"+k]=(S.q>>(k-1))&1?0:1;return o}});
def("4068",{i:L("A,B,C,D,E,F,G,H"),f:I=>{const k=L("A,B,C,D,E,F,G,H").every(n=>I[n])?1:0;return {K:k,J:k?0:1}}});
// 40174/40175 (TI CD40174B SCHS104C, CD40175B SCHS105C): wie 74174/74175, steigende Flanke, ~CLEAR asynchron
def("40174",{i:L("~CLEAR,CLOCK,D1,D2,D3,D4,D5,D6"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=6;k++){if(!I["~CLEAR"])S.q[k]=0;else if(Re("CLOCK"))S.q[k]=I["D"+k];o["Q"+k]=S.q[k]||0}return o}});
def("40175",{i:L("~CLEAR,CLOCK,D1,D2,D3,D4"),f:(I,S,Re)=>{const o={};S.q=S.q||[];
  for(let k=1;k<=4;k++){if(!I["~CLEAR"])S.q[k]=0;else if(Re("CLOCK"))S.q[k]=I["D"+k];ffOut(o,"Q"+k,"~Q"+k,S.q[k]||0)}return o}});
// 40192/40193 (TI CD40192B SCHS106B): wie 74192/74193; RESET high und ~PE low asynchron, CARRY/BORROW low bei Endstand und Takt low
function updn40(mod){return {i:L("CLOCK UP,CLOCK DOWN,RESET,~PE,J1,J2,J3,J4"),f:(I,S,Re)=>{S.c=S.c||0;
  if(I.RESET)S.c=0;else if(!I["~PE"])S.c=bin(I,L("J1,J2,J3,J4"));
  else if(Re("CLOCK UP")&&I["CLOCK DOWN"])S.c=(S.c+1)%mod;else if(Re("CLOCK DOWN")&&I["CLOCK UP"])S.c=(S.c+mod-1)%mod;
  return put({"~CARRY":S.c===mod-1&&!I["CLOCK UP"]?0:1,"~BORROW":S.c===0&&!I["CLOCK DOWN"]?0:1},L("Q1,Q2,Q3,Q4"),S.c)}}}
SIM["40192"]=updn40(10);SIM["40193"]=updn40(16);
// 4076 (TI CD4076B SCHS058C): wie 74173, aber G1/G2 und M/N heißen „disable“ (high = sperren), RESET high asynchron
def("4076",{i:L("M,N,G1,G2,CLOCK,RESET,D1,D2,D3,D4"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const ld=Re("CLOCK")&&!I.G1&&!I.G2;
  for(let k=1;k<=4;k++){if(I.RESET)S.q[k]=0;else if(ld)S.q[k]=I["D"+k];o["Q"+k]=I.M||I.N?"z":S.q[k]||0}return o}});
// 4035 (TI CD4035B SCHS038C): steigende Flanke; P/S high = parallel laden, low = schieben (erste Stufe J/K̄);
// RESET high asynchron; T/C asynchron: high = wahre, low = invertierte Ausgänge
def("4035",{i:L("~K,J,RESET,CLOCK,P/S,T/C,PI-1,PI-2,PI-3,PI-4"),f:(I,S,Re)=>{S.r=S.r||[0,0,0,0];
  if(I.RESET)S.r=[0,0,0,0];
  else if(Re("CLOCK")){if(I["P/S"])S.r=[1,2,3,4].map(k=>I["PI-"+k]?1:0);
    else{const a=S.r[0],j=I.J,k=!I["~K"];S.r=[j&&k?1-a:j?1:k?0:a,...S.r.slice(0,3)]}}
  const o={};S.r.forEach((v,k)=>o[`Q${k+1}/~Q${k+1}`]=I["T/C"]?v:1-v);return o}});
def("4099",{i:L("A0,A1,A2,DATA,WD,RESET"),f:(I,S)=>{S.q=S.q||[0,0,0,0,0,0,0,0];const a=bin(I,L("A0,A1,A2"));
  if(I.RESET&&I.WD)S.q.fill(0);
  else if(I.RESET){S.q.fill(0);S.q[a]=I.DATA?1:0}
  else if(!I.WD)S.q[a]=I.DATA?1:0;
  return put({},L("Q0,Q1,Q2,Q3,Q4,Q5,Q6,Q7"),S.q.reduce((v,b,k)=>v|b<<k,0))}});
def("4532",{i:L("D0,D1,D2,D3,D4,D5,D6,D7,EI"),f:I=>{
  if(!I.EI)return {Q0:0,Q1:0,Q2:0,GS:0,EO:0};
  let h=-1;for(let k=7;k>=0;k--)if(I["D"+k]){h=k;break}
  if(h<0)return {Q0:0,Q1:0,Q2:0,GS:0,EO:1};
  return put({GS:1,EO:0},L("Q0,Q1,Q2"),h)}});
def("4556",{i:L("~1E,1A,1B,~2E,2A,2B"),f:I=>{const o={};
  for(const u of["1","2"]){const a=bin(I,[u+"A",u+"B"]);for(let k=0;k<4;k++)o[`~${u}Q${k}`]=!I[`~${u}E`]&&a===k?0:1}return o}});
def("4063",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,A<Bin,A=Bin,A>Bin"),f:I=>{const a=bin(I,L("A0,A1,A2,A3")),b=bin(I,L("B0,B1,B2,B3"));
  return {"A<Bout":+(a<b||a===b&&!!I["A<Bin"]),"A=Bout":+(a===b&&!!I["A=Bin"]),"A>Bout":+(a>b||a===b&&!!I["A>Bin"])}}});
// 4008 (Philips HEF4008B Fig. 1/3): S = A + B + CIN, COUT = Übertrag aus Bit 3 (Parallelübertrag)
def("4008",{i:L("A0,A1,A2,A3,B0,B1,B2,B3,CIN"),f:I=>{const s=bin(I,L("A0,A1,A2,A3"))+bin(I,L("B0,B1,B2,B3"))+(I.CIN?1:0);
  return put({COUT:(s>>4)&1},L("S0,S1,S2,S3"),s)}});
// 4019 (TI CD4019B Fig. 1, Truth Table): Dn = An·Ka + Bn·Kb
def("4019",{i:L("Ka,Kb,A1,B1,A2,B2,A3,B3,A4,B4"),f:I=>{const o={};
  for(let n=1;n<=4;n++)o["D"+n]=(I["A"+n]&&I.Ka)||(I["B"+n]&&I.Kb)?1:0;return o}});
// 40103 (TI CD40103B Truth Table): C̅L̅R̅ low → 255 (asynchron), A̅P̅E̅ low → J (asynchron), sonst bei steigender CLK-Flanke:
// S̅P̅E̅ low → J, sonst bei C̅I̅/C̅E̅ low abwärts (0 → 255); C̅O̅/Z̅D̅ low bei Zählerstand 0 und C̅I̅/C̅E̅ low
def("40103",{i:L("CLK,~CLR,~CI/CE,~APE,~SPE,J0,J1,J2,J3,J4,J5,J6,J7"),f:(I,S,Re)=>{if(S.c===undefined)S.c=255;const J=bin(I,L("J0,J1,J2,J3,J4,J5,J6,J7"));
  if(!I["~CLR"])S.c=255;else if(!I["~APE"])S.c=J;else if(Re("CLK")){if(!I["~SPE"])S.c=J;else if(!I["~CI/CE"])S.c=(S.c+255)&255}
  return {"~CO/ZD":S.c===0&&!I["~CI/CE"]?0:1}}});
// 4521 (TI CD4521B Fig. 1): OUT1 = IN1 + RESET, OUT2 = ¬IN2; Zählertakt = IN2·R̅E̅S̅E̅T̅, fallende Flanke an IN2 zählt;
// RC-Oszillator (Fig. 10): f ≈ 1/(2,3·RT·CT), Q24 = f/2^24
def("4521",{i:L("IN1,IN2,RESET,RT,CT"),f:(I,S,Re,F)=>{S.c=S.c||0;
  if(I.RESET)S.c=0;else if(F("IN2"))S.c=(S.c+1)%(1<<24);
  const o={OUT1:I.IN1||I.RESET?1:0,OUT2:I.IN2?0:1},f=I.RESET?0:1/(2.3*I.RT*I.CT);
  for(let k=18;k<=24;k++)o["Q"+k]=(S.c>>(k-1))&1;return {...o,fosc:f,f24:f/16777216}}});
// 40110 (TI CD40110B Truth Table): steigende Flanke an CLK UP/CLK DN zählt bei T̅E̅ low; RESET high → 0;
// LE low: Anzeige folgt dem Zähler, LE high: Anzeige gehalten; Segmente high = an.
// CARRY/BORROW: im Datenblatt kurzer Low-Impuls bei 9 → 0 bzw. 0 → 9; hier low, bis der auslösende Takteingang wieder low wird
def("40110",{i:L("CLK UP,CLK DN,~TE,RESET,LE"),f:(I,S,Re,F)=>{S.c=S.c||0;S.d=S.d||0;
  if(F("CLK UP"))S.cy=0;if(F("CLK DN"))S.bw=0;
  if(I.RESET)S.c=0;else if(!I["~TE"]){if(Re("CLK UP")){S.cy=S.c===9;S.c=(S.c+1)%10}if(Re("CLK DN")){S.bw=S.c===0;S.c=(S.c+9)%10}}
  if(!I.LE)S.d=S.c;return seg({CARRY:S.cy?0:1,BORROW:S.bw?0:1},L("a,b,c,d,e,f,g"),S.d,1,false)}});
// 7425 (TI SN7425 SDLS082): Y = ¬(G·(A+B+C+D))
def("7425",{i:L("1A,1B,1G,1C,1D,2A,2B,2G,2C,2D"),f:I=>{const o={};
  for(const u of["1","2"])o[u+"Y"]=I[u+"G"]&&(I[u+"A"]||I[u+"B"]||I[u+"C"]||I[u+"D"])?0:1;return o}});
// 74279 (TI SN74LS279A SDLS093): S̄ low setzt, R̄ low setzt zurück; beide low → Q = 1 (NAND-Latch)
def("74279",{i:L("~1R,~1S1,~1S2,~2R,~2S,~3R,~3S1,~3S2,~4R,~4S"),f:(I,S)=>{const o={};
  for(const u of["1","2","3","4"]){S[u]=S[u]||0;const s=u==="1"||u==="3"?!I[`~${u}S1`]||!I[`~${u}S2`]:!I[`~${u}S`];
    if(s)S[u]=1;else if(!I[`~${u}R`])S[u]=0;o[u+"Q"]=S[u]}return o}});
// 74293: wie 7493 (TI SDLS097)
def("74293",{i:L("CKA,CKB,R0(1),R0(2)"),f:(...a)=>SIM["7493"].f(...a)});
// 74378 (TI SDLS167): 6 D-Flipflops, Übernahme bei steigender Flanke nur mit G̅ = 0
def("74378",{i:L("~G,CLK,1D,2D,3D,4D,5D,6D"),f:(I,S,Re)=>{const o={};S.q=S.q||[];const ld=Re("CLK")&&!I["~G"];
  for(let k=1;k<=6;k++){if(ld)S.q[k]=I[k+"D"];o[k+"Q"]=S.q[k]||0}return o}});
// 74348 (TI SDLS161 Funktionstabelle): wie 74148, A̅0̅–A̅2̅ hochohmig bei E̅I̅ = 1 oder ohne aktiven Eingang
def("74348",{i:L("~0,~1,~2,~3,~4,~5,~6,~7,~EI"),f:I=>{
  if(I["~EI"])return {"~A0":"z","~A1":"z","~A2":"z","~GS":1,"~EO":1};
  let h=-1;for(let k=7;k>=0;k--)if(!I["~"+k]){h=k;break}
  if(h<0)return {"~A0":"z","~A1":"z","~A2":"z","~GS":1,"~EO":0};
  return put({"~GS":0,"~EO":1},L("~A0,~A1,~A2"),~h&7)}});
// 74HC4017 (TI SCHS200D Truth Table): steigende Flanke an CP bei C̅E̅ = 0 oder fallende Flanke an C̅E̅ bei CP = 1 zählt; TC = 1 bei 0–4
def("74HC4017",{i:L("CP,~CE,MR"),f:(I,S,Re,F)=>{S.c=S.c||0;
  if(I.MR)S.c=0;else if((Re("CP")&&!I["~CE"])||(F("~CE")&&I.CP))S.c=(S.c+1)%10;
  const o={TC:S.c<5?1:0};for(let k=0;k<10;k++)o["Q"+k]=S.c===k?1:0;return o}});
// 74HC4060 (TI SCHS207G Fig. 1): φ̄O = NAND(φI, M̅R̅), φO = φI·M̅R̅; fallende Flanke an φI zählt; f ≈ 1/(2,2·Rx·Cx)
{const r=ripple(14,"φI",[4,5,6,7,8,9,10,12,13,14]);
 SIM["74HC4060"]={i:["φI","MR","Rx","Cx"],f:(I,S,Re,F)=>{const o=r.f({...I,RST:I.MR},S,Re,F),f=I.MR?0:1/(2.2*I.Rx*I.Cx);
  if(I.MR){o["φO"]=0;o["~φO"]=1}return {...o,fosc:f,f14:f/16384}}}}
// 74HC4520 (TI SCHS216D Truth Table): wie 4520, Pinnamen CP/E/MR und Q0–Q3
def("74HC4520",{i:L("1CP,1E,1MR,2CP,2E,2MR"),f:(I,S,Re,F)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||0;
    if(I[u+"MR"])S[u]=0;else if((Re(u+"CP")&&I[u+"E"])||(F(u+"E")&&!I[u+"CP"]))S[u]=(S[u]+1)%16;
    put(o,[u+"Q0",u+"Q1",u+"Q2",u+"Q3"],S[u])}return o}});
// 74HC4015 (TI CD74HC4015 SCHS198C): steigende Flanke schiebt D → Q0 → Q3, MR = 1 löscht
def("74HC4015",{i:L("1CP,1MR,1D,2CP,2MR,2D"),f:(I,S,Re)=>{const o={};
  for(const u of["1","2"]){S[u]=S[u]||[0,0,0,0];
    if(I[u+"MR"])S[u]=[0,0,0,0];else if(Re(u+"CP"))S[u]=[I[u+"D"],...S[u].slice(0,3)];
    S[u].forEach((v,k)=>o[`${u}Q${k}`]=v)}return o}});
// 74HC4016 (TI CD74HC4016 SCHS199C): wie 74HC4066, nE = 1 schließt
def("74HC4016",{i:L("VCC,1Y,1E,2Y,2E,3Y,3E,4Y,4E"),f:I=>{const o={};for(let k=1;k<=4;k++)o[k+"Z"]=I[k+"E"]?I[k+"Y"]:"z";return o}});
// 74HC4514 (TI CD74HC4514 SCHS280C): LE = 1 Latches transparent, ~E = 1 alle Ausgänge 0
def("74HC4514",{i:L("A0,A1,A2,A3,LE,~E"),f:(I,S)=>{if(I.LE)S.v=bin(I,L("A0,A1,A2,A3"));
  const v=S.v||0,o={};for(let k=0;k<16;k++)o["Y"+k]=!I["~E"]&&v===k?1:0;return o}});
// 74HC4543 (TI CD74HC4543 SCHS217B): wie 4543, Eingänge D0–D3
def("74HC4543",{i:L("D0,D1,D2,D3,LD,BI,PH"),f:(I,S)=>SIM["4543"].f({A:I.D0,B:I.D1,C:I.D2,D:I.D3,LD:I.LD,BI:I.BI,PH:I.PH},S)});

// ── Motortreiber (H-Brücken): Ausgänge 1 = oberer Schalter an, 0 = unterer an, "z" = beide aus (Freilauf)
// L298 (ST DS0218, Tab. „Bidirectional DC motor control“): EN = H → OUTn folgt INn (gleiche IN = schneller Stopp), EN = L → alle aus (Auslaufen)
def("L298N",{i:L("IN1,ENA,IN2,IN3,ENB,IN4"),f:I=>({OUT1:I.ENA?I.IN1:"z",OUT2:I.ENA?I.IN2:"z",OUT3:I.ENB?I.IN3:"z",OUT4:I.ENB?I.IN4:"z"})});
// TB6612FNG (Toshiba, „H-SW Control Function“): STBY = L → aus; IN1 = IN2 = H → Kurzschlussbremse (L/L); IN1 = IN2 = L → Stopp (aus);
// sonst PWM = H → OUT1/OUT2 = IN1/IN2 (CW/CCW), PWM = L → Kurzschlussbremse (L/L)
const tb66=(a,b,p,s)=>!s||(!a&&!b)?["z","z"]:a&&b||!p?[0,0]:[a,b];
def("TB6612FNG",{i:L("AIN1,AIN2,PWMA,STBY,BIN1,BIN2,PWMB"),f:I=>{const [a1,a2]=tb66(I.AIN1,I.AIN2,I.PWMA,I.STBY),[b1,b2]=tb66(I.BIN1,I.BIN2,I.PWMB,I.STBY);
  return {AO1:a1,AO2:a2,BO1:b1,BO2:b2}}});
// DRV8833 (TI SLVSAR1E, Tab. 1): 00 → Freilauf (Z/Z), 01 → rückwärts (L/H), 10 → vorwärts (H/L), 11 → Bremse (L/L); ~SLEEP = L → aus.
// ~FAULT (Open Drain) meldet nur Überstrom/Übertemperatur/Unterspannung → in der Simulation nie aktiv ("z")
const drv88=(a,b,s)=>!s||(!a&&!b)?["z","z"]:a&&b?[0,0]:[a,b];
def("DRV8833",{i:L("~SLEEP,AIN1,AIN2,BIN1,BIN2"),f:I=>{const [a1,a2]=drv88(I.AIN1,I.AIN2,I["~SLEEP"]),[b1,b2]=drv88(I.BIN1,I.BIN2,I["~SLEEP"]);
  return {AOUT1:a1,AOUT2:a2,BOUT1:b1,BOUT2:b2,"~FAULT":"z"}}});
// ── Jellybean-Ergänzung: Operationsverstärker, Komparatoren, Referenzen
SIM["TL071"]=opOL([""],2e5,m=>m+1.5,(m,p)=>p-1.5,true);          // ST TL071 (Doc 2296 Rev 3): ±13,5 V bei ±15 V, 10 kΩ; AVD 200 V/mV
SIM["LMV358"]=opOL(["1","2"],5.6e5,()=>0.02,(m,p)=>p-0.02);       // TI SBOS923I: Ausgang 20 mV an die Schienen (10 kΩ); AOL 115 dB
SIM["RC4558"]=opOL(["1","2"],8e5,m=>m+0.9,(m,p)=>p-0.9,true);     // TI SLOS073H: ±14,1 V bei ±15 V, 10 kΩ; AVD 118 dB ≈ 800 V/mV
SIM["OP07"]=opOL([""],4e5,m=>m+2,(m,p)=>p-2,true);                // TI SLOS099H: ±13 V bei ±15 V, 10 kΩ; AOL 400 V/mV
// REF01 (ADI Rev. L): VOUT 10,000 V ab VIN = 12 V, darunter VIN − 2 V (Dropout 2 V); TEMP ≈ 580 mV bei 25 °C, +1,96 mV/°C
def("REF01",{i:["VIN","T"],f:I=>({VOUT:Math.max(0,Math.min(10,I.VIN-2)),TEMP:I.VIN>=4?0.58+0.00196*(I.T-25):0})});
// LM4040-N 2,5 V (TI SNOS633N): über RS aus V+ gespeist; unter 2,5 V sperrt sie (VR = V+, IR ≈ 0), darüber VR = 2,5 V + IR · 0,3 Ω (ZR typ.)
def("LM4040",{i:["V+","RS"],f:I=>{if(I["V+"]<=2.5)return {CATHODE:Math.max(0,I["V+"]),IR:0};
  const ir=(I["V+"]-2.5)/(I.RS+0.3);return {CATHODE:2.5+ir*0.3,IR:ir*1000}}});
// LM336-2.5 (TI SLVS063E): Querregler 2,49 V, ZR 0,2 Ω typ.; LM385-2.5 (TI SLVS023L): 2,5 V, ab 20 µA, ZR ≤ 1 Ω (hier 0,6 Ω)
def("LM336-2.5",{i:["V+","RS"],f:I=>{if(I["V+"]<=2.49)return {CATHODE:Math.max(0,I["V+"]),IR:0};const ir=(I["V+"]-2.49)/(I.RS+0.2);return {CATHODE:2.49+ir*0.2,IR:ir*1000}}});
def("LM385-2.5",{i:["V+","RS"],f:I=>{if(I["V+"]<=2.5)return {CATHODE:Math.max(0,I["V+"]),IR:0};const ir=(I["V+"]-2.5)/(I.RS+0.6);return {CATHODE:2.5+ir*0.6,IR:ir*1000}}});
// REF02 (TI SBVS003B): VOUT 5,000 V ab VIN = 8 V, darunter VIN − 3 V; TEMP 630 mV bei 25 °C, +2,1 mV/°C
def("REF02",{i:["VIN","T"],f:I=>({VOUT:Math.max(0,Math.min(5,I.VIN-3)),TEMP:I.VIN>=4?0.63+0.0021*(I.T-25):0})});
// LM4041-N ADJ (TI SNOS641I): VO = VREF · (1 + R1/R2) + IFB · R1, VREF = 1,240 V − 1,55 mV/V · (VO − 1,240 V) (Gl. 3, 1,233 V bei 5 V), IFB 60 nA;
// liegt V+ unter dem Sollwert, sperrt die Referenz (VKA ≈ V+)
def("LM4041",{i:["V+","R1","R2"],f:I=>{const k=1+I.R1/I.R2,s=k*1.24*1.00155/(1+0.00155*k)+60e-9*I.R1,v=Math.min(s,I["V+"]);
  return {CATHODE:v,FB:s>I["V+"]?v*I.R2/(I.R1+I.R2):1.24-0.00155*(s-1.24)}}});
// LM2903 (TI SLCS005AH): wie LM393, Open Collector (Pull-up angenommen), VOL typ. 0,15 V bei 4 mA
def("LM2903",{i:["V+","1IN+","1IN−","2IN+","2IN−"],f:I=>{const o={};for(const u of ["1","2"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.15;return o}});
// LM2901 (TI SLCS006Z): wie LM339, VOL typ. 0,15 V bei 4 mA
def("LM2901",{i:["V+","1IN+","1IN−","2IN+","2IN−","3IN+","3IN−","4IN+","4IN−"],f:I=>{const o={};
  for(const u of ["1","2","3","4"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.15;return o}});
// LMV331/LMV393/LMV339 (TI SLCS136V): Open Collector (Pull-up angenommen), VSAT typ. 0,15 V
def("LMV331",{i:["V+","IN+","IN−"],f:I=>({OUT:I["IN+"]>I["IN−"]?I["V+"]:0.15})});
def("LMV393",{i:["V+","1IN+","1IN−","2IN+","2IN−"],f:I=>{const o={};for(const u of ["1","2"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.15;return o}});
def("LMV339",{i:["V+","1IN+","1IN−","2IN+","2IN−","3IN+","3IN−","4IN+","4IN−"],f:I=>{const o={};
  for(const u of ["1","2","3","4"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.15;return o}});
// TS391 (ST DS1551): Open Collector (Pull-up angenommen), VOL typ. 0,25 V bei 4 mA; V− an Masse
def("TS391",{i:["V+","IN+","IN−"],f:I=>({OUT:I["IN+"]>I["IN−"]?I["V+"]:0.25})});
// TS3021 (ST DS4807): Gegentaktausgang, bei 5 V/4 mA VOH typ. V+ − 0,16 V, VOL typ. 0,13 V; V− an Masse
def("TS3021",{i:["V+","IN+","IN−"],f:I=>({OUT:I["IN+"]>I["IN−"]?I["V+"]-0.16:0.13})});
// TSM102 (ST, 2004): Komparatoren 1/4 Open Collector (VOL typ. 0,25 V), OPV 2/3 ohne Gegenkopplung
// (AVD 100 V/mV, VOL 0,1 V, VOH ≈ V+ − 2 V); Referenz nicht simuliert; V− an Masse
def("TSM102",{i:["V+","1IN+","1IN−","2IN+","2IN−","3IN+","3IN−","4IN+","4IN−"],f:I=>{const o={};
  for(const u of ["1","4"])o[u+"OUT"]=I[u+"IN+"]>I[u+"IN−"]?I["V+"]:0.25;
  for(const u of ["2","3"])o[u+"OUT"]=clamp(1e5*(I[u+"IN+"]-I[u+"IN−"]),0.1,I["V+"]-2);return o}});

// ── Pegelwandler (Abschnitt 4) und Spannungsregler (Abschnitt 7)
// Pegelwandler mit Spannungen: Eingänge als Logikpegel, Ausgänge in Volt bezogen auf die Versorgung der Ausgangsseite
// TXS0108E (TI SCES642L, VCCA 1,4–3,6 V, VCCB 1,65–5,5 V, VCCA ≤ VCCB) / TXB0108 (TI SCES643L, VCCA 1,2–3,6 V):
// richtungsunabhängig, nur Richtung A → B simuliert: B = A · VCCB; OE = 0: alle Anschlüsse hochohmig
def("TXS0108E TXB0108",{i:L("VCCA,VCCB,OE,A1,A2,A3,A4,A5,A6,A7,A8"),init:{OE:1},f:I=>{const o={};
  for(let k=1;k<=8;k++)o["B"+k]=I.OE?(I["A"+k]?I.VCCB:0):"z";return o}});
// PCA9306 (TI SCPS113O): VREF1 1,2 V bis VREF2 − 0,6 V; VREF2 stellt sich auf VREF1 + Vth (≈ 0,6 V) ein (über 200 kΩ an der
// Pull-up-Spannung der Seite 2); EN = 1: Low wird durchgereicht, High liefert der Pull-up der Seite 2; EN = 0: getrennt (Pull-up → High);
// nur Richtung 1 → 2 simuliert
def("PCA9306",{i:L("VREF1,VPU2,EN,SCL1,SDA1"),init:{EN:1,SCL1:1,SDA1:1},f:I=>({VREF2:Math.min(I.VPU2,I.VREF1+0.6),SCL2:I.EN&&!I.SCL1?0:I.VPU2,SDA2:I.EN&&!I.SDA1?0:I.VPU2})});
// 74LVC245A (TI SCAS218X): VCC 1,65–3,6 V, Eingänge bis 5,5 V (VA = High-Pegel der Quelle); nur Richtung A → B: B = A · VCC;
// ~OE = 1 oder DIR = 0 (B → A): B hochohmig bzw. Eingang
def("74LVC245A",{i:L("VCC,VA,DIR,~OE,A1,A2,A3,A4,A5,A6,A7,A8"),init:{DIR:1,"~OE":0},f:I=>{const o={};
  for(let k=1;k<=8;k++)o["B"+k]=!I["~OE"]&&I.DIR?(I["A"+k]?I.VCC:0):"z";return o}});
// RS-232-Treiber: Sender invertierend, Ausgang typ. ±7 V (MAX232, TI SLLS047, RL = 3 kΩ) bzw. ±5,4 V (MAX3232, TI SLLS410, RL = 3 kΩ);
// Empfänger invertierend mit Hysterese: Eingang über VIT+ → Ausgang low, unter VIT− → high (MAX232 typ. 1,7/1,2 V bei 5 V;
// MAX3232 typ. 1,5/1,2 V bei 3,3 V und 1,8/1,5 V bei 5 V), High = VCC
const rs232=(I,S,tin,tout,rin,rout,vo,up,dn)=>{const o={};
  tin.forEach((k,j)=>o[tout[j]]=I[k]?-vo:vo);
  rin.forEach((k,j)=>{const v=I[k];if(v>up)S[k]=0;else if(v<dn)S[k]=1;else if(S[k]==null)S[k]=1;o[rout[j]]=S[k]?I.VCC:0});return o};
def("MAX232",{i:["VCC","R1IN","R2IN","T1IN","T2IN"],f:(I,S)=>rs232(I,S,["T1IN","T2IN"],["T1OUT","T2OUT"],["R1IN","R2IN"],["R1OUT","R2OUT"],7,1.7,1.2)});
def("MAX3232",{i:["VCC","RIN1","RIN2","DIN1","DIN2"],f:(I,S)=>{const h=I.VCC>4.2;return rs232(I,S,["DIN1","DIN2"],["DOUT1","DOUT2"],["RIN1","RIN2"],["ROUT1","ROUT2"],5.4,h?1.8:1.5,h?1.5:1.2)}});
// LM7805 (TI SNOSBT0L, 6.6): VO 5 V typ.; Dropout 2 V typ. (TJ = 25 °C, IO = 1 A) → unter VIN = 7 V folgt VOUT ≈ VIN − 2 V
def("7805",{i:["INPUT"],f:I=>({OUTPUT:I.INPUT>=7?5:Math.max(0,I.INPUT-2)})});
// LM317 (TI SLVS044Z, Gl. 2): VOUT = 1,25 V·(1 + R2/R1) + IADJ·R2, IADJ typ. 50 µA; Dropout ≈ 2 V (Bild 6-18, IO = 1 A, 25 °C);
// ADJUST = VOUT − 1,25 V (in Regelung), sonst Teiler VOUT·R2/(R1 + R2)
def("LM317",{i:["INPUT","R1","R2"],f:I=>{const v=Math.max(0,Math.min(1.25*(1+I.R2/I.R1)+50e-6*I.R2,I.INPUT-2));
  return {OUTPUT:v,ADJUST:Math.max(0,v-Math.min(1.25,v*I.R1/(I.R1+I.R2)))}}});
// AMS1117-3.3 (AMS DS1117): VOUT 3,3 V; Dropout 1,1 V typ. (max. 1,3 V) bei IOUT = 0,8 A → unter VIN = 4,4 V folgt VOUT ≈ VIN − 1,1 V
def("AMS1117",{i:["VIN"],f:I=>({VOUT:I.VIN>=4.4?3.3:Math.max(0,I.VIN-1.1)})});
// LM2596-ADJ (TI SNVS124G): VOUT = 1,23 V·(1 + R2/R1) (Gl. 5); höchstens VIN − VSAT (VSAT 1,16 V typ. bei 3 A, Tastgrad bis 100 %);
// ~ON/OFF über ≈ 1,3 V schaltet ab (Tabelle 6-1); Tastgrad ≈ (VOUT + VD)/(VIN − VSAT + VD), VD = 0,5 V (Gl. 8); FEEDBACK = VOUT·R1/(R1 + R2)
def("LM2596",{i:["VIN","~ON/OFF","R1","R2"],f:I=>{if(I["~ON/OFF"]>1.3)return {VOUT:0,FEEDBACK:0,D:0};
  const v=Math.max(0,Math.min(1.23*(1+I.R2/I.R1),I.VIN-1.16));
  return {VOUT:v,FEEDBACK:v*I.R1/(I.R1+I.R2),D:Math.min(100,(v+0.5)/(I.VIN-1.16+0.5)*100)}}});
// TL431 (onsemi TL431/D, Kennwerte S. 2–3): VKA = Vref·(1 + R1/R2) + Iref·R1, Vref 2,495 V, Iref 1,8 µA typ.; VKA bis 36 V;
// Speisung über Vorwiderstand aus V+: liegt V+ unter dem Sollwert, sperrt der TL431 (VKA ≈ V+, Teilerstrom vernachlässigt)
// LM78L05 (TI SNVS754O, 5.6): VO 5 V typ.; VIN(MIN) für Regelung 6,7 V typ. (ΔVO = 2 %) → darunter VOUT ≈ VIN − 1,7 V
def("78L05",{i:["INPUT"],f:I=>({OUTPUT:I.INPUT>=6.7?5:Math.max(0,I.INPUT-1.7)})});
// MC7905 (onsemi MC7900/D, Kennwerte MC7905): VO −5 V typ.; Dropout VI − VO typ. 1,3 V (IO = 1 A, 25 °C) → über VIN = −6,3 V folgt VOUT ≈ VIN + 1,3 V
def("7905",{i:["INPUT"],f:I=>({OUTPUT:I.INPUT<=-6.3?-5:Math.min(0,I.INPUT+1.3)})});
// LM337 (TI SLVS047L, Gl. 1 und 7.5): VOUT = −1,25 V·(1 + R2/R1) − IADJ·R2, IADJ typ. 65 µA; |VI − VO| mindestens 2,5 V (Empf. Betriebsbedingungen);
// ADJUST = VOUT + 1,25 V (in Regelung), sonst Teiler VOUT·R2/(R1 + R2)
def("LM337",{i:["INPUT","R1","R2"],f:I=>{const v=-Math.max(0,Math.min(1.25*(1+I.R2/I.R1)+65e-6*I.R2,-I.INPUT-2.5));
  return {OUTPUT:v,ADJUST:Math.min(0,v+Math.min(1.25,-v*I.R1/(I.R1+I.R2)))}}});
// MC34063A als Abwärtswandler (TI SLLS636N, Bild 11 und 9.2.3.2): VOUT = 1,25 V·(1 + R2/R1); ton/toff = (VOUT + VF)/(VIN − Vsat − VOUT)
// → Tastgrad D = (VOUT + VF)/(VIN − Vsat + VF), Vsat 1 V typ. (Darlington, 1 A, 7.6), VF 0,4 V (1N5819, Annahme);
// D höchstens Idischg/(Ichg + Idischg) = 220/(35 + 220) ≈ 86 % (7.5, typ.) → sonst VOUT = Dmax·(VIN − Vsat + VF) − VF; CII = VOUT·R1/(R1 + R2)
def("MC34063A",{i:["VCC","R1","R2"],f:I=>{const vs=1,vf=0.4,dm=220/255,vin=I.VCC-vs+vf;
  const v=Math.max(0,Math.min(1.25*(1+I.R2/I.R1),dm*vin-vf));
  return {VOUT:v,CII:v*I.R1/(I.R1+I.R2),D:Math.min(100,(v+vf)/vin*100)}}});
// MCP1700-3302 (Microchip DS20001826E): VOUT 3,3 V; Dropout 178 mV typ. bei 250 mA → darunter VOUT ≈ VIN − 0,178 V
def("MCP1700",{i:["VIN"],f:I=>({VOUT:I.VIN>=3.478?3.3:Math.max(0,I.VIN-0.178)})});
// LM2576-ADJ (TI SNVS107G): VOUT = 1,23 V·(1 + R2/R1); VSAT 1,4 V typ. bei 3 A, Tastgrad bis 98 %; ~ON/OFF über ≈ 1,4 V schaltet ab;
// Tastgrad ≈ (VOUT + VD)/(VIN − VSAT + VD), VD = 0,5 V (Schottky, Annahme); FEEDBACK = VOUT·R1/(R1 + R2)
def("LM2576",{i:["VIN","~ON/OFF","R1","R2"],f:I=>{if(I["~ON/OFF"]>1.4)return {VOUT:0,FEEDBACK:0,D:0};
  const v=Math.max(0,Math.min(1.23*(1+I.R2/I.R1),0.98*(I.VIN-1.4+0.5)-0.5));
  return {VOUT:v,FEEDBACK:v*I.R1/(I.R1+I.R2),D:Math.min(98,(v+0.5)/(I.VIN-1.4+0.5)*100)}}});
// TP4056 (NanJing Top Power, Datenblatt 2022): I = 1200 V/RPROG (höchstens 1 A); unter 2,9 V Vorladen mit VPROG 0,1 V (I/10);
// ab 4,2 V Ladeschluss (Strom unter I/10 → aus); Betrieb nur mit VCC ≥ UVLO 3,7 V und VCC > BAT + 30 mV; VPROG = I·RPROG/1200
def("TP4056",{i:["VCC","BAT","RPROG"],f:I=>{const ok=I.VCC>=3.7&&I.VCC>I.BAT+0.03,ic=Math.min(1000,1.2e6/I.RPROG);
  const i=!ok||I.BAT>=4.2?0:I.BAT<2.9?ic/10:ic;return {I:i,PROG:i*I.RPROG/1.2e6,"~CHRG":ok&&I.BAT<4.2?0:1,"~STDBY":ok&&I.BAT>=4.2?0:1}}});
def("TL431",{i:["V+","R1","R2"],f:I=>{const s=2.495*(1+I.R1/I.R2)+1.8e-6*I.R1,k=Math.min(s,I["V+"]);
  return {CATHODE:k,REF:s>I["V+"]?k*I.R2/(I.R1+I.R2):2.495}}});

// ── Diskrete Halbleiter: Simulation aus den Datenblatt-Kennwerten tr (Beträge, auch bei pnp/pmos)
// Transistor als Schalter: Versorgung über Lastwiderstand RL, Steuerspannung über RB (BJT) bzw. direkt ans Gate (MOSFET);
// BJT: IB = (U − VBE)/RB, IC = min(hFE·IB, (V − VCE(sat))/RL, IC max) · MOSFET: quadratisches Modell (siehe unten) · Dioden: siehe unten
// Diagramm-Hilfe: Achsen, Gitter, Kurven (pts in Datenwerten), Arbeitsgerade und Arbeitspunkt
const plotXY=(el,{xr,yr,xl,yl,curves=[],load=null,pt=null,id="p",drag=null})=>{const [x0,x1]=xr,[y0,y1]=yr,X=v=>40+(v-x0)/(x1-x0||1)*250,Y=v=>200-(v-y0)/(y1-y0||1)*180;
  const T=(de,en)=>`<tspan data-l="de">${de}</tspan><tspan data-l="en">${en}</tspan>`,nf=v=>+v.toPrecision(3),tx=v=>T(String(nf(v)).replace(".",","),String(nf(v)));
  const cid="pc"+id.replace(/\W/g,"");let h=`<defs><clipPath id="${cid}"><rect x="40" y="20" width="250" height="180"/></clipPath></defs>`;
  for(let k=0;k<=4;k++){const u=x0+(x1-x0)*k/4,v=y0+(y1-y0)*k/4;
    h+=`<line class="ld-grid" x1="${X(u)}" y1="20" x2="${X(u)}" y2="200"/><text class="ld-ax" x="${X(u)}" y="213" text-anchor="middle">${tx(u)}</text>`;
    h+=`<line class="ld-grid" x1="40" y1="${Y(v)}" x2="290" y2="${Y(v)}"/><text class="ld-ax" x="34" y="${Y(v)+3}" text-anchor="end">${tx(v)}</text>`}
  if(x0<0&&x1>0)h+=`<line class="ld-grid" x1="${X(0)}" y1="20" x2="${X(0)}" y2="200" style="stroke:var(--mute)"/>`;
  h+=`<text class="ld-ax" x="290" y="227" text-anchor="end">${T(...xl)}</text><text class="ld-ax" x="40" y="12" text-anchor="start">${T(...yl)}</text><g clip-path="url(#${cid})">`;
  const ly=[];for(const c of curves){h+=`<path class="ld-crv ${c.on?"on dcrv":"dcrv"}" ${c.dash?'style="stroke-dasharray:4 3"':""} d="${c.pts.map(([u,v],k)=>(k?"L":"M")+X(u).toFixed(1)+","+Y(v).toFixed(1)).join(" ")}"/>`;
    // Beschriftung am Kurvenende; liegen Kurven übereinander, rücken die Beschriftungen nach unten
    if(c.label){const [u,v]=c.pts[c.pts.length-1];let y=Math.max(28,Y(v)-4);while(ly.some(q=>Math.abs(q-y)<11))y+=12;ly.push(y);h+=`<text class="ld-ax" x="${Math.min(286,X(u))}" y="${y}" text-anchor="end">${T(...c.label)}</text>`}}
  if(load)h+=`<path class="ld-load" d="M${X(load[0][0])},${Y(load[0][1])} L${X(load[1][0])},${Y(load[1][1])}"/>`;
  h+="</g>";if(pt)h+=`<line class="ld-op" x1="${X(pt[0])}" y1="${Y(pt[1])}" x2="${X(pt[0])}" y2="200"/><line class="ld-op" x1="40" y1="${Y(pt[1])}" x2="${X(pt[0])}" y2="${Y(pt[1])}"/><circle class="ld-pt" cx="${X(pt[0])}" cy="${Math.min(200,Math.max(20,Y(pt[1])))}" r="4.5"/>`;
  el.innerHTML=h;if(drag){el.dataset.xk=drag;el._inv=px=>x0+(px-40)/250*(x1-x0)}};   // drag = Eingang, den Ziehen im Diagramm waagrecht verstellt
CHIPS.forEach(c=>{const t=c.tr;if(!t||SIM[c.id])return;const A=Math.abs,lab=(de,en)=>de+"§"+en;
  if(c.sym==="npn"||c.sym==="pnp"){const vmax=A(t.vce),v0=Math.min(12,vmax);
    c.an={VCC:[0,vmax,v0,"V",0,lab("Versorgung","Supply")],U:[0,Math.max(5,v0),0,"V",0,lab("Steuerspannung","Drive voltage")],
      RB:[100,1e6,1e4,"Ω",1,lab("RB (Basis)","RB (base)")],RL:[1,1e5,1e3,"Ω",1,lab("RL (Last)","RL (load)")]};
    const imax=A(t.ic)*1000;c.ao={IB:[0,imax/Math.max(10,t.hfe)*5,"mA",0,lab("IB","IB")],IC:[0,imax,"mA",0,lab("IC","IC")],VCE:[0,vmax,"V",0,lab("UCE","VCE")]};
    // Kennlinie IC(IB, UCE) nach Ebers-Moll (Transportmodell, IB vorgegeben): IC = IB·ρ mit ρ = (x − 1 − 1/βR)/(x/βF + 1/βR),
    // x = exp((UCE − vo − rc·IC)/UT); βF fällt mit dem Strom: βF = bf/(1 + IC/ik) (Hochstrom-Knick), Early-Effekt IC·(1 + UCE/va). Großsignal-Größen tr.sp = {bf, ik, br, rc, va, vo}
    // aus dem Herstellermodell angepasst (tools/spice_check/fit.py); ohne sp: bf = hFE, ik = IC max, βR = 2, vo = 0 (Darlington 0,7 V) und rc so,
    // dass UCE bei IC = IC max/10 und IB = IC/10 gleich UCE(sat) laut Datenblatt ist. Arbeitspunkt = Schnittpunkt mit der Arbeitsgeraden
    // IC = (VCC − UCE)/RL per Bisektion – Punkt und Kurven im Diagramm folgen derselben Funktion
    const UT=0.025852,sp=t.sp||{},icr=A(t.ic),bf=sp.bf||t.hfe,ik=sp.ik||icr,br=sp.br||2,vo=sp.vo??(t.hfe>=500?0.7:0),
      rho=(v,be)=>v/UT>40?be:Math.max(0,(Math.exp(v/UT)-1-1/br)/(Math.exp(v/UT)/be+1/br)),
      rc=sp.rc??Math.max(0,(A(t.vsat||0.2)-vo-UT*Math.log((1+11/br)/(1-10/(bf/1.1))))/(icr/10)),
      va=sp.va||Infinity,icOf=(ib,u)=>{if(ib<=0||u<=0)return 0;const e=1+u/va;let a=0,b=bf*ib*e;for(let k=0;k<44;k++){const m=(a+b)/2;if(ib*rho(u-vo-rc*m,bf/(1+m/ik))*e>m)a=m;else b=m}return (a+b)/2};
    SIM[c.id]={i:["VCC","U","RB","RL"],f:I=>{const ib=Math.max(0,(I.U-A(t.vbe||0.7))/I.RB);
      let a=0,b=Math.max(0,I.VCC);for(let k=0;k<50;k++){const m=(a+b)/2;if(icOf(ib,m)<(I.VCC-m)/I.RL)a=m;else b=m}const u=(a+b)/2,ic=Math.max(0,(I.VCC-u)/I.RL);
      return {IB:ib*1000,IC:ib>0?ic*1000:0,VCE:ib>0?u:I.VCC}},
      // Stromfluss je Anschluss, positiv = in den Transistor hinein (npn: B, C hinein, E heraus; pnp umgekehrt)
      flow:o=>{const s=c.sym==="npn"?1:-1,ib=o.IB||0,ic=o.IC||0;return {B:s*ib,C:s*ic,E:-s*(ib+ic)}},
      // Ausgangskennlinienfeld IC(UCE) für drei Basisströme nach demselben Modell (ohne Early-Effekt),
      // Arbeitsgerade des Lastwiderstands und Arbeitspunkt
      chartTitle:["Ausgangskennlinienfeld IC(UCE)","Output characteristics IC(VCE)"],
      chart:(el,val,out)=>{const ib=(out.IB||0)/1000,icm=A(t.ic),ibn=ib>0?ib:Math.min(icm/t.hfe/2,(val.VCC-0.7)/1e4),xm=Math.max(2,val.VCC*1.1),
        ym=Math.min(icm,Math.max(icOf(ibn*1.6,xm),(out.IC||0)/1000*1.5))*1000,cv=f=>[...Array(61)].map((_,k)=>{const u=xm*(k/60)**1.6;return [u,icOf(ibn*f,u)*1000]});
        plotXY(el,{xr:[0,xm],yr:[0,ym],xl:["UCE in V","VCE in V"],yl:["IC in mA","IC in mA"],id:c.id,
          // gesperrt (IB = 0): Kennlinie IB = 0 (auf der Achse) hervorheben, die Beispielkurven blass – Arbeitspunkt liegt dann bei IC = 0
          curves:[...[0.5,1,1.5].map(f=>({pts:cv(f),on:ib>0&&f===1,label:[`IB = ${+(ibn*f*1000).toPrecision(2)} mA`.replace(".",","),`IB = ${+(ibn*f*1000).toPrecision(2)} mA`]})),
            ...(ib>0?[]:[{pts:[[0,0],[xm,0]],on:true,label:["IB = 0","IB = 0"]}])],
          load:[[val.VCC,0],[0,val.VCC/val.RL*1000]],pt:[out.VCE,out.IC||0]})}}}
  else if(c.sym==="nmos"||c.sym==="pmos"){const vmax=A(t.vds),v0=Math.min(12,vmax),vg=Math.max(A(t.vgs||10),5);
    c.an={VDD:[0,vmax,v0,"V",0,lab("Versorgung","Supply")],UGS:[0,vg*1.5,0,"V",0,lab("UGS (Betrag)","VGS (magnitude)")],RL:[0.1,1e5,100,"Ω",1,lab("RL (Last)","RL (load)")]};
    c.ao={ID:[0,A(t.id)*1000,"mA",0,lab("ID","ID")],VDS:[0,vmax,"V",0,lab("UDS","VDS")]};
    // Quadratisches MOSFET-Modell (Shichman-Hodges): ID = K·(2·(UGS−Vth)·UDS − UDS²) im Widerstandsbereich, K·(UGS−Vth)² im Abschnürbereich,
    // höchstens ID max; K aus RDS(on) bei der Datenblatt-Gatespannung: RDS(on) = 1/(2K·(UGS−Vth)) → K = 1/(2·RDS(on)·(UGS−Vth)).
    // Arbeitspunkt mit Last RL: UDS so, dass UDD − ID(UDS)·RL = UDS (Bisektion)
    // tr.sp = {vth, k}: aus dem Herstellermodell angepasst (tools/spice_check/fit.py), sonst aus Vth und RDS(on) des Datenblatts
    const vth=t.sp?t.sp.vth:A(t.vth),K=t.sp?t.sp.k:1/(2*A(t.rds)*Math.max(0.5,vg-vth)),idf=(u,d)=>{const o=u-vth;if(o<=0)return 0;return Math.min(d<o?K*(2*o*d-d*d):K*o*o,A(t.id))};
    SIM[c.id]={i:["VDD","UGS","RL"],f:I=>{if(I.UGS<=vth)return {ID:0,VDS:I.VDD};let a=0,b=I.VDD;
      for(let k=0;k<60;k++){const m=(a+b)/2;if(I.VDD-idf(I.UGS,m)*I.RL>m)a=m;else b=m}const d=(a+b)/2;return {ID:idf(I.UGS,d)*1000,VDS:d}},
      // Stromfluss: n-Kanal Drain hinein, Source heraus; p-Kanal umgekehrt; Gate stromlos
      flow:o=>{const s=c.sym==="nmos"?1:-1,id=o.ID||0;return {G:0,D:s*id,S:-s*id}},
      // Ausgangskennlinienfeld ID(UDS) nach demselben Modell (Kanal als Widerstand RDS(UGS), Strom höchstens ID max) für drei Gate-Spannungen,
      // Arbeitsgerade des Lastwiderstands und Arbeitspunkt
      chartTitle:["Ausgangskennlinienfeld ID(UDS)","Output characteristics ID(VDS)"],
      chart:(el,val,out)=>{const idm=A(t.id),xm=Math.max(1,val.VDD*1.1),ym=Math.min(idm,Math.max(val.VDD/val.RL*1.5,(out.ID||0)/1000*1.5))*1000,
        gs=[...new Set([val.UGS>vth?+val.UGS.toFixed(1):+(vth+(vg-vth)/2).toFixed(1),+(vth+(vg-vth)*0.25).toFixed(1),+vg.toFixed(1)])].sort((a,b)=>a-b),
        cv=u=>[...Array(61)].map((_,k)=>{const x=xm*k/60;return [x,idf(u,x)*1000]});
        plotXY(el,{xr:[0,xm],yr:[0,ym],xl:["UDS in V","VDS in V"],yl:["ID in mA","ID in mA"],id:c.id,
          curves:gs.map(u=>({pts:cv(u),on:Math.abs(u-val.UGS)<0.06,label:[`UGS = ${u} V`.replace(".",","),`VGS = ${u} V`]})),
          load:[[val.VDD,0],[0,val.VDD/val.RL*1000]],pt:[out.VDS,out.ID||0]})}}}
  // Dioden (sym diode/schottky/zener): Quelle U (Vorzeichen = Richtung: + Durchlass, − Sperrrichtung) über Vorwiderstand RS an Anode–Kathode.
  // Durchlass: UF = VF(IF_Datenblatt) + n·UT·ln(I/IF_Datenblatt) mit n·UT = 50 mV (Näherung), höchstens IF max.
  // Sperrrichtung: normale Diode sperrt (Leckstrom vernachlässigt) bis VR (Datenblatt-Höchstwert, darüber Durchbruch – nicht nachgebildet);
  // Z-Diode: Kennlinie als Gerade ab der Knickspannung V0 = VZ − ZZ·IZT mit dem dynamischen Widerstand ZZ, IZ = (|U| − V0)/(RS + ZZ), höchstens IZM
  else if(c.sym){const zen=c.sym==="zener"&&t.vz,vz=t.vz,zz=t.zz||10,izt=t.izt||0.005,izm=A(t.izm||t.ifmax||0.1),v0=zen?vz-zz*izt:0;
    const vr=zen?Math.max(24,Math.ceil(vz*3)):Math.min(A(t.vr||50),50),fm=A(t.ifmax||t.if||1),u0=zen?-Math.round(2*vz):5;
    c.an={U:[-vr,24,u0,"V",0,lab("Quelle U (+ Durchlass, − Sperrrichtung)","Source U (+ forward, − reverse)")],
      RS:[10,1e5,zen?Math.round((-u0-vz)/izt):1e3,"Ω",1,lab("RS (Vorwiderstand)","RS (series)")]};
    c.ao={I:[-(zen?izm:fm/10)*1000,fm*1000,"mA",0,lab("Strom (+ Durchlass, − Sperr)","Current (+ forward, − reverse)")],UD:[-vr,1.5,"V",0,lab("Spannung Anode–Kathode","Voltage anode–cathode")]};
    // Durchlass mit Bahnwiderstand, wenn tr.sp = {is, n, rs} aus dem Herstellermodell angepasst ist (tools/spice_check/fit.py): UF = n·UT·ln(1 + I/IS) + rs·I
    const ds=t.sp,vf=i=>i>0?(ds?ds.n*0.025852*Math.log(1+i/ds.is)+ds.rs*i:Math.max(0,t.vf+0.05*Math.log(i/(t.if||0.01)))):0,uz=i=>v0+zz*i;
    const op=I=>{if(I.U>=0){let i=0;for(let k=0;k<60;k++)i=Math.max(0,(I.U-vf(Math.max(i,1e-9)))/I.RS);i=Math.min(i,fm);return [i,I.U>0?Math.min(I.U,vf(Math.max(i,1e-9))):0]}
      if(zen){const i=Math.min(Math.max(0,(-I.U-v0)/(I.RS+zz)),izm);return i>0?[-i,-uz(i)]:[0,I.U]}return [0,I.U]};
    SIM[c.id]={i:["U","RS"],chartTitle:["Kennlinie (Durchlass und Sperrrichtung) mit Arbeitsgerade","Characteristic (forward and reverse) with load line"],
      f:I=>{const [i,u]=op(I);return {I:i*1000,UD:u}},
      // Kennlinie I(U) in beiden Richtungen, Achsen durch den Nullpunkt; Arbeitsgerade U = UD + I·RS und Arbeitspunkt
      // Stromachse passt sich dem Arbeitspunkt an (doppelter Strom, mindestens 5 % von IF max bzw. IZM)
      chart:(el,val,out)=>{const um=Math.ceil((t.vf+0.05*Math.log(fm/(t.if||0.01))+0.25)*5)/5,xr=zen?Math.ceil(vz*1.3):Math.min(vr,Math.max(5,Math.abs(val.U)*1.2)),
          ia=Math.abs(out.I||0)/1000,ip=Math.min(fm,Math.max(ia*2,fm/20)),ineg=zen?Math.min(izm,Math.max(ia*2,izm/20)):ip*0.25,X=u=>40+(u+xr)/(xr+um)*250,Y=i=>20+(ip-i)/(ip+ineg)*180,T=(de,en)=>`<tspan data-l="de">${de}</tspan><tspan data-l="en">${en}</tspan>`,cid="dc"+c.id.replace(/\W/g,"");
        const nf=v=>+v.toPrecision(2),tx=v=>T(String(nf(v)).replace(".",","),String(nf(v)));
        let h=`<defs><clipPath id="${cid}"><rect x="40" y="20" width="250" height="180"/></clipPath></defs>`;
        for(const u of [-xr,-xr/2,0,um])h+=`<line class="ld-grid" x1="${X(u)}" y1="20" x2="${X(u)}" y2="200"/><text class="ld-ax" x="${X(u)}" y="213" text-anchor="middle">${tx(u)}</text>`;
        for(const i of [ip,ip/2,0,-ineg])h+=`<line class="ld-grid" x1="40" y1="${Y(i)}" x2="290" y2="${Y(i)}"/><text class="ld-ax" x="34" y="${Y(i)+3}" text-anchor="end">${tx(i*1000)}</text>`;
        let d="";for(let j=80;j>=1;j--){const i=ip*j/80;d+=(j<80?"L":"M")+X(vf(i)).toFixed(1)+","+Y(i).toFixed(1)}d+=` L${X(0)},${Y(0)}`;   // Durchlass
        if(zen)d+=` L${X(-v0)},${Y(0)} L${X(-uz(ineg))},${Y(-ineg)}`;else d+=` L${X(-xr)},${Y(0)}`;   // Sperrrichtung
        const U=val.U,R=val.RS,io=(out.I||0)/1000,uo=out.UD||0;
        h+=`<line class="ld-grid" x1="${X(0)}" y1="20" x2="${X(0)}" y2="200" style="stroke:var(--mute)"/><line class="ld-grid" x1="40" y1="${Y(0)}" x2="290" y2="${Y(0)}" style="stroke:var(--mute)"/>`;
        h+=`<text class="ld-ax" x="290" y="227" text-anchor="end">${T("U an der Diode in V","Diode voltage in V")}</text><text class="ld-ax" x="40" y="12" text-anchor="middle">I in mA</text>
          <g clip-path="url(#${cid})"><path class="ld-crv on dcrv" d="${d}"/><path class="ld-load" d="M${X(U)},${Y(0)} L${X(0)},${Y(U/R)}"/></g>`;
        if(!zen&&-U>A(t.vr||1e9))h+=`<text class="ld-ax" x="${X(-xr)+4}" y="${Y(0)-6}" style="fill:var(--err)">${T("über VR: Durchbruch","above VR: breakdown")}</text>`;
        h+=`<circle class="ld-pt" cx="${X(uo)}" cy="${Math.min(200,Math.max(20,Y(io)))}" r="4.5"/>`;
        el.innerHTML=h}}}});

// Live-Simulation an ein Schaltbild hängen
// Gatterbausteine, die als Blöcke gezeichnet werden (Gatter über beide Gehäuseseiten, z. B. 7410, 7411, 7427):
// Simulation direkt aus g, damit sie genauso bedienbar sind wie die verdrahtet gezeichneten Gatter
CHIPS.forEach(c=>{if(!c.g||SIM[c.id]||wired(c,pinNames(c).length)||c.g.some(x=>x[0]==="opamp"||x[0]==="cmp"))return;
  const nm=pinNames(c),ins=[...new Set(c.g.flatMap(([,a,,o={}])=>[...a,...(o.en?[o.en]:[])]))].map(p=>nm[p-1]);
  SIM[c.id]={gate:true,i:ins,f:I=>{const o={};c.g.forEach(([t,a,out,op={}])=>{let en=true;if(op.en)en=op.low?!I[nm[op.en-1]]:!!I[nm[op.en-1]];
    let r=evalGate(t,a.map(p=>I[nm[p-1]]),en);if(t==="inv"&&op.tri&&!op.en)r=+!I[nm[a[0]-1]];o[nm[out-1]]=r});return o}}});
// ── Analogpins: chip.an = {Pinname: [min, max, Start]} (Eingänge/Versorgung, Regler), chip.ao = {Pinname: [min, max]} (Ausgänge);
// Grenzen als Zahl oder relativ zu einem anderen Analogpin („V+-1.5“ = V+ − 1,5 V, „V−+4“ = V− + 4 V). Werte in Volt, Leitungsfarbe nach Spannung.
const anRes=(x,val)=>{if(typeof x==="number")return x;const m=/^(.+?)([+-]\d+(?:\.\d+)?)?$/.exec(x);return (val[m[1]]??0)+(+m[2]||0)};
// Anzeige: V/mA mit 2 Nachkommastellen, % und mV ganzzahlig (unter 10 mit einer Stelle), Hz/Ω/F/s mit SI-Vorsatz und 3 gültigen Stellen
const SI={"-12":"p","-9":"n","-6":"µ","-3":"m","0":"","3":"k","6":"M"};
const anFmt=(v,l,u="V")=>{const d=x=>x.replace(".",l==="de"?",":".");
  if(/^(Hz|Ω|F|s)$/.test(u)){if(!v)return "0 "+u;const e=Math.max(-12,Math.min(6,Math.floor(Math.log10(Math.abs(v))/3)*3));return d(String(+(v/10**e).toPrecision(3)))+" "+SI[e]+u}
  if(u==="#")return String(Math.round(v));if(u==="an/aus")return v?(l==="de"?"an":"on"):(l==="de"?"aus":"off");   // Zahl ohne Einheit (Ziffer, 0/1)
  if(u==="lx")return d(String(+v.toPrecision(v<10?2:3)))+" lx";if(u==="°C")return d(v.toFixed(0))+" °C";
  if(u==="%"||u==="mV")return d(Math.abs(v)<10?v.toFixed(1):v.toFixed(0))+" "+u;
  return d(Math.abs(v)<10?v.toFixed(2):v.toFixed(1))+" "+u};
// Spezifikation: an[k] = [min, max, Start, Einheit, log, "Name de§en"], ao[k] = [min, max, Einheit, log, "Name de§en"]
const anSpec=(A,AO,k)=>k in A?{u:A[k][3]||"V",log:!!A[k][4],lab:A[k][5]}:{u:AO[k][2]||"V",log:!!AO[k][3],lab:AO[k][4]};
// ── Stromfluss als wandernde Punkte (wie EveryCircuit): Zeichner legen unsichtbare Trägerlinien .fdot mit data-f = Schlüssel
// (Ausgang, Eingang oder Wert aus SIM.flow) entlang der Leitungen; positiver Strom läuft in Punktreihenfolge (data-fs="-1" kehrt um).
// Punktabstand fest, Geschwindigkeit wächst logarithmisch mit dem Betrag (1 mA ≈ 20, 20 mA ≈ 38, 1 A ≈ 62 px/s), unter 0,1 µA keine Punkte.
// Bewegt wird nur, was sichtbar ist; bei „Bewegung reduzieren“ stehen die Punkte.
const FLOW=(()=>{const act=new Set(),red=matchMedia("(prefers-reduced-motion: reduce)");let raf=0,last=0,mode="run";   // mode: run | pause | off (Auswahl in der Kopfleiste)
  const io="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>e.target._fvis=e.isIntersecting)):null;
  const fit=e=>{const m=e.getCTM(),r=e.ownerSVGElement&&e.ownerSVGElement.getCTM();if(!m||!r)return false;
    e._s=Math.hypot(m.a,m.b)/(Math.hypot(r.a,r.b)||1)||1;e._p=12/e._s;e.style.strokeWidth=(3.2/e._s).toFixed(2);e.style.strokeDasharray=`0.001 ${(e._p-0.001).toFixed(3)}`;return true};
  const tick=t=>{const dt=Math.min(.1,(t-(last||t))/1000);last=t;
    for(const e of act){if(!e.isConnected){act.delete(e);continue}const sv=e.ownerSVGElement;if(sv._fvis===false||document.hidden)continue;
      if(mode!=="run")continue;if(e._s==null&&!fit(e))continue;e._off=((e._off||0)+e._v/e._s*dt)%e._p;e.style.strokeDashoffset=(-e._off).toFixed(2)}
    raf=act.size&&mode==="run"?requestAnimationFrame(tick):0;if(!raf)last=0};
  const set=(e,I)=>{const a=Math.abs(+I||0);if(!(a>1e-4)){e.style.display="none";act.delete(e);return}
    e.style.display="";if(e._s==null)fit(e);e._v=Math.sign(I)*Math.min(90,Math.max(6,20+14*Math.log10(a)));
    const sv=e.ownerSVGElement;if(io&&sv&&!sv._fobs){sv._fobs=1;io.observe(sv)}
    if(red.matches){act.delete(e);return}act.add(e);if(!raf&&mode==="run")raf=requestAnimationFrame(tick)};
  // alle Träger eines Schaltbilds aus einer Wertetabelle setzen
  const all=(svg,fv)=>svg.querySelectorAll(".fdot[data-f]").forEach(e=>set(e,(fv[e.dataset.f]||0)*(+e.dataset.fs||1)));
  // Anzeige steuern: run = Punkte wandern, pause = Punkte stehen, off = keine Punkte
  const setMode=m=>{mode=m;document.body.classList.toggle("flowoff",m==="off");if(m==="run"&&!raf&&act.size){last=0;raf=requestAnimationFrame(tick)}};
  return {set,all,setMode}})();
// Eingabe einer Zahl mit Vorsatz: „4k7“ = 4700, „10n“ = 1e-8, „2,5“ = 2.5, „1 M“ = 1e6; nichts Lesbares → null
const parseAn=t=>{t=String(t).trim().replace(",",".").replace(/\s+/g,"").replace(/(Ω|Hz|F|s|V|%|A|lx|°C|Ohm)$/i,"");const P={p:1e-12,n:1e-9,u:1e-6,"µ":1e-6,m:1e-3,k:1e3,K:1e3,M:1e6};
  let m=/^(-?\d*\.?\d+)([pnuµmkKM])?$/.exec(t);if(m)return +m[1]*(m[2]?P[m[2]]:1);m=/^(-?\d+)([pnuµmkKM])(\d+)$/.exec(t);return m?+(m[1]+"."+m[3])*P[m[2]]:null};
function makeSim(svg,chip,n,d){
  const names=pinNames(chip),pin={};names.forEach((s,i)=>{if(!(s in pin))pin[s]=i+1});
  const lv=new Array(n+1).fill(0),S={},net={};   // net: innere Leitungen eigener Innenschaltungen (Schlüssel mit „@“)
  const A=chip.an||{},AO=chip.ao||{},val={},outv={},rng=k=>[anRes((A[k]||AO[k])[0],val),anRes((A[k]||AO[k])[1],val)];
  for(const k in A)val[k]=A[k][2];
  d.i.forEach(k=>lv[pin[k]]=k.startsWith("~")?1:0);
  if(d.init)for(const k in d.init)lv[pin[k]]=d.init[k];   // Startwerte digitaler Eingänge (z. B. DIR = 1)
  let prev={},ui=null,lastO={};   // lastO: alle Ausgänge des letzten Laufs (auch Pins) für d.chart
  const run=()=>{for(const k in A){const [lo,hi]=rng(k);val[k]=Math.min(hi,Math.max(lo,val[k]))}
    const I={};d.i.forEach(k=>I[k]=k in A?val[k]:lv[pin[k]]);
    const Re=k=>I[k]&&!prev[k],Fe=k=>!I[k]&&prev[k];
    S.later=ms=>{clearTimeout(S._tm);S._tm=setTimeout(run,ms)};   // zeitabhängige Bausteine (Monoflop) fordern einen späteren Lauf an
    const o=d.f(I,S,Re,Fe,chip.id)||{};lastO=o;
    for(const k in o)if(pin[k])names.forEach((s,i)=>{if(s===k)lv[i+1]=o[k]});else if(k[0]==="@")net[k]=o[k];else if(k in AO)outv[k]=o[k];
    prev=I;
    svg.querySelectorAll("[data-n]").forEach(e=>{const d=e.dataset.n,nm=d[0]==="@"?null:names[+d-1],an=nm&&(nm in A||nm in AO);
      let v=d[0]==="@"?net[d]:nm in A?val[nm]:lv[+d];
      // Farbe nach Betrag der Spannung bezogen auf den größten Betrag des Bereichs (negative Spannungen wie positive)
      if(an&&typeof v==="number"){const [lo,hi]=rng(nm);e.style.setProperty("--lv",Math.min(1,Math.abs(v)/(Math.max(Math.abs(lo),Math.abs(hi))||1)).toFixed(3));e.classList.add("an");e.classList.remove("hi","z");return}
      e.classList.remove("an");e.classList.toggle("hi",v===1);e.classList.toggle("z",v==="z")});
    // Stromfluss: Werte aus Eingängen, Ausgängen und ggf. SIM.flow (abgeleitete Ströme)
    if(svg.querySelector(".fdot")){const fv={...val,...lastO,...outv};if(d.flow)Object.assign(fv,d.flow(fv,val));FLOW.all(svg,fv)}
    if(ui)ui()};
  prev=Object.fromEntries(d.i.map(k=>[k,k in A?val[k]:lv[pin[k]]]));
  svg.classList.add("live");
  // Regler unter dem Schaltbild (app.js hängt svg._panel an): je Analogeingang ein Schieberegler, Analogausgänge als Anzeige
  if(Object.keys(A).length){const P=document.createElement("details");P.className="anpanel";const rows={};   // einklappbar, beim Laden zu (Pin antippen öffnet)
    // Eingänge und Ausgänge als gleich aussehende Balken mit Wert; Eingangsbalken lassen sich ziehen (Bereich nach Datenblatt),
    // nach Funktionseinheiten gruppiert: Versorgung, dann je Einheit (Präfix 1, 2 … bzw. a/b/c beim 4053) erst Eingänge, dann Ausgänge;
    // Gruppen breit nebeneinander, schmal untereinander über die ganze Breite (CSS .ancols)
    P.innerHTML=`<summary><span data-l="de">Simulation: Spannungen und Werte</span><span data-l="en">Simulation: voltages and values</span></summary><p class="anh"><span data-l="de">Balken ziehen oder Zahl antippen und Wert eingeben – Bereich nach Datenblatt</span><span data-l="en">Drag the bars or tap a number to type a value – range per datasheet</span></p>`;
    const cols=document.createElement("div");cols.className="ancols";P.append(cols);
    const labOf=k=>{const l=anSpec(A,AO,k).lab;return l?l.split("§"):[k,k]};
    const nwc=Math.max(3,...[...Object.keys(A),...Object.keys(AO)].map(k=>Math.max(...labOf(k).map(x=>x.length))));
    // Namensspalte nach längstem Namen, höchstens 12 Zeichen breit (längere umbrechen), mindestens so breit wie das längste Wort (bis 16 Zeichen)
    const nww=Math.max(...[...Object.keys(A),...Object.keys(AO)].flatMap(k=>labOf(k).flatMap(x=>x.split(/\s+/).map(w=>w.length))));
    P.style.setProperty("--nw",(Math.max(Math.min(12,nwc),Math.min(16,nww))*0.62+0.6).toFixed(1)+"em");
    // Gruppe: "~" Versorgung, "#" Beschaltung/Kennwerte (keine Pins), sonst Einheit nach Präfix
    const SUP=/^(V\+|V−|VCC|VDD|VS|VEE|VCCA|VCCB|VREF1|VPU\d|VA|U)$/,unit=k=>{if(SUP.test(k))return "~";if(!pin[k])return "#";let m=/^(\d)\D/.exec(k);if(m)return m[1];m=/^([a-c])[xy]?$/.exec(k);return m?m[1]:""};
    const tps=(chip.g||[]).map(x=>x[0]),word=chip.id==="556"?["Timer","Timer"]:tps.includes("opamp")?["Verstärker","Amplifier"]:tps.includes("cmp")?["Komparator","Comparator"]
      :chip.c==="sw"?["Schalter","Switch"]:["Einheit","Unit"];
    const keys=[...Object.keys(A),...Object.keys(AO).filter(k=>!AO[k][5])],us=[...new Set(keys.map(unit))].sort((a,b)=>(a==="~"?-1:b==="~"?1:a==="#"?1:b==="#"?-1:a<b?-1:a>b?1:0));
    const grp={};for(const u of us){const g=document.createElement("div");g.className="ancol"+(u==="~"?" sup":"");
      const [de,en]=u==="~"?["Versorgung","Supply"]:u==="#"?["Beschaltung und Kennwerte","Components and parameters"]:u===""?(us.filter(x=>x!=="~"&&x!=="#").length>1?["Gemeinsam","Common"]:["Signale","Signals"]):[`${word[0]} ${u}`,`${word[1]} ${u}`];
      g.innerHTML=`<p class="anh"><span data-l="de">${de}</span><span data-l="en">${en}</span></p>`;cols.append(g);grp[u]=g}
    for(const k in A){const r=document.createElement("label");r.className="anr";
      // Einheit "an/aus": Schalter statt Balken (Wert 0 oder 1)
      const sw=A[k][3]==="an/aus";
      r.innerHTML=sw?`<span class="ann"></span><input type="checkbox" class="answ"><span class="anv"><span data-l="de"></span><span data-l="en"></span></span>`:`<span class="ann"></span><input type="range" class="anbar" step="0.05"><span class="anv"><span data-l="de"></span><span data-l="en"></span></span>`;
      const nl=labOf(k);r.querySelector(".ann").innerHTML=`<span data-l="de"></span><span data-l="en"></span>`;r.querySelectorAll(".ann span").forEach((x,i)=>x.textContent=nl[i]);if(nwc>12)r.querySelector(".ann").classList.add("wrap");
      const inp=r.querySelector("input");inp.setAttribute("aria-label",k);
      // logarithmische Balken (Bauteilwerte, Frequenzen): Regler läuft über log10
      if(sw)inp.addEventListener("change",()=>{val[k]=inp.checked?1:0;run()});
      else inp.addEventListener("input",()=>{val[k]=anSpec(A,AO,k).log?+(10**+inp.value).toPrecision(3):+inp.value;run()});grp[unit(k)].append(r);rows[k]=r}
    for(const k in AO){if(AO[k][5])continue;   // ao[k][5] = nur Leitungsfarbe, keine Zeile (z. B. feste Pinspannungen)
      const r=document.createElement("div");r.className="anr ano";
      r.innerHTML=`<span class="ann"></span><span class="anbar"></span><span class="anv"><span data-l="de"></span><span data-l="en"></span></span>`;
      const nl=labOf(k);r.querySelector(".ann").innerHTML=`<span data-l="de"></span><span data-l="en"></span>`;r.querySelectorAll(".ann span").forEach((x,i)=>x.textContent=nl[i]);if(nwc>12)r.querySelector(".ann").classList.add("wrap");grp[unit(k)].append(r);rows[k]=r}
    ui=()=>{for(const k in rows){const r=rows[k],[lo,hi]=rng(k),inp=r.querySelector("input"),v=k in A?val[k]:pin[k]?lv[pin[k]]:outv[k],sp=anSpec(A,AO,k),L=x=>Math.log10(x);
      if(inp&&inp.type==="checkbox")inp.checked=!!v;else if(inp){if(sp.log){inp.step=0.01;inp.min=L(lo);inp.max=L(hi);inp.value=L(v)}else{inp.min=lo;inp.max=hi;inp.value=v}}
      const t=typeof v==="number"?v:null,s=r.querySelectorAll(".anv span"),f=x=>Math.max(0,Math.min(100,sp.log?(L(Math.max(x,1e-30))-L(lo))/((L(hi)-L(lo))||1)*100:(x-lo)/((hi-lo)||1)*100));
      // Füllung ab 0 V: positive Werte nach rechts, negative nach links (Bereiche nur unter 0 füllen von rechts)
      const z=sp.log?0:f(0),pc=t==null?0:f(t);
      s[0].textContent=t==null?"offen":anFmt(t,"de",sp.u);s[1].textContent=t==null?"open":anFmt(t,"en",sp.u);
      r.style.setProperty("--a",Math.min(z,pc).toFixed(1)+"%");r.style.setProperty("--b",Math.max(z,pc).toFixed(1)+"%");r.classList.toggle("off",t==null)}};
    if(d.chart){const ch=document.createElementNS("http://www.w3.org/2000/svg","svg");ch.setAttribute("viewBox","0 0 300 230");ch.setAttribute("class","ld-svg dchart");
      const box=document.createElement("div");box.className="dbox";const ct=d.chartTitle||["Kennlinie (Durchlassbereich) mit Arbeitsgerade","Characteristic (forward region) with load line"];box.innerHTML=`<p class="anh"><span data-l="de">${ct[0]}</span><span data-l="en">${ct[1]}</span></p>`;box.append(ch);P.append(box);
      const u0=ui;ui=()=>{u0();d.chart(ch,val,{...lastO,...outv},svg)};
      // Arbeitspunkt verschieben: im Diagramm waagrecht ziehen oder tippen setzt den Eingang der x-Achse (falls das Diagramm einen angibt)
      let dr=false;const mv=e=>{if(!ch._inv||!ch.dataset.xk)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ch.getScreenCTM().inverse());svg._setAn(ch.dataset.xk,ch._inv(p.x))};
      ch.addEventListener("pointerdown",e=>{if(!ch.dataset.xk)return;dr=true;ch.setPointerCapture(e.pointerId);mv(e)});ch.addEventListener("pointermove",e=>{if(dr)mv(e)});
      ["pointerup","pointercancel"].forEach(t=>ch.addEventListener(t,()=>dr=false));ch.style.touchAction="pan-y"}
    if(d.paint){const u1=ui;ui=()=>{u1();d.paint(svg,val,{...lastO,...outv})}}   // Schaltbild selbst einfärben/verändern (z. B. Mischfarbe, Schleiferstellung)   // svg: Schaltbild, z. B. zum Einfärben des Gehäuses
    svg._panel=P}
  svg.addEventListener("click",ev=>{const t=ev.target.closest("[data-p]");if(!t)return;const p=+t.dataset.p,nm=names[p-1];
    if(nm in A){if(svg._panel)svg._panel.open=true;const inp=svg._panel&&[...svg._panel.querySelectorAll("input")].find(i=>i.getAttribute("aria-label")===nm);
      if(inp){inp.focus();inp.closest(".anr").classList.add("flash");setTimeout(()=>inp.closest(".anr").classList.remove("flash"),700)}return}
    lv[p]=lv[p]?0:1;run()});
  // für den globalen Takt: Takteingänge (Präfix ">" im Block oder typische Taktnamen) von außen setzen
  svg._clk=clockPins(chip,d);svg._set=(p,v)=>{if(lv[p]===v)return;lv[p]=v;run()};
  svg._setAn=(k,v)=>{if(!(k in A))return;const [lo,hi]=rng(k);val[k]=Math.min(hi,Math.max(lo,v));run()};svg._val=val;
  // Werte direkt eingeben: Zahl antippen → Eingabefeld; versteht Komma und Punkt sowie Vorsätze p n µ/u m k M (z. B. „4k7“, „10 n“, „2,5“)
  if(svg._panel)svg._panel.querySelectorAll("label.anr").forEach(r=>{const inp=r.querySelector("input.anbar");if(!inp)return;const k=inp.getAttribute("aria-label"),v=r.querySelector(".anv");
    v.classList.add("anedit");v.title=document.documentElement.lang==="en"?"Tap to enter a value":"Antippen, um einen Wert einzugeben";
    v.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(v.querySelector("input"))return;const sp=anSpec(A,AO,k),l=document.documentElement.lang==="en"?"en":"de";
      const f=document.createElement("input");f.type="text";f.inputMode="decimal";f.className="anin";f.value=anFmt(val[k],l,sp.u).replace(/\s*(Hz|Ω|F|s|V|%|mA|mV|lx|°C|#)$/,"").trim();
      const old=[...v.childNodes];v.replaceChildren(f);f.focus();f.select();let done=false;
      const fin=ok=>{if(done)return;done=true;const n=ok?parseAn(f.value):null;v.replaceChildren(...old);if(n!=null)svg._setAn(k,n);else run()};
      f.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();fin(true)}else if(e.key==="Escape")fin(false)});f.addEventListener("blur",()=>fin(true));f.addEventListener("click",e=>{e.preventDefault();e.stopPropagation()})})});   // Analogwert von außen setzen (z. B. Drehknopf)
  run()}
function clockPins(chip,d){const nm=pinNames(chip),mt=pinMatcher(nm),ps=new Set();
  (chip.e||[]).forEach(([,ins])=>ins.filter(x=>/^!?>/.test(x)).forEach(x=>mt(x).forEach(p=>ps.add(p))));
  d.i.forEach(k=>{if(/^(\d?(CLK|CP)\d?|CLK[AB]|CK[AB]|φI)$/.test(k))ps.add(nm.indexOf(k)+1)});
  const inp=new Set(d.i.map(k=>nm.indexOf(k)+1));let l=[...ps].filter(p=>inp.has(p));
  if(l.some(p=>nm[p-1]==="UP"))l=l.filter(p=>nm[p-1]!=="DOWN");   // Vor-/Rückwärtszähler: nur aufwärts takten
  return l}
const simInputs=chip=>{const d=SIM[chip.id];if(!d)return new Set();const nm=pinNames(chip);
  return new Set(d.i.map(k=>nm.indexOf(k)+1).filter(p=>p>0))};

// RGB-LED (gemeinsame Kathode): je Farbe I = (U − UF)/RS, UF typisch Rot 2,0 V, Grün 3,0 V, Blau 3,1 V (vereinfacht, ohne Kennlinie);
// PWM mit Tastgrad R/G/B in %: Mittelwert I·Tastgrad, Helligkeit ∝ mittlerer Strom; die Mischfarbe färbt das Gehäuse im Schaltbild
def("RGB-LED",{i:["U","R","G","B"],flow:o=>({IRG:(o.IR||0)+(o.IG||0),IK:(o.IR||0)+(o.IG||0)+(o.IB||0)}),f:I=>{const o={K:0},ch={R:[2.0,150],G:[3.0,100],B:[3.1,100]};
  for(const k in ch){const [uf,rs]=ch[k],i=I[k]>0&&I.U>uf?(I.U-uf)/rs:0;o["I"+k]=i*1000*I[k]/100}return o},
  paint:(svg,val,out)=>{const c=k=>Math.min(1,(out["I"+k]||0)/20),r=c("R"),g=c("G"),b=c("B"),m=Math.max(r,g,b),body=svg.querySelector(".rgbl");
    // Schaltzeichen: Füllung je Farbe nach mittlerem Strom (Tastgrad), bei 0 % leer
    svg.querySelectorAll(".rgbd").forEach(t=>{const v=c(t.dataset.c);t.style.fillOpacity=v>0?(0.2+0.8*Math.sqrt(v)).toFixed(2):"0"});// Anschlüsse in Grüntönen wie Analogwerte: Mittelwert der PWM-Spannung = Tastgrad · U (bezogen auf 5,5 V), Kathode 0 V
    svg.querySelectorAll("[data-n]").forEach(e=>{const k=["R","K","G","B"][+e.dataset.n-1];if(!k)return;e.style.setProperty("--lv",k!=="K"?(val[k]/100*val.U/5.5).toFixed(3):"0");e.classList.add("an")});
    {const gl=svg.querySelector(".rgbglow");if(gl){const col=m>0?`rgb(${Math.round(255*r/m)},${Math.round(255*g/m)},${Math.round(255*b/m)})`:"transparent",br=Math.sqrt(m);
      gl.setAttribute("r",((34+56*br)*56/48).toFixed(0));/* im Verhältnis zur Linse wie beim LED-Rechner (Linse 56 statt 48 breit) */const s0=svg.querySelector(".rgbgs0"),s1=svg.querySelector(".rgbgs1");s0.style.stopColor=col;s1.style.stopColor=col;s0.style.stopOpacity=(.9*br).toFixed(2);s1.style.stopOpacity=(.35*br).toFixed(2)}}
    if(!body)return;
    body.style.fill=m>0?`rgb(${Math.round(255*r/m)},${Math.round(255*g/m)},${Math.round(255*b/m)})`:"";body.style.fillOpacity=m>0?(0.2+0.45*Math.sqrt(m)).toFixed(2):""   /* klares Gehäuse: Innenleben bleibt sichtbar */}});

// 7-Segment-Anzeige mit gemeinsamer Anode (SA56-11): Ziffer 0–F wie ein Dekoder (Segmenttabelle a–g), Segment leuchtet,
// wenn seine Kathode auf 0 V liegt (Anode an 5 V). Die Segmente in der Grafik leuchten mit; Antippen eines Segments schaltet es einzeln um
// (gilt bis zur nächsten Ziffer)
{const SEG=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg","abcefg","cdefg","adef","bcdeg","adefg","aefg"];
def("SA56-11",{i:["Z","P"],f:I=>{const z=Math.round(I.Z),on=SEG[z]||"",o={CA:5};
  for(const c of "abcdefg")o[c.toUpperCase()]=on.includes(c)?0:5;o.DP=Math.round(I.P)?0:5;return o},
  paint:(svg,val,out)=>{const z=Math.round(val.Z);if(svg._z!==z){svg._z=z;svg._tog={}}svg._pv=[val,out];
    if(!svg._segInit){svg._segInit=1;svg.querySelectorAll("[data-seg]").forEach(e=>{e.style.cursor="pointer";
      e.addEventListener("click",ev=>{ev.stopPropagation();const k=e.dataset.seg;svg._tog[k]=!svg._tog[k];SIM["SA56-11"].paint(svg,...svg._pv)})})}
    const lit={};svg.querySelectorAll("[data-seg]").forEach(e=>{const k=e.dataset.seg;lit[k]=(out[k]===0)!==!!svg._tog[k];e.classList.toggle("segoff",!lit[k])});
    // Stromfluss: je leuchtendem Segment 10 mA (Annahme: Vorwiderstand für 10 mA), Sammelleitung summiert
    {const fv={},O=["A","B","C","D","E","F","G","DP"];let sum=0;O.forEach((k,j)=>{fv["s"+k]=lit[k]?10:0;sum+=fv["s"+k];fv["b"+j]=sum});fv.CA=sum;FLOW.all(svg,fv)}
    // Pins und Leitungen einheitlich nach Spannung färben, auch nach Antippen eines Segments: Anode 5 V, Kathode 0 V = Segment leuchtet
    const P="E|D|CA|C|DP|B|A|CA|F|G".split("|");svg.querySelectorAll("[data-n]").forEach(e=>{const k=P[+e.dataset.n-1];if(!k)return;
      e.style.setProperty("--lv",k==="CA"||!lit[k]?"1":"0");e.classList.add("an");e.classList.remove("hi")})}})}

// 16-Segment-Anzeige mit gemeinsamer Anode (PSA05-11EWA): Zeichen 0–9 und A–Z (Nr. 0–35) in einer 16-Segment-Schrift
// (Segmentnamen wie bei Kingbright: A/B oben, C/D rechts, E/F unten, G/H links, K/M/N oben innen, U/P Mitte, T/S/R unten innen);
// Segment leuchtet bei Kathode 0 V, Antippen schaltet einzeln um (bis zum nächsten Zeichen)
{const F16=["ABCDEFGHNT","CDN","ABCPUGFE","ABCDEFP","HUPCD","ABHUPDEF","ABHGFEDUP","ABCD","ABCDEFGHUP","ABCDEFHUP",
  "ABCDGHUP","ABCDEFMSP","ABHGFE","ABCDEFMS","ABHGFEU","ABHGU","ABHGFEDP","HGCDUP","ABMSFE","CDEFG","HGUNR","HGFE","HGCDKN","HGCDKR",
  "ABCDEFGH","ABCHGUP","ABCDEFGHR","ABCHGUPR","ABHUPDEF","ABMS","HGFEDC","HGTN","HGCDTR","KNTR","KNS","ABNTFE"];
 const O=["A","B","C","D","E","F","G","H","K","M","N","P","R","S","T","U","DP"];
 const PIN="A|M|K|H|U|S|T|G|F|E|CA|DP|D|R|P|C|N|B".split("|");
 def("PSA05-11EWA",{i:["Z","P"],f:I=>{const z=Math.round(I.Z),on=F16[z]||"",o={CA:5};O.forEach(k=>{if(k!=="DP")o[k]=on.includes(k)?0:5});o.DP=Math.round(I.P)?0:5;return o},
  paint:(svg,val,out)=>{const z=Math.round(val.Z);if(svg._z!==z){svg._z=z;svg._tog={}}svg._pv=[val,out];
    if(!svg._segInit){svg._segInit=1;svg.querySelectorAll("[data-seg]").forEach(e=>{e.style.cursor="pointer";
      e.addEventListener("click",ev=>{ev.stopPropagation();const k=e.dataset.seg;svg._tog[k]=!svg._tog[k];SIM["PSA05-11EWA"].paint(svg,...svg._pv)})})}
    const lit={};svg.querySelectorAll("[data-seg]").forEach(e=>{const k=e.dataset.seg;lit[k]=(out[k]===0)!==!!svg._tog[k];e.classList.toggle("segoff",!lit[k])});
    // Stromfluss: je leuchtendem Segment 10 mA; Abschnitt j der Anodenleitung trägt die Spalten 0…j (oben A–K, unten M–DP)
    {const fv={};let sum=0;O.forEach(k=>fv["s"+k]=lit[k]?10:0);for(let j=0;j<9;j++){sum+=fv["s"+O[j]]+(j<8?fv["s"+O[9+j]]:0);fv["b"+j]=sum}fv.CA=sum;FLOW.all(svg,fv)}
    svg.querySelectorAll("[data-n]").forEach(e=>{const k=PIN[+e.dataset.n-1];if(!k)return;
      e.style.setProperty("--lv",k==="CA"||!lit[k]?"1":"0");e.classList.add("an");e.classList.remove("hi")})}})}

// Potentiometer/Trimmer: Bahn RT zwischen 1 (CCW, Masse) und 3 (CW, U), Schleifer bei Stellung W (0–100 %), Last RL am Schleifer gegen Masse:
// U2 = U · (Ra ∥ RL)/(Rb + Ra ∥ RL) mit Ra = W·RT, Rb = (1−W)·RT; Verlustleistung P = U · I; der Schleiferpfeil folgt der Stellung
def("PTV09A 3362P 3296W",{i:["U","W","RT","RL"],f:I=>{const a=I.W/100,ra=a*I.RT,rb=(1-a)*I.RT,rp=ra>0?ra*I.RL/(ra+I.RL):0,u2=I.U*rp/(rb+rp||1e-9),i=I.U/(rb+rp||1e-9);
  // Ströme für den Stromfluss (mA): Bahnstrom von CW, Schleiferstrom in die Last, Rest über CCW nach Masse
  const iw=I.RL>0?u2/I.RL:0;return {CCW:0,CW:I.U,UW:u2,"@w":u2,P:Math.min(I.U*i*1000,1e4),Ii:i*1000,Iw:iw*1000,Ic:(i-iw)*1000}},
  paint:(svg,val)=>{const a=svg.querySelector(".potw");if(a)a.setAttribute("transform",`translate(0 ${(-(val.W-50)/100*a.dataset.span).toFixed(1)})`);
    // Drehknopf: Stellung 0–100 % über den Drehbereich (Poti 280°, Trimmer 260°, Spindel 25 Umdrehungen); im Kreis ziehen verstellt
    const k=svg.querySelector(".potk");if(!k)return;const cx=+k.dataset.cx,cy=+k.dataset.cy,rg=+k.dataset.range,ang=rg>360?val.W/100*rg:-rg/2+val.W/100*rg;
    k.querySelector(".potind").setAttribute("transform",`rotate(${ang.toFixed(1)} ${cx} ${cy})`);
    if(!k._init){k._init=1;k.style.cursor="grab";k.style.touchAction="none";let last=null;
      const at=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(k.getScreenCTM().inverse());return Math.atan2(p.y-cy,p.x-cx)*180/Math.PI};
      k.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();k.setPointerCapture(e.pointerId);last=at(e)});
      k.addEventListener("pointermove",e=>{if(last==null)return;const a=at(e);let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;svg._setAn("W",svg._val.W+d/rg*100)});
      ["pointerup","pointercancel"].forEach(t=>k.addEventListener(t,()=>last=null));k.addEventListener("click",e=>e.stopPropagation())}}});

// Temperatur- und Lichtabhängige Widerstände im Spannungsteiler: U – Sensor (A–B) – B – Festwiderstand RV – Masse, U_B = U · RV/(R + RV)
// NTC (Vishay NTCLE100E3103): R = R25 · exp(B · (1/T − 1/298,15 K)), B25/85 = 3977 K
// KTY81/210 (NXP): R = R25 · (1 + 7,88·10⁻³ · ΔT + 1,937·10⁻⁵ · ΔT²), ΔT = T − 25 °C (Näherung, stimmt mit der Datenblatt-Tabelle von −40 bis 100 °C auf etwa 1 % überein)
// LDR (Advanced Photonix PDV-P8001): R = R10 · (E/10 lx)^−0,6 mit R10 ≈ 6 kΩ (Datenblatt 3–11 kΩ), Dunkelwiderstand ≥ 0,2 MΩ
// PT100/PT1000 (Platin nach DIN EN 60751, z. B. YAGEO Nexensos M222, TCR 3850 ppm/K): Callendar-Van-Dusen-Gleichung
// R = R0 · (1 + A·T + B·T² + C·(T − 100)·T³), C nur unter 0 °C; A = 3,9083·10⁻³, B = −5,775·10⁻⁷, C = −4,183·10⁻¹²
{const cvd=r0=>t=>r0*(1+3.9083e-3*t-5.775e-7*t*t+(t<0?-4.183e-12*(t-100)*t**3:0));
 const RS={"NTCLE100E3103":t=>1e4*Math.exp(3977*(1/(t+273.15)-1/298.15)),"KTY81-210":t=>2000*(1+7.88e-3*(t-25)+1.937e-5*(t-25)**2),"PDV-P8001":e=>6e3*Math.pow(e/10,-0.6),
   PT100:cvd(100),PT1000:cvd(1000)};
 // Achsen je Sensor: [x von, x bis, Teilstriche, lineare Widerstandsachse]
 const AX={"NTCLE100E3103":[-40,125,[-25,0,25,50,75,100,125],0],"KTY81-210":[-55,150,[-50,0,50,100,150],1],"PDV-P8001":[0.1,1e4,[0.1,1,10,100,1e3,1e4],0],
   PT100:[-70,500,[0,100,200,300,400,500],1],PT1000:[-70,500,[0,100,200,300,400,500],1]};
 // Kennlinie R(T) bzw. R(E): Widerstand logarithmisch (Dekaden), Temperatur linear, Beleuchtungsstärke logarithmisch; Punkt = Arbeitspunkt
 const T=(de,en)=>`<tspan data-l="de">${de}</tspan><tspan data-l="en">${en}</tspan>`,fm=v=>v>=1e6?+(v/1e6).toPrecision(2)+"M":v>=1e3?+(v/1e3).toPrecision(2)+"k":String(+v.toPrecision(2));
 const chart=id=>(el,val,out)=>{const ldr=id==="PDV-P8001",[x0,x1,tk,lin]=AX[id],L=Math.log10;
   const xs=[...Array(81)].map((_,k)=>ldr?10**(L(x0)+(L(x1)-L(x0))*k/80):x0+(x1-x0)*k/80),rs=xs.map(RS[id]);
   // KTY81 und Platin (fast linear) mit linearer Widerstandsachse ab 0, NTC und LDR logarithmisch
   const mx=Math.max(...rs),st=10**Math.floor(L(mx)),lo=lin?0:Math.floor(L(Math.min(...rs))),hi=lin?Math.ceil(mx/st)*st:Math.ceil(L(Math.max(...rs)));
   const X=v=>40+250*(ldr?(L(v)-L(x0))/(L(x1)-L(x0)):(v-x0)/(x1-x0)),Y=r=>200-180*(lin?r/hi:(L(r)-lo)/(hi-lo||1));
   let h="";for(const r of lin?[...Array(Math.round(hi/st)+1)].map((_,k)=>k*st):[...Array(hi-lo+1)].map((_,k)=>10**(lo+k)))h+=`<line class="ld-grid" x1="40" y1="${Y(r)}" x2="290" y2="${Y(r)}"/><text class="ld-ax" x="34" y="${Y(r)+3}" text-anchor="end">${fm(r)}</text>`;
   for(const v of tk)h+=`<line class="ld-grid" x1="${X(v)}" y1="20" x2="${X(v)}" y2="200"/><text class="ld-ax" x="${X(v)}" y="213" text-anchor="middle">${T((v>=1e3?fm(v):String(v)).replace(".",","),v>=1e3?fm(v):String(v))}</text>`;
   h+=`<text class="ld-ax" x="290" y="227" text-anchor="end">${ldr?T("E in lx","E in lx"):T("ϑ in °C","ϑ in °C")}</text><text class="ld-ax" x="40" y="12" text-anchor="middle">R in Ω</text>`;
   h+=`<path class="ld-crv on dcrv" d="${xs.map((v,k)=>(k?"L":"M")+X(v).toFixed(1)+","+Y(rs[k]).toFixed(1)).join(" ")}"/>`;
   el.dataset.xk="X";el._inv=px=>{const q=Math.min(1,Math.max(0,(px-40)/250));return ldr?10**(L(x0)+q*(L(x1)-L(x0))):x0+q*(x1-x0)};
   const xp=val.X,rp=out.R;if(rp>0)h+=`<line class="ld-op" x1="${X(xp)}" y1="${Y(rp)}" x2="${X(xp)}" y2="200"/><line class="ld-op" x1="40" y1="${Y(rp)}" x2="${X(xp)}" y2="${Y(rp)}"/><circle class="ld-pt" cx="${X(xp)}" cy="${Y(rp)}" r="4.5"/>`;
   el.innerHTML=h;};
 for(const id of ["NTCLE100E3103","KTY81-210","PDV-P8001","PT100","PT1000"])def(id,{i:["U","X","RV"],chartTitle:id==="PDV-P8001"?["Kennlinie R(E)","Characteristic R(E)"]:["Kennlinie R(ϑ)","Characteristic R(ϑ)"],chart:chart(id),
   f:I=>{const r=RS[id](I.X),ub=I.U*I.RV/(r+I.RV);return {A:I.U,B:ub,R:r,UB:ub,I:I.U/(r+I.RV)*1000}},
   // Festwiderstand im Schaltbild: Wert und Farbringe (3 Ziffern, Multiplikator, Toleranz braun ±1 %), Spannung am Knoten B
   paint:(svg,val,out)=>{const v=val.RV,e=Math.floor(Math.log10(v))-2,m=Math.round(v/10**e),dg=String(Math.min(m,999)).padStart(3,"0").split("").map(Number);
     const cols=[...dg,e===-1?10:e===-2?11:e,1];svg.querySelectorAll(".rvr").forEach(r=>r.style.fill=`var(--rc${cols[+r.dataset.r]})`);
     const l=document.documentElement.lang==="en"?"en":"de",d=x=>l==="de"?x.replace(".",","):x,u=svg.querySelector(".vub");
     svg.querySelectorAll(".rvv").forEach(t=>t.textContent=d(v>=1e6?+(v/1e6).toPrecision(3)+"MΩ":v>=1e3?+(v/1e3).toPrecision(3)+"kΩ":+v.toPrecision(3)+"Ω"));
     if(u)u.textContent="UB = "+d((out.UB||0).toFixed(2))+"V";const uu=svg.querySelector(".vU");if(uu)uu.textContent="+"+d(val.U.toFixed(1))+"V"}})}

// Kennlinien durch Abtasten der Simulation: x = Eingang (an), y = Ausgang; übrige Regler wie eingestellt. Regler: U_aus(U_ein) mit Dropout,
// Referenzen: Ausgangs- bzw. Kathodenspannung über der Speisespannung, Potis/Trimmer: Schleiferspannung über der Stellung (mit Last, gestrichelt ohne Last)
{const SW={REF01:["VIN","VOUT"],REF02:["VIN","VOUT"],"LM336-2.5":["V+","CATHODE"],"LM385-2.5":["V+","CATHODE"],LM4040:["V+","CATHODE"],LM4041:["V+","CATHODE"],TL431:["V+","CATHODE"],
   "7805":["INPUT","OUTPUT"],"78L05":["INPUT","OUTPUT"],"7905":["INPUT","OUTPUT"],LM317:["INPUT","OUTPUT"],LM337:["INPUT","OUTPUT"],AMS1117:["VIN","VOUT"],MCP1700:["VIN","VOUT"],LM2596:["VIN","VOUT"],LM2576:["VIN","VOUT"],MC34063A:["VCC","VOUT"],
   PTV09A:["W","UW"],"3362P":["W","UW"],"3296W":["W","UW"]};
 for(const [id,[xk,yk]] of Object.entries(SW)){const d=SIM[id],c=CHIPS.find(c=>c.id===id);if(!d||d.chart||!c||!c.an||!c.an[xk])continue;
   const lb=k=>{const l=(c.an[k]||c.ao&&c.ao[k]||[])[k in c.an?5:4];return l?l.split("§"):[k,k]},un=k=>k in c.an?c.an[k][3]||"V":(c.ao[k]&&c.ao[k][2])||"V";
   d.chartTitle=[`Kennlinie: ${lb(yk)[0]} über ${lb(xk)[0]}`,`Characteristic: ${lb(yk)[1]} vs ${lb(xk)[1]}`];
   d.chart=(el,val)=>{const lo=anRes(c.an[xk][0],val),hi=anRes(c.an[xk][1],val),run=v=>{const I={...val,[xk]:v};return d.f(I,{},()=>0,()=>0,id)||{}};
     const pts=[...Array(61)].map((_,k)=>{const x=lo+(hi-lo)*k/60,y=run(x)[yk];return [x,typeof y==="number"?y:0]}),ys=pts.map(p=>p[1]).concat([0]);
     const curves=[{pts,on:true}];if(xk==="W")curves.push({pts:[[0,0],[100,val.U]],dash:true,label:["ohne Last","no load"]});
     let ymin=Math.min(...ys),ymax=Math.max(...ys,...(xk==="W"?[val.U]:[]));if(ymax-ymin<1e-9)ymax=ymin+1;const pad=(ymax-ymin)*0.08;
     plotXY(el,{xr:[lo,hi],yr:[ymin<0?ymin-pad:0,ymax>0?ymax+pad:0],xl:[`${lb(xk)[0]} in ${un(xk)}`,`${lb(xk)[1]} in ${un(xk)}`],yl:[`${lb(yk)[0]} in ${un(yk)}`,`${lb(yk)[1]} in ${un(yk)}`],id,
       curves,pt:[val[xk],run(val[xk])[yk]||0],drag:xk})}}}

// ── Monoflops: Triggerbedingung T je Einheit (Impuls bei steigender Flanke von T), Löschen über CLR/R (low-aktiv).
// Die echte Impulsdauer hängt von R und C ab (z. B. 74121: tw ≈ 0,7·R·C, 4538: tw ≈ R·C); in der Simulation dauert der Impuls
// zur Anschauung 1,5 s. Nachtriggerbar (74122, 74123, 74423, 4538, 4098): neuer Trigger verlängert; sonst (74121, 74221) ignoriert.
const PULSE=1500;
function mono(units,retrig,init){return {i:[...new Set(units.flatMap(u=>u.i))],init,f:(I,S)=>{const now=performance.now(),o={};S.t=S.t||{};S.T=S.T||{};
  let next=Infinity;
  units.forEach((u,j)=>{const T=u.t(I),clr=u.c?!u.c(I):false;
    if(clr)S.t[j]=0;else if(T&&!S.T[j]&&(retrig||!(S.t[j]>now)))S.t[j]=now+PULSE;
    S.T[j]=T;const on=S.t[j]>now;if(on)next=Math.min(next,S.t[j]-now);o[u.q]=on?1:0;o[u.nq]=on?0:1});
  if(next<Infinity)S.later(next+20);return o}}}
const lv1=(I,k)=>!!I[k];
def("74121",mono([{i:["~A1","~A2","B"],t:I=>(!I["~A1"]||!I["~A2"])&&!!I.B,q:"Q",nq:"~Q"}],false));
def("74122",mono([{i:["~A1","~A2","B1","B2","~CLR"],t:I=>(!I["~A1"]||!I["~A2"])&&!!I.B1&&!!I.B2&&!!I["~CLR"],c:I=>!!I["~CLR"],q:"Q",nq:"~Q"}],true,{B1:1,B2:1}));
def("74123",mono([1,2].map(n=>({i:[`~${n}A`,`${n}B`,`~${n}CLR`],t:I=>!I[`~${n}A`]&&!!I[`${n}B`]&&!!I[`~${n}CLR`],c:I=>!!I[`~${n}CLR`],q:`${n}Q`,nq:`~${n}Q`})),true));
def("74423",mono([1,2].map(n=>({i:[`~${n}A`,`${n}B`,`~${n}CLR`],t:I=>!I[`~${n}A`]&&!!I[`${n}B`],c:I=>!!I[`~${n}CLR`],q:`${n}Q`,nq:`~${n}Q`})),true));
def("74221",mono([1,2].map(n=>({i:[`~${n}A`,`${n}B`,`~${n}CLR`],t:I=>!I[`~${n}A`]&&!!I[`${n}B`],c:I=>!!I[`~${n}CLR`],q:`${n}Q`,nq:`~${n}Q`})),false));
// 4538/4098: Trigger bei +TR ↑ (−TR high) oder −TR ↓ (+TR low), d. h. steigende Flanke von +TR ∨ ¬−TR; ~R low löscht
def("4538 4098",mono([1,2].map(n=>({i:[`+TR${n}`,`−TR${n}`,`~R${n}`],t:I=>!!I[`+TR${n}`]||!I[`−TR${n}`],c:I=>!!I[`~R${n}`],q:`Q${n}`,nq:`~Q${n}`})),true,{"−TR1":1,"−TR2":1}));
def("74HC4538",mono([1,2].map(n=>({i:[`${n}A`,`~${n}B`,`~${n}R`],t:I=>!!I[`${n}A`]||!I[`~${n}B`],c:I=>!!I[`~${n}R`],q:`${n}Q`,nq:`~${n}Q`})),true));
// L293D: je Halbbrücke Y = A, wenn die zugehörige Freigabe (EN1,2 bzw. EN3,4) high ist, sonst hochohmig
def("L293D",{i:["EN1,2","1A","2A","EN3,4","3A","4A"],init:{"EN1,2":1,"EN3,4":1},
  f:I=>({"1Y":I["EN1,2"]?I["1A"]:"z","2Y":I["EN1,2"]?I["2A"]:"z","3Y":I["EN3,4"]?I["3A"]:"z","4Y":I["EN3,4"]?I["4A"]:"z"})});
