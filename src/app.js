const ICO={"▶":'<svg class="bi" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.2v9.6L10.6 6z"/></svg>',"❚❚":'<svg class="bi" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.3 1.5h2.6v9H2.3zM7.1 1.5h2.6v9H7.1z"/></svg>',"■":'<svg class="bi" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.8 1.8h8.4v8.4H1.8z"/></svg>'};   // Knopfsymbole gleich groß
const PRB=`<button type="button" class="prbtn" title="Drucken / Print" aria-label="Drucken / Print"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg></button>`;   // Druckersymbol (Bauteil-Steckbrief bzw. Rechner)
// ───────────── Seite aufbauen und bedienen ─────────────
const $=id=>document.getElementById(id),root=document.documentElement;
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const two=(de,en,tag="span",cls="")=>`<${tag}${cls?` class="${cls}"`:""} data-l="de">${esc(de)}</${tag}><${tag}${cls?` class="${cls}"`:""} data-l="en">${esc(en)}</${tag}>`;
const ol=name=>esc(name).split(" ").map(t=>{const k=t.indexOf("~");return k<0?t:t.slice(0,k)+`<span class="ol">${t.slice(k+1).replace(/~/g,"")}</span>`}).join(" ");
const ttl=x=>x.replace(/^~/,"");
const cid=c=>c.id.replace(/[^A-Za-z0-9_-]+/g,"-");   // Sprungmarke (Boards haben Leerzeichen im Namen)
const isLive=c=>!!SIM[c.id]||(wired(c,pinNames(c).length)&&!c.g.some(x=>x[0]==="opamp"||x[0]==="cmp"));
// Warum ein Chip nicht simuliert wird (Hinweiskasten unter dem Schaltbild)
const noSimWhy=c=>c.nosim?c.nosim:c.c==="mono"?["Das Zeitverhalten hängt von der externen RC-Beschaltung ab und wird nicht nachgebildet.","The timing depends on the external RC network and is not modelled."]
 :c.c==="sw"||c.s==="analog"||/4046/.test(c.id)?["Analoges Verhalten wird nicht simuliert.","Analogue behaviour is not simulated."]
 :c.hd?["Boards werden nicht simuliert.","Boards are not simulated."]
 :c.s==="cpu"?["Prozessoren und Mikrocontroller werden nicht simuliert.","Processors and microcontrollers are not simulated."]
 :c.s==="mem"?["Speicher und Busbausteine (I²C, SPI, Datenbus) werden nicht simuliert.","Memory and bus devices (I²C, SPI, data bus) are not simulated."]
 :c.s==="iface"?["Treiber, Optokoppler und Schnittstellenbausteine werden nicht simuliert.","Drivers, optocouplers and interface devices are not simulated."]
 :c.s==="mod"?["Für dieses Bauteil gibt es noch keine Simulation.","There is no simulation for this component yet."]
 :["Für diesen Baustein gibt es noch keine Simulation.","There is no simulation for this device yet."];

// Inhalte: Abschnitte je Baureihe, Unterabschnitte je Funktionsgruppe
{let navH="",secH="";
 for(const s of SERIES){const list=CHIPS.filter(c=>c.s===s.id);if(!list.length)continue;
  // Abschnitt 7: Widerstandsrechner am Anfang, LEDs nach den Dioden (eigene Unterabschnitte ohne Chipdaten)
  // Abschnitt 7: „LEDs“ = Rechner plus Bauteile der Gruppe led (eine Unterüberschrift)
  const cm=s.id==="mod",cats=Object.keys(CATS).filter(k=>list.some(c=>c.c===k)&&!(cm&&(k==="led"||k==="seg"))).flatMap(k=>cm&&k==="diode"?[k,"@led"]:[k]);if(cm)cats.splice(0,cats.length,"@rcalc","pot","@ccalc","@lcalc",...cats.filter(k=>k!=="pot"));/* Rechner und LED-Kapitel in „Bauelemente“ */const sub=cats.length>1;
  const XS={"@ccalc":[["Kondensatoren","Capacitors"],"ccalc",["Kondensatorrechner","Capacitor calculator","Kapazität aus dem Aufdruck und umgekehrt","Capacitance from the marking and back"]],
   "@lcalc":[["Spulen","Inductors"],"lcalc",["Spulenrechner","Inductor calculator","Induktivität aus SMD-Code oder Farbringen","Inductance from SMD code or colour bands"]],
   "@rcalc":[["Widerstände","Resistors"],"rcalc",["Widerstandsrechner","Resistor calculator","Widerstandswert aus den Farbringen und umgekehrt","Resistance from the colour bands and back"]],
   "@led":[["Leuchtdioden","Light-emitting diodes"],"ledcalc",["Leuchtdiodenrechner","LED calculator","Vorwiderstand, Strom und Kennlinie","Series resistor, current and characteristic"]]};
  // Menü: Unterkapitel zugeklappt, das Kapitel der aktuellen Stelle klappt automatisch auf (spy), der Pfeil klappt von Hand
  const fold=sub,cls=[s.sep?"navsep":"",sub?"navg":""].filter(Boolean).join(" ");
  navH+=`<a href="#kap${s.n}"${cls?` class="${cls}"`:""}><span data-l="de">${esc(s.de.replace(/ \(.*\)$/,""))}</span><span data-l="en">${esc(s.en.replace(/ \(.*\)$/,""))}</span>${sub?`<span class="navc" role="button" tabindex="0" data-g="${s.n}" aria-expanded="${!fold}" aria-label="Unterkapitel"></span>`:""}</a>`;
  let body=`<p class="lead" data-l="de">${esc(s.ide)}</p><p class="lead" data-l="en">${esc(s.ien)}</p>`;
  cats.forEach((k,i)=>{const id=`kap${s.n}-${i+1}`,[de,en]=XS[k]?XS[k][0]:CATS[k];
   if(sub){const sc=`subnav g${s.n}${fold?" fold":""}`;navH+=`<a class="${sc}" href="#${id}" data-l="de">${esc(de)}</a><a class="${sc}" href="#${id}-en" data-l="en">${esc(en)}</a>`;
    const CA=true?`<button type="button" class="chall" title="Alle Einträge ein-/ausklappen / Expand or collapse all entries" aria-label="Alle Einträge ein-/ausklappen / Expand or collapse all entries"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5l8 7.5 8-7.5M4 11.5l8 7.5 8-7.5"/></svg></button>`:"";
    body+=`<div class="sub allshut"><h3 id="${id}" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="de">${esc(de)}${CA}</h3><h3 id="${id}-en" class="coll" role="button" tabindex="0" aria-expanded="true" data-l="en">${esc(en)}${CA}</h3><div class="subb">`}
   if(typeof SUBI!=="undefined"&&SUBI[k])body+=`<p class="subi" data-l="de">${esc(SUBI[k][0])}</p><p class="subi" data-l="en">${esc(SUBI[k][1])}</p>`;   // Einleitung des Unterkapitels
   if(XS[k]){const T=XS[k][2];body+=`<article class="chip calc shut" id="calc-${XS[k][1]}"><div class="chh"><div><div class="chd"><span class="cid">${two(T[0],T[1])}</span></div>${two(T[2],T[3],"p","ct")}</div>${PRB}<button type="button" class="chf" aria-expanded="false" title="Ein-/ausklappen / Expand or collapse" aria-label="Ein-/ausklappen / Expand or collapse"></button></div><div class="xcalc" id="${XS[k][1]}"></div></article>`;const xk={"@led":["led","seg"]}[k];if(xk)for(const g of xk)for(const c of list.filter(c=>c.c===g))body+=chipHTML(c)}   /* Leuchtdioden: LED-Rechner, LEDs, 7-Segment-Anzeigen */else{for(const c of list.filter(c=>c.c===k))body+=chipHTML(c);body+=cmpHTML(k,list)}   /* Vergleichstabelle am Ende des Unterkapitels */
   if(sub)body+=`</div></div>`});
  secH+=`<div class="grp${s.sep?" sep":""}"><h2 id="kap${s.n}" class="coll" role="button" tabindex="0" aria-expanded="true"><span data-l="de">${esc(s.de)}</span><span data-l="en">${esc(s.en)}</span></h2><section class="doc">${body}</section></div>`}
 $("nav").querySelector('a[href="#links-h"]').insertAdjacentHTML("afterend",navH);
 const navTog=e=>{const b=e.target.closest(".navc");if(!b)return;e.preventDefault();e.stopPropagation();navMan[b.dataset.g]=b.getAttribute("aria-expanded")!=="true";navFold()};
 $("nav").addEventListener("click",navTog,true);$("nav").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("navc"))navTog(e)},true);
 $("links-h").parentNode.insertAdjacentHTML("afterend",secH)}

// Schaltzeichen für die Rechner im Maßstab und mit den Klassen der Bauteil-Schaltbilder (Strichstärke, Schrift, Norm-Unterschrift):
// deutsch nach DIN EN 60617, englisch nach IEEE 315 (ANSI); Anschlüsse links und rechts, Beschriftung darüber
function symSVG(k,la="",lb=""){const y=30,ln=(a,b)=>`<line class="w" x1="40" y1="${y}" x2="${a}" y2="${y}"/><line class="w" x1="${b}" y1="${y}" x2="160" y2="${y}"/>`;
 const both=(de,en)=>de===en?de:`<g data-l="de">${de}</g><g data-l="en">${en}</g>`;
 const zz=()=>{let d=`M74,${y}`;for(let i=0;i<6;i++)d+=` L${78.33+i*8.67},${y+(i%2?9:-9)}`;return d+` L126,${y}`};
 const plate=x=>`<line class="w" style="stroke-width:2.6" x1="${x}" y1="${y-14}" x2="${x}" y2="${y+14}"/>`,curv=x=>`<path class="w" style="stroke-width:2.6" d="M${x+5},${y-14} Q${x-3},${y} ${x+5},${y+14}"/>`;
 let b="";
 if(k==="res")b=ln(74,126)+both(`<rect class="gate" x="74" y="${y-11}" width="52" height="22"/>`,`<path class="w" d="${zz()}"/>`);
 else if(k==="cap")b=ln(96,104)+plate(96)+both(plate(104),curv(104));
 else if(k==="elko")b=both(ln(92,108)+`<rect class="gate" x="92" y="${y-14}" width="5" height="28"/><rect class="arr" x="103" y="${y-14}" width="5" height="28"/>`,ln(96,104)+plate(96)+curv(104))+`<text class="trn" x="86" y="${y-14}" text-anchor="middle">+</text>`;
 else if(k==="ind"){let d=`M76,${y}`;for(let i=0;i<4;i++)d+=` a6,6 0 0 1 12,0`;b=ln(76,124)+`<path class="w" d="${d}"/>`}
 else if(k==="led")b=ln(89,111)+`<path class="gate" d="M89,${y-11} L111,${y} L89,${y+11} Z"/><line class="w" style="stroke-width:1.8" x1="111" y1="${y-12}" x2="111" y2="${y+12}"/>`+ledArr(100,y,22,11);
 const t=(x,s,a)=>s?`<text class="trn" x="${x}" y="${y-8}" text-anchor="${a}">${s}</text>`:"";
 return `<div class="sym"><svg class="chipsvg" viewBox="34 -12 132 84" role="img" aria-label="Schaltzeichen / schematic symbol">${b}${t(40,la,"start")}${t(160,lb,"end")}`+
  `<text class="trk" x="100" y="${y+34}" text-anchor="middle"><tspan data-l="de">DIN EN 60617</tspan><tspan data-l="en">IEEE 315</tspan></text></svg></div>`}
function chipHTML(c){const nm=pinNames(c),n=nm.length,fn=pinFunc(c),tagged=!!c.hd||c.c==="mcu";   // Boards/Mikrocontroller: Funktionskästchen
 // zwei Spalten wie am Gehäuse: links Pin 1 … n/2, rechts Pin n … n/2+1 (auf schmalen Bildschirmen untereinander)
 const half=n/2,side=(list,de,en)=>`<table class="pins"><caption>${two(de,en)}</caption><tr><th class="n">Pin</th><th>Name</th>${two("Funktion","Function","th")}</tr>`
  +list.map(i=>`<tr><td class="n">${i+1}</td><td class="pnm${tagged?" tgd":""}">${tagged?tokens(nm[i]).map(t=>`<span class="tg t-${tagOf(t)}">${ol(t)}</span>`).join(" "):ol(nm[i])}</td>${two(fn[i][0],fn[i][1],"td","fn")}</tr>`).join("")+`</table>`;
 const L=R(0,half-1,i=>i),Rr=R(0,half-1,i=>n-1-i);
 // Boards: eine Tabelle je Stiftleiste (Reihenfolge wie im Bild), einreihige Gehäuse: eine Tabelle
 // Nummer je Leiste ab 1, oder nach hd[3] = [erste, letzte] Nummer (Zählung des Boards, z. B. Pico 21–40, Steckerleiste U2 9–1)
 let k=0;const pins=c.hd?c.hd.map(([sd,cnt,lab,nr])=>{const ix=R(0,cnt-1,i=>k+i),[de,en]=(lab||sd).split("§");k+=cnt;
   return side(ix,de,en||de).replace(/<td class="n">(\d+)<\/td>/g,(m,x)=>{const j=+x-1-ix[0];return `<td class="n">${nr?nr[0]+(nr[1]>=nr[0]?j:-j):j+1}</td>`})}).join("")
  :n<=2?side(R(0,n-1,i=>i),"Anschlüsse","Terminals")   // Zweipole (Dioden, Sensoren, LDR): keine Seiten
  :/^\d+ mm$/.test(c.pk||"")?side(R(0,n-1,i=>i),`Beinchen 1–${n} von links (wie im Bild)`,`Leads 1–${n} from the left (as drawn)`)   // bedrahtete LEDs: eine Reihe
  :ROWPK.test(c.pk||"")||n%2?side(R(0,n-1,i=>i),`Pin 1–${n} von links (Vorderansicht)`,`Pins 1–${n} from the left (front view)`)
  :side(L,`Linke Seite, Pin 1–${half}`,`Left side, pins 1–${half}`)+side(Rr,`Rechte Seite, Pin ${n}–${half+1}`,`Right side, pins ${n}–${half+1}`);
 const live=isLive(c),clk=!!SIM[c.id]&&!SIM[c.id].gate&&clockPins(c,SIM[c.id]).length>0;
 const nosim=live?"":`<div class="nosim" role="note"><span class="ico" aria-hidden="true">!</span><div><b>${two("Keine Simulation","No simulation")}</b> ${two(...noSimWhy(c))}</div></div>`;
 return `<article class="chip shut" id="c-${esc(cid(c))}"><div class="chh"><div><div class="chd"><span class="cid">${esc(c.id)}</span><span class="pk">${esc(c.pk||"DIP-"+n)}</span></div>
 ${two(c.t[0],c.t[1],"p","ct")}</div>${PRB}<button type="button" class="chf" aria-expanded="false" title="Ein-/ausklappen / Expand or collapse" aria-label="Ein-/ausklappen / Expand or collapse"></button></div><div class="fig" data-chip="${esc(c.id)}">${live?(c.an?two("Werte unten an den Balken einstellen, Pins antippen – die Farbe zeigt die Spannung","Set values with the bars below, tap pins – the colour shows the voltage","p","hint")
   :two("Eingänge antippen zum Umschalten"+(clk?" – Takt reagiert auf die Flanke":""),"Tap the inputs to toggle"+(clk?" – clocks react to edges":""),"p","hint")):""}</div>${nosim}
 ${two(c.d[0],c.d[1],"p")}<p class="use"><b>${two("Einsatz:","Typical use:")}</b> ${two(c.u[0],c.u[1])}</p>
 ${pairHTML(c)}${seeHTML(c)}${famHTML(c)}<details><summary>${two("Pinbelegung","Pinout")}</summary><div class="tw pinwrap">${pins}</div></details></article>`}
