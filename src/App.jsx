import { useState, useMemo } from "react";

const RATES = {
  base: { ga_first:45.68, ga_sub:45.68, drug:15.00, pulp:71.00, ssc:75.00, ant_resin:75.00, extract:41.00, exam:25.00, xray:40.00 },
  prop56: { ga_first:122.50, ga_sub:122.50, drug:21.00, pulp:99.40, ssc:120.00, ant_resin:105.00, extract:57.40, exam:66.00, xray:48.00 },
};

const fmt = n => "$" + Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,",");

function Counter({ value, onChange, min=0, max=12 }) {
  const btn = { background:"#0a2038", border:"none", borderRadius:5, color:"#e2e8f0", width:32, height:32, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center" };
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <button style={btn} onClick={() => onChange(Math.max(min, value-1))}>−</button>
      <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:18, fontWeight:600, color:"#38bdf8", minWidth:32, textAlign:"center" }}>{value}</span>
      <button style={btn} onClick={() => onChange(Math.min(max, value+1))}>+</button>
    </div>
  );
}

function Toggle({ value, onChange, options }) {
  return (
    <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
      {options.map(o => (
        <button key={o.v} onClick={() => onChange(o.v)} style={{
          padding:"6px 12px", borderRadius:6, border:"1px solid",
          borderColor: value===o.v ? "#38bdf8" : "#1a3050",
          background: value===o.v ? "rgba(56,189,248,0.12)" : "transparent",
          color: value===o.v ? "#38bdf8" : "#4a6480",
          fontFamily:"'Syne',sans-serif", fontSize:11, fontWeight:700, cursor:"pointer",
        }}>{o.l}</button>
      ))}
    </div>
  );
}

function PriceInput({ value, onChange }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:4 }}>
      <span style={{ color:"#38bdf8", fontFamily:"'IBM Plex Mono',monospace", fontSize:13 }}>$</span>
      <input type="number" value={value} min={0} max={2000} step={25}
        onChange={e => onChange(parseFloat(e.target.value)||0)}
        style={{ background:"#060f1d", border:"1px solid #1a3050", borderRadius:6, color:"#e2e8f0",
          fontFamily:"'IBM Plex Mono',monospace", fontSize:14, padding:"6px 9px", width:88, textAlign:"right", outline:"none" }}
      />
    </div>
  );
}

function Card({ title, accent="#38bdf8", children }) {
  return (
    <div style={{ background:"#071e38", border:"1px solid #0d2842", borderRadius:12, padding:"16px 18px", marginBottom:12 }}>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:9, fontWeight:800, letterSpacing:"0.18em", color:accent, textTransform:"uppercase", marginBottom:13 }}>{title}</div>
      {children}
    </div>
  );
}

function Row({ label, sub, right }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid rgba(13,40,66,0.9)" }}>
      <div style={{ flex:1, paddingRight:12 }}>
        <div style={{ color:"#8faec8", fontSize:13, fontFamily:"'Syne',sans-serif" }}>{label}</div>
        {sub && <div style={{ color:"#2a4a6a", fontSize:10, fontFamily:"'IBM Plex Mono',monospace", marginTop:3 }}>{sub}</div>}
      </div>
      <div>{right}</div>
    </div>
  );
}

function SRow({ label, val, sub, color="#9ab0c4" }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"7px 0", borderBottom:"1px solid rgba(13,40,66,0.7)" }}>
      <div>
        <div style={{ color:"#4a6480", fontSize:12, fontFamily:"'Syne',sans-serif" }}>{label}</div>
        {sub && <div style={{ color:"#1a3050", fontSize:10, fontFamily:"'IBM Plex Mono',monospace", marginTop:2 }}>{sub}</div>}
      </div>
      <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color }}>{val}</div>
    </div>
  );
}

