import { useState, useCallback, useRef, useEffect } from "react";
import { C, RC, PALETTE_PRESETS } from "./lib/colors";
import {
  KEYWORDS,
  RDESC,
  RNAME_FULL,
  ACT_ICONS,
  CREW,
  OPP,
  MKT,
  ZONES,
  NARRATIVES,
} from "./lib/game-data";
import {
  calcOH,
  drawPhase,
  placeCard,
  logPhase,
  endCycle,
  buyCard,
} from "./lib/game-logic";
import { useGameStore } from "./stores/game-store";
import { useUIStore } from "./stores/ui-store";
import {
  useSettingsStore,
  DEFAULT_ZONE_COLORS,
} from "./stores/settings-store";
import { Tip } from "./components/atoms/Tip";
import { G } from "./components/atoms/G";
import { Diamond } from "./components/atoms/Diamond";
import { RenderGlyphs } from "./components/atoms/RenderGlyphs";
import { PileBtn } from "./components/molecules/PileBtn";
import { SpBtn } from "./components/molecules/SpBtn";
import { CardComp, CARD_H, PEEK_HIDE } from "./components/molecules/CardComp";
import { ZonePanel } from "./components/organisms/ZonePanel";
import { MapBoard } from "./components/organisms/MapBoard";
import { PileOverlay } from "./components/organisms/PileOverlay";
import { DispatchConfirm } from "./components/organisms/DispatchConfirm";
import { NarrativePanel } from "./components/organisms/NarrativePanel";
import { TutorialBanner } from "./components/organisms/TutorialBanner";

/* ═══════════════════════════════════════════════════════
   DS-4 STILLPOINT — Prototype v8
   Colored resource glyphs · hover tooltips · slot locking
   ═══════════════════════════════════════════════════════ */

// ── Main ──
export default function App(){
  const s=useGameStore(x=>x.state);
  const setS=useGameStore(x=>x.apply);
  const resetGame=useGameStore(x=>x.reset);

  const pileView=useUIStore(x=>x.pileView);
  const setPileView=useUIStore(x=>x.setPileView);
  const cardAnim=useUIStore(x=>x.cardAnim);
  const setCardAnim=useUIStore(x=>x.setCardAnim);
  const dispatchId=useUIStore(x=>x.dispatchId);
  const setDispatchId=useUIStore(x=>x.setDispatchId);
  const narrative=useUIStore(x=>x.narrative);
  const setNarrative=useUIStore(x=>x.setNarrative);
  const tutHighlight=useUIStore(x=>x.tutHighlight);
  const setTutHighlight=useUIStore(x=>x.setTutHighlight);
  const boardView=useUIStore(x=>x.boardView);
  const setBoardView=useUIStore(x=>x.setBoardView);
  const showConfig=useUIStore(x=>x.showConfig);
  const setShowConfig=useUIStore(x=>x.setShowConfig);
  const resetUI=useUIStore(x=>x.resetUI);

  const fontFamily=useSettingsStore(x=>x.fontFamily);
  const setFontFamily=useSettingsStore(x=>x.setFontFamily);
  const fontSize=useSettingsStore(x=>x.fontSize);
  const setFontSize=useSettingsStore(x=>x.setFontSize);
  const palette=useSettingsStore(x=>x.palette);
  const setPalette=useSettingsStore(x=>x.setPalette);
  const panelAnim=useSettingsStore(x=>x.panelAnim);
  const setPanelAnim=useSettingsStore(x=>x.setPanelAnim);
  const zoneColors=useSettingsStore(x=>x.zoneColors);
  const setZoneColor=useSettingsStore(x=>x.setZoneColor);

  const seenNarrRef=useRef(new Set());
  const logRef=useRef(null);

  // Full restart — resets game, tutorial, and narrative tracking
  const doRestart=useCallback(()=>{
    resetGame();
    resetUI();
    seenNarrRef.current=new Set();
  },[resetGame,resetUI]);

  const onZoneColorChange=useCallback((zid,clr)=>setZoneColor(zid,clr),[setZoneColor]);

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
          <button onClick={()=>setShowConfig(!showConfig)} style={{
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
                      onChange={e=>setPalette({...palette,[k]:e.target.value})}
                      style={{position:"absolute",width:0,height:0,opacity:0}}/>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {PALETTE_PRESETS.map(p=>(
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
