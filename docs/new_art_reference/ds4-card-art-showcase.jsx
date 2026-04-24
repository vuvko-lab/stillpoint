/* ═══════════════════════════════════════════════════════
   DS-4 STILLPOINT — Card Art Generation Showcase
   Three approaches to procedural card visuals
   ═══════════════════════════════════════════════════════ */
import { useState } from "react";

// ── Colors ──
const C = {
  bg:"#030230", bg1:"#1d1e44", bg2:"#373659",
  bd:"#514f6f", muted:"#6c6a86", dim:"#8ba85c",  // dim = shop zone default
  tn0:"#111a42", tn2:"#434569",
  pri:"#62A0EA", pri5:"#c2daf7",                  // pri = common zone color (market/connect/docks)
  ok1:"#47d5a6", warn1:"#d7ac61", err1:"#d94a4a", info1:"#4077d1",
};
// Zone colors:
//   Faction zones (fixed): corp, local, explore
//   Common zones (live — follow C.pri): market, connect, docks
//   Special zone (live — follows C.dim): shop
const ZC = {
  // Faction colors
  corp:    "#FFA348",  // amber
  local:   "#57E389",  // green
  explore: "#a86dd9",  // purple
  // Common colors
  market:  "#62A0EA",  // light blue
  connect: "#F6F5F4",  // cream
  docks:   "#d45b5b",  // coral red
  // Special
  shop:    "#8ba85c",  // olive
};
const ZONE_ICONS = {corp:"🏛",local:"👥",explore:"🔭",market:"🏪",connect:"🤝",shop:"⚒",docks:"⚓"};

// ── Sample cards — glyph format: [code] = 1 unit, [code, N] = N units ──
const CARDS = [
  {id:"voss",type:"CREW",name:"Voss",title:"Chief Mechanic",
   zones:["market","local","shop","docks"],oh:5,
   dispCost:null,dispReward:[["P"]],log:[["S"]," ",["R"]],actions:["gain_resource"],category:"mechanical"},
  {id:"chen",type:"CREW",name:"Chen",title:"Maintenance Lead",
   zones:["market","connect","corp","local","explore","shop","docks"],oh:5,
   dispCost:[["M",2]],dispReward:[["D"]],log:[["R",2]],actions:["draw","pay"],category:"admin"},
  {id:"trade_neg",type:"OPP",name:"Trade Negotiation",title:"Market Deal",
   zones:["market","connect"],oh:3,
   dispCost:[["S",2]],dispReward:[["M",4]],log:[["R",3]],actions:["trade"],category:"economic"},
  {id:"field_research",type:"OPP",name:"Field Research",title:"Exploration",
   zones:["explore"],oh:2,
   dispCost:null,dispReward:[["W"]," ",["D"]],log:[["R",2]],actions:["cycle","draw"],category:"science"},
  {id:"posted_bounty",type:"OPP",name:"Posted Bounty",title:"Corporate Task",
   zones:["corp","market"],oh:2,
   dispCost:null,dispReward:[["S"]],log:[["R",2]],actions:["gain_resource"],category:"admin"},
  {id:"community_aid",type:"OPP",name:"Community Aid",title:"Local Support",
   zones:["local"],oh:1,
   dispCost:null,dispReward:[["S"]," ",["W"]],log:[["R"]],actions:["gain_resource","cycle"],category:"social"},
  {id:"deep_analysis",type:"OPP",name:"Deep Analysis",title:"Research Op",
   zones:["explore"],oh:4,
   dispCost:null,dispReward:[["X"]," ",["D",2]],log:[["R",3]],actions:["burn","draw"],category:"science"},
  {id:"station_auto",type:"OPP",name:"Station Automation",title:"Machine Protocol",
   zones:["shop","docks"],oh:1,
   dispCost:null,dispReward:null,log:[["R"]],actions:[],category:"mechanical"},
  // ── 3-zone card ──
  {id:"shift_swap",type:"OPP",name:"Shift Swap",title:"Personnel Trade",
   zones:["connect","corp","docks"],oh:2,
   dispCost:null,dispReward:[["M"]],log:[["R",2]],actions:["trade","cycle"],category:"social"},
  // ── 4-zone card ──
  {id:"supply_run",type:"OPP",name:"Supply Run",title:"Cross-Station Logistics",
   zones:["docks","market","local","shop"],oh:3,
   dispCost:[["M"]],dispReward:[["S",2]," ",["P"]],log:[["R",2]],actions:["gain_resource"],category:"mechanical"},
];

// ── Seeded random from card ID ──
function hashSeed(str){
  let h=0;for(let i=0;i<str.length;i++){h=((h<<5)-h)+str.charCodeAt(i);h|=0;}
  return Math.abs(h);
}
function seededRand(seed){
  let s=seed;
  return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};
}

