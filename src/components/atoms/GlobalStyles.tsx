/**
 * Global `<style>` block: font imports, scrollbar styling, card/tutorial/
 * narrative keyframes, and the corresponding animation classes. Subscribes
 * to the current palette via `usePalette()` so the rules reflow on the
 * next render after the user switches preset.
 */

import { usePalette, useSettingsStore } from "../../stores/settings-store";

export function GlobalStyles() {
  const C = usePalette();
  const fontSize = useSettingsStore((x) => x.fontSize);
  const fontFamily = useSettingsStore((x) => x.fontFamily);
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
      @font-face{font-family:'OpenDyslexic';
        src:url('fonts/OpenDyslexic-Regular.otf') format('opentype');
        font-weight:400;font-style:normal;font-display:swap;}
      @font-face{font-family:'OpenDyslexic';
        src:url('fonts/OpenDyslexic-Italic.otf') format('opentype');
        font-weight:400;font-style:italic;font-display:swap;}
      @font-face{font-family:'OpenDyslexic';
        src:url('fonts/OpenDyslexic-Bold.otf') format('opentype');
        font-weight:700;font-style:normal;font-display:swap;}
      @font-face{font-family:'OpenDyslexic';
        src:url('fonts/OpenDyslexic-BoldItalic.otf') format('opentype');
        font-weight:700;font-style:italic;font-display:swap;}
      :root{
        --fs-base:${fontSize}px;
        --font-family:${fontFamily};
        --c-bg:${C.bg};--c-bg1:${C.bg1};--c-bg2:${C.bg2};
        --c-pri:${C.pri};--c-pri1:${C.pri1};--c-pri3:${C.pri3};--c-pri5:${C.pri5};
        --c-muted:${C.muted};--c-dim:${C.dim};--c-bd:${C.bd};
        --c-ok0:${C.ok0};--c-ok1:${C.ok1};--c-ok2:${C.ok2};
        --c-warn0:${C.warn0};--c-warn1:${C.warn1};--c-warn2:${C.warn2};
        --c-err0:${C.err0};--c-err1:${C.err1};--c-err2:${C.err2};
        --c-info0:${C.info0};--c-info1:${C.info1};--c-info2:${C.info2};
      }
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
      @keyframes discardOut{
        0%{opacity:1;transform:scale(1) translateY(0)}
        30%{opacity:0.8;transform:scale(0.95) translateY(8px)}
        100%{opacity:0;transform:scale(0.7) translateY(60px)}
      }
      .card-deal{animation:dealIn 0.45s cubic-bezier(.2,.8,.3,1) backwards}
      .card-dispatch{animation:dispatchOut 0.35s ease-in forwards;pointer-events:none}
      .card-log{animation:logReveal 0.5s ease-in forwards;pointer-events:none}
      .card-discard{animation:discardOut 0.35s ease-in forwards;pointer-events:none}
      @keyframes tutPulse{
        0%,100%{box-shadow:0 0 8px var(--tut-color,#ade2ff)55}
        50%{box-shadow:0 0 24px var(--tut-color,#ade2ff)aa,0 0 48px var(--tut-color,#ade2ff)44}
      }
      .tut-glow{animation:tutPulse 1.5s ease-in-out infinite;border-color:var(--tut-color,#ade2ff) !important}

      @keyframes narrSlide{
        0%{transform:translateX(420px);opacity:0.5}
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
      @keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
      @keyframes fadeOut{0%{opacity:1}100%{opacity:0;pointer-events:none}}
      @keyframes menuSlide{0%{transform:translateX(-100%);opacity:0.5}100%{transform:translateX(0);opacity:1}}
      @keyframes menuFadeRise{0%{opacity:0;transform:translateY(30px) scale(0.97)}60%{opacity:1;transform:translateY(-4px) scale(1.005)}100%{opacity:1;transform:translateY(0) scale(1)}}
      @keyframes menuCurtain{0%{clip-path:inset(0 0 0 100%);opacity:0.8}100%{clip-path:inset(0 0 0 0);opacity:1}}
      .menu-slide{animation:menuSlide 0.45s cubic-bezier(.2,.8,.3,1) both}
      .menu-faderise{animation:menuFadeRise 0.55s cubic-bezier(.2,.8,.3,1) both}
      .menu-curtain{animation:menuCurtain 0.5s cubic-bezier(.4,0,.2,1) both}
      @keyframes menuBgFadeIn{0%{opacity:0}100%{opacity:1}}
      @keyframes menuTitleIn{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
      @keyframes menuFadeIn{0%{opacity:0}100%{opacity:1}}
      @keyframes menuNoiseRotate{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    `}</style>
  );
}
