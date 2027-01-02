/**
 * Motion for pressing and hovering. Each idea exists twice: as a 3.6 s loop
 * driven by a drawn cursor (`v-` classes), and as the real thing that answers
 * to the player's own pointer (`try-` classes). Its rules are important because
 * the resting look is set inline, for players who ask for reduced motion.
 */

const LOOP = "3.6s linear infinite both";
const OUT = "cubic-bezier(.2,.8,.3,1)";
const INK = "#030230";
const ICE = "#ade2ff";

const PRESS: Record<string, string> = {
  cursor: `0%{transform:translate(150px,70px);opacity:0;animation-timing-function:${OUT}}14%,44%{transform:none;opacity:1}46.5%,52%{transform:scale(.8);opacity:1}55%,74%{transform:none;opacity:1;animation-timing-function:ease-in}88%,100%{transform:translate(150px,70px);opacity:0}`,
  // Lock on: the corner ticks spread out, then bite.
  tick: `0%,14%{transform:none;animation-timing-function:${OUT}}20%,45%{transform:translate(calc(var(--x)*7px),calc(var(--y)*7px))}47%,52%{transform:translate(calc(var(--x)*-4px),calc(var(--y)*-4px));animation-timing-function:${OUT}}57%{transform:translate(calc(var(--x)*10px),calc(var(--y)*10px))}62%,78%{transform:translate(calc(var(--x)*7px),calc(var(--y)*7px))}82%,100%{transform:none}`,
  wash: "0%,14%{opacity:0}19%,45%{opacity:.2}46.5%,52%{opacity:1}56%,78%{opacity:.2}82%,100%{opacity:0}",
  word: `0%,45%{color:${ICE}}46.5%,54%{color:${INK}}55%,100%{color:${ICE}}`,
  // Ink: the outline is drawn, the press floods it.
  draw: `0%,14%{stroke-dashoffset:1;animation-timing-function:${OUT}}23%,78%{stroke-dashoffset:0}86%,100%{stroke-dashoffset:-1}`,
  flood: `0%,45%{transform:scaleX(0);opacity:1;animation-timing-function:${OUT}}50%,54%{transform:none;opacity:1}57%{transform:none;opacity:0}57.1%,100%{transform:scaleX(0);opacity:0}`,
  // Key: it lifts, then goes all the way down.
  key: `0%,14%{transform:none;box-shadow:0 4px 0 #1b4a78;animation-timing-function:${OUT}}19%,45%{transform:translateY(-3px);box-shadow:0 7px 0 #1b4a78}47%,52%{transform:translateY(4px);box-shadow:0 0 0 #1b4a78;animation-timing-function:${OUT}}57%{transform:translateY(-5px);box-shadow:0 9px 0 #1b4a78}62%,78%{transform:translateY(-3px);box-shadow:0 7px 0 #1b4a78}82%,100%{transform:none;box-shadow:0 4px 0 #1b4a78}`,
  wave: "0%,46.9%{opacity:0;transform:none}47%{opacity:.9;transform:none}60%,100%{opacity:0;transform:scale(1.22,1.6)}",
};

const HOVER: Record<string, string> = {
  point: `0%{transform:translate(90px,50px);opacity:0;animation-timing-function:${OUT}}14%,68%{transform:none;opacity:1;animation-timing-function:ease-in}82%,100%{transform:translate(90px,50px);opacity:0}`,
  blink: "0%,23.9%{opacity:0}24%,70%{opacity:1}70.1%,100%{opacity:0}",
  // Callout: a leader line runs out, and the note unrolls from its end.
  lead: `0%,16%{stroke-dashoffset:1;animation-timing-function:${OUT}}20%,73%{stroke-dashoffset:0}76%,100%{stroke-dashoffset:1}`,
  unroll: `0%,19.5%{clip-path:inset(0 100% 0 0);animation-timing-function:${OUT}}25.5%,70%{clip-path:inset(0 0 0 0)}73%,100%{clip-path:inset(0 100% 0 0)}`,
  read: "0%,23%{opacity:0;transform:translateY(4px)}27%,69%{opacity:1;transform:none}71%,100%{opacity:0;transform:none}",
  // Brackets: four ticks start together and pull the note open.
  open: `0%,16%{clip-path:inset(50% 50% 50% 50%);animation-timing-function:${OUT}}22.5%,70%{clip-path:inset(0 0 0 0)}73%,100%{clip-path:inset(50% 50% 50% 50%)}`,
  pull: `0%,15.9%{opacity:0;transform:translate(calc(var(--x)*-98px),calc(var(--y)*-38px))}16%{opacity:1;transform:translate(calc(var(--x)*-98px),calc(var(--y)*-38px));animation-timing-function:${OUT}}22.5%,70%{opacity:1;transform:none}73%{opacity:1;transform:translate(calc(var(--x)*-98px),calc(var(--y)*-38px))}73.1%,100%{opacity:0;transform:translate(calc(var(--x)*-98px),calc(var(--y)*-38px))}`,
  // Lift: the card itself comes up, and its neighbours make room.
  lift: "0%,15%{transform:none;animation-timing-function:cubic-bezier(.34,1.4,.64,1)}22%,70%{transform:translateY(-6px) scale(1.55);animation-timing-function:ease-in}74.5%,100%{transform:none}",
  aside: `0%,15%{transform:none;animation-timing-function:${OUT}}22%,70%{transform:translateX(calc(var(--x)*18px))}74.5%,100%{transform:none}`,
};