// Gegenstück (NPN↔PNP, N↔P-Kanal): Link, wenn das Bauteil im Atlas steht
function chipLink(id){return CHIPS.some(x=>x.id===id)?`<a href="#c-${cid({id})}" class="clink" data-id="${esc(id)}">${esc(id)}</a>`:esc(id)}
function pairHTML(c){const P=typeof PAIR!=="undefined"&&PAIR[c.id];if(!P)return "";const o=CHIPS.find(x=>x.id===P[0]),pol=c.sym,
  kind={npn:["PNP","PNP"],pnp:["NPN","NPN"],nmos:["P-Kanal","P-channel"],pmos:["N-Kanal","N-channel"]}[pol]||["",""];
 const lab=P[1]?two("Gegenstück (gängige Paarung):","Counterpart (common pairing):"):two("Komplementärtyp laut Datenblatt:","Complementary type per datasheet:");
 return `<p class="use"><b>${lab}</b> ${chipLink(P[0])} (${two(kind[0],kind[1])})</p>`}
// Siehe auch: verwandte Bauteile (gleiche Funktion in anderem Gehäuse, Gegenstück der Spannung, Nachfolger), data.js SEE
// „Gleiche Pinbelegung“: Bauteile derselben Gruppe mit identischen Pinnamen (Versorgung vereinheitlicht), Logik zusätzlich mit gleichem Gattertyp, Einzelhalbleiter im gleichen Gehäuse
var _pinEq=null;
function pinEq(c){if(!_pinEq){_pinEq={};const PEQ={LM339:"q339",LMV339:"q339",LM2901:"q339"};   /* gleiche Anschlüsse, Komparatoren im Datenblatt anders nummeriert */const AB={A:1,B:2,C:3,D:4},PN=n=>{n=n.toUpperCase().replace(/[−–]/g,"-").replace(/[\s~]+/g,"")
   .replace(/^V?OUT([A-D])$/,(m,a)=>AB[a]+"OUT").replace(/^V?IN([A-D])([+-])$/,(m,a,b)=>AB[a]+"IN"+b)   // MCP6002: VOUTA, VINA− …
   .replace(/^T(\d)(IN|OUT)$/,(m,d,x)=>"D"+x+d).replace(/^R(\d)(IN|OUT)$/,(m,d,x)=>"R"+x+d).replace(/^VS([+-])$/,"V$1");   // MAX232 ↔ MAX3232
  return {VDD:"VCC","V+":"VCC",VS:"VCC",VSS:"GND","V-":"GND"}[n]||n};
  const key=x=>{if(!x.p||/Board|Modul/.test(x.pk||""))return null;const p=x.p.split("|");if(p.length<3||x.c==="pot")return null;
   const gt=x.g?[...new Set(x.g.map(g=>g[0]))].sort().join(","):"";return [x.c,x.sym||"",x.sym?x.pk||"":"",gt,p.map(PN).join("|")].join("#")};
  CHIPS.forEach(x=>{const k=PEQ[x.id]||key(x);if(k)(_pinEq[k]=_pinEq[k]||[]).push(x)});CHIPS.forEach(x=>{const k=PEQ[x.id]||key(x);x._eq=k?_pinEq[k].filter(y=>y!==x):[]})}
 return c._eq||[]}
function seeHTML(c){const E=pinEq(c),S=((typeof SEE!=="undefined"&&SEE[c.id])||[]).filter(id=>!E.some(x=>x.id===id));let h="";
 if(E.length)h+=`<p class="use"><b>${two("Gleiche Pinbelegung:","Same pinout:")}</b> ${E.map(x=>`${chipLink(x.id)} <span class="eqt">(${two(x.t[0]+((x.pk||"")!==(c.pk||"")&&x.pk?", "+x.pk:""),x.t[1]+((x.pk||"")!==(c.pk||"")&&x.pk?", "+x.pk:""))})</span>`).join(", ")}</p>`;
 if(S.length)h+=`<p class="use"><b>${two("Siehe auch:","See also:")}</b> ${S.map(chipLink).join(", ")}</p>`;
 return h}
// Logic-Level-MOSFET: R_DS(on) im Datenblatt bei |U_GS| ≤ 4,5 V angegeben
function isLL(c){return !!(c.tr&&c.tr.rds!=null&&Math.abs(c.tr.vgs)<=4.5)}
// Vergleichstabelle je Kapitel (Transistoren, MOSFETs) aus den Datenblatt-Kennwerten tr; Spaltenköpfe sortieren
function cmpHTML(k,list){if(/^(diode|vreg|vref|opamp)$/.test(k))return cmp2HTML(k,list);const L=list.filter(c=>c.c===k&&c.tr);if(L.length<3||!/^(bjt|fet)$/.test(k))return "";
 const num=(v,u,l)=>(+(+v).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" "+u,both=(v,u)=>two(num(v,u,"de"),num(v,u,"en"));
 const H=k==="bjt"?[["Typ","Type"],["Art","Kind"],["Gehäuse","Package"],["U_CEO","V_CEO"],["I_C","I_C"],["h_FE","h_FE"],["P_tot","P_tot"]]:[["Typ","Type"],["Art","Kind"],["Gehäuse","Package"],["U_DS","V_DS"],["I_D","I_D"],["U_GS(th)","V_GS(th)"],["R_DS(on)","R_DS(on)"],["Logic-Level","Logic level"]];
 const sub=t=>esc(t).replace(/_([A-Za-z]+(?:\(\w+\))?)/,"<sub>$1</sub>");
 const row=c=>{const t=c.tr,a=x=>Math.abs(x);return k==="bjt"?[[chipLink(c.id),c.id],[c.sym.toUpperCase(),c.sym],[esc(c.pk),c.pk],[both(a(t.vce),"V"),a(t.vce)],[both(a(t.ic),"A"),a(t.ic)],[esc(String(t.hfe)),t.hfe],[both(t.pd||0,"W"),t.pd||0]]
   :[[chipLink(c.id),c.id],[c.sym==="nmos"?two("N-Kanal","N-ch"):two("P-Kanal","P-ch"),c.sym],[esc(c.pk),c.pk],[both(a(t.vds),"V"),a(t.vds)],[both(a(t.id),"A"),a(t.id)],[both(a(t.vth),"V"),a(t.vth)],[two(num(t.rds,"Ω","de")+" @ "+num(a(t.vgs),"V","de"),num(t.rds,"Ω","en")+" @ "+num(a(t.vgs),"V","en")),t.rds],[isLL(c)?two("ja","yes"):two("nein","no"),isLL(c)?1:0]]};
 return `<details class="cmp ldd"><summary>${two("Vergleichstabelle","Comparison table")}</summary><div class="tw"><table class="pins cmp-t"><tr>${H.map((h,i)=>`<th data-i="${i}" tabindex="0"><span data-l="de">${sub(h[0])}</span><span data-l="en">${sub(h[1])}</span></th>`).join("")}</tr>`+
  L.map(c=>`<tr>${row(c).map(([h,v])=>`<td data-v="${esc(String(v))}">${h}</td>`).join("")}</tr>`).join("")+`</table></div><p class="small">${two("Werte aus den Datenblättern (Beträge bei PNP/P-Kanal), Spaltenkopf antippen sortiert.","Values from the data sheets (magnitudes for PNP/P-channel); tap a column header to sort.")}</p></details>`}
// Vergleichstabellen Dioden (Kennwerte tr), Regler/Referenzen (Kennwerte des Blocks), Operationsverstärker (Anzahl, Gehäuse, Art) – nur Datenblattwerte
function cmp2HTML(k,list){const L=list.filter(c=>c.c===k);if(L.length<3)return "";
 const num=(v,u,l)=>(+(+v).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" "+u,both=(v,u)=>two(num(v,u,"de"),num(v,u,"en"));
 const sub=t=>esc(t).replace(/_([A-Za-z]+(?:\(\w+\))?)/g,"<sub>$1</sub>"),pk=c=>c.pk||("DIP-"+pinNames(c).length);
 const kind={diode:["Diode","Diode"],schottky:["Schottky","Schottky"],zener:["Z-Diode","Zener"]};
 let H,row;
 if(k==="diode"){H=[["Typ","Type"],["Art","Kind"],["Gehäuse","Package"],["U_R / U_Z","V_R / V_Z"],["I_F max","I_F max"],["U_F (bei I_F)","V_F (at I_F)"],["t_rr","t_rr"]];
  row=c=>{const t=c.tr||{},z=c.sym==="zener";return [[chipLink(c.id),c.id],[two(...(kind[c.sym]||["–","–"])),c.sym],[esc(pk(c)),pk(c)],[z?both(t.vz,"V"):both(t.vr,"V"),z?t.vz:t.vr],[both(t.ifmax*1000,"mA"),t.ifmax],
   [two(num(t.vf,"V","de")+" ("+num(t.if*1000,"mA","de")+")",num(t.vf,"V","en")+" ("+num(t.if*1000,"mA","en")+")"),t.vf],[t.trr?both(t.trr*1e9,"ns"):"–",t.trr||0]]}}
 else if(k==="opamp"){H=[["Typ","Type"],["Verstärker","Amplifiers"],["Gehäuse","Package"],["Art","Kind"]];
  row=c=>[[chipLink(c.id),c.id],[String((c.g||[]).length||1),(c.g||[]).length||1],[esc(pk(c)),pk(c)],[two(c.t[0],c.t[1]),c.t[1]]]}
 else{H=[["Typ","Type"],["Gehäuse","Package"],["Kennwerte","Ratings"],["Art","Kind"]];
  row=c=>{const sp=(c.e&&c.e[0]&&c.e[0][3]||[]).map(x=>x.split("§"));return [[chipLink(c.id),c.id],[esc(pk(c)),pk(c)],[two(sp.map(x=>x[0]).join(", "),sp.map(x=>x[1]||x[0]).join(", ")),sp.map(x=>x[0]).join()],[two(c.t[0],c.t[1]),c.t[1]]]}}
 return `<details class="cmp ldd"><summary>${two("Vergleichstabelle","Comparison table")}</summary><div class="tw"><table class="pins cmp-t"><tr>${H.map((h,i)=>`<th data-i="${i}" tabindex="0"><span data-l="de">${sub(h[0])}</span><span data-l="en">${sub(h[1])}</span></th>`).join("")}</tr>`+
  L.map(c=>`<tr>${row(c).map(([h,v])=>`<td data-v="${esc(String(v))}">${h}</td>`).join("")}</tr>`).join("")+`</table></div><p class="small">${two("Werte aus den Datenblättern, Spaltenkopf antippen sortiert.","Values from the datasheets; tap a column header to sort.","span")}</p></details>`}
// Baureihe: Tabelle der Geschwister (Spannungsstufen, Gegenstücke), Zeile des Bauteils hervorgehoben
function famHTML(c){const F=typeof FAM!=="undefined"&&FAM[c.id];if(!F)return "";const cell=(x,t="td")=>Array.isArray(x)?two(x[0],x[1],t):`<${t}>${esc(x)}</${t}>`;
 const sub=x=>esc(x).replace(/_([A-Za-z]+)/,"<sub>$1</sub>"),th=h=>`<th data-l="de">${sub(h[0])}</th><th data-l="en">${sub(h[1])}</th>`;
 return `<details class="fam"><summary>${two("Baureihe","Series")}</summary><div class="tw"><table class="pins fam-t"><tr>${F.h.map(th).join("")}</tr>`+
  F.r.map(r=>`<tr${r.includes(c.id)?' class="cur"':""}>${r.map(x=>typeof x==="string"&&x!==c.id&&CHIPS.some(y=>y.id===x)?`<td>${chipLink(x)}</td>`:cell(x)).join("")}</tr>`).join("")+`</table>${F.n?two(F.n[0],F.n[1],"p","small"):""}</div></details>`}

// Schaltbilder einsetzen
// Schaltbilder erst zeichnen, wenn ihr Eintrag aufgeklappt wird (schneller Seitenstart); renderFig auch für Druck und Prüfskript
function renderFig(f){if(f._done)return;f._done=1;const c=CHIPS.find(x=>x.id===f.dataset.chip);if(!c)return;
 const svg=drawChip(c);svg.setAttribute("aria-label",root.lang==="en"?`${c.id}: ${c.t[1]} – package with pin numbers and schematic`:`${c.id}: ${c.t[0]} – Gehäuse mit Pinnummern und Schaltbild`);
 const vb=svg.viewBox.baseVal;svg.style.maxWidth=Math.round(vb.width*(svg.classList.contains("fz")?1:1.7))+"px";   // Boards alle im gleichen Maßstab
f.prepend(svg);
 // Legende der Pinfunktionen als HTML unter dem Bild, einheitlich in drei Spalten
 if(svg._legend&&svg._legend.length){const d=document.createElement("div");d.className="lgd";d.innerHTML=svg._legend.map(([v,[de,en]])=>`<span><i style="background:var(${v})"></i>${two(de,en)}</span>`).join("");svg.after(d)}
 if(svg._panel)f.append(svg._panel);
 if(svg.querySelector(".split")&&typeof balance2==="function")requestAnimationFrame(()=>balance2(svg))}
document.querySelectorAll(".fig[data-chip]").forEach(f=>{if(!f.closest("article.chip.shut"))renderFig(f)});

// Legende der Symbole
{const rows=[["&",["UND (AND)","AND"],["Ausgang 1, wenn alle Eingänge 1 sind","Output 1 when all inputs are 1"]],
  ["≥1",["ODER (OR)","OR"],["Ausgang 1, wenn mindestens ein Eingang 1 ist","Output 1 when at least one input is 1"]],
  ["=1",["Exklusiv-ODER (XOR)","Exclusive OR (XOR)"],["Ausgang 1, wenn genau ein Eingang 1 ist","Output 1 when exactly one input is 1"]],
  ["1",["Puffer / Treiber","Buffer / driver"],["gibt den Eingang verstärkt weiter","passes the input on, amplified"]],
  ["o",["Negation (Kreis)","Negation (circle)"],["kehrt das Signal um: NAND, NOR, Inverter","inverts the signal: NAND, NOR, inverter"]],
  ["st",["Schmitt-Trigger","Schmitt trigger"],["Eingang mit Hysterese","input with hysteresis"]],
  ["oc",["Open Collector","Open collector"],["Ausgang zieht nur nach Masse, Pull-up nötig","output only pulls low, needs a pull-up"]],
  ["tri",["Tri-State","3-state"],["Ausgang kann hochohmig werden","output can go high-impedance"]],
  ["clk",["Takteingang","Clock input"],["reagiert auf die Flanke, mit Kreis auf die fallende","edge-triggered; with a circle on the falling edge"]],
  ["ovl",["Überstrich","Overline"],["Signal ist low-aktiv, z. B. CLR","signal is active low, e.g. CLR"]]];
 // beide Normen nebeneinander: Spalte DIN EN 60617 (Rechteck) und ANSI/IEEE Std 91 (Kennform), unabhängig von der Sprache
 let h=`<tr><th>DIN EN 60617</th><th>ANSI/IEEE 91</th><th>${two("Bedeutung","Meaning")}</th></tr>`;
 rows.forEach(([k,a,b])=>h+=`<tr><td data-s="${k}" data-n="de"></td><td data-s="${k}" data-n="en"></td><td><b>${two(a[0],a[1])}</b><br><span class="small">${two(b[0],b[1])}</span></td></tr>`);
 $("legend").innerHTML=h;
 $("legend").querySelectorAll("td[data-s]").forEach(td=>{const k=td.dataset.s,nn=td.dataset.n;
  const s=el("svg",{viewBox:"0 0 64 34",class:"chipsvg"}),g=el("g",{},s);
  if(k==="ovl"){label(g,"~CLR",14,22,"start",11)}
  else if(k==="clk"){el("rect",{x:20,y:4,width:30,height:26,class:"gate"},g);el("path",{d:"M20,10 l6,4 l-6,4",class:"clk"},g);el("line",{x1:6,y1:14,x2:20,y2:14,class:"w"},g);
   el("circle",{cx:17.5,cy:25,r:2.5,class:"bub"},g);el("path",{d:"M20,21 l6,4 l-6,4",class:"clk"},g);el("line",{x1:6,y1:25,x2:15,y2:25,class:"w"},g)}
  else{const t=k==="o"?"nand":k==="st"?"buf":k==="oc"?"buf":k==="tri"?"tri":k==="1"?"buf":k==="&"?"and":k==="≥1"?"or":"xor";
   const o={st:k==="st",oc:k==="oc"};el("line",{x1:4,y1:12,x2:20,y2:12,class:"w"},g);if(!["1","st","oc","tri"].includes(k))el("line",{x1:4,y1:24,x2:20,y2:24,class:"w"},g);
   gateBox(g,t,20,4,30,26,o,true);
   // Tri-State: Freigabe EN – IEC als beschrifteter Eingang im Rechteck, ANSI von oben an die Schräge des Dreiecks
   if(k==="tri"){if(nn==="de"){el("line",{x1:4,y1:24,x2:20,y2:24,class:"w"},g);el("text",{x:22,y:26.5,class:"ep","font-size":6},g).textContent="EN"}
     else{const t2=Math.max(0,(26-30*1.1)/2),yy=4+t2+(17-4-t2)/2;el("line",{x1:35,y1:0,x2:35,y2:yy,class:"w"},g)}}
   if(k==="o")el("circle",{cx:52.5,cy:17,r:2.5,class:"bub"},g);el("line",{x1:k==="o"?55:50,y1:17,x2:62,y2:17,class:"w"},g)}
  s.querySelectorAll(`[data-l="${nn==="de"?"en":"de"}"]`).forEach(e=>e.remove());s.querySelectorAll("[data-l]").forEach(e=>e.removeAttribute("data-l"));
  td.append(s)})}

// Kennzahlen und Suchliste
// Bausteine = Kapitel 1–6 (ICs), Bauelemente = Kapitel 7 und 8 (Bauteile und Boards)
{const bauel=c=>c.s==="mod"||c.s==="brd",nb=CHIPS.filter(c=>!bauel(c)).length,ne=CHIPS.length-nb;
 $("stats").innerHTML=`<div><b>${nb}</b>${two("Bausteine","devices")}</div><div><b>${ne}</b>${two("Bauelemente und Boards","components and boards")}</div><div><b>${CHIPS.filter(isLive).length}</b>${two("Simulationen","simulations")}</div>`}
$("chiplist").innerHTML=CHIPS.map(c=>`<option value="${esc(c.id)}" label="${esc(c.t[0])}">`).join("");

// Seitenmenü: auf dem Handy eine Schublade (.open), auf breiten Bildschirmen fest links –
// dort klappt ☰ es ein und aus (html.navoff, gemerkt in localStorage)
const wideNav=matchMedia('(min-width:1100px)');
function syncNav(){const w=wideNav.matches,on=w?!root.classList.contains('navoff'):$('nav').classList.contains('open');
 $('menuBtn').setAttribute('aria-expanded',on);$('nav').setAttribute('aria-hidden',!on);$('menuBtn').textContent=!w&&on?'✕':'☰'}
function menu(o){$('nav').classList.toggle('open',o);$('shade').classList.toggle('open',o);syncNav()}
wideNav.addEventListener('change',syncNav);syncNav();
$('menuBtn').onclick=()=>{if(wideNav.matches){const off=root.classList.toggle('navoff');try{localStorage.setItem(KEY+'navoff',off?'1':'0')}catch(x){}syncNav()}
 else menu(!$('nav').classList.contains('open'))};
$('shade').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// Abschnitte auf-/zuklappen (Überschrift antippen); Sprünge klappen das Ziel auf
const grps=()=>[...document.querySelectorAll('.grp')].filter(g=>g.firstElementChild.classList.contains('coll')&&g.firstElementChild.id!=='projekt-h');   // „Projekt“ bleibt beim Alle-Einklappen offen
function openSec(g,o){g.classList.toggle('closed',!o);g.firstElementChild.setAttribute('aria-expanded',String(o));allLabel()}
function allLabel(){const b=$('allBtn'),open=grps().every(g=>!g.classList.contains('closed'));b.dataset.open=open?'1':'';
 b.innerHTML=(open?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5l8-7.5 8 7.5M4 12.5l8-7.5 8 7.5"/></svg><span class="tx"><span data-l="de">Alle einklappen</span><span data-l="en">Collapse all</span></span>'
  :'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5l8 7.5 8-7.5M4 11.5l8 7.5 8-7.5"/></svg><span class="tx"><span data-l="de">Alle aufklappen</span><span data-l="en">Expand all</span></span>');
 b.title=root.lang==='en'?(open?'Collapse all':'Expand all'):(open?'Alle einklappen':'Alle aufklappen')}
$('allBtn').onclick=e=>{e.stopPropagation();const o=!$('allBtn').dataset.open;grps().forEach(g=>openSec(g,o));if(o)document.querySelectorAll('.sub.closed').forEach(u=>openSub(u,true));spy()};
document.querySelectorAll('h2.coll').forEach(h=>{h.onclick=()=>{openSec(h.parentNode,h.parentNode.classList.contains('closed'));spy()};
 h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}});
// Unterabschnitte (Funktionsgruppen) ebenso, beide Sprachüberschriften schalten denselben Bereich
function openSub(u,o){u.classList.toggle('closed',!o);u.querySelectorAll(':scope>h3.coll').forEach(h=>h.setAttribute('aria-expanded',String(o)))}
document.querySelectorAll('.sub>h3.coll').forEach(h=>{h.onclick=e=>{if(e&&e.target.closest('.prbtn,.chall'))return;{const ca=h.querySelector('.chall');if(ca){ca.click();return}}   /* Kopf antippen = alle Einträge ein-/ausklappen */openSub(h.parentNode,h.parentNode.classList.contains('closed'));spy()};
 h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}});
