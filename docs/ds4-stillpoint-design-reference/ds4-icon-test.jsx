/* ═══════════════════════════════════════════════════════
   DS-4 STILLPOINT — Icon System Test Page
   All resource + action icons in context
   ═══════════════════════════════════════════════════════ */
import { useState, useRef } from "react";

// ── Colors ──
const C = {
  bg:"#030230", bg1:"#1d1e44", bg2:"#373659",
  bd:"#514f6f", muted:"#6c6a86", dim:"#88869d",
  tn0:"#111a42", tn2:"#434569",
  pri:"#ade2ff", pri5:"#dcf2ff",
  ok1:"#47d5a6", warn1:"#d7ac61", err1:"#d94a4a", info1:"#4077d1",
};
const ZC = {
  corp:"#d7ac61", local:"#47d5a6", explore:"#8B5CF6",
  market:"#e8944a", connect:"#a86dd9", shop:"#8ba85c", docks:"#d45b5b",
};

// ═══════════════════════════════════════════════════════
// RESOURCE ICONS (16×16 viewBox)
// ═══════════════════════════════════════════════════════

function IconScrap({color="#47d5a6",size="1em"}){
  return <svg viewBox="0 0 512 512" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="M256 23.07c-58.1 0-110.7 6.28-149.4 16.71-19.39 5.22-35.31 11.4-47.09 18.9-5.67 3.61-10.62 7.73-14.25 12.39C38.9 97.64 39.09 142.1 39 152c0 12.2 8.74 21.9 20.51 29.4 7.93 5 17.73 9.5 29.2 13.5-2.7 6.9-3.89 14.5-3.89 22.1 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 11.4 2.67 23 9.22 32-6.55 9-9.22 20.6-9.22 32 0 14.6 4.31 29.7 15.68 39 45.6 37.4 127.2 47.9 198.6 36.6 35.8-5.7 69.1-17 94.1-34.6 8.7-6.2 16.4-13.2 22.7-21 .8 3.8 1.3 7.8 1.3 12h18c0-11.5-2.4-22.2-6.8-32 4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c4.4-9.8 6.8-20.5 6.8-32s-2.4-22.2-6.8-32c3.7-8.3 6-17.1 6.6-26.6 6.6-2.8 12.4-5.8 17.5-9 11.8-7.5 20.5-17.2 20.5-29.4-.2-11.2-2.2-64.7-6.2-80.93-3.7-4.66-8.6-8.78-14.3-12.39-11.8-7.5-27.7-13.68-47.1-18.9-38.7-10.43-91.3-16.71-149.4-16.71zm-9 18.23c29.3.16 59.8 1.15 71.2 2.72-23.9 21.22-54.7 65.38-55.3 90.28-49.3 1.1-88.2-2.6-115.6-7.2 7.8-10.5 19.7-22.9 33.9-35.48 19.2-16.97 42.5-34.6 65.8-50.32zm-31.7.2c-16.4 11.88-32.2 24.34-46 36.65-17.8 15.72-32.4 30.85-41.4 45.25-18.6-4.2-28.18-8.1-28.09-9.1 18.39-29.69 50.29-54.89 85.49-71.06 5.1-.89 16.2-1.45 30-1.74zM57 115.7c.82.6 1.65 1.2 2.51 1.7 11.78 7.5 27.7 13.7 47.09 18.9C145.3 146.7 197.9 153 256 153c58.1 0 110.7-6.3 149.4-16.7 19.4-5.2 35.3-11.4 47.1-18.9.9-.5 1.7-1.1 2.5-1.7.7 12.2.4 29.2 0 36.3 0 3.2-2.9 8.3-12.2 14.2-9.3 5.9-23.8 11.8-42.1 16.7-36.5 9.8-87.9 16.1-144.7 16.1-56.8 0-108.2-6.3-144.7-16.1-18.3-4.9-32.85-10.8-42.12-16.7C52.68 156.7 57 134.4 57 115.7zm49.3 84.5c.1 0 .2.1.3.1 14.1 3.3 32 10.6 39.4 16.7-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-6.2 1.4-12.1 3.5-16.8zm290.6 2.3c4.5 4.5 8.4 9.4 11.5 14.5-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 23-5.8 33.8-10.7 50.5-14.5zm-84.8 23.7c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 237c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-17.2 10.1-38.5 17.7-61.8 22.8-4.3-.9-8.6-1.7-13-2.4-39.4-6.2-81.9-5.8-119.7 2.1-22.2-5-42.2-12.5-57.7-22.5 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 301c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-4.6 7.6-10.8 14.5-18.5 20.9-12.8-8.5-27.5-15.4-43.5-20.9 16-5.5 30.7-12.4 43.5-20.9zm-282.2 1.3c11.2 7.9 24.2 14.4 38.3 19.6-14.1 5.2-27.1 11.7-38.3 19.6-2.9-5.1-4.9-12.1-4.9-19.6 0-7.5 2-14.5 4.9-19.6zm204.4 28.8c23.3 5.1 44.6 12.7 61.8 22.8-21 12.3-48.2 21.1-77.6 25.8-62.2 9.9-133.7.5-174.6-25.8 15.5-10 35.5-17.5 57.7-22.5 37.8 7.9 80.3 8.3 119.7 2.1 4.4-.7 8.7-1.5 13-2.4zM415.9 365c.8 3.8 1.3 7.8 1.3 12s-.5 8.2-1.3 12c-3.4-4.2-7.3-8.2-11.5-12 4.2-3.8 8.1-7.8 11.5-12zm-26 23.1c7.7 6.4 13.9 13.3 18.5 20.9-5.9 9.8-14.5 18.5-25.6 26.2-21.8 15.4-52.7 26.2-86.5 31.6-67.5 10.7-145.9-1.2-184.4-32.8-5.1-4.2-9.1-14.3-9.1-25 0-7.5 2-14.5 4.9-19.6 46.7 33 123.6 41.9 191.4 31.2 34.3-5.5 66.1-16.1 90.8-32.5z"
      fill={color} fillOpacity="1"/>
  </svg>;
}