// ── Minimal icon components for card display ──
const IC={
  S:({c="#47d5a6",s=12})=><svg viewBox="0 0 512 512" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="M256 23.07c-58.1 0-110.7 6.28-149.4 16.71-19.39 5.22-35.31 11.4-47.09 18.9-5.67 3.61-10.62 7.73-14.25 12.39C38.9 97.64 39.09 142.1 39 152c0 12.2 8.74 21.9 20.51 29.4 7.93 5 17.73 9.5 29.2 13.5-2.7 6.9-3.89 14.5-3.89 22.1 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 14.6 4.31 29.7 15.68 39 45.6 37.4 127.2 47.9 198.6 36.6 35.8-5.7 69.1-17 94.1-34.6 8.7-6.2 16.4-13.2 22.7-21 .8 3.8 1.3 7.8 1.3 12h18c0-11.5-2.4-22.2-6.8-32 4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c3.7-8.3 6-17.1 6.6-26.6 6.6-2.8 12.4-5.8 17.5-9 11.8-7.5 20.5-17.2 20.5-29.4-.2-11.2-2.2-64.7-6.2-80.93-3.7-4.66-8.6-8.78-14.3-12.39-11.8-7.5-27.7-13.68-47.1-18.9-38.7-10.43-91.3-16.71-149.4-16.71z" fill={c}/></svg>,
  P:({c="#4077d1",s=12})=><svg viewBox="0 0 512 512" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="m235.045 25.752-41.775 8.215 6.894 35.947c-19.303 5.91-37.997 14.43-54.643 25.852l-23.834-27.78L89.04 96.158l24.433 27.988c-13.495 14.454-25.328 31.203-34.16 49.78L44.64 161.813l-14.203 40.652 34.674 12.11c-4.54 19.832-5.6 40.113-4.057 59.624l-36.547 6.685 8.006 42.37 35.947-6.896c5.91 19.303 15.235 37.61 26.657 54.255L67.34 394.45l27.572 32.44 27.78-23.837c14.537 13.64 31.05 25.255 49.78 34.158l-12.115 34.675 40.653 14.2 12.11-34.67c20.202 4.695 40.354 5.885 60.222 4.267l6.894 35.947 41.774-8.214-6.895-35.947c19.304-5.912 38-14.43 54.645-25.853l23.836 27.778 32.646-28.17-24.433-27.99c13.355-14.305 25.153-30.836 33.948-49.18l34.674 12.113 14.2-40.652-34.673-12.112c4.654-20.034 5.825-40.508 4.27-60.22l36.543-6.688-8.003-42.37-35.948 6.894c-5.91-19.304-15.237-37.608-26.66-54.254l27.78-23.836-27.573-32.438-27.78 23.836c-14.538-13.64-31.05-25.257-49.78-34.16l11.905-34.076-40.65-14.2v.003L302.16 65.97c-20.2-4.698-40.35-5.887-60.22-4.27l-6.895-35.948z" fill={c}/></svg>,
  T:({c="#ade2ff",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="4" y="4" width="8" height="8" rx="1.5" fill="none" stroke={c} strokeWidth="1.3"/><circle cx="8" cy="8" r="1.5" fill={c}/>
    {[[8,1,8,4],[8,12,8,15],[1,8,4,8],[12,8,15,8]].map(([x1,y1,x2,y2],i)=><line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="1.2" strokeLinecap="round"/>)}</svg>,
  M:({c="#d7ac61",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <circle cx="8" cy="8" r="6.5" fill="none" stroke={c} strokeWidth="1.3"/>
    <line x1="8" y1="3.5" x2="8" y2="12.5" stroke={c} strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M5.5 6.5 Q5.5 5 8 5 Q10.5 5 10.5 6.5 Q10.5 8 8 8 Q5.5 8 5.5 9.5 Q5.5 11 8 11 Q10.5 11 10.5 9.5" fill="none" stroke={c} strokeWidth="1.1" strokeLinecap="round"/></svg>,
  R:({c="#ade2ff",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="none" stroke={c} strokeWidth="1.3" transform="rotate(45 8 8)"/></svg>,
  D:({c="#47d5a6",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={c} strokeWidth="1.4"/>
    <path d="M8 11 L8 5" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M5.5 7 L8 4 L10.5 7" fill="none" stroke={c} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  X:({c="#d94a4a",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={c} strokeWidth="1.4"/>
    <line x1="5" y1="5" x2="11" y2="11" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="11" y1="5" x2="5" y2="11" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
  Z:({c="#d94a4a",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={c} strokeWidth="1.4"/>
    <path d="M8 5 L8 11" stroke={c} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M5.5 9 L8 12 L10.5 9" fill="none" stroke={c} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  W:({c="#a86dd9",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="1" y="1.5" width="7" height="9.5" rx="1" fill="none" stroke={c} strokeWidth="1.2"/>
    <rect x="5" y="5.5" width="7" height="9.5" rx="1" fill="none" stroke={c} strokeWidth="1.2"/>
    <path d="M10.5 3.5 A3 3 0 1 1 14 7" fill="none" stroke={c} strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M13 6 L14.5 7.5 L14 5" fill="none" stroke={c} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  A:({c="#47d5a6",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <circle cx="8" cy="8" r="6.5" fill="none" stroke={c} strokeWidth="1.3"/>
    <path d="M9.5 3 L6.5 8.5 H9.5 L7 13" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  V:({c="#d45b5b",s=12})=><svg viewBox="0 0 16 16" width={s} height={s} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="M3 3 L9 8 L3 13" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 3 L14 8 L8 13" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};
const ICON_COLORS={S:"#47d5a6",P:"#4077d1",T:"#ade2ff",M:"#d7ac61",R:"#ade2ff",
  D:"#47d5a6",X:"#d94a4a",Z:"#d94a4a",W:"#a86dd9",A:"#47d5a6",V:"#d45b5b"};

function RenderGlyphs({parts,size=14}){
  if(!parts||!parts.length) return <span style={{color:C.muted}}>—</span>;
  return <>{parts.map((p,i)=>{
    if(Array.isArray(p)){
      const code=p[0];const n=p.length>=2?p[1]:undefined;
      const Ic=IC[code];const col=ICON_COLORS[code];
      if(Ic){
        const showN=n!==undefined&&n>1;
        return <span key={i} style={{display:"inline-flex",alignItems:"center",gap:1}}>
          <Ic c={col} s={size}/>{showN&&<span style={{fontWeight:700,color:col,fontSize:size*0.75}}>{n}</span>}
        </span>;
      }
    }
    return <span key={i} style={{color:C.pri5,fontWeight:600,fontSize:size*0.8}}>{p}</span>;
  })}</>;
}

// ── Card frame ──
const CARD_W=200, CARD_H=280;
function CardFrame({card,children}){
  const zones=card.zones||[];
  const primaryZc=ZC[zones[0]]||"#888";
  const isCrew=card.type==="CREW";
  return(
    <div style={{width:CARD_W,height:CARD_H,position:"relative",
      overflow:"hidden",borderRadius:12,
      border:`2px solid ${C.bd}88`,
      boxShadow:`0 4px 16px ${C.bg}88`,userSelect:"none",flexShrink:0}}>

      {/* ART LAYER — fills entire card */}
      <div style={{position:"absolute",inset:5,borderRadius:8,overflow:"hidden",zIndex:0}}>
        {children}
      </div>

      {/* CONTENT LAYER — floats on top */}
      <div style={{position:"relative",zIndex:1,width:"100%",height:"100%",
        display:"flex",flexDirection:"column"}}>

        {/* Name + OH — top bar */}
        {/* CREW: header tinted with ZC.shop (C.dim, default #8ba85c); OPP: standard dark */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
          padding:"8px 10px 3px",
          background:isCrew
            ?`linear-gradient(to bottom, ${ZC.shop}cc 0%, ${ZC.shop}88 40%, ${ZC.shop}44 70%, transparent 100%)`
            :`linear-gradient(to bottom, ${C.bg}f0 0%, ${C.bg}cc 60%, ${C.bg}88 85%, transparent 100%)`}}>
          <span style={{fontSize:16,fontWeight:700,color:C.pri5,lineHeight:1.2,
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,
            textShadow:`0 1px 6px ${C.bg}, 0 0 12px ${C.bg}`}}>{card.name}</span>
          <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
            width:24,height:24,fontSize:13,fontWeight:700,color:"#fff",
            background:C.info1,transform:"rotate(45deg)",borderRadius:3,flexShrink:0,
            boxShadow:`0 2px 6px ${C.bg}88`}}>
            <span style={{transform:"rotate(-45deg)"}}>{card.oh}</span>
          </span>
        </div>

        {/* Middle: zone strip on left, type badge */}
        <div style={{display:"flex",flex:1,minHeight:0}}>
          {/* Zone strip */}
          <div style={{width:28,flexShrink:0,display:"flex",flexDirection:"column",
            alignItems:"center",gap:3,padding:"4px 0 4px 5px",
            background:`linear-gradient(to right, ${C.bg}88, transparent)`}}>
            {zones.map(z=>{
              const zc=ZC[z]||"#888";
              return(
                <div key={z} style={{width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",
                  borderRadius:3,fontSize:12,
                  background:zc+"44",border:`1px solid ${zc}77`,
                  color:zc,lineHeight:1,
                  boxShadow:`0 1px 4px ${C.bg}88`}}>{ZONE_ICONS[z]||"?"}</div>
              );
            })}
          </div>

          {/* Type badge + crew title */}
          <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:4,padding:"2px 8px 0 2px",
              background:`linear-gradient(to bottom, ${C.bg}77, transparent 90%)`,flexWrap:"wrap"}}>
              <span style={{fontSize:11,fontWeight:800,letterSpacing:"0.06em",
                padding:"2px 6px",borderRadius:3,
                background:isCrew?ZC.docks+"55":C.warn1+"44",
                color:isCrew?ZC.docks:C.warn1,
                border:`1px solid ${isCrew?ZC.docks+"77":C.warn1+"55"}`,
                boxShadow:`0 1px 4px ${C.bg}88`
              }}>{isCrew?"★ CREW":"OPP"}</span>
              {isCrew&&<span style={{fontSize:11,color:C.dim,
                textShadow:`0 1px 4px ${C.bg}, 0 0 8px ${C.bg}`}}>{card.title}</span>}
            </div>
            <div style={{flex:1}}/>{/* Spacer — art shows through */}
          </div>
        </div>

        {/* Dispatch bar — DISP label + cost|arrow|reward */}
        <div style={{display:"flex",alignItems:"stretch",
          background:`linear-gradient(to bottom, ${C.tn2}cc, ${C.tn2}ee)`,
          backdropFilter:"blur(6px)",minHeight:34,
          borderTop:`1px solid ${primaryZc}22`}}>
          <div style={{fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.05em",
            padding:"4px 0 4px 8px",display:"flex",alignItems:"center"}}>DISP</div>
          {card.dispCost&&card.dispCost.length>0&&<>
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:2,
              padding:"3px 6px",background:`${ZC.market}22`,marginLeft:5,borderRadius:"3px 0 0 3px",
              fontSize:14,fontWeight:700}}>
              <RenderGlyphs parts={card.dispCost} size={19}/>
            </div>
            <div style={{width:16,display:"flex",alignItems:"center",justifyContent:"center",
              background:`linear-gradient(to right, ${ZC.market}18, transparent)`}}>
              <svg viewBox="0 0 10 14" width="8" height="12"><path d="M2 1 L8 7 L2 13" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
          </>}
          <div style={{flex:1,display:"flex",alignItems:"center",gap:2,
            padding:"3px 8px 3px 4px"}}>
            <RenderGlyphs parts={card.dispReward} size={19}/>
          </div>
        </div>
        {/* Log bar — inline LOG label */}
        <div style={{display:"flex",alignItems:"center",gap:4,
          padding:"4px 8px",
          background:`linear-gradient(to bottom, ${C.tn0}dd, ${C.tn0}f0)`,
          backdropFilter:"blur(6px)",
          borderRadius:"0 0 10px 10px"}}>
          <div style={{fontSize:11,fontWeight:700,color:C.muted,letterSpacing:"0.05em"}}>LOG</div>
          <RenderGlyphs parts={card.log} size={19}/>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// APPROACH 1: SVG Turbulence + Layered Geometry
// ═══════════════════════════════════════════════════════
function Art_Turbulence({card}){
  const seed=hashSeed(card.id);
  const rng=seededRand(seed);
  const primaryZone=card.zones[0]||"market";
  const zc=ZC[primaryZone]||"#888";
  const filterId=`turb-${card.id}`;
  const freq1=(0.015+rng()*0.035).toFixed(3);
  const freq2=(0.008+rng()*0.05).toFixed(3);
  const octaves=Math.floor(2+rng()*3);
  const W=190,H=270;

  const shapeCount=4+Math.floor(rng()*5);
  const shapes=[];
  for(let i=0;i<shapeCount;i++){
    const r=rng();
    const cx=10+rng()*(W-20);
    const cy=65+rng()*120; // open zone: y 65-185
    const size=16+rng()*40;
    const opacity=0.06+rng()*0.16;
    if(r<0.33){
      shapes.push(<circle key={i} cx={cx} cy={cy} r={size/2} fill="none"
        stroke={zc} strokeWidth={0.8+rng()*1.2} opacity={opacity}/>);
    } else if(r<0.66){
      shapes.push(<rect key={i} x={cx-size/2} y={cy-size/2} width={size} height={size}
        fill="none" stroke={zc} strokeWidth={0.8+rng()*1.2} opacity={opacity}
        transform={`rotate(${rng()*45} ${cx} ${cy})`}/>);
    } else {
      const s=size*0.5;
      const pts=`${cx},${cy-s} ${cx+s*0.87},${cy+s*0.5} ${cx-s*0.87},${cy+s*0.5}`;
      shapes.push(<polygon key={i} points={pts} fill="none"
        stroke={zc} strokeWidth={0.8+rng()*1.2} opacity={opacity}/>);
    }
  }

  const lines=[];
  const lineType=["corp","market"].includes(primaryZone)?"horizontal":
    ["explore"].includes(primaryZone)?"radial":
    ["local","connect"].includes(primaryZone)?"concentric":"grid";

  if(lineType==="horizontal"){
    for(let y=10;y<H;y+=10+rng()*8){
      lines.push(<line key={`l${y}`} x1="0" y1={y} x2={W} y2={y}
        stroke={zc} strokeWidth="0.5" opacity={0.1+rng()*0.08}/>);
    }
  } else if(lineType==="radial"){
    for(let a=0;a<360;a+=25+rng()*15){
      const rad=a*Math.PI/180;
      lines.push(<line key={`l${a}`} x1={W/2} y1={130} x2={W/2+Math.cos(rad)*110} y2={130+Math.sin(rad)*90}
        stroke={zc} strokeWidth="0.5" opacity={0.08}/>);
    }
  } else if(lineType==="concentric"){
    for(let r=15;r<100;r+=10+rng()*6){
      lines.push(<circle key={`l${r}`} cx={W/2} cy={130} r={r}
        fill="none" stroke={zc} strokeWidth="0.4" opacity={0.08}/>);
    }
  } else {
    for(let x=0;x<W;x+=14){
      lines.push(<line key={`lv${x}`} x1={x} y1="0" x2={x} y2={H}
        stroke={zc} strokeWidth="0.3" opacity={0.06}/>);
    }
    for(let y=0;y<H;y+=14){
      lines.push(<line key={`lh${y}`} x1="0" y1={y} x2={W} y2={y}
        stroke={zc} strokeWidth="0.3" opacity={0.06}/>);
    }
  }

  return(
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id={filterId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={`${freq1} ${freq2}`}
            numOctaves={octaves} seed={seed%9999} result="noise"/>
          <feColorMatrix type="matrix" in="noise" result="colored"
            values={`0 0 0 0 ${parseInt(zc.slice(1,3),16)/255*0.3}
                     0 0 0 0 ${parseInt(zc.slice(3,5),16)/255*0.3}
                     0 0 0 0 ${parseInt(zc.slice(5,7),16)/255*0.3}
                     0 0 0 0.6 0`}/>
        </filter>
        <linearGradient id={`grad-${card.id}`} x1="0" y1="0" x2={0.3+rng()*0.4} y2="1">
          <stop offset="0%" stopColor={zc} stopOpacity="0.18"/>
          <stop offset="60%" stopColor={C.bg} stopOpacity="0.85"/>
          <stop offset="100%" stopColor={C.bg1} stopOpacity="0.95"/>
        </linearGradient>
      </defs>
      <rect width={W} height={H} filter={`url(#${filterId})`}/>
      <rect width={W} height={H} fill={`url(#grad-${card.id})`}/>
      <g>{lines}</g>
      {shapes}
      <circle cx={W*0.3+rng()*W*0.4} cy={65+rng()*115} r={30+rng()*25}
        fill={zc} opacity={0.05}/>
    </svg>
  );
}

// ═══════════════════════════════════════════════════════
// APPROACH 2: Icon Compositions on Gradient Fields
// ═══════════════════════════════════════════════════════
const ICON_PATHS = {
  wrench:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
  gear:"M12 20a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z",
  users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  telescope:"M21 21l-3-3m0 0l-5.38-5.38M18 18l-4-4m0 0L6.5 6.5M14 14L6 6",
  coins:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z",
  arrows:"M7 16V4m0 0L3 8m4-4l4 4 M17 8v12m0 0l4-4m-4 4l-4-4",
  search:"M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.35-4.35",
  anchor:"M12 2v20M12 8a4 4 0 1 0 0-1M5 12H2a10 10 0 0 0 20 0h-3",
};

// Category → icon combos
const CATEGORY_ICONS = {
  mechanical:[["M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z","M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"]],
  admin:[["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8","M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 6v6l4 2"]],
  economic:[["M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6","M7 16V4m0 0L3 8m4-4l4 4 M17 8v12m0 0l4-4m-4 4l-4-4"]],
  science:[["M2 12h4l3-9 4 18 3-9h4","M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M21 21l-4.35-4.35"]],
  social:[["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z","M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"]],
};

function Art_Icons({card}){
  const seed=hashSeed(card.id);
  const rng=seededRand(seed);
  const primaryZone=card.zones[0]||"market";
  const secondaryZone=card.zones[1]||primaryZone;
  const zc=ZC[primaryZone]||"#888";
  const zc2=ZC[secondaryZone]||zc;
  const icons=CATEGORY_ICONS[card.category]||CATEGORY_ICONS.admin;
  const iconPaths=icons[0]||[];
  const W=190,H=270;

  const angle=Math.floor(rng()*4)*90;
  const gradDir=angle===0?{x1:0,y1:0,x2:1,y2:1}:
    angle===90?{x1:1,y1:0,x2:0,y2:1}:
    angle===180?{x1:1,y1:1,x2:0,y2:0}:{x1:0,y1:1,x2:1,y2:0};

  const mainX=W*0.2+rng()*W*0.5;
  const mainY=75+rng()*95; // open zone
  const mainScale=3.5+rng()*1.5;
  const subX=mainX+(rng()>0.5?50:-35);
  const subY=mainY+(rng()>0.5?40:-25);
  const subScale=1.8+rng()*0.8;

  const lineEndX=rng()>0.5?W:0;
  const lineEndY=rng()*H;

  return(
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`ig-${card.id}`} {...gradDir}>
          <stop offset="0%" stopColor={zc} stopOpacity="0.22"/>
          <stop offset="50%" stopColor={C.bg1} stopOpacity="0.92"/>
          <stop offset="100%" stopColor={zc2} stopOpacity="0.12"/>
        </linearGradient>
        <filter id={`ib-${card.id}`}>
          <feGaussianBlur stdDeviation="8"/>
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#ig-${card.id})`}/>
      {iconPaths[0]&&<g transform={`translate(${mainX-12*mainScale/2} ${mainY-12*mainScale/2}) scale(${mainScale})`}
        filter={`url(#ib-${card.id})`} opacity="0.12">
        <path d={iconPaths[0]} fill="none" stroke={zc} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>}
      {iconPaths[0]&&<g transform={`translate(${mainX-12*mainScale*0.45} ${mainY-12*mainScale*0.45}) scale(${mainScale*0.45})`}
        opacity="0.5">
        <path d={iconPaths[0]} fill="none" stroke={zc} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </g>}
      {iconPaths[1]&&<g transform={`translate(${subX-12*subScale*0.4} ${subY-12*subScale*0.4}) scale(${subScale*0.4})`}
        opacity="0.25">
        <path d={iconPaths[1]} fill="none" stroke={zc2!==zc?zc2:C.pri} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </g>}
      <line x1={mainX} y1={mainY} x2={lineEndX} y2={lineEndY}
        stroke={zc} strokeWidth="0.5" opacity="0.1" strokeDasharray="3 4"/>
      <rect x="0" y="0" width="3" height={H} fill={zc} opacity="0.06"/>
    </svg>
  );
}

// ═══════════════════════════════════════════════════════
// APPROACH 3: Data-Driven Abstract (shapes from card data)
// ═══════════════════════════════════════════════════════
function Art_DataDriven({card}){
  const seed=hashSeed(card.id);
  const rng=seededRand(seed);
  const primaryZone=card.zones[0]||"market";
  const zc=ZC[primaryZone]||"#888";
  const oh=card.oh||1;
  const isCrew=card.type==="CREW";
  const W=190,H=270;

  const hasGain=card.actions.includes("gain_resource");
  const hasDraw=card.actions.includes("draw");
  const hasBurn=card.actions.includes("burn");
  const hasCycle=card.actions.includes("cycle");
  const hasTrade=card.actions.includes("trade");

  const gradStops=card.zones.slice(0,4).map((z,i)=>{
    const pct=card.zones.length===1?50:Math.round(i/(card.zones.length-1)*100);
    return <stop key={z} offset={`${pct}%`} stopColor={ZC[z]||"#888"} stopOpacity={0.1+i*0.03}/>;
  });

  const patternLines=[];
  const spacing=Math.max(8,24-oh*2);
  for(let y=0;y<H;y+=spacing){
    patternLines.push(<line key={y} x1="0" y1={y+rng()*4} x2={W} y2={y+rng()*4}
      stroke={zc} strokeWidth={isCrew?"0.7":"0.4"}
      strokeDasharray={isCrew?"none":"3 5"} opacity={0.05+rng()*0.05}/>);
  }

  let focal=null;
  const cx=W*0.25+rng()*W*0.45, cy=75+rng()*100; // open zone
  if(hasGain){
    focal=<>{[0,1,2,3].map(i=>
      <circle key={i} cx={cx} cy={cy} r={14+i*12+rng()*6}
        fill="none" stroke={zc} strokeWidth={1.5-i*0.3} opacity={0.18-i*0.04}/>
    )}</>;
  } else if(hasDraw){
    focal=<>{[0,1,2,3].map(i=>
      <rect key={i} x={cx-6+i*11} y={cy-22+i*8} width={12} height={20}
        fill={zc} opacity={0.06+i*0.05} rx="2"
        transform={`rotate(${-6+i*4} ${cx-6+i*11+6} ${cy-22+i*8+10})`}/>
    )}</>;
  } else if(hasBurn){
    const s=28+rng()*12;
    focal=<polygon points={`${cx},${cy+s*0.7} ${cx-s*0.6},${cy-s*0.3} ${cx+s*0.6},${cy-s*0.3}`}
      fill="none" stroke={C.err1} strokeWidth="1.5" opacity="0.22"/>;
  } else if(hasCycle){
    focal=<>{[0,120,240].map(a=>{
      const rad=a*Math.PI/180;
      const r=22;
      return <path key={a}
        d={`M${cx+Math.cos(rad)*r} ${cy+Math.sin(rad)*r} A${r} ${r} 0 0 1 ${cx+Math.cos((a+90)*Math.PI/180)*r} ${cy+Math.sin((a+90)*Math.PI/180)*r}`}
        fill="none" stroke={zc} strokeWidth="1.5" opacity="0.22" strokeLinecap="round"/>;
    })}</>;
  } else if(hasTrade){
    focal=<>
      <line x1={cx-28} y1={cy} x2={cx+28} y2={cy} stroke={zc} strokeWidth="1.5" opacity="0.18"/>
      <line x1={cx} y1={cy-22} x2={cx} y2={cy+22} stroke={ZC[card.zones[1]]||C.pri} strokeWidth="1.5" opacity="0.18"/>
      <circle cx={cx} cy={cy} r="6" fill={zc} opacity="0.12"/>
    </>;
  } else {
    focal=<>{[0,1,2,3,4].map(i=>
      <circle key={i} cx={cx-12+i*8+rng()*6} cy={cy-6+rng()*12} r={3+rng()*4}
        fill={zc} opacity={0.08+rng()*0.08}/>
    )}</>;
  }

  const ohDots=[];
  for(let i=0;i<Math.min(oh,7);i++){
    ohDots.push(<circle key={i} cx={12+i*10} cy={H-8} r="2.5" fill={zc} opacity={0.12+i*0.03}/>);
  }

  const clipShape=["corp","market"].includes(primaryZone)?"rect":
    ["local","connect"].includes(primaryZone)?"circle":"poly";

  return(
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`dg-${card.id}`} x1="0" y1="0" x2={0.5+rng()*0.5} y2="1">
          {gradStops}
        </linearGradient>
        <clipPath id={`dc-${card.id}`}>
          {clipShape==="rect"?<rect x="8" y="8" width={W-16} height={H-16} rx="6"/>:
           clipShape==="circle"?<circle cx={W/2} cy={130} r={80}/>:
           <polygon points={`${W/2},8 ${W-10},${H*0.25} ${W-16},${H-20} ${16},${H-20} ${10},${H*0.25}`}/>}
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={C.bg1}/>
      <rect width={W} height={H} fill={`url(#dg-${card.id})`}/>
      <g clipPath={`url(#dc-${card.id})`}>
        {patternLines}
        {focal}
      </g>
      {clipShape==="rect"?<rect x="8" y="8" width={W-16} height={H-16} rx="6" fill="none" stroke={zc} strokeWidth="0.5" opacity="0.1"/>:
       clipShape==="circle"?<circle cx={W/2} cy={130} r={80} fill="none" stroke={zc} strokeWidth="0.5" opacity="0.1"/>:
       <polygon points={`${W/2},8 ${W-10},${H*0.25} ${W-16},${H-20} ${16},${H-20} ${10},${H*0.25}`} fill="none" stroke={zc} strokeWidth="0.5" opacity="0.1"/>}
      {ohDots}
      {isCrew&&<>
        <path d={`M3 18 L3 3 L18 3`} fill="none" stroke={C.pri} strokeWidth="1" opacity="0.2"/>
        <path d={`M${W-3} ${H-18} L${W-3} ${H-3} L${W-18} ${H-3}`} fill="none" stroke={C.pri} strokeWidth="1" opacity="0.2"/>
      </>}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════
// APPROACH 4: Combined (Turbulence + Geometry + Data-Driven)
// ═══════════════════════════════════════════════════════
function Art_Combined({card}){
  const seed=hashSeed(card.id);
  const rng=seededRand(seed);
  const primaryZone=card.zones[0]||"market";
  const zc=ZC[primaryZone]||"#888";
  const zc2=ZC[card.zones[1]]||zc;
  const zc3=ZC[card.zones[2]]||zc2;
  // Helper: pick a zone color from the card's zone list by index, cycling
  const zoneCol=(i)=>ZC[card.zones[i%card.zones.length]]||zc;
  const oh=card.oh||1;
  const isCrew=card.type==="CREW";
  const W=190,H=270;

  // ── Gradient strategy ──
  // 1–3 zones → angled linear gradient (clean, directional)
  // 4+  zones → multiple radial gradients, one per zone, each at a seeded point
  //             composited as blended rects; no single axis could represent them all
  const zones=card.zones;
  const useRadial=zones.length>=4;

  // ── Linear gradient (1–3 zones) ──
  const angle=Math.floor(rng()*4)*90;
  const gd=angle===0?{x1:"0%",y1:"0%",x2:"100%",y2:"100%"}:
    angle===90?{x1:"100%",y1:"0%",x2:"0%",y2:"100%"}:
    angle===180?{x1:"100%",y1:"100%",x2:"0%",y2:"0%"}:
    {x1:"0%",y1:"100%",x2:"100%",y2:"0%"};

  const gradStops=[];
  if(zones.length===1){
    gradStops.push(
      <stop key="a" offset="0%"   stopColor={zc}   stopOpacity="0.32"/>,
      <stop key="b" offset="55%"  stopColor={C.bg1} stopOpacity="0.90"/>,
      <stop key="c" offset="100%" stopColor={zc}   stopOpacity="0.16"/>
    );
  } else {
    // 2–3 zones: interleaved with dark separators
    zones.forEach((z,i)=>{
      const pct=Math.round(i/(zones.length-1)*100);
      const col=ZC[z]||"#888";
      if(i>0){
        const midPct=Math.round((i-0.5)/(zones.length-1)*100);
        gradStops.push(
          <stop key={`d${i}`} offset={`${midPct}%`} stopColor={C.bg1} stopOpacity="0.88"/>
        );
      }
      const isEdge=i===0||i===zones.length-1;
      gradStops.push(
        <stop key={`z${i}`} offset={`${pct}%`}
          stopColor={col} stopOpacity={isEdge?"0.30":"0.22"}/>
      );
    });
  }

  // ── Radial gradients (4+ zones) ──
  // Each zone gets its own radialGradient centred at a seeded point within the card.
  // Points are placed in a loose grid so they spread across the card face rather
  // than clustering. Each gradient fades zone-color → transparent over its radius.
  const radialDefs=[];
  const radialRects=[];
  if(useRadial){
    // Distribute N points across card using a seeded grid jitter
    // Grid cols/rows chosen so cells cover the card reasonably
    const n=zones.length;
    // Use a fixed set of anchor regions and jitter within each
    // 7 zones → 7 regions covering the card in a loose scatter
    const regions=[
      [0.18,0.22],[0.82,0.22],[0.50,0.42],
      [0.18,0.62],[0.82,0.62],[0.38,0.78],[0.65,0.82],
    ];
    zones.forEach((z,i)=>{
      const col=ZC[z]||"#888";
      const rgn=regions[i%regions.length];
      // Jitter within ±15% of the region anchor
      const cx=Math.round((rgn[0]+( rng()-0.5)*0.30)*W);
      const cy=Math.round((rgn[1]+(rng()-0.5)*0.30)*H);
      // Radius: large enough to overlap neighbours; varies slightly per zone
      const r=Math.round(70+rng()*50);
      const id=`crg-${card.id}-${i}`;
      // Convert cx/cy/r to gradient coordinate space (0–1 fractions of the SVG viewport)
      const gcx=(cx/W).toFixed(4);
      const gcy=(cy/H).toFixed(4);
      const grx=(r/W).toFixed(4);
      const gry=(r/H).toFixed(4);
      radialDefs.push(
        <radialGradient key={id} id={id}
          cx={gcx} cy={gcy} r={Math.max(parseFloat(grx),parseFloat(gry)).toFixed(4)}
          fx={gcx} fy={gcy}
          gradientUnits="objectBoundingBox">
          <stop offset="0%"   stopColor={col} stopOpacity="0.28"/>
          <stop offset="55%"  stopColor={col} stopOpacity="0.10"/>
          <stop offset="100%" stopColor={col} stopOpacity="0.00"/>
        </radialGradient>
      );
      radialRects.push(
        <rect key={id} width={W} height={H} fill={`url(#${id})`}/>
      );
    });
  }

  // ── Blurred radial glow — large soft halo behind the focal area ──
  // Position shifts per-card so glows don't all sit in the same spot
  const glowX=W*0.2+rng()*W*0.6;
  const glowY=70+rng()*110;
  const glowR=55+rng()*35;

  // ── Structural lines — zone-specific type, colored from zone palette ──
  const structLines=[];
  const lineType=["corp","market"].includes(primaryZone)?"horizontal":
    ["explore"].includes(primaryZone)?"radial":
    ["local","connect"].includes(primaryZone)?"concentric":"grid";

  if(lineType==="horizontal"){
    for(let y=15;y<H;y+=10+rng()*8){
      const lc=zoneCol(Math.floor(y/40));
      structLines.push(<line key={`s${y}`} x1="0" y1={y} x2={W} y2={y}
        stroke={lc} strokeWidth="0.5" opacity={0.10+rng()*0.08}/>);
    }
  } else if(lineType==="radial"){
    const cx=W*0.3+rng()*W*0.4, cy=80+rng()*80;
    for(let a=0;a<360;a+=20+rng()*12){
      const rad=a*Math.PI/180;
      const lc=zoneCol(Math.floor(a/90));
      structLines.push(<line key={`s${a}`} x1={cx} y1={cy}
        x2={cx+Math.cos(rad)*110} y2={cy+Math.sin(rad)*90}
        stroke={lc} strokeWidth="0.45" opacity={0.09+rng()*0.05}/>);
    }
  } else if(lineType==="concentric"){
    const cx=W*0.3+rng()*W*0.4, cy=80+rng()*80;
    for(let r=14;r<100;r+=8+rng()*6){
      const lc=zoneCol(Math.floor(r/30));
      structLines.push(<circle key={`s${r}`} cx={cx} cy={cy} r={r}
        fill="none" stroke={lc} strokeWidth="0.4" opacity={0.09+rng()*0.06}/>);
    }
  } else {
    // grid — alternate zone colors on alternating lines
    for(let x=0;x<W;x+=14){
      structLines.push(<line key={`sv${x}`} x1={x} y1="0" x2={x} y2={H}
        stroke={zoneCol(Math.floor(x/28))} strokeWidth="0.3" opacity={0.07}/>);
    }
    for(let y=0;y<H;y+=14){
      structLines.push(<line key={`sh${y}`} x1="0" y1={y} x2={W} y2={y}
        stroke={zoneCol(Math.floor(y/28)+1)} strokeWidth="0.3" opacity={0.07}/>);
    }
  }

  // ── Pattern lines — OH→density, type→style, color from zone ──
  const patternLines=[];
  const spacing=Math.max(9,25-oh*2);
  for(let y=0;y<H;y+=spacing){
    patternLines.push(<line key={`p${y}`} x1="0" y1={y+rng()*3} x2={W} y2={y+rng()*3}
      stroke={zoneCol(Math.floor(y/60))}
      strokeWidth={isCrew?"0.55":"0.32"}
      strokeDasharray={isCrew?"none":"3 6"}
      opacity={0.05+rng()*0.04}/>);
  }

  // ── Scattered geometric shapes — each picks its color from zone list ──
  const shapeCount=4+Math.floor(rng()*4);
  const shapes=[];
  for(let i=0;i<shapeCount;i++){
    const r=rng();
    const cx=12+rng()*(W-24);
    const cy=60+rng()*115;
    const size=16+rng()*38;
    const sc=zoneCol(i);                           // sample zone color by shape index
    const sw=0.7+rng()*1.1;
    const op=0.08+rng()*0.18;
    if(r<0.33){
      shapes.push(<circle key={`g${i}`} cx={cx} cy={cy} r={size/2}
        fill="none" stroke={sc} strokeWidth={sw} opacity={op}/>);
    } else if(r<0.66){
      shapes.push(<rect key={`g${i}`} x={cx-size/2} y={cy-size/2}
        width={size} height={size} fill="none" stroke={sc} strokeWidth={sw} opacity={op}
        transform={`rotate(${rng()*45} ${cx} ${cy})`}/>);
    } else {
      const s=size*0.47;
      shapes.push(<polygon key={`g${i}`}
        points={`${cx},${cy-s} ${cx+s*0.87},${cy+s*0.5} ${cx-s*0.87},${cy+s*0.5}`}
        fill="none" stroke={sc} strokeWidth={sw} opacity={op}/>);
    }
  }

  // ── Focal shape — action-driven, colored from zone palette ──
  const hasGain=card.actions.includes("gain_resource");
  const hasDraw=card.actions.includes("draw");
  const hasBurn=card.actions.includes("burn");
  const hasCycle=card.actions.includes("cycle");
  const hasTrade=card.actions.includes("trade");
  const fcx=W*0.25+rng()*W*0.45, fcy=75+rng()*90;

  let focal=null;
  if(hasGain){
    focal=<>{[0,1,2,3].map(i=>
      <circle key={`f${i}`} cx={fcx} cy={fcy} r={18+i*14+rng()*6}
        fill="none" stroke={zoneCol(i)} strokeWidth={2.5-i*0.4} opacity={0.38-i*0.07}/>
    )}</>;
  } else if(hasDraw){
    focal=<>{[0,1,2,3].map(i=>
      <rect key={`f${i}`} x={fcx-8+i*13} y={fcy-26+i*9} width={16} height={24}
        fill={zoneCol(i)} opacity={0.14+i*0.07} rx="2"
        transform={`rotate(${-8+i*5} ${fcx-8+i*13+8} ${fcy-26+i*9+12})`}/>
    )}</>;
  } else if(hasBurn){
    const s=32+rng()*14;
    focal=<>
      <polygon points={`${fcx},${fcy+s*0.7} ${fcx-s*0.6},${fcy-s*0.3} ${fcx+s*0.6},${fcy-s*0.3}`}
        fill={C.err1} fillOpacity="0.07" stroke={C.err1} strokeWidth="2.5" opacity="0.42"/>
      <line x1={fcx-s*0.35} y1={fcy-s*0.1} x2={fcx+s*0.35} y2={fcy+s*0.4}
        stroke={C.err1} strokeWidth="2" opacity="0.32" strokeLinecap="round"/>
      <line x1={fcx+s*0.35} y1={fcy-s*0.1} x2={fcx-s*0.35} y2={fcy+s*0.4}
        stroke={C.err1} strokeWidth="2" opacity="0.32" strokeLinecap="round"/>
    </>;
  } else if(hasCycle){
    focal=<>{[0,120,240].map((a,i)=>{
      const rad=a*Math.PI/180; const r=28;
      return <path key={`f${a}`}
        d={`M${fcx+Math.cos(rad)*r} ${fcy+Math.sin(rad)*r} A${r} ${r} 0 0 1 ${fcx+Math.cos((a+90)*Math.PI/180)*r} ${fcy+Math.sin((a+90)*Math.PI/180)*r}`}
        fill="none" stroke={zoneCol(i)} strokeWidth="2.5" opacity="0.38" strokeLinecap="round"/>;
    })}</>;
  } else if(hasTrade){
    focal=<>
      <line x1={fcx-35} y1={fcy} x2={fcx+35} y2={fcy}
        stroke={zc} strokeWidth="2.5" opacity="0.32"/>
      <line x1={fcx} y1={fcy-28} x2={fcx} y2={fcy+28}
        stroke={zc2} strokeWidth="2.5" opacity="0.32"/>
      <circle cx={fcx} cy={fcy} r="8" fill={zc3} opacity="0.22"/>
    </>;
  } else {
    focal=<>{[0,1,2,3,4].map(i=>
      <circle key={`f${i}`} cx={fcx-15+i*10+rng()*8} cy={fcy-8+rng()*16} r={4+rng()*6}
        fill={zoneCol(i)} opacity={0.18+rng()*0.14}/>
    )}</>;
  }

  // ── Data-driven: clip shape from primary zone ──
  const clipShape=["corp","market"].includes(primaryZone)?"rect":
    ["local","connect"].includes(primaryZone)?"circle":"poly";

  // ── OH dots — color cycles through zone palette ──
  const ohDots=[];
  for(let i=0;i<Math.min(oh,7);i++){
    ohDots.push(<circle key={`oh${i}`} cx={12+i*10} cy={H-8} r="2.5"
      fill={zoneCol(i)} opacity={0.14+i*0.03}/>);
  }

  return(
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        {/* Linear gradient — used for 1–3 zone cards */}
        {!useRadial&&<linearGradient id={`cg-${card.id}`} {...gd}>
          {gradStops}
        </linearGradient>}
        {/* Radial gradients — one per zone for 4+ zone cards */}
        {useRadial&&radialDefs}
        {/* Blurred radial glow behind focal area */}
        <filter id={`cglow-${card.id}`}>
          <feGaussianBlur stdDeviation="14"/>
        </filter>
        {/* Clip shape per zone family */}
        <clipPath id={`cc-${card.id}`}>
          {clipShape==="rect"?<rect x="10" y="10" width={W-20} height={H-20} rx="6"/>:
           clipShape==="circle"?<circle cx={W/2} cy={130} r={78}/>:
           <polygon points={`${W/2},10 ${W-12},${H*0.25} ${W-18},${H-22} ${18},${H-22} ${12},${H*0.25}`}/>}
        </clipPath>
      </defs>

      {/* Layer 1: dark base */}
      <rect width={W} height={H} fill={C.bg1}/>

      {/* Layer 2: gradient field — linear for ≤3 zones, multi-radial for 4+ */}
      {!useRadial
        ?<rect width={W} height={H} fill={`url(#cg-${card.id})`}/>
        :radialRects}

      {/* Layer 3: blurred radial glow — soft halo of primary zone color */}
      <circle cx={glowX} cy={glowY} r={glowR}
        fill={zc} opacity="0.14" filter={`url(#cglow-${card.id})`}/>

      {/* Layer 4: clipped structural + pattern lines + focal */}
      <g clipPath={`url(#cc-${card.id})`}>
        {patternLines}
        {structLines}
        {focal}
      </g>

      {/* Layer 5: clip outline — subtle zone-colored border */}
      {clipShape==="rect"
        ?<rect x="10" y="10" width={W-20} height={H-20} rx="6"
            fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12"/>
        :clipShape==="circle"
        ?<circle cx={W/2} cy={130} r={78}
            fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12"/>
        :<polygon points={`${W/2},10 ${W-12},${H*0.25} ${W-18},${H-22} ${18},${H-22} ${12},${H*0.25}`}
            fill="none" stroke={zc} strokeWidth="0.6" opacity="0.12"/>}

      {/* Layer 6: scattered shapes, unclipped, each zone-colored */}
      {shapes}

      {/* Layer 7: OH dots + CREW corner brackets */}
      {ohDots}
      {isCrew&&<>
        <path d={`M3 18 L3 3 L18 3`}   fill="none" stroke={C.pri} strokeWidth="1" opacity="0.20"/>
        <path d={`M${W-3} ${H-18} L${W-3} ${H-3} L${W-18} ${H-3}`}
          fill="none" stroke={C.pri} strokeWidth="1" opacity="0.20"/>
      </>}
    </svg>
  );
}

// ═══════════════════════════════════════════════════════
// SHOWCASE PAGE
// ═══════════════════════════════════════════════════════
const APPROACHES = [
  {id:"combined",name:"Combined",desc:"Gradient strategy adapts to zone count. 1–3 zones: angled linear gradient with zone colors interleaved by dark stops. 4+ zones: multiple radial gradients, one per zone, each centred at a seeded point scattered across the card face — no single axis could represent them all fairly. All geometry samples colors from the full zone list.",comp:Art_Combined},
  {id:"turbulence",name:"Turbulence + Geometry",desc:"SVG feTurbulence noise textures with layered geometric overlays. Zone-specific structural patterns (lines, radials, grids). Perlin noise seeded from card ID.",comp:Art_Turbulence},
  {id:"icons",name:"Icon Compositions",desc:"Dual SVG icon paths on gradient fields. Category-mapped icon pairs with depth blur. Technical annotation lines. Station-manual aesthetic.",comp:Art_Icons},
  {id:"data",name:"Data-Driven Abstract",desc:"Every visual element derived from card data. Zone count → gradient. OH → density. Actions → focal shape. Type → line style. Zone → clip shape.",comp:Art_DataDriven},
];

export default function App(){
  const[active,setActive]=useState("combined");
  const[showAll,setShowAll]=useState(false);

  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.pri5,
      fontFamily:"'DM Sans', 'Segoe UI', sans-serif",padding:"0 0 40px"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:${C.bg}}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:${C.bd};border-radius:2px}
      `}</style>

      {/* Header */}
      <div style={{padding:"32px 40px 24px",borderBottom:`1px solid ${C.bd}33`}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.15em",color:C.muted,
          textTransform:"uppercase",marginBottom:6}}>DS-4 STILLPOINT</div>
        <h1 style={{fontSize:28,fontWeight:700,color:C.pri,lineHeight:1.2,margin:0}}>
          Procedural Card Art</h1>
        <p style={{fontSize:15,color:C.dim,marginTop:8,maxWidth:600,lineHeight:1.6}}>
          Three approaches to generating card visuals from data alone. No images, no artist — 
          every card's art derives from its ID, zones, type, and actions.</p>
      </div>

      {/* Approach selector */}
      <div style={{padding:"16px 40px",display:"flex",gap:8,borderBottom:`1px solid ${C.bd}22`,
        flexWrap:"wrap",alignItems:"center"}}>
        {APPROACHES.map(a=>(
          <button key={a.id} onClick={()=>{setActive(a.id);setShowAll(false);}}
            style={{padding:"8px 16px",borderRadius:6,fontSize:13,fontWeight:600,
              fontFamily:"inherit",cursor:"pointer",transition:"all 0.15s",
              border:`1px solid ${active===a.id?C.pri+"66":C.bd+"44"}`,
              background:active===a.id?C.pri+"15":"transparent",
              color:active===a.id?C.pri:C.muted}}>
            {a.name}
          </button>
        ))}
        <div style={{flex:1}}/>
        <button onClick={()=>setShowAll(p=>!p)}
          style={{padding:"8px 16px",borderRadius:6,fontSize:13,fontWeight:600,
            fontFamily:"inherit",cursor:"pointer",
            border:`1px solid ${showAll?C.warn1+"66":C.bd+"44"}`,
            background:showAll?C.warn1+"15":"transparent",
            color:showAll?C.warn1:C.muted}}>
          {showAll?"Single View":"Compare All"}
        </button>
      </div>

      {/* Description */}
      {!showAll&&(()=>{
        const a=APPROACHES.find(x=>x.id===active);
        return a?(
          <div style={{padding:"16px 40px 0",maxWidth:700}}>
            <p style={{fontSize:13,color:C.dim,lineHeight:1.6,
              borderLeft:`3px solid ${C.pri}44`,paddingLeft:12}}>{a.desc}</p>
          </div>
        ):null;
      })()}

      {/* Cards grid */}
      {showAll?(
        // Compare all three side by side for each card
        <div style={{padding:"24px 40px"}}>
          {CARDS.map(card=>(
            <div key={card.id} style={{marginBottom:32}}>
              <div style={{fontSize:14,fontWeight:700,color:C.pri,marginBottom:10}}>
                {card.name} <span style={{fontWeight:400,color:C.muted}}>— {card.title}</span>
              </div>
              <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                {APPROACHES.map(a=>(
                  <div key={a.id}>
                    <div style={{fontSize:12,fontWeight:600,color:C.muted,marginBottom:4,
                      textTransform:"uppercase",letterSpacing:"0.08em"}}>{a.name}</div>
                    <CardFrame card={card}>
                      <a.comp card={card}/>
                    </CardFrame>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ):(
        // Single approach grid
        <div style={{padding:"24px 40px",display:"flex",gap:16,flexWrap:"wrap"}}>
          {CARDS.map(card=>{
            const Comp=APPROACHES.find(x=>x.id===active)?.comp||Art_Turbulence;
            return(
              <div key={card.id}>
                <CardFrame card={card}>
                  <Comp card={card}/>
                </CardFrame>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div style={{padding:"24px 40px 0",borderTop:`1px solid ${C.bd}22`,marginTop:16}}>
        <div style={{fontSize:11,fontWeight:700,color:C.muted,textTransform:"uppercase",
          letterSpacing:"0.1em",marginBottom:10}}>Zone Color Legend</div>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          {Object.entries(ZC).map(([z,c])=>(
            <div key={z} style={{display:"flex",alignItems:"center",gap:5}}>
              <div style={{width:12,height:12,borderRadius:3,background:c,
                border:`1px solid ${c}88`}}/>
              <span style={{fontSize:13,color:C.dim}}>{ZONE_ICONS[z]} {z}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