const openFor=t=>{const ac=t&&t.closest&&t.closest('article.chip');if(ac&&ac.classList.contains('shut'))shut(ac,false);const g=t&&t.closest('.grp');if(g&&g.classList.contains('closed'))openSec(g,true);
 const u=t&&t.closest('.sub');if(u&&u.classList.contains('closed'))openSub(u,true)};
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>openFor(document.querySelector(a.getAttribute('href')))));
{const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t){openFor(t);requestAnimationFrame(()=>t.scrollIntoView())}}
allLabel();

// Menü: aktuellen Abschnitt markieren, Fortschrittsbalken oben
const navA=[...document.querySelectorAll('#nav a[href^="#"]')],navT=navA.map(a=>document.querySelector(a.getAttribute('href')));
let jumped=-1,jumpAt=0;
navA.forEach((a,i)=>a.addEventListener('click',()=>{menu(false);jumped=i;jumpAt=Date.now();setTimeout(spy,50)}));
const scroller=()=>document.body.scrollHeight>document.body.clientHeight&&getComputedStyle(document.body).overflowY!=='visible'?document.body:document.scrollingElement;
// Menü-Gruppen: offen = von Hand geöffnet, sonst das Kapitel, in dem man gerade liest
const navMan={};let navCur=null;
function navFold(){document.querySelectorAll('#nav .navc').forEach(b=>{const g=b.dataset.g,o=g in navMan?navMan[g]:g===navCur;
  if(b.getAttribute('aria-expanded')!==String(o)){b.setAttribute('aria-expanded',o);document.querySelectorAll('#nav .subnav.g'+g).forEach(a=>a.classList.toggle('fold',!o))}})}