export default function App() {
  const [prop56, setProp56] = useState(false);
  const [gaDur, setGaDur] = useState(90);
  const [drugCt, setDrugCt] = useState(4);
  const [antCt, setAntCt] = useState(4);
  const [antType, setAntType] = useState("oop");
  const [antPrice, setAntPrice] = useState(250);
  const [postCt, setPostCt] = useState(6);
  const [postType, setPostType] = useState("ssc");
  const [postPrice, setPostPrice] = useState(350);
  const [pulpCt, setPulpCt] = useState(6);
  const [extCt, setExtCt] = useState(2);
  const [exam, setExam] = useState(true);
  const [noShow, setNoShow] = useState(150);
  const [anesthFee, setAnesthFee] = useState(700);

  const r = prop56 ? RATES.prop56 : RATES.base;

  const c = useMemo(() => {
    const units = gaDur/15;
    const gaRev = r.ga_first + (units-1)*r.ga_sub;
    const drugRev = drugCt*r.drug;
    const antRev = antCt * (antType==="covered" ? r.ant_resin : antPrice);
    const antMedi = antType==="covered";
    const postRev = postCt * (postType==="ssc" ? r.ssc : postPrice);
    const postMedi = postType==="ssc";
    const pulpRev = pulpCt*r.pulp;
    const extRev = extCt*r.extract;
    const examRev = exam ? r.exam+r.xray : 0;
    const mediCal = gaRev+drugRev+pulpRev+extRev+examRev+(antMedi?antRev:0)+(postMedi?postRev:0);
    const priv = noShow+(!antMedi?antRev:0)+(!postMedi?postRev:0);
    const total = mediCal+priv;
    const dental = total-anesthFee;
    return { gaRev, drugRev, antRev, antMedi, postRev, postMedi, pulpRev, extRev, examRev, mediCal, priv, total, dental };
  }, [prop56, gaDur, drugCt, antCt, antType, antPrice, postCt, postType, postPrice, pulpCt, extCt, exam, noShow, anesthFee, r]);

  const anPct = c.total>0 ? anesthFee/c.total*100 : 0;
  const denOk = c.dental >= 800;
  const totOk = c.total >= 1800;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Syne:wght@400;600;700;800&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        body { background:#030d1a; }
        input[type=range]{ accent-color:#38bdf8; width:100%; cursor:pointer; }
        input[type=number]::-webkit-inner-spin-button{ opacity:0.4; }
        ::-webkit-scrollbar{ width:6px; }
        ::-webkit-scrollbar-thumb{ background:#0d2842; border-radius:3px; }
        button:active{ opacity:0.8; }
        @media (max-width: 768px) {
          .grid-layout { grid-template-columns: 1fr !important; }
          .sticky-col { position: static !important; }
        }
      `}</style>

      <div style={{ fontFamily:"'Syne',sans-serif", background:"#030d1a", minHeight:"100vh", color:"#e2e8f0", padding:"20px 24px", maxWidth:1100, margin:"0 auto" }}>

        <div style={{ marginBottom:16 }}>
          <div style={{ fontSize:9, letterSpacing:"0.22em", color:"#38bdf8", fontWeight:800, textTransform:"uppercase", marginBottom:4 }}>
            Medi-Cal Dental · Pediatric Full Mouth Rehab · Under 7 yrs · DHCS Prop 56 Schedule
          </div>
          <div style={{ fontSize:26, fontWeight:800, letterSpacing:"-0.03em", lineHeight:1.1 }}>GA Revenue Calculator</div>
          <div style={{ fontSize:11, color:"#2a4a6a", marginTop:4 }}>Hypnos Dental Anesthesia · Case-Level Revenue & Distribution Modeling</div>
        </div>

        <div style={{ background:prop56?"rgba(56,189,248,0.06)":"rgba(239,68,68,0.06)", border:"1px solid "+(prop56?"rgba(56,189,248,0.4)":"rgba(239,68,68,0.35)"), borderRadius:10, padding:"12px 16px", marginBottom:16, display:"flex", justifyContent:"space-between", alignItems:"center", gap:12, flexWrap:"wrap" }}>
          <div>
            <div style={{ fontSize:12, fontWeight:800, color:prop56?"#38bdf8":"#ef4444", letterSpacing:"0.07em", textTransform:"uppercase", marginBottom:3 }}>
              {prop56 ? "✓  Prop 56 Rates Active — Current State" : "⚠  Base SMA Rates Only — Post-Cut (Jul 2026)"}
            </div>
            <div style={{ fontSize:10, color:"#3a5a7a" }}>
              {prop56 ? "GA unit: $122.50 · Supplemental payments currently in effect" : "GA unit: $45.68 · 63% reduction per 15-min increment vs. Prop 56"}
            </div>
          </div>
          <button onClick={() => setProp56(!prop56)} style={{ padding:"9px 18px", borderRadius:8, border:"none", background:prop56?"#38bdf8":"#ef4444", color:prop56?"#030d1a":"#fff", fontFamily:"'Syne',sans-serif", fontSize:11, fontWeight:800, letterSpacing:"0.1em", cursor:"pointer", whiteSpace:"nowrap", textTransform:"uppercase" }}>
            {prop56 ? "→ Switch to Base Rates" : "→ Switch to Prop 56"}
          </button>
        </div>

        <div className="grid-layout" style={{ display:"grid", gridTemplateColumns:"1.1fr 0.9fr", gap:16, alignItems:"start" }}>
          <div>
            <Card title="Anesthesia — Medi-Cal Billable (Fixed Codes)">
              <Row label="GA Duration" sub={"D9222 ×1  +  D9223 ×"+(gaDur/15-1)+"  ·  Billed: "+fmt(c.gaRev)}
                right={<select value={gaDur} onChange={e=>setGaDur(Number(e.target.value))} style={{ background:"#060f1d", border:"1px solid #1a3050", borderRadius:6, color:"#38bdf8", fontFamily:"'IBM Plex Mono',monospace", fontSize:13, padding:"6px 10px", cursor:"pointer", outline:"none" }}>
                  {[60,75,90,105,120].map(d=><option key={d} value={d}>{d} min ({d/15} units)</option>)}
                </select>}
              />
              <Row label="D9610 — Parenteral Drugs" sub={drugCt+" × "+fmt(r.drug)+" = "+fmt(c.drugRev)+"  ·  Document each drug individually"}
                right={<Counter value={drugCt} onChange={setDrugCt} min={0} max={8}/>}
              />
              <div style={{ display:"flex", justifyContent:"space-between", paddingTop:11 }}>
                <span style={{ fontSize:11, color:"#2a4a6a", fontFamily:"'IBM Plex Mono',monospace" }}>GA + Drugs subtotal</span>
                <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:19, fontWeight:600, color:"#38bdf8" }}>{fmt(c.gaRev+c.drugRev)}</span>
              </div>
            </Card>

            <Card title="Anterior Crowns">
              <Row label="Count" sub="" right={<Counter value={antCt} onChange={setAntCt} min={0} max={8}/>}/>
              <Row label="Crown Type" sub={antType==="covered" ? "D2390 Resin — Medi-Cal covered · "+fmt(r.ant_resin)+"/tooth" : "Zirconia — Private pay (OOP). Do NOT also bill D2390 on same tooth."}
                right={<Toggle value={antType} onChange={setAntType} options={[{v:"covered",l:"Medi-Cal D2390"},{v:"oop",l:"OOP Zirconia"}]}/>}
              />
              {antType==="oop" && <Row label="OOP Price / Tooth" sub="Requires signed non-covered benefit upgrade form" right={<PriceInput value={antPrice} onChange={setAntPrice}/>}/>}
              <div style={{ display:"flex", justifyContent:"space-between", paddingTop:10 }}>
                <span style={{ fontSize:11, color:"#2a4a6a", fontFamily:"'IBM Plex Mono',monospace" }}>Anterior subtotal · {antType==="covered" ? "Medi-Cal" : "🔶 Private Pay"}</span>
                <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:15, color:antType==="oop"?"#f59e0b":"#9ab0c4" }}>{fmt(c.antRev)}</span>
              </div>
            </Card>

            <Card title="Posterior Crowns">
              <Row label="Count" sub="" right={<Counter value={postCt} onChange={setPostCt} min={0} max={12}/>}/>
              <Row label="Crown Type" sub={postType==="ssc" ? "D2930 SSC Primary — Medi-Cal covered · "+fmt(r.ssc)+"/tooth" : "Zirconia — Private pay (OOP). Not a covered Medi-Cal benefit for posteriors."}
                right={<Toggle value={postType} onChange={setPostType} options={[{v:"ssc",l:"SSC D2930"},{v:"zirconia",l:"OOP Zirconia"}]}/>}
              />
              {postType==="zirconia" && <Row label="OOP Price / Tooth" sub="Requires signed non-covered benefit upgrade form" right={<PriceInput value={postPrice} onChange={setPostPrice}/>}/>}
              <div style={{ display:"flex", justifyContent:"space-between", paddingTop:10 }}>
                <span style={{ fontSize:11, color:"#2a4a6a", fontFamily:"'IBM Plex Mono',monospace" }}>Posterior subtotal · {postType==="ssc" ? "Medi-Cal" : "🔶 Private Pay"}</span>
                <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:15, color:postType==="zirconia"?"#f59e0b":"#9ab0c4" }}>{fmt(c.postRev)}</span>
              </div>
            </Card>

            <Card title="Pulpotomies — D3220">
              <Row label="Count" sub={pulpCt+" × "+fmt(r.pulp)+" = "+fmt(c.pulpRev)+"  ·  Medi-Cal billable"} right={<Counter value={pulpCt} onChange={setPulpCt} min={0} max={12}/>}/>
            </Card>

            <Card title="Extractions — D7111">
              <Row label="Count" sub={extCt+" × "+fmt(r.extract)+" = "+fmt(c.extRev)+"  ·  Coronal remnants, primary"} right={<Counter value={extCt} onChange={setExtCt} min={0} max={10}/>}/>
            </Card>

            <Card title="Administrative">
              <Row label="Exam + Full X-ray Series (D0150 + D0210)"
                sub={exam ? fmt(r.exam)+" + "+fmt(r.xray)+" = "+fmt(c.examRev)+"  ·  Medi-Cal" : "Not included in this case"}
                right={<button onClick={() => setExam(!exam)} style={{ padding:"6px 14px", borderRadius:6, border:"1px solid", borderColor:exam?"#38bdf8":"#1a3050", background:exam?"rgba(56,189,248,0.1)":"transparent", color:exam?"#38bdf8":"#3a5a7a", fontFamily:"'Syne',sans-serif", fontSize:11, fontWeight:700, cursor:"pointer" }}>{exam?"Included":"Excluded"}</button>}
              />
              <div style={{ padding:"13px 0 5px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:9 }}>
                  <div>
                    <div style={{ color:"#8faec8", fontSize:13 }}>No-Show / Cancellation Fee</div>
                    <div style={{ color:"#2a4a6a", fontSize:10, fontFamily:"'IBM Plex Mono',monospace", marginTop:3 }}>Private pay admin fee · Never credited toward services rendered</div>
                  </div>
                  <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:17, fontWeight:600, color:noShow>0?"#f59e0b":"#2a4a6a" }}>{noShow===0?"Waived":fmt(noShow)}</span>
                </div>
                <input type="range" min={0} max={200} step={25} value={noShow} onChange={e=>setNoShow(Number(e.target.value))}/>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:9, color:"#1a3050", marginTop:4, fontFamily:"'IBM Plex Mono',monospace" }}>
                  {[0,50,100,150,200].map(v=><span key={v}>${v}</span>)}
                </div>
              </div>
            </Card>
          </div>

          <div className="sticky-col" style={{ position:"sticky", top:20 }}>
            <Card title="Revenue Summary — Per Case">
              <SRow label="GA + Drugs" val={fmt(c.gaRev+c.drugRev)} sub={"D9222+D9223 ("+gaDur+"min) + D9610×"+drugCt}/>
              {c.examRev>0 && <SRow label="Exam + Radiographs" val={fmt(c.examRev)} sub="D0150 · D0210"/>}
              <SRow label="Pulpotomies" val={fmt(c.pulpRev)} sub={"D3220 × "+pulpCt}/>
              <SRow label="Extractions" val={fmt(c.extRev)} sub={"D7111 × "+extCt}/>
              {antCt>0 && <SRow label={"Anterior Crowns ×"+antCt} val={fmt(c.antRev)} color={antType==="oop"?"#f59e0b":"#9ab0c4"} sub={antType==="covered"?"D2390 · Medi-Cal · "+fmt(r.ant_resin)+"/tooth":"OOP Zirconia · "+fmt(antPrice)+"/tooth"}/>}
              {postCt>0 && <SRow label={"Posterior Crowns ×"+postCt} val={fmt(c.postRev)} color={postType==="zirconia"?"#f59e0b":"#9ab0c4"} sub={postType==="ssc"?"D2930 SSC · Medi-Cal · "+fmt(r.ssc)+"/tooth":"OOP Zirconia · "+fmt(postPrice)+"/tooth"}/>}
              {noShow>0 && <SRow label="No-Show / Cancel Fee" val={fmt(noShow)} sub="Private pay · Admin" color="#f59e0b"/>}

              <div style={{ borderTop:"1px solid #0d2842", margin:"9px 0", paddingTop:11 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:11, color:"#2a4a6a" }}>Medi-Cal Revenue</span>
                  <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"#3a5a7a" }}>{fmt(c.mediCal)}</span>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:13 }}>
                  <span style={{ fontSize:11, color:"#7a4a10" }}>Private Pay Revenue</span>
                  <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"#f59e0b" }}>{fmt(c.priv)}</span>
                </div>
              </div>

              <div style={{ background:totOk?"rgba(56,189,248,0.06)":"rgba(239,68,68,0.06)", border:"1px solid "+(totOk?"rgba(56,189,248,0.3)":"rgba(239,68,68,0.3)"), borderRadius:10, padding:"13px 15px", marginBottom:15 }}>
                <div style={{ fontSize:9, letterSpacing:"0.18em", color:totOk?"#38bdf8":"#ef4444", fontWeight:800, marginBottom:5, textTransform:"uppercase" }}>Total Case Revenue</div>
                <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:36, fontWeight:600, color:"#fff", letterSpacing:"-0.02em", lineHeight:1 }}>{fmt(c.total)}</div>
                {!totOk && <div style={{ fontSize:10, color:"#ef4444", marginTop:7 }}>⚠ Below $1,800 minimum — review case mix</div>}
              </div>

              <div style={{ marginBottom:13 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:9 }}>
                  <div>
                    <div style={{ color:"#8faec8", fontSize:13 }}>Anesthesiologist Flat Fee</div>
                    <div style={{ color:"#2a4a6a", fontSize:10, fontFamily:"'IBM Plex Mono',monospace" }}>Paid from total case revenue pool</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                    <span style={{ color:"#38bdf8", fontFamily:"'IBM Plex Mono',monospace", fontSize:13 }}>$</span>
                    <input type="number" value={anesthFee} min={0} max={2500} step={50} onChange={e=>setAnesthFee(Number(e.target.value)||0)}
                      style={{ background:"#060f1d", border:"1px solid #38bdf8", borderRadius:6, color:"#38bdf8", fontFamily:"'IBM Plex Mono',monospace", fontSize:16, padding:"6px 9px", width:86, textAlign:"right", outline:"none", fontWeight:600 }}/>
                  </div>
                </div>
                <div style={{ height:6, borderRadius:3, background:"#060f1d", overflow:"hidden", margin:"7px 0 11px" }}>
                  <div style={{ height:"100%", width:Math.min(anPct,100)+"%", background:"linear-gradient(90deg,#38bdf8,#818cf8)", borderRadius:3, transition:"width 0.3s ease" }}/>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:9 }}>
                  <div style={{ background:"rgba(56,189,248,0.06)", border:"1px solid rgba(56,189,248,0.18)", borderRadius:9, padding:"12px 13px" }}>
                    <div style={{ fontSize:8, letterSpacing:"0.14em", color:"#38bdf8", fontWeight:800, marginBottom:5, textTransform:"uppercase" }}>Anesthesiologist</div>
                    <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:22, fontWeight:600, color:"#38bdf8" }}>{fmt(anesthFee)}</div>
                    <div style={{ fontSize:10, color:"#2a4a6a", marginTop:3 }}>{anPct.toFixed(1)}% of revenue</div>
                  </div>
                  <div style={{ background:denOk?"rgba(16,185,129,0.06)":"rgba(239,68,68,0.06)", border:"1px solid "+(denOk?"rgba(16,185,129,0.18)":"rgba(239,68,68,0.18)"), borderRadius:9, padding:"12px 13px" }}>
                    <div style={{ fontSize:8, letterSpacing:"0.14em", color:denOk?"#10b981":"#ef4444", fontWeight:800, marginBottom:5, textTransform:"uppercase" }}>Dental Office</div>
                    <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:22, fontWeight:600, color:denOk?"#10b981":"#ef4444" }}>{c.dental<0?"-":""}{fmt(c.dental)}</div>
                    <div style={{ fontSize:10, color:"#2a4a6a", marginTop:3 }}>{(100-anPct).toFixed(1)}% of revenue</div>
                  </div>
                </div>
              </div>

              <div style={{ background:denOk?"rgba(16,185,129,0.04)":"rgba(245,158,11,0.04)", border:"1px solid "+(denOk?"rgba(16,185,129,0.15)":"rgba(245,158,11,0.15)"), borderRadius:8, padding:"9px 11px", fontSize:10, lineHeight:1.5, color:denOk?"#10b981":"#f59e0b" }}>
                {denOk ? "✓  Dental office nets "+fmt(c.dental)+" — meets $800 floor" : "⚠  Dental office nets only "+fmt(c.dental)+" — below $800 target. Add OOP teeth or increase counts."}
              </div>
            </Card>

            <Card title="SMA Rate Reference" accent="#2a4a6a">
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:5 }}>
                {[["D9222","GA First 15min",r.ga_first],["D9223","GA Each Subseq.",r.ga_sub],["D9610","Parenteral Drug",r.drug],
                  ["D3220","Pulpotomy",r.pulp],["D2930","SSC – Primary",r.ssc],["D2390","Ant. Resin Crown",r.ant_resin],
                  ["D7111","Extraction",r.extract],["D0150","Comp. Exam",r.exam],["D0210","Full X-rays",r.xray],
                ].map(([code,label,rate])=>(
                  <div key={code} style={{ background:"#030d1a", borderRadius:7, padding:"8px 10px" }}>
                    <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:9, color:"#38bdf8", marginBottom:2 }}>{code}</div>
                    <div style={{ fontSize:10, color:"#2a4a6a", marginBottom:2 }}>{label}</div>
                    <div style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:"#8faec8", fontWeight:500 }}>{fmt(rate)}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:9, fontSize:9, color:"#1a3050", lineHeight:1.6 }}>
                Source: DHCS Prop-56-Dental-FY19-Codes · Rates reflect active toggle above.
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
