// render/moonfire.js — draw bonfire-style Moonfire objects in the world
// "Bonfire" is the mechanic/JS name; "Moonfire" is the in-world display name.

import { ctx }       from '../canvas.js';
import { State }     from '../state.js';
import { P }         from '../state.js';
import { getMoonfires, MOONFIRE_DISPLAY_NAME } from '../moonfire.js';

const INTERACT_RANGE = 60;

export function drawMoonfires() {
  const fires = getMoonfires(State.currentZoneId);
  if (!fires.length) return;

  const t = Date.now() / 1000;

  for (const fire of fires) {
    const nearPlayer = Math.abs(P.x - fire.x) < INTERACT_RANGE && Math.abs(P.y - fire.y) < 80;
    _drawFire(fire, t, nearPlayer);
  }
}

function _drawFire(fire, t, nearPlayer) {
  const fx = fire.x;
  const fy = fire.y;
  const lit = fire.lit;

  // Base stone bowl
  ctx.fillStyle = '#1a1a2a';
  ctx.beginPath();
  ctx.ellipse(fx, fy - 4, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Bowl rim
  ctx.strokeStyle = '#3a3a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(fx, fy - 4, 16, 7, 0, 0, Math.PI);
  ctx.stroke();
  // Pedestal
  ctx.fillStyle = '#141420';
  ctx.fillRect(fx - 5, fy - 4, 10, 16);

  if (lit) {
    // Animated flame particles
    const flameCount = 5;
    for (let i = 0; i < flameCount; i++) {
      const phase = t * 2.4 + i * (Math.PI * 2 / flameCount);
      const flameH = 10 + 8 * Math.abs(Math.sin(phase));
      const flameX = fx + Math.sin(phase * 1.3) * 5;
      const alpha  = 0.7 + 0.3 * Math.abs(Math.sin(phase));

      // Outer flame (blue-white moonfire color)
      ctx.globalAlpha = alpha * 0.6;
      ctx.fillStyle = '#88aaff';
      ctx.shadowColor = '#8899ff'; ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(flameX - 5, fy - 4);
      ctx.quadraticCurveTo(flameX - 2, fy - 4 - flameH * 0.6, flameX, fy - 4 - flameH);
      ctx.quadraticCurveTo(flameX + 2, fy - 4 - flameH * 0.6, flameX + 5, fy - 4);
      ctx.fill();

      // Inner core (bright white)
      ctx.fillStyle = '#ddeeff';
      ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 20;
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.moveTo(flameX - 3, fy - 4);
      ctx.quadraticCurveTo(flameX, fy - 4 - flameH * 0.8, flameX + 3, fy - 4);
      ctx.fill();
    }

    // Ground glow halo
    ctx.globalAlpha = 0.12 + 0.06 * Math.sin(t * 1.8);
    ctx.fillStyle = '#8899ff';
    ctx.shadowColor = '#8899ff'; ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.ellipse(fx, fy + 2, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // Floating ember particles
    for (let i = 0; i < 3; i++) {
      const ePhase = t * 1.2 + i * 2.1;
      const ex = fx + Math.sin(ePhase) * 10;
      const ey = fy - 18 - (ePhase % 2.0) * 12;
      const ea = Math.max(0, 1 - (ePhase % 2.0) * 0.5);
      ctx.globalAlpha = ea * 0.7;
      ctx.fillStyle = '#aabbff';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

  } else {
    // Unlit — faint ember glow, mostly dark
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#333355';
    ctx.shadowColor = '#334'; ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.ellipse(fx, fy - 10, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }

  // [E] prompt when near
  if (nearPlayer) {
    const pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
    ctx.globalAlpha = pulse;
    ctx.font = '13px Cinzel,Georgia,serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c8d8ff';
    ctx.shadowColor = '#8899ff'; ctx.shadowBlur = 8;
    ctx.fillText(`[E] ${MOONFIRE_DISPLAY_NAME}`, fx, fy - 36);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}
