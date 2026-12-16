// erzeugt cases.json und ours.json aus der echten Seite (SIM[id].f)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1200);
const ids=process.argv.slice(2);
const r=await p.evaluate(ids=>{const cases=[],ours=[];for(const id of ids){const c=CHIPS.find(c=>c.id===id),t=c.tr,A=Math.abs;
  const add=(name,inp)=>{cases.push({id,sym:c.sym,name,in:inp});ours.push(SIM[id].f(inp))};
  if(c.sym==="npn"||c.sym==="pnp"){const V=Math.min(12,A(t.vce)),ic=A(t.ic),h=t.hfe,vbe=A(t.vbe||0.7);
    add("Standard",{VCC:V,U:5,RB:1e4,RL:1e3});
    const ia=0.1*ic;add("aktiv",{VCC:V,U:5,RB:+((5-vbe)/(ia/h)).toPrecision(3),RL:+(0.3*V/ia).toPrecision(3)});
    const is=0.3*ic;add("Sättigung",{VCC:V,U:5,RB:+((5-vbe)/(3*is/h)).toPrecision(3),RL:+(V/is).toPrecision(3)})}
  else if(c.sym==="nmos"||c.sym==="pmos"){const V=Math.min(12,A(t.vds)),id0=A(t.id);
    add("UGS Datenbl.",{VDD:V,UGS:A(t.vgs),RL:+(V/(0.8*id0)).toPrecision(3)});add("UGS 4,5 V",{VDD:V,UGS:4.5,RL:+(V/(0.3*id0)).toPrecision(3)});add("UGS Vth+1",{VDD:V,UGS:A(t.vth)+1,RL:+(V/(0.1*id0)).toPrecision(3)})}
  else{const vf=t.vf,fm=A(t.ifmax);for(const [n,i] of [["1 mA",1e-3],["IF Datenbl.",t.if],["0,8·IFmax",0.8*fm]])add(n,{U:5,RS:+((5-vf)/i).toPrecision(3)})}}
  return {cases,ours}},ids);
fs.writeFileSync(process.cwd()+'/cases.json',JSON.stringify(r.cases));fs.writeFileSync(process.cwd()+'/ours.json',JSON.stringify(r.ours));console.log(r.cases.length,'Fälle');await b.close()})();
