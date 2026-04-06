// render/background.js — sky gradient + rich zone-specific ambient effects

import { ctx, VW, VH } from '../canvas.js';
import { GY, GH, UGY } from '../constants.js';
import { CAM, State }   from '../state.js';
import { ZONES }        from '../zones/zones.js';

// ── Lightning state (shared between air draws) ────────────────────────────────
let _lightningBolts    = [];
let _lastLightningTime = 0;

export function drawBackground() {
  const z    = ZONES[State.currentZoneId];
  const t    = Date.now() / 1000;
  const id   = State.currentZoneId;

  // ── Base sky gradient ─────────────────────────────────────────────────────
  const grad = ctx.createLinearGradient(CAM.x, CAM.y, CAM.x, CAM.y + VH);
  grad.addColorStop(0,   z.sky[0]);
  grad.addColorStop(0.5, z.sky[1]);
  grad.addColorStop(1,   z.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(CAM.x, CAM.y, VW, VH);

  // ── Underground darkening ─────────────────────────────────────────────────
  if (CAM.y + VH > GY + GH) {
    const depth = Math.min(1, (CAM.y + VH - (GY + GH)) / (UGY - (GY + GH)));
    const ugY   = Math.max(CAM.y, GY + GH);
    ctx.fillStyle = `rgba(0,0,0,${depth * 0.55})`;
    ctx.fillRect(CAM.x, ugY, VW, CAM.y + VH - ugY);
  }

  // ── Zone-specific effects ─────────────────────────────────────────────────
  switch (id) {
    case 'air':       _bgAir(z, t);       break;
    case 'water':     _bgWater(z, t);     break;
    case 'fire':      _bgFire(z, t);      break;
    case 'plants':    _bgPlants(z, t);    break;
    case 'cathedral': _bgCathedral(z, t); break;
    case 'chaos':     _bgChaos(z, t);     break;
    case 'corrupt':   _bgCorrupt(z, t);   break;
    case 'hut':       _bgHut(z, t);       break;
    case 'ruins':     _bgRuins(z, t);     break;
  }
}

// ── AIR — volumetric clouds + lightning storm ─────────────────────────────────
function _bgAir(z, t) {
  // Layered drifting clouds (background layer, slow)
  const BG_CLOUDS = [
    { bx: 200,  y: 85,  rx: 160, ry: 44, speed: 0.11, a: 0.82 },
    { bx: 900,  y: 165, rx: 110, ry: 30, speed: 0.08, a: 0.72 },
    { bx: 1650, y: 65,  rx: 195, ry: 52, speed: 0.14, a: 0.85 },
    { bx: 2500, y: 140, rx: 130, ry: 36, speed: 0.09, a: 0.75 },
    { bx: 3200, y: 90,  rx: 175, ry: 47, speed: 0.13, a: 0.80 },
    { bx: 4000, y: 195, rx: 100, ry: 28, speed: 0.07, a: 0.70 },
    { bx: 4850, y: 115, rx: 160, ry: 44, speed: 0.12, a: 0.78 },
    { bx: 5700, y: 75,  rx: 210, ry: 56, speed: 0.16, a: 0.88 },
    { bx: 6400, y: 160, rx: 120, ry: 33, speed: 0.10, a: 0.73 },
    { bx: 7200, y: 100, rx: 145, ry: 40, speed: 0.11, a: 0.77 },
  ];

  for (const c of BG_CLOUDS) {
    const cx = (c.bx + t * c.speed * 60) % 8600 - 300;
    const scx = cx - CAM.x * 0.08; // slight parallax
    if (scx + c.rx < 0 || scx - c.rx > VW) continue;

    ctx.fillStyle = `rgba(255,255,255,${c.a})`;
    ctx.shadowColor = 'rgba(200,230,255,0.5)';
    ctx.shadowBlur = 20;

    ctx.beginPath(); ctx.ellipse(scx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(scx - c.rx * 0.38, c.y + c.ry * 0.18, c.rx * 0.55, c.ry * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(scx + c.rx * 0.40, c.y + c.ry * 0.12, c.rx * 0.50, c.ry * 0.65, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // ── Distant mountain / island silhouettes on horizon ─────────────────────
  ctx.fillStyle = 'rgba(100,140,180,0.18)';
  const PEAKS = [[400,420],[1100,380],[2200,410],[3400,390],[4600,420],[5800,385],[7000,405]];
  for (const [px, py] of PEAKS) {
    const sx = px - CAM.x * 0.05;
    if (sx < -200 || sx > VW + 200) continue;
    ctx.beginPath();
    ctx.moveTo(sx - 80, GY + 20);
    ctx.lineTo(sx, py);
    ctx.lineTo(sx + 80, GY + 20);
    ctx.closePath();
    ctx.fill();
  }

  // ── Wind streaks ──────────────────────────────────────────────────────────
  for (let i = 0; i < 8; i++) {
    const wx = ((CAM.x * 0.85 + i * 580 + t * 140) % (VW + 800)) - 400;
    const wy = 80 + i * 55 + Math.sin(t * 0.4 + i) * 22;
    const wl = 50 + i * 22;
    ctx.strokeStyle = `rgba(180,220,255,${0.07 + 0.04 * Math.sin(t * 1.5 + i)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wx, wy); ctx.lineTo(wx + wl, wy + 1);
    ctx.stroke();
  }

  // ── Lightning system ──────────────────────────────────────────────────────
  if (t - _lastLightningTime > 4 + Math.random() * 6) {
    _lastLightningTime = t;
    const lx = CAM.x + Math.random() * VW;
    _lightningBolts.push({ x: lx, y: 0, life: 0.18, maxLife: 0.18, branches: _makeBolt(lx, 0, 280) });
  }
  _lightningBolts = _lightningBolts.filter(b => b.life > 0);
  for (const bolt of _lightningBolts) {
    const alpha = (bolt.life / bolt.maxLife);
    ctx.strokeStyle = `rgba(200,230,255,${alpha * 0.9})`;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = 'rgba(150,200,255,0.8)';
    ctx.shadowBlur = 8;
    for (const seg of bolt.branches) {
      ctx.beginPath();
      ctx.moveTo(seg[0], seg[1]); ctx.lineTo(seg[2], seg[3]);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    bolt.life -= 0.016;
  }

  // ── Rainbow arc (subtle, rare) ────────────────────────────────────────────
  const rainbowAlpha = 0.06 + 0.04 * Math.sin(t * 0.07);
  const rcx = VW * 0.5;
  const rcy = VH * 0.6;
  for (let r = 0; r < 5; r++) {
    ctx.strokeStyle = `hsla(${r * 35},80%,65%,${rainbowAlpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(rcx, rcy, 180 + r * 12, Math.PI, 0);
    ctx.stroke();
  }
}

function _makeBolt(x, y, length) {
  const segs = [];
  let cx = x, cy = y;
  while (cy < y + length) {
    const nx = cx + (Math.random() - 0.5) * 40;
    const ny = cy + 20 + Math.random() * 25;
    segs.push([cx, cy, nx, ny]);
    if (Math.random() < 0.3) {
      const bx2 = nx + (Math.random() - 0.5) * 60;
      const by2 = ny + 30 + Math.random() * 40;
      segs.push([nx, ny, bx2, by2]);
    }
    cx = nx; cy = ny;
  }
  return segs;
}

// ── WATER — animated wave surface + underwater depth fog ─────────────────────
function _bgWater(z, t) {
  const waterLine = z.waterLine || GY - 180;
  const wly = waterLine - CAM.y; // in screen space

  if (wly >= 0 && wly <= VH) {
    // ── Underwater tint below the water surface ───────────────────────────
    const underwaterFog = ctx.createLinearGradient(CAM.x, waterLine, CAM.x, GY + 60);
    underwaterFog.addColorStop(0, 'rgba(0,30,60,0.0)');
    underwaterFog.addColorStop(0.4, 'rgba(0,40,80,0.25)');
    underwaterFog.addColorStop(1, 'rgba(0,20,50,0.45)');
    ctx.fillStyle = underwaterFog;
    ctx.fillRect(CAM.x, waterLine, VW, GY + 60 - waterLine);

    // ── Animated wave surface ─────────────────────────────────────────────
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(CAM.x, wly);
    for (let wx = CAM.x; wx <= CAM.x + VW; wx += 8) {
      const wave = Math.sin((wx + t * 80) * 0.018) * 5
                 + Math.sin((wx + t * 50) * 0.032) * 3;
      ctx.lineTo(wx, waterLine + wave);
    }
    ctx.lineTo(CAM.x + VW, waterLine + 200);
    ctx.lineTo(CAM.x, waterLine + 200);
    ctx.closePath();
    const wg = ctx.createLinearGradient(CAM.x, waterLine, CAM.x, waterLine + 60);
    wg.addColorStop(0, 'rgba(30,100,180,0.55)');
    wg.addColorStop(1, 'rgba(0,40,100,0.0)');
    ctx.fillStyle = wg;
    ctx.fill();

    // Wave highlight line
    ctx.strokeStyle = 'rgba(100,200,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CAM.x, waterLine);
    for (let wx = CAM.x; wx <= CAM.x + VW; wx += 8) {
      const wave = Math.sin((wx + t * 80) * 0.018) * 5
                 + Math.sin((wx + t * 50) * 0.032) * 3;
      ctx.lineTo(wx, waterLine + wave);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ── Caustic light dapples above water ────────────────────────────────────
  ctx.globalAlpha = 0.07;
  for (let i = 0; i < 7; i++) {
    const wx = CAM.x + (i / 7) * VW + Math.sin(t * 0.4 + i * 1.3) * 60;
    const wy = CAM.y + 50 + Math.sin(t * 0.7 + i * 2.1) * 30;
    const rg = ctx.createRadialGradient(wx, wy, 0, wx, wy, 110);
    rg.addColorStop(0, 'rgba(60,190,255,1)');
    rg.addColorStop(1, 'rgba(60,190,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(wx, wy, 110, 38, Math.sin(t * 0.3 + i) * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ── FIRE — lava fills gaps at various heights + volcano descent glow ─────────
function _bgFire(z, t) {
  // Draw lava in defined gaps (the fire zone now has them at various Y heights)
  for (const gap of (z.lavaGaps || [])) {
    const gx = gap.x - CAM.x;
    if (gx + gap.w < 0 || gx > VW) continue;

    const fillY = gap.y !== undefined ? gap.y : GY;  // support height-aware gaps
    const scrnY = fillY - CAM.y;

    const lg = ctx.createLinearGradient(gx, scrnY, gx, scrnY + GH + 20);
    lg.addColorStop(0, `rgba(255,${Math.round(80 + 40 * Math.sin(t * 1.4 + gap.x * 0.005))},0,0.95)`);
    lg.addColorStop(0.4, 'rgba(210,45,0,0.85)');
    lg.addColorStop(1, 'rgba(70,8,0,0.7)');
    ctx.fillStyle = lg;
    ctx.fillRect(gx, scrnY - 2, gap.w, GH + 22);

    // Bubbling surface
    const bphase = t * 1.8 + gap.x * 0.01;
    for (let bx = gap.x + 12; bx < gap.x + gap.w - 12; bx += 28) {
      const bpulse = Math.max(0, Math.sin(bphase + bx * 0.08));
      if (bpulse < 0.3) continue;
      const sbx = bx - CAM.x;
      ctx.fillStyle = `rgba(255,${Math.round(140 + 60 * bpulse)},20,${bpulse * 0.6})`;
      ctx.beginPath(); ctx.arc(sbx, scrnY - 3 - bpulse * 6, 4 + bpulse * 4, 0, Math.PI * 2); ctx.fill();
    }

    // Glow above lava pool
    const gp = 0.4 + 0.3 * Math.sin(t * 1.1 + gap.x * 0.003);
    const gg = ctx.createLinearGradient(gx, scrnY - 70, gx, scrnY);
    gg.addColorStop(0, 'rgba(255,60,0,0)');
    gg.addColorStop(1, `rgba(255,80,0,${gp * 0.4})`);
    ctx.fillStyle = gg;
    ctx.fillRect(gx, scrnY - 70, gap.w, 70);

    // Lava skin ripple line
    ctx.strokeStyle = `rgba(255,${Math.round(100 + 40 * Math.sin(t * 0.8 + gap.x * 0.007))},0,0.5)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    let first = true;
    for (let lx = gap.x; lx <= gap.x + gap.w; lx += 6) {
      const ly = scrnY - 4 + Math.sin(t * 2.8 + lx * 0.12) * 3 + Math.cos(t * 1.9 + lx * 0.07) * 2;
      if (first) { ctx.moveTo(lx - CAM.x, ly); first = false; } else ctx.lineTo(lx - CAM.x, ly);
    }
    ctx.stroke();
  }

  // Heat haze at every elevation (follows camera)
  for (let i = 0; i < 5; i++) {
    const hx = CAM.x + (i / 5) * VW + Math.sin(t * 1.3 + i * 1.2) * 30;
    const hy = GY - CAM.y - 45;
    const hg = ctx.createLinearGradient(hx, hy, hx, hy + 55);
    hg.addColorStop(0, `rgba(255,80,0,${0.04 + 0.03 * Math.sin(t * 2.1 + i)})`);
    hg.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.ellipse(hx, hy + 28, 70 + i * 10, 28, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ── PLANTS — dense ground fog + bioluminescent spore clouds ──────────────────
function _bgPlants(z, t) {
  // ── Thick canopy light shafts falling from above ──────────────────────────
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const sx  = CAM.x + (i / 7) * VW + Math.sin(t * 0.2 + i * 0.8) * 25;
    const sw  = 18 + i * 4;
    const sa  = 0.04 + 0.02 * Math.sin(t * 0.6 + i * 1.1);
    const sg  = ctx.createLinearGradient(sx, CAM.y, sx, GY);
    sg.addColorStop(0, `rgba(60,180,40,${sa * 1.8})`);
    sg.addColorStop(0.7, `rgba(40,120,20,${sa})`);
    sg.addColorStop(1, 'rgba(20,60,10,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx - sw / 2, CAM.y, sw, GY - CAM.y);
  }
  ctx.restore();

  // ── Rolling ground fog ────────────────────────────────────────────────────
  ctx.globalAlpha = 0.13;
  for (let i = 0; i < 8; i++) {
    const fx  = CAM.x + (i / 8) * VW + Math.sin(t * 0.28 + i * 1.5) * 55;
    const fg  = ctx.createRadialGradient(fx, GY + 8, 0, fx, GY + 8, 180);
    fg.addColorStop(0, 'rgba(100,220,80,1)');
    fg.addColorStop(1, 'rgba(80,180,60,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(fx, GY + 12, 180, 52, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // ── Hanging vines from ceiling of view ───────────────────────────────────
  for (let i = 0; i < 6; i++) {
    const vx  = CAM.x + (i / 5) * VW * 1.1 - VW * 0.05;
    const vlen = 80 + i * 30;
    const sway = Math.sin(t * 0.5 + i * 1.2) * 8;
    ctx.strokeStyle = `rgba(25,70,15,${0.35 + 0.1 * Math.sin(t * 0.4 + i)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vx, CAM.y);
    ctx.quadraticCurveTo(vx + sway * 0.5, CAM.y + vlen * 0.5, vx + sway, CAM.y + vlen);
    ctx.stroke();
    ctx.fillStyle = 'rgba(35,90,20,0.5)';
    ctx.beginPath(); ctx.ellipse(vx + sway, CAM.y + vlen + 5, 5, 9, sway * 0.06, 0, Math.PI * 2); ctx.fill();
  }

  // ── Giant spore cloud drifts ──────────────────────────────────────────────
  ctx.globalAlpha = 0.15;
  for (let i = 0; i < 4; i++) {
    const sx2 = CAM.x + ((t * 18 + i * 280) % (VW + 400)) - 200;
    const sy2 = 120 + i * 80 + Math.sin(t * 0.3 + i) * 30;
    const sg2 = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, 90);
    sg2.addColorStop(0, 'rgba(80,255,120,1)');
    sg2.addColorStop(1, 'rgba(40,180,80,0)');
    ctx.fillStyle = sg2;
    ctx.beginPath(); ctx.ellipse(sx2, sy2, 90, 50, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ── CATHEDRAL — stained glass light beams + heavy overcast clouds ─────────────
function _bgCathedral(z, t) {
  // Stained glass beams of coloured light
  const BEAMS = [
    { x: 620,  color: 'rgba(255,180,60,', w: 50 },
    { x: 1340, color: 'rgba(80,120,255,',  w: 45 },
    { x: 2100, color: 'rgba(255,80,80,',  w: 55 },
    { x: 2900, color: 'rgba(60,200,100,', w: 48 },
    { x: 3700, color: 'rgba(180,80,255,', w: 50 },
    { x: 4600, color: 'rgba(255,200,50,', w: 44 },
  ];
  for (const b of BEAMS) {
    const bx = b.x - CAM.x;
    if (bx < -100 || bx > VW + 100) continue;
    const pulse = 0.6 + 0.2 * Math.sin(t * 0.8 + b.x * 0.003);
    const bg = ctx.createLinearGradient(bx, 0, bx, GY);
    bg.addColorStop(0,   b.color + (pulse * 0.18) + ')');
    bg.addColorStop(0.6, b.color + (pulse * 0.08) + ')');
    bg.addColorStop(1,   b.color + '0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx - b.w * 0.3, 0);
    ctx.lineTo(bx + b.w * 0.3, 0);
    ctx.lineTo(bx + b.w * 1.8, GY);
    ctx.lineTo(bx - b.w * 1.8, GY);
    ctx.closePath();
    ctx.fill();
  }

  // Overcast heavy clouds
  const CATH_CLOUDS = [
    { bx: 300,  y: 75,  rx: 220, ry: 65, speed: 0.04, a: 0.32 },
    { bx: 1100, y: 130, rx: 180, ry: 48, speed: 0.03, a: 0.26 },
    { bx: 2000, y: 55,  rx: 260, ry: 72, speed: 0.05, a: 0.35 },
    { bx: 3200, y: 105, rx: 200, ry: 55, speed: 0.035, a: 0.28 },
    { bx: 4100, y: 85,  rx: 240, ry: 65, speed: 0.045, a: 0.30 },
    { bx: 700,  y: 200, rx: 160, ry: 40, speed: 0.025, a: 0.18 },
    { bx: 2700, y: 185, rx: 190, ry: 45, speed: 0.038, a: 0.20 },
  ];
  for (const c of CATH_CLOUDS) {
    const cx = ((c.bx + t * c.speed * 60) % 5400) - 200;
    const scx = cx - CAM.x * 0.06;
    if (scx + c.rx < 0 || scx - c.rx > VW) continue;
    ctx.fillStyle = `rgba(160,160,190,${c.a})`;
    ctx.shadowColor = 'rgba(130,130,175,0.3)'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(scx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(scx - c.rx * 0.38, c.y + c.ry * 0.35, c.rx * 0.58, c.ry * 0.68, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(scx + c.rx * 0.42, c.y + c.ry * 0.28, c.rx * 0.52, c.ry * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// ── CHAOS — floating debris + cracked sky + dimensional rifts ─────────────────
function _bgChaos(z, t) {
  if (z.chaosDebris) {
    for (let i = 0; i < z.chaosDebris.length; i++) {
      const d = z.chaosDebris[i];
      const dx = d.x - CAM.x;
      if (dx + d.w < -20 || dx > VW + 20) continue;
      const angle   = d.angle + t * 0.08 * (i % 2 === 0 ? 1 : -1);
      const floatY  = d.y + Math.sin(t * 0.6 + i * 1.4) * 12;
      const scx2    = dx + d.w / 2;
      const scy2    = floatY + d.h / 2 - CAM.y;

      ctx.save();
      ctx.translate(scx2, scy2);
      ctx.rotate(angle);
      ctx.fillStyle = `rgba(${18 + i * 3},0,${38 + i * 4},0.55)`;
      ctx.strokeStyle = `rgba(160,60,255,${0.18 + 0.1 * Math.sin(t + i)})`;
      ctx.lineWidth = 1;
      ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
      ctx.strokeStyle = `rgba(200,100,255,${0.28 + 0.2 * Math.sin(t * 2 + i)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-d.w * 0.3, -d.h * 0.4); ctx.lineTo(d.w * 0.2, d.h * 0.3);
      ctx.moveTo(-d.w * 0.1, d.h * 0.1);  ctx.lineTo(d.w * 0.4, -d.h * 0.2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Sky fracture lines
  ctx.strokeStyle = `rgba(160,60,255,${0.11 + 0.05 * Math.sin(t * 0.4)})`;
  ctx.lineWidth = 1.5;
  const CRACKS = [
    [[400,0],[420,80],[408,160],[448,220]],
    [[1200,0],[1188,60],[1218,130]],
    [[2500,0],[2512,90],[2478,180],[2518,260]],
    [[3800,0],[3820,70],[3798,150]],
    [[5200,0],[5188,80],[5208,170],[5178,240]],
    [[6600,0],[6622,60],[6588,140]],
  ];
  for (const crack of CRACKS) {
    const startX = crack[0][0] - CAM.x;
    if (startX < -100 || startX > VW + 100) continue;
    ctx.beginPath();
    crack.forEach(([cx2, cy2], idx) => {
      const sx = cx2 - CAM.x;
      if (idx === 0) ctx.moveTo(sx, cy2 - CAM.y); else ctx.lineTo(sx, cy2 - CAM.y);
    });
    ctx.stroke();
  }

  // Dimensional rift glow portals (rare floating circles)
  for (let i = 0; i < 3; i++) {
    const rx = (1200 + i * 2400) - CAM.x;
    if (rx < -100 || rx > VW + 100) continue;
    const ry2 = 280 + i * 60;
    const pulse = 0.3 + 0.3 * Math.sin(t * 1.8 + i * 2.1);
    ctx.strokeStyle = `rgba(180,60,255,${pulse * 0.55})`;
    ctx.lineWidth = 2;
    ctx.shadowColor = '#aa44ff'; ctx.shadowBlur = 12 * pulse;
    ctx.beginPath(); ctx.arc(rx, ry2, 28 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

// ── CORRUPT — pulsing red vignette + crawling void cracks ────────────────────
function _bgCorrupt(z, t) {
  const pulse = 0.03 + 0.02 * Math.sin(t * 1.8);
  const vg = ctx.createRadialGradient(
    CAM.x + VW / 2, CAM.y + VH / 2, VH * 0.3,
    CAM.x + VW / 2, CAM.y + VH / 2, VH * 0.9
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(180,0,40,${pulse})`);
  ctx.fillStyle = vg;
  ctx.fillRect(CAM.x, CAM.y, VW, VH);

  const crackSeeds = [120,480,950,1600,2300,3100,3900,4700,5500,6300,7100,7700];
  for (const sx of crackSeeds) {
    const scx3 = sx - CAM.x;
    if (scx3 + 300 < 0 || scx3 > VW) continue;
    const crackT = t * 0.3 + sx * 0.001;
    ctx.strokeStyle = `rgba(255,0,40,${0.1 + 0.07 * Math.sin(crackT * 2.1)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    let crx2 = scx3, cry2 = 100 + (sx % 300) - CAM.y;
    ctx.moveTo(crx2, cry2);
    for (let i = 0; i < 8; i++) {
      crx2 += 18 + ((sx + i * 37) % 22);
      cry2 += 24 + ((sx + i * 53) % 28) * (i % 2 === 0 ? 1 : -1);
      ctx.lineTo(crx2, cry2);
    }
    ctx.stroke();
  }
}

// ── RUINS — moonbeams, dust motes, ambient warm haze ─────────────────────────
function _bgRuins(z, t) {
  // Moonbeams through broken ceiling
  for (const bx of (z.moonbeamX || [])) {
    const sx = bx - CAM.x;
    if (sx < -80 || sx > VW + 80) continue;
    const pulse = 0.7 + 0.2 * Math.sin(t * 0.5 + bx * 0.003);
    const bg2 = ctx.createLinearGradient(sx, 0, sx, GY);
    bg2.addColorStop(0,   `rgba(200,180,130,${0.08 * pulse})`);
    bg2.addColorStop(0.7, `rgba(160,140,90,${0.03 * pulse})`);
    bg2.addColorStop(1,   'rgba(120,100,60,0)');
    ctx.fillStyle = bg2;
    ctx.beginPath();
    ctx.moveTo(sx - 15, 0); ctx.lineTo(sx + 15, 0);
    ctx.lineTo(sx + 55, GY); ctx.lineTo(sx - 55, GY);
    ctx.closePath(); ctx.fill();
  }
}

// ── HUT — candlelight glow + wooden beams + book spines ──────────────────────
function _bgHut(z, t) {
  // Wooden wall texture
  ctx.strokeStyle = 'rgba(110,65,25,0.25)';
  ctx.lineWidth = 1.2;
  for (let px = 0; px < 1200; px += 55) {
    ctx.beginPath(); ctx.moveTo(px, 80); ctx.lineTo(px, 700); ctx.stroke();
  }
  // Floor planks
  ctx.strokeStyle = 'rgba(90,55,20,0.35)'; ctx.lineWidth = 1;
  for (let px = 0; px < 1200; px += 80) {
    ctx.beginPath(); ctx.moveTo(px, 700); ctx.lineTo(px, 740); ctx.stroke();
  }
  // Ceiling beams
  ctx.fillStyle = 'rgba(70,40,15,0.45)';
  for (const bx of [100, 380, 660, 940]) { ctx.fillRect(bx, 80, 12, 620); }

  // Candlelight
  for (const [cx2, cy2] of [[300, 680], [600, 620], [900, 680]]) {
    const flicker = 0.7 + 0.3 * Math.sin(t * 8.3 + cx2 * 0.01);
    const candle = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, 160 * flicker);
    candle.addColorStop(0, `rgba(255,200,80,${0.18 * flicker})`);
    candle.addColorStop(0.5, `rgba(200,130,40,${0.08 * flicker})`);
    candle.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = candle;
    ctx.fillRect(0, 0, 1200, 1000);
    ctx.fillStyle = `rgba(255,220,80,${0.9 * flicker})`;
    ctx.shadowColor = '#ffaa20'; ctx.shadowBlur = 12 * flicker;
    ctx.beginPath(); ctx.ellipse(cx2, cy2, 4, 7 * flicker, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Book spines
  const BOOK_COLORS = ['#8B2020','#204060','#3a6030','#5a3a10','#402060','#606020'];
  for (const sx of [80, 940]) {
    for (const sy of [GY - 120, GY - 240, GY - 360, GY - 480]) {
      let bx = sx + 4, colorIdx = 0;
      while (bx < sx + 174) {
        const bw = 8 + (((bx * 7 + sy * 3) % 5));
        const bh = 18 + ((bx * 13 + sy) % 12);
        ctx.fillStyle = BOOK_COLORS[(colorIdx++) % BOOK_COLORS.length];
        ctx.fillRect(bx, sy - bh, bw, bh);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.5;
        ctx.strokeRect(bx, sy - bh, bw, bh);
        bx += bw + 1;
      }
    }
  }
}