function IconParts({color="#4077d1",size="1em"}){
  return <svg viewBox="0 0 512 512" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="m235.045 25.752-41.775 8.215 6.894 35.947c-19.303 5.91-37.997 14.43-54.643 25.852l-23.834-27.78L89.04 96.158l24.433 27.988c-13.495 14.454-25.328 31.203-34.16 49.78L44.64 161.813l-14.203 40.652 34.674 12.11c-4.54 19.832-5.6 40.113-4.057 59.624l-36.547 6.685 8.006 42.37 35.947-6.896c5.91 19.303 15.235 37.61 26.657 54.255L67.34 394.45l27.572 32.44 27.78-23.837c14.537 13.64 31.05 25.255 49.78 34.158l-12.115 34.675 40.653 14.2 12.11-34.67c20.202 4.695 40.354 5.885 60.222 4.267l6.894 35.947 41.774-8.214-6.895-35.947c19.304-5.912 38-14.43 54.645-25.853l23.836 27.778 32.646-28.17-24.433-27.99c13.355-14.305 25.153-30.836 33.948-49.18l34.674 12.113 14.2-40.652-34.673-12.112c4.654-20.034 5.825-40.508 4.27-60.22l36.543-6.688-8.003-42.37-35.948 6.894c-5.91-19.304-15.237-37.608-26.66-54.254l27.78-23.836-27.573-32.438-27.78 23.836c-14.538-13.64-31.05-25.257-49.78-34.16l11.905-34.076-40.65-14.2v.003L302.16 65.97c-20.2-4.698-40.35-5.887-60.22-4.27l-6.895-35.948zm23.178 87.603c28.01.105 56.29 8.287 81.183 25.24 59.008 40.186 79.122 116.127 51.112 179.13l-57.065-38.862c8.25-31.382-3.378-65.89-31.715-85.19-28.34-19.3-64.227-17.152-90.408 2.02l-57.316-39.033c27.96-28.41 65.826-43.448 104.21-43.305zM124.7 199.582l56.89 38.744c-8.423 31.474 2.948 66.307 31.39 85.676 28.44 19.37 65.5 17.52 91.7-1.848l56.625 38.565c-48.347 49.327-126.52 58.51-185.614 18.266C116.6 338.742 96.51 262.64 124.7 199.582zm132.87 14.29a44.75 44.75 0 0 1 25.102 7.798c20.516 13.973 25.83 41.964 11.857 62.48-13.972 20.517-41.967 25.827-62.483 11.856-20.516-13.972-25.827-41.964-11.856-62.48 8.734-12.823 22.942-19.707 37.38-19.655z"
      fill={color} fillOpacity="1"/>
  </svg>;
}

