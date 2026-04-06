// render/npcs.js — draw NPCs, interactable objects

import { ctx, VW } from '../canvas.js';
import { CAM, P }  from '../state.js';

function drawLunaire(npc, t) {
  const nx = npc.x, ny = npc.y || 700;
  const hw = npc.w / 2;

  // ── Outer moon-aura ────────────────────────────────────────────────────
  const auraR = 55 + 8 * Math.sin(t * 1.2);
  const aura = ctx.createRadialGradient(nx, ny - npc.h * 0.5, 0, nx, ny - npc.h * 0.5, auraR);
  const auraA = 0.12 + 0.06 * Math.sin(t * 1.8);
  aura.addColorStop(0, `rgba(180,210,255,${auraA * 2.5})`);
  aura.addColorStop(0.5, `rgba(120,160,220,${auraA})`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(nx, ny - npc.h * 0.5, auraR, 0, Math.PI * 2); ctx.fill();

  // ── Flowing cloak particles ─────────────────────────────────────────────
  for (let i = 0; i < 5; i++) {
    const angle = t * 0.7 + i * (Math.PI * 2 / 5);
    const pr = 22 + 8 * Math.sin(t * 1.5 + i * 1.3);
    const px = nx + Math.cos(angle) * pr * 0.6;
    const py = ny - npc.h * 0.5 + Math.sin(angle) * pr * 0.35;
    const pa = 0.35 + 0.25 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(180,210,255,${pa})`;
    ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // ── Cloak (flowing asymmetric bottom) ─────────────────────────────────
  const sway = Math.sin(t * 0.9) * 4;
  ctx.fillStyle = '#06061a';
  ctx.shadowColor = '#aabbff'; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(nx - hw - 8 + sway, ny);
  ctx.lineTo(nx - hw + 2, ny - npc.h * 0.55);
  ctx.lineTo(nx + hw - 2, ny - npc.h * 0.55);
  ctx.lineTo(nx + hw + 8 - sway, ny);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;

  // ── Body ──────────────────────────────────────────────────────────────
  ctx.fillStyle = '#08081e';
  ctx.fillRect(nx - hw + 3, ny - npc.h, npc.w - 6, npc.h);

  // ── Hood accent ──────────────────────────────────────────────────────
  ctx.fillStyle = '#ddeeff22';
  ctx.fillRect(nx - hw + 3, ny - npc.h, npc.w - 6, npc.h * 0.28);

  // ── Head ─────────────────────────────────────────────────────────────
  ctx.fillStyle = '#08081e';
  ctx.shadowColor = '#aabbff'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(nx, ny - npc.h - 6, 10, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // ── Glowing eyes ──────────────────────────────────────────────────────
  const eyeA = 0.65 + 0.35 * Math.abs(Math.sin(t * 1.6));
  ctx.fillStyle = `rgba(200,225,255,${eyeA})`;
  ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 10;
  ctx.fillRect(nx - 5, ny - npc.h - 4, 3, 2);
  ctx.fillRect(nx + 2, ny - npc.h - 4, 3, 2);
  ctx.shadowBlur = 0;

  // ── Small moon fragment above head ────────────────────────────────────
  const moonY = ny - npc.h - 20 + 3 * Math.sin(t * 1.4);
  ctx.fillStyle = `rgba(220,235,255,${0.5 + 0.3 * Math.sin(t * 2)})`;
  ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(nx, moonY, 4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}

function drawBookseller(npc, t) {
  const nx = npc.x, ny = npc.y || 700;
  const hw = npc.w / 2;

  // ── Candle flicker (nearby) ───────────────────────────────────────────
  const candleX = nx + 22, candleY = ny - 8;
  // Flame glow
  const flameA = 0.15 + 0.1 * Math.sin(t * 7.3 + 1);
  const flameGlow = ctx.createRadialGradient(candleX, candleY - 14, 0, candleX, candleY - 14, 28);
  flameGlow.addColorStop(0, `rgba(255,180,60,${flameA * 3})`);
  flameGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = flameGlow;
  ctx.beginPath(); ctx.arc(candleX, candleY - 14, 28, 0, Math.PI * 2); ctx.fill();
  // Candle stick
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(candleX - 3, candleY - 18, 6, 18);
  // Flame
  const flameH = 8 + 3 * Math.sin(t * 9.1);
  ctx.fillStyle = `rgba(255,${160 + 40 * Math.sin(t * 11)},40,0.9)`;
  ctx.shadowColor = '#ffaa20'; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(candleX - 3, candleY - 18);
  ctx.quadraticCurveTo(candleX + 2 * Math.sin(t * 7), candleY - 18 - flameH * 0.5, candleX, candleY - 18 - flameH);
  ctx.quadraticCurveTo(candleX - 2 * Math.sin(t * 7), candleY - 18 - flameH * 0.5, candleX + 3, candleY - 18);
  ctx.fill();
  ctx.shadowBlur = 0;

  // ── Robe body ────────────────────────────────────────────────────────
  ctx.fillStyle = npc.color || '#2a1a08';
  ctx.shadowColor = '#c8a040'; ctx.shadowBlur = 5 + 3 * Math.sin(t * 5);
  ctx.fillRect(nx - hw, ny - npc.h, npc.w, npc.h);
  // Robe hood
  ctx.fillStyle = npc.accent || '#c8a040';
  ctx.fillRect(nx - hw, ny - npc.h, npc.w, npc.h * 0.28);
  ctx.shadowBlur = 0;

  // ── Head ─────────────────────────────────────────────────────────────
  ctx.fillStyle = '#c8a070';
  ctx.beginPath(); ctx.arc(nx, ny - npc.h - 5, 9, 0, Math.PI * 2); ctx.fill();

  // ── Book prop in hand ─────────────────────────────────────────────────
  ctx.fillStyle = '#3a2010';
  ctx.shadowColor = '#c8a040'; ctx.shadowBlur = 4;
  ctx.fillRect(nx - hw - 10, ny - npc.h * 0.55, 12, 16);
  ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 0.8;
  ctx.strokeRect(nx - hw - 10, ny - npc.h * 0.55, 12, 16);
  ctx.shadowBlur = 0;
}

export function drawNPCs(npcs) {
  const t = Date.now() / 1000;
  for (const npc of (npcs || [])) {
    const nx = npc.x, ny = npc.y || 700;
    if (nx + 80 < CAM.x || nx - 80 > CAM.x + VW) continue;

    if (npc.isObject) {
      ctx.fillStyle = npc.accent || '#c8a040';
      ctx.shadowColor = npc.accent || '#c8a040'; ctx.shadowBlur = 8;
      ctx.fillRect(nx - 9, ny - 12, 18, 12);
      ctx.shadowBlur = 0;
    } else if (npc.id && npc.id.includes('lunaire')) {
      drawLunaire(npc, t);
    } else if (npc.id === 'librarian') {
      drawBookseller(npc, t);
    } else {
      // Generic NPC
      ctx.fillStyle = npc.color || '#1a1a2e';
      ctx.fillRect(nx - npc.w/2, ny - npc.h, npc.w, npc.h);
      ctx.fillStyle = npc.accent || '#c8a040';
      ctx.fillRect(nx - npc.w/2 + 2, ny - npc.h, npc.w - 4, npc.h * 0.3);
    }

    const dx = Math.abs(P.x - nx);
    if (dx < 80) {
      const pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 3));
      ctx.font = 'bold 13px Cinzel,Georgia,serif'; ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255,255,255,${pulse})`;
      ctx.fillText('[E]', nx, ny - (npc.h || 44) - 8);
      ctx.font = '15px Cinzel,Georgia,serif';
      ctx.fillStyle = `rgba(255,255,255,${pulse * 0.7})`;
      ctx.fillText(npc.name, nx, ny - (npc.h || 44) - 18);
    }
  }
}
