// render/portals.js — zone transition portals

import { ctx, VW }       from '../canvas.js';
import { CAM, P, State } from '../state.js';
import { ZONES }         from '../zones/zones.js';
import { FLAGS }         from '../gameflags.js';

const DIR_ARROW = { left: '◄', right: '►', up: '▲', down: '▼' };

export function drawPortals() {
  const z   = ZONES[State.currentZoneId];
  const t   = Date.now() / 1000;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);

  for (const port of (z.portals || [])) {
    if (port.x + port.w < CAM.x || port.x > CAM.x + VW) continue;

    // Dungeon portals are completely invisible and non-interactive until the player
    // has obtained the key. No spoilers — the dungeon doesn't exist until you find the key.
    const keyLocked = port.keyRequired && !FLAGS.dungeonKeys.has(port.keyRequired);
    if (keyLocked) continue;

    // Determine locked state (boss-locked portals are visible but show a lock)
    const bossLocked = port.bossRequired && !FLAGS.bossKilled[port.bossRequired];
    const locked = bossLocked;

    const col = locked ? '#444444' : (port.color || z.acc);
    ctx.fillStyle = col + '20';
    ctx.fillRect(port.x, port.y, port.w, port.h);
    const alpha = Math.round(60 + pulse * (locked ? 20 : 80)).toString(16).padStart(2, '0');
    ctx.strokeStyle = col + alpha;
    ctx.lineWidth = locked ? 1 : 2;
    ctx.strokeRect(port.x + 1, port.y + 1, port.w - 2, port.h - 2);
    ctx.fillStyle = col + '28';
    for (let py = port.y + 8; py < port.y + port.h; py += 14)
      ctx.fillRect(port.x, py, port.w, 2);
    ctx.textAlign = 'center';

    if (locked) {
      // Lock icon
      ctx.font = `${Math.min(port.w - 4, 20)}px serif`;
      ctx.fillStyle = 'rgba(120,100,80,0.7)';
      ctx.fillText('🔒', port.x + port.w / 2, port.y + port.h / 2 + 7);
    } else {
      ctx.font = `bold ${Math.round(12 + pulse * 2)}px Cinzel,Georgia,serif`;
      ctx.fillStyle = col + 'cc';
      ctx.fillText(DIR_ARROW[port.dir] || '●', port.x + port.w / 2, port.y + port.h / 2 + 5);
      ctx.font = '16px Cinzel,Georgia,serif';
      ctx.fillStyle = col + 'aa';
      ctx.fillText(port.label, port.x + port.w / 2, port.y + port.h / 2 + 20);
    }

    if (port.interact) {
      const near = Math.abs(P.x - (port.x + port.w / 2)) < 180
                && Math.abs(P.y - (port.y + port.h / 2)) < 180;
      if (near) {
        const pp = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
        ctx.font = 'bold 14px Cinzel,Georgia,serif';
        ctx.fillStyle = locked ? `rgba(200,100,60,${pp})` : `rgba(255,255,255,${pp})`;
        ctx.fillText(locked ? '🔒' : '[E]', port.x + port.w / 2, port.y - 6);
      }
    }
  }
}