function spy(){const lim=document.querySelector('h1').getBoundingClientRect().bottom+100;let k=-1,last=-1,cg=null;
 navT.forEach((t,i)=>{if(!t||!t.offsetParent||t.getBoundingClientRect().top>lim)return;const a=navA[i],m=/(?:^| )g(\d+)/.exec(a.className)||/^#kap(\d+)$/.exec(a.getAttribute('href'));cg=m?m[1]:null});
 if(cg!==navCur){navCur=cg;navFold()}
 navT.forEach((t,i)=>{if(!t||!t.offsetParent||!navA[i].offsetParent)return;last=i;if(t.getBoundingClientRect().top<=lim)k=i});
 const se=scroller();if(se.scrollTop+se.clientHeight>=se.scrollHeight-2)k=last;
 if(k<0)k=0;if(jumped>=0&&Date.now()-jumpAt<800)k=jumped;
 navA.forEach((a,i)=>a.classList.toggle('cur',i===k));
 const max=se.scrollHeight-se.clientHeight;$('prog').style.transform='scaleX('+(max>0?Math.min(1,se.scrollTop/max):0)+')'}
addEventListener('scroll',e=>{if(e.target&&e.target.id==='nav')return;spy()},{capture:true,passive:true});
addEventListener('resize',spy);spy();
document.addEventListener('click',()=>setTimeout(spy,350));

// Sprache und Darstellung (im Browser gemerkt)
const THEME={de:['Automatisch','Hell','Dunkel'],en:['Automatic','Light','Dark']};
// Globaler Takt: schaltet alle Takteingänge der bedienbaren Schaltbilder im gewählten Rhythmus um
{let timer=null,lvl=0;const btn=$('clkBtn'),hz=$('clkHz'),bar=$('clkbar');
 try{const v=localStorage.getItem(KEY+'clkHz');if(v&&[...hz.options].some(o=>o.value===v))hz.value=v}catch(x){}
 const tick=()=>{lvl^=1;bar.classList.toggle('tick',!!lvl);   // „Takt“ leuchtet im Takt grün

   document.querySelectorAll('svg.live').forEach(s=>{if(s._clk)s._clk.forEach(p=>s._set(p,lvl))})};
 const start=()=>{clearInterval(timer);timer=setInterval(tick,500/+hz.value)};
 window.clkLabel=()=>{const on=!!timer,en=root.lang==='en';btn.innerHTML=on?`${ICO['■']}<span class="fw"> ${en?'Stop':'Stopp'}</span>`:`${ICO['▶']}<span class="fw"> Start</span>`;btn.setAttribute('aria-pressed',String(on));
   btn.setAttribute('aria-label',en?(on?'Stop clock':'Start clock'):(on?'Takt anhalten':'Takt starten'));btn.title=btn.getAttribute('aria-label');hz.title=en?'Clock frequency':'Taktfrequenz';hz.setAttribute('aria-label',en?'Clock frequency':'Taktfrequenz');
   [...hz.options].forEach(o=>o.textContent=(en?o.value:o.value.replace('.',','))+' Hz')};
 btn.onclick=()=>{if(timer){clearInterval(timer);timer=null;bar.classList.remove('tick')}else{start();tick()}clkLabel()};
 hz.onchange=()=>{try{localStorage.setItem(KEY+'clkHz',hz.value)}catch(x){}if(timer)start()};
 clkLabel()}
function langTexts(){const en=root.lang==='en';window.clkLabel&&clkLabel();[...$('sTheme').options].forEach((o,i)=>o.textContent=THEME[en?'en':'de'][i]);
 $('q').placeholder=en?'Number or function, e.g. 74595 or NAND':'Nummer oder Funktion, z. B. 74595 oder NAND';$('q').setAttribute('aria-label',en?'Find a chip':'Chip suchen');
 $('menuBtn').setAttribute('aria-label',en?'Menu':'Menü');allLabel()}
$('sLang').value=root.lang;langTexts();
// Sprachwechsel ohne Springen: ein in beiden Sprachen sichtbares Element oben im Bild bleibt an seiner Stelle
function keepView(fn){const hb=$('h1')?.getBoundingClientRect().bottom||64,m=document.querySelector('main').getBoundingClientRect();
  let anc=null;for(const dy of [12,40,80,140,220])for(const dx of [.3,.5,.7]){
    for(const e of document.elementsFromPoint(m.left+m.width*dx,hb+dy)){if(e.closest('#nav,#shade,h1,#menuBtn'))continue;
      let a=e;while(a&&a.closest('[data-l]'))a=a.parentElement;if(a&&a!==document.body&&a.tagName!=='MAIN'&&a.tagName!=='HTML'){anc=a;break}}
    if(anc)break}
  const t0=anc?anc.getBoundingClientRect().top:0;fn();
  if(anc)window.scrollBy({top:anc.getBoundingClientRect().top-t0,behavior:'instant'})}
$('sLang').onchange=e=>{keepView(()=>{root.lang=e.target.value;langTexts()});spy();try{localStorage.setItem(KEY+'lang',root.lang)}catch(x){}};
$('sTheme').value=root.dataset.theme||'auto';
$('sTheme').onchange=e=>{const m=e.target.value;if(m==='auto'){delete root.dataset.theme;root.style.colorScheme=''}else{root.dataset.theme=m;root.style.colorScheme=m}
 try{localStorage.setItem(KEY+'theme',m)}catch(x){}};   // Schaltbilder nutzen CSS-Variablen und färben sich selbst um

// Suche: springt zum Chip und klappt seinen Abschnitt auf
// Suche: Nummer (auch mit Präfix 74HC…, SN…, CD…) oder Funktion („NAND“, „Zähler“, „shift register“)
const norm=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const GKEY={and:"and und",nand:"nand",or:"or oder",nor:"nor",xor:"xor exor exklusiv-oder exclusive-or",xnor:"xnor",inv:"inverter not nicht",buf:"buffer puffer treiber",
 tri:"tri-state 3-state treiber buffer",darl:"darlington treiber driver",opamp:"opamp op-amp operationsverstarker operational amplifier",cmp:"komparator comparator",bidir:"transceiver bidirektional bidirectional"};
const SIDX=CHIPS.map(c=>{const s=SERIES.find(x=>x.id===c.s);
 return {c,id:norm(c.id),t:norm(c.t.join(" ")),x:norm([...c.d,...c.u,...CATS[c.c],s.de,s.en,...(c.g||[]).map(g=>GKEY[g[0]]||g[0]),c.g&&c.g.some(g=>g[3]&&g[3].oc)?"open collector":"",c.g&&c.g.some(g=>g[3]&&g[3].st)?"schmitt-trigger":"",c.pk||"",pinNames(c).join(" "),c.sym||"",{npn:"npn bipolar",pnp:"pnp bipolar",nmos:"n-kanal n-channel mosfet",pmos:"p-kanal p-channel mosfet"}[c.sym]||"",isLL(c)?"logic-level logic level":"",(typeof PAIR!=="undefined"&&PAIR[c.id]?PAIR[c.id][0]:""),...((typeof SEE!=="undefined"&&SEE[c.id])||[])].join(" "))}});
function findChips(q){q=norm(q.trim());if(!q)return [];
 const n=q.replace(/^(sn|cd|hef|mc1)(?=\d)/,"").replace(/^74(ls|hct|hc|als|act|ac|lvc|f)/,"74").replace(/b$/,"");
 const ex=SIDX.find(e=>e.id===n||e.id.replace(/^(lm|ne|tl)/,"")===n);if(ex)return [ex.c];
 const words=q.split(/\s+/),score=e=>{let sc=0;for(const w of words){const wn=w.replace(/^74(ls|hct|hc|als|act|ac|lvc|f)/,"74");
   if(wn.length>1&&e.id.startsWith(wn))sc+=3;else if(e.t.includes(w))sc+=2;else if(e.x.includes(w))sc+=1;else return 0}return sc};
 return SIDX.map(e=>[e,score(e)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0].c)}
function goChip(c){const a=$('c-'+cid(c));a&&shut(a,false);a&&a.closest(".sub")?.querySelector(".xcalc.shut")&&0;openFor(a);$('q').blur();
 requestAnimationFrame(()=>{a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
  a.classList.remove('flash');void a.offsetWidth;a.classList.add('flash');history.replaceState(null,'','#c-'+cid(c));setTimeout(spy,600)})}
$('find').onsubmit=e=>{e.preventDefault();const q=$('q').value,list=findChips(q),m=$('findmsg'),r=$('findres');r.innerHTML="";
 if(!list.length){m.textContent=root.lang==='en'?`No device found for “${q}”.`:`Kein Baustein zu „${q}“ gefunden.`;return}
 if(list.length===1){m.textContent="";goChip(list[0]);return}
 m.textContent=root.lang==='en'?`${list.length} devices found:`:`${list.length} Bausteine gefunden:`;
 r.innerHTML=list.map(c=>`<a href="#c-${esc(cid(c))}" data-id="${esc(c.id)}"><b>${esc(c.id)}</b>${two(c.t[0],c.t[1])}</a>`).join("")};
$('findres').onclick=e=>{const a=e.target.closest('a[data-id]');if(!a)return;e.preventDefault();goChip(CHIPS.find(c=>c.id===a.dataset.id))};
$('q').oninput=()=>{$('findmsg').textContent="";$('findres').innerHTML=""};

// Normreihen nach IEC 60063 (Mantissen); snap() liefert den nächstgelegenen Wert (logarithmisch), k Schritte weiter
const ES={E6:[10,15,22,33,47,68],E12:[10,12,15,18,22,27,33,39,47,56,68,82],E24:[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91],
 E48:[100,105,110,115,121,127,133,140,147,154,162,169,178,187,196,205,215,226,237,249,261,274,287,301,316,332,348,365,383,402,422,442,464,487,511,536,562,590,619,649,681,715,750,787,825,866,909,953],
 E96:[100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976]};
// nächster Wert der Reihe (logarithmisch), k = Schritte vor/zurück
const snap=(v,list,k=0)=>{if(!(v>0))return v;const d=list[0]>=100?100:10;let e=Math.floor(Math.log10(v)+1e-9);const m=v/10**e*d;
  let i=0,b=1e9;[...list,list[0]*10].forEach((x,j)=>{const q=Math.abs(Math.log(x/m));if(q<b){b=q;i=j}});i+=k;
  while(i>=list.length){i-=list.length;e++}while(i<0){i+=list.length;e--}return list[i]*10**e/d};

// ───────────── Widerstandsrechner: Farbringe nach IEC 60062:2016 (3–6 Ringe). Ringe am Widerstand oder an ihrem Wertefeld wischen,
// in ein Wertefeld tippen und einen Wert eingeben, oder unten den Gesamtwert eingeben ─────────────
{const C=[["schwarz","black",0,1,null,250],["braun","brown",1,10,1,100],["rot","red",2,100,2,50],["orange","orange",3,1e3,0.05,15],
  ["gelb","yellow",4,1e4,0.02,25],["grün","green",5,1e5,0.5,20],["blau","blue",6,1e6,0.25,10],["violett","violet",7,1e7,0.1,5],
  ["grau","grey",8,1e8,0.01,1],["weiß","white",9,1e9,null,null],["gold","gold",null,0.1,5,null],["silber","silver",null,0.01,10,null]];
 const LIGHT=new Set([3,4,8,9,10,11]);   // helle Ringfarben: dunkle Schrift
 const OPT={dig:[0,1,2,3,4,5,6,7,8,9],dig1:[1,2,3,4,5,6,7,8,9],mul:[0,1,2,3,4,5,6,7,8,9,10,11],tol:[1,2,3,4,5,6,7,8,10,11],tcr:[0,1,2,3,4,5,6,7,8]};
 const NAME={dig1:["1. Ziffer","1st digit"],dig2:["2. Ziffer","2nd digit"],dig3:["3. Ziffer","3rd digit"],mul:["Multiplikator","Multiplier"],tol:["Toleranz","Tolerance"],tcr:["Temp.-Koeff.","Temp. coeff."]};
 const LAY={3:["dig1","dig2","mul"],4:["dig1","dig2","mul","tol"],5:["dig1","dig2","dig3","mul","tol"],6:["dig1","dig2","dig3","mul","tol","tcr"]};
 const POS=Object.fromEntries([3,4,5,6].map(n=>[n,ringF(n).map(f=>120+f*220)]));   // Ringmitten wie bei echten Widerständen: 1. Ring auf der linken Kappe, Wertringe dicht folgend; Toleranz (und TK) an der rechten Kappe
 const opts=k=>k==="dig1"?OPT.dig1:k.startsWith("dig")?OPT.dig:OPT[k];
 const fmtN=(v,l)=>(+v.toPrecision(4)).toString().replace(".",l==="de"?",":".");
 const UNITS=[[1e9,"GΩ"],[1e6,"MΩ"],[1e3,"kΩ"],[1,"Ω"]],unitOf=v=>UNITS.find(([d])=>v>=d)||UNITS[3];
 const fmtR=(v,l)=>{const [d,u]=unitOf(v);return fmtN(v/d,l)+" "+u};
 const chip=(k,c,l)=>{const e=C[c];if(k.startsWith("dig"))return String(e[2]);if(k==="mul")return "×"+fmtR(e[3],l).replace(" "," ");
   if(k==="tol")return "±"+fmtN(e[4],l)+" %";return e[5]+"\u202fppm"};
 let n=4,st={dig1:4,dig2:7,dig3:0,mul:2,tol:10,tcr:1},ser="";

 const R=$("rcalc");
 R.innerHTML=`<p data-l="de">Ringe am Widerstand oder an ihrem Wertefeld nach oben oder unten wischen (am Rechner: Mausrad oder Pfeiltasten), ins Wertefeld tippen und eine Zahl eingeben – oder unten den Gesamtwert. Farben, Ziffern, Multiplikatoren, Toleranzen und Temperaturkoeffizienten nach IEC 60062; bei drei Ringen gilt ±20 %.</p>
  <p data-l="en">Swipe a ring up or down on the resistor or on its value box (on a computer: mouse wheel or arrow keys), tap a value box and type a number – or enter the total value below. Colours, digits, multipliers, tolerances and temperature coefficients per IEC 60062; three rings mean ±20 %.</p>
  <div class="rc-tabs" role="tablist">${[3,4,5,6].map(k=>`<button type="button" role="tab" data-n="${k}">${k} ${two("Ringe","rings")}</button>`).join("")}</div>
  <div class="rc-wrap"><div class="pic-row"><svg class="rc-svg" viewBox="0 4 460 112" role="img" aria-label="Widerstand / resistor"></svg>${symSVG("res")}</div><div class="rc-chips"></div></div>
  <div class="rc-f2"><div><label class="rc-lab"><span data-l="de">Widerstandswert</span><span data-l="en">Resistance</span></label>
  <div class="rc-in"><input class="rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="rc-unit" aria-label="Einheit / unit">${UNITS.slice().reverse().map(([d,u])=>`<option value="${d}">${u}</option>`).join("")}</select></div></div>
  <div><label class="rc-lab" for="rcSer">${two("Normreihe","E series")}</label><select id="rcSer" class="rc-sel"><option value="" data-de="keine E-Reihe" data-en="no E series"></option>${Object.keys(ES).map(k=>`<option value="${k}" data-de="${k} (±${{E6:20,E12:10,E24:5,E48:2,E96:1}[k]} %)" data-en="${k} (±${{E6:20,E12:10,E24:5,E48:2,E96:1}[k]} %)"></option>`).join("")}</select></div></div>
  <div class="rc-res"></div>`;
 const sel=R.querySelector("#rcSer"),svg=R.querySelector("svg"),chips=R.querySelector(".rc-chips"),res=R.querySelector(".rc-res"),inp=R.querySelector(".rc-val"),uni=R.querySelector(".rc-unit");
 const value=()=>{const d=LAY[n].filter(k=>k.startsWith("dig")).map(k=>C[st[k]][2]).join("");return +d*C[st.mul][3]};
 const tol=()=>n===3?20:C[st.tol][4];
 const BODY=resBody(120,60,220);   // Körper in realen Proportionen (render.js), Ringe nach ringF
 function draw(){const L=LAY[n],xs=POS[n],cw=440/L.length,l=root.lang;
  // Widerstand mit Ringen; die Wertefelder darunter stehen in derselben Reihenfolge
  let h=`<defs><clipPath id="rcClip"><path d="${BODY}"/></clipPath><linearGradient id="rcShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--rc9);stop-opacity:.35"/><stop offset=".45" style="stop-color:var(--rc9);stop-opacity:0"/><stop offset="1" style="stop-color:var(--rc0);stop-opacity:.18"/></linearGradient></defs>
   <line class="rc-lead" x1="6" y1="60" x2="120" y2="60"/><line class="rc-lead" x1="340" y1="60" x2="454" y2="60"/><path class="rc-body" d="${BODY}"/><g clip-path="url(#rcClip)">`;
  L.forEach((k,i)=>h+=`<rect x="${xs[i]-RING_W*110}" y="18" width="${RING_W*220}" height="84" style="fill:var(--rc${st[k]})"/>`);
  h+=`<path d="${BODY}" fill="url(#rcShade)"/></g><path class="rc-edge" d="${BODY}"/>`;
  L.forEach((k,i)=>{const x=xs[i],cx=10+(i+.5)*cw;h+=`<rect class="rc-hit" data-k="${k}" x="${x-10}" y="10" width="20" height="96"/>`});
  svg.innerHTML=h;
  // Wertefelder: eingebbar, wischbar, Ringname und Farbe darunter
  chips.style.setProperty("--n",L.length);chips.dataset.n=L.length;
  chips.innerHTML=L.map(k=>{const c=st[k];return `<div class="rc-cell" data-k="${k}"><input class="rc-chip ${LIGHT.has(c)?"dk":"lt"}" style="background:var(--rc${c})" value="${chip(k,c,l)}" inputmode="${k.startsWith("dig")?"numeric":"text"}" autocomplete="off" aria-label="${NAME[k][l==="en"?1:0]}">
    <span class="rn">${n===6&&k==="mul"?two("Multipl.","Multipl."):two(NAME[k][0],NAME[k][1])}</span><span class="rn">${two(C[c][0],C[c][1])}</span></div>`}).join("");
  const v=value(),t=tol(),tc=n===6?` · ${C[st.tcr][5]} ppm/K`:"";
  sel.querySelectorAll("option").forEach(o=>{o.textContent=o.dataset[l==="en"?"en":"de"]});sel.value=ser;
  res.innerHTML=`<b>${two(fmtR(v,"de")+" ± "+fmtN(t,"de")+" %",fmtR(v,"en")+" ± "+fmtN(t,"en")+" %")}</b><span>${(()=>{const pr=Math.min(8,Math.max(4,Math.ceil(2-Math.log10(t/100)))),R=(x,l)=>{const [d,u]=unitOf(x);return (+(x/d).toPrecision(pr)).toString().replace(".",l==="de"?",":".")+" "+u};return two(R(v*(1-t/100),"de")+" bis "+R(v*(1+t/100),"de")+tc,R(v*(1-t/100),"en")+" to "+R(v*(1+t/100),"en")+tc)})()}</span>${ser?`<span class="rc-es">${(()=>{const e=snap(v,ES[ser]),d=(e/v-1)*100,ds=(l)=>(d>0?"+":"−")+fmtN(Math.round(Math.abs(d)*10)/10,l)+" %";return Math.abs(d)<1e-7?two(`ist ein ${ser}-Wert`,`is an ${ser} value`):two(`nächster ${ser}-Wert: `,`nearest ${ser} value: `)+`<b class="rc-e">${two(fmtR(e,"de"),fmtR(e,"en"))}</b>`+two(` (${ds("de")})`,` (${ds("en")})`)})()}</span>`:""}`;
  R.querySelectorAll(".rc-tabs button").forEach(b=>b.setAttribute("aria-selected",String(+b.dataset.n===n)));
  if(document.activeElement!==inp&&document.activeElement!==uni){const [d]=unitOf(v);uni.value=d;inp.value=fmtN(v/d,l)}}
 const step=(k,d)=>{const o=opts(k),i=o.indexOf(st[k]);st[k]=o[(i+d+o.length)%o.length];draw()};
 R.querySelector(".rc-tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;const v=value();n=+b.dataset.n;setVal(v);draw()};
 sel.onchange=()=>{ser=sel.value;draw()};
 // Wischen: senkrecht ziehen, je 18 px ein Schritt (nach oben = nächste Farbe); ein Tippen ohne Wischen auf ein Wertefeld öffnet die Eingabe
 let drag=null;
 R.addEventListener("pointerdown",e=>{const t=e.target.closest(".rc-hit,.rc-cell");if(!t||document.activeElement===e.target)return;
   drag={k:t.dataset.k,y:e.clientY,moved:false,cell:t.classList.contains("rc-cell")};e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch(x){}});
 R.addEventListener("pointermove",e=>{if(!drag)return;const d=e.clientY-drag.y;if(Math.abs(d)>=18){step(drag.k,d<0?1:-1);drag.y=e.clientY;drag.moved=true}});
 R.addEventListener("pointerup",e=>{if(drag&&drag.cell&&!drag.moved){const c=chips.querySelector(`.rc-cell[data-k="${drag.k}"] input`);if(c){c.focus();c.select()}}drag=null});
 R.addEventListener("pointercancel",()=>drag=null);
 R.addEventListener("wheel",e=>{const t=e.target.closest(".rc-hit,.rc-cell");if(!t)return;e.preventDefault();step(t.dataset.k,e.deltaY<0?1:-1)},{passive:false});
 chips.addEventListener("keydown",e=>{const c=e.target.closest(".rc-cell");if(!c)return;
   if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const k=c.dataset.k;step(k,e.key==="ArrowUp"?1:-1);chips.querySelector(`.rc-cell[data-k="${k}"] input`).focus()}
   else if(e.key==="Enter")e.target.blur()});
 // Eingabe in ein Wertefeld: Ziffer, Multiplikator (z. B. 1k, 100, 0,1), Toleranz in % oder Temperaturkoeffizient in ppm/K
 const num=t=>{t=t.replace(/[×x±%Ω\s]|ppm.*$/gi,"").replace(",",".");const m=/^(\d*\.?\d*)([kKmMgG]?)$/.exec(t);if(!m||!m[1])return NaN;return parseFloat(m[1])*({"":1,k:1e3,K:1e3,m:1e6,M:1e6,g:1e9,G:1e9}[m[2]])};
 chips.addEventListener("change",e=>{const c=e.target.closest(".rc-cell");if(!c)return;const k=c.dataset.k,v=num(e.target.value),near=(a,b)=>a!=null&&Math.abs(a-b)<=1e-9*Math.max(1,b);
   const hit=opts(k).find(i=>k.startsWith("dig")?C[i][2]===v:k==="mul"?near(C[i][3],v):k==="tol"?near(C[i][4],v):C[i][5]===v);
   if(hit!=null)st[k]=hit;draw()});
 // Gesamtwert mit Einheit; Kurzformen wie 4k7, 1M5, 470R
 function parse(t){t=t.trim().replace(/Ω|ohm/gi,"").replace(/\s/g,"").replace(",",".");const m=/^(\d*\.?\d*)([RrkKmMgG]?)(\d*)$/.exec(t);if(!m||!(m[1]||m[3]))return null;
  const mul={"":+uni.value,r:1,R:1,k:1e3,K:1e3,m:1e6,M:1e6,g:1e9,G:1e9}[m[2]];const nn=m[3]?parseFloat((m[1]||"0")+"."+m[3]):parseFloat(m[1]);return nn*mul}
 function setVal(v){if(!(v>0))return;const nd=n>=5?3:2;let e=Math.floor(Math.log10(v))-(nd-1);if(Math.round(v/10**e)>=10**nd)e++;
  e=Math.max(-2,Math.min(9,e));const mant=Math.max(10**(nd-1),Math.min(10**nd-1,Math.round(v/10**e)));
  const ds=String(mant).split("").map(Number);st.dig1=ds[0];st.dig2=ds[1];if(nd===3)st.dig3=ds[2];st.mul=e>=0?e:e===-1?10:11}
 const fromInput=()=>{const v=parse(inp.value);if(v){setVal(v);draw()}};
 inp.addEventListener("input",fromInput);uni.addEventListener("change",fromInput);
 inp.addEventListener("change",()=>{const v=value(),[d]=unitOf(v);uni.value=d;inp.value=fmtN(v/d,root.lang)});
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:["lang"]});   // Komma/Punkt in den Feldern nach Sprache
 draw()}

