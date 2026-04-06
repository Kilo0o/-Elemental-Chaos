// render/draw_puzzles.js — draw switches, gates, puzzle hints

import { ctx, VW, VH } from '../canvas.js';
import { CAM, P, State } from '../state.js';
import { ZONES } from '../zones/zones.js';
import { zoneAliveCount } from '../bosses.js';

export function drawPuzzles() {
  const z = ZONES[State.currentZoneId];
  if (!z) return;

  const t = Date.now() / 1000;
  const acc = z.acc;

  // Draw switches (levers)
  if (z.switches) {
    for (const sw of z.switches) {
      if (sw.x + sw.w < CAM.x || sw.x > CAM.x + VW) continue;

      const col = sw.activated ? '#44ff88' : acc;
      // Base
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
      // Face
      ctx.fillStyle = col + (sw.activated ? 'ff' : '88');
      ctx.fillRect(sw.x + 3, sw.y + 3, sw.w - 6, sw.h - 6);
      // Icon (small, fixed world-space size)
      ctx.font = `bold 10px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(sw.activated ? '✓' : '!', sw.x + sw.w / 2, sw.y + sw.h - 4);
      // Glow when active
      if (sw.activated) {
        ctx.shadowColor = '#44ff88'; ctx.shadowBlur = 10;
        ctx.strokeStyle = '#44ff88'; ctx.lineWidth = 1.5;
        ctx.strokeRect(sw.x, sw.y, sw.w, sw.h);
        ctx.shadowBlur = 0;
      }
      // Interact prompt when nearby
      const dx = Math.abs(P.x - (sw.x + sw.w / 2));
      if (dx < 80 && !sw.activated) {
        const pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
        ctx.font = 'bold 13px Cinzel,Georgia,serif';
        ctx.fillStyle = `rgba(255,255,255,${pulse})`;
        ctx.fillText('[E]', sw.x + sw.w / 2, sw.y - 8);
        ctx.font = '15px Cinzel,Georgia,serif';
        ctx.fillStyle = `rgba(255,255,255,${pulse * 0.7})`;
        ctx.fillText(sw.label || 'Levier', sw.x + sw.w / 2, sw.y - 18);
      }
    }
  }

  // Draw gates (sealed doors that open when switches triggered)
  if (z.gates) {
    for (const gate of z.gates) {
      if (gate.open) continue;
      if (gate.x + gate.w < CAM.x || gate.x > CAM.x + VW) continue;

      const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 2));
      // Gate body
      ctx.fillStyle = '#0a0a14';
      ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
      // Rune lines
      ctx.strokeStyle = acc + Math.round(pulse * 120).toString(16).padStart(2, '0');
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(gate.x, gate.y + gate.h * i / 4);
        ctx.lineTo(gate.x + gate.w, gate.y + gate.h * i / 4);
        ctx.stroke();
      }
      ctx.strokeRect(gate.x + 2, gate.y + 2, gate.w - 4, gate.h - 4);
      // Label — works for both requireSwitches and requiredOrder gates
      const switchList = gate.requireSwitches || gate.requiredOrder || [];
      const remaining = switchList.filter(sid => {
        const sw = z.switches?.find(s => s.id === sid);
        return sw && !sw.activated;
      }).length;
      const isOrdered = !!gate.requiredOrder;
      ctx.font = '16px Cinzel,Georgia,serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255,255,255,${pulse * 0.6})`;
      if (isOrdered) {
        ctx.fillText(`${remaining} seal${remaining > 1 ? 's' : ''} (order required)`, gate.x + gate.w / 2, gate.y + gate.h / 2 + 4);
      } else {
        ctx.fillText(`${remaining} lever${remaining > 1 ? 's' : ''}`, gate.x + gate.w / 2, gate.y + gate.h / 2 + 4);
      }
    }
  }
}

