// render/fade.js — full-screen fade overlay for zone transitions

import { ctx, CW, CH, DPR } from '../canvas.js';
import { State }       from '../state.js';
import { ZONES }       from '../zones/zones.js';

export function drawFade() {
  if (State.fade <= 0) return;
  ctx.save();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = `rgba(0,0,0,${State.fade})`;
  ctx.fillRect(0, 0, CW, CH);

  if (State.fade > 0.7 && State.fadeTarget) {
    const tz = ZONES[State.fadeTarget.to];
    if (tz) {
      const a = (State.fade - 0.7) / 0.3;
      const [r,g,b] = tz.acc.slice(1).match(/../g).map(h => parseInt(h,16));
      ctx.textAlign = 'center';
      ctx.font = 'bold 28px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      ctx.shadowColor = `rgba(${r},${g},${b},${a*0.6})`;
      ctx.shadowBlur = 20;
      ctx.fillText(tz.icon + '  ' + tz.name.toUpperCase(), CW/2, CH/2 - 10);
      ctx.shadowBlur = 0;
      ctx.font = '15px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(255,255,255,${a*0.55})`;
      ctx.fillText(tz.lore, CW/2, CH/2 + 18);
    }
  }
  ctx.restore();
}