// ───────────── LEDs: Farben mit typischen Kennwerten, Anschlussbild und Simulation „Spannungsquelle – Vorwiderstand – LED“.
// Vereinfachtes Diodenmodell: U_F(I) = n·U_T·ln(I/I_S + 1) + I·R_B, I_S so gewählt, dass U_F(20 mA) dem typischen Wert entspricht ─────────────
{const LED=[// [de, en, Wellenlänge de, en, U_F typ. bei 20 mA, Bereich de, Material de, en, n·U_T, Bahnwiderstand]
  ["Infrarot","Infrared","850–940 nm","850–940 nm",1.3,"1,2–1,5","GaAs, AlGaAs","GaAs, AlGaAs",.045,4],
  ["Rot","Red","620–630 nm","620–630 nm",2.0,"1,8–2,2","AlGaInP, GaAsP","AlGaInP, GaAsP",.05,8],
  ["Orange","Orange","600–610 nm","600–610 nm",2.0,"1,9–2,2","AlGaInP","AlGaInP",.05,8],
  ["Gelb","Yellow","585–595 nm","585–595 nm",2.1,"1,9–2,2","AlGaInP, GaAsP","AlGaInP, GaAsP",.05,8],
  ["Gelbgrün","Yellow-green","565–570 nm","565–570 nm",2.2,"2,0–2,5","GaP","GaP",.055,10],
  ["Grün","Green","520–530 nm","520–530 nm",3.2,"2,8–3,6","InGaN","InGaN",.09,12],
  ["Blau","Blue","465–475 nm","465–475 nm",3.2,"2,8–3,6","InGaN","InGaN",.09,12],
  ["Weiß","White","≈ 430–700 nm","≈ 430–700 nm",3.2,"2,8–3,6","InGaN + Leuchtstoff","InGaN + phosphor",.09,12],
  ["UV","UV","395–405 nm","395–405 nm",3.4,"3,0–3,8","InGaN","InGaN",.1,14]];
 let ser="E12";const list=()=>{const L=ES[ser||"E96"],d=L[0]>=100?100:10;return [...[1,10,100,1000].flatMap(m=>L.map(v=>Math.round(v*m*10/d*100)/100)),10000]};let RS=list();
 const IS=c=>.02/(Math.exp((c[4]-.02*c[9])/c[8])-1),vd=(c,i)=>c[8]*Math.log(i/IS(c)+1)+i*c[9];
 const solve=(c,u,r)=>{if(u<=0)return 0;let a=0,b=u/r;for(let k=0;k<60;k++){const m=(a+b)/2;(u-m*r-vd(c,m)>0)?a=m:b=m}return (a+b)/2};
 const f=(v,d,l)=>v.toFixed(d).replace(".",l==="de"?",":".");
 const fr=(v,l)=>v>=1000?(+(v/1000).toPrecision(3)).toString().replace(".",l==="de"?",":".")+" kΩ":(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".")+" Ω";
 let col=1,U=5,ri=RS.indexOf(150),It=10;
 const B=$("ledcalc");
 B.innerHTML=`<p data-l="de">Eine Leuchtdiode leitet nur in Durchlassrichtung (Anode an +) und braucht immer eine Strombegrenzung, meist einen Vorwiderstand: Oberhalb der Durchlassspannung U<sub>F</sub> steigt der Strom sehr steil an. U<sub>F</sub> hängt vom Halbleitermaterial und damit von der Farbe ab. Die Sperrspannung ist klein (typisch 5 V). Übliche 3- und 5-mm-LEDs sind für 20 mA Dauerstrom ausgelegt, für Anzeigen reichen oft 2–10 mA.</p>
  <p data-l="en">A light-emitting diode conducts only in the forward direction (anode to +) and always needs current limiting, usually a series resistor: above the forward voltage V<sub>F</sub> the current rises very steeply. V<sub>F</sub> depends on the semiconductor material and therefore on the colour. The reverse voltage rating is low (typically 5 V). Common 3 and 5 mm LEDs are rated for 20 mA continuous; 2–10 mA is often enough for indicators.</p>
  <div class="ldd ldsim">
  <div class="ld-grid"><div class="ld-pane"><div class="pic-row"><svg class="ld-svg ld-pic" viewBox="0 -30 240 230" role="img" aria-label="LED" tabindex="0"></svg>${symSVG("led","A (+)","K (−)")}</div>
   <div class="ld-sw"><button type="button" class="ld-prev" aria-label="Vorige Farbe / previous colour">‹</button><span class="ld-cn"></span><button type="button" class="ld-next" aria-label="Nächste Farbe / next colour">›</button></div>
   <p class="ld-hint">${two("Über die LED wischen oder die Pfeile antippen, um die Farbe zu wechseln.","Swipe across the LED or tap the arrows to change the colour.")}</p><svg class="ld-svg ld-sch" viewBox="0 0 300 92" role="img" aria-label="Schaltung / circuit"></svg></div>
</div>
  <div class="ld-ctl"><label><span>${two("Versorgungsspannung","Supply voltage")}</span><b class="ld-uv"></b><input type="range" class="ld-u" min="0" max="12" step="0.1"></label>
   <label><span>${two("Vorwiderstand","Series resistor")}</span><b class="ld-rv"></b><input type="range" class="ld-r" min="0" max="${RS.length-1}" step="1"></label></div>
  <div class="ld-msg"></div>
  <details class="ldd ldk"><summary>${two("Kennlinienfeld","Characteristic curves")}</summary><div class="ld-pane"><svg class="ld-svg ld-iv" viewBox="0 0 300 230" role="img" aria-label="Kennlinie / I-V curve"></svg></div></details>
  </div>
  <details class="ldd"><summary>${two("Vorwiderstand","Series resistor")}</summary>
  <div class="ld-rec"><label class="ld-sl"><span>${two("Normreihe","E series")}</span><select class="ld-ser"><option value="" data-de="keine E-Reihe" data-en="no E series"></option>${Object.keys(ES).map(k=>`<option value="${k}"${k==="E12"?" selected":""}>${k}</option>`).join("")}</select></label><label><span>${two("Gewünschter Strom","Desired current")}</span><b class="ld-iv2"></b><input type="range" class="ld-i" min="1" max="30" step="1"></label><div class="ld-rr"></div></div></details>
  <details class="ldd"><summary>${two("Farben und Kennwerte","Colours and characteristics")}</summary>
  <table class="ld-tab"><thead><tr><th>${two("Farbe","Colour")}</th><th>${two("Wellenlänge","Wavelength")}</th><th>${two("U<sub>F</sub> typ.","V<sub>F</sub> typ.").replace(/&lt;(\/?)sub&gt;/g,"<$1sub>")}</th><th>${two("Material","Material")}</th></tr></thead>
   <tbody>${LED.map((c,i)=>`<tr data-i="${i}"><td><i style="background:var(--ld${i})"></i>${two(c[0],c[1])}</td><td>${two(c[2],c[3])}</td><td>${two(c[5]+" V",c[5].replace(/,/g,".")+" V")}</td><td>${two(c[6],c[7])}</td></tr>`).join("")}</tbody></table>
  <p class="small" data-l="de">U<sub>F</sub> bei 20 mA, typische Werte aus Datenblättern üblicher 5-mm-LEDs; das genaue Datenblatt hat Vorrang. Die Simulation nutzt ein vereinfachtes Diodenmodell (Exponentialkennlinie mit Bahnwiderstand) und rechnet ohne Erwärmung.</p>
  <p class="small" data-l="en">V<sub>F</sub> at 20 mA, typical values from datasheets of common 5 mm LEDs; the actual datasheet takes precedence. The simulation uses a simplified diode model (exponential curve with series resistance) and ignores heating.</p></details>`;
 let msgK="";addEventListener("resize",()=>{if(msg.clientWidth+root.lang!==msgK)draw()});
 const pic=B.querySelector(".ld-pic"),sch=B.querySelector(".ld-sch"),iv=B.querySelector(".ld-iv"),msg=B.querySelector(".ld-msg"),rr=B.querySelector(".ld-rr");
 const uI=B.querySelector(".ld-u"),rI=B.querySelector(".ld-r"),iI=B.querySelector(".ld-i");uI.value=U;rI.value=ri;iI.value=It;
 const T=(de,en)=>`<tspan data-l="de">${de}</tspan><tspan data-l="en">${en}</tspan>`;
 function draw(){const c=LED[col],l=root.lang,R=RS[ri],I=solve(c,U,R),Uf=I>0?vd(c,I):U,mA=I*1000,br=Math.min(1,Math.sqrt(mA/20)),lit=mA>=.05;
  B.querySelectorAll(".ld-ser option[data-de]").forEach(o=>o.textContent=o.dataset[l==="en"?"en":"de"]);
  B.querySelector(".ld-cn").innerHTML=`<i style="background:var(--ld${col})"></i><b>${two(c[0],c[1])}</b><span>${two(c[2],c[3])} · U<sub>F</sub> ${two(c[5],c[5].replace(/,/g,"."))} V</span>`;
  B.querySelectorAll(".ld-tab tr[data-i]").forEach(t=>t.classList.toggle("on",+t.dataset.i===col));
  // LED in Seitenansicht: Linse, Kragen mit Abflachung auf der Kathodenseite, langes Anodenbein, Amboss (Kathode) und Pfosten (Anode)
  pic.innerHTML=`<defs><radialGradient id="ldGlow"><stop offset="0" style="stop-color:var(--ld${col});stop-opacity:${(.9*br).toFixed(2)}"/><stop offset=".5" style="stop-color:var(--ld${col});stop-opacity:${(.35*br).toFixed(2)}"/><stop offset="1" style="stop-color:var(--ld${col});stop-opacity:0"/></radialGradient></defs>
   ${lit&&col/* Infrarot (col 0) leuchtet unsichtbar: Farbe im Gehäuse und Schaltzeichen, aber kein Leuchtschein */?`<circle class="ld-glow" cx="120" cy="62" r="${(34+56*br).toFixed(0)}" fill="url(#ldGlow)"/>`:""}
   <line class="ld-leg" x1="106" y1="128" x2="106" y2="196"/><line class="ld-leg" x1="134" y1="128" x2="134" y2="176"/>
   <path class="ld-lens" d="M96,128 V62 A24,24 0 0 1 144,62 V128 Z" style="fill:var(--ld${col});fill-opacity:${(lit?.22+.7*br:.2).toFixed(2)}"/>
   <path class="ld-in" d="M106,128 V92 h6 v-6 M134,128 V100 h-10 l-4,-10 h14 z"/>
   <path class="ld-rim" d="M91,122 h55 v6 h-55 z"/><line class="ld-flat" x1="146" y1="120" x2="146" y2="130"/>
   ${lit?`<path class="ld-shine" d="M103,58 a18,18 0 0 1 12,-16"/>`:""}
   ${mA>30?/* Überlast (roter Bereich): Blitz über der LED, Rauchwölkchen steigen auf, Kristall verkohlt */`<g class="ld-burn"><path class="ld-scorch" d="M113,92 l7,-4 l7,4 l-3,7 h-8 z"/>
     <circle class="ld-smoke s1" cx="112" cy="30" r="7"/><circle class="ld-smoke s2" cx="124" cy="26" r="9"/><circle class="ld-smoke s3" cx="118" cy="18" r="6"/>
     <path class="ld-bolt" d="M150,-4 L136,22 H146 L132,48 L160,14 H149 L160,-4 Z"/></g>`:""}
   <text class="ld-t" x="98" y="160" text-anchor="end">${T("Anode (+)","Anode (+)")}</text><text class="ld-ts" x="98" y="172" text-anchor="end">${T("langes Bein","long leg")}</text>
   <text class="ld-t" x="142" y="150">${T("Kathode (−)","Cathode (−)")}</text><text class="ld-ts" x="142" y="162">${T("kurzes Bein,","short leg,")}</text><text class="ld-ts" x="142" y="174">${T("abgeflachter Rand","flat on the rim")}</text>`;
  // Schaltung: +U – Vorwiderstand – LED – Masse; der Vorwiderstand mit seinen Farbringen (4 Ringe ±5 %, bei drei Ziffern 5 Ringe ±1 %)
  const bands=v=>{const e=Math.floor(Math.log10(v)+1e-9),m3=Math.round(v/10**(e-2)),five=m3%10!==0,ds=five?String(m3).split("").map(Number):String(Math.round(m3/10)).split("").map(Number),
    mul=e-(five?2:1),mc=mul>=0?mul:mul===-1?10:11,cs=[...ds,mc,five?1:10],xs=ringF(five?5:4).map(f=>70+(f-RING_W/2)*60);return cs.map((c,i)=>[xs[i],c])};
  sch.innerHTML=tightU(`<line class="ld-w" x1="22" y1="40" x2="70" y2="40"/><line class="ld-w" x1="130" y1="40" x2="170" y2="40"/><line class="ld-w" x1="196" y1="40" x2="270" y2="40"/>
   <circle class="ld-term" cx="18" cy="40" r="4"/><text class="ld-t" x="18" y="24" text-anchor="middle">+${f(U,1,l)} V</text>
   <defs><clipPath id="ldRc"><path d="${resBody(70,40,60)}"/></clipPath></defs><path class="ld-rb" d="${resBody(70,40,60)}"/><g clip-path="url(#ldRc)">${bands(R).map(([x,c])=>`<rect x="${x.toFixed(1)}" y="28" width="${RING_W*60}" height="24" style="fill:var(--rc${c})"/>`).join("")}</g><path class="ld-re" d="${resBody(70,40,60)}"/>
   <text class="ld-t" x="100" y="22" text-anchor="middle">${fr(R,l)}</text><text class="ld-ts" x="100" y="64" text-anchor="middle">${T("U<tspan baseline-shift='sub' font-size='7'>R</tspan>","V<tspan baseline-shift='sub' font-size='7'>R</tspan>")} = ${f(U-Uf>0?U-Uf:0,2,l)} V</text>
   <text class="ld-ts" x="100" y="77" text-anchor="middle">P = ${f(I*I*R*1000,I*I*R*1000<10?1:0,l)} mW</text>
   <path class="ld-sym" d="M170,28 L194,40 L170,52 Z" style="${lit?`fill:var(--ld${col})`:""}"/><line class="ld-w" x1="195" y1="27" x2="195" y2="53"/>
   ${ledArr(182,40,24,12,0,"ld-w","ld-ah")}
   <text class="ld-ts" x="183" y="70" text-anchor="middle">${T("U<tspan baseline-shift='sub' font-size='7'>F</tspan>","V<tspan baseline-shift='sub' font-size='7'>F</tspan>")} = ${f(Uf,2,l)} V</text>
   <line class="ld-w" x1="270" y1="40" x2="270" y2="70"/><path class="ld-w" d="M258,70 h24 M262,75 h16 M266,80 h8"/>
   <polyline class="fdot" data-f="I" style="display:none" points="22,40 70,40"/><polyline class="fdot" data-f="I" style="display:none" points="130,40 170,40"/><polyline class="fdot" data-f="I" style="display:none" points="196,40 270,40 270,70"/><path class="ld-cur" d="M28,48 h20"/><path class="ld-ah2" d="M48,44 l7,4 l-7,4 z"/><text class="ld-ts" x="36" y="64" text-anchor="middle">${f(mA,1,l)} mA</text>`);FLOW.all(sch,{I:mA});   // Stromfluss als wandernde Punkte
 
  // Kennlinie I(U) aller Farben (blass), gewählte Farbe kräftig, Arbeitsgerade des Vorwiderstands und Arbeitspunkt
  const X=u=>40+u/4.2*250,Y=i=>200-i/40*180;let h=`<defs><clipPath id="ldClip"><rect x="40" y="20" width="250" height="180"/></clipPath></defs>`;
  for(let u=0;u<=4;u++)h+=`<line class="ld-grid" x1="${X(u)}" y1="20" x2="${X(u)}" y2="200"/><text class="ld-ax" x="${X(u)}" y="214" text-anchor="middle">${u}</text>`;
  for(let i=0;i<=40;i+=10)h+=`<line class="ld-grid" x1="40" y1="${Y(i)}" x2="290" y2="${Y(i)}"/><text class="ld-ax" x="34" y="${Y(i)+3}" text-anchor="end">${i}</text>`;
  h+=`<text class="ld-ax" x="290" y="227" text-anchor="end">${T("U<tspan baseline-shift='sub' font-size='6'>F</tspan> in V","V<tspan baseline-shift='sub' font-size='6'>F</tspan> in V")}</text><text class="ld-ax" x="40" y="12" text-anchor="middle">I in mA</text><g clip-path="url(#ldClip)">`;
  LED.forEach((cc,k)=>{let d="";for(let j=0;j<=60;j++){const i=j/60*.04;d+=(j?"L":"M")+X(vd(cc,i+1e-7)).toFixed(1)+","+Y(i*1000).toFixed(1)}
   h+=`<path class="ld-crv${k===col?" on":""}" d="${d}" style="stroke:var(--ld${k})"/>`});
  h+=`<path class="ld-load" d="M${X(U)},${Y(0)} L${X(0)},${Y(U/R*1000)}"/></g>`;
  if(lit)h+=`<line class="ld-op" x1="${X(Uf)}" y1="${Y(mA)}" x2="${X(Uf)}" y2="200"/><line class="ld-op" x1="40" y1="${Y(mA)}" x2="${X(Uf)}" y2="${Y(mA)}"/><circle class="ld-pt" cx="${X(Uf)}" cy="${Math.max(20,Y(mA))}" r="4.5"/>`;
  iv.innerHTML=tightU(h);
  B.querySelector(".ld-uv").textContent=f(U,1,l)+" V";B.querySelector(".ld-rv").textContent=fr(R,l);
  // Hinweis immer im Kasten: grün = passt, gelb = wenig Strom oder knapp über 20 mA, rot = LED dunkel oder überlastet
  const wbox=(cls,de0,en0,de,en)=>`<div class="nosim ${cls}" role="note"><span class="ico" aria-hidden="true">${cls==="ok"?"✓":"!"}</span><div><b>${two(de0,en0)}</b> ${two(de,en)}</div></div>`;
  msg.innerHTML=mA<.05?wbox("err","LED bleibt dunkel","LED stays dark","Die Spannung reicht nicht über die Durchlassspannung.","The voltage does not exceed the forward voltage."):
   mA>30?wbox("err","Zu viel Strom","Too much current","Die LED wird überlastet und altert schnell oder fällt aus. Größeren Widerstand wählen.","The LED is overloaded and will age quickly or fail. Choose a larger resistor."):
   mA>20?wbox("cau","Etwas zu viel Strom","Slightly too much current","Mehr als der übliche Dauerstrom von 20 mA – Datenblatt prüfen oder größeren Widerstand wählen.","More than the usual 20 mA continuous current – check the datasheet or choose a larger resistor."):
   mA<1?wbox("cau","Wenig Strom","Low current","Die LED glimmt nur schwach. Kleineren Widerstand wählen, wenn sie heller sein soll.","The LED only glows faintly. Choose a smaller resistor for more brightness."):
   wbox("ok","Passt","Fine","Strom im üblichen Bereich bis 20 mA.","Current within the usual range up to 20 mA.");
  // Kasten so hoch wie der längste mögliche Hinweis bei dieser Breite und Sprache: kein Springen beim Schieben, kein Leerraum
  const fk=msg.clientWidth+l;if(fk!==msgK){msgK=fk;const keep=msg.innerHTML;let mx=0;msg.style.minHeight="";
   for(const v of[["err","LED bleibt dunkel","LED stays dark","Die Spannung reicht nicht über die Durchlassspannung.","The voltage does not exceed the forward voltage."],["err","Zu viel Strom","Too much current","Die LED wird überlastet und altert schnell oder fällt aus. Größeren Widerstand wählen.","The LED is overloaded and will age quickly or fail. Choose a larger resistor."],["cau","Etwas zu viel Strom","Slightly too much current","Mehr als der übliche Dauerstrom von 20 mA – Datenblatt prüfen oder größeren Widerstand wählen.","More than the usual 20 mA continuous current – check the datasheet or choose a larger resistor."],["cau","Wenig Strom","Low current","Die LED glimmt nur schwach. Kleineren Widerstand wählen, wenn sie heller sein soll.","The LED only glows faintly. Choose a smaller resistor for more brightness."],["ok","Passt","Fine","Strom im üblichen Bereich bis 20 mA.","Current within the usual range up to 20 mA."]]){msg.innerHTML=wbox(...v);mx=Math.max(mx,msg.offsetHeight)}
   msg.innerHTML=keep;msg.style.minHeight=mx+"px"}
  // Empfehlung: Widerstand für den Wunschstrom, nächster größerer E12-Wert
  const it=It/1000,uf=vd(c,it),rq=(U-uf)/it;B.querySelector(".ld-iv2").textContent=It+" mA";
  if(rq<=0){rr.innerHTML=two(`Bei ${f(U,1,"de")} V lassen sich ${It} mA nicht erreichen (U<sub>F</sub> ≈ ${f(uf,2,"de")} V).`,`${It} mA cannot be reached at ${f(U,1,"en")} V (V<sub>F</sub> ≈ ${f(uf,2,"en")} V).`).replace(/&lt;(\/?)sub&gt;/g,"<$1sub>");return}
  // errechneter Wert, darunter der nächstgelegene Wert der gewählten Normreihe mit dem Strom, der sich damit einstellt
  const re=ser?snap(rq,ES[ser]):null,ie=re?solve(c,U,re)*1000:0,take=v=>{const j=RS.findIndex(x=>Math.abs(x-v)<=1e-6*v);return j<0?"":`<button type="button" class="ld-take" data-r="${j}">${two("Übernehmen","Apply")}</button>`};
  rr.innerHTML=`<div>${two(`errechnet: R = (${f(U,1,"de")} V − ${f(uf,2,"de")} V) / ${It} mA = `,`calculated: R = (${f(U,1,"en")} V − ${f(uf,2,"en")} V) / ${It} mA = `)}<b>${two(f(rq,0,"de")+" Ω",f(rq,0,"en")+" Ω")}</b></div>`+
   (re?`<div>${two(`nächster ${ser}-Wert: `,`nearest ${ser} value: `)}<b>${fr(re,l)}</b>${two(` → ${f(ie,1,"de")} mA`,` → ${f(ie,1,"en")} mA`)}</div>${take(re)}`:"")}
 // Farbe wechseln: waagrecht über die LED wischen (je 30 px eine Farbe), Pfeile antippen oder Pfeiltasten
 // beim Farbwechsel den Vorwiderstand für den Wunschstrom übernehmen (nächster Wert der Reglerskala bzw. Normreihe)
 const autoR=()=>{const c=LED[col],it=It/1000,rq=(U-vd(c,it))/it;if(!(rq>0))return;
   ri=RS.reduce((b,v,j)=>Math.abs(Math.log(v/rq))<Math.abs(Math.log(RS[b]/rq))?j:b,0);rI.value=ri};
 const stepCol=d=>{col=(col+d+LED.length)%LED.length;autoR();draw()};
 B.querySelector(".ld-prev").onclick=()=>stepCol(-1);B.querySelector(".ld-next").onclick=()=>stepCol(1);
 let sw=null;pic.addEventListener("pointerdown",e=>{sw={x:e.clientX,id:e.pointerId}});
 pic.addEventListener("pointermove",e=>{if(!sw)return;const d=e.clientX-sw.x;if(Math.abs(d)>=30){stepCol(d<0?1:-1);sw.x=e.clientX}});
 ["pointerup","pointercancel","pointerleave"].forEach(t=>pic.addEventListener(t,()=>sw=null));
 pic.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();stepCol(e.key==="ArrowRight"?1:-1)}});
 B.querySelector(".ld-tab").onclick=e=>{const t=e.target.closest("tr[data-i]");if(t){col=+t.dataset.i;autoR();draw()}};
 uI.oninput=()=>{U=+uI.value;draw()};rI.oninput=()=>{ri=+rI.value;draw()};iI.oninput=()=>{It=+iI.value;draw()};
 rr.onclick=e=>{const b=e.target.closest(".ld-take");if(b){ri=+b.dataset.r;rI.value=ri;draw()}};
 B.querySelector(".ld-ser").onchange=e=>{const R0=RS[ri];ser=e.target.value;RS=list();rI.max=RS.length-1;ri=RS.reduce((b,v,j)=>Math.abs(Math.log(v/R0))<Math.abs(Math.log(RS[b]/R0))?j:b,0);rI.value=ri;draw()};
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}

