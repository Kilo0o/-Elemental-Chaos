// render/door.js — Cathedral's big sealed door

import { ctx }        from '../canvas.js';
import { P, State }   from '../state.js';
import { ZONES }      from '../zones/zones.js';
import { FLAGS }      from '../gameflags.js';

const BOSS_ICONS = { fire: '🔥', water: '🌊', air: '🌬', plants: '🌿' };
const BOSS_NAMES = { fire: 'Guardian', water: 'Sovereign', air: 'Lord of Storms', plants: 'Mother' };

export function drawBigDoor() {
  const z = ZONES[State.currentZoneId];
  if (!z.bigDoor) return;
  const bd = z.bigDoor;
  const acc = '#c8a96e';
  const t   = Date.now() / 1000;

  // Door frame shadow
  ctx.fillStyle = '#06060e';
  ctx.fillRect(bd.x - 22, bd.y - 44, bd.w + 44, bd.h + 44);
  ctx.beginPath();
  ctx.arc(bd.x + bd.w / 2, bd.y, bd.w / 2 + 22, Math.PI, 0);
  ctx.fill();

  // Door face
  const dgrad = ctx.createLinearGradient(bd.x, bd.y, bd.x + bd.w, bd.y + bd.h);
  dgrad.addColorStop(0, '#0e0e1e'); dgrad.addColorStop(1, '#040410');
  ctx.fillStyle = dgrad;
  ctx.fillRect(bd.x, bd.y, bd.w, bd.h);

  // Center divide
  ctx.strokeStyle = acc + '40'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bd.x + bd.w / 2, bd.y);
  ctx.lineTo(bd.x + bd.w / 2, bd.y + bd.h);
  ctx.stroke();

  ctx.strokeStyle = acc + '28'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(bd.x + bd.w / 4,     bd.y + 80 + i * 100, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(bd.x + bd.w * 3 / 4, bd.y + 80 + i * 100, 22, 0, Math.PI * 2); ctx.stroke();
  }

  // ── Head slots — 4 niches on the door ─────────────────────────────────────
  const bossKeys = ['fire', 'water', 'air', 'plants'];
  const slots = [
    { x: bd.x + bd.w / 4 - 24,     y: bd.y + bd.h - 280 },
    { x: bd.x + bd.w * 3 / 4 - 24, y: bd.y + bd.h - 280 },
    { x: bd.x + bd.w / 4 - 24,     y: bd.y + bd.h - 210 },
    { x: bd.x + bd.w * 3 / 4 - 24, y: bd.y + bd.h - 210 },
  ];
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const key = bossKeys[i];
    const placed = FLAGS.bossHeadsPlaced[key];
    const killed = FLAGS.bossKilled[key];

    // Slot background
    ctx.fillStyle = placed ? '#1a0a00' : '#08081a';
    ctx.fillRect(s.x, s.y, 48, 52);
    ctx.strokeStyle = placed ? '#cc7722cc' : (killed ? acc + '88' : acc + '33');
    ctx.lineWidth = placed ? 2 : 1.5;
    ctx.strokeRect(s.x, s.y, 48, 52);

    // Icon
    ctx.font = '28px serif'; ctx.textAlign = 'center';
    if (placed) {
      // Head placed — show skull with element tint
      ctx.globalAlpha = 0.9;
      ctx.fillText('💀', s.x + 24, s.y + 32);
      ctx.globalAlpha = 1;
      ctx.font = '13px Cinzel,Georgia,serif';
      ctx.fillStyle = '#cc7722';
      ctx.fillText(BOSS_ICONS[key], s.x + 24, s.y + 46);
    } else if (killed) {
      // Boss killed but head not yet placed — glowing slot awaiting
      const glow = 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i));
      ctx.fillStyle = `rgba(200,169,110,${glow})`;
      ctx.fillText(BOSS_ICONS[key], s.x + 24, s.y + 32);
      ctx.font = '16px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(255,200,100,${glow * 0.8})`;
      ctx.fillText('Bring head', s.x + 24, s.y + 47);
    } else {
      // Not killed yet
      ctx.fillStyle = acc + '30';
      ctx.fillText('○', s.x + 24, s.y + 32);
      ctx.font = '16px Cinzel,Georgia,serif';
      ctx.fillStyle = acc + '40';
      ctx.fillText(BOSS_NAMES[key], s.x + 24, s.y + 47);
    }
  }

  // Status line
  const headCount = bossKeys.filter(k => FLAGS.bossHeadsPlaced[k]).length;
  const allPlaced = FLAGS.allHeadsPlaced;
  const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.2));
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(200,169,110,${pulse * 0.9})`;
  ctx.font = 'bold 15px Cinzel,Georgia,serif';
  ctx.fillText(
    allPlaced ? '— SEAL BROKEN — ENTER —' : `SEALED  (${headCount}/4 heads placed)`,
    bd.x + bd.w / 2, bd.y + bd.h + 22
  );

  // Proximity glow + action prompt
  const dx = Math.abs(P.x - (bd.x + bd.w / 2));
  if (dx < 220) {
    // Check if player is carrying any unplaced heads
    const hasHead = bossKeys.some(k => !FLAGS.bossHeadsPlaced[k] && FLAGS.inventory.includes(`head_${k}`));

    if (hasHead) {
      const glow2 = (1 - dx / 220) * 0.12;
      ctx.fillStyle = `rgba(200,169,110,${glow2})`;
      ctx.fillRect(bd.x - 30, bd.y - 50, bd.w + 60, bd.h + 60);
      const pp = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
      ctx.font = 'bold 14px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(255,255,255,${pp})`;
      ctx.fillText('[E] Place head on door', bd.x + bd.w / 2, bd.y - 10);
    } else if (allPlaced) {
      const glow2 = (1 - dx / 220) * 0.18;
      ctx.fillStyle = `rgba(200,120,50,${glow2})`;
      ctx.fillRect(bd.x - 30, bd.y - 50, bd.w + 60, bd.h + 60);
      const pp = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
      ctx.font = 'bold 14px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(255,255,255,${pp})`;
      ctx.fillText('[E] Enter the Chaos Realm', bd.x + bd.w / 2, bd.y - 10);
    }
  }

  // Outer frame
  ctx.strokeStyle = acc + '55'; ctx.lineWidth = 2;
  ctx.strokeRect(bd.x - 20, bd.y - 40, bd.w + 40, bd.h + 40);
  ctx.strokeStyle = acc + '22'; ctx.lineWidth = 1;
  ctx.strokeRect(bd.x - 10, bd.y - 20, bd.w + 20, bd.h + 20);
}