const loops = (frames: Record<string, string>) =>
  Object.entries(frames)
    .map(([name, steps]) => `@keyframes v-${name}{${steps}}.v-${name}{animation:v-${name} ${LOOP}}`)
    .join("\n");

const STILL = `@media (prefers-reduced-motion:reduce){[class^="v-"]{animation:none}[class^="try-"] *{transition:none!important}}`;

export const PRESS_CSS = `${loops(PRESS)}
.try-press{cursor:pointer}
.try-press .tick{transition:transform .18s ${OUT}}
.try-press:hover .tick{transform:translate(calc(var(--x)*7px),calc(var(--y)*7px))!important}
.try-press:active .tick{transform:translate(calc(var(--x)*-4px),calc(var(--y)*-4px))!important;transition-duration:.05s}
.try-press .wash{opacity:0;transition:opacity .18s}
.try-press:hover .wash{opacity:.2!important}
.try-press:active .wash{opacity:1!important;transition-duration:.03s}
.try-press .word{transition:color .12s}
.try-press:active .word{color:${INK}!important;transition-duration:.03s}
.try-press .draw{stroke-dashoffset:1;transition:stroke-dashoffset .3s ${OUT}}
.try-press:hover .draw{stroke-dashoffset:0!important}
.try-press .flood{transform:scaleX(0);transition:transform .2s ${OUT}}
.try-press:active .flood{transform:none!important;transition-duration:.1s}
.try-press .key{transition:transform .16s ${OUT},box-shadow .16s ${OUT}}
.try-press:hover .key{transform:translateY(-3px)!important;box-shadow:0 7px 0 #1b4a78!important}
.try-press:active .key{transform:translateY(4px)!important;box-shadow:0 0 0 #1b4a78!important;transition-duration:.05s}
${STILL}`;

export const HOVER_CSS = `${loops(HOVER)}
.try-hover .blink{opacity:0;transition:opacity 0s}
.try-hover:hover .blink{opacity:1!important;transition-delay:.35s}
.try-hover .lead{stroke-dashoffset:1;transition:stroke-dashoffset .1s .08s}
.try-hover:hover .lead{stroke-dashoffset:0!important;transition:stroke-dashoffset .14s .07s}
.try-hover .unroll{clip-path:inset(0 100% 0 0);transition:clip-path .1s ease-in}
.try-hover:hover .unroll{clip-path:inset(0 0 0 0)!important;transition:clip-path .22s .2s ${OUT}}
.try-hover .read{opacity:0;transition:opacity .06s}
.try-hover:hover .read{opacity:1!important;transition:opacity .14s .32s}
.try-hover .open{clip-path:inset(50% 50% 50% 50%);transition:clip-path .11s ease-in}
.try-hover:hover .open{clip-path:inset(0 0 0 0)!important;transition:clip-path .23s .07s ${OUT}}
.try-hover .pull{opacity:0;transform:translate(calc(var(--x)*-98px),calc(var(--y)*-38px));transition:transform .11s ease-in,opacity 0s .11s}
.try-hover:hover .pull{opacity:1!important;transform:none!important;transition:transform .23s .07s ${OUT},opacity 0s .07s}
.try-hover .lift:hover ~ .lift{transform:translateX(18px)!important}
.try-hover .lift:has(~ .lift:hover){transform:translateX(-18px)!important}
.try-hover .lift{transition:transform .15s ease-in}
.try-hover .lift:hover{transform:translateY(-6px) scale(1.55)!important;z-index:2;transition:transform .25s cubic-bezier(.34,1.4,.64,1)}
${STILL}`;