// ───────────── Kondensatoren: Aufdruck (EIA-Zahlencode, z. B. 104 = 10·10⁴ pF = 100 nF, oder Kurzform 4n7) ↔ Wert, Toleranzbuchstabe nach IEC 60062 ─────────────
{const B=$("ccalc");if(B){
 const TOL={B:["±0,1 pF","±0.1 pF"],C:["±0,25 pF","±0.25 pF"],D:["±0,5 pF","±0.5 pF"],F:["±1 %","±1 %"],G:["±2 %","±2 %"],J:["±5 %","±5 %"],K:["±10 %","±10 %"],M:["±20 %","±20 %"],Z:["−20 … +80 %","−20 … +80 %"]};
 const f=(v,l)=>(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".");
 const show=(pf,l)=>pf>=1e6?f(pf/1e6,l)+" µF":pf>=1e3?f(pf/1e3,l)+" nF":f(pf,l)+" pF";
 // Aufdruck lesen: drei Ziffern (dritte = Zehnerpotenz, 8 = ×0,01, 9 = ×0,1), zwei Ziffern = pF, Kurzform 4p7/4n7/4u7/R47, dahinter Toleranzbuchstabe
 const parse=t=>{t=t.trim().replace(/µ/g,"u").toUpperCase().replace(/\s/g,"").replace(",",".").replace(/([PNU])F/,"$1");let tol=null,m=/^(.*?)([BCDFGJKMZ])$/.exec(t);if(m&&!/[PNU]$/.test(m[1]+"")){t=m[1];tol=m[2]}
   if((m=/^(\d)(\d)(\d)$/.exec(t))){const e=+m[3];return {pf:(+m[1]*10+ +m[2])*(e===8?0.01:e===9?0.1:10**e),tol}}
   if((m=/^(\d{1,2})$/.exec(t)))return {pf:+m[1],tol};
   if((m=/^(\d*)([PNUR])(\d*)$/.exec(t))&&(m[1]||m[3])){const v=parseFloat((m[1]||"0")+"."+(m[3]||"0"));return {pf:v*({P:1,R:1,N:1e3,U:1e6})[m[2]],tol}}
   if((m=/^(\d+\.\d+)$/.exec(t)))return {pf:+m[1],tol};return null};
 // Wert → Aufdruck: unter 10 pF als Kurzform (4R7), sonst zwei Ziffern und Zehnerpotenz
 const code=pf=>{if(!(pf>0))return "";if(pf<10)return (+pf.toPrecision(2)).toString().replace(".","R")+(Number.isInteger(+pf.toPrecision(2))?"R":"").replace(/R(?=R)/,"");
   let e=Math.floor(Math.log10(pf))-1,m=Math.round(pf/10**e);if(m>=100){m=Math.round(m/10);e++}return e>6?"":String(m)+e};
 B.innerHTML=`<p data-l="de">Keramik- und Folienkondensatoren tragen meist einen dreistelligen Zahlencode: zwei Ziffern und die Anzahl der Nullen, Ergebnis in Pikofarad (104 = 10 · 10⁴ pF = 100 nF). Kleine Werte stehen als Kurzform mit dem Einheitenbuchstaben an der Kommastelle (4p7 = 4,7 pF, 4n7 = 4,7 nF); ein Buchstabe dahinter gibt die Toleranz an. Elektrolytkondensatoren (Elkos) tragen Wert und Spannung im Klartext (100 µF 25 V); der helle Streifen mit „−“ markiert den Minuspol, das längere Bein ist Plus. Tantalkondensatoren nutzen wieder den Zahlencode in pF (106 = 10 µF), hier markiert der Streifen bzw. „+“ den Pluspol.</p>
  <p data-l="en">Ceramic and film capacitors usually carry a three-digit code: two digits and the number of zeros, result in picofarads (104 = 10 · 10⁴ pF = 100 nF). Small values use the short form with the unit letter at the decimal point (4p7 = 4.7 pF, 4n7 = 4.7 nF); a trailing letter gives the tolerance. Electrolytic capacitors carry value and voltage in plain text (100 µF 25 V); the light stripe with “−” marks the negative terminal, the longer leg is positive. Tantalum capacitors use the pF code again (106 = 10 µF), but here the stripe or “+” marks the positive terminal.</p>
  <div class="cc-wrap"><div class="cc-pic pic-row"><svg class="cc-svg" viewBox="0 0 200 150" role="img" aria-label="Kondensator / capacitor"></svg><div class="cc-sym"></div></div>
   <div class="cc-f"><label><span>${two("Bauform","Type")}</span><select class="cc-type rc-unit"><option value="ker" data-de="Keramik" data-en="Ceramic"></option><option value="fol" data-de="Folie" data-en="Film"></option><option value="elko" data-de="Elko (Aluminium)" data-en="Electrolytic (aluminium)"></option><option value="tan" data-de="Tantal" data-en="Tantalum"></option></select></label>
    <label><span>${two("Aufdruck","Marking")}</span><input class="cc-code rc-val" type="text" autocomplete="off" value="104J" aria-label="Aufdruck / marking"></label>
    <label><span>${two("Kapazität","Capacitance")}</span><div class="rc-in"><input class="cc-val rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="cc-unit rc-unit" aria-label="Einheit / unit"><option value="1">pF</option><option value="1000" selected>nF</option><option value="1000000">µF</option></select></div></label>
    <label><span>${two("Toleranz","Tolerance")}</span><select class="cc-tol rc-unit">${Object.keys(TOL).map(k=>`<option value="${k}">${k}</option>`).join("")}</select></label>
    <label class="cc-vl"><span>${two("Spannung","Voltage")}</span><select class="cc-v rc-unit">${[6.3,10,16,25,35,50,63,100,250,400].map(v=>`<option value="${v}">${v} V</option>`).join("")}</select></label></div></div>
  <div class="cc-res rc-res"></div>`;
 const svg=B.querySelector("svg"),ci=B.querySelector(".cc-code"),vi=B.querySelector(".cc-val"),ui=B.querySelector(".cc-unit"),ti=B.querySelector(".cc-tol"),res=B.querySelector(".cc-res"),ty=B.querySelector(".cc-type"),vs=B.querySelector(".cc-v");
 // Bauform: Startwert, Toleranz und Spannung beim Umschalten (typische Werte)
 const DEF={ker:[1e5,"J",50],fol:[1e5,"J",100],elko:[1e8,"M",25],tan:[1e7,"K",16]};
 let pf=1e5,tol="J",typ="ker",volt=50;
 const vt=v=>String(v).replace(".",root.lang==="de"?",":".")+"V";
 function draw(src){const l=root.lang,c=code(pf)+(tol||"");
  const sv=show(pf,l).replace(" ",""),mk=typ==="elko"?`${sv} ${vt(volt)}`:typ==="ker"?c:`${c} ${vt(volt)}`;
  B.querySelector(".cc-vl").hidden=typ==="ker";B.querySelector(".cc-sym").innerHTML=/elko|tan/.test(typ)?symSVG("elko"):symSVG("cap");ty.querySelectorAll("option").forEach(o=>o.textContent=o.dataset[l==="en"?"en":"de"]);
  // Maße nach typischen Datenblättern (Seitenverhältnis und Rastermaß maßstäblich):
  // Keramikscheibe Ø 5 mm, RM 2,5 mm (16 px/mm) · Folie (Box) 7,2 × 6,5 mm, RM 5 mm (14 px/mm) · Elko Ø 6,3 × 11 mm, RM 2,5 mm (10,5 px/mm) · Tantal (getaucht) 5,0 × 7,5 mm, RM 2,5 mm (13 px/mm)
  svg.innerHTML=typ==="ker"?`<path class="cc-leg" d="M80,84 V146"/><path class="cc-leg" d="M120,84 V146"/><path class="cc-body" d="M100,10 C124,10 140,28 140,50 C140,74 124,92 100,92 C76,92 60,74 60,50 C60,28 76,10 100,10 Z"/><ellipse class="cc-hl" cx="86" cy="30" rx="14" ry="7"/><text class="cc-txt" x="100" y="59" text-anchor="middle">${c||"?"}</text>`
   :typ==="fol"?`<line class="cc-leg" x1="65" y1="96" x2="65" y2="146"/><line class="cc-leg" x1="135" y1="96" x2="135" y2="146"/><rect class="cc-film" x="49" y="6" width="102" height="92" rx="4"/><text class="cc-lt" x="100" y="46" text-anchor="middle">${c||"?"}</text><text class="cc-sm" x="100" y="68" text-anchor="middle">${vt(volt)}</text>`
   // Elko: Becher mit hellem Minusstreifen und Sicke am Boden, Aufdruck längs, Minusbein kürzer
   :typ==="elko"?`<line class="cc-leg" x1="87" y1="118" x2="87" y2="136"/><line class="cc-leg" x1="113" y1="118" x2="113" y2="146"/><rect class="cc-elko" x="67" y="4" width="66" height="116" rx="6"/><rect class="cc-elstr" x="69" y="6" width="17" height="112" rx="5"/><line class="cc-bead" x1="68" y1="106" x2="132" y2="106"/>`+
     [26,52,78].map(y=>`<text class="cc-min" x="77.5" y="${y}" text-anchor="middle">−</text>`).join("")+`<g transform="translate(110,60) rotate(-90)"><text class="cc-lt" x="0" y="-2" text-anchor="middle">${sv}</text><text class="cc-sm" x="0" y="14" text-anchor="middle">${vt(volt)}</text></g>`
   // Tantal (getaucht): Tropfenform, „+“ und längeres Bein links
   :`<line class="cc-leg" x1="84" y1="96" x2="84" y2="146"/><line class="cc-leg" x1="116" y1="96" x2="116" y2="134"/><path class="cc-tan" d="M100,6 C122,6 132,26 132,52 C132,84 120,104 100,104 C80,104 68,84 68,52 C68,26 78,6 100,6 Z"/><text class="cc-dk" x="83" y="36" text-anchor="middle">+</text><text class="cc-dk" x="100" y="62" text-anchor="middle">${c||"?"}</text><text class="cc-dks" x="100" y="82" text-anchor="middle">${vt(volt)}</text>`;
  ti.querySelectorAll("option").forEach(o=>o.textContent=o.value+" ("+TOL[o.value][l==="en"?1:0]+")");ti.value=tol||"J";
  if(src!=="code")ci.value=typ==="elko"?sv:c;
  if(src!=="val"){const u=pf>=1e6?1e6:pf>=1e3?1e3:1;ui.value=String(u);vi.value=f(pf/u,l)}
  const pol=typ==="elko"?two(" · Streifen = Minuspol"," · stripe = negative"):typ==="tan"?two(" · Streifen/„+“ = Pluspol"," · stripe/“+” = positive"):"";
  res.innerHTML=pf>0?`<b>${two(show(pf,"de"),show(pf,"en"))}${tol?" "+two(TOL[tol][0],TOL[tol][1]):""}${typ!=="ker"?" · "+vt(volt).replace("V"," V"):""}</b><span>${two(`= ${f(pf,"de")} pF = ${f(pf/1e3,"de")} nF = ${f(pf/1e6,"de")} µF`,`= ${f(pf,"en")} pF = ${f(pf/1e3,"en")} nF = ${f(pf/1e6,"en")} µF`)}</span><span>${two("Aufdruck: ","Marking: ")}<b class="rc-e">${mk}</b>${pol}</span>`:`<span>${two("Aufdruck nicht erkannt","Marking not recognised")}</span>`}
 ci.addEventListener("input",()=>{const r=parse(ci.value);if(r){pf=r.pf;if(r.tol)tol=r.tol}else pf=0;draw("code")});
 const fromVal=()=>{const v=parseFloat(vi.value.replace(",","."));if(v>0){pf=v*+ui.value;draw("val")}};
 vi.addEventListener("input",fromVal);ui.addEventListener("change",fromVal);ti.addEventListener("change",()=>{tol=ti.value;draw("tol")});
 ty.addEventListener("change",()=>{typ=ty.value;[pf,tol,volt]=DEF[typ];vs.value=String(volt);draw()});vs.addEventListener("change",()=>{volt=+vs.value;draw("v")});
 new MutationObserver(()=>draw()).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}}