function IconTech({color="#ade2ff",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="4" y="4" width="8" height="8" rx="1.5" fill="none" stroke={color} strokeWidth="1.3"/>
    <circle cx="8" cy="8" r="1.5" fill={color}/>
    {[[8,1,8,4],[8,12,8,15],[1,8,4,8],[12,8,15,8]].map(([x1,y1,x2,y2],i)=>
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    )}
  </svg>;
}

function IconMoney({color="#d7ac61",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3"/>
    <line x1="8" y1="3.5" x2="8" y2="12.5" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M5.5 6.5 Q5.5 5 8 5 Q10.5 5 10.5 6.5 Q10.5 8 8 8 Q5.5 8 5.5 9.5 Q5.5 11 8 11 Q10.5 11 10.5 9.5"
      fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
  </svg>;
}

function IconReq({color="#ade2ff",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="none" stroke={color}
      strokeWidth="1.3" transform="rotate(45 8 8)"/>
  </svg>;
}

// ═══════════════════════════════════════════════════════
// ACTION ICONS (16×16 viewBox)
// ═══════════════════════════════════════════════════════

function IconDraw({color="#47d5a6",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4"/>
    <path d="M8 11 L8 5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M5.5 7 L8 4 L10.5 7" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function IconDiscard({color="#d94a4a",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4"/>
    <path d="M8 5 L8 11" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M5.5 9 L8 12 L10.5 9" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function IconBurn({color="#d94a4a",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke={color} strokeWidth="1.4"/>
    <line x1="5" y1="5" x2="11" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="11" y1="5" x2="5" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}

function IconCycle({color="#a86dd9",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <rect x="1" y="1.5" width="7" height="9.5" rx="1" fill="none" stroke={color} strokeWidth="1.2"/>
    <rect x="5" y="5.5" width="7" height="9.5" rx="1" fill="none" stroke={color} strokeWidth="1.2"/>
    <path d="M10.5 3.5 A3 3 0 1 1 14 7" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M13 6 L14.5 7.5 L14 5" fill="none" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function IconAction({color="#47d5a6",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <circle cx="8" cy="8" r="6.5" fill="none" stroke={color} strokeWidth="1.3"/>
    <path d="M9.5 3 L6.5 8.5 H9.5 L7 13" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function IconProgress({color="#d45b5b",size="1em"}){
  return <svg viewBox="0 0 16 16" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d="M3 3 L9 8 L3 13" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 3 L14 8 L8 13" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

// ═══════════════════════════════════════════════════════
// FACTION BASE ICONS (512×512 viewBox, from game-icons.net CC BY 3.0)
// ═══════════════════════════════════════════════════════

const FACTION_PATHS = {
  corp:"M256 32a224 224 0 0 0-161.393 69.035h323.045A224 224 0 0 0 256 32zM79.148 118.965a224 224 0 0 0-16.976 25.16H449.74a224 224 0 0 0-16.699-25.16H79.148zm-27.222 45.16A224 224 0 0 0 43.3 186.25h425.271a224 224 0 0 0-8.586-22.125H51.926zM36.783 210.25a224 224 0 0 0-3.02 19.125h444.368a224 224 0 0 0-3.113-19.125H36.783zm-4.752 45.125A224 224 0 0 0 32 256a224 224 0 0 0 .64 16.5h446.534A224 224 0 0 0 480 256a224 224 0 0 0-.021-.625H32.03zm4.67 45.125a224 224 0 0 0 3.395 15.125h431.578a224 224 0 0 0 3.861-15.125H36.701zm14.307 45.125a224 224 0 0 0 6.017 13.125H454.82a224 224 0 0 0 6.342-13.125H51.008zm26.316 45.125a224 224 0 0 0 9.04 11.125H425.86a224 224 0 0 0 8.727-11.125H77.324zm45.62 45.125A224 224 0 0 0 136.247 445h239.89a224 224 0 0 0 12.936-9.125h-266.13z",
  local:"m247.196 26-104.38 104.358 104.38 104.391V26zm17.608 0v208.75l104.39-104.392L264.805 26zm116.838 116.805L277.25 247.196H486l-104.358-104.39zm-251.284.011L26 247.196h208.75l-104.392-104.38zM26 264.804l104.358 104.39 104.391-104.39H26zm251.25 0 104.392 104.38L486 264.804H277.25zm-30.054 12.447L142.782 381.64 247.196 486V277.25zm17.608 0V486l104.358-104.358L264.804 277.25z",
  explore:"M367.717 25.318 325.94 63.475l49.953 38.296 26.002-50.247-34.178-26.205zm-62.71 41.608-38.562 49.242 70.936 55.66 38.604-49.12-70.978-55.782zm-50.495 64.28-58.035 73.85 118.628 88.885s3.513 2.384 5.48 5.904c2.02 3.612 1.81 6.935 1.81 6.935v128.544H297.14v-24.56H89.255v24.56H61.51v59.358h371.453V338.184a66.493 66.493 0 0 1-29.817 7.084c-36.706 0-66.463-29.758-66.462-66.465a66.462 66.462 0 0 1 33.26-57.48L254.51 131.206zM185 220.175l-68.21 87.103 112.83 1.668 27.495-34.984L185 220.175zm218.146 11.285a47.344 47.344 0 0 0-47.34 47.343 47.344 47.344 0 0 0 47.34 47.343 47.344 47.344 0 0 0 47.344-47.343 47.344 47.344 0 0 0-47.344-47.344zm0 17.67a29.674 29.674 0 0 1 29.676 29.673 29.674 29.674 0 0 1-29.676 29.674 29.674 29.674 0 0 1-29.673-29.674 29.674 29.674 0 0 1 29.673-29.674z",
};

function IconFaction({faction,color,size="1em"}){
  const p=FACTION_PATHS[faction];
  if(!p) return null;
  return <svg viewBox="0 0 512 512" width={size} height={size} style={{display:"inline-block",verticalAlign:"middle"}}>
    <path d={p} fill={color} fillOpacity="1"/>
  </svg>;
}

// ═══════════════════════════════════════════════════════
// FACTION INFLUENCE ICONS (gain/spend variants)
// ═══════════════════════════════════════════════════════

// Approach A: Gold cap (gain) / red base (spend) — D:I style
// Approach B: Green up-arrow / red down-arrow inside
// Approach C: Green ring / red ring around
// Approach D: Gold chevron badge / red inverted badge

function IconInfluence({faction,color,mode="gain",approach="A",size="1em"}){
  const sz=typeof size==="string"?parseInt(size):size;
  const p=FACTION_PATHS[faction];
  if(!p) return null;
  const isGain=mode==="gain";
  const capColor=isGain?"#47d5a6":"#d94a4a";
  const F=20; // faction fills 0,0 → F,F; decorations overflow outside

  if(approach==="A"){
    // Thick filled arrow cap above/below faction
    return <svg viewBox={`0 0 ${F} ${F}`} width={`${sz}px`} height={`${sz}px`} style={{display:"inline-block",verticalAlign:"middle",overflow:"visible"}}>
      <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
        <path d={p} fill={color} fillOpacity="0.85"/>
      </svg>
      {isGain
        ?<path d={`M1 0 L${F/2} -5 L${F-1} 0 Z`} fill={capColor}/>
        :<path d={`M1 ${F} L${F/2} ${F+5} L${F-1} ${F} Z`} fill={capColor}/>
      }
    </svg>;
  }

  if(approach==="B"){
    return <svg viewBox={`0 0 ${F} ${F}`} width={`${sz}px`} height={`${sz}px`} style={{display:"inline-block",verticalAlign:"middle"}}>
      <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
        <path d={p} fill={color} fillOpacity="0.45"/>
      </svg>
      {isGain
        ?<><path d={`M${F/2} ${F*0.75} L${F/2} ${F*0.25}`} stroke={capColor} strokeWidth="2.2" strokeLinecap="round"/>
          <path d={`M${F*0.3} ${F*0.42} L${F/2} ${F*0.18} L${F*0.7} ${F*0.42}`} fill="none" stroke={capColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></>
        :<><path d={`M${F/2} ${F*0.25} L${F/2} ${F*0.75}`} stroke={capColor} strokeWidth="2.2" strokeLinecap="round"/>
          <path d={`M${F*0.3} ${F*0.58} L${F/2} ${F*0.82} L${F*0.7} ${F*0.58}`} fill="none" stroke={capColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></>
      }
    </svg>;
  }

  if(approach==="C"){
    const ringColor=isGain?"#47d5a6":"#d94a4a";
    return <svg viewBox={`0 0 ${F} ${F}`} width={`${sz}px`} height={`${sz}px`} style={{display:"inline-block",verticalAlign:"middle",overflow:"visible"}}>
      <circle cx={F/2} cy={F/2} r={F/2+2} fill="none" stroke={ringColor} strokeWidth="1.8"/>
      <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
        <path d={p} fill={color} fillOpacity="0.8"/>
      </svg>
    </svg>;
  }

  // Approach D: symmetrical chevron — narrower than faction, behind it
  const badgeColor=isGain?"#47d5a6":"#d94a4a";
  const cx=F/2, inset=3;
  return <svg viewBox={`0 0 ${F} ${F}`} width={`${sz}px`} height={`${sz}px`} style={{display:"inline-block",verticalAlign:"middle",overflow:"visible"}}>
    {isGain
      ?<path d={`M${cx} -5 L${F-inset} ${F*0.25} L${F-inset} ${F+3} L${inset} ${F+3} L${inset} ${F*0.25} Z`} fill={badgeColor+"22"} stroke={badgeColor} strokeWidth="1.2"/>
      :<path d={`M${inset} -3 L${F-inset} -3 L${F-inset} ${F*0.75} L${cx} ${F+5} L${inset} ${F*0.75} Z`} fill={badgeColor+"22"} stroke={badgeColor} strokeWidth="1.2"/>
    }
    <svg x="0" y="0" width={F} height={F} viewBox="0 0 512 512">
      <path d={p} fill={color}/>
    </svg>
  </svg>;
}

const FACTIONS = {
  corp:{color:"#d7ac61",name:"Corporate",desc:"Station administration. Controls money flow and contracts.",icon:"corp"},
  local:{color:"#47d5a6",name:"Locals",desc:"Community of workers and families. Scrap and social support.",icon:"local"},
  explore:{color:"#8B5CF6",name:"Explorers",desc:"Science and survey teams. Tech research and field data.",icon:"explore"},
};

// ═══════════════════════════════════════════════════════
// ICON REGISTRY
// ═══════════════════════════════════════════════════════

const RESOURCE_ICONS = {
  S:{comp:IconScrap,color:"#47d5a6",name:"Scrap",desc:"Common salvage material. Gathered from locals and connections."},
  P:{comp:IconParts,color:"#4077d1",name:"Parts",desc:"Refined components. Fabricated from Scrap at the Workshop."},
  T:{comp:IconTech,color:"#ade2ff",name:"Tech",desc:"Rare advanced components. Source: Premium Stock, Explorers."},
  M:{comp:IconMoney,color:"#d7ac61",name:"Money",desc:"Station currency. Earned from Corporate. Pays overhead at sync."},
  R:{comp:IconReq,color:"#ade2ff",name:"Requisition",desc:"Per-cycle currency. Spend on market cards or dock progress."},
};

const ACTION_ICONS = {
  D:{comp:IconDraw,color:"#47d5a6",name:"Draw",desc:"Draw cards from draw pile into your hand."},
  X:{comp:IconBurn,color:"#d94a4a",name:"Burn",desc:"Remove a card from your deck permanently. Cannot be recovered."},
  Z:{comp:IconDiscard,color:"#d94a4a",name:"Discard",desc:"Send a card to the discard pile. Reshuffled into deck later."},
  W:{comp:IconCycle,color:"#a86dd9",name:"Cycle",desc:"Discard a card then draw a replacement."},
  A:{comp:IconAction,color:"#47d5a6",name:"+Action",desc:"Gain an extra dispatch action this cycle."},
  V:{comp:IconProgress,color:"#d45b5b",name:"Progress",desc:"Dock job progress toward sync target."},
};

// ═══════════════════════════════════════════════════════
// GLYPH RENDERER (uses new icons)
// ═══════════════════════════════════════════════════════

// Glyph format: [code] = 1 unit, [code, N] = N units (N shown only if >1)
// Icon always first, number after, all in icon's color
function RenderGlyphs({parts,size="1em"}){
  if(!parts||!parts.length) return <span style={{color:C.muted}}>—</span>;
  return <>{parts.map((p,i)=>{
    if(Array.isArray(p)){
      const code=p[0];
      const n=p.length>=2?p[1]:undefined;
      const reg=RESOURCE_ICONS[code]||ACTION_ICONS[code];
      if(reg){
        const Ic=reg.comp;
        const showN=n!==undefined&&n>1;
        return <span key={i} style={{display:"inline-flex",alignItems:"center",gap:1}}>
          <Ic color={reg.color} size={size}/>
          {showN&&<span style={{fontWeight:700,color:reg.color,fontSize:"0.9em"}}>{n}</span>}
        </span>;
      }
    }
    if(typeof p==="string"&&p.trim()==="=>") return <span key={i} style={{color:C.muted,fontSize:"0.85em",margin:"0 1px"}}>▸</span>;
    return <span key={i} style={{color:C.pri5,fontWeight:600}}>{p}</span>;
  })}</>;
}

// Verbose descriptions for popovers: icon first, number after (only if >1), [Name] label
function DescribeGlyphs({prefix,parts,iconSize=14}){
  if(!parts||!parts.length) return null;
  const frags=[];
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    if(Array.isArray(p)){
      const code=p[0];const n=p.length>=2?p[1]:undefined;
      const reg=RESOURCE_ICONS[code]||ACTION_ICONS[code];
      if(reg){
        const Ic=reg.comp;const showN=n!==undefined&&n>1;
        frags.push(<span key={i} style={{display:"inline-flex",alignItems:"center",gap:2}}>
          <Ic color={reg.color} size={`${iconSize}px`}/>
          {showN&&<span style={{fontWeight:700,color:reg.color}}>{n}</span>}
          <span style={{color:C.muted,fontSize:11}}>[{reg.name}]</span>
        </span>);
      }
    } else if(typeof p==="string"){
      const t=p.trim();
      if(t&&t!==","&&t!=="or") frags.push(<span key={i} style={{color:C.pri5,fontWeight:600}}>{p}</span>);
    }
  }
  if(!frags.length) return null;
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
    {prefix&&<span style={{color:C.muted,fontSize:11,fontWeight:600}}>{prefix}</span>}
    {frags}
  </span>;
}

// ═══════════════════════════════════════════════════════
// TOOLTIP
// ═══════════════════════════════════════════════════════
function Tip({children,tip}){
  const[show,setShow]=useState(false);
  const[pos,setPos]=useState({x:0,y:0});
  const timer=useRef(null);
  const onEnter=e=>{
    const r=e.currentTarget.getBoundingClientRect();
    timer.current=setTimeout(()=>{
      setPos({x:Math.max(120,Math.min(window.innerWidth-120,r.left+r.width/2)),y:r.top-8});
      setShow(true);
    },250);
  };
  return <span onMouseEnter={onEnter} onMouseLeave={()=>{clearTimeout(timer.current);setShow(false);}}>
    {children}
    {show&&tip&&<span style={{position:"fixed",left:pos.x,top:pos.y,transform:"translate(-50%,-100%)",
      padding:"8px 12px",borderRadius:8,fontSize:12,lineHeight:1.5,
      background:C.bg2,border:`1px solid ${C.pri}44`,color:C.pri5,
      boxShadow:`0 4px 16px ${C.bg}cc`,zIndex:999,pointerEvents:"none",
      maxWidth:240,whiteSpace:"normal"}}>{tip}</span>}
  </span>;
}

// ═══════════════════════════════════════════════════════
// SLOT NODE (map view style)
// ═══════════════════════════════════════════════════════
function SlotNode({cost,reward,name,zoneColor,gated,iconSize=13}){
  const[hov,setHov]=useState(false);
  const hasCost=cost&&cost.length>0;
  const zc=zoneColor||"#888";
  return <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{position:"relative",display:"inline-block"}}>
    <div style={{width:gated?160:140,height:40,display:"flex",alignItems:"center",
      borderRadius:6,overflow:"hidden",
      background:C.bg+"dd",border:`2px solid ${C.bd}55`,
      backdropFilter:"blur(4px)"}}>
      {/* Gate section — leftmost, red bg */}
      {gated&&<div style={{width:30,height:"100%",display:"flex",alignItems:"center",justifyContent:"center",
        background:"#d94a4a44",borderRight:`1px solid ${C.bd}33`}}>
        <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
          width:20,height:22,fontSize:10,fontWeight:800,color:"#fff",position:"relative"}}>
          <svg viewBox="0 0 26 30" width="20" height="22" style={{position:"absolute",inset:0}}>
            <polygon points="13,1 24,8 24,22 13,29 2,22 2,8" fill="none" stroke="#fff" strokeWidth="2"/>
          </svg>
          <span style={{position:"relative",zIndex:1}}>{gated}</span>
        </span>
      </div>}
      {/* Cost side */}
      <div style={{minWidth:hasCost?36:32,padding:"0 5px",display:"flex",alignItems:"center",justifyContent:"center",
        gap:2,height:"100%",borderRight:`1px solid ${C.bd}33`,fontSize:13,fontWeight:700,
        background:hasCost?"#e8944a28":"transparent"}}>
        {hasCost?<RenderGlyphs parts={cost} size={`${iconSize}px`}/>
          :null}
      </div>
      {/* Reward side */}
      <div style={{flex:1,padding:"0 6px",display:"flex",alignItems:"center",justifyContent:"center",
        gap:2,fontSize:13,fontWeight:700}}>
        <RenderGlyphs parts={reward} size={`${iconSize}px`}/>
      </div>
    </div>
    {/* Hover popover */}
    {hov&&<div style={{position:"absolute",left:"50%",top:"calc(100% + 6px)",transform:"translateX(-50%)",
      minWidth:220,padding:"8px 12px",borderRadius:8,
      background:C.bg1+"f8",border:`1px solid ${zc}55`,
      boxShadow:`0 8px 24px ${C.bg}cc`,zIndex:60,pointerEvents:"none"}}>
      <div style={{fontSize:13,fontWeight:700,color:zc,marginBottom:6}}>{name}</div>
      <div style={{display:"flex",flexDirection:"column",gap:4,fontSize:12}}>
        {hasCost&&<DescribeGlyphs iconSize={iconSize} prefix="Pay" parts={cost}/>}
        <DescribeGlyphs iconSize={iconSize} prefix="Get" parts={reward}/>
      </div>
      {gated&&<div style={{display:"flex",alignItems:"center",gap:4,fontSize:10,
        fontWeight:600,color:C.err1,marginTop:5}}>
        <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
          width:16,height:18,fontSize:8,fontWeight:800,color:"#fff",position:"relative"}}>
          <svg viewBox="0 0 26 30" width="16" height="18" style={{position:"absolute",inset:0}}>
            <polygon points="13,1 24,8 24,22 13,29 2,22 2,8" fill="none" stroke="#fff" strokeWidth="2"/>
          </svg>
          <span style={{position:"relative",zIndex:1}}>{gated}</span>
        </span>
        Requires influence ≥ {gated}
      </div>}
    </div>}
  </div>;
}

// ═══════════════════════════════════════════════════════
// MINI CARD (shows dispatch + log bars)
// ═══════════════════════════════════════════════════════
function MiniCard({name,type,oh,dispCost,dispReward,log,iconSize=14}){
  const hasCost=dispCost&&dispCost.length>0;
  return <div style={{width:172,background:C.bg2,borderRadius:10,border:`2px solid ${C.bd}88`,
    overflow:"hidden",boxShadow:`0 4px 16px ${C.bg}88`}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 8px 4px"}}>
      <span style={{fontSize:14,fontWeight:700,color:C.pri5}}>{name}</span>
      <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
        width:20,height:20,fontSize:11,fontWeight:700,color:"#fff",
        background:C.info1,transform:"rotate(45deg)",borderRadius:3}}>
        <span style={{transform:"rotate(-45deg)"}}>{oh}</span>
      </span>
    </div>
    <div style={{padding:"1px 8px 3px"}}>
      <span style={{fontSize:9,fontWeight:800,letterSpacing:"0.06em",
        padding:"1px 5px",borderRadius:3,
        background:type==="CREW"?C.info1+"33":C.warn1+"22",
        color:type==="CREW"?C.info1:C.warn1,
        border:`1px solid ${type==="CREW"?C.info1+"55":C.warn1+"33"}`}}>
        {type==="CREW"?"★ CREW":"OPP"}</span>
    </div>
    {/* Dispatch bar — always shows DISP label, cost|arrow|reward split */}
    <div style={{display:"flex",alignItems:"stretch",background:C.tn2+"cc",marginTop:4,minHeight:32}}>
      <div style={{fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.05em",
        padding:"4px 0 4px 8px",display:"flex",alignItems:"center"}}>DISP</div>
      {hasCost&&<>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:2,
          padding:"4px 5px",background:"#e8944a22",marginLeft:5,borderRadius:"3px 0 0 3px",
          fontSize:12,fontWeight:700}}>
          <RenderGlyphs parts={dispCost} size={`${iconSize}px`}/>
        </div>
        <div style={{width:18,display:"flex",alignItems:"center",justifyContent:"center",
          background:`linear-gradient(to right, #e8944a18, transparent)`}}>
          <svg viewBox="0 0 10 14" width="8" height="12" style={{display:"block"}}>
            <path d="M2 1 L8 7 L2 13" fill="none" stroke={C.dim} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </>}
      <div style={{flex:1,display:"flex",alignItems:"center",gap:2,
        padding:hasCost?"4px 6px 4px 0":"4px 6px 4px 5px",fontSize:12,fontWeight:700}}>
        <RenderGlyphs parts={dispReward} size={`${iconSize}px`}/>
      </div>
    </div>
    {/* Log bar */}
    <div style={{padding:"4px 8px",background:C.tn0+"dd",borderRadius:"0 0 8px 8px",
      display:"flex",alignItems:"center",gap:3,fontSize:12,fontWeight:700}}>
      <div style={{fontSize:9,fontWeight:700,color:C.muted,letterSpacing:"0.05em",marginRight:2}}>LOG</div>
      <RenderGlyphs parts={log} size={`${iconSize}px`}/>
    </div>
  </div>;
}

// ═══════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════
export default function App(){
  const[iconSize,setIconSize]=useState(19);
  const[infApproach,setInfApproach]=useState("A");

  return <div style={{minHeight:"100vh",background:C.bg,color:C.pri5,
    fontFamily:"'DM Sans', 'Segoe UI', sans-serif",padding:"0 0 60px"}}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
    <style>{`*{box-sizing:border-box;margin:0;padding:0}body{background:${C.bg}}
      ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:${C.bd};border-radius:2px}`}</style>

    {/* Header */}
    <div style={{padding:"28px 36px 20px",borderBottom:`1px solid ${C.bd}33`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.15em",color:C.muted,textTransform:"uppercase",marginBottom:4}}>
        DS-4 STILLPOINT</div>
      <h1 style={{fontSize:26,fontWeight:700,color:C.pri,margin:0}}>Icon System Test</h1>
      <p style={{fontSize:13,color:C.dim,marginTop:6,maxWidth:550,lineHeight:1.6}}>
        Custom SVG icons for resources and actions. Hover any element for annotation popover.</p>
      <div style={{display:"flex",alignItems:"center",gap:8,marginTop:12}}>
        <span style={{fontSize:12,color:C.dim}}>Icon size (global)</span>
        <input type="range" min={12} max={32} value={iconSize} onChange={e=>setIconSize(+e.target.value)}
          style={{width:120,accentColor:C.pri}}/>
        <span style={{fontSize:13,color:C.pri,fontWeight:600,minWidth:36}}>{iconSize}px</span>
      </div>
    </div>

    {/* ── Section 1: Icon Gallery ── */}
    <div style={{padding:"20px 36px"}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Icon Gallery</div>


      <div style={{display:"flex",gap:24,flexWrap:"wrap",marginBottom:20}}>
        {/* Resources */}
        <div>
          <div style={{fontSize:10,fontWeight:700,color:C.muted,letterSpacing:"0.08em",marginBottom:8,textTransform:"uppercase"}}>Resources</div>
          <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            {Object.entries(RESOURCE_ICONS).map(([k,{comp:Ic,color,name,desc}])=>
              <Tip key={k} tip={`${name} — ${desc}`}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                  padding:"10px 14px",borderRadius:8,background:C.bg1,border:`1px solid ${C.bd}44`,
                  minWidth:60}}>
                  <Ic color={color} size={`${iconSize}px`}/>
                  <span style={{fontSize:10,color,fontWeight:700}}>{k}</span>
                  <span style={{fontSize:9,color:C.muted}}>{name}</span>
                </div>
              </Tip>
            )}
          </div>
        </div>
        {/* Actions */}
        <div>
          <div style={{fontSize:10,fontWeight:700,color:C.muted,letterSpacing:"0.08em",marginBottom:8,textTransform:"uppercase"}}>Actions</div>
          <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            {Object.entries(ACTION_ICONS).map(([k,{comp:Ic,color,name,desc}])=>
              <Tip key={k} tip={`${name} — ${desc}`}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                  padding:"10px 14px",borderRadius:8,background:C.bg1,border:`1px solid ${C.bd}44`,
                  minWidth:60}}>
                  <Ic color={color} size={`${iconSize}px`}/>
                  <span style={{fontSize:10,color,fontWeight:700}}>{k}</span>
                  <span style={{fontSize:9,color:C.muted}}>{name}</span>
                </div>
              </Tip>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* ── Section 1b: Faction Influence ── */}
    <div style={{padding:"20px 36px",borderTop:`1px solid ${C.bd}22`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Faction Influence Icons</div>

      {/* Approach toggle */}
      <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap",alignItems:"center"}}>
        <span style={{fontSize:12,color:C.dim,marginRight:4}}>Approach:</span>
        {["A","B","C","D"].map(k=>
          <button key={k} onClick={()=>setInfApproach(k)}
            style={{padding:"5px 12px",borderRadius:6,fontSize:12,fontWeight:600,
              fontFamily:"inherit",cursor:"pointer",
              border:`1px solid ${infApproach===k?C.pri+"66":C.bd+"44"}`,
              background:infApproach===k?C.pri+"15":"transparent",
              color:infApproach===k?C.pri:C.muted}}>
            {k==="A"?"A. Cap & base":k==="B"?"B. Internal arrow":k==="C"?"C. Colored ring":"D. Chevron badge"}
          </button>
        )}
      </div>

      {/* Faction base + gain + spend grid */}
      <div style={{display:"flex",gap:24,flexWrap:"wrap"}}>
        {Object.entries(FACTIONS).map(([fk,{color,name,desc}])=>
          <div key={fk}>
            <div style={{fontSize:10,fontWeight:700,color,letterSpacing:"0.08em",marginBottom:8,textTransform:"uppercase"}}>{name}</div>
            <div style={{display:"flex",gap:10}}>
              <Tip tip={`${name} — ${desc}`}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                  padding:"10px 14px",borderRadius:8,background:C.bg1,border:`1px solid ${color}33`,minWidth:56}}>
                  <IconFaction faction={fk} color={color} size={`${iconSize}px`}/>
                  <span style={{fontSize:9,color:C.muted}}>Base</span>
                </div>
              </Tip>
              <Tip tip={`Gain ${name} influence`}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                  padding:"10px 14px",borderRadius:8,background:C.bg1,border:`1px solid #47d5a644`,minWidth:56}}>
                  <IconInfluence faction={fk} color={color} mode="gain" approach={infApproach} size={`${iconSize}px`}/>
                  <span style={{fontSize:9,color:"#47d5a6"}}>+Inf</span>
                </div>
              </Tip>
              <Tip tip={`Spend ${name} influence`}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,
                  padding:"10px 14px",borderRadius:8,background:C.bg1,border:`1px solid #d94a4a44`,minWidth:56}}>
                  <IconInfluence faction={fk} color={color} mode="spend" approach={infApproach} size={`${iconSize}px`}/>
                  <span style={{fontSize:9,color:"#d94a4a"}}>-Inf</span>
                </div>
              </Tip>
            </div>
          </div>
        )}
      </div>

      {/* In-context: influence in slot nodes */}
      <div style={{fontSize:10,fontWeight:700,color:C.muted,letterSpacing:"0.08em",marginTop:20,marginBottom:8,textTransform:"uppercase"}}>
        In context: slot rewards with influence</div>
      <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-start"}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:165,height:40,display:"flex",alignItems:"center",
            borderRadius:6,overflow:"hidden",background:C.bg+"dd",border:`2px solid ${C.bd}55`}}>
            <div style={{minWidth:42,display:"flex",alignItems:"center",justifyContent:"center",
              height:"100%",borderRight:`1px solid ${C.bd}33`,fontSize:13,fontWeight:700,color:C.muted}}>FREE</div>
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:3,fontSize:13,fontWeight:700}}>
              <span style={{color:"#d7ac61"}}>+2</span>
              <IconMoney color="#d7ac61" size={`${iconSize-2}px`}/>
              <IconInfluence faction="corp" color="#d7ac61" mode="gain" approach={infApproach} size={`${iconSize-2}px`}/>
            </div>
          </div>
          <span style={{fontSize:11,color:C.muted}}>File Report</span>
        </div>

        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:165,height:40,display:"flex",alignItems:"center",
            borderRadius:6,overflow:"hidden",background:C.bg+"dd",border:`2px solid ${C.bd}55`}}>
            <div style={{minWidth:42,display:"flex",alignItems:"center",justifyContent:"center",
              height:"100%",borderRight:`1px solid ${C.bd}33`,background:"#e8944a28",fontSize:13,fontWeight:700}}>
              <span style={{color:"#ade2ff"}}>1</span>
              <IconTech color="#ade2ff" size={`${iconSize-2}px`}/>
            </div>
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:3,fontSize:13,fontWeight:700}}>
              <IconDraw color="#47d5a6" size={`${iconSize-2}px`}/>
              <IconInfluence faction="explore" color="#8B5CF6" mode="gain" approach={infApproach} size={`${iconSize-2}px`}/>
            </div>
          </div>
          <span style={{fontSize:11,color:C.muted}}>Survey Data</span>
        </div>

        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:175,height:40,display:"flex",alignItems:"center",
            borderRadius:6,overflow:"hidden",background:C.bg+"dd",border:`2px solid ${C.bd}55`}}>
            <div style={{minWidth:48,display:"flex",alignItems:"center",justifyContent:"center",
              height:"100%",borderRight:`1px solid ${C.bd}33`,background:"#e8944a28",fontSize:13,fontWeight:700,gap:2}}>
              <IconInfluence faction="local" color="#47d5a6" mode="spend" approach={infApproach} size={`${iconSize-2}px`}/>
            </div>
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:3,fontSize:13,fontWeight:700}}>
              <span style={{color:"#47d5a6"}}>+3</span>
              <IconScrap color="#47d5a6" size={`${iconSize-2}px`}/>
              <IconCycle color="#a86dd9" size={`${iconSize-2}px`}/>
            </div>
          </div>
          <span style={{fontSize:11,color:C.muted}}>Call in Favor</span>
        </div>
      </div>
    </div>

    {/* ── Section 2: Slot Nodes ── */}
    <div style={{padding:"20px 36px",borderTop:`1px solid ${C.bd}22`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Slot Nodes (map view)</div>
      <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-start"}}>
        <SlotNode iconSize={iconSize} name="File Report" cost={null} reward={[["M",2]]} zoneColor={ZC.corp}/>
        <SlotNode iconSize={iconSize} name="Fabricate" cost={[["S"]]} reward={[["P"]]} zoneColor={ZC.shop}/>
        <SlotNode iconSize={iconSize} name="Standard Repair" cost={[["P"]]} reward={[["V",1]]} zoneColor={ZC.docks}/>
        <SlotNode iconSize={iconSize} name="Rush Job" cost={[["S",2],["P",2]]} reward={[["V",2]]} zoneColor={ZC.docks}/>
        <SlotNode iconSize={iconSize} name="Browse" cost={null} reward={[["M"]," ",["P"]]} zoneColor={ZC.market}/>
        <SlotNode iconSize={iconSize} name="Bargain Bin" cost={[["M",2]]} reward={[["S",3]," ",["R"]]} zoneColor={ZC.market}/>
        <SlotNode iconSize={iconSize} name="Premium Stock" cost={[["M",5]]} reward={[["T"]," ",["D",2]]} zoneColor={ZC.market}/>
        <SlotNode iconSize={iconSize} name="Field Research" cost={null} reward={[["W"]," ",["D"]]} zoneColor={ZC.explore}/>
        <SlotNode iconSize={iconSize} name="Deep Analysis" cost={[["T",3]]} reward={[["X"]," ",["D",2]]} zoneColor={ZC.explore} gated="5"/>
        <SlotNode iconSize={iconSize} name="Community Aid" cost={null} reward={[["S"]," ",["W"]]} zoneColor={ZC.local}/>
        <SlotNode iconSize={iconSize} name="Executive Contract" cost={[["T",2]]} reward={[["M",7]," ",["A"]]} zoneColor={ZC.corp} gated="5"/>
        <SlotNode iconSize={iconSize} name="Ask Around" cost={null} reward={[["S"]," ",["R"]]} zoneColor={ZC.connect}/>
        <SlotNode iconSize={iconSize} name="Pull Strings" cost={[["P",2]]} reward={[["D"]," ",["M",2]]} zoneColor={ZC.connect}/>
        <SlotNode iconSize={iconSize} name="Cargo Dump" cost={null} reward={[["Z"]," ",["S",2]]} zoneColor={ZC.docks}/>
      </div>
    </div>

    {/* ── Section 3: Card Dispatch/Log Bars ── */}
    <div style={{padding:"20px 36px",borderTop:`1px solid ${C.bd}22`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Cards (dispatch + log bars)</div>
      <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
        <MiniCard iconSize={iconSize} name="Voss" type="CREW" oh={5}
          dispCost={null} dispReward={[["P"]]}
          log={[["S"]," ",["R"]]}/>
        <MiniCard iconSize={iconSize} name="Chen" type="CREW" oh={5}
          dispCost={[["M",2]]} dispReward={[["D"]]}
          log={[["R",2]]}/>
        <MiniCard iconSize={iconSize} name="Trade Neg." type="OPP" oh={3}
          dispCost={[["S",2]]} dispReward={[["M",4]]}
          log={[["R",3]]}/>
        <MiniCard iconSize={iconSize} name="Field Research" type="OPP" oh={2}
          dispCost={null} dispReward={[["W"]," ",["D"]]}
          log={[["R",2]]}/>
        <MiniCard iconSize={iconSize} name="Deep Analysis" type="OPP" oh={4}
          dispCost={null} dispReward={[["X"]," ",["D",2]]}
          log={[["R",3]]}/>
        <MiniCard iconSize={iconSize} name="Posted Bounty" type="OPP" oh={2}
          dispCost={null} dispReward={[["S"]]}
          log={[["R",2]]}/>
        <MiniCard iconSize={iconSize} name="Premium Stock" type="OPP" oh={3}
          dispCost={null} dispReward={[["T"]," ",["D",2]]}
          log={[["R",2]]}/>
        <MiniCard iconSize={iconSize} name="Exec. Contract" type="OPP" oh={4}
          dispCost={null} dispReward={[["M",7]," ",["A"]]}
          log={[["R",3]]}/>
        <MiniCard iconSize={iconSize} name="Cargo Dump" type="OPP" oh={1}
          dispCost={null} dispReward={[["Z"]," ",["S",2]]}
          log={[["R"]]}/>
      </div>
    </div>

    {/* ── Section 4: Annotation Popovers ── */}
    <div style={{padding:"20px 36px",borderTop:`1px solid ${C.bd}22`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Annotation Popovers (hover to see)</div>
      <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
        {/* Simulated always-open popovers */}
        {[
          {name:"Fabricate",zone:"shop",cost:[["S"]],reward:[["P"]]},
          {name:"Standard Repair",zone:"docks",cost:[["P"]],reward:[["V"]]},
          {name:"Premium Stock",zone:"market",cost:[["M",5]],reward:[["T"]," ",["D",2]]},
          {name:"Deep Analysis",zone:"explore",cost:[["T",3]],reward:[["X"]," ",["D",2]],gate:"5"},
          {name:"Executive Contract",zone:"corp",cost:[["T",2]],reward:[["M",7]," ",["A"]],gate:"5"},
        ].map(s=>{
          const zc=ZC[s.zone]||"#888";
          return <div key={s.name} style={{minWidth:230,padding:"10px 14px",borderRadius:8,
            background:C.bg1+"f8",border:`1px solid ${zc}55`,
            boxShadow:`0 8px 24px ${C.bg}cc`}}>
            <div style={{fontSize:13,fontWeight:700,color:zc,marginBottom:6}}>{s.name}</div>
            <div style={{display:"flex",flexDirection:"column",gap:5,fontSize:12}}>
              <DescribeGlyphs iconSize={iconSize} prefix="Pay" parts={s.cost}/>
              <DescribeGlyphs iconSize={iconSize} prefix="Get" parts={s.reward}/>
            </div>
            {s.gate&&<div style={{display:"flex",alignItems:"center",gap:4,fontSize:10,
              fontWeight:600,color:C.err1,marginTop:6}}>
              <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",
                width:18,height:20,fontSize:9,fontWeight:800,color:"#fff",position:"relative"}}>
                <svg viewBox="0 0 26 30" width="18" height="20" style={{position:"absolute",inset:0}}>
                  <polygon points="13,0 25,7.5 25,22.5 13,30 1,22.5 1,7.5" fill="#9c2121cc" stroke="#d94a4a" strokeWidth="1.5"/>
                </svg>
                <span style={{position:"relative",zIndex:1}}>{s.gate}</span>
              </span>
              Requires influence ≥ {s.gate}
            </div>}
          </div>;
        })}
      </div>
    </div>

    {/* ── Section 5: Inline text examples ── */}
    <div style={{padding:"20px 36px",borderTop:`1px solid ${C.bd}22`}}>
      <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:C.muted,textTransform:"uppercase",marginBottom:12}}>
        Inline Text (mixed with prose)</div>
      <div style={{fontSize:14,color:C.dim,lineHeight:2,maxWidth:600}}>
        <p style={{marginBottom:12}}>
          Voss dispatches for <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconParts size={`${iconSize}px`}/></span> and
          logs for <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconScrap size={`${iconSize}px`}/></span> plus <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconReq size={`${iconSize}px`}/></span>.
        </p>
        <p style={{marginBottom:12}}>
          Field Research costs nothing but gives you <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconCycle size={`${iconSize}px`}/></span> and <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconDraw size={`${iconSize}px`}/></span>.
        </p>
        <p style={{marginBottom:12}}>
          Deep Analysis requires <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconTech size={`${iconSize}px`}/><span style={{fontWeight:700,color:"#ade2ff"}}>3</span></span>. It lets
          you <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconBurn size={`${iconSize}px`}/></span> a card
          and <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconDraw size={`${iconSize}px`}/><span style={{fontWeight:700,color:"#47d5a6"}}>2</span></span>.
        </p>
        <p style={{marginBottom:12}}>
          Executive Contract costs <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconTech size={`${iconSize}px`}/><span style={{fontWeight:700,color:"#ade2ff"}}>2</span></span> for
          a massive <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconMoney size={`${iconSize}px`}/><span style={{fontWeight:700,color:"#d7ac61"}}>7</span></span> plus <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconAction size={`${iconSize}px`}/></span>.
          The dock needs <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconParts size={`${iconSize}px`}/></span> for <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconProgress size={`${iconSize}px`}/></span>.
        </p>
        <p style={{marginBottom:12}}>
          Cargo Dump lets you <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconDiscard size={`${iconSize}px`}/></span> a card
          to gain <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconScrap size={`${iconSize}px`}/><span style={{fontWeight:700,color:"#47d5a6"}}>2</span></span>.
          Unlike <span style={{display:"inline-flex",alignItems:"center",gap:2}}><IconBurn size={`${iconSize}px`}/></span> (permanent removal),
          discarded cards return when the deck reshuffles.
        </p>
        <p style={{marginBottom:16,fontSize:12,color:C.muted}}>
          Card action family comparison:
        </p>
        <div style={{display:"flex",gap:20,flexWrap:"wrap",marginBottom:8}}>
          {[
            {Ic:IconDraw,color:"#47d5a6",label:"Draw",sub:"Card enters hand"},
            {Ic:IconDiscard,color:"#d94a4a",label:"Discard",sub:"Card to discard pile"},
            {Ic:IconBurn,color:"#d94a4a",label:"Burn",sub:"Card removed forever"},
          ].map(({Ic,color,label,sub})=>
            <div key={label} style={{display:"flex",alignItems:"center",gap:8,
              padding:"6px 12px",borderRadius:6,background:C.bg1,border:`1px solid ${color}33`}}>
              <Ic color={color} size={`${Math.round(iconSize*1.4)}px`}/>
              <div>
                <div style={{fontSize:12,fontWeight:700,color}}>{label}</div>
                <div style={{fontSize:10,color:C.muted}}>{sub}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>;
}
