/**
 * Keyframes for the motion study. Every scene loops over 3.6 s, so 10% is
 * 360 ms. Each element's own style is its finished look, which is what shows
 * when the player asks for reduced motion.
 */

const LOOP = "3.6s linear infinite both";
const OUT = "cubic-bezier(.2,.8,.3,1)";
const IN = "cubic-bezier(.5,0,.9,.5)";
const BACK = "cubic-bezier(.34,1.56,.64,1)";

const FRAMES: Record<string, string> = {
  // Shared: show from or until the moment of impact (30%).
  after30: "0%,29.9%{opacity:0}30%,100%{opacity:1}",
  until30: "0%,29.9%{opacity:1}30%,100%{opacity:0}",
  until55: "0%,54.9%{opacity:1}55%,100%{opacity:0}",
  after55: "0%,54.9%{opacity:0}55%,100%{opacity:1}",
  thud: "0%,30%{transform:none}32%{transform:translate(-4px,3px)}34%{transform:translate(3px,-2px)}36%{transform:translate(-2px,1px)}38%,100%{transform:none}",
  ring: "0%,29.9%{opacity:0;transform:scale(.4)}30%{opacity:.9;transform:scale(.5)}45%,100%{opacity:0;transform:scale(1.9)}",

  // Send a card to a slot.
  sendNow: `0%,18%{transform:none;opacity:1}21%{transform:scale(1.08);opacity:1}28%,100%{transform:translateY(-60px) scale(.7);opacity:0}`,
  sendDock: `0%,12%{transform:none;opacity:1;animation-timing-function:${OUT}}17%{transform:translateY(-12px) rotate(-2deg);animation-timing-function:${IN}}30%{transform:translate(-118px,-76px) scale(.94);opacity:1}30.1%,100%{transform:translate(-118px,-76px) scale(.94);opacity:0}`,
  squash: `0%,30%{transform:none}32%{transform:scale(1.1,.86)}36%{transform:scale(.97,1.05)}40%,100%{transform:none}`,
  payout: `0%,33%{opacity:0;transform:none}35%{opacity:1;transform:translateY(-22px) scale(1.25);animation-timing-function:${IN}}42%{opacity:1;transform:translateY(-22px) scale(1.25);animation-timing-function:${IN}}52%{opacity:1;transform:translate(190px,-80px) scale(.9)}52.1%,100%{opacity:0;transform:translate(190px,-80px)}`,
  count55: "0%,52%{transform:none}54%{transform:scale(1.45)}60%,100%{transform:none}",
  sendSlam: `0%,10%{transform:none;opacity:1;animation-timing-function:${OUT}}22%{transform:translate(-118px,-80px) scale(1.25) rotate(4deg);opacity:1;animation-timing-function:${IN}}30%{transform:translate(-118px,-76px) scale(.94);opacity:1}30.1%,100%{transform:translate(-118px,-76px) scale(.94);opacity:0}`,

  // Repair the ship.
  sparkNow: "0%,16%{opacity:0;transform:none}17%{opacity:1;transform:none}30%{opacity:1;transform:translate(150px,-64px)}31%,100%{opacity:0;transform:translate(150px,-64px)}",
  flash: "0%,29.9%{opacity:0}30%{opacity:1}44%,100%{opacity:0}",
  pop30: "0%,29.9%{transform:none}30%{transform:scale(1.5)}38%,100%{transform:none}",
  toolFly: `0%,8%{opacity:0;transform:none}9%{opacity:1;transform:none;animation-timing-function:${IN}}24%{opacity:1;transform:translate(150px,-66px) rotate(-200deg)}27%{transform:translate(150px,-66px) rotate(-150deg);opacity:1}30%{transform:translate(150px,-66px) rotate(-200deg);opacity:1}33%{transform:translate(150px,-66px) rotate(-150deg);opacity:1}40%{opacity:0;transform:translate(150px,-66px) rotate(-200deg)}100%{opacity:0}`,
  weld: "0%,24%{clip-path:inset(100% 0 0 0);opacity:1}40%,100%{clip-path:inset(0 0 0 0);opacity:1}",
  ember: "0%,24%{opacity:0;transform:none}25%{opacity:1;transform:none}40%{opacity:0;transform:var(--to)}100%{opacity:0}",
  rollOut: "0%,38%{transform:none}44%,100%{transform:translateY(-110%)}",
  rollIn: `0%,38%{transform:translateY(110%);animation-timing-function:${BACK}}46%,100%{transform:none}`,
  crane: `0%,6%{transform:translateY(-130px);animation-timing-function:${OUT}}22%{transform:translateY(-18px);animation-timing-function:${IN}}30%,100%{transform:none}`,
  cable: `0%,6%{transform:translateY(-130px);opacity:1;animation-timing-function:${OUT}}22%{transform:translateY(-18px);animation-timing-function:${IN}}30%{transform:none;opacity:1}40%{transform:translateY(-130px);opacity:1}100%{transform:translateY(-130px);opacity:0}`,
  bob: "0%,30%{transform:none}34%{transform:translateY(7px) rotate(1.2deg)}41%{transform:translateY(-3px) rotate(-.5deg)}48%,100%{transform:none}",

  // Hale's move lands.
  banner: "0%,8%{opacity:0;transform:scaleX(.6)}16%,48%{opacity:1;transform:none}60%,100%{opacity:0;transform:scaleX(1.05)}",
  shutter: `0%,14%{transform:translateY(-101%);animation-timing-function:${IN}}30%{transform:none}33%{transform:translateY(-7%)}36%,100%{transform:none}`,
  haleUp: `0%,40%{transform:translateY(110%);animation-timing-function:${BACK}}50%,100%{transform:none}`,
  tapeA: `0%,10%{clip-path:inset(0 100% 0 0);animation-timing-function:${OUT}}21%,100%{clip-path:inset(0 0 0 0)}`,
  tapeB: `0%,18%{clip-path:inset(0 0 0 100%);animation-timing-function:${OUT}}29%,100%{clip-path:inset(0 0 0 0)}`,
  stamp: `0%,38%{opacity:0;transform:rotate(-9deg) scale(2.4);animation-timing-function:${IN}}45%{opacity:1;transform:rotate(-9deg) scale(.95)}48%,100%{opacity:1;transform:rotate(-9deg)}`,
  thud45: "0%,45%{transform:none}47%{transform:translate(-3px,3px)}49%{transform:translate(3px,-2px)}52%,100%{transform:none}",

  // Log the hand.
  logNow: "0%,16%{transform:none;opacity:1;filter:none}23%{transform:scale(1.03);filter:brightness(1.4)}30%,100%{transform:translateX(80px) scale(.9);opacity:0}",
  logHop: "0%{transform:none}3%{transform:translateY(-14px) rotate(-2deg)}8%,100%{transform:none}",
  logReq: `0%,2%{opacity:0;transform:none}3%{opacity:1;transform:translateY(-16px) scale(1.2);animation-timing-function:${IN}}6%{opacity:1;transform:translateY(-16px) scale(1.2);animation-timing-function:${IN}}14%{opacity:1;transform:var(--to)}14.1%,100%{opacity:0;transform:var(--to)}`,
  step1: "0%,23.9%{opacity:1}24%,100%{opacity:0}",
  step2: "0%,23.9%{opacity:0}24%,37.9%{opacity:1}38%,100%{opacity:0}",
  step3: "0%,37.9%{opacity:0}38%,51.9%{opacity:1}52%,100%{opacity:0}",
  step4: "0%,51.9%{opacity:0}52%,100%{opacity:1}",
  ticks: "0%,23.9%{transform:none}24%{transform:scale(1.25)}29%{transform:none}38%{transform:scale(1.35)}43%{transform:none}52%{transform:scale(1.5)}60%,100%{transform:none}",
  gather: `0%,12%{transform:none;opacity:1;animation-timing-function:${OUT}}28%{transform:var(--to);opacity:1;animation-timing-function:${IN}}42%{transform:var(--away);opacity:1}42.1%,100%{transform:var(--away);opacity:0}`,
  pop42: "0%,42%{transform:none}44%{transform:scale(1.4)}54%,100%{transform:none}",
  after42: "0%,41.9%{opacity:0}42%,100%{opacity:1}",
  until42: "0%,41.9%{opacity:1}42%,100%{opacity:0}",

  // Buy a card.
  buyNow: `0%,16%{transform:none;opacity:1;animation-timing-function:${OUT}}30%{transform:translate(196px,62px) scale(.3);opacity:.9}32%,100%{transform:translate(196px,62px) scale(.3);opacity:0}`,
  buyPull: `0%,10%{transform:none;opacity:1;animation-timing-function:${BACK}}22%{transform:translateY(-26px) scale(1.14);opacity:1}32%{transform:translateY(-26px) scale(1.14);opacity:1;animation-timing-function:${IN}}46%{transform:translate(204px,40px) scale(.42) rotate(10deg);opacity:1}46.1%,100%{opacity:0;transform:translate(204px,40px) scale(.42)}`,
  paid: `0%,8%{opacity:0;transform:none}9%{opacity:1;transform:none;animation-timing-function:${IN}}20%{opacity:1;transform:var(--to)}21%,100%{opacity:0;transform:var(--to)}`,
  closeGap: `0%,46%{transform:none;animation-timing-function:${BACK}}58%,100%{transform:translateX(-92px)}`,
  sold: `0%,10%{opacity:0;transform:rotate(-12deg) scale(2.2);animation-timing-function:${IN}}17%{opacity:1;transform:rotate(-12deg)}100%{opacity:1;transform:rotate(-12deg)}`,
  drop: `0%,32%{transform:none;opacity:1;animation-timing-function:${IN}}46%{transform:translateY(150px) rotate(6deg);opacity:1}46.1%,100%{transform:translateY(150px);opacity:0}`,
  deal: `0%,62%{transform:translateY(-150px);opacity:0;animation-timing-function:${OUT}}63%{opacity:1}74%,100%{transform:none;opacity:1}`,
};

export const MOTION_CSS = `${Object.entries(FRAMES)
  .map(([name, steps]) => `@keyframes v-${name}{${steps}}.v-${name}{animation:v-${name} ${LOOP}}`)
  .join("\n")}
@media (prefers-reduced-motion:reduce){[class^="v-"]{animation:none}}`;