// ───────────── Spulen: Aufdruck (SMD-Zahlencode in µH, 101 = 10·10¹ µH = 100 µH, 4R7 = 4,7 µH) und Farbcode axialer Festinduktivitäten
//    (wie bei Widerständen, Wert in µH: zwei Ziffern, Multiplikator – Gold ×0,1, Silber ×0,01 –, Toleranzring) ↔ Wert; Blindwiderstand X_L = 2πfL
{const B=$("lcalc");if(B){
 const TOL={J:["±5 %","±5 %",10],K:["±10 %","±10 %",11],M:["±20 %","±20 %",0]};   // Toleranzring: Gold, Silber, Schwarz
 const f=(v,l)=>(+v.toPrecision(3)).toString().replace(".",l==="de"?",":".");
 const show=(uh,l)=>uh>=1e3?f(uh/1e3,l)+" mH":uh<1?f(uh*1e3,l)+" nH":f(uh,l)+" µH";
 const parse=t=>{t=t.trim().replace(/µ/g,"u").toUpperCase().replace(/\s/g,"").replace(",",".").replace(/([PNU])F/,"$1");let tol=null,m=/^(.*?)([JKM])$/.exec(t);if(m){t=m[1];tol=m[2]}
   if((m=/^(\d)(\d)(\d)$/.exec(t)))return {uh:(+m[1]*10+ +m[2])*10**+m[3],tol};
   if((m=/^(\d*)R(\d*)$/.exec(t))&&(m[1]||m[2]))return {uh:parseFloat((m[1]||"0")+"."+(m[2]||"0")),tol};
   if((m=/^(\d+(?:\.\d+)?)$/.exec(t)))return {uh:+m[1],tol};return null};
 // zwei gültige Ziffern und Zehnerpotenz (−2 … 6)
 const dig=uh=>{let e=Math.floor(Math.log10(uh))-1,m=Math.round(uh/10**e);if(m>=100){m=Math.round(m/10);e++}return [m,e]};
 const code=uh=>{if(!(uh>0))return "";const [m,e]=dig(uh);if(e<0)return e===-1?`${Math.floor(m/10)}R${m%10}`:`R${m}`;return e>6?"":`${m}${e}`};
 B.innerHTML=`<p data-l="de">Festinduktivitäten tragen ihren Wert in Mikrohenry. SMD-Speicherdrosseln nutzen den dreistelligen Zahlencode wie Kondensatoren (101 = 10 · 10¹ µH = 100 µH), kleine Werte mit R an der Kommastelle (4R7 = 4,7 µH, R47 = 0,47 µH). Axiale Bauformen tragen Farbringe wie Widerstände: zwei Ziffern, Multiplikator (Gold ×0,1, Silber ×0,01) und Toleranz.</p>
  <p data-l="en">Fixed inductors carry their value in microhenries. SMD power inductors use the three-digit code like capacitors (101 = 10 · 10¹ µH = 100 µH), small values with R at the decimal point (4R7 = 4.7 µH, R47 = 0.47 µH). Axial types carry colour bands like resistors: two digits, multiplier (gold ×0.1, silver ×0.01) and tolerance.</p>
  <div class="cc-wrap"><div class="cc-pic pic-row"><svg class="cc-svg lc-svg" viewBox="0 0 200 150" role="img" aria-label="Spule / inductor"></svg>${symSVG("ind")}</div>
   <div class="cc-f"><label><span>${two("Aufdruck","Marking")}</span><input class="lc-code rc-val" type="text" autocomplete="off" value="101K" aria-label="Aufdruck / marking"></label>
    <label><span>${two("Induktivität","Inductance")}</span><div class="rc-in"><input class="lc-val rc-val" type="text" inputmode="decimal" autocomplete="off" aria-label="Wert / value"><select class="lc-unit rc-unit" aria-label="Einheit / unit"><option value="0.001">nH</option><option value="1" selected>µH</option><option value="1000">mH</option></select></div></label>
    <label><span>${two("Toleranz","Tolerance")}</span><select class="lc-tol rc-unit">${Object.keys(TOL).map(k=>`<option value="${k}">${k}</option>`).join("")}</select></label>
    <label><span>${two("Frequenz für X<sub>L</sub>","Frequency for X<sub>L</sub>")}</span><div class="rc-in"><input class="lc-f rc-val" type="text" inputmode="decimal" autocomplete="off" value="100" aria-label="Frequenz / frequency"><select class="lc-fu rc-unit" aria-label="Einheit / unit"><option value="1">Hz</option><option value="1000" selected>kHz</option><option value="1000000">MHz</option></select></div></label></div></div>
  <div class="cc-res rc-res lc-res"></div>`.replace(/&lt;(\/?)sub&gt;/g,"<$1sub>");
 const svg=B.querySelector("svg"),ci=B.querySelector(".lc-code"),vi=B.querySelector(".lc-val"),ui=B.querySelector(".lc-unit"),ti=B.querySelector(".lc-tol"),fi=B.querySelector(".lc-f"),fu=B.querySelector(".lc-fu"),res=B.querySelector(".lc-res");
 let uh=100,tol="K";
 const ohm=(v,l)=>v>=1e6?f(v/1e6,l)+" MΩ":v>=1e3?f(v/1e3,l)+" kΩ":v>=1?f(v,l)+" Ω":f(v*1e3,l)+" mΩ";
 function draw(src){const l=root.lang,c=code(uh)+(tol||"");
  // axiale Spule mit Farbringen (Ziffer, Ziffer, Multiplikator, Toleranz) und daneben die SMD-Drossel mit Aufdruck
  let rings="";if(uh>0&&c){const [m,e]=dig(uh),cols=[Math.floor(m/10),m%10,e===-1?10:e===-2?11:e,TOL[tol||"K"][2]];
   rings=cols.map((k,i)=>`<rect x="${[24,38,52,76][i]}" y="18" width="8" height="34" style="fill:var(--rc${k})"/>`).join("")}
  svg.innerHTML=`<line class="cc-leg" x1="2" y1="35" x2="16" y2="35"/><line class="cc-leg" x1="98" y1="35" x2="112" y2="35"/><rect class="lc-body" x="16" y="18" width="82" height="34" rx="12"/>${rings}`+
   `<rect class="lc-smd" x="118" y="62" width="70" height="70" rx="8"/><circle class="lc-hl" cx="153" cy="97" r="26"/><text class="lc-txt" x="153" y="105" text-anchor="middle">${code(uh)||"?"}</text>`+
   `<rect class="lc-pad" x="114" y="80" width="6" height="34"/><rect class="lc-pad" x="186" y="80" width="6" height="34"/>`+
   `<text class="lc-cap" x="57" y="70" text-anchor="middle">${l==="en"?"Axial":"Axial"}</text><text class="lc-cap" x="153" y="146" text-anchor="middle">SMD</text>`;
  ti.querySelectorAll("option").forEach(o=>o.textContent=o.value+" ("+TOL[o.value][l==="en"?1:0]+")");ti.value=tol||"K";
  if(src!=="code")ci.value=c;
  if(src!=="val"){const u=uh>=1e3?1e3:uh<1?0.001:1;ui.value=String(u);vi.value=f(uh/u,l)}
  const fr=parseFloat(fi.value.replace(",","."))*+fu.value,xl=2*Math.PI*fr*uh*1e-6;
  res.innerHTML=uh>0?`<b>${two(show(uh,"de"),show(uh,"en"))}${tol?" "+two(TOL[tol][0],TOL[tol][1]):""}</b><span>${two("Aufdruck: ","Marking: ")}<b class="rc-e">${c}</b></span>`+
   (fr>0?`<span>X<sub>L</sub> = 2π · f · L = <b class="rc-e">${two(ohm(xl,"de"),ohm(xl,"en"))}</b></span>`:""):`<span>${two("Aufdruck nicht erkannt","Marking not recognised")}</span>`}
 ci.addEventListener("input",()=>{const r=parse(ci.value);if(r){uh=r.uh;if(r.tol)tol=r.tol}else uh=0;draw("code")});
 const fromVal=()=>{const v=parseFloat(vi.value.replace(",","."));if(v>0){uh=v*+ui.value;draw("val")}};
 vi.addEventListener("input",fromVal);ui.addEventListener("change",fromVal);ti.addEventListener("change",()=>{tol=ti.value;draw("tol")});
 fi.addEventListener("input",()=>draw("f"));fu.addEventListener("change",()=>draw("f"));
 new MutationObserver(()=>draw()).observe(root,{attributes:true,attributeFilter:["lang"]});
 draw()}}

// ───────────── Neue Version automatisch laden: build.py schreibt den Inhalts-Hash in BUILD und in version.json. Die Seite fragt
// regelmäßig (und beim Zurückkehren in den Tab) nach; ist eine neue Version online, merkt sie sich die Leseposition (oberstes sichtbares
// Element mit id und dessen Abstand), lädt neu und springt nach dem Laden wieder an dieselbe Stelle.
{const BUILD="__BUILD__",RKEY=KEY+"restore",hdr=()=>document.querySelector("h1")?.getBoundingClientRect().bottom||0;
 const anchor=()=>{const lim=hdr()+4;let best=null;
   for(const e of document.querySelectorAll("article.chip[id],h2[id],h3[id],.xcalc[id],.grp[id]")){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();
     if(r.bottom>lim){best={id:e.id,off:r.top};break}}return best};
 // gemerkt für dieses Tab (sessionStorage): Lesestelle, aufgeklappte Einträge, zugeklappte Kapitel – bei jedem Neuladen, nicht dauerhaft
 const save=()=>{try{sessionStorage.setItem(RKEY,JSON.stringify({a:anchor(),y:scroller().scrollTop,
   open:[...document.querySelectorAll("article.chip:not(.shut)")].map(e=>e.id),closed:[...document.querySelectorAll(".grp.closed>h2[id],.sub.closed>h3[id][data-l=de]")].map(e=>e.id)}))}catch(e){}};
 if("scrollRestoration" in history)history.scrollRestoration="manual";addEventListener("pagehide",save);addEventListener("beforeunload",save);
 // Neu laden mit ?v=…, damit weder Browser noch Zwischenspeicher die alte Seite liefern. Kommt trotzdem noch die alte Fassung
 // (Verteilung im Netz noch nicht fertig), wird nach 90 s erneut versucht, höchstens dreimal je Version; danach ein Hinweis zum Antippen.
 const msg=(de,en,btn)=>{document.querySelector(".reloadmsg")?.remove();const t=document.createElement("div");t.className="reloadmsg";t.setAttribute("role","status");
   t.innerHTML=root.lang==="en"?`<b>New version</b><span>${en}</span>`:`<b>Neue Version</b><span>${de}</span>`;if(btn){t.style.cursor="pointer";t.addEventListener("click",()=>go(btn,true))}document.body.appendChild(t);return t};
 const go=(v,manual)=>{save();if(!manual)msg("Die Seite wird neu geladen …","Reloading the page …");setTimeout(()=>location.replace(location.pathname+"?v="+v+"&r="+Date.now().toString(36)+location.hash),manual?0:700)};
 const check=async()=>{if(BUILD.startsWith("__")||document.hidden)return;
   try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const v=(await r.json()).v;if(!v||v===BUILD)return;
     let a={};try{a=JSON.parse(sessionStorage.getItem(RKEY+"v")||"{}")}catch(e){}if(a.v!==v)a={v,n:0,t:0};
     if(a.n>=3){if(!document.querySelector(".reloadmsg"))msg("Antippen zum Neuladen","Tap to reload",v);return}
     if(Date.now()-a.t<90000)return;a.n++;a.t=Date.now();sessionStorage.setItem(RKEY+"v",JSON.stringify(a));go(v)}catch(e){}};
 // Position nach dem Neuladen wiederherstellen (Abschnitte dorthin aufklappen)
 try{const st=JSON.parse(sessionStorage.getItem(RKEY)||"null");sessionStorage.removeItem(RKEY);
   if(st){window._restored=true;   // Lesestelle hat Vorrang vor dem Anker in der Adresse
     (st.closed||[]).forEach(id=>{const h=document.getElementById(id);if(!h)return;const g=h.parentNode;if(g.classList.contains("grp"))openSec(g,false);else if(g.classList.contains("sub"))openSub(g,false)});
     (st.open||[]).forEach(id=>{const a=document.getElementById(id);if(a)shut(a,false)});
     const go=()=>{const t=st.a&&document.getElementById(st.a.id);if(t){openFor(t);const se=scroller();se.scrollTop+=t.getBoundingClientRect().top-st.a.off}else scroller().scrollTop=st.y};
     go();requestAnimationFrame(go);setTimeout(go,150);setTimeout(go,500)}}catch(e){}
 setTimeout(check,3000);setInterval(check,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()});addEventListener("focus",check);
 addEventListener("pageshow",e=>{if(e.persisted)check()});addEventListener("online",check)}   // Safari: Seite aus dem Rückwärts-Speicher, wieder online
