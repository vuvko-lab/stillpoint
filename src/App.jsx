import { useState, useCallback, useRef, useEffect } from "react";

/* ═══════════════════════════════════════════════════════
   DS-4 STILLPOINT — Prototype v8
   Colored resource glyphs · hover tooltips · slot locking
   ═══════════════════════════════════════════════════════ */

// ── Color derivation from 3 base colors ──
function hexToHsl(hex){
  let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
  let h=0,s=0;
  if(max!==min){
    const d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);
    if(max===r)h=((g-b)/d+(g<b?6:0))/6;
    else if(max===g)h=((b-r)/d+2)/6;
    else h=((r-g)/d+4)/6;
  }
  return[h*360,s*100,l*100];
}
function hslToHex(h,s,l){
  h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;
  const a=s*Math.min(l,1-l);
  const f=n=>{const k=(n+h/30)%12;return l-a*Math.max(Math.min(k-3,9-k,1),-1);};
  const toH=x=>Math.round(x*255).toString(16).padStart(2,"0");
  return `#${toH(f(0))}${toH(f(8))}${toH(f(4))}`;
}
function mixHex(a,b,t){
  const ra=parseInt(a.slice(1,3),16),ga=parseInt(a.slice(3,5),16),ba=parseInt(a.slice(5,7),16);
  const rb=parseInt(b.slice(1,3),16),gb=parseInt(b.slice(3,5),16),bb=parseInt(b.slice(5,7),16);
  const toH=x=>Math.round(x).toString(16).padStart(2,"0");
  return `#${toH(ra+(rb-ra)*t)}${toH(ga+(gb-ga)*t)}${toH(ba+(bb-ba)*t)}`;
}

function deriveColors(surface,accent,text){
  const[sh,ss,sl]=hexToHsl(surface);
  const[ah,as,al]=hexToHsl(accent);
  const[th,ts,tl]=hexToHsl(text);
  return{
    bg:surface,
    bg1:hslToHex(sh,ss,sl+7),
    bg2:hslToHex(sh,ss,sl+13),
    bd:hslToHex(sh,ss*0.7,sl+20),
    muted:hslToHex(th,ts*0.4,tl*0.55),
    dim:hslToHex(th,ts*0.3,tl*0.7),
    tn0:hslToHex(sh,ss*0.9,sl+3),
    tn1:hslToHex(sh,ss*0.8,sl+9),
    tn2:hslToHex(sh,ss*0.7,sl+15),
    tn3:hslToHex(sh,ss*0.6,sl+22),
    pri:accent,
    pri1:hslToHex(ah,as*0.9,al+5),
    pri3:hslToHex(ah,as*0.7,al+12),
    pri5:hslToHex(ah,as*0.4,al+20),
    ok0:"#22946e",ok1:"#47d5a6",ok2:"#9ae8ce",
    warn0:"#a87a2a",warn1:"#d7ac61",warn2:"#ecd7b2",
    err0:"#9c2121",err1:"#d94a4a",err2:"#eb9e9e",
    info0:hslToHex(ah,as*0.8,al-15),
    info1:hslToHex(ah,as*0.9,al-5),
    info2:hslToHex(ah,as*0.5,al+15),
  };
}

// ── Default palette ──
const DEFAULT_SURFACE="#030230";
const DEFAULT_ACCENT="#ade2ff";
const DEFAULT_TEXT="#dcf2ff";

let C = deriveColors(DEFAULT_SURFACE,DEFAULT_ACCENT,DEFAULT_TEXT);
// Override semantic colors that shouldn't derive from accent
C.ok0="#22946e";C.ok1="#47d5a6";C.ok2="#9ae8ce";
C.warn0="#a87a2a";C.warn1="#d7ac61";C.warn2="#ecd7b2";
C.err0="#9c2121";C.err1="#d94a4a";C.err2="#eb9e9e";
C.info0="#21498a";C.info1="#4077d1";C.info2="#92b2e5";

const FC={corp:C.warn1,local:C.ok1,explore:C.info1};
const FC0={corp:C.warn0,local:C.ok0,explore:C.info0};

// ── Resource colors ──
// ── Resource colors ──
let RC = { S:"#47d5a6", P:"#4077d1", T:C.pri, M:"#d7ac61", R:C.pri };
const RNAMES = { S:"Scrap",P:"Parts",T:"Tech",M:"Money",R:"Req" };

// ── Tooltip component (viewport-aware, delayed) ──
function Tip({tip,children,style={},block=false}) {
  const [show,setShow]=useState(false);
  const [pos,setPos]=useState({x:0,y:0,flip:false});
  const timerRef=useRef(null);
  const onEnter=(e)=>{
    const r=e.currentTarget.getBoundingClientRect();
    const x=Math.max(140,Math.min(window.innerWidth-140,r.left+r.width/2));
    const aboveSpace=r.top;
    const flip=aboveSpace<80; // flip below if <80px above
    const y=flip?r.bottom+6:r.top-6;
    timerRef.current=setTimeout(()=>{
      setPos({x,y,flip});
      setShow(true);
    },350); // 350ms delay before showing
  };
  const onLeave=()=>{clearTimeout(timerRef.current);setShow(false);};
  if(!tip) return <span style={{display:block?"block":"inline-flex",...style}}>{children}</span>;
  return (
    <span onMouseEnter={onEnter} onMouseLeave={onLeave}
      style={{position:"relative",display:block?"block":"inline-flex",...style}}>
      {children}
      {show&&<span style={{position:"fixed",left:pos.x,top:pos.y,
        transform:pos.flip?"translate(-50%,0)":"translate(-50%,-100%)",
        padding:"5px 10px",borderRadius:6,fontSize:12,fontWeight:500,lineHeight:1.4,
        background:C.bg2,border:`1px solid ${C.pri}55`,color:C.pri5,
        boxShadow:`0 4px 16px ${C.bg}cc`,zIndex:999,
        pointerEvents:"none",maxWidth:260,whiteSpace:"normal"}}>{tip}</span>}
    </span>
  );
}

// ── Game Keywords (StS-style annotations) ──
const KEYWORDS = {
  "Dispatch":{title:"Dispatch",color:C.pri,desc:"Place a card at a zone slot. Uses 1 action. The card's dispatch effect triggers, then it goes to discard."},
  "Log":{title:"Log",color:C.pri,desc:"End your dispatch phase. All remaining hand cards trigger their Log effects and earn Req."},
  "Req":{title:"Requisition (Req)",color:"#6b8cff",desc:"Per-cycle currency earned from zone slots and logging. Spend on market cards, dock progress, or faction influence. Resets each cycle."},
  "Overhead":{title:"Overhead",color:C.warn1,desc:"Total maintenance cost of all your cards. Paid in Money at each sync (every 5 cycles). Can't pay = lose Corporate influence."},
  "Sync":{title:"Sync Audit",color:C.warn1,desc:"Happens every 5 cycles. Dock job deadline, overhead payment, and Corporate review. Miss the dock target = STRIKE."},
  "Strike":{title:"Strike",color:C.err1,desc:"Penalty for missing dock deadlines or unpaid overhead. 3 strikes = contract terminated. Game over."},
  "Scrap":{title:"Scrap (S)",color:C.ok1,desc:"Common resource. Gathered from salvage and local contacts. Used to fabricate Parts or traded for Money."},
  "Parts":{title:"Parts (P)",color:C.info1,desc:"Refined components. Made from Scrap at the Workshop. Used for dock repairs and Connections."},
  "Tech":{title:"Tech (T)",color:C.pri,desc:"Rare advanced components. Source: Premium Stock, Explorers. Sink: gated faction slots."},
  "Money":{title:"Money (M)",color:C.warn1,desc:"Station currency. Earned from Corporate and trade. Pays overhead at sync. Also buys Premium Stock."},
  "Crew":{title:"Crew Card",color:C.pri,desc:"Permanent card. Always returns to hand at start of each cycle. Has a dispatch bonus and log effect."},
  "Influence":{title:"Faction Influence",color:"#9b6dd7",desc:"Reputation with a faction (0-5). Earned by dispatching to faction zones. Unlocks gated slots at level 5."},
  "Progress":{title:"Dock Progress",color:C.err1,desc:"Work toward the current dock job target. Earned at the Docks zone. Must reach the target before sync or get a strike."},
};

// ── KeyTip: inline keyword with StS-style hover tooltip ──
function KeyTip({k,children}){
  const kw=KEYWORDS[k];
  const [show,setShow]=useState(false);
  const [pos,setPos]=useState({x:0,y:0,flip:false});
  const timerRef=useRef(null);
  if(!kw) return <span>{children||k}</span>;
  const onEnter=(e)=>{
    const r=e.currentTarget.getBoundingClientRect();
    const x=Math.max(130,Math.min(window.innerWidth-130,r.left+r.width/2));
    const flip=r.top<100;
    timerRef.current=setTimeout(()=>{setPos({x,y:flip?r.bottom+6:r.top-6,flip});setShow(true);},200);
  };
  return(
    <span onMouseEnter={onEnter} onMouseLeave={()=>{clearTimeout(timerRef.current);setShow(false);}}
      style={{color:kw.color,fontWeight:700,position:"relative"}}>
      {children||k}
      {show&&<span style={{position:"fixed",left:pos.x,top:pos.y,
        transform:pos.flip?"translate(-50%,0)":"translate(-50%,-100%)",
        width:220,padding:"10px 12px",borderRadius:8,
        background:C.bg2,border:`1px solid ${kw.color}55`,
        boxShadow:`0 6px 24px ${C.bg}dd`,zIndex:999,pointerEvents:"none"}}>
        <div style={{fontSize:13,fontWeight:700,color:kw.color,marginBottom:4}}>{kw.title}</div>
        <div style={{fontSize:12,lineHeight:1.5,color:C.pri5,fontWeight:400}}>{kw.desc}</div>
      </span>}
    </span>
  );
}

// ── Colored resource letter with tooltip ──
const RDESC = {
  S:"Scrap — Common salvage material. Gathered from locals and connections.",
  P:"Parts — Refined components. Fabricated from Scrap at the Workshop.",
  T:"Tech — Rare advanced components. Source: Premium Stock, Explorers.",
  M:"Money — Station currency. Earned from Corporate. Pays overhead at sync.",
};
function G({t,n}){
  if(t==="R") return <Tip tip="Requisition — Per-cycle currency from zone slots and logging. Spend on market cards.">
    <Diamond value={n!==undefined?n:"?"} size={16}/></Tip>;
  return <Tip tip={RDESC[t]||t}>
    <span style={{fontWeight:700,color:RC[t]}}>{n!==undefined&&n}{t}</span>
  </Tip>;
}

// ── Diamond badge ──
function Diamond({value,size=20,bg=C.info0,color="#fff"}) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
      width:size,height:size,fontSize:size*0.55,fontWeight:700,color,
      background:bg,transform:"rotate(45deg)",borderRadius:3,lineHeight:1,flexShrink:0}}>
      <span style={{transform:"rotate(-45deg)"}}>{value}</span>
    </span>
  );
}

// ── Card data — dispatch/log use short glyph codes ──
const CREW = [
  {id:"voss",type:"CREW",name:"Voss",title:"Chief Mechanic",
   zones:["market","local","shop","docks"],oh:5,
   disp:["+1",["P"]],dispatchFn:s=>({...s,parts:s.parts+1}),
   logE:["+1",["S"]],logReq:1,logFn:s=>({...s,scrap:s.scrap+1}),accent:C.info1,
   tip:"Crew. Reliable mechanic. Dispatch for Parts, Log for Scrap + Req."},
  {id:"chen",type:"CREW",name:"Chen",title:"Maintenance Lead",
   zones:["market","connect","corp","local","explore","shop","docks"],oh:5,
   disp:["Pay 2",["M"],"→ Draw 1"],
   dispatchOptional:true, dispatchCheck:s=>s.credits>=2,
   dispatchFn:s=>{
     let t={...s,credits:s.credits-2};
     // Draw 1 card from deck
     if(!t.deck.length){t.deck=[...t.discard.filter(c=>c.type!=="CREW")].sort(()=>Math.random()-0.5);t.discard=t.discard.filter(c=>c.type==="CREW");}
     if(t.deck.length) t.hand=[...t.hand,t.deck.pop()];
     return t;
   },
   logE:null,logReq:2,logFn:s=>s,accent:C.ok1,
   tip:"Crew. Goes anywhere. Optionally spend 2M to draw 1 card, or just Log for 2 Req."},
];

