// render/boss.js — boss body rendering + boss HP bar

import { ctx, CW, CH, DPR } from '../canvas.js';
import { CAM, State }  from '../state.js';

export function drawBoss(boss) {
  // Keep rendering if dead but post-death dialogue is still showing
  const deadButTalking = boss && boss.dead && State.dialogue;
  if (!boss || (boss.dead && !deadButTalking)) return;
  const t = Date.now() / 1000;
  ctx.save();

  // Fade boss out slowly once dialogue is gone
  if (boss.dead) {
    ctx.globalAlpha = 0.55 + 0.15 * Math.abs(Math.sin(t * 1.2));
  }

  if (boss.state === 'intro') {
    const shake = Math.sin(t * 18) * 4 * (boss.introTimer / 180);
    ctx.translate(shake, 0);
  }

  // Dispatch to per-boss renderer
  switch (boss.id) {
    case 'boss_fire':         _drawFireBoss(boss, t); break;
    case 'boss_water':        _drawWaterBoss(boss, t); break;
    case 'boss_air':          _drawAirBoss(boss, t); break;
    case 'boss_plants':       _drawPlantsBoss(boss, t); break;
    case 'boss_chaos':        _drawChaosBoss(boss, t); break;
    case 'boss_corrupt':      _drawCorruptBoss(boss, t); break;
    case 'boss_lunaire':
    case 'boss_lunaire_true': _drawLunaireBoss(boss, t); break;
    case 'boss_serpent':      _drawSerpentBoss(boss, t); break;
    case 'boss_golem':        _drawGolemBoss(boss, t); break;
    case 'boss_dragon':       _drawDragonBoss(boss, t); break;
    default:                  _drawGenericBoss(boss, t); break;
  }

  if (boss.state === 'dead') {
    // White flash overlay on top of the boss sprite
    ctx.globalAlpha = deadButTalking ? 0.25 : 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(boss.x - boss.w/2, boss.y - boss.h, boss.w, boss.h);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function _glowEyes(boss, t, ex1, ey, ex2, ew=10, eh=6) {
  const g = 0.7 + 0.3 * Math.abs(Math.sin(t * 3));
  ctx.fillStyle = boss.acc; ctx.shadowColor = boss.acc; ctx.shadowBlur = 18 * g;
  ctx.fillRect(ex1, ey, ew, eh);
  ctx.fillRect(ex2, ey, ew, eh);
  ctx.shadowBlur = 0;
}

function _auraRect(boss, t, pad=12) {
  const a = 0.12 + 0.08 * Math.abs(Math.sin(t * 1.8));
  ctx.fillStyle = boss.acc + Math.round(a * 255).toString(16).padStart(2, '0');
  ctx.fillRect(boss.x - boss.w/2 - pad, boss.y - boss.h - pad, boss.w + pad*2, boss.h + pad*2);
}

// ── Fire Boss — towering molten knight, living armor, crown of fire ──────────
function _drawFireBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;

  // Ground lava pool
  const poolGrad = ctx.createRadialGradient(bx, by, 0, bx, by, bw * 1.2);
  poolGrad.addColorStop(0, `rgba(255,100,0,${0.35 + 0.15*Math.abs(Math.sin(t*1.8))})`);
  poolGrad.addColorStop(0.5, `rgba(180,40,0,0.18)`);
  poolGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = poolGrad;
  ctx.beginPath(); ctx.ellipse(bx, by, bw * 1.2, 18, 0, 0, Math.PI * 2); ctx.fill();

  // Pulsing heat aura
  const auraA = 0.08 + 0.05 * Math.abs(Math.sin(t * 2.2));
  ctx.fillStyle = `rgba(255,60,0,${auraA})`;
  ctx.fillRect(bx - bw/2 - 22, by - bh - 22, bw + 44, bh + 22);

  // Shoulder pauldrons — wide spiked
  ctx.fillStyle = p2 ? '#2a0800' : '#1a0500';
  ctx.shadowColor = '#ff4400'; ctx.shadowBlur = p2 ? 18 : 8;
  ctx.beginPath(); ctx.moveTo(bx - bw/2 - 18, by - bh*0.25); ctx.lineTo(bx - bw/2 - 28, by - bh*0.5); ctx.lineTo(bx - bw/2 + 4, by - bh*0.65); ctx.lineTo(bx - bw/2 + 4, by - bh*0.2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx + bw/2 + 18, by - bh*0.25); ctx.lineTo(bx + bw/2 + 28, by - bh*0.5); ctx.lineTo(bx + bw/2 - 4, by - bh*0.65); ctx.lineTo(bx + bw/2 - 4, by - bh*0.2); ctx.closePath(); ctx.fill();
  // Shoulder spikes
  for (let s = 0; s < 3; s++) {
    ctx.beginPath(); ctx.moveTo(bx - bw/2 - 20 + s*6, by - bh*0.45); ctx.lineTo(bx - bw/2 - 18 + s*6, by - bh*0.62); ctx.lineTo(bx - bw/2 - 14 + s*6, by - bh*0.45); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + bw/2 + 14 - s*6, by - bh*0.45); ctx.lineTo(bx + bw/2 + 12 - s*6, by - bh*0.62); ctx.lineTo(bx + bw/2 + 8 - s*6, by - bh*0.45); ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Main armored body
  ctx.fillStyle = p2 ? '#1a0500' : '#0d0200';
  ctx.fillRect(bx - bw/2 + 2, by - bh, bw - 4, bh);

  // Lava crack network — glowing veins through the armor
  ctx.strokeStyle = p2 ? '#ff8800' : '#ff4400'; ctx.lineWidth = p2 ? 3 : 2;
  ctx.shadowColor = p2 ? '#ff8800' : '#ff4400'; ctx.shadowBlur = p2 ? 22 : 12;
  ctx.beginPath();
  ctx.moveTo(bx, by - bh + 10);
  ctx.lineTo(bx - 10, by - bh*0.7);
  ctx.lineTo(bx + 8, by - bh*0.5);
  ctx.lineTo(bx - 6, by - bh*0.3);
  ctx.lineTo(bx + 4, by - bh*0.05);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 8, by - bh*0.7);
  ctx.lineTo(bx + 18, by - bh*0.55);
  ctx.moveTo(bx - 10, by - bh*0.5);
  ctx.lineTo(bx - 20, by - bh*0.38);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Helmet visor plate
  ctx.fillStyle = '#0f0300';
  ctx.fillRect(bx - bw*0.3, by - bh + 2, bw*0.6, bh*0.28);

  // Flame crown — animated tongues of fire
  const flameCount = p2 ? 9 : 6;
  for (let i = 0; i < flameCount; i++) {
    const fx = bx - bw*0.4 + (bw*0.8 / (flameCount - 1)) * i;
    const fh = (22 + 16 * Math.abs(Math.sin(t * 3.5 + i * 1.1))) * (p2 ? 1.4 : 1);
    const fw = 5 + 3 * Math.abs(Math.sin(t * 2 + i));
    ctx.fillStyle = i % 2 === 0 ? '#ff5500' : '#ffaa00';
    ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(fx - fw, by - bh);
    ctx.quadraticCurveTo(fx - fw * 0.3, by - bh - fh * 0.6, fx, by - bh - fh);
    ctx.quadraticCurveTo(fx + fw * 0.3, by - bh - fh * 0.6, fx + fw, by - bh);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Inner eyes — burning slits beneath visor
  const eyeG = 0.8 + 0.2 * Math.abs(Math.sin(t * 4));
  ctx.fillStyle = `rgba(255,180,0,${eyeG})`;
  ctx.shadowColor = '#ff8800'; ctx.shadowBlur = 20 * eyeG;
  ctx.fillRect(bx - bw*0.22, by - bh*0.82, bw*0.14, 5);
  ctx.fillRect(bx + bw*0.08, by - bh*0.82, bw*0.14, 5);
  ctx.shadowBlur = 0;

  // Phase 2: magma eruptions at base
  if (p2) {
    for (let e = 0; e < 3; e++) {
      const ex = bx - bw*0.5 + e * bw*0.5;
      const eh = 12 + 8 * Math.abs(Math.sin(t * 4 + e * 2.1));
      ctx.fillStyle = '#ff6600'; ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(ex - 6, by); ctx.lineTo(ex, by - eh); ctx.lineTo(ex + 6, by); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

// ── Water Boss — deep sea leviathan, crushing pressure, bioluminescent ───────
function _drawWaterBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const wave = Math.sin(t * 1.6) * 5;
  const wave2 = Math.sin(t * 2.3 + 1.2) * 4;

  // Deep water pressure aura
  const auraG = ctx.createRadialGradient(bx, by - bh*0.5, 0, bx, by - bh*0.5, bw * 1.4);
  auraG.addColorStop(0, `rgba(0,40,140,${0.25 + 0.1*Math.abs(Math.sin(t*1.4))})`);
  auraG.addColorStop(0.6, `rgba(0,20,80,0.12)`);
  auraG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraG;
  ctx.beginPath(); ctx.ellipse(bx, by - bh*0.5, bw*1.4, bh*0.85, 0, 0, Math.PI*2); ctx.fill();

  // Writhing tentacles from the base — 5 thick ones
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const tx = bx - bw*0.6 + i * bw * 0.3;
    const sway = Math.sin(t * 1.8 + i * 1.4) * 22;
    const sway2 = Math.sin(t * 2.2 + i * 1.1) * 14;
    const tentA = 0.55 + 0.3 * Math.abs(Math.sin(t * 1.5 + i));
    ctx.strokeStyle = p2 ? `rgba(0,60,180,${tentA})` : `rgba(0,40,120,${tentA})`;
    ctx.lineWidth = 10 - i * 0.8;
    ctx.shadowColor = '#1166ee'; ctx.shadowBlur = p2 ? 10 : 5;
    ctx.beginPath();
    ctx.moveTo(tx, by);
    ctx.quadraticCurveTo(tx + sway, by + 20, tx + sway2, by + 45);
    ctx.stroke();
    // Sucker dots on tentacle
    ctx.fillStyle = `rgba(30,100,220,${tentA * 0.6})`;
    ctx.beginPath(); ctx.arc(tx + sway * 0.5, by + 12, 3, 0, Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Side arms reaching out
  for (let side = -1; side <= 1; side += 2) {
    const ax = bx + side * bw * 0.42;
    const armSway = Math.sin(t * 1.3 + side) * 16;
    ctx.strokeStyle = p2 ? '#003399' : '#002266';
    ctx.lineWidth = 14; ctx.shadowColor = '#1166ee'; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(ax, by - bh * 0.45);
    ctx.quadraticCurveTo(ax + side * 35, by - bh * 0.3 + armSway, ax + side * 50, by - bh * 0.08);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Claw tips
    ctx.fillStyle = '#0044aa'; ctx.shadowColor = '#1166ee'; ctx.shadowBlur = 6;
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.moveTo(ax + side * 50, by - bh*0.08);
      ctx.lineTo(ax + side * (58 + c*6), by - bh*0.08 - 8 + c*4);
      ctx.lineTo(ax + side * (54 + c*6), by - bh*0.08 + 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  // Body — tall fluid mass
  ctx.fillStyle = p2 ? '#000c1e' : '#000820';
  ctx.beginPath();
  ctx.moveTo(bx - bw/2 - 8 + wave, by);
  ctx.quadraticCurveTo(bx - bw*0.6, by - bh*0.3, bx - bw/2, by - bh);
  ctx.lineTo(bx + bw/2, by - bh);
  ctx.quadraticCurveTo(bx + bw*0.6, by - bh*0.3, bx + bw/2 + 8 - wave, by);
  ctx.closePath(); ctx.fill();

  // Bioluminescent veins pulsing through body
  const veinA = 0.3 + 0.2 * Math.abs(Math.sin(t * 2.5));
  ctx.strokeStyle = `rgba(0,180,255,${veinA})`; ctx.lineWidth = 1.5;
  ctx.shadowColor = '#00aaff'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(bx - bw*0.2, by - bh); ctx.lineTo(bx - bw*0.1, by - bh*0.6); ctx.lineTo(bx - bw*0.25, by - bh*0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx + bw*0.15, by - bh); ctx.lineTo(bx + bw*0.05, by - bh*0.55); ctx.lineTo(bx + bw*0.2, by - bh*0.25); ctx.stroke();
  ctx.shadowBlur = 0;

  // Crown of water spikes — sharp crystalline
  ctx.fillStyle = '#1155cc'; ctx.shadowColor = '#1166ee'; ctx.shadowBlur = 16;
  for (let i = 0; i < 7; i++) {
    const cx = bx - bw*0.45 + i * bw*0.15;
    const ch = (14 + 12 * Math.abs(Math.sin(t * 2.2 + i * 0.9))) * (p2 ? 1.5 : 1);
    ctx.beginPath();
    ctx.moveTo(cx - 4, by - bh);
    ctx.lineTo(cx, by - bh - ch);
    ctx.lineTo(cx + 4, by - bh);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Eyes — wide-set deep-sea predator glow
  const eg = 0.7 + 0.3 * Math.abs(Math.sin(t * 3.5));
  ctx.fillStyle = `rgba(0,220,255,${eg})`; ctx.shadowColor = '#00ccff'; ctx.shadowBlur = 22 * eg;
  ctx.fillRect(bx - bw*0.3, by - bh*0.72, bw*0.14, 5 + wave2*0.4);
  ctx.fillRect(bx + bw*0.16, by - bh*0.72, bw*0.14, 5 - wave2*0.4);
  // Inner pupil slit
  ctx.fillStyle = '#000820';
  ctx.fillRect(bx - bw*0.23, by - bh*0.72 + 1, 3, 3);
  ctx.fillRect(bx + bw*0.22, by - bh*0.72 + 1, 3, 3);
  ctx.shadowBlur = 0;
}

// ── Air Boss — colossal storm spirit, crackling, semi-visible form ───────────
function _drawAirBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const hover = Math.sin(t * 2.1) * 7;
  const flicker = 0.7 + 0.3 * Math.abs(Math.sin(t * 8.5));

  ctx.save(); ctx.translate(0, hover);

  // Massive storm cloud corona
  const cloudG = ctx.createRadialGradient(bx, by - bh*0.5, 0, bx, by - bh*0.5, bw * 2);
  cloudG.addColorStop(0, `rgba(80,130,200,${0.18 + 0.08*Math.abs(Math.sin(t*1.3))})`);
  cloudG.addColorStop(0.4, `rgba(40,80,160,0.10)`);
  cloudG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cloudG;
  ctx.beginPath(); ctx.ellipse(bx, by - bh*0.5, bw * 2, bh * 0.9, 0, 0, Math.PI*2); ctx.fill();

  // Vast wings — semi-transparent storm-cloud texture
  const wingSpan = p2 ? bw * 1.8 : bw * 1.35;
  const wingA = 0.6 + 0.15 * Math.abs(Math.sin(t * 1.4));
  // Left wing
  ctx.fillStyle = `rgba(8,18,36,${wingA})`;
  ctx.beginPath();
  ctx.moveTo(bx - bw*0.4, by - bh * 0.7);
  ctx.quadraticCurveTo(bx - wingSpan * 0.7, by - bh * 0.55, bx - wingSpan, by - bh * 0.1);
  ctx.quadraticCurveTo(bx - wingSpan * 0.6, by, bx - bw*0.4, by - bh * 0.15);
  ctx.fill();
  // Right wing
  ctx.beginPath();
  ctx.moveTo(bx + bw*0.4, by - bh * 0.7);
  ctx.quadraticCurveTo(bx + wingSpan * 0.7, by - bh * 0.55, bx + wingSpan, by - bh * 0.1);
  ctx.quadraticCurveTo(bx + wingSpan * 0.6, by, bx + bw*0.4, by - bh * 0.15);
  ctx.fill();

  // Lightning veins across wings
  ctx.strokeStyle = `rgba(100,180,255,${0.5 + 0.3*Math.abs(Math.sin(t*6))})`;
  ctx.lineWidth = 1.5; ctx.shadowColor = boss.acc; ctx.shadowBlur = 8;
  const leftVeins = [[bx - bw*0.4, by - bh*0.6, bx - wingSpan*0.5, by - bh*0.35, bx - wingSpan*0.85, by - bh*0.06],
                     [bx - bw*0.5, by - bh*0.5, bx - wingSpan*0.4, by - bh*0.2]];
  const rightVeins = [[bx + bw*0.4, by - bh*0.6, bx + wingSpan*0.5, by - bh*0.35, bx + wingSpan*0.85, by - bh*0.06],
                      [bx + bw*0.5, by - bh*0.5, bx + wingSpan*0.4, by - bh*0.2]];
  for (const v of [...leftVeins, ...rightVeins]) {
    ctx.beginPath(); ctx.moveTo(v[0], v[1]);
    for (let i = 2; i < v.length; i += 2) ctx.lineTo(v[i], v[i+1]);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Body — translucent storm-form
  ctx.globalAlpha = flicker;
  ctx.fillStyle = '#040e1c';
  ctx.fillRect(bx - bw*0.38, by - bh, bw * 0.76, bh);
  ctx.globalAlpha = 1;

  // Crackling lightning discharge around body (phase 2: intense)
  const boltCount = p2 ? 6 : 3;
  ctx.lineWidth = 1;
  for (let i = 0; i < boltCount; i++) {
    const boltSeed = Math.floor(t * 12 + i * 7) % 100;
    const bx2 = bx - bw*0.3 + (boltSeed % 60) / 100 * bw*0.6;
    const startY = by - bh * 0.9;
    ctx.strokeStyle = `rgba(150,210,255,${0.4 + 0.4*(boltSeed%3)/3})`;
    ctx.shadowColor = '#88ccff'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.moveTo(bx2, startY);
    ctx.lineTo(bx2 + ((boltSeed%20) - 10), startY + bh*0.3);
    ctx.lineTo(bx2 + ((boltSeed%16) - 8), startY + bh*0.6);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Storm crown — swirling energy orb
  ctx.fillStyle = boss.acc; ctx.shadowColor = boss.acc; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(bx, by - bh - 14, 14, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // Inner core
  ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(bx, by - bh - 14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Eyes — two sharp diagonal lightning slashes
  const eg = 0.8 + 0.2 * Math.abs(Math.sin(t * 5));
  ctx.strokeStyle = `rgba(200,240,255,${eg})`; ctx.lineWidth = 3;
  ctx.shadowColor = '#aaddff'; ctx.shadowBlur = 18 * eg;
  ctx.beginPath(); ctx.moveTo(bx - bw*0.22, by - bh*0.69); ctx.lineTo(bx - bw*0.08, by - bh*0.63); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx + bw*0.08, by - bh*0.69); ctx.lineTo(bx + bw*0.22, by - bh*0.63); ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();
}

// ── Plants Boss — ancient tree-titan, blooms and rots, wood and void ─────────
function _drawPlantsBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const sway = Math.sin(t * 0.8) * 3;

  // Root web spreading from feet
  ctx.strokeStyle = p2 ? '#1a3a08' : '#0f2405'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.shadowColor = '#33cc55'; ctx.shadowBlur = p2 ? 8 : 4;
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI + Math.PI*0.05;
    const len = 30 + 20 * Math.abs(Math.sin(t * 1.2 + i * 1.1));
    const mid = Math.sin(t * 1.5 + i * 0.9) * 12;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + Math.cos(angle) * len * 0.5 + mid, by + Math.sin(angle) * 20, bx + Math.cos(angle) * len, by + 8);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Massive vine arms
  ctx.lineCap = 'round';
  const armWave = Math.sin(t * 1.4) * 20;
  const armWave2 = Math.sin(t * 1.8 + 1) * 14;
  ctx.strokeStyle = p2 ? '#1e4a0a' : '#142e06'; ctx.lineWidth = 16;
  ctx.shadowColor = '#2a6010'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.moveTo(bx - bw*0.42, by - bh*0.6); ctx.quadraticCurveTo(bx - bw*1.0, by - bh*0.35 + armWave, bx - bw*0.85, by - bh*0.05); ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(bx - bw*0.85, by - bh*0.05); ctx.quadraticCurveTo(bx - bw*1.1, by - bh*0.08 + armWave2, bx - bw*0.95, by - bh*0.25); ctx.stroke();
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(bx + bw*0.42, by - bh*0.6); ctx.quadraticCurveTo(bx + bw*1.0, by - bh*0.35 - armWave, bx + bw*0.85, by - bh*0.05); ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(bx + bw*0.85, by - bh*0.05); ctx.quadraticCurveTo(bx + bw*1.1, by - bh*0.08 - armWave2, bx + bw*0.95, by - bh*0.25); ctx.stroke();
  ctx.shadowBlur = 0;

  // Thorn spines
  ctx.fillStyle = p2 ? '#2a6a15' : '#1a4a0e';
  for (let i = 0; i < 5; i++) {
    const tx = bx - bw*0.7 + i * bw*0.1;
    const ty = by - bh*0.15 + Math.sin(t + i) * 10;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 4, ty - 10); ctx.lineTo(tx + 4, ty); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + bw*0.3 + i * bw*0.1, ty); ctx.lineTo(bx + bw*0.26 + i*bw*0.1, ty - 10); ctx.lineTo(bx + bw*0.34 + i*bw*0.1, ty); ctx.fill();
  }

  // Main body — bark-textured trunk
  ctx.fillStyle = p2 ? '#0a1f05' : '#071405';
  ctx.beginPath();
  ctx.moveTo(bx - bw*0.48 + sway*0.3, by);
  ctx.lineTo(bx - bw*0.44, by - bh*0.6);
  ctx.quadraticCurveTo(bx - bw*0.3, by - bh, bx, by - bh);
  ctx.quadraticCurveTo(bx + bw*0.3, by - bh, bx + bw*0.44, by - bh*0.6);
  ctx.lineTo(bx + bw*0.48 - sway*0.3, by);
  ctx.closePath(); ctx.fill();

  // Bark texture lines
  ctx.strokeStyle = '#1a3a08'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const ly = by - bh*(0.15 + i*0.2);
    ctx.beginPath(); ctx.moveTo(bx - bw*0.35, ly); ctx.quadraticCurveTo(bx, ly + 8, bx + bw*0.35, ly - 4); ctx.stroke();
  }

  // Blooming flowers on body
  const flowerColors = p2 ? ['#cc2266', '#441122', '#882244'] : ['#cc44aa', '#ff66cc', '#884466'];
  for (let i = 0; i < (p2 ? 8 : 5); i++) {
    const fx = bx - bw*0.35 + (i % 4) * bw*0.22 + Math.sin(i) * 8;
    const fy = by - bh*(0.15 + Math.floor(i/4)*0.4 + Math.sin(i*1.3)*0.1);
    const fr = 4 + 2 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.shadowColor = flowerColors[0]; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ffeecc';
    ctx.beginPath(); ctx.arc(fx, fy, fr * 0.35, 0, Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Eyes — amber deep in the trunk
  const eyeG = 0.7 + 0.3 * Math.abs(Math.sin(t * 2.2));
  ctx.fillStyle = `rgba(120,220,40,${eyeG})`; ctx.shadowColor = '#66ff22'; ctx.shadowBlur = 16 * eyeG;
  ctx.beginPath(); ctx.ellipse(bx - bw*0.14, by - bh*0.52, 6, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bx + bw*0.14, by - bh*0.52, 6, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
}

// ── Chaos Boss — fragmented being, geometry wrong ────────────────────────────
// ── Chosen of Chaos — corrupted mirror of the player, same silhouette ────────
function _drawChaosBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p = boss.phase;
  const facing = boss.facing || 1;

  // Scale factors: boss is ~4x player height, keep proportions identical
  const sc = bh / 44; // player h=44

  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(facing, 1);

  // Void aura — seeps from body
  const auraA = 0.12 + 0.07 * Math.abs(Math.sin(t * 1.8));
  const auraG = ctx.createRadialGradient(0, -bh * 0.5, 0, 0, -bh * 0.5, bw * 1.3);
  auraG.addColorStop(0, `rgba(120,0,220,${auraA * 2.5})`);
  auraG.addColorStop(0.5, `rgba(60,0,140,${auraA})`);
  auraG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraG;
  ctx.beginPath(); ctx.arc(0, -bh * 0.5, bw * 1.3, 0, Math.PI * 2); ctx.fill();

  // Phase 3: unstable flicker
  if (p >= 3) ctx.globalAlpha = Math.floor(t * 9) % 2 === 0 ? 0.82 : 1;

  // Animated legs — same shape as player
  const moving = Math.abs(boss.vx || 0) > 0.5;
  const legSwing = moving ? Math.sin(t * 10) * 9 : 0;
  const legW = Math.round(sc * 3), legH = Math.round(sc * 10);
  ctx.fillStyle = '#0a0018';
  // Left leg
  ctx.beginPath(); ctx.moveTo(-legW * 1.8, 0); ctx.lineTo(-legW * 1.8 + legSwing * 0.4, -legH); ctx.lineTo(-legW * 0.7 + legSwing * 0.4, -legH); ctx.lineTo(-legW * 0.7, 0); ctx.fill();
  // Right leg
  ctx.beginPath(); ctx.moveTo(legW * 0.7, 0); ctx.lineTo(legW * 0.7 - legSwing * 0.4, -legH); ctx.lineTo(legW * 1.8 - legSwing * 0.4, -legH); ctx.lineTo(legW * 1.8, 0); ctx.fill();

  // Cloak — exact same trapezoid as player, void-dark
  const cloakSway = moving ? Math.sin(t * 9) * 4 : Math.sin(t * 1.4) * 2;
  ctx.fillStyle = '#06000f';
  ctx.shadowColor = '#6600cc'; ctx.shadowBlur = p >= 2 ? 16 : 8;
  ctx.beginPath();
  ctx.moveTo(-bw / 2 - 7 + cloakSway, 0);
  ctx.lineTo(-bw / 2 - 2, -bh * 0.42);
  ctx.lineTo( bw / 2 + 2, -bh * 0.42);
  ctx.lineTo( bw / 2 + 7 - cloakSway, 0);
  ctx.quadraticCurveTo(bw / 2 + 2, -4 * sc, 0, -2 * sc);
  ctx.quadraticCurveTo(-bw / 2 - 2, -4 * sc, -bw / 2 - 7 + cloakSway, 0);
  ctx.fill(); ctx.shadowBlur = 0;

  // Cloak inner fold
  ctx.fillStyle = '#03000a';
  ctx.beginPath();
  ctx.moveTo(-4 + cloakSway * 0.3, 0); ctx.lineTo(-3, -bh * 0.38);
  ctx.lineTo(3, -bh * 0.38); ctx.lineTo(4 - cloakSway * 0.3, 0); ctx.fill();

  // Void cracks spreading through cloak (chaos corruption)
  ctx.strokeStyle = boss.acc + (p >= 2 ? 'cc' : '66'); ctx.lineWidth = sc * 1.2;
  ctx.shadowColor = boss.acc; ctx.shadowBlur = p >= 2 ? 14 : 6;
  ctx.beginPath(); ctx.moveTo(-bw * 0.28, -bh * 0.05); ctx.lineTo(-bw * 0.1, -bh * 0.25); ctx.lineTo(-bw * 0.22, -bh * 0.38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bw * 0.18, -bh * 0.1); ctx.lineTo(bw * 0.08, -bh * 0.28); ctx.lineTo(bw * 0.2, -bh * 0.35); ctx.stroke();
  ctx.shadowBlur = 0;

  // Body — same rect as player
  ctx.fillStyle = '#0c0018';
  ctx.fillRect(-bw / 2, -bh, bw, bh * 0.55);

  // Chest detail — chaos rune stripe instead of zone accent
  ctx.fillStyle = boss.acc + '44';
  ctx.fillRect(-bw / 2 + sc * 4, -bh + sc * 8, bw - sc * 8, sc * 3);

  // Hood body — same as player
  ctx.fillStyle = '#0a0018';
  ctx.shadowColor = '#6600cc'; ctx.shadowBlur = 8;
  ctx.fillRect(-bw / 2 + sc * 2, -bh - sc * 2, bw - sc * 4, sc * 14);
  // Hood peak
  ctx.beginPath();
  ctx.moveTo(-bw / 2 + sc * 3, -bh - sc * 2);
  ctx.lineTo(sc * 3, -bh - sc * 18);
  ctx.lineTo(bw / 2 - sc * 3, -bh - sc * 2);
  ctx.fill(); ctx.shadowBlur = 0;
  // Hood underside shadow
  ctx.fillStyle = '#020008';
  ctx.fillRect(-bw / 2 + sc * 4, -bh + sc * 2, bw - sc * 8, sc * 6);

  // Eye — same position as player, but three eyes (chaos corruption)
  const eyeG = 0.75 + 0.25 * Math.abs(Math.sin(t * 3.2));
  ctx.fillStyle = boss.acc; ctx.shadowColor = boss.acc; ctx.shadowBlur = 14 * eyeG;
  // Main eye (same as player: right side, near top of hood)
  ctx.fillRect(sc * 2, -bh + sc * 5, sc * 8, sc * 3);
  // Phase 2+: second eye bleeds through hood
  if (p >= 2) {
    ctx.fillRect(-sc * 14, -bh + sc * 5, sc * 6, sc * 2);
  }
  // Phase 3: third eye opens on forehead
  if (p >= 3) {
    ctx.beginPath(); ctx.ellipse(0, -bh - sc * 6, sc * 5, sc * 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Weapon — a corrupted copy of the player sword, crackling with void
  const wx = bw / 2 + sc * 2;
  const wy = -bh * 0.72;
  ctx.fillStyle = '#1a0030';
  ctx.fillRect(wx, wy, sc * 3, sc * 54);
  // Void glow on blade
  ctx.fillStyle = boss.acc; ctx.shadowColor = boss.acc; ctx.shadowBlur = 10 + p * 4;
  ctx.fillRect(wx, wy, sc * 3, sc * 54);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#220044'; ctx.fillRect(wx - sc, wy - sc * 4, sc * 5, sc * 7);
  ctx.fillStyle = '#441166'; ctx.fillRect(wx - sc * 5, wy + sc * 9, sc * 13, sc * 3);

  // Phase 2+: orbiting void shards (player has none of these)
  if (p >= 2) {
    const shards = p >= 3 ? 6 : 4;
    for (let i = 0; i < shards; i++) {
      const ang = (i / shards) * Math.PI * 2 + t * (p >= 3 ? 2.5 : 1.5);
      const r = bw * 0.75;
      ctx.fillStyle = boss.acc; ctx.shadowColor = boss.acc; ctx.shadowBlur = 8;
      ctx.fillRect(Math.cos(ang) * r - 4, -bh * 0.5 + Math.sin(ang) * r * 0.4 - 4, 8, 8);
      ctx.shadowBlur = 0;
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

// ── God of Chaos — biblically accurate angel (Ophanim / Seraph) ──────────────
function _drawCorruptBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p = boss.phase;
  const cx = bx, cy = by - bh * 0.5; // centre of the being

  // ── Outer divine radiance — overwhelming brightness ───────────────────────
  const radR = bw * (1.8 + 0.4 * Math.abs(Math.sin(t * 0.7)));
  const radG = ctx.createRadialGradient(cx, cy, 0, cx, cy, radR);
  const radA = 0.15 + 0.08 * p * Math.abs(Math.sin(t * 1.1));
  radG.addColorStop(0, `rgba(255,200,80,${radA * 3})`);
  radG.addColorStop(0.3, `rgba(255,120,20,${radA * 1.5})`);
  radG.addColorStop(0.7, `rgba(200,40,0,${radA * 0.6})`);
  radG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radG;
  ctx.beginPath(); ctx.arc(cx, cy, radR, 0, Math.PI * 2); ctx.fill();

  // ── Six wings — three pairs, each different angle ─────────────────────────
  const wingPairs = [
    { rotBase: 0,           span: bw * 1.6, spread: 0.55 },  // middle pair
    { rotBase: Math.PI * 0.32, span: bw * 1.3, spread: 0.4 },  // upper pair
    { rotBase: -Math.PI * 0.32, span: bw * 1.3, spread: 0.4 }, // lower pair
  ];
  for (const [wi, wp] of wingPairs.entries()) {
    const wflap = Math.sin(t * 1.8 + wi * 1.1) * 0.18;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(wp.rotBase * side + wflap * side);
      const wc = wi === 0
        ? `rgba(255,200,100,${0.55 + 0.15 * Math.abs(Math.sin(t * 2 + wi))})`
        : `rgba(255,140,40,${0.35 + 0.1 * Math.abs(Math.sin(t * 2 + wi))})`;
      ctx.fillStyle = wc;
      ctx.shadowColor = '#ffaa44'; ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * wp.span * 0.5, -bh * wp.spread * 0.8, side * wp.span, -bh * wp.spread * 0.2);
      ctx.quadraticCurveTo(side * wp.span * 0.7, bh * 0.05, 0, 0);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Wing feather veins
      ctx.strokeStyle = `rgba(255,255,200,0.25)`; ctx.lineWidth = 1;
      for (let f = 1; f < 5; f++) {
        const frac = f / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * wp.span * frac, -bh * wp.spread * (0.2 + frac * 0.6));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ── Ophanim wheels — concentric rings covered in eyes ────────────────────
  const wheelCount = p >= 3 ? 3 : p >= 2 ? 2 : 1;
  for (let w = 0; w < wheelCount; w++) {
    const wRot = t * (0.6 + w * 0.4) * (w % 2 === 0 ? 1 : -1);
    const wR = bw * (0.55 + w * 0.3);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wRot);

    // Wheel rim
    ctx.strokeStyle = `rgba(255,180,60,${0.7 - w * 0.15})`; ctx.lineWidth = 4 - w;
    ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(0, 0, wR, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;

    // Spokes
    ctx.strokeStyle = `rgba(255,160,40,0.35)`; ctx.lineWidth = 1.5;
    for (let s = 0; s < 8; s++) {
      const sa = (s / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * wR, Math.sin(sa) * wR); ctx.stroke();
    }

    // Eyes around rim — the terrifying part
    const eyeCount = 8 + w * 4;
    for (let e = 0; e < eyeCount; e++) {
      const ea = (e / eyeCount) * Math.PI * 2;
      const ex = Math.cos(ea) * wR, ey = Math.sin(ea) * wR;
      const blinkSpeed = 2.5 + e * 0.3;
      const open = Math.abs(Math.sin(t * blinkSpeed + e * 1.7));
      // Eyeball
      ctx.fillStyle = `rgba(255,240,200,${0.85 * open})`;
      ctx.beginPath(); ctx.ellipse(ex, ey, 6, 4 * open, ea, 0, Math.PI * 2); ctx.fill();
      // Iris
      ctx.fillStyle = `rgba(255,60,0,${open * 0.9})`;
      ctx.shadowColor = '#ff3300'; ctx.shadowBlur = 8 * open;
      ctx.beginPath(); ctx.ellipse(ex, ey, 3.5, 3 * open, ea, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      // Pupil
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(ex, ey, 1.5, 2 * open, ea, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ── Core body — pillar of fire, no humanoid shape ─────────────────────────
  const bodyH = bh * 0.65, bodyW = bw * 0.28;
  // Pillar of fire base
  for (let layer = 0; layer < 4; layer++) {
    const fA = (0.3 - layer * 0.06) + 0.1 * Math.abs(Math.sin(t * 2.5 + layer));
    const fW = bodyW * (1 + layer * 0.3);
    ctx.fillStyle = layer === 0 ? `rgba(255,255,200,${fA})` : layer === 1 ? `rgba(255,160,40,${fA})` : `rgba(255,60,0,${fA})`;
    ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(cx - fW * 0.5, by);
    ctx.quadraticCurveTo(cx - fW * 0.6, cy, cx, cy - bodyH);
    ctx.quadraticCurveTo(cx + fW * 0.6, cy, cx + fW * 0.5, by);
    ctx.fill(); ctx.shadowBlur = 0;
  }

  // ── Four faces — at cardinal points of core, implied not drawn literally ──
  const faceAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  const faceColors = ['#ff8800', '#ff3300', '#ffcc00', '#ff5500'];
  for (let f = 0; f < (p >= 2 ? 4 : 2); f++) {
    const fa = faceAngles[f] + t * 0.08;
    const fr = bw * 0.34;
    const fx = cx + Math.cos(fa) * fr * 0.5;
    const fy = cy + Math.sin(fa) * fr * 0.35;
    const fea = 0.55 + 0.35 * Math.abs(Math.sin(t * 1.8 + f));
    ctx.fillStyle = faceColors[f]; ctx.shadowColor = faceColors[f]; ctx.shadowBlur = 16 * fea;
    ctx.fillRect(fx - 5, fy - 2, 10, 4);
    ctx.shadowBlur = 0;
  }

  // ── Lightning arcs between wheels (phase 3+) ──────────────────────────────
  if (p >= 3) {
    ctx.strokeStyle = `rgba(255,200,100,${0.5 + 0.3*Math.abs(Math.sin(t*6))})`; ctx.lineWidth = 1.5;
    ctx.shadowColor = '#ffcc44'; ctx.shadowBlur = 10;
    for (let a = 0; a < 5; a++) {
      const ang = (Math.floor(t * 8 + a * 3) % 360) * Math.PI / 180;
      const r1 = bw * 0.55, r2 = bw * 0.85;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.5);
      ctx.lineTo(cx + Math.cos(ang + 0.4) * r2, cy + Math.sin(ang + 0.4) * r2 * 0.5);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // ── Phase 4: the true face revealed — blinding central eye ────────────────
  if (p >= 4) {
    const ea = 0.7 + 0.3 * Math.abs(Math.sin(t * 2));
    ctx.fillStyle = `rgba(255,255,255,${ea})`; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 40 * ea;
    ctx.beginPath(); ctx.ellipse(cx, cy, bw * 0.22, bh * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,40,0,${ea})`;
    ctx.beginPath(); ctx.ellipse(cx, cy, bw * 0.12, bh * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.ellipse(cx, cy, bw * 0.04, bh * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // ── Open window: boss goes still and pulses gold — player's chance ────
    if (boss._openWindowTimer > 0) {
      const winA = 0.3 + 0.25 * Math.abs(Math.sin(t * 2.5));
      ctx.strokeStyle = `rgba(255,220,100,${winA})`;
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ffdd44'; ctx.shadowBlur = 28;
      ctx.beginPath(); ctx.arc(cx, cy, bw * 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      // Radiant gold shimmer lines
      for (let i = 0; i < 8; i++) {
        const ra = (i / 8) * Math.PI * 2 + t * 0.5;
        const r1 = bw * 0.9, r2 = bw * 1.4;
        ctx.strokeStyle = `rgba(255,230,80,${0.15 + 0.1 * Math.abs(Math.sin(t * 3 + i))})`;
        ctx.lineWidth = 1.5; ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ra) * r1, cy + Math.sin(ra) * r1 * 0.6);
        ctx.lineTo(cx + Math.cos(ra) * r2, cy + Math.sin(ra) * r2 * 0.6);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
  }
}

// ── Lunaire Boss — elegant, tragic, moonlit ───────────────────────────────────
function _drawLunaireBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const hw = bw / 2;
  const sway = Math.sin(t * 0.9) * 5;

  // ── Outer moon-aura ────────────────────────────────────────────────────
  const auraR = (p2 ? 90 : 70) + 10 * Math.sin(t * 1.2);
  const aura = ctx.createRadialGradient(bx, by - bh * 0.5, 0, bx, by - bh * 0.5, auraR);
  const auraA = (p2 ? 0.18 : 0.12) + 0.06 * Math.sin(t * 1.8);
  aura.addColorStop(0, `rgba(180,210,255,${auraA * 2.5})`);
  aura.addColorStop(0.5, `rgba(120,160,220,${auraA})`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(bx, by - bh * 0.5, auraR, 0, Math.PI * 2); ctx.fill();

  // ── Flowing cloak particles (same as NPC, more in p2) ──────────────────
  const nParts = p2 ? 8 : 5;
  for (let i = 0; i < nParts; i++) {
    const angle = t * 0.7 + i * (Math.PI * 2 / nParts);
    const pr = 28 + 10 * Math.sin(t * 1.5 + i * 1.3);
    const px = bx + Math.cos(angle) * pr * 0.6;
    const py = by - bh * 0.5 + Math.sin(angle) * pr * 0.35;
    const pa = 0.35 + 0.25 * Math.sin(t * 2 + i);
    ctx.fillStyle = `rgba(180,210,255,${pa})`;
    ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // ── Cloak — exact NPC shape, scaled to boss size ───────────────────────
  ctx.fillStyle = p2 ? '#07071f' : '#06061a';
  ctx.shadowColor = '#aabbff'; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(bx - hw - 9 + sway, by);
  ctx.lineTo(bx - hw + 2, by - bh * 0.55);
  ctx.lineTo(bx + hw - 2, by - bh * 0.55);
  ctx.lineTo(bx + hw + 9 - sway, by);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;

  // ── Body ───────────────────────────────────────────────────────────────
  ctx.fillStyle = '#08081e';
  ctx.fillRect(bx - hw + 3, by - bh, bw - 6, bh);

  // ── Hood accent ────────────────────────────────────────────────────────
  ctx.fillStyle = p2 ? '#ddeeff28' : '#ddeeff22';
  ctx.fillRect(bx - hw + 3, by - bh, bw - 6, bh * 0.28);

  // ── Head — same arc style as NPC ───────────────────────────────────────
  ctx.fillStyle = '#08081e';
  ctx.shadowColor = '#aabbff'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(bx, by - bh - 7, 12, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // ── Glowing eyes — same layout as NPC, scaled ─────────────────────────
  const eyeA = 0.65 + 0.35 * Math.abs(Math.sin(t * 1.6));
  const eyeCol = p2 ? `rgba(220,240,255,${eyeA})` : `rgba(200,225,255,${eyeA})`;
  ctx.fillStyle = eyeCol;
  ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 10;
  ctx.fillRect(bx - 6, by - bh - 5, 4, 2);
  ctx.fillRect(bx + 2, by - bh - 5, 4, 2);
  ctx.shadowBlur = 0;

  // ── Moon fragment above head — same as NPC, slightly bigger ───────────
  const moonY = by - bh - 23 + 3 * Math.sin(t * 1.4);
  const moonR = p2 ? 8 : 5;
  ctx.fillStyle = `rgba(220,235,255,${0.5 + 0.3 * Math.sin(t * 2)})`;
  ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(bx, moonY, moonR, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // ── Moonfields on the floor ────────────────────────────────────────────
  if (boss._moonfields) {
    for (const f of boss._moonfields) {
      const lifeRatio = f.life / (8 * 60);
      const fieldA = 0.12 + 0.06 * Math.sin(t * 1.5 + f.x * 0.01);
      const g = ctx.createRadialGradient(f.x, by, 0, f.x, by, 55);
      g.addColorStop(0, `rgba(160,200,255,${fieldA * lifeRatio * 2})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(f.x, by, 55, 14, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ── Lunar shield glow when active ──────────────────────────────────────
  if (boss._shielded) {
    const shA = 0.2 + 0.15 * Math.abs(Math.sin(t * 4));
    ctx.strokeStyle = `rgba(200,230,255,${shA})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.ellipse(bx, by - bh * 0.5, bw * 1.2, bh * 0.7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // ── Phase 3: cracked aura + erratic shards ─────────────────────────────
  if (boss.phase >= 3) {
    // Unstable energy cracks around her
    ctx.strokeStyle = `rgba(180,200,255,${0.25 + 0.2 * Math.abs(Math.sin(t * 6))})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + t * 2.2 + i;
      const r1 = bw * 0.8, r2 = bw * 1.6;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a) * r1, by - bh * 0.5 + Math.sin(a) * r1 * 0.5);
      ctx.lineTo(bx + Math.cos(a) * r2, by - bh * 0.5 + Math.sin(a) * r2 * 0.5);
      ctx.stroke();
    }
  }

  // ── Phase 2+: orbiting shards ──────────────────────────────────────────
  if (p2) {
    const numShards = boss.phase >= 3 ? 9 : 5;
    for (let i = 0; i < numShards; i++) {
      const ang = (i / numShards) * Math.PI * 2 + t * (boss.phase >= 3 ? 1.6 : 0.9);
      const r = bw * (boss.phase >= 3 ? 1.7 : 1.4);
      const shardR = boss.phase >= 3 ? 5 : 4;
      ctx.fillStyle = '#c8d8ff'; ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(ang) * r, (by - bh * 0.5) + Math.sin(ang) * r * 0.4, shardR, 0, Math.PI * 2);
      ctx.fill(); ctx.shadowBlur = 0;
    }
  }
}

// ── Ancient Serpent — massive coiled predator, fire-belly, glittering scales ──
function _drawSerpentBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const slither = Math.sin(t * 2.0) * 8;
  const slither2 = Math.sin(t * 2.4 + 0.8) * 5;

  // Ground heat shimmer
  const heatG = ctx.createRadialGradient(bx, by, 0, bx, by, bw);
  heatG.addColorStop(0, `rgba(200,60,0,${0.2 + 0.1*Math.abs(Math.sin(t*2))})`);
  heatG.addColorStop(0.5, `rgba(140,30,0,0.08)`); heatG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = heatG; ctx.beginPath(); ctx.ellipse(bx, by, bw, 14, 0, 0, Math.PI*2); ctx.fill();

  // Thick coiled body sections — layered to look coiled
  const coilColor = p2 ? '#1e0800' : '#140500';
  // Back coil section (lower)
  ctx.fillStyle = coilColor;
  ctx.beginPath(); ctx.ellipse(bx + slither*0.6, by - bh*0.18, bw*0.55, bh*0.22, slither*0.02, 0, Math.PI*2); ctx.fill();
  // Mid coil section
  ctx.fillStyle = p2 ? '#200900' : '#160600';
  ctx.beginPath(); ctx.ellipse(bx - slither*0.4, by - bh*0.42, bw*0.46, bh*0.2, -slither2*0.03, 0, Math.PI*2); ctx.fill();

  // Scale pattern overlay — diamond shapes
  ctx.strokeStyle = p2 ? '#ff4400' : '#aa2200'; ctx.lineWidth = 1;
  ctx.shadowColor = '#ff3300'; ctx.shadowBlur = p2 ? 8 : 4;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const sx = bx - bw*0.38 + col * bw*0.14 + (row%2)*bw*0.07;
      const sy = by - bh*0.1 - row * bh*0.14;
      ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 5, sy); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 5, sy); ctx.closePath(); ctx.stroke();
    }
  }
  ctx.shadowBlur = 0;

  // Fire belly glow — underbelly exposed, glowing orange
  const bellyA = 0.18 + 0.1 * Math.abs(Math.sin(t * 3));
  ctx.fillStyle = `rgba(255,100,10,${bellyA})`;
  ctx.beginPath(); ctx.ellipse(bx + slither * 0.3, by - bh*0.2, bw*0.35, bh*0.1, 0, 0, Math.PI*2); ctx.fill();

  // Raised head — distinct from body, proud and threatening
  const hx = bx + boss.facing * bw * 0.38;
  const hy = by - bh * 0.72 + slither * 0.5;
  ctx.fillStyle = p2 ? '#200a00' : '#160600';
  ctx.shadowColor = '#ff3300'; ctx.shadowBlur = p2 ? 14 : 6;
  ctx.beginPath(); ctx.ellipse(hx, hy, bw*0.22, bh*0.25, boss.facing * 0.25, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;

  // Hood/collar — cobra-like flare when p2
  if (p2) {
    ctx.fillStyle = '#2a0a00';
    ctx.beginPath();
    ctx.moveTo(hx - bw*0.28, hy);
    ctx.quadraticCurveTo(hx, hy - bh*0.08, hx + bw*0.28, hy);
    ctx.quadraticCurveTo(hx, hy + bh*0.1, hx - bw*0.28, hy);
    ctx.fill();
    ctx.strokeStyle = '#ff4400'; ctx.lineWidth = 1.5; ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 8;
    for (let v = 0; v < 4; v++) {
      ctx.beginPath(); ctx.moveTo(hx - bw*0.22 + v*bw*0.14, hy - bh*0.02); ctx.lineTo(hx - bw*0.18 + v*bw*0.14, hy - bh*0.1); ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // Forked tongue — rapid flick
  const tongueFlick = Math.abs(Math.sin(t * 8)) > 0.6;
  if (tongueFlick) {
    const tx = hx + boss.facing * bw * 0.22;
    const ty = hy + bh * 0.06;
    ctx.strokeStyle = '#ff2200'; ctx.lineWidth = 2; ctx.shadowColor = '#ff2200'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.moveTo(hx + boss.facing*bw*0.18, ty);
    ctx.lineTo(tx, ty - 5); ctx.moveTo(hx + boss.facing*bw*0.18, ty); ctx.lineTo(tx + boss.facing*4, ty + 5);
    ctx.stroke(); ctx.shadowBlur = 0;
  }

  // Eyes — vertical slit pupils, burning
  const eg = 0.8 + 0.2 * Math.abs(Math.sin(t * 5));
  ctx.fillStyle = `rgba(255,160,0,${eg})`; ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 16 * eg;
  ctx.beginPath(); ctx.ellipse(hx - boss.facing*4, hy - bh*0.1, 5, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#0a0000';
  ctx.beginPath(); ctx.ellipse(hx - boss.facing*4, hy - bh*0.1, 2, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
}

// ── Ancient Golem — titanic stone monolith, ancient runes, immovable ──────────
function _drawGolemBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p2 = boss.phase >= 2;
  const tremor = p2 ? Math.sin(t * 14) * 2.5 : 0;
  const breathe = Math.sin(t * 0.6) * 2; // slow stone breathing

  ctx.save(); ctx.translate(tremor, breathe * 0.3);

  // Deep stone shadow base
  ctx.fillStyle = `rgba(20,40,100,${0.12 + 0.06*Math.abs(Math.sin(t*0.8))})`;
  ctx.beginPath(); ctx.ellipse(bx, by, bw*0.95, 16, 0, 0, Math.PI*2); ctx.fill();

  // Massive fists — raised and angular (drawn first, behind body)
  ctx.fillStyle = p2 ? '#0c1428' : '#080f1e';
  // Left fist
  ctx.beginPath();
  ctx.moveTo(bx - bw*0.52, by - bh*0.1);
  ctx.lineTo(bx - bw*0.7, by - bh*0.35);
  ctx.lineTo(bx - bw*0.62, by - bh*0.5);
  ctx.lineTo(bx - bw*0.46, by - bh*0.42);
  ctx.lineTo(bx - bw*0.46, by - bh*0.1);
  ctx.closePath(); ctx.fill();
  // Right fist
  ctx.beginPath();
  ctx.moveTo(bx + bw*0.52, by - bh*0.1);
  ctx.lineTo(bx + bw*0.7, by - bh*0.35);
  ctx.lineTo(bx + bw*0.62, by - bh*0.5);
  ctx.lineTo(bx + bw*0.46, by - bh*0.42);
  ctx.lineTo(bx + bw*0.46, by - bh*0.1);
  ctx.closePath(); ctx.fill();

  // Knuckle ridges on fists
  ctx.strokeStyle = '#1a2a44'; ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.moveTo(bx - bw*0.68 + k*5, by - bh*0.32); ctx.lineTo(bx - bw*0.62 + k*5, by - bh*0.44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + bw*0.62 - k*5, by - bh*0.32); ctx.lineTo(bx + bw*0.56 - k*5, by - bh*0.44); ctx.stroke();
  }

  // Main body — massive rectangular stone block
  ctx.fillStyle = p2 ? '#0b1326' : '#080f1e';
  ctx.fillRect(bx - bw*0.48, by - bh, bw*0.96, bh);

  // Stone block seams — heavy masonry texture
  ctx.strokeStyle = '#141e35'; ctx.lineWidth = 2.5;
  ctx.strokeRect(bx - bw*0.44, by - bh + 5, bw*0.88, bh * 0.38);
  ctx.strokeRect(bx - bw*0.44, by - bh*0.58, bw*0.88, bh * 0.35);
  ctx.strokeRect(bx - bw*0.44, by - bh*0.2, bw*0.88, bh * 0.2);
  // Horizontal mortar lines
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(bx - bw*0.44, by - bh + bh*i*0.2); ctx.lineTo(bx + bw*0.44, by - bh + bh*i*0.2); ctx.stroke();
  }

  // Ancient rune inscription on chest — large, glowing
  const runeA = 0.6 + 0.4 * Math.abs(Math.sin(t * 1.8));
  ctx.strokeStyle = `rgba(${p2 ? '80,160,255' : '50,120,220'},${runeA})`;
  ctx.lineWidth = 2.5; ctx.shadowColor = boss.acc; ctx.shadowBlur = (p2 ? 24 : 12) * runeA;
  const rx = bx, ry = by - bh*0.52;
  // Diamond rune
  ctx.beginPath(); ctx.moveTo(rx, ry - 16); ctx.lineTo(rx + 12, ry); ctx.lineTo(rx, ry + 16); ctx.lineTo(rx - 12, ry); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx - 18, ry); ctx.lineTo(rx + 18, ry); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx, ry - 22); ctx.lineTo(rx, ry + 22); ctx.stroke();
  // Satellite runes
  for (let r = 0; r < 4; r++) {
    const ang = (r/4)*Math.PI*2 + t*0.2;
    const rr = 30;
    const rrx = rx + Math.cos(ang)*rr, rry = ry + Math.sin(ang)*rr*0.5;
    ctx.beginPath(); ctx.arc(rrx, rry, 5, 0, Math.PI*2); ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Stone shoulder blocks
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(bx - bw*0.48 - 14, by - bh*0.7, 18, bh*0.35);
  ctx.fillRect(bx + bw*0.48 - 4, by - bh*0.7, 18, bh*0.35);

  // "Head" — massive square stone block, no neck
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(bx - bw*0.32, by - bh - 18, bw*0.64, 22);

  // Eye — single wide sensor bar, like a cyclopean scanner
  const eg = 0.65 + 0.35*Math.abs(Math.sin(t * 3.5));
  ctx.fillStyle = `rgba(40,120,255,${eg})`; ctx.shadowColor = boss.acc; ctx.shadowBlur = 20 * eg;
  ctx.fillRect(bx - bw*0.28, by - bh - 12, bw*0.56, 7);
  // Scan line moving across
  const scanX = bx - bw*0.28 + ((t * 60) % (bw*0.56));
  ctx.fillStyle = `rgba(180,220,255,${eg * 0.8})`;
  ctx.fillRect(scanX, by - bh - 12, 4, 7);
  ctx.shadowBlur = 0;

  ctx.restore();

  // ── Blocking state: raised stone ward + blue shield glow ──────────────
  if (boss._blocking) {
    const blkT = Date.now() / 1000;
    const pulse = 0.5 + 0.4 * Math.abs(Math.sin(blkT * 5));

    // Stone ward raised above the boss - a slab of rock brought up as a shield
    ctx.save();
    ctx.translate(bx - bw * 0.1, by - bh * 1.05);
    ctx.fillStyle = '#0c1830';
    ctx.fillRect(-bw * 0.5, -bh * 0.18, bw * 1.0, bh * 0.2);
    // Ward edge glow
    ctx.strokeStyle = `rgba(80,160,255,${0.7 + 0.3 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#4488ff'; ctx.shadowBlur = 22 * pulse;
    ctx.strokeRect(-bw * 0.5, -bh * 0.18, bw * 1.0, bh * 0.2);
    ctx.shadowBlur = 0;
    ctx.restore();

    // Full-body blue ward aura
    ctx.strokeStyle = `rgba(60,140,255,${0.3 + 0.2 * pulse})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = '#3388ff'; ctx.shadowBlur = 28 * pulse;
    ctx.beginPath(); ctx.rect(bx - bw * 0.52, by - bh - 22, bw * 1.04, bh + 22); ctx.stroke();
    ctx.shadowBlur = 0;

    // "BLOCKING" hint text above boss
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px Cinzel,Georgia,serif';
    ctx.fillStyle = `rgba(120,180,255,${0.6 + 0.3 * pulse})`;
    ctx.fillText('GUARD', bx, by - bh - 30);
  }
}
function _drawDragonBoss(boss, t) {
  const bx = boss.x, by = boss.y, bw = boss.w, bh = boss.h;
  const p = boss.phase;
  const hover = Math.sin(t * 1.5) * 8;
  const breatheX = Math.sin(t * 0.7) * 3;

  ctx.save(); ctx.translate(breatheX, hover);

  // Chaos corruption aura — expands with phase
  const auraR = bw * (0.9 + p * 0.3);
  const corruptG = ctx.createRadialGradient(bx, by - bh*0.5, 0, bx, by - bh*0.5, auraR);
  corruptG.addColorStop(0, `rgba(0,100,200,${0.22 + 0.08*p})`);
  corruptG.addColorStop(0.5, `rgba(0,50,140,0.10)`);
  corruptG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = corruptG;
  ctx.beginPath(); ctx.ellipse(bx, by - bh*0.5, auraR, bh * 0.75, 0, 0, Math.PI*2); ctx.fill();

  // Massive wings — layered for depth
  ctx.fillStyle = '#03091a';
  // Left wing — outer
  ctx.beginPath();
  ctx.moveTo(bx - bw*0.42, by - bh*0.65);
  ctx.quadraticCurveTo(bx - bw*1.5, by - bh*0.45, bx - bw*1.4, by + 5);
  ctx.quadraticCurveTo(bx - bw*0.8, by, bx - bw*0.45, by - bh*0.18);
  ctx.fill();
  // Right wing — outer
  ctx.beginPath();
  ctx.moveTo(bx + bw*0.42, by - bh*0.65);
  ctx.quadraticCurveTo(bx + bw*1.5, by - bh*0.45, bx + bw*1.4, by + 5);
  ctx.quadraticCurveTo(bx + bw*0.8, by, bx + bw*0.45, by - bh*0.18);
  ctx.fill();
  // Wing membranes — inner layer with slight color
  ctx.fillStyle = '#040e22';
  ctx.beginPath(); ctx.moveTo(bx - bw*0.4, by - bh*0.6); ctx.quadraticCurveTo(bx - bw*1.1, by - bh*0.35, bx - bw*0.95, by - bh*0.03); ctx.lineTo(bx - bw*0.42, by - bh*0.2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx + bw*0.4, by - bh*0.6); ctx.quadraticCurveTo(bx + bw*1.1, by - bh*0.35, bx + bw*0.95, by - bh*0.03); ctx.lineTo(bx + bw*0.42, by - bh*0.2); ctx.fill();

  // Wing bone spars
  ctx.strokeStyle = '#0a1e40'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx - bw*0.42, by - bh*0.62); ctx.lineTo(bx - bw*1.2, by - bh*0.18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - bw*0.42, by - bh*0.55); ctx.lineTo(bx - bw*0.9, by - bh*0.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx + bw*0.42, by - bh*0.62); ctx.lineTo(bx + bw*1.2, by - bh*0.18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx + bw*0.42, by - bh*0.55); ctx.lineTo(bx + bw*0.9, by - bh*0.05); ctx.stroke();

  // Corruption tears on wings (phase 2+)
  if (p >= 2) {
    ctx.strokeStyle = boss.acc + 'aa'; ctx.lineWidth = 1.5; ctx.shadowColor = boss.acc; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(bx - bw*0.9, by - bh*0.4); ctx.lineTo(bx - bw*0.7, by - bh*0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - bw*0.6, by - bh*0.32); ctx.lineTo(bx - bw*0.5, by - bh*0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + bw*0.9, by - bh*0.4); ctx.lineTo(bx + bw*0.7, by - bh*0.1); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Body — elongated, scale-textured
  ctx.fillStyle = '#040c1c';
  ctx.beginPath(); ctx.ellipse(bx, by - bh*0.48, bw*0.44, bh*0.52, 0, 0, Math.PI*2); ctx.fill();

  // Scale rows on body
  ctx.strokeStyle = '#0a1e3e'; ctx.lineWidth = 1;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const sx = bx - bw*0.3 + col * bw*0.15 + (row%2)*bw*0.075;
      const sy = by - bh*0.18 - row * bh*0.18;
      ctx.beginPath(); ctx.arc(sx, sy, bw*0.055, Math.PI, 0); ctx.stroke();
    }
  }

  // Thick powerful neck
  ctx.fillStyle = '#050e20';
  ctx.beginPath();
  ctx.moveTo(bx + boss.facing * bw*0.2, by - bh*0.78);
  ctx.lineTo(bx + boss.facing * bw*0.44, by - bh*0.98);
  ctx.lineTo(bx + boss.facing * bw*0.55, by - bh*0.78);
  ctx.lineTo(bx + boss.facing * bw*0.3, by - bh*0.62);
  ctx.closePath(); ctx.fill();

  // Head — angular and reptilian
  const hx = bx + boss.facing * bw*0.5;
  const hy = by - bh;
  ctx.fillStyle = '#060f22';
  ctx.shadowColor = boss.acc; ctx.shadowBlur = p >= 2 ? 16 : 8;
  ctx.beginPath();
  ctx.moveTo(hx - boss.facing*bw*0.22, hy);
  ctx.lineTo(hx + boss.facing*bw*0.24, hy - bh*0.12);
  ctx.lineTo(hx + boss.facing*bw*0.3, hy);
  ctx.lineTo(hx + boss.facing*bw*0.24, hy + bh*0.12);
  ctx.lineTo(hx - boss.facing*bw*0.22, hy + bh*0.04);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;

  // Horns — swept back
  ctx.fillStyle = '#030810';
  ctx.beginPath(); ctx.moveTo(hx - boss.facing*bw*0.1, hy - bh*0.1); ctx.lineTo(hx - boss.facing*bw*0.22, hy - bh*0.3); ctx.lineTo(hx + boss.facing*bw*0.04, hy - bh*0.08); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - boss.facing*bw*0.02, hy - bh*0.08); ctx.lineTo(hx - boss.facing*bw*0.08, hy - bh*0.22); ctx.lineTo(hx + boss.facing*bw*0.08, hy - bh*0.06); ctx.fill();

  // Phase 3: chaos corruption spreading visually across whole body
  if (p >= 3) {
    ctx.strokeStyle = boss.acc; ctx.lineWidth = 1.5; ctx.shadowColor = boss.acc; ctx.shadowBlur = 14;
    for (let i = 0; i < 8; i++) {
      const ang = (i/8)*Math.PI*2 + t * 0.8;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(ang)*bw*0.36, (by - bh*0.48) + Math.sin(ang)*bh*0.44);
      ctx.lineTo(bx + Math.cos(ang)*bw*0.55, (by - bh*0.48) + Math.sin(ang)*bh*0.62);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // Eyes — fierce predator glow
  const eg = 0.8 + 0.2 * Math.abs(Math.sin(t * 4));
  ctx.fillStyle = `rgba(0,180,255,${eg})`; ctx.shadowColor = boss.acc; ctx.shadowBlur = 18 * eg;
  ctx.beginPath(); ctx.ellipse(hx - boss.facing*bw*0.06, hy - bh*0.02, 5, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#000610';
  ctx.beginPath(); ctx.ellipse(hx - boss.facing*bw*0.06, hy - bh*0.02, 2, 4, 0, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore();
}

// ── Generic fallback ─────────────────────────────────────────────────────────
function _drawGenericBoss(boss, t) {
  _auraRect(boss, t);
  ctx.fillStyle = '#08080f';
  ctx.fillRect(boss.x - boss.w/2, boss.y - boss.h, boss.w, boss.h);
  _glowEyes(boss, t, boss.x - boss.w/4 - 5, boss.y - boss.h*0.7, boss.x + boss.w/4 - 5);
}

export function drawBossHUD(boss) {
  if (!boss || boss.dead) return;
  const t = Date.now() / 1000;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const bw = CW*0.5, bh = 16, bx = (CW-bw)/2, by = CH - 50;

  // Name — crisp outline instead of blur
  ctx.textAlign = 'center'; ctx.font = 'bold 16px Cinzel,Georgia,serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.strokeText(boss.name.toUpperCase(), CW/2, by - 8);
  ctx.fillStyle = boss.acc;
  ctx.fillText(boss.name.toUpperCase(), CW/2, by - 8);

  // Phase dots
  for (let i = 0; i < boss.maxPhase; i++) {
    ctx.fillStyle = i < boss.phase ? boss.acc : '#333';
    ctx.beginPath(); ctx.arc(CW/2 + (i - (boss.maxPhase-1)/2)*14, by - 20, 4, 0, Math.PI*2); ctx.fill();
  }

  // Bar
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(bx-2, by-2, bw+4, bh+4);
  ctx.fillStyle = '#1a0005'; ctx.fillRect(bx, by, bw, bh);
  const pct = boss.currentHp / boss.maxHp;
  const pulse = 0.85 + 0.15*Math.abs(Math.sin(t*4));
  ctx.fillStyle = boss.acc; ctx.globalAlpha = pulse;
  ctx.fillRect(bx, by, bw*pct, bh); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(bx, by, bw*pct, bh/3);
  ctx.strokeStyle = boss.acc + '88'; ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, bw, bh);

  // Lore line during fight — pulsing quote beneath the HP bar
  if (boss.state === 'fight' && boss.lore) {
    const a = 0.25 + 0.15*Math.abs(Math.sin(t*1.2));
    ctx.font = 'italic 13px Cinzel,Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillText(`"${boss.lore}"`, CW/2, by + bh + 16);
  }

  // Intro cinematic: boss name crashes in with shake + glow
  if (boss.state === 'intro') {
    const progress = 1 - (boss.introTimer / 180);
    const nameAlpha = Math.min(1, progress * 3);
    const nameScale = 1 + (1 - progress) * 0.4;
    ctx.save();
    ctx.translate(CW/2, CH * 0.38);
    ctx.scale(nameScale, nameScale);
    ctx.textAlign = 'center';
    ctx.globalAlpha = nameAlpha;
    // Outer glow
    ctx.font = 'bold 34px Cinzel,Georgia,serif';
    ctx.fillStyle = boss.acc;
    ctx.shadowColor = boss.acc;
    ctx.shadowBlur = 40 + 20*Math.abs(Math.sin(t*3));
    ctx.fillText(boss.name.toUpperCase(), 0, 0);
    ctx.shadowBlur = 0;
    // Subtitle: lore
    ctx.font = 'italic 14px Cinzel,Georgia,serif';
    ctx.fillStyle = `rgba(220,210,255,${nameAlpha * 0.7})`;
    ctx.fillText(`"${boss.lore}"`, 0, 26);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
