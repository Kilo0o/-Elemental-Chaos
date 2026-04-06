// render/combat_fx.js — directional slash arcs, parry flash

import { ctx } from '../canvas.js';
import { slashEffects } from '../combat.js';
import { P, State } from '../state.js';
import { ZONES } from '../zones/zones.js';

export function drawCombatFX() {
  for (const s of slashEffects) {
    const step    = s.step || 0;
    const maxLife = step === 2 ? 18 : 14;
    const a       = Math.max(0, s.life / maxLife);
    const color   = s.color || '#ffffff';
    const r       = s.r || 28;
    const lw      = 2.5 + step * 1.2;

    ctx.save();
    ctx.globalAlpha = a * 0.95;
    ctx.strokeStyle  = color;
    ctx.lineWidth    = lw;
    ctx.shadowColor  = color;
    ctx.shadowBlur   = 10 + step * 8;
    ctx.lineCap      = 'round';

    if (s.dir === 'up') {
      // ∩ arc above the hit point — spans ~160° upward
      const a0 = -Math.PI * 1.08;
      const a1 = -Math.PI * 0.08 * (s.facing > 0 ? 1 : -1);
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, a0, Math.PI * -0.08, false);
      ctx.stroke();
      // Tiny tip streak going straight up
      ctx.lineWidth = lw * 0.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - r * 0.9);
      ctx.lineTo(s.x, s.y - r * 1.35);
      ctx.stroke();

    } else if (s.dir === 'down') {
      // ∪ arc below the hit point
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, Math.PI * 0.08, Math.PI * 1.08, false);
      ctx.stroke();
      // Tip streak downward
      ctx.lineWidth = lw * 0.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y + r * 0.9);
      ctx.lineTo(s.x, s.y + r * 1.35);
      ctx.stroke();

    } else {
      // ) or ( crescent arc in front — ~130° facing the hit direction
      const fwd    = s.facing > 0 ? 0 : Math.PI;
      const spread = Math.PI * 0.36;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, fwd - spread, fwd + spread, false);
      ctx.stroke();
      // Tip streak forward
      ctx.lineWidth = lw * 0.6;
      ctx.beginPath();
      ctx.moveTo(s.x + s.facing * r * 0.9, s.y);
      ctx.lineTo(s.x + s.facing * r * 1.35, s.y);
      ctx.stroke();
    }

    // Sparks — burst in the attack direction
    ctx.fillStyle = color;
    ctx.shadowBlur = 5;
    const sparks = 3 + step * 2;
    for (let i = 0; i < sparks; i++) {
      let ang;
      if (s.dir === 'up')        ang = -Math.PI * 0.5 + (i / sparks - 0.5) * Math.PI * 0.9;
      else if (s.dir === 'down') ang =  Math.PI * 0.5 + (i / sparks - 0.5) * Math.PI * 0.9;
      else                       ang = (i / sparks - 0.5) * Math.PI * 0.75 * s.facing;
      const sr = r * (0.7 + (i % 2) * 0.3);
      ctx.globalAlpha = a * (0.5 + (i % 2) * 0.4);
      ctx.beginPath();
      ctx.arc(s.x + Math.cos(ang) * sr, s.y + Math.sin(ang) * sr,
        1.5 + step * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Step 3 finisher — extra outer ring
    if (step === 2) {
      ctx.globalAlpha = a * 0.4;
      ctx.lineWidth   = 1.5;
      ctx.shadowBlur  = 4;
      if (s.dir === 'up') {
        ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.4, -Math.PI * 1.1, -Math.PI * 0.05, false); ctx.stroke();
      } else if (s.dir === 'down') {
        ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.4, Math.PI * 0.05, Math.PI * 1.1, false); ctx.stroke();
      } else {
        const fwd = s.facing > 0 ? 0 : Math.PI;
        ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.45, fwd - Math.PI * 0.45, fwd + Math.PI * 0.45, false); ctx.stroke();
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur  = 0;
  }

  // Parry flash
  if (P.parrying) {
    const pa = P.parryTimer / 20;
    const z  = ZONES[State.currentZoneId];
    ctx.fillStyle = `rgba(255,220,100,${pa * 0.3})`;
    ctx.fillRect(P.x - 30, P.y - P.h - 10, 60, P.h + 20);
  }
}