// Querverweise (Gegenstück, Baureihe) springen wie die Suche zum Bauteil
document.addEventListener('click',e=>{const a=e.target.closest('a.clink');if(!a)return;e.preventDefault();goChip(CHIPS.find(c=>c.id===a.dataset.id))});
// Vergleichstabellen sortieren (Zahlen numerisch, sonst alphabetisch; zweiter Klick kehrt um)
document.addEventListener("click",e=>{const th=e.target.closest(".cmp-t th");if(!th)return;const t=th.closest("table"),i=+th.dataset.i,rows=[...t.rows].slice(1),dir=th.dataset.dir==="1"?-1:1;
 t.querySelectorAll("th").forEach(x=>delete x.dataset.dir);th.dataset.dir=dir===1?"1":"-1";
 const v=r=>r.cells[i].dataset.v,nu=rows.every(r=>!isNaN(parseFloat(v(r))));
 rows.sort((a,b)=>dir*(nu?parseFloat(v(a))-parseFloat(v(b)):v(a).localeCompare(v(b),undefined,{numeric:true}))).forEach(r=>t.appendChild(r))});
// Umfang der Tabellen für den Druck: Pinbelegung zweispaltig (Summe der Zeilen / 2) plus Baureihe; mehr als PR_MAX Zeilen → Tabellen auf Seite 2
const PR_MAX=13,prRows=a=>{const t=[...a.querySelectorAll(".pinwrap table")].map(t=>t.rows.length-1),f=a.querySelector(".fam-t");
 return Math.ceil(t.reduce((x,y)=>x+y,0)/2)+(t.length===1?Math.ceil(t[0]/2):0)+(f?f.rows.length-1:0)};
// Druckansicht je Bauteil: nur dieser Artikel mit Bild, Beschreibung und Pinbelegung (aufgeklappt)
document.addEventListener("click",e=>{const b=e.target.closest(".prbtn");if(!b)return;const a=b.closest("article.chip");if(!a)return;const intro=a.classList.contains("calc")?[...a.parentNode.querySelectorAll(":scope>p.subi")]:[],iHome=intro.length?intro[0].previousSibling:null;
 intro.slice().reverse().forEach(p=>a.firstElementChild.after(p));   // im Druck: Einleitung unter dem Titel des Rechners
 const op=[...a.querySelectorAll("details")].map(d=>[d,d.open]);a.querySelectorAll(a.classList.contains("calc")?"details.ldk":"details:not(.anpanel)").forEach(d=>d.open=true);
 const wasShut=a.classList.contains("shut");if(wasShut)shut(a,false);a.classList.add("printme");document.body.classList.add("printone");
 // lange Pinbelegung (mehr als 11 Zeilen je Tabelle) auf eine eigene Seite, damit sie nicht über den Seitenumbruch läuft
 a.classList.toggle("pbreak",prRows(a)>PR_MAX);
 // Stelle merken: Beim Drucken ist nur dieser Teil sichtbar, die Seite springt sonst nach oben (iPad/Safari meldet afterprint nicht immer)
 const y=scrollY;let fin=false;
 const done=()=>{if(fin)return;fin=true;if(wasShut)shut(a,true);if(intro.length){const par=a.parentNode;let ref=iHome;intro.forEach(p=>{if(ref&&ref.parentNode===par){ref.after(p);ref=p}else{a.before(p)}})}a.classList.remove("printme","pbreak");document.body.classList.remove("printone");op.forEach(([d,o])=>d.open=o);
  removeEventListener("afterprint",done);removeEventListener("pointerdown",done);requestAnimationFrame(()=>scrollTo(0,y));setTimeout(()=>scrollTo(0,y),300)};
 addEventListener("afterprint",done);window.print();
 // Rückfall nur über Antippen der Seite: Safari erzeugt die Vorschau verzögert und neu (Ausrichtung, Papier), Fokus- und
 // Medienwechsel kommen dort schon vorher – ein Aufräumen dann druckt die ganze Seite
 setTimeout(()=>addEventListener("pointerdown",done),1500)});
// Drehen (Hoch-/Querformat) bzw. Breitenwechsel: dieselbe Stelle behalten. Gemerkt wird das Element unter der Kopfleiste
// und sein Abstand; nach dem Umbruch wird es wieder an dieselbe Höhe gerollt (Safari hat keine eigene Scroll-Verankerung)
{let anc=null,hold=0,w0=innerWidth,tick=0;const top=()=>(document.querySelector("h1")?.getBoundingClientRect().bottom||0)+8;
 const mark=()=>{if(Date.now()<hold||scrollY<10){if(scrollY<10)anc=null;return}const m=document.querySelector("main");if(!m)return;
  const r=m.getBoundingClientRect(),el=document.elementFromPoint(Math.min(r.left+40,innerWidth-10),top());if(el&&m.contains(el))anc=[el,el.getBoundingClientRect().top]};
 addEventListener("scroll",()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;mark()})}},{passive:true});
 addEventListener("resize",()=>{if(innerWidth===w0)return;w0=innerWidth;if(!anc||!anc[0].isConnected)return;const [el,dy]=anc;hold=Date.now()+900;
  const go=()=>{const r=el.getBoundingClientRect();if(r.height||r.width)scrollBy(0,r.top-dy)};[0,120,350,700].forEach(t=>setTimeout(go,t))})}
// Zweiteilige Bauteilbilder (links Bauteil, rechts Schaltzeichen; Marke .split vom Zeichner): beide Hälften je in ihrer Bildhälfte mittig,
// ist eine Hälfte breiter als die Bildhälfte, an den Rand gerückt mit mindestens 12 Einheiten Abstand. Neu bei Sprachwechsel (Textbreiten)
function balance2(svg){const g=svg.firstElementChild;if(!g)return;let gl=svg._gl,gr=svg._gr;
 if(!gl){const m=g.querySelector(":scope>.split");if(!m)return;gl=document.createElementNS(NS,"g");gr=document.createElementNS(NS,"g");
  const kids=[...g.childNodes],i=kids.indexOf(m);kids.slice(0,i).forEach(e=>gl.append(e));kids.slice(i+1).forEach(e=>gr.append(e));m.remove();g.append(gl,gr);svg._gl=gl;svg._gr=gr}
 gl.removeAttribute("transform");gr.removeAttribute("transform");let a,b,bc;try{a=gl.getBBox();b=gr.getBBox();
  // Beschriftungen mit .bbx (z. B. „3, 8 CA“ am Leitungsende) zählen fürs Zentrieren nicht mit, nur für den Platz
  const ex=[...gr.querySelectorAll(".bbx")];ex.forEach(e=>e.style.display="none");bc=gr.getBBox();ex.forEach(e=>e.style.display="")}catch(e){return}if(!a.width||!b.width)return;
 // ist eine Hälfte breiter als die halbe Bildbreite, wird das Bild breiter angelegt (viewBox), damit die Aufteilung 50/50 bleibt
 const vb=svg.viewBox.baseVal;if(svg._W0==null)svg._W0=vb.width;const M=4,GAP=12,ov=Math.max(b.x+b.width-(bc.x+bc.width),bc.x-b.x),W=Math.max(550,2*(Math.max(a.width,bc.width+2*ov)+M+GAP/2));   // einheitliche Breite 550 → alle Schaltzeichen im selben Maßstab (nur sehr breite wie 7-Segment größer)
 svg.setAttribute("viewBox",`${vb.x} ${vb.y} ${W} ${vb.height}`);let dl=W/4-(a.x+a.width/2),dr=3*W/4-(bc.x+bc.width/2);
 if(b.x+b.width+dr>W-M)dr=W-M-(b.x+b.width);if(b.x+dr<W/2+M&&b.width<W/2-2*M)dr=W/2+M-b.x;
 if(a.x+dl<M)dl=M-a.x;if(a.x+a.width+dl>b.x+dr-GAP)dl=b.x+dr-GAP-(a.x+a.width);if(a.x+dl<M)dl=M-a.x;
 // beide Hälften auch senkrecht mittig zueinander (gleicher Abstand oben und unten)
 const Y0=Math.min(a.y,b.y),Y1=Math.max(a.y+a.height,b.y+b.height),cy=(Y0+Y1)/2,ul=cy-(a.y+a.height/2),ur=cy-(b.y+b.height/2);
 gl.setAttribute("transform",`translate(${dl.toFixed(1)} ${ul.toFixed(1)})`);gr.setAttribute("transform",`translate(${dr.toFixed(1)} ${ur.toFixed(1)})`);
 // oben und unten gleicher Rand wie bei den Rechnern: Höhe auf den Inhalt zuschneiden (16 Einheiten Rand)
 const y0=Math.min(a.y+ul,b.y+ur),y1=Math.max(a.y+ul+a.height,b.y+ur+b.height),P=16;svg.setAttribute("viewBox",`${vb.x} ${(y0-P).toFixed(1)} ${W} ${(y1-y0+2*P).toFixed(1)}`)}
{const all=()=>document.querySelectorAll("svg.chipsvg").forEach(s=>{if(s.querySelector(".split")||s._gl)balance2(s)});
 requestAnimationFrame(all);new MutationObserver(()=>requestAnimationFrame(all)).observe(root,{attributes:true,attributeFilter:["lang"]})}
// Stromfluss in der Kopfleiste: läuft / angehalten / aus (wird pro Gerät gemerkt)
// ein Knopf, jeder Klick schaltet weiter: läuft → angehalten → aus → läuft
{const fb=$("flowBtn");if(fb){let m="run";try{m=localStorage.getItem(KEY+"flow")||"run"}catch(e){}
 const L={run:["❚❚ Pause","❚❚ Pause","Stromfluss anhalten","Pause current flow"],pause:["■ Stopp","■ Stop","Stromfluss ausblenden","Hide current flow"],off:["▶ Start","▶ Start","Stromfluss starten","Start current flow"]};
 const show=()=>{const en=root.lang==="en",l=L[m];document.getElementById("clkbar").dataset.flow=m;const t=en?l[1]:l[0],i=t.indexOf(" ");fb.innerHTML=ICO[t.slice(0,i)]+`<span class="fw">${t.slice(i)}</span>`;fb.title=en?l[3]:l[2];fb.setAttribute("aria-label",fb.title)};
 FLOW.setMode(m);show();new MutationObserver(show).observe(root,{attributes:true,attributeFilter:["lang"]});
 fb.onclick=()=>{m={run:"pause",pause:"off",off:"run"}[m];FLOW.setMode(m);show();try{localStorage.setItem(KEY+"flow",m)}catch(e){}}}}
// Bauteile einzeln ein-/ausklappen (Pfeil rechts im Kopf oder Tipp auf den Kopf); Doppelpfeil im Unterkapitel klappt alle Bauteile darin
function shut(a,on){if(!on)a.querySelectorAll(".fig[data-chip]").forEach(renderFig);a.classList.toggle("shut",on);const b=a.querySelector(".chf");if(b)b.setAttribute("aria-expanded",String(!on));
 // beim Aufklappen: Bilder neu ausrichten (im zugeklappten Zustand lassen sie sich nicht messen) und Rechner neu zeichnen lassen
 if(!on)requestAnimationFrame(()=>{a.querySelectorAll("svg.chipsvg").forEach(s=>{if(s.querySelector(".split")||s._gl)balance2(s)});dispatchEvent(new Event("resize"))});
 const u=a.closest(".sub");if(u)u.classList.toggle("allshut",[...u.querySelectorAll("article.chip")].every(x=>x.classList.contains("shut")))}
document.addEventListener("click",e=>{const ca=e.target.closest(".chall");if(ca){e.stopPropagation();const u=ca.closest(".sub"),cs=[...u.querySelectorAll("article.chip")],on=cs.some(a=>!a.classList.contains("shut"));   // Rechner (z. B. LED) zählt mit
   cs.forEach(a=>shut(a,on));u.classList.toggle("allshut",on);if(u.classList.contains("closed"))openSub(u,true);return}
 const h=e.target.closest("article.chip>.chh");if(!h||e.target.closest(".prbtn,a,.clink"))return;const a=h.parentNode;shut(a,!a.classList.contains("shut"))});
// Tooltips nur in der eingestellten Sprache: Texte der Form „deutsch / english“ werden aufgeteilt; Knöpfe ohne title bekommen ihn aus aria-label,
// Kapitel- und Unterkapitelköpfe einen eigenen
document.querySelectorAll("h2.coll,.sub>h3.coll").forEach(h=>{if(!h.title)h.title="Kapitel ein-/ausklappen / Collapse or expand section"});
function biAttrs(){const en=root.lang==="en";
 document.querySelectorAll("button:not([title])[aria-label],select:not([title])[aria-label]").forEach(e=>{if(!/^(clkBtn|flowBtn)$/.test(e.id))e.title=e.getAttribute("aria-label")});
 document.querySelectorAll("[title*=' / '],[aria-label*=' / '],[data-tt]").forEach(e=>{
 for(const a of ["title","aria-label"]){const k=a==="title"?"ttt":"tta";let v=e.dataset[k];if(!v){v=e.getAttribute(a);if(!v||!v.includes(" / "))continue;e.dataset[k]=v;e.dataset.tt=1}
  const [de,en2]=v.split(" / ");e.setAttribute(a,en?en2:de)}})}
biAttrs();new MutationObserver(()=>setTimeout(biAttrs)).observe(root,{attributes:true,attributeFilter:["lang"]});
// Direktlinks (#c-7400, #kap7-3 …): Ziel aufklappen und hinspringen, auch bei späterem Wechsel des Ankers
function goHash(){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const t=document.getElementById(id);if(!t)return;
 openFor(t);const a=t.closest("article.chip");if(a)shut(a,false);requestAnimationFrame(()=>t.scrollIntoView())}
setTimeout(()=>{if(!window._restored)goHash()},50);addEventListener("hashchange",goHash);
// Knopf „nach oben“, erscheint nach etwa zwei Bildschirmhöhen
{const b=document.createElement("button");b.type="button";b.id="toTop";b.title="Nach oben / Back to top";b.setAttribute("aria-label",b.title);
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';document.body.append(b);
 b.onclick=()=>scroller().scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 const chk=()=>b.classList.toggle("on",scroller().scrollTop>2*innerHeight);addEventListener("scroll",chk,{passive:true});document.body.addEventListener("scroll",chk,{passive:true})}
// Barrierefreiheit: Schaltbilder mit Beschreibung für Screenreader


// Offline-Nutzung: Service Worker (sw.js) speichert die Seite und die Schrift; nur über http(s), nicht als Datei
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
// Druckersymbol auch in den Rechnern (oben rechts im Rechnerbereich)
// Rechner: einleitende Absätze vor den Eintrag ziehen – sie sind die Einleitung des Unterkapitels und bleiben beim Einklappen sichtbar
document.querySelectorAll(".xcalc").forEach(x=>{const art=x.closest("article.calc");if(!art)return;
 while(x.firstElementChild&&x.firstElementChild.tagName==="P"&&x.firstElementChild.dataset.l&&!x.firstElementChild.className){const p=x.firstElementChild;p.className="subi";art.before(p)}});   // Rechner: Druckersymbol in der Überschriftszeile links neben dem Pfeil

// Fokusrahmen nur bei Tastaturbedienung: Tab/Pfeiltasten schalten ihn ein, Maus/Finger wieder aus
addEventListener("keydown",e=>{if(/^(Tab|Arrow|Enter| |Home|End|Page)/.test(e.key))document.body.classList.add("kbd")},true);addEventListener("pointerdown",()=>document.body.classList.remove("kbd"),true);