export function drawAnteroomGate() {
  const z = ZONES[State.currentZoneId];
  if (!z) return;

  // Main-zone anteroom gate (enemy kill counter)
  const gate = z.plats.find(p => p._anteroomGate);
  if (gate && gate.solid) {
    if (gate.x + gate.w >= CAM.x && gate.x <= CAM.x + VW) {
      const t = Date.now() / 1000;
      const pulse = 0.45 + 0.45 * Math.abs(Math.sin(t * 1.4));
      const acc = z.acc || '#888';
      ctx.fillStyle = '#06040e';
      ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
      ctx.strokeStyle = acc + Math.round(pulse * 160).toString(16).padStart(2,'0');
      ctx.lineWidth = 1.5;
      const rows = 4;
      for (let i = 1; i < rows; i++) {
        ctx.beginPath();
        ctx.moveTo(gate.x, gate.y + gate.h * i / rows);
        ctx.lineTo(gate.x + gate.w, gate.y + gate.h * i / rows);
        ctx.stroke();
      }
      ctx.strokeRect(gate.x + 2, gate.y + 2, gate.w - 4, gate.h - 4);
      ctx.strokeStyle = acc + Math.round(pulse * 100).toString(16).padStart(2,'0');
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gate.x + gate.w / 2, gate.y);
      ctx.lineTo(gate.x + gate.w / 2, gate.y + gate.h);
      ctx.stroke();
      ctx.font = `${Math.min(gate.w * 1.3, 30)}px serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255,255,255,${pulse * 0.5})`;
      ctx.fillText('💀', gate.x + gate.w / 2, gate.y + gate.h / 2 + 8);
      const count = zoneAliveCount;
      ctx.font = 'bold 14px Cinzel,Georgia,serif';
      ctx.textAlign = 'center';
      if (count > 0) {
        ctx.fillStyle = `rgba(255,80,40,${pulse})`;
        ctx.fillText(`${count} enem${count === 1 ? 'y' : 'ies'} remaining`, gate.x + gate.w / 2, gate.y - 22);
        ctx.font = '16px Cinzel,Georgia,serif';
        ctx.fillStyle = `rgba(255,160,100,${pulse * 0.7})`;
        ctx.fillText('Clear all to open', gate.x + gate.w / 2, gate.y - 10);
      } else {
        ctx.fillStyle = `rgba(100,255,120,${pulse})`;
        ctx.fillText('All enemies slain', gate.x + gate.w / 2, gate.y - 10);
      }
    }
  }

  // Dungeon boss lock is a coordinate clamp in physics — nothing to render here
}

export function drawBossGate() {
  const z = ZONES[State.currentZoneId];
  if (!z) return;
  const gate = z.plats.find(p => p._bossGate);
  if (!gate || !gate.solid) return;
  if (gate.x + gate.w < CAM.x || gate.x > CAM.x + VW) return;

  const t = Date.now() / 1000;
  const pulse = 0.45 + 0.45 * Math.abs(Math.sin(t * 1.4));
  const acc = z.acc || '#888';

  // Gate fill
  ctx.fillStyle = '#06040e';
  ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
  // Rune grid
  ctx.strokeStyle = acc + Math.round(pulse * 160).toString(16).padStart(2,'0');
  ctx.lineWidth = 1.5;
  const rows = 4;
  for (let i = 1; i < rows; i++) {
    ctx.beginPath();
    ctx.moveTo(gate.x, gate.y + gate.h * i / rows);
    ctx.lineTo(gate.x + gate.w, gate.y + gate.h * i / rows);
    ctx.stroke();
  }
  ctx.strokeRect(gate.x + 2, gate.y + 2, gate.w - 4, gate.h - 4);
  // Skull icon
  ctx.font = `${Math.min(gate.w * 1.3, 30)}px serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,255,255,${pulse * 0.5})`;
  ctx.fillText('💀', gate.x + gate.w / 2, gate.y + gate.h / 2 + 8);
  // Kill counter — always visible above the gate
  const count = zoneAliveCount;
  ctx.font = 'bold 14px Cinzel,Georgia,serif';
  ctx.textAlign = 'center';
  if (count > 0) {
    ctx.fillStyle = `rgba(255,80,40,${pulse})`;
    ctx.fillText(`${count} enem${count === 1 ? 'y' : 'ies'} remaining`, gate.x + gate.w / 2, gate.y - 22);
    ctx.font = '16px Cinzel,Georgia,serif';
    ctx.fillStyle = `rgba(255,160,100,${pulse * 0.7})`;
    ctx.fillText('Clear all to open', gate.x + gate.w / 2, gate.y - 10);
  } else {
    ctx.fillStyle = `rgba(100,255,120,${pulse})`;
    ctx.fillText('All enemies slain', gate.x + gate.w / 2, gate.y - 10);
  }
}