const OPP = [
  {id:"vol1",type:"OPP",name:"Settlement Volunteer",zones:["market","local","docks"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:["+1 Local inf"],logReq:0,
   logFn:s=>({...s,localInf:Math.min(5,s.localInf+1)}),accent:C.warn1,
   tip:"Starter. No dispatch bonus. Log grants Local influence."},
  {id:"vol2",type:"OPP",name:"Settlement Volunteer",zones:["market","local","docks"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:["+1 Local inf"],logReq:0,
   logFn:s=>({...s,localInf:Math.min(5,s.localInf+1)}),accent:C.warn1,
   tip:"Starter. No dispatch bonus. Log grants Local influence."},
  {id:"au1",type:"OPP",name:"Station Automation",zones:["market","connect","docks"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:null,logReq:1,logFn:s=>s,accent:C.dim,
   tip:"Starter. No dispatch bonus. Log for 1 Req only."},
  {id:"au2",type:"OPP",name:"Station Automation",zones:["market","connect","docks"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:null,logReq:1,logFn:s=>s,accent:C.dim,
   tip:"Starter. No dispatch bonus. Log for 1 Req only."},
  {id:"di1",type:"OPP",name:"Routine Dispatch",zones:["market","connect","corp"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:null,logReq:2,logFn:s=>s,accent:C.warn1,
   tip:"Starter. No dispatch bonus. Log for 2 Req — your best Req starter."},
  {id:"di2",type:"OPP",name:"Routine Dispatch",zones:["market","connect","corp"],oh:1,
   disp:["—"],dispatchFn:s=>s,logE:null,logReq:2,logFn:s=>s,accent:C.warn1,
   tip:"Starter. No dispatch bonus. Log for 2 Req — your best Req starter."},
];

const MKT = [
  {id:"m_bounty",type:"OPP",name:"Posted Bounty",zones:["market","docks"],oh:2,rc:2,
   disp:["+1",["S"]],dispatchFn:s=>({...s,scrap:s.scrap+1}),logE:null,logReq:1,logFn:s=>s,accent:C.warn1,
   tip:"Cheap. Dispatch for Scrap, Log for 1 Req. Overhead: 2M/sync."},
  {id:"m_shift",type:"OPP",name:"Shift Swap",zones:["connect","corp","docks"],oh:2,rc:2,
   disp:["+1",["M"]],dispatchFn:s=>({...s,credits:s.credits+1}),logE:null,logReq:2,logFn:s=>s,accent:C.warn1,
   tip:"Cheap. Dispatch for Money, Log for 2 Req. Access Corp zone."},
  {id:"m_supplier",type:"OPP",name:"Local Supplier",zones:["local","market","docks"],oh:2,rc:2,
   disp:["+1",["P"]],dispatchFn:s=>({...s,parts:s.parts+1}),logE:["+1 Local inf"],logReq:0,
   logFn:s=>({...s,localInf:Math.min(5,s.localInf+1)}),accent:C.ok1,
   tip:"Cheap. Dispatch for Parts, Log for Local influence. No Req."},
  {id:"m_trade",type:"OPP",name:"Trade Negotiation",zones:["market","corp","docks"],oh:3,rc:3,
   disp:["2",["S"],"→4",["M"]," or 2",["M"],"→3",["S"]],
   dispatchOptional:true,
   dispatchOptions:[
     {label:["2",["S"]," → 4",["M"]],check:s=>s.scrap>=2,fn:s=>({...s,scrap:s.scrap-2,credits:s.credits+4})},
     {label:["2",["M"]," → 3",["S"]],check:s=>s.credits>=2,fn:s=>({...s,credits:s.credits-2,scrap:s.scrap+3})},
   ],
   dispatchFn:s=>s, // fallback, not used directly
   logE:null,logReq:2,logFn:s=>s,accent:C.warn1,
   tip:"Choose: sell 2 Scrap for 4 Money, or buy 3 Scrap for 2 Money. Log for 2 Req."},
];

// ── Action icons for compact display ──
const ACT_ICONS = {
  D:{icon:"■",color:C.ok1,label:"Draw",desc:"Draw cards from draw pile into your hand."},
  X:{icon:"▼",color:C.err1,label:"Burn",desc:"Remove a card from your deck permanently. Thins your deck."},
  W:{icon:"♻",color:"#a86dd9",label:"Cycle",desc:"Discard a card then draw a replacement. Filters your hand."},
  A:{icon:"★",color:C.ok1,label:"+Action",desc:"Gain an extra dispatch action this cycle."},
  V:{icon:"▶",color:"#d45b5b",label:"Progress",desc:"Dock job progress. Reach the target before sync to avoid a strike."},
};

// ── Render dispatch/log arrays with colored glyphs ──
// Array items: "text" | ["S"] | ["R",2] | ["D",1] (draw 1) | ["V",2] (progress)
function RenderGlyphs({parts}) {
  if(!parts||!parts.length) return <span style={{color:C.muted}}>—</span>;
  return <>{parts.map((p,i)=>{
    if(Array.isArray(p)){
      if(p.length>=2 && p[0]==="R") return <Tip key={i} tip="Requisition — Per-cycle currency. Spend on market cards, dock progress, or faction influence.">
        <Diamond value={p[1]} size={16}/></Tip>;
      if(p.length>=2 && ACT_ICONS[p[0]]){
        const a=ACT_ICONS[p[0]];
        const n=p[1];
        const tipText=`${a.label}${n>1?" "+n:""} — ${a.desc}`;
        return <Tip key={i} tip={tipText}>
          <span style={{fontWeight:700,color:a.color,display:"inline-flex",alignItems:"center",gap:1}}>
            <span style={{fontSize:"1.1em"}}>{a.icon}</span>
            {n>1&&<span>{n}</span>}
          </span>
        </Tip>;
      }
      if(p.length===1 && ACT_ICONS[p[0]]){
        const a=ACT_ICONS[p[0]];
        return <Tip key={i} tip={`${a.label} — ${a.desc}`}>
          <span style={{fontWeight:700,color:a.color,fontSize:"1.1em"}}>{a.icon}</span>
        </Tip>;
      }
      return <G key={i} t={p[0]}/>;
    }
    return <span key={i} style={{color:C.pri5}}>{p}</span>;
  })}</>;
}

// ── Draw helper: draw N cards from deck to hand ──

// ── Verbose glyph descriptions for popovers ──
const RNAME_FULL={S:"Scrap",P:"Parts",T:"Tech",M:"Money"};
function DescribeGlyphs({prefix,parts}){
  if(!parts||!parts.length) return null;
  // Build description fragments
  const frags=[];
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    if(Array.isArray(p)){
      if(p[0]==="R"&&p.length>=2){
        frags.push(<span key={i}><Diamond value={p[1]} size={14}/> <span style={{color:C.muted,fontSize:11}}>[Req]</span></span>);
      } else if(ACT_ICONS[p[0]]){
        const a=ACT_ICONS[p[0]];
        const n=p.length>=2?p[1]:1;
        frags.push(<span key={i} style={{color:a.color,fontWeight:700}}>
          {a.icon}{n>1&&n} <span style={{color:C.muted,fontSize:11}}>[{a.label}]</span>
        </span>);
      } else if(RNAME_FULL[p[0]]){
        frags.push(<span key={i}><span style={{fontWeight:700,color:RC[p[0]]}}>{p[0]}</span>
          {" "}<span style={{color:C.muted,fontSize:11}}>[{RNAME_FULL[p[0]]}]</span></span>);
      }
    } else if(typeof p==="string"){
      // Text like "+1", "+3", ",", " "
      const trimmed=p.trim();
      if(trimmed&&trimmed!==","&&trimmed!=="or")
        frags.push(<span key={i} style={{color:C.pri5,fontWeight:600}}>{p}</span>);
    }
  }
  if(!frags.length) return null;
  return <span style={{display:"inline-flex",alignItems:"center",gap:3,flexWrap:"wrap"}}>
    {prefix&&<span style={{color:C.muted,fontSize:11,fontWeight:600}}>{prefix}</span>}
    {frags}
  </span>;
}

function drawN(state, n=1){
  let t={...state, deck:[...state.deck], hand:[...state.hand], discard:[...state.discard]};
  for(let i=0;i<n;i++){
    if(!t.deck.length){
      t.deck=t.discard.filter(c=>c.type!=="CREW").sort(()=>Math.random()-0.5);
      t.discard=t.discard.filter(c=>c.type==="CREW");
    }
    if(t.deck.length) t.hand.push(t.deck.pop());
  }
  return t;
}

// ── Zone definitions ──
const ZONES = [
  {id:"corp",name:"CORPORATE",icon:"🏛",type:"faction",fk:"corpInf",color:FC.corp,color0:FC0.corp,
   tip:"Dispatch here for +1 Corporate influence. Money and authority.",
   slots:[
     {name:"File Report",cost:null,costTxt:"Free",reward:["+2",["M"]],
      check:()=>true,pay:s=>s,fx:s=>({...s,credits:s.credits+2}),
      tip:"Free action. Gain 2 Money. No cost, always available."},
     {name:"Executive Contract",cost:[2,["T"]],costTxt:["2",["T"]],
      reward:["+7",["M"]," ",["A"]],gate:"Corp ≥ 5",
      check:s=>s.tech>=2&&s.corpInf>=5,pay:s=>({...s,tech:s.tech-2}),
      fx:s=>({...s,credits:s.credits+7,actions:s.actions+1}),
      tip:"Spend 2 Tech for massive payout: 7 Money + extra dispatch action this turn. Requires Corporate influence ≥ 5."},
   ]},
  {id:"local",name:"LOCALS",icon:"👥",type:"faction",fk:"localInf",color:FC.local,color0:FC0.local,
   tip:"Dispatch here for +1 Local influence. Community and scrap.",
   slots:[
     {name:"Community Aid",cost:null,costTxt:"Free",reward:["+1",["S"]," ",["W"]],
      check:()=>true,pay:s=>s,fx:s=>({...s,scrap:s.scrap+1}),
      tip:"Free. Gain 1 Scrap and cycle a card from hand (discard 1, draw 1)."},
     {name:"Elder Council",cost:[1,["P"]],costTxt:["1",["P"]],
      reward:["+3",["S"]," ",["R",2]],gate:"Local ≥ 5",
      check:s=>s.parts>=1&&s.localInf>=5,pay:s=>({...s,parts:s.parts-1}),
      fx:s=>({...s,scrap:s.scrap+3,req:(typeof s.req==='number'?s.req:0)+2}),
      tip:"Spend 1 Part for 3 Scrap and 2 Req. Requires Local influence ≥ 5."},
   ]},
  {id:"explore",name:"EXPLORERS",icon:"🔭",type:"faction",fk:"explorerInf",color:FC.explore,color0:FC0.explore,
   tip:"Dispatch here for +1 Explorer influence. Research and card draw.",
   slots:[
     {name:"Field Research",cost:null,costTxt:"Free",reward:[["W"]," ",["D",1]],
      check:()=>true,pay:s=>s,fx:s=>s,
      tip:"Free. Replace 1 card in the market row, then draw 1 card to hand."},
     {name:"Deep Analysis",cost:[3,["T"]],costTxt:["3",["T"]],
      reward:[["X",1]," ",["D",2]],gate:"Exp ≥ 5",
      check:s=>s.tech>=3&&s.explorerInf>=5,pay:s=>({...s,tech:s.tech-3}),fx:s=>s,
      tip:"Spend 3 Tech. Remove a card from hand permanently, draw 2 new ones. Deck thinning + refill. Requires Explorer ≥ 5."},
   ]},
  {id:"market",name:"OPEN MARKET",icon:"🏪",type:"common",color:C.pri,
   tip:"Public economy. Anyone can walk in. Time and money.",
   slots:[
     {name:"Browse",cost:null,costTxt:"Free",reward:["+1",["M"],", +1",["P"]],
      check:()=>true,pay:s=>s,fx:s=>({...s,credits:s.credits+1,parts:s.parts+1}),
      tip:"Free. Gain 1 Money and 1 Part. Reliable early-game action."},
     {name:"Bargain Bin",cost:[2,["M"]],costTxt:["2",["M"]],
      reward:["+3",["S"]," ",["R",1]],
      check:s=>s.credits>=2,pay:s=>({...s,credits:s.credits-2}),
      fx:s=>({...s,scrap:s.scrap+3,req:(typeof s.req==='number'?s.req:0)+1}),
      tip:"Spend 2 Money for 3 Scrap and 1 Req. Good Scrap source."},
     {name:"Premium Stock",cost:[5,["M"]],costTxt:["5",["M"]],
      reward:["+1",["T"]," ",["D",2]],
      check:s=>s.credits>=5,pay:s=>({...s,credits:s.credits-5}),
      fx:s=>drawN({...s,tech:s.tech+1},2),
      tip:"Spend 5 Money for 1 Tech and draw 2 cards. Expensive but powerful."},
   ]},
  {id:"connect",name:"CONNECTIONS",icon:"🤝",type:"common",color:C.pri,
   tip:"Hidden economy. Favors and back channels.",
   slots:[
     {name:"Ask Around",cost:null,costTxt:"Free",reward:["+1",["S"]," ",["R",1]],
      check:()=>true,pay:s=>s,
      fx:s=>({...s,scrap:s.scrap+1,req:(typeof s.req==='number'?s.req:0)+1}),
      tip:"Free. Gain 1 Scrap and 1 Req. Safe, flexible action."},
     {name:"Pull Strings",cost:[2,["P"]],costTxt:["2",["P"]],
      reward:[["D",1]," +2",["M"]],
      check:s=>s.parts>=2,pay:s=>({...s,parts:s.parts-2}),
      fx:s=>drawN({...s,credits:s.credits+2},1),
      tip:"Spend 2 Parts. Draw 1 card to hand and gain 2 Money."},
   ]},
  {id:"shop",name:"WORKSHOP",icon:"⚒",type:"special",color:C.dim,
   tip:"Crew only. Convert raw materials into refined ones.",
   slots:[
     {name:"Fabricate",cost:[1,["S"]],costTxt:["1",["S"]],reward:["+1",["P"]],
      check:s=>s.scrap>=1,pay:s=>({...s,scrap:s.scrap-1}),
      fx:s=>({...s,parts:s.parts+1}),
      tip:"Spend 1 Scrap to gain 1 Part. Only crew cards can be dispatched here."},
   ]},
  {id:"docks",name:"DOCKS",icon:"⚓",type:"docks",color:C.pri,
   tip:"Universal access. Every card can dispatch here. Your primary job.",
   slots:[
     {name:"Standard Repair",cost:[1,["P"]],costTxt:["1",["P"]],reward:[["V",1]],
      check:s=>s.parts>=1,pay:s=>({...s,parts:s.parts-1}),
      fx:s=>({...s,jobProgress:s.jobProgress+1}),
      tip:"Spend 1 Part for 1 Job Progress. Reliable, steady repair work."},
     {name:"Rush Job",cost:[2,["S"]," + 2",["P"]],costTxt:["2",["S"],"+2",["P"]],
      reward:[["V",2]],
      check:s=>s.scrap>=2&&s.parts>=2,
      pay:s=>({...s,scrap:s.scrap-2,parts:s.parts-2}),
      fx:s=>({...s,jobProgress:s.jobProgress+2}),
      tip:"Spend 2 Scrap + 2 Parts for 2 Progress. Fast but expensive."},
   ]},
];

// ── State ──
function initState() {
  return {
    cycle:0,phase:"tutorial",tutStep:0,
    crew:CREW.map(c=>({...c})),deck:[...OPP].sort(()=>Math.random()-0.5),
    discard:[],hand:[],placed:[],logged:[],handSize:5,
    actions:3,actionsMax:3,used:0,
    scrap:4,parts:2,tech:0,credits:5,req:0,
    corpInf:0,localInf:0,explorerInf:0,
    jobTarget:6,jobProgress:0,strikes:0,
    market:MKT.map(c=>({...c})),reserveBought:0,reserveMax:2,
    usedSlots:{},pendingDispatch:null,log:[],sel:null,
  };
}

function calcOH(s){
  let t=0;
  for(const c of s.crew)t+=c.oh;
  for(const c of s.deck)t+=c.oh;
  for(const c of s.discard)t+=c.oh;
  // Hand opportunity cards (crew already counted above)
  for(const c of s.hand)if(c.type==="OPP")t+=c.oh;
  // Placed OPP already in discard; logged OPP not yet
  for(const c of s.logged)if(c.type==="OPP")t+=c.oh;
  return t;
}

function drawPhase(s){
  let t={...s,hand:[],phase:"dispatch"};
  // Remove crew cards from discard (they return to hand automatically)
  const crewIds=new Set(t.crew.map(c=>c.id));
  t.discard=t.discard.filter(c=>!crewIds.has(c.id));
  // Create fresh crew for hand
  const cr=t.crew.map(c=>({...c}));const n=t.handSize-cr.length;let drawn=[];
  for(let i=0;i<n;i++){
    // When reshuffling, crew won't be in discard (already removed above)
    if(!t.deck.length){t.deck=[...t.discard].sort(()=>Math.random()-0.5);t.discard=[];}
    if(t.deck.length)drawn.push(t.deck.pop());
  }
  t.hand=[...cr,...drawn];t.used=0;t.req=0;t.placed=[];t.logged=[];t.sel=null;
  t.actions=t.actionsMax;t.usedSlots={};t.pendingDispatch=null;return t;
}

function placeCard(s,cardId,zoneId,slotIdx){
  let t={...s};const ci=t.hand.findIndex(c=>c.id===cardId);
  if(ci===-1||t.used>=t.actions)return t;
  const card=t.hand[ci],zone=ZONES.find(z=>z.id===zoneId);
  if(!zone)return t;
  // Cycle 0: factions and docks unavailable
  if(t.cycle===0&&(zone.type==="faction"||zone.id==="docks"))return t;
  if(zoneId!=="docks"&&!card.zones.includes(zoneId))return t;
  if(zoneId==="shop"&&card.type!=="CREW")return t;
  const sk=`${zoneId}:${slotIdx}`;if(t.usedSlots[sk])return t;
  const sl=zone.slots[slotIdx];if(!sl||!sl.check(t))return t;
  // Pay slot cost and grant slot reward
  t=sl.pay(t);t=sl.fx(t);
  // Faction influence
  if(zone.type==="faction"&&zone.fk)t[zone.fk]=Math.min(5,t[zone.fk]+1);
  // Remove card from hand
  t.hand=t.hand.filter((_,i)=>i!==ci);
  // ALL cards go to discard (crew returns at next draw phase)
  t.discard=[...t.discard,card];
  t.placed=[...t.placed,{card,zoneId,slot:sl.name}];
  t.usedSlots={...t.usedSlots,[sk]:card.name};t.used++;t.sel=null;
  t.log=[...t.log,`→ ${card.name} · ${zone.name}: ${sl.name}`];
  // Tutorial: detect Voss → Workshop
  if(t.tutStep===2&&card.id==="voss"&&zoneId==="shop") t.tutStep=3;
  // Card's dispatch effect: optional or immediate
  if(card.dispatchOptional){
    if(card.dispatchOptions){
      // Multi-choice: show options that pass their check
      const validOpts=card.dispatchOptions.filter(o=>o.check(t));
      if(validOpts.length>0) t.pendingDispatch={card,desc:card.disp,options:card.dispatchOptions};
    } else {
      const canActivate = card.dispatchCheck ? card.dispatchCheck(t) : true;
      if(canActivate) t.pendingDispatch={card,desc:card.disp};
    }
  } else {
    t=card.dispatchFn(t);
  }
  return t;
}

function logPhase(s){
  let t={...s,phase:"spending"};let rq=0;
  for(const c of t.hand){t=c.logFn(t);rq+=c.logReq||0;}
  t.req+=rq;t.logged=[...t.hand];t.hand=[];t.sel=null;
  t.log=[...t.log,`✦ Log ${t.logged.length} cards → +${rq} Req`];return t;
}

function endCycle(s){
  let t={...s};
  for(const c of t.logged)if(c.type==="OPP")t.discard.push(c);
  // Skip sync audit on cycle 0 (tutorial prep cycle)
  if(t.cycle>0&&t.cycle%5===0){
    if(t.jobProgress<t.jobTarget){t.strikes++;t.log=[...t.log,`⚠ STRIKE ${t.strikes}!`];}
    else{t.credits+=3;t.log=[...t.log,`✓ Job done! +3M`];}
    t.jobProgress=0;t.jobTarget=Math.min(10,t.jobTarget+1);
    const oh=calcOH(t);
    if(t.credits>=oh){t.credits-=oh;t.log=[...t.log,`💰 Paid ${oh}M overhead`];}
    else{const d=oh-t.credits;t.credits=0;const loss=Math.ceil(d/2);
      t.corpInf=Math.max(0,t.corpInf-loss);
      t.log=[...t.log,`⚠ Overhead ${oh}M, short ${d}M! -${loss} Corp`];
      if(t.corpInf<=0&&d>0){t.strikes++;t.log=[...t.log,`⚠ STRIKE (unpaid debt)!`];}
    }t.reserveBought=0;
  }
  t.cycle++;t.phase="draw";t.placed=[];t.logged=[];t.req=0;t.sel=null;t.usedSlots={};t.pendingDispatch=null;return t;
}

function buyCard(s,id){
  let t={...s};
  if(id==="reserve"){
    if(t.req<2||t.reserveBought>=t.reserveMax)return t;
    t.req-=2;t.reserveBought++;
    t.discard.push({id:`res${Date.now()}`,type:"OPP",name:"Supply Req.",
      zones:["market","connect","docks"],oh:2,disp:["+1",["P"]],
      dispatchFn:s2=>({...s2,parts:s2.parts+1}),logE:["+1",["M"]],logReq:0,
      logFn:s2=>({...s2,credits:s2.credits+1}),accent:C.dim,
      tip:"Reserve card. Dispatch for Parts, Log for Money."});
    t.log=[...t.log,`⊕ Supply Req. (2R)`];
  }else{
    const i=t.market.findIndex(c=>c.id===id);if(i===-1)return t;
    const c=t.market[i];if(t.req<c.rc)return t;
    t.req-=c.rc;t.discard.push({...c,id:`${c.id}_${Date.now()}`});
    t.market=t.market.filter((_,j)=>j!==i);
    t.log=[...t.log,`⊕ ${c.name} (${c.rc}R)`];
  }return t;
}

// ── Influence Track ──
function InfTrack({value,color,color0,label}){
  return(
    <Tip tip={`${label}: ${value}/5 influence. Reach 5 to unlock gated slot.`}>
      <div style={{display:"flex",flexDirection:"column-reverse",alignItems:"center",gap:4,padding:"4px 8px 4px 4px"}}>
        {[0,1,2,3,4].map(i=>(
          <div key={i} style={{width:16,height:16,borderRadius:"50%",
            background:i<value?color0:C.bg,
            border:`2px solid ${i<value?color:C.bd}`,
            transition:"all 0.3s",
            boxShadow:i<value?`0 0 6px ${color0}44`:"none"}}/>
        ))}
      </div>
    </Tip>
  );
}

// ── Zone Panel ──
function ZonePanel({zone,state,sel,onPlace,zoneColor,onColorChange}){
  const locked=state.cycle===0&&(zone.type==="faction"||zone.id==="docks");
  const canAccess=!locked&&sel&&(zone.id==="docks"||sel.zones.includes(zone.id));
  const workshopBlocked=zone.id==="shop"&&sel&&sel.type!=="CREW";
  const dimmed=locked||(!!sel&&!canAccess)||workshopBlocked;
  const isFaction=zone.type==="faction";
  const zc = zoneColor || "#888";
  // Darker version for backgrounds (mix with surface)
  const zcBg = zc+"12"; // 7% opacity tint
  const zcBorder = canAccess&&!workshopBlocked ? zc+"88" : dimmed ? C.err0+"22" : zc+"44";

  return(
    <Tip block>
      <div style={{display:"flex",width:"100%",
        background:zcBg,
        borderLeft:`3px solid ${zc}`,
        border:`1px solid ${zcBorder}`,
        borderLeftWidth:3,borderLeftColor:zc,
        borderRadius:8,opacity:dimmed?0.3:1,transition:"all 0.2s",overflow:"hidden"}}>
        {isFaction&&<InfTrack value={state[zone.fk]} color={zc} color0={zc}
          label={zone.name}/>}
        <div style={{flex:1,padding:"10px 12px"}}>
          {/* Header with zone name + color picker */}
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
            <span style={{fontSize:15,fontWeight:700,color:zc}}>{zone.icon} {zone.name}</span>
            <ZoneColorPicker zoneId={zone.id} currentColor={zc} onChange={onColorChange}/>
          </div>
          {isFaction&&<div style={{fontSize:11,color:C.muted,marginBottom:6}}>+1 influence</div>}

          {zone.slots.map((sl,i)=>{
            const sk=`${zone.id}:${i}`;
            const occupied=state.usedSlots[sk];
            const ok=canAccess&&!workshopBlocked&&!occupied&&sl.check(state)&&state.used<state.actions;
            const gated=sl.gate&&!sl.check(state);

            if(occupied){
              return(
                <Tip key={i} block tip={`${sl.name}: dispatched ${occupied} this cycle.`}>
                  <div style={{padding:"6px 10px",borderRadius:6,marginBottom:4,width:"100%",
                    background:zc+"18",border:`1px solid ${zc}44`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:13,fontWeight:600,color:zc}}>{sl.name}</span>
                      <span style={{fontSize:10,fontWeight:700,color:zc,
                        background:zc+"22",padding:"1px 8px",borderRadius:10}}>✓ {occupied}</span>
                    </div>
                    <div style={{fontSize:12,opacity:0.3,color:C.bd}}>
                      {sl.costTxt?<RenderGlyphs parts={Array.isArray(sl.costTxt)?sl.costTxt:["Free"]}/>:"Free"}
                      <span> → </span>
                      <RenderGlyphs parts={sl.reward}/>
                    </div>
                  </div>
                </Tip>
              );
            }

            return(
              <Tip key={i} block tip={sl.tip}>
                <div onClick={()=>ok&&onPlace(zone.id,i)} style={{
                  padding:"6px 10px",borderRadius:6,marginBottom:4,width:"100%",
                  cursor:ok?"pointer":"default",
                  background:ok?zc+"15":C.tn1,
                  border:`1px solid ${ok?zc+"55":gated?C.err0+"33":C.tn3+"55"}`,
                  opacity:ok||!canAccess?1:0.3,transition:"all 0.15s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:13,fontWeight:600,color:ok?C.pri5:gated?C.muted:C.pri5}}>{sl.name}</span>
                    {sl.gate&&<span style={{fontSize:10,fontWeight:600,color:C.err1,
                      background:C.err0+"22",padding:"1px 6px",borderRadius:10}}>{sl.gate}</span>}
                  </div>
                  <div style={{fontSize:12,color:C.muted}}>
                    {sl.costTxt?<RenderGlyphs parts={Array.isArray(sl.costTxt)?sl.costTxt:["Free"]}/>:"Free"}
                    <span> → </span>
                    <span style={{color:ok?C.ok1:C.muted}}><RenderGlyphs parts={sl.reward}/></span>
                  </div>
                </div>
              </Tip>
            );
          })}
        </div>
      </div>
    </Tip>
  );
}

// ── Default zone colors (configurable per-session) ──
const DEFAULT_ZONE_COLORS = {
  corp:   "#d7ac61",  // amber — money/authority
  local:  "#47d5a6",  // green — community
  explore:"#4077d1",  // blue — science
  market: "#e8944a",  // orange — trade/commerce
  connect:"#a86dd9",  // purple — hidden channels
  shop:   "#8ba85c",  // olive — industrial
  docks:  "#d45b5b",  // coral red — urgent work
};

const ZONE_ICONS = {
  corp:"🏛",local:"👥",explore:"🔭",market:"🏪",connect:"🤝",shop:"⚒",docks:"⚓",
};

// ── Zone Color Picker ──
function ZoneColorPicker({zoneId,currentColor,onChange}){
  const ref=useRef(null);
  return(
    <span style={{position:"relative",display:"inline-flex",alignItems:"center",cursor:"pointer"}}
      onClick={e=>{e.stopPropagation();ref.current?.click();}}>
      <span style={{fontSize:14,color:currentColor,opacity:0.7,transition:"opacity 0.15s"}}
        onMouseEnter={e=>{e.target.style.opacity=1;e.target.style.fontSize="16px"}}
        onMouseLeave={e=>{e.target.style.opacity=0.7;e.target.style.fontSize="14px"}}>⚙</span>
      <input ref={ref} type="color" value={currentColor}
        onChange={e=>onChange(zoneId,e.target.value)}
        style={{position:"absolute",width:0,height:0,opacity:0,overflow:"hidden"}}/>
    </span>
  );
}


// ── Helene background ──
const HELENE_BG = `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAJYAlgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDjKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKMGgAopQCe1GxvSgBKKMH0ooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACilAp4KgcrQBHRUmwN92gwv6ZoAjopSpHUUlABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUZNFFAD0faanSTNVafG2DzQBb+U9QKTYh/hqPdilD0AP8iM0n2dKaXINL5ooAQ2ynoaY1sw6c1MJQOpqQSAigCgyMvUU2tBiD2qLCk8gUAVKKsskfpUZjHY0ARUU8qAKZQAYpwXNIKnij3DJ4oAi2UuzmriRAdaUwgmgCqseRSNHg1bCYpCvNAFUKRU0eaGFAPTFAEpAbggVE8CsDt4NSZ4ozQBSaJl6imVpIQevSiS0R+RxQBm0Vcay9DTGtHAyOaAK1FKylTgjFJQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABTgpxmm1IvSgABzxTxUWQDSmTjigCR2AFQliTSEk9aKADJNPWRlplFAE5l+XPeo/MNMooAkDbu9NO4GkHSgE0ASLycMKQqN2Kcp3GnquRzQAioAucVIOOlNbpgUE4FAEu7FSK2TVfOcU/PSgCxjIprCiN88GnGgCBhTAOanYUwigBo6UdqMUH9KADOAKmjkwQD0NQUoNAFw0lQiQjFSJhqAGSQq4+YfjVSW1K8ryK0M4NLtFAGMVI6ikrWkhRxyKpzWjLyvIoAq0UpBHWkoAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKMmiigAoxSqcH2qYFW7UAQYoxVoquOlIIwelAFcrxSVMQM4ppX1oAjooIwaKAAUDrRRQBIpw2amU4NRL05p69PpQA49aOoxR1FIKABehp+aaOtLQA4Ha3FTK+RUAoBIP0oAsUhFMRs1KDkUAMUYamSLxxTyKa2ehoAjXmlpQMUUAL2Ap8ZK1GBzUgoAm3Zp6dMGoRTkbBxQBIy4pOlPVgwxSMuKAK81skvI4NUZbd4zyOK1KaQDwRmgDHorRktUfkcGqslq69BkUAQUUpBHWkoAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAp6EimA4qRSDQBKpzTxxTFGadjFADWHNNIqU80wigCBxzTalYdaioAKBRQOtAEintUi8cVF3qQHvQA4HBoPBoNIaAFpc0g6UCgB3eikpe9ADl6YqRW6GouhpwPJFAEjGmmkJNIW4zQAppAeeKbnNSpgCgBQvFFOFBoAFPNA60g60tAD1OGqyuHWqYPOamhfBxQA9lxUZqwRmo2XFAEeKB1paMc0ARS2iScjg1myxmNyprZHFVb6Heu9RyKAM2igjFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUCinKpY0ASRmrCjiokGDUymgBpFIRmpGHGRTGFAETDFRsKmPPWo2GKAIsUCn4oxmgBqfeqRabjmnDrQA4dKKKKAAUd6O9FADqUU3tTxQAtL0xSCl7UAIx5puf0px7U09aAHL3oB+cCkBxSD72aALNB60xTgU4UALSGlzTTQAuafH1qKpocGgCyOgoYZFApaAIsUnSntxTC1AC0YyOaNwb60UAZ95b7TvUcVTrcIDAhuay7q3MT8fdNAFeiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAqWE8kVFUqL0xQBKOtSA4qInBpwb1oAfmim5pc0AIy1GQalppoAhxS08ikxQA3FLilxRigAFApcUuKAEoxS4pcUANwSacGw2DQKMZJ96AFzycUueaYDyKee9AAelNalJooAQ9KQUpoxxQA9GzxUgNU0fD+1WhyOKAHZpM0dqaxoAU80+JijDPSoC1WFwFBNAFxSGGRRUcRwKloAY/SoiKnaoWGKAI8FTTw2aaMnrRtwaAJQaJI1lQq1NU5p6nFAGPPCYXKmoq2LyATR5H3hWQRg4NACUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAVJGcYNR0oPGKAJmOTQrDOKiB7UoYZ5oAmJxSb8U3twajOScUAWkbd0oIqOI+X170jv3zQA88UdahEnPNSKwNAC4oxTgMrmg/zoAQDNOAoAxTwaAGkUlPNIRQA3FHelxQRQA0jnIoz1pfakoAO1GaSigBaRjxxQTTWPpQBCeGqzE+VqseTUsf3KALOeKawoU5WjGaAECg1IDnAqMn0pyDrQBZU4xzU4NVlNSqaAJjgiozRmlxlc0AREelFONJQACjvS0dqAHK2Dg1m38WyXcOhq9wTTLqPzIcdxQBk0UpGDSUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAA60rCkpQeMUAOByOKFGTmmcinq3BFACtJmoyc0HrRQAU5OtNo+lAE3mY+XNSqexqpyKkD9KALNKOtNVtwozQA+lIpoOaWgAxSYpaD0zQA0ikNO6immgBtFKaQ8CgBpOTQw4pCB3pozQAY+U05FISlA4FOJ4AoAI26ipCe1R4pR1oAcKevAqMdcmn5oAkBqVTUK1IDQBOKf2qFWqQGgBrLSU8000AJQaKKAGAYapM7qYaetAGXex+XMcdDVetDUkxtas+gAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAM0A4oooAUGkNFKaAEoBwaKKAHMc80gpexpBQBIjENUrHBqtVjO5AaAHg4XNOBHWos8Uo/lQBJv2nnpTyPlyOlRHDdaeCAu2gBKaaceKaaAEppPNKelNoARhQvApaAKAFHrRR1ooAWlHSkooAdmnCmZxRmgCZTThwwpikU8nNAEy808cUxelOB5oAfTTSg0GgBtFKaSgBpPNPHApmOaf3AoAq6l9xaza09S+4tZlABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFL2pKBQAUUUuKAFFIOtAo/ioAVVLdKkRtq7TTFO16e3NADgc0oplOBoAdTlbK89RTc0hOMGgCU8immkoJoAa1JS0hFAB2paTNFAC9KKKKAFNJmiigApyjg02nqeaABDkkVKDUIPz5HSpA46UAToe1OU1CD3FS56GgCUdaU0nUCkJxQAtJQopelACd6cBzmmnBpepxQBBfjMGfesqti+H+jmsc0AFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUtAAetLSUooAMd6COM0tHagBOop4ORTMYoBoAfTqYKcKAHClPIpopeooAUHiikzR1oAWkoooAKKKKAFoPFJS0AJS0UUAJTlpKKAH0Ec0gpA3OKAHhipB6irAOQCKrjmpFOBigCyp4pTTIzlaeaAFFLRQaAExTlHekNAoAhvz+4NZBrXvh/o5rINABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUooAKWiigAopaKAClpKKACkpaSgBRThTaWgB1KDTaWgBetFFFAC0lFFABRRRQAtFJS0AFLSCloAKWm04dKAEzzQRkE96a42/NSxtnOelAEkZDD3pUO5sUKoxmhRtY4oAsghBUi5OCarE7qsRNuWgCQUHpSDrTu1ACUYxRThQBDdjNs1YxravB/ozVimgAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKWgUtABS0UtABSUUUAJRmlNNNAC0lGaSgBwpRTRThQAtLSUUAOpaQUtABRRRQAUUUUALQKKSgBeQKBRmigApaMZpwFADDzTlAwQaXFOAxQADhcUA0h60o4oAcpzxUsbFTg9Kij9akzz9KALC8mn44qsrkCplkzj3oAd2pVo7UCgBl5/x7tWIa2r0j7O1YpoAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKO1AoAcKWkxS4oAUdKKKKAENJSmmk0ALmkJpKKACiiigApRSUCgB4paaKd2oAUU6mJyKeKACloooASloooAKSlzzSEA0AFLSY96UfWgBRThSD60DNADxmlxQM0uDQAm2lxRzUka5HNADVTjFPZcCl24NPPIwaAIKcH6U4oKQLg80ATxvlcU6oU6kipQaAIrzH2c5rINX9Ql6IKoUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFHandqAF60tNFOzgUAHNIWxSFvSm0ABOaKKKACiiigAooooAKKKKAHCnCmCnigAX7xxT6jPBFS9qACigUUAFFFFACdKWg80lACilxSUooABxSgZpCMmgkjpQBIpp688Gos4571KMHB70APCA4zUqrjpTYfmJNS4xQA1qbTzSUANxSdafik20ACjA4qRRTRTlNAGZfH9+arVNdHMzVDQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAODYppOaKKACiiigAooooAKKKKACiiigAoooFADlHNOpgzTgfWgBSMing/LTad2FACiijvQKAFooooAKQilooATBoBpaKAD6UelFFACnk09cgU0dc0/rQBNbNzirBqrD/AK32q0eRQA2kpaSgBabzTqBzQAgokYpEW9qdjIxVW+kKoEB60AZ7ncxJpKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBQKcKaKWgBwp/pTBT+1AC96B0FIx4pR0FADhSClFJ3oAWkp1JigBKKWkoAKOppaTGDQA+jr0prHpT0FAEsJwOetWV6VVBxU6vxQA40gpM80/HFABSAEHApw6URjJzQAu3HNZd626Y+1asrBIyfasORtzk+tADaKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAHWnUg604CgBQORT6b0xTh1zQAHml7ikxS96AHdKDSDrSigBaKWkoAKTFLRQAlBpaTBzQAYzUg4FNFOoAX3p446U0ClFAEqmng5qENTw1AEh4wBUoGKjTnk1JnAoAp6hLtXaO9ZlT3cm+Y+1QUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRQOtACjrUiioz1qZfu5FACYwcU6gDuaKACilpKAFpR1pBS0AOopBS0AJRilooATBpRmlFFAAM0tApelABinDNIMGnAUAKBThikHNOxn60ATJTbmQRxk0inAye1Z93P5jYB4FAFdjliaSiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKcg5pBSrwCaADuakQYFMUcVKo5oAXFB4pSaQ0AJRS0UAFLSdqUUAKKWkooAWlpBS96AFo6GlxxSDn6igAI7ilBoBxSkelACgA04CmIealoABT1HGaaOlKziOMsaAIbybYmxep61nGnyuXcsaZQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFGKKeq0AMpzcAClZcNSEHPNAEiDOKeajzjAFObgAUAOXlqUcmkXpS9BQAUmMUvQUdqADtSDrS0Dg0AKKQ9aKXvQAopeopFpwoAUdKMc5oNLigBDxzTlGRkUYyDRFwcUAGARmnqeKMelGMCgBTwM1Tup/MO0dBRPcZ+VelVqACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKUEg5FJRQA9nDDnrQ3ABBplFAEiep7UpO45pgb1pw54oAlFHJNJnA+tOB7UABPFFJ3zQKAFz81L601hxnvTh0oAQdqU+tJ2pT0oAVT0p3eox90inKaAHA5apFGTVcH5qsJyM0AKRxxQo70o5pwFAABiqtzP1RafczhBtXrVAnJoAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAp8fX2plPX0oAeDls9qevGaavpS98UAKe1LTc80o6UAHanDvSHqKXtQAgpaQU4DNACY4zTc4OacOmKQ+lAAD8xBqxGMCq0aktnuKtpwuTQA4CobicRrtX71NnuAowp5qkSWOTQAEknJpKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAUCnqOab0xShqAJBjtRTQeaU9aAAmnryRTcZFKhwKACQ/NxT/AO7io5B3pI5MDnpQBInOcUqtzUSSDJHrTh29jQBImGJpGFOTBJ7UkhC4JNADkwFyTioZ7gsdq8ConkLn2plABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAE5oooHWgB6nHWnjmk2ZGaRMg80ASqM8U8gKOaYj880sh3CgCGR89KjzTihzS+XQAwHFSIxJppQinfcHvQBIz7B15qBnLHk0EknJpKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKmSPaMtUSEBualZ8igBWcVEz56UnXrRwPegB8fcmnswxkVDk4xRg0APDZangjvUFGTQBLI46Coic0UUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFPjYA/MKZRQBK+wnigKPSoqcHIoAkJVRzUbvu9hTScnmigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//2Q==`;

// ── Zone positions on the map (% of board area) ──
const ZONE_POS = {
  explore: {x:10, y:6,  label:"EXPLORERS",  icon:"🔭"},
  corp:    {x:70, y:4,  label:"CORPORATE",  icon:"🏛"},
  local:   {x:4,  y:40, label:"LOCALS",     icon:"👥"},
  connect: {x:36, y:36, label:"CONNECTIONS",icon:"🤝"},
  market:  {x:66, y:36, label:"OPEN MARKET",icon:"🏪"},
  shop:    {x:10, y:70, label:"WORKSHOP",   icon:"⚒"},
  docks:   {x:40, y:70, label:"DOCKS",      icon:"⚓"},
};

// ── Gate Hexagon (red hex with required level number) ──
function GateHex({gate}){
  const num=gate?gate.match(/\d+/)?.[0]||"?":"?";
  const faction=gate?gate.split(/\s/)[0]:"";
  return(
    <Tip tip={`Requires ${gate}. Dispatch to the ${faction} faction zone to raise influence.`}>
      <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
        width:22,height:24,fontSize:10,fontWeight:800,color:"#fff",position:"relative",flexShrink:0}}>
        <svg viewBox="0 0 26 30" width="22" height="24" style={{position:"absolute",inset:0}}>
          <polygon points="13,0 25,7.5 25,22.5 13,30 1,22.5 1,7.5"
            fill={C.err0+"cc"} stroke={C.err1} strokeWidth="1.5"/>
        </svg>
        <span style={{position:"relative",zIndex:1}}>{num}</span>
      </span>
    </Tip>
  );
}

// ── Slot Node (D:I-style fixed-width with cost|reward) ──
const SLOT_W = 140;
function SlotNode({zone,slot,slotIdx,state,sel,zoneColor,onPlace,tutTarget=false}){
  const [expanded,setExpanded]=useState(false);
  const sk=`${zone.id}:${slotIdx}`;
  const occupied=state.usedSlots[sk];
  const locked=state.cycle===0&&(zone.type==="faction"||zone.id==="docks");
  const canAccess=!locked&&sel&&(zone.id==="docks"||sel.zones.includes(zone.id));
  const workshopBlocked=zone.id==="shop"&&sel&&sel.type!=="CREW";
  const ok=canAccess&&!workshopBlocked&&!occupied&&slot.check(state)&&state.used<state.actions;
  const gated=slot.gate&&!slot.check(state);
  const zc=zoneColor||"#888";
  const hasCost=slot.costTxt&&slot.costTxt!=="Free";
  const hasGate=!!slot.gate;

  if(locked){
    return(
      <div onMouseEnter={()=>setExpanded(true)} onMouseLeave={()=>setExpanded(false)}
        style={{position:"relative",zIndex:expanded?50:1}}>
        <div style={{width:SLOT_W,height:40,display:"flex",alignItems:"center",justifyContent:"center",
          borderRadius:6,background:C.bg+"ee",border:`2px solid ${C.bd}33`,
          backdropFilter:"blur(4px)",opacity:0.35}}>
          <span style={{fontSize:10,color:C.muted,fontWeight:600}}>🔒 Locked</span>
        </div>
        {expanded&&(
          <div style={{position:"absolute",left:"50%",top:"calc(100% + 6px)",transform:"translateX(-50%)",
            minWidth:180,padding:"8px 12px",borderRadius:8,
            background:C.bg1+"f8",border:`1px solid ${C.bd}55`,backdropFilter:"blur(8px)",
            boxShadow:`0 8px 24px ${C.bg}cc`,zIndex:60,pointerEvents:"none"}}>
            <div style={{fontSize:12,fontWeight:700,color:C.muted,marginBottom:3}}>{slot.name}</div>
            <div style={{fontSize:11,color:C.muted,fontStyle:"italic"}}>Unavailable this cycle. Corporate permissions still configuring.</div>
          </div>
        )}
      </div>
    );
  }

  return(
    <div onMouseEnter={()=>setExpanded(true)} onMouseLeave={()=>setExpanded(false)}
      onClick={()=>(ok||tutTarget)&&onPlace(zone.id,slotIdx)}
      style={{position:"relative",cursor:ok||tutTarget?"pointer":"default",zIndex:tutTarget?810:expanded?50:1}}>
      {/* Fixed-width node: cost | reward */}
      <div className={tutTarget?"tut-glow":""} style={{
        width:SLOT_W,height:40,display:"flex",alignItems:"center",
        borderRadius:6,overflow:"hidden",
        background:occupied?zc+"20":ok||tutTarget?zc+"12":C.bg+"dd",
        border:`2px solid ${tutTarget?zc:ok?zc:occupied?zc+"77":gated?C.err0+"44":C.bd+"55"}`,
        boxShadow:ok?`0 0 14px ${zc}44`:"none",
        transition:"all 0.2s",backdropFilter:"blur(4px)",
        opacity:sel&&!canAccess&&!occupied&&!tutTarget?0.25:1,
        "--tut-color":zc}}>
        {occupied?(
          <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:12,fontWeight:700,color:zc}}>✓ {occupied}</div>
        ):(
          <>
            {/* Cost side — orange for paid, empty for free, hex for gated */}
            <div style={{minWidth:38,padding:"0 4px",display:"flex",alignItems:"center",justifyContent:"center",
              gap:2,height:"100%",borderRight:`1px solid ${C.bd}33`,fontSize:12,fontWeight:700,
              background:hasCost?"#e8944a28":"transparent"}}>
              {hasCost&&<RenderGlyphs parts={Array.isArray(slot.costTxt)?slot.costTxt:[]}/>}
              {hasGate&&<GateHex gate={slot.gate}/>}
            </div>
            {/* Reward side */}
            <div style={{flex:1,padding:"0 6px",display:"flex",alignItems:"center",justifyContent:"center",
              gap:2,fontSize:12,fontWeight:700}}>
              <RenderGlyphs parts={slot.reward}/>
            </div>
          </>
        )}
      </div>
      {/* Hover popover */}
      {expanded&&(
        <div style={{position:"absolute",left:"50%",top:"calc(100% + 6px)",
          transform:"translateX(-50%)",
          minWidth:220,padding:"8px 12px",borderRadius:8,
          background:C.bg1+"f8",border:`1px solid ${zc}55`,
          backdropFilter:"blur(8px)",boxShadow:`0 8px 24px ${C.bg}cc`,
          zIndex:60,pointerEvents:"none"}}>
          <div style={{fontSize:13,fontWeight:700,color:zc,marginBottom:6}}>{slot.name}</div>
          <div style={{display:"flex",flexDirection:"column",gap:4,fontSize:12}}>
            {hasCost&&<DescribeGlyphs prefix="Pay" parts={Array.isArray(slot.costTxt)?slot.costTxt:[]}/>}
            <DescribeGlyphs prefix="Get" parts={slot.reward}/>
          </div>
          {hasGate&&<div style={{display:"flex",alignItems:"center",gap:4,fontSize:10,
            fontWeight:600,color:C.err1,marginTop:5}}>
            <GateHex gate={slot.gate}/> <span>Requires: {slot.gate}</span>
          </div>}
          {occupied&&<div style={{fontSize:11,color:zc,marginTop:4}}>Dispatched: {occupied}</div>}
        </div>
      )}
    </div>
  );
}



// ── Map Board ──
function MapBoard({state,sel,onPlace,zoneColors,onColorChange,tutHighlight}){
  return(
    <div style={{flex:1,position:"relative",borderRadius:10,overflow:"hidden",
      backgroundImage:`url(${HELENE_BG})`,backgroundSize:"cover",backgroundPosition:"center",
      minHeight:0}}>
      {/* Indigo tint overlay */}
      <div style={{position:"absolute",inset:0,
        background:`linear-gradient(135deg, ${C.bg}dd 0%, ${C.bg}aa 30%, ${C.bg}99 60%, ${C.bg}bb 100%)`,
        mixBlendMode:"normal"}}/>
      {/* Subtle grid pattern */}
      <div style={{position:"absolute",inset:0,opacity:0.04,
        backgroundImage:`radial-gradient(${C.pri} 1px, transparent 1px)`,
        backgroundSize:"32px 32px"}}/>

      {/* Zone clusters */}
      {ZONES.map(zone=>{
        const pos=ZONE_POS[zone.id];
        if(!pos)return null;
        const zc=zoneColors[zone.id]||"#888";
        const isFaction=zone.type==="faction";

        const hasTutTarget=tutHighlight&&tutHighlight.zoneId===zone.id;

        return(
          <div key={zone.id} style={{position:"absolute",
            left:`${pos.x}%`,top:`${pos.y}%`,
            display:"flex",flexDirection:"column",gap:4,zIndex:hasTutTarget?815:2}}>
            {/* Zone label + pips */}
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:12,fontWeight:700,color:zc,letterSpacing:"0.04em",
                textShadow:`0 1px 4px ${C.bg}`,whiteSpace:"nowrap"}}>
                {pos.icon} {pos.label}</span>
              {isFaction&&(
                <div style={{display:"flex",gap:3}}>
                  {[0,1,2,3,4].map(p=>(
                    <div key={p} style={{width:10,height:10,borderRadius:"50%",
                      background:p<state[zone.fk]?zc:C.bg+"88",
                      border:`1.5px solid ${p<state[zone.fk]?zc:C.bd+"66"}`,
                      transition:"all 0.3s"}}/>
                  ))}
                </div>
              )}
              <ZoneColorPicker zoneId={zone.id} currentColor={zc}
                onChange={onColorChange}/>
            </div>
            {/* Slot nodes row */}
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {zone.slots.map((sl,i)=>(
                <SlotNode key={i} zone={zone} slot={sl} slotIdx={i} tutTarget={tutHighlight&&tutHighlight.zoneId===zone.id&&tutHighlight.slotIdx===i}
                  state={state} sel={sel} zoneColor={zc} onPlace={onPlace}/>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}


// ── Card (D:I-inspired, fixed size) ──
const CARD_W = 168;
const CARD_H = 240;
const PEEK_HIDE = 80;
const BAR_H = 58; // Fixed 3-line height for dispatch/log bars

function CardComp({card,selected=false,onSelect,disabled=false,zoneColors={},peek=false,anim="",animDelay=0,tutGlow=false}){
  const isCrew=card.type==="CREW";
  const zones = [...card.zones];
  if(!zones.includes("docks")) zones.push("docks");
  const [hov,setHov]=useState(false);

  let ty=0;
  if(peek&&!selected&&!hov) ty=PEEK_HIDE;
  if(peek&&hov&&!selected) ty=4;
  if(selected) ty=-10;

  const animClass = anim==="deal"?"card-deal":anim==="dispatch"?"card-dispatch":anim==="log"?"card-log":"";
  const tutClass = tutGlow?"tut-glow":"";

  return(
    <Tip tip={peek?null:card.tip} style={{flexShrink:0}}>
      <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
        className={`${animClass} ${tutClass}`.trim()}
        onClick={()=>!disabled&&onSelect&&onSelect(card)} style={{
        width:CARD_W,height:CARD_H,display:"flex",flexDirection:"column",
        background:C.bg2,overflow:"hidden",
        border:`2px solid ${selected?C.pri:hov&&peek?C.pri+"88":tutGlow?C.pri:C.bd+"88"}`,borderRadius:10,
        boxShadow:selected?`0 0 24px ${C.pri}44`:hov&&peek?`0 -8px 32px ${C.bg}ee`:`0 4px 16px ${C.bg}88`,
        cursor:(!disabled&&onSelect)?"pointer":"default",userSelect:"none",
        transform:anim?undefined:`translateY(${ty}px)`,
        transition:anim?"none":"all 0.25s cubic-bezier(.4,0,.2,1)",
        animationDelay:animDelay?`${animDelay}s`:"0s",
        opacity:disabled?0.5:1,
        zIndex:tutGlow?820:selected?20:hov?10:1,
        position:"relative",
        "--tut-color":C.pri}}>

        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",
          gap:6,padding:"8px 8px 0 10px",flexShrink:0}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:700,color:C.pri5,lineHeight:1.15}}>{card.name}</div>
          </div>
          <Diamond value={card.oh} size={22}/>
        </div>

        <div style={{display:"flex",flex:1,marginTop:3,minHeight:0}}>
          <div style={{width:24,flexShrink:0,display:"flex",flexDirection:"column",
            alignItems:"center",gap:2,padding:"2px 0 4px 3px"}}>
            {zones.map(z=>{
              const zc=zoneColors[z]||"#888";
              const icon=ZONE_ICONS[z]||"?";
              return(
                <Tip key={z} tip={`Zone: ${z}`}>
                  <div style={{width:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",
                    borderRadius:3,fontSize:10,
                    background:zc+"22",border:`1px solid ${zc}55`,
                    color:zc,lineHeight:1}}>{icon}</div>
                </Tip>
              );
            })}
          </div>
          <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:4,padding:"0 6px 4px 2px",flexWrap:"wrap"}}>
              <span style={{fontSize:9,fontWeight:700,color:isCrew?card.accent:C.muted,
                textTransform:"uppercase",letterSpacing:"0.06em",
                background:isCrew?card.accent+"18":C.bd+"22",
                padding:"1px 5px",borderRadius:3,whiteSpace:"nowrap"}}>
                {isCrew?"★ CREW":"OPP"}</span>
              {card.title&&<span style={{fontSize:10,color:C.muted,lineHeight:1.1,
                overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{card.title}</span>}
            </div>
            <div style={{background:C.tn2,padding:"5px 7px",borderTop:`1px solid ${C.tn3}55`,
              height:BAR_H,overflow:"hidden",display:"flex",flexDirection:"column",justifyContent:"flex-start"}}>
              <div style={{fontSize:9,fontWeight:700,color:C.pri,letterSpacing:"0.08em",marginBottom:1,opacity:0.8,flexShrink:0}}>DISPATCH</div>
              <div style={{fontSize:12,fontWeight:600,lineHeight:1.4}}><RenderGlyphs parts={card.disp}/></div>
            </div>
            <div style={{background:C.tn0,padding:"5px 7px",borderTop:`1px solid ${C.tn3}33`,borderRadius:"0 0 8px 0",
              height:BAR_H,overflow:"hidden",display:"flex",flexDirection:"column",justifyContent:"flex-start"}}>
              <div style={{fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.08em",marginBottom:1,opacity:0.7}}>LOG</div>
              <div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                {card.logE&&<span style={{fontSize:11,fontWeight:600}}><RenderGlyphs parts={card.logE}/></span>}
                {card.logReq>0&&(
                  <span style={{display:"inline-flex",alignItems:"center",gap:3}}>
                    {card.logE&&<span style={{color:C.tn3}}>·</span>}
                    <Diamond value={card.logReq} size={16}/>
                  </span>
                )}
                {!card.logE&&card.logReq===0&&<span style={{fontSize:11,color:C.muted}}>—</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tip>
  );
}



// ── Pile Overlay ──
function PileOverlay({title,cards,onClose,zoneColors={}}){
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:1000,
      background:"rgba(3,2,48,0.88)",backdropFilter:"blur(4px)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:20,cursor:"pointer"}}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:C.bg1,border:`1px solid ${C.bd}`,borderRadius:12,
        padding:"16px 20px",maxWidth:960,width:"100%",maxHeight:"85vh",
        display:"flex",flexDirection:"column",cursor:"default",
        boxShadow:`0 16px 48px ${C.bg}cc`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <span style={{fontSize:16,fontWeight:700,color:C.pri}}>{title} ({cards.length})</span>
          <button onClick={onClose} style={{background:"transparent",border:"none",
            color:C.muted,fontSize:18,cursor:"pointer",fontFamily:"inherit",padding:"4px 8px"}}>✕</button>
        </div>
        <div style={{overflowY:"auto",flex:1}}>
          {cards.length===0?(
            <div style={{color:C.muted,fontSize:14,textAlign:"center",padding:24}}>Empty</div>
          ):(
            <div style={{display:"flex",flexWrap:"wrap",gap:10,justifyContent:"center",padding:"4px 0"}}>
              {cards.map((c,i)=>(
                <CardComp key={c.id+"-pile-"+i} card={c} zoneColors={zoneColors}/>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Pile Button (draw/discard indicator) ──
function PileBtn({count,label,icon,onClick,side,tip}){
  return(
    <Tip tip={tip}>
      <div onClick={onClick} style={{
        display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
        width:56,height:72,borderRadius:8,cursor:"pointer",userSelect:"none",
        background:C.bg1,border:`1px solid ${C.bd}`,
        transition:"all 0.15s",position:"relative"}}>
        <div style={{fontSize:22,lineHeight:1,marginBottom:2}}>{icon}</div>
        <div style={{fontSize:18,fontWeight:700,color:C.pri}}>{count}</div>
        <div style={{fontSize:9,fontWeight:600,color:C.muted,textTransform:"uppercase",
          letterSpacing:"0.04em"}}>{label}</div>
      </div>
    </Tip>
  );
}

// ── Dispatch Confirm Overlay (for optional dispatch effects) ──
function DispatchConfirm({pending,state,onAccept,onDecline}){
  if(!pending) return null;
  const hasOptions = pending.options && pending.options.length > 0;
  return(
    <div style={{position:"fixed",inset:0,zIndex:1000,
      background:"rgba(3,2,48,0.80)",backdropFilter:"blur(3px)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:C.bg1,border:`1px solid ${C.pri}44`,borderRadius:12,
        padding:"20px 24px",maxWidth:400,width:"100%",textAlign:"center",
        boxShadow:`0 16px 48px ${C.bg}cc`}}>
        <div style={{fontSize:15,fontWeight:700,color:C.pri5,marginBottom:4}}>
          {pending.card.name}</div>
        <div style={{fontSize:12,color:C.muted,marginBottom:12}}>
          {hasOptions?"Choose dispatch effect:":"Activate dispatch effect?"}</div>

        {hasOptions ? (
          <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
            {pending.options.map((opt,i)=>{
              const canDo = opt.check(state);
              return(
                <button key={i} onClick={()=>canDo&&onAccept(i)} disabled={!canDo} style={{
                  padding:"10px 16px",borderRadius:8,fontFamily:"inherit",
                  fontSize:14,fontWeight:600,cursor:canDo?"pointer":"default",
                  background:canDo?C.pri+"15":"transparent",
                  border:`2px solid ${canDo?C.pri:C.bd+"44"}`,
                  color:canDo?C.pri5:C.muted+"55",
                  transition:"all 0.15s"}}>
                  <RenderGlyphs parts={opt.label}/>
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{fontSize:16,fontWeight:600,color:C.pri5,marginBottom:16,
            padding:"10px 16px",background:C.tn2,borderRadius:8,display:"inline-block"}}>
            <RenderGlyphs parts={pending.desc}/>
          </div>
        )}

        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          {!hasOptions&&(
            <button onClick={()=>onAccept()} style={{padding:"8px 24px",borderRadius:8,fontFamily:"inherit",
              fontSize:14,fontWeight:700,cursor:"pointer",
              background:C.pri+"20",border:`2px solid ${C.pri}`,color:C.pri}}>
              Accept</button>
          )}
          <button onClick={onDecline} style={{padding:"8px 24px",borderRadius:8,fontFamily:"inherit",
            fontSize:14,fontWeight:700,cursor:"pointer",
            background:"transparent",border:`2px solid ${C.bd}`,color:C.muted}}>
            Decline</button>
        </div>
      </div>
    </div>
  );
}

// ── Narrative Events ──
const NARRATIVES = [
  // ── Tutorial: Cycle 0 ──
  {id:"tut_intro",trigger:s=>s.tutStep===0&&s.phase==="tutorial",
   speaker:"CHEN",speakerColor:C.ok1,
   title:"Transfer Orders",
   paras:[
     "A woman in a worn maintenance jumpsuit meets you at the airlock. She doesn't smile, but there's something steady in the way she looks at you.",
     "\u201CYou're the new station manager. I'm Chen, maintenance lead. Welcome to DS-4 Stillpoint.\u201D",
     "She gestures at the dim corridor. \u201CYour corporate permissions are still being configured in the system, so faction channels are locked for now. Don't worry about that yet.\u201D",
     "\u201CThe next supply sync is coming up. We have one cycle to get ready \u2014 review the station, see what we're working with. I'll walk you through it.\u201D",
   ],
   choices:[{text:"\u201CLead the way.\u201D",
     effect:s=>({...s,tutStep:1,phase:"draw",cycle:0,
       log:[...s.log,"\u25C6 Tutorial: Cycle 0 \u2014 Preparation"]})}]},

  {id:"tut_dispatch",trigger:s=>s.tutStep===1&&s.phase==="dispatch"&&s.used===0,
   speaker:"CHEN",speakerColor:C.ok1,
   title:"Dispatch",
   paras:[
     "\u201CThis is the dispatch phase. You've got your hand \u2014 crew and opportunity cards. Each card can be sent to a zone slot on the board. That's one action.\u201D",
     "She taps the board display. \u201CFaction zones are locked until your permissions come through. But the Workshop, Market, and Connections are open.\u201D",
     "A stocky man in grease-stained overalls leans in through the doorway.",
     "\u201CVoss, chief mechanic. Nothing urgent on the docks right now. I could head to the Workshop \u2014 turn some of this scrap into usable parts.\u201D",
   ],
   choices:[{text:"Dispatch Voss to the Workshop.",
     effect:s=>({...s,tutStep:2,log:[...s.log,"\u25C6 Select Voss, then click the Workshop slot."]})}]},

  {id:"tut_voss_done",trigger:s=>s.tutStep===3&&s.phase==="dispatch",
   speaker:"VOSS",speakerColor:C.info1,
   title:"Workshop Report",
   paras:[
     "Voss wipes his hands on a rag and reports back.",
     "\u201CRan 1 Scrap through the fabricator. Got 1 Part out of it \u2014 that's the Workshop slot. But I know these machines. Always manage to pull a spare Part from somewhere.\u201D",
     "He taps his temple. \u201CThat's my dispatch bonus: +1 Part, on top of whatever the slot gives. Keep that in mind when you're deciding who goes where.\u201D",
     "\u201CYou've still got actions left this cycle. Dispatch more cards, or hit LOG when you're ready to wrap up.\u201D",
   ],
   choices:[{text:"Got it. Let me continue.",
     effect:s=>({...s,tutStep:4})}]},

  {id:"tut_sync",trigger:s=>s.tutStep===4&&s.cycle===1&&s.phase==="dispatch"&&s.used===0,
   speaker:"CHEN",speakerColor:C.ok1,
   title:"Supply Sync",
   paras:[
     "The station hums as the docking clamps engage. Through the viewport, you can see the supply shuttle latching onto the ring \u2014 automated, efficient, impersonal.",
     "\u201CFirst sync delivery,\u201D Chen says, checking her datapad. \u201CSupplies restocked. Corporate's watching now. From here on, every five cycles they'll audit us.\u201D",
     "\u201CDock jobs need to be done on time. Overhead needs to be paid. Miss either, and we get a strike. Three strikes...\u201D She doesn't finish the sentence.",
     "\u201CYou're cleared for all station zones now. Factions, docks, everything. Let's get to work.\u201D",
   ],
   choices:[{text:"Time to prove ourselves.",
     effect:s=>({...s,tutStep:99,log:[...s.log,"\u25C6 Tutorial complete. Full station access unlocked."]})}]},

  // ── Game narratives (post-tutorial) ──
  {id:"sync1_pass",trigger:s=>s.tutStep>=99&&s.cycle===6&&s.phase==="dispatch"&&s.used===0&&s.strikes===0,
   speaker:"CORPORATE RELAY",speakerColor:FC.corp,
   title:"Sync Report: Satisfactory",
   paras:[
     "The comms dish crackles with a burst transmission from DS-3 Coptic at the transit L1.",
     "\u201CStation DS-4: Sync 1 audit received. Overhead current. Dock maintenance on schedule. Continue operations.\u201D",
     "Voss tosses a wrench into his toolbox. \u2018Another glowing review.\u2019",
   ],
   choices:[{text:"Continue operations."}]},
  {id:"sync1_fail",trigger:s=>s.tutStep>=99&&s.cycle===6&&s.phase==="dispatch"&&s.used===0&&s.strikes>0,
   speaker:"CORPORATE RELAY",speakerColor:C.err1,
   title:"Sync Report: Deficiency Notice",
   paras:[
     "The relay signal is flagged priority. Never a good sign.",
     "\u201CDS-4: Sync 1 audit flagged. Performance below acceptable threshold. Strike recorded.\u201D",
     "Chen pulls up the next cycle's manifest without a word.",
   ],
   choices:[{text:"We'll do better."}]},
];

// ── Narrative Panel (right-side overlay, Disco Elysium-style) ──
function NarrativePanel({narrative,onChoice,animStyle="slide"}){
  if(!narrative) return null;
  const animClass = animStyle==="faderise"?"narr-faderise":animStyle==="curtain"?"narr-curtain":"narr-slide";
  return(
    <>
    {/* Dim overlay covering the board — blocks interactions */}
    <div className="narr-dim" style={{position:"fixed",inset:0,zIndex:890,
      background:"rgba(3,2,48,0.55)",pointerEvents:"auto"}}/>
    <div className={animClass} style={{position:"fixed",top:36,right:0,bottom:0,width:420,zIndex:900,
      display:"flex",flexDirection:"column",
      background:`linear-gradient(to right, ${C.bg}00 0%, ${C.bg}dd 8%, ${C.bg}f5 15%)`,
      backdropFilter:"blur(6px)",
      borderLeft:`2px solid ${C.bd}44`,padding:"0 0 0 32px"}}>
      {/* Accent line */}
      <div style={{position:"absolute",left:16,top:40,bottom:40,width:2,
        background:`linear-gradient(to bottom, transparent, ${narrative.speakerColor}66, ${narrative.speakerColor}, ${narrative.speakerColor}66, transparent)`}}/>
      <div style={{flex:1,overflowY:"auto",padding:"40px 28px 20px 16px",
        display:"flex",flexDirection:"column"}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",
          color:narrative.speakerColor,marginBottom:4}}>{narrative.speaker}</div>
        <div style={{fontSize:22,fontWeight:700,color:C.pri5,lineHeight:1.2,
          marginBottom:20,fontStyle:"italic"}}>{narrative.title}</div>
        {narrative.paras.map((p,i)=>(
          <p key={i} style={{fontSize:15,lineHeight:1.65,color:C.dim,marginBottom:14,fontWeight:400}}>{p}</p>
        ))}
      </div>
      <div style={{padding:"12px 28px 28px 16px",display:"flex",flexDirection:"column",gap:8,flexShrink:0}}>
        {narrative.choices.map((ch,i)=>(
          <button key={i} onClick={()=>onChoice(narrative,ch,i)}
            style={{padding:"12px 16px",borderRadius:6,fontFamily:"inherit",
              fontSize:14,fontWeight:600,cursor:"pointer",textAlign:"left",
              background:i===0?narrative.speakerColor+"18":"transparent",
              border:`1px solid ${i===0?narrative.speakerColor+"55":C.bd+"44"}`,
              color:i===0?C.pri5:C.dim,transition:"all 0.15s",lineHeight:1.4}}>
            <span style={{color:narrative.speakerColor,fontWeight:700,marginRight:8}}>{i+1}.</span>
            {ch.text}
          </button>
        ))}
      </div>
    </div>
    </>
  );
}

// ── Tutorial Highlight Overlay ──
function TutorialOverlay({highlight}){
  if(!highlight) return null;
  return(
    <>
      {/* Dim layer */}
      <div style={{position:"fixed",inset:0,zIndex:800,
        background:"rgba(3,2,48,0.5)",pointerEvents:"none"}}/>
      {/* Instruction banner at top of board area */}
      <div style={{position:"fixed",top:44,left:"50%",transform:"translateX(-50%)",
        zIndex:810,padding:"10px 24px",borderRadius:10,
        background:C.bg1+"f5",border:`2px solid ${C.pri}66`,
        backdropFilter:"blur(8px)",boxShadow:`0 8px 32px ${C.bg}cc`,
        display:"flex",alignItems:"center",gap:12,maxWidth:500}}>
        <span style={{fontSize:20}}>👆</span>
        <span style={{fontSize:14,fontWeight:600,color:C.pri5,lineHeight:1.5}}>{highlight.text}</span>
      </div>
    </>
  );
}

// ── Tutorial Highlight Overlay (Hearthstone-style guided spotlight) ──
function TutorialBanner({highlight,sel}){
  if(!highlight) return null;
  const hasCard=!!highlight.cardId;
  const cardSelected=sel&&sel.id===highlight.cardId;
  // Dynamic instruction text
  let text=highlight.text||"";
  if(hasCard&&!cardSelected) text=`Select ${highlight.cardId.charAt(0).toUpperCase()+highlight.cardId.slice(1)} from your hand.`;
  else if(cardSelected) text="Now click the highlighted slot on the board.";

  return(
    <>
      {/* Dim overlay — covers board but NOT highlighted elements (they have higher z-index) */}
      <div style={{position:"fixed",inset:0,zIndex:800,
        background:"rgba(3,2,48,0.5)",pointerEvents:"none"}}/>
      {/* Instruction banner — floating above hand */}
      <div style={{position:"fixed",bottom:200,left:"50%",transform:"translateX(-50%)",
        zIndex:830,pointerEvents:"none",
        display:"flex",alignItems:"center",gap:10,
        padding:"12px 24px",borderRadius:10,
        background:C.bg1+"ee",border:`2px solid ${C.pri}55`,
        backdropFilter:"blur(8px)",
        boxShadow:`0 0 32px ${C.pri}22, 0 8px 24px ${C.bg}cc`}}>
        {/* Pulsing arrow indicator */}
        <span style={{fontSize:20,color:C.pri,animation:"tutPulse 1.5s ease-in-out infinite"}}>
          {cardSelected?"👆":"👇"}</span>
        <div>
          <div style={{fontSize:14,fontWeight:600,color:C.pri5,lineHeight:1.4}}>{text}</div>
          <div style={{fontSize:11,color:C.muted,marginTop:2}}>
            {cardSelected?"Click the glowing slot":"Click the glowing card"}</div>
        </div>
      </div>
    </>
  );
}

// ── Main ──
export default function App(){
  const[s,setS]=useState(initState);
  const[fontFamily,setFontFamily]=useState("'Poppins', sans-serif");
  const[fontSize,setFontSize]=useState(19);
  const[pileView,setPileView]=useState(null);
  const[zoneColors,setZoneColors]=useState({...DEFAULT_ZONE_COLORS});
  const[cardAnim,setCardAnim]=useState("");
  const[dispatchId,setDispatchId]=useState(null);
  const[narrative,setNarrative]=useState(null);
  const[tutHighlight,setTutHighlight]=useState(null); // {cardId,zoneId,slotIdx,text} or null
  const[boardView,setBoardView]=useState("map");
  const[showConfig,setShowConfig]=useState(false);
  const[panelAnim,setPanelAnim]=useState("slide");
  const[palette,setPalette]=useState({surface:DEFAULT_SURFACE,accent:DEFAULT_ACCENT,text:DEFAULT_TEXT});

  // Apply palette — mutate C so all components see updated colors
  const derived=deriveColors(palette.surface,palette.accent,palette.text);
  Object.assign(C,derived);
  C.ok0="#22946e";C.ok1="#47d5a6";C.ok2="#9ae8ce";
  C.warn0="#a87a2a";C.warn1="#d7ac61";C.warn2="#ecd7b2";
  C.err0="#9c2121";C.err1="#d94a4a";C.err2="#eb9e9e";
  C.info0="#21498a";C.info1="#4077d1";C.info2="#92b2e5";
  // Update accent-derived resource colors
  RC.T=C.pri;RC.R=C.pri;
  const seenNarrRef=useRef(new Set());
  const logRef=useRef(null);

  // Full restart — resets game, tutorial, and narrative tracking
  const doRestart=useCallback(()=>{
    setS(initState());
    setNarrative(null);
    setTutHighlight(null);
    setCardAnim("");
    setDispatchId(null);
    setPileView(null);
    setShowConfig(false);
    seenNarrRef.current=new Set();
  },[]);

  const onZoneColorChange=useCallback((zid,clr)=>setZoneColors(p=>({...p,[zid]:clr})),[]);

  // Draw phase: deal cards then trigger deal-in animation
  useEffect(()=>{
    if(s.phase==="draw"){
      const t=setTimeout(()=>{
        setS(p=>drawPhase(p));
        setCardAnim("deal");
        setTimeout(()=>setCardAnim(""),600); // clear after animation
      },150);
      return()=>clearTimeout(t);
    }
  },[s.phase,s.cycle]);
  useEffect(()=>{if(logRef.current)logRef.current.scrollTop=logRef.current.scrollHeight;},[s.log.length]);
  useEffect(()=>{const h=e=>{if(e.key==="Escape"){setS(p=>({...p,sel:null,pendingDispatch:null}));setPileView(null);}};
    window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);},[]);

  // Narrative trigger: check if any narrative should fire
  useEffect(()=>{
    if(narrative) return;
    for(const n of NARRATIVES){
      if(!seenNarrRef.current.has(n.id)&&n.trigger(s)){
        setNarrative(n);
        seenNarrRef.current.add(n.id);
        break;
      }
    }
  },[s.phase,s.cycle,s.used,s.strikes,s.tutStep,narrative]);

  // Narrative choice handler — may set up tutorial highlight after closing
  const onNarrativeChoice=useCallback((narr,choice,idx)=>{
    if(choice.effect) setS(p=>choice.effect(p));
    setNarrative(null);
    // Set up tutorial highlights based on narrative id
    if(narr.id==="tut_dispatch"){
      // After dispatch tutorial: highlight Voss → Workshop
      setTimeout(()=>setTutHighlight({
        cardId:"voss",zoneId:"shop",slotIdx:0,
        text:"Select Voss from your hand, then click the Workshop slot to dispatch him."
      }),400); // small delay for deal animation to settle
    }
  },[]);

  const doSel=useCallback(c=>{
    if(narrative) return;
    // Tutorial: only allow selecting the highlighted card
    if(tutHighlight&&tutHighlight.cardId&&c.id!==tutHighlight.cardId) return;
    setS(p=>p.phase!=="dispatch"||p.pendingDispatch||dispatchId?p:p.sel?.id===c.id?{...p,sel:null}:{...p,sel:c});
  },[dispatchId,narrative,tutHighlight]);

  // Dispatch with animation
  const doPlace=useCallback((z,i)=>{
    if(narrative) return;
    // Tutorial: only allow dispatching to the highlighted slot
    if(tutHighlight&&(z!==tutHighlight.zoneId||i!==tutHighlight.slotIdx)) return;
    setS(prev=>{
      if(!prev.sel||prev.pendingDispatch) return prev;
      const cardId=prev.sel.id;
      setDispatchId(cardId);
      setTimeout(()=>{
        setS(p2=>p2.hand.find(c=>c.id===cardId)?placeCard(p2,cardId,z,i):p2);
        setDispatchId(null);
        // Clear tutorial highlight after successful dispatch
        if(tutHighlight) setTutHighlight(null);
      },300);
      return {...prev,sel:null};
    });
  },[narrative,tutHighlight]);

  // Log with animation: show log anim, then apply state change
  const doLog=useCallback(()=>{
    if(cardAnim||narrative||tutHighlight) return;
    setCardAnim("log");
    setTimeout(()=>{
      setS(p=>logPhase(p));
      setCardAnim("");
    },450);
  },[cardAnim,narrative]);

  const doEnd=useCallback(()=>{if(!narrative)setS(p=>endCycle(p));},[narrative]);
  const doBuy=useCallback(id=>setS(p=>buyCard(p,id)),[]);
  const doDk=useCallback(()=>setS(p=>p.req>=2?{...p,req:p.req-2,jobProgress:p.jobProgress+1,
    log:[...p.log,"◆ 2R→+1 Progress"]}:p),[]);
  const doFac=useCallback(f=>setS(p=>{if(p.req<3)return p;const k=f+"Inf";
    return p[k]>=5?p:{...p,req:p.req-3,[k]:p[k]+1,log:[...p.log,`◆ 3R→+1 ${f}`]};}),[]);

  // Optional dispatch confirm/decline
  const doDispatchAccept=useCallback((optIdx)=>setS(p=>{
    if(!p.pendingDispatch)return p;
    let t;
    if(p.pendingDispatch.options && optIdx!==undefined){
      // Multi-choice: run the selected option's fn
      t=p.pendingDispatch.options[optIdx].fn(p);
    } else {
      // Single accept/decline: run the card's dispatchFn
      t=p.pendingDispatch.card.dispatchFn(p);
    }
    t.pendingDispatch=null;
    t.log=[...t.log,`✓ ${p.pendingDispatch.card.name} dispatch activated`];
    return t;
  }),[]);
  const doDispatchDecline=useCallback(()=>setS(p=>({...p,pendingDispatch:null,
    log:[...p.log,`✗ ${p.pendingDispatch?.card?.name||""} dispatch declined`]})),[]);

  const overhead=calcOH(s);const canBuy=s.phase==="spending";
  const jobPct=Math.min(100,(s.jobProgress/s.jobTarget)*100);
  const daysLeft=5-((s.cycle-1)%5);
  const gameOver=s.strikes>=3||s.cycle>30;

  const SpBtn=({label,cost,ok,fn,tip})=>(
    <Tip tip={tip}><button onClick={fn} disabled={!ok} style={{
      padding:"4px 10px",borderRadius:6,fontSize:12,fontWeight:600,width:"100%",textAlign:"left",
      fontFamily:"inherit",cursor:ok?"pointer":"default",
      background:ok?C.pri+"12":"transparent",
      border:`1px solid ${ok?C.pri+"44":C.bd+"33"}`,
      color:ok?C.pri:C.muted+"66",transition:"all 0.15s"}}>
      {label} <span style={{opacity:0.6}}>(<Diamond value={cost} size={14}/>)</span></button></Tip>
  );

  return(
    <div style={{height:"100vh",background:C.bg,color:C.pri5,display:"flex",flexDirection:"column",
      padding:"6px 10px",gap:5,overflow:"hidden",fontFamily,fontSize}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @import url('https://fontlibrary.org//face/opendyslexic');
        @font-face{font-family:'OpenDyslexic';
          src:url('https://cdn.jsdelivr.net/gh/antijingoist/opendyslexic@master/compiled/OpenDyslexic-Regular.woff2') format('woff2');
          font-weight:400;font-display:swap;}
        @font-face{font-family:'OpenDyslexic';
          src:url('https://cdn.jsdelivr.net/gh/antijingoist/opendyslexic@master/compiled/OpenDyslexic-Bold.woff2') format('woff2');
          font-weight:700;font-display:swap;}
        *{box-sizing:border-box;margin:0;padding:0;}body{background:${C.bg};}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-thumb{background:${C.bd};border-radius:2px;}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.85;transform:scale(1.03)}}
        @keyframes dealIn{
          0%{opacity:0;transform:translateY(120px) scale(0.8) rotate(-3deg)}
          60%{opacity:1;transform:translateY(-8px) scale(1.02) rotate(0.5deg)}
          100%{opacity:1;transform:translateY(0) scale(1) rotate(0deg)}
        }
        @keyframes dispatchOut{
          0%{opacity:1;transform:scale(1)}
          30%{opacity:1;transform:scale(1.08);box-shadow:0 0 30px ${C.pri}66}
          100%{opacity:0;transform:scale(0.7) translateY(-60px)}
        }
        @keyframes logReveal{
          0%{opacity:1;transform:scale(1)}
          25%{transform:scale(1.03);box-shadow:0 0 24px ${C.pri}44}
          50%{opacity:1;transform:scale(1);filter:brightness(1.4)}
          100%{opacity:0;transform:scale(0.9) translateX(80px)}
        }
        .card-deal{animation:dealIn 0.45s cubic-bezier(.2,.8,.3,1) backwards}
        .card-dispatch{animation:dispatchOut 0.35s ease-in forwards;pointer-events:none}
        .card-log{animation:logReveal 0.5s ease-in forwards;pointer-events:none}
        @keyframes tutPulse{
          0%,100%{box-shadow:0 0 8px var(--tut-color,#ade2ff)55}
          50%{box-shadow:0 0 24px var(--tut-color,#ade2ff)aa,0 0 48px var(--tut-color,#ade2ff)44}
        }
        .tut-glow{animation:tutPulse 1.5s ease-in-out infinite;border-color:var(--tut-color,#ade2ff) !important}

        @keyframes narrSlide{
          0%{transform:translateX(100%);opacity:0.5}
          100%{transform:translateX(0);opacity:1}
        }
        @keyframes narrFadeRise{
          0%{opacity:0;transform:translateY(30px) scale(0.97)}
          60%{opacity:1;transform:translateY(-4px) scale(1.005)}
          100%{opacity:1;transform:translateY(0) scale(1)}
        }
        @keyframes narrCurtain{
          0%{clip-path:inset(0 100% 0 0);opacity:0.8}
          100%{clip-path:inset(0 0 0 0);opacity:1}
        }
        @keyframes narrDimIn{
          0%{opacity:0}
          100%{opacity:1}
        }
        .narr-slide{animation:narrSlide 0.45s cubic-bezier(.2,.8,.3,1) both}
        .narr-faderise{animation:narrFadeRise 0.55s cubic-bezier(.2,.8,.3,1) both}
        .narr-curtain{animation:narrCurtain 0.5s cubic-bezier(.4,0,.2,1) both}
        .narr-dim{animation:narrDimIn 0.3s ease both}
      `}</style>

      {/* ── Header ── */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6,
        position:"relative",zIndex:910}}>
        <Tip tip="DS-4 STILLPOINT. Dock & Supply Station 4. Helene, Trojan Moon of Dione, Saturn System.">
          <div style={{fontSize:18,fontWeight:700,color:C.pri,letterSpacing:"-0.01em"}}>DS-4 STILLPOINT</div>
        </Tip>
        <div style={{display:"flex",gap:12,fontSize:13,fontWeight:500,flexWrap:"wrap",alignItems:"center"}}>
          <Tip tip={`Cycle ${s.cycle} of 30. Sync happens every 5 cycles (next: cycle ${Math.ceil(s.cycle/5)*5}). Overhead is paid at sync.`}>
            <span style={{color:C.muted}}>Cycle {s.cycle}/{s.cycle===0?"—":"30"} · {s.cycle===0?"Prep":
              `Sync ${Math.ceil(s.cycle/5)}/6`} · {s.phase==="tutorial"?"TUTORIAL":s.phase.toUpperCase()}</span>
          </Tip>
          <Tip tip={`${s.actions-s.used} dispatch actions remaining this cycle out of ${s.actions} total.`}>
            <span style={{color:C.muted}}>Actions {s.actions-s.used}/{s.actions}</span>
          </Tip>
          {canBuy&&<Tip tip="Req earned from logging. Spend on market cards, dock progress, or faction influence.">
            <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Diamond value={s.req} size={22}/></span></Tip>}
        </div>
        {/* Resources */}
        <div style={{display:"flex",gap:10,fontSize:13,fontWeight:600,alignItems:"center"}}>
          <Tip tip={`Scrap: ${s.scrap}. Abundant crafting material. Source: zones, logs. Sink: Workshop, Docks.`}>
            <span><G t="S" n={s.scrap}/></span></Tip>
          <Tip tip={`Parts: ${s.parts}. Refined components. Source: Workshop, Market. Sink: Docks, zone costs.`}>
            <span><G t="P" n={s.parts}/></span></Tip>
          <Tip tip={`Tech: ${s.tech}. Rare. Source: Premium Stock, Explorers. Sink: faction gated slots.`}>
            <span><G t="T" n={s.tech}/></span></Tip>
          <Tip tip={`Money: ${s.credits}. Pays overhead at sync. Source: Corporate, Docks. Sink: overhead, zone costs.`}>
            <span><G t="M" n={s.credits}/></span></Tip>
        </div>
        {/* Controls */}
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <button onClick={()=>setPileView("deck")} style={{
            padding:"3px 8px",borderRadius:5,fontSize:11,fontWeight:600,fontFamily:"inherit",
            background:C.bg1,border:`1px solid ${C.bd}`,color:C.muted,cursor:"pointer"}}>
            🃏 Deck ({s.crew.length+s.deck.length+s.hand.filter(c=>c.type==="OPP").length+s.discard.filter(c=>c.type!=="CREW").length})</button>
          <button onClick={()=>setShowConfig(p=>!p)} style={{
            padding:"3px 8px",borderRadius:5,fontSize:11,fontWeight:600,fontFamily:"inherit",
            background:showConfig?C.pri+"20":C.bg1,border:`1px solid ${showConfig?C.pri+"55":C.bd}`,
            color:showConfig?C.pri:C.muted,cursor:"pointer"}}>⚙ Config</button>
        </div>
      </div>

      {/* Config panel */}
      {showConfig&&(
        <>
        <div className="narr-dim" onClick={()=>setShowConfig(false)} style={{position:"fixed",inset:0,zIndex:920,
          background:"rgba(3,2,48,0.6)",cursor:"pointer"}}/>
        <div className={`narr-${panelAnim}`} style={{position:"fixed",top:"50%",left:"50%",
          transform:"translate(-50%,-50%)",zIndex:930,
          width:340,maxHeight:"80vh",overflowY:"auto",
          background:`linear-gradient(135deg, ${C.bg1}f8, ${C.bg}f5)`,
          backdropFilter:"blur(12px)",borderRadius:12,
          border:`1px solid ${C.pri}33`,
          boxShadow:`0 24px 64px ${C.bg}cc`,
          padding:"0"}}>
          {/* Accent lines on both sides */}
          <div style={{position:"absolute",left:8,top:24,bottom:24,width:2,
            background:`linear-gradient(to bottom, transparent, ${C.pri}44, ${C.pri}, ${C.pri}44, transparent)`}}/>
          <div style={{position:"absolute",right:8,top:24,bottom:24,width:2,
            background:`linear-gradient(to bottom, transparent, ${C.pri}44, ${C.pri}, ${C.pri}44, transparent)`}}/>

          <div style={{padding:"20px 28px"}}>
            {/* Header */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontSize:16,fontWeight:700,color:C.pri}}>Configuration</span>
              <button onClick={()=>setShowConfig(false)} style={{background:"transparent",border:"none",
                color:C.muted,fontSize:16,cursor:"pointer",fontFamily:"inherit",padding:"2px 6px"}}>✕</button>
            </div>

            {/* Typography */}
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",
                letterSpacing:"0.08em",marginBottom:8}}>Typography</div>
              <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}>
                <span style={{fontSize:12,color:C.dim,minWidth:32}}>Font</span>
                <select value={fontFamily} onChange={e=>setFontFamily(e.target.value)} style={{
                  flex:1,padding:"4px 8px",borderRadius:5,fontSize:12,fontFamily:"inherit",cursor:"pointer",
                  background:C.bg,border:`1px solid ${C.bd}`,color:C.pri5}}>
                  <option value="'Poppins', sans-serif">Poppins</option>
                  <option value="'DM Sans', sans-serif">DM Sans</option>
                  <option value="'OpenDyslexic', sans-serif">Open Dyslexic</option>
                </select>
              </div>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <span style={{fontSize:12,color:C.dim,minWidth:32}}>Size</span>
                <input type="range" min={16} max={22} value={fontSize} onChange={e=>setFontSize(+e.target.value)}
                  style={{flex:1,accentColor:C.pri}}/>
                <span style={{fontSize:12,color:C.muted,minWidth:28}}>{fontSize}px</span>
              </div>
            </div>

            {/* Panel Animation */}
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",
                letterSpacing:"0.08em",marginBottom:8}}>Panel Animation</div>
              <div style={{display:"flex",gap:4}}>
                {[["slide","Slide"],["faderise","Fade & Rise"],["curtain","Curtain"]].map(([v,label])=>(
                  <button key={v} onClick={()=>{setPanelAnim(v);setNarrative(null);
                    setTimeout(()=>setNarrative(NARRATIVES.find(n=>n.id==="tut_intro")||NARRATIVES[0]),50);}} style={{
                    flex:1,padding:"6px 8px",borderRadius:5,fontSize:11,fontWeight:600,fontFamily:"inherit",
                    cursor:"pointer",border:`1px solid ${panelAnim===v?C.pri+"66":C.bd+"44"}`,
                    background:panelAnim===v?C.pri+"18":"transparent",
                    color:panelAnim===v?C.pri:C.muted,transition:"all 0.15s"}}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div style={{marginBottom:16}}>
              <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",
                letterSpacing:"0.08em",marginBottom:8}}>Color Palette</div>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:10}}>
                {[["surface","Surface",palette.surface],["accent","Accent",palette.accent],["text","Text",palette.text]].map(([k,label,val])=>(
                  <div key={k} style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:12,color:C.dim,minWidth:50}}>{label}</span>
                    <span onClick={()=>{const el=document.getElementById("pal-"+k);el&&el.click();}}
                      style={{width:28,height:28,borderRadius:5,background:val,
                        border:`2px solid ${C.bd}`,cursor:"pointer",flexShrink:0,
                        boxShadow:`0 2px 8px ${val}44`}}/>
                    <span style={{fontSize:11,color:C.muted,fontFamily:"monospace"}}>{val}</span>
                    <input id={"pal-"+k} type="color" value={val}
                      onChange={e=>setPalette(p=>({...p,[k]:e.target.value}))}
                      style={{position:"absolute",width:0,height:0,opacity:0}}/>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {[
                  {label:"Default",s:DEFAULT_SURFACE,a:DEFAULT_ACCENT,t:DEFAULT_TEXT,c:DEFAULT_ACCENT},
                  {label:"Amber",s:"#0a0f1a",a:"#ff9f43",t:"#f5e6d3",c:"#ff9f43"},
                  {label:"GitHub",s:"#0d1117",a:"#58a6ff",t:"#c9d1d9",c:"#58a6ff"},
                  {label:"Violet",s:"#1a0a2e",a:"#bf5af2",t:"#e5d4f7",c:"#bf5af2"},
                  {label:"Terminal",s:"#0f1a0f",a:"#4ade80",t:"#d1fae5",c:"#4ade80"},
                ].map(p=>(
                  <button key={p.label} onClick={()=>setPalette({surface:p.s,accent:p.a,text:p.t})} style={{
                    padding:"4px 10px",borderRadius:5,fontSize:11,fontWeight:600,fontFamily:"inherit",
                    background:palette.accent===p.a?p.c+"18":"transparent",
                    border:`1px solid ${p.c}55`,color:p.c,cursor:"pointer",transition:"all 0.15s"}}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <div style={{borderTop:`1px solid ${C.bd}33`,paddingTop:12}}>
              <button onClick={doRestart} style={{
                width:"100%",padding:"8px 12px",borderRadius:6,fontSize:13,fontWeight:600,fontFamily:"inherit",
                background:C.err0+"15",border:`1px solid ${C.err1}44`,color:C.err1,cursor:"pointer",
                transition:"all 0.15s"}}>
                Restart Game</button>
            </div>
          </div>
        </div>
        </>
      )}

      {gameOver?(
        <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16}}>
          <div style={{fontSize:26,fontWeight:700,color:s.strikes>=3?C.err1:C.ok1}}>
            {s.strikes>=3?"TERMINATED":"STATION SURVIVES"}</div>
          <button onClick={doRestart} style={{padding:"10px 28px",background:"transparent",
            border:`2px solid ${C.pri}`,color:C.pri,borderRadius:8,fontFamily:"inherit",
            fontSize:16,fontWeight:600,cursor:"pointer"}}>New Assignment</button>
        </div>
      ):(
        <>
          {/* ── Board ── */}
          <div style={{display:"flex",gap:6,flex:1,minHeight:0,overflow:"hidden",position:"relative"}}>
            {/* Board view toggle — floating on the board */}
            <div style={{position:"absolute",top:6,left:6,zIndex:10,display:"flex",
              background:C.bg+"cc",borderRadius:6,border:`1px solid ${C.bd}55`,
              backdropFilter:"blur(4px)",overflow:"hidden"}}>
              {["map","list"].map(v=>(
                <button key={v} onClick={()=>setBoardView(v)} style={{
                  padding:"3px 10px",fontSize:10,fontWeight:600,fontFamily:"inherit",
                  cursor:"pointer",border:"none",
                  background:boardView===v?C.pri+"22":"transparent",
                  color:boardView===v?C.pri:C.muted,
                  borderRight:v==="map"?`1px solid ${C.bd}44`:"none",
                  transition:"all 0.15s"}}>
                  {v==="map"?"🗺 Map":"📋 List"}
                </button>
              ))}
            </div>

            {boardView==="map"?(
              <MapBoard state={s} sel={s.sel} onPlace={doPlace} zoneColors={zoneColors} onColorChange={onZoneColorChange} tutHighlight={tutHighlight}/>
            ):(
              <>
                <div style={{display:"flex",flexDirection:"column",gap:5,flex:1,minWidth:190,overflowY:"auto"}}>
                  {["corp","local","explore"].map(z=><ZonePanel key={z} zone={ZONES.find(x=>x.id===z)}
                    state={s} sel={s.sel} onPlace={doPlace}
                    zoneColor={zoneColors[z]} onColorChange={onZoneColorChange}/>)}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:5,flex:1,minWidth:170,overflowY:"auto"}}>
                  {["market","connect","shop"].map(z=><ZonePanel key={z} zone={ZONES.find(x=>x.id===z)}
                    state={s} sel={s.sel} onPlace={doPlace}
                    zoneColor={zoneColors[z]} onColorChange={onZoneColorChange}/>)}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:5,flex:1,minWidth:170,overflowY:"auto"}}>
                  <ZonePanel zone={ZONES.find(z=>z.id==="docks")} state={s} sel={s.sel} onPlace={doPlace}
                    zoneColor={zoneColors.docks} onColorChange={onZoneColorChange}/>
                </div>
              </>
            )}

            {/* Right panel */}
            <div style={{width:178,flexShrink:0,display:"flex",flexDirection:"column",gap:5,overflowY:"auto"}}>
              <Tip block tip={s.cycle===0?"No active dock job during preparation cycle."
                :`Dock Job: ${s.jobProgress}/${s.jobTarget} progress. ${daysLeft} cycles until sync deadline. Miss it = STRIKE.`}>
                <div style={{background:C.bg1,border:`1px solid ${C.bd}`,borderRadius:8,padding:"8px 10px",width:"100%"}}>
                  <div style={{fontSize:14,fontWeight:700,color:C.pri5}}>⚓ Dock Job</div>
                  {s.cycle===0?(
                    <div style={{fontSize:11,color:C.muted,marginTop:4,fontStyle:"italic"}}>Awaiting first assignment</div>
                  ):(<>
                  <div style={{fontSize:12,color:C.muted,marginTop:2}}>
                    {s.jobProgress}/{s.jobTarget} · {daysLeft}d left</div>
                  <div style={{height:8,background:C.bg,borderRadius:4,overflow:"hidden",marginTop:5}}>
                    <div style={{height:"100%",width:`${jobPct}%`,borderRadius:4,transition:"width 0.3s",
                      background:jobPct>=100?C.ok1:C.pri}}/></div>
                  </>)}
                </div>
              </Tip>
              <Tip block tip={`Overhead: ${overhead}M per sync. Paid from Money at each sync (every 5 cycles). If you can't pay, lose Corporate influence.`}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",
                  padding:"5px 10px",background:C.bg1,borderRadius:6,border:`1px solid ${C.bd}`}}>
                  <span style={{fontSize:12,fontWeight:600,color:C.muted}}>Overhead</span>
                  <span style={{fontSize:14,fontWeight:700,
                    color:overhead>s.credits?C.err1:C.warn1}}>{overhead}<G t="M"/>/sync</span>
                </div>
              </Tip>
              <Tip block tip={`Strikes: ${s.strikes}/3. Miss a dock job deadline or can't pay overhead with 0 Corp influence = strike. 3 strikes = fired.`}>
                <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 10px",width:"100%",
                  background:C.bg1,borderRadius:6,border:`1px solid ${C.bd}`}}>
                  <span style={{fontSize:12,fontWeight:600,color:C.muted}}>Strikes</span>
                  {[0,1,2].map(i=><div key={i} style={{width:15,height:15,borderRadius:3,
                    background:i<s.strikes?C.err0:C.bg,border:`2px solid ${i<s.strikes?C.err1:C.bd}`}}/>)}
                </div>
              </Tip>
              <div style={{fontSize:11,fontWeight:700,color:C.muted,textAlign:"center",letterSpacing:"0.06em"}}>MARKET</div>
              {s.market.map(c=>{const ok=canBuy&&s.req>=c.rc;return(
                <Tip key={c.id} block tip={c.tip}>
                  <div onClick={()=>ok&&doBuy(c.id)} style={{
                    padding:"6px 8px",background:C.bg1,borderRadius:6,width:"100%",
                    border:`1px solid ${ok?C.pri+"55":C.bd}`,cursor:ok?"pointer":"default",
                    opacity:ok?1:0.4,transition:"all 0.15s"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:13,fontWeight:600,color:C.pri5}}>{c.name}</span>
                      <Diamond value={c.oh} size={18}/>
                    </div>
                    <div style={{fontSize:11}}><RenderGlyphs parts={c.disp}/></div>
                    <div style={{fontSize:12,fontWeight:700,color:C.pri,marginTop:2}}><Diamond value={c.rc} size={16}/></div>
                  </div>
                </Tip>
              );})}
              {(()=>{const ok=canBuy&&s.req>=2&&s.reserveBought<s.reserveMax;return(
                <Tip block tip="Supply Requisition. Always available. 2 Req cost, adds 2M overhead. Max 2 per sync.">
                  <div onClick={()=>ok&&doBuy("reserve")} style={{
                    padding:"6px 8px",background:C.bg1,borderRadius:6,width:"100%",
                    border:`1px dashed ${ok?C.pri+"55":C.bd}`,cursor:ok?"pointer":"default",
                    opacity:ok?1:0.4}}>
                    <div style={{fontSize:13,fontWeight:600,color:C.dim}}>Supply Req.</div>
                    <div style={{fontSize:12,color:C.pri}}><Diamond value={2} size={16}/> ({s.reserveBought}/{s.reserveMax})</div>
                  </div>
                </Tip>);})()}
              {canBuy&&<div style={{display:"flex",flexDirection:"column",gap:3,marginTop:2}}>
                <SpBtn label="⚓+1 Prog" cost={2} ok={s.req>=2} fn={doDk}
                  tip="Spend 2 Req for +1 Dock Job Progress. Emergency push."/>
                <SpBtn label="🏛+1 Corp" cost={3} ok={s.req>=3&&s.corpInf<5} fn={()=>doFac("corp")}
                  tip="Spend 3 Req for +1 Corporate influence. Advance toward gated slot."/>
                <SpBtn label="👥+1 Local" cost={3} ok={s.req>=3&&s.localInf<5} fn={()=>doFac("local")}
                  tip="Spend 3 Req for +1 Local influence. Advance toward gated slot."/>
                <SpBtn label="🔭+1 Exp" cost={3} ok={s.req>=3&&s.explorerInf<5} fn={()=>doFac("explorer")}
                  tip="Spend 3 Req for +1 Explorer influence. Advance toward gated slot."/>
              </div>}
            </div>
          </div>

          {/* Logged */}
          {s.logged.length>0&&(
            <div style={{display:"flex",gap:6,justifyContent:"center",flexWrap:"wrap",padding:"2px 0"}}>
              <span style={{fontSize:12,fontWeight:600,color:C.muted,alignSelf:"center"}}>LOGGED:</span>
              {s.logged.map((c,i)=>(
                <Tip key={c.id+i} tip={c.tip||`${c.name}: logged this cycle.`}>
                  <span style={{fontSize:12,fontWeight:500,color:C.dim,padding:"2px 8px",
                    background:C.bg1,borderRadius:4,border:`1px solid ${C.tn3}44`,
                    display:"inline-flex",alignItems:"center",gap:4}}>
                    {c.name}
                    {c.logReq>0&&<Diamond value={c.logReq} size={14}/>}
                    {c.logE&&<span style={{color:C.dim}}> · <RenderGlyphs parts={c.logE}/></span>}
                  </span>
                </Tip>
              ))}
            </div>
          )}

          {/* Hand area: Draw pile | Cards | Discard pile */}
          <div style={{flexShrink:0,overflow:"visible",position:"relative",zIndex:tutHighlight?815:5}}>
            {s.phase==="dispatch"&&<div style={{fontSize:13,fontWeight:500,color:C.muted,
              marginBottom:4,textAlign:"center"}}>
              {s.sel?`${s.sel.name} selected · click zone slot · ESC cancel`:"Click a card to dispatch"}</div>}
            <div style={{display:"flex",alignItems:"flex-end",gap:8,overflow:"visible"}}>
              {/* Draw pile */}
              <PileBtn count={s.deck.length} label="Draw" icon="📋"
                onClick={()=>setPileView("draw")}
                tip={`Draw pile: ${s.deck.length} cards. Click to view. Cards are drawn from here each cycle.`}/>

              {/* Hand — peek mode: cards 2/3 visible, hover to reveal */}
              <div style={{flex:1,display:"flex",justifyContent:"center",alignItems:"flex-end",
                gap:6,height:CARD_H-PEEK_HIDE+20,overflow:"visible",position:"relative"}}>
                {s.hand.map((c,i)=>{
                  const isDispatching = dispatchId===c.id;
                  const anim = isDispatching?"dispatch":cardAnim==="deal"?"deal":cardAnim==="log"?"log":"";
                  const delay = cardAnim==="deal"?i*0.08:0;
                  const isTutTarget = tutHighlight&&tutHighlight.cardId===c.id;
                  const isTutDimmed = tutHighlight&&tutHighlight.cardId&&!isTutTarget;
                  return <CardComp key={c.id+i} card={c} selected={s.sel?.id===c.id}
                    onSelect={doSel} disabled={s.phase!=="dispatch"||!!cardAnim||!!dispatchId||isTutDimmed}
                    zoneColors={zoneColors} peek anim={anim} animDelay={delay}
                    tutGlow={isTutTarget}/>;
                })}
              </div>

              {/* Right stack: Req counter + LOG/END button + Discard pile */}
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,justifyContent:"flex-end"}}>
                {/* Req accumulator — always visible during dispatch and spending */}
                {(s.phase==="dispatch"||s.phase==="spending")&&(()=>{
                  const potentialLogReq=s.hand.reduce((a,c)=>a+(c.logReq||0),0);
                  return(
                    <Tip tip={s.phase==="dispatch"
                      ?`Req accumulated: ${s.req} from zone slots. Logging ${s.hand.length} cards would add +${potentialLogReq} Req.`
                      :`Req available to spend: ${s.req}. Buy market cards, push dock progress, or gain faction influence.`}>
                      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,
                        padding:"6px 8px",borderRadius:8,width:72,
                        background:s.req>0?C.info0+"22":C.bg1,
                        border:`1px solid ${s.req>0?C.info0+"55":C.bd}`}}>
                        <Diamond value={s.req} size={26}/>
                        {s.phase==="dispatch"&&potentialLogReq>0&&(
                          <div style={{fontSize:10,color:C.muted,whiteSpace:"nowrap"}}>
                            +{potentialLogReq} log
                          </div>
                        )}
                      </div>
                    </Tip>
                  );
                })()}

                {s.phase==="dispatch"&&(()=>{
                  const noActions = s.used>=s.actions;
                  return(
                    <Tip tip={noActions
                      ?"No actions left! Log remaining cards to earn Req."
                      :"Log all remaining cards in hand. Their Log effects trigger and you earn Req."}>
                      <button onClick={doLog} style={{
                        padding:"8px 16px",borderRadius:8,fontFamily:"inherit",fontSize:14,fontWeight:700,
                        cursor:"pointer",whiteSpace:"nowrap",width:72,
                        background:noActions?C.pri+"28":C.pri+"12",
                        border:`2px solid ${noActions?C.pri:C.pri+"55"}`,
                        color:C.pri,
                        boxShadow:noActions?`0 0 16px ${C.pri}44`:"none",
                        transition:"all 0.3s"}}>
                        LOG {s.hand.length}</button>
                    </Tip>
                  );
                })()}
                {s.phase==="spending"&&(
                  <Tip tip="End this cycle. Discard placed and logged cards. Advance to next cycle.">
                    <button onClick={doEnd} style={{
                      padding:"8px 12px",borderRadius:8,fontFamily:"inherit",fontSize:13,fontWeight:700,
                      cursor:"pointer",whiteSpace:"nowrap",width:72,
                      background:C.ok0+"20",border:`2px solid ${C.ok1}`,color:C.ok1,
                      transition:"all 0.3s"}}>
                      END</button>
                  </Tip>
                )}
                <PileBtn count={s.discard.length} label="Discard" icon="🗑"
                  onClick={()=>setPileView("discard")}
                  tip={`Discard pile: ${s.discard.length} cards. Click to view. Reshuffled into draw pile when it empties.`}/>
              </div>
            </div>
          </div>

          {/* Log */}
          <div ref={logRef} style={{maxHeight:48,overflowY:"auto",padding:"4px 10px",
            borderRadius:4,fontSize:12,fontWeight:500,color:C.muted,lineHeight:1.5,flexShrink:0}}>
            {s.log.slice(-4).map((l,i)=><div key={i}>{l}</div>)}
          </div>

          {/* Pile overlay */}
          {pileView==="draw"&&<PileOverlay title="Draw Pile" cards={s.deck} onClose={()=>setPileView(null)} zoneColors={zoneColors}/>}
          {pileView==="discard"&&<PileOverlay title="Discard Pile" cards={s.discard} onClose={()=>setPileView(null)} zoneColors={zoneColors}/>}
          {pileView==="deck"&&<PileOverlay title="Full Deck" cards={[
            ...s.crew,
            ...s.deck,
            ...s.hand.filter(c=>c.type==="OPP"),
            ...s.discard.filter(c=>c.type!=="CREW"),
            ...s.placed.map(p=>p.card).filter(c=>c.type==="OPP"),
            ...s.logged.filter(c=>c.type==="OPP"),
          ]} onClose={()=>setPileView(null)} zoneColors={zoneColors}/>}

          {/* Optional dispatch confirm overlay */}
          <DispatchConfirm pending={s.pendingDispatch} state={s}
            onAccept={doDispatchAccept} onDecline={doDispatchDecline}/>

          {/* Narrative panel */}
          <NarrativePanel narrative={narrative} onChoice={onNarrativeChoice} animStyle={panelAnim}/>

          {/* Tutorial highlight overlay */}
          <TutorialBanner highlight={tutHighlight} sel={s.sel}/>
        </>
      )}
    </div>
  );
}
