// render/parallax.js — animated per-zone parallax layers

import { ctx, VW, VH }  from '../canvas.js';
import { GY }           from '../constants.js';
import { CAM, State }   from '../state.js';
import { ZONES }        from '../zones/zones.js';

// ── Per-zone particle pools (initialised lazily) ─────────────────────────────
const _particles = {};
function getParticles(id, count, factory) {
  if (!_particles[id]) _particles[id] = Array.from({length: count}, factory);
  return _particles[id];
}

function tree(x, y, w, h, col) {
  ctx.fillStyle = col;
  const tw = w * .11;
  ctx.fillRect(x + w/2 - tw/2, y + h*.55, tw, h*.45);
  ctx.beginPath();
  ctx.moveTo(x + w/2, y); ctx.lineTo(x + w, y + h*.42);
  ctx.lineTo(x + w*.72, y + h*.36); ctx.lineTo(x + w*.9, y + h*.62);
  ctx.lineTo(x + w*.1, y + h*.62); ctx.lineTo(x + w*.28, y + h*.36);
  ctx.lineTo(x, y + h*.42); ctx.closePath(); ctx.fill();
}

// ── Fire ──────────────────────────────────────────────────────────────────────
function drawFire(ox, oy, t) {
  // ── Volcanic silhouettes (layered) ────────────────────────────────────────
  const VOLCS2 = [
    { x: 200,  h: 320, w: 380 }, { x: 800,  h: 420, w: 480 },
    { x: 1600, h: 280, w: 340 }, { x: 2300, h: 460, w: 520 },
    { x: 3100, h: 350, w: 400 }, { x: 3900, h: 490, w: 560 },
    { x: 4800, h: 310, w: 370 }, { x: 5600, h: 430, w: 490 },
    { x: 6400, h: 360, w: 420 },
  ];
  // Far layer (darker, smaller)
  ctx.fillStyle = '#0a0200';
  for (const v of VOLCS2) {
    ctx.beginPath();
    ctx.moveTo(ox + v.x - v.w * 0.6, oy + GY + 30);
    ctx.lineTo(ox + v.x, oy + GY - v.h * 0.7);
    ctx.lineTo(ox + v.x + v.w * 0.6, oy + GY + 30);
    ctx.closePath(); ctx.fill();
  }
  // Mid layer
  ctx.fillStyle = '#0f0300';
  for (const v of VOLCS2) {
    ctx.beginPath();
    ctx.moveTo(ox + v.x - v.w * 0.42, oy + GY + 20);
    ctx.lineTo(ox + v.x + v.w * 0.06, oy + GY - v.h);
    ctx.lineTo(ox + v.x + v.w * 0.42, oy + GY + 20);
    ctx.closePath(); ctx.fill();
  }

  // ── Lava glow at horizon ──────────────────────────────────────────────────
  for (let i = 0; i < 6; i++) {
    const lx = ox + 200 + i * 650;
    const glow = 0.4 + 0.4 * Math.sin(t * 1.8 + i * 1.1);
    const lg = ctx.createLinearGradient(lx, oy + GY, lx, oy + GY + 40);
    lg.addColorStop(0, `rgba(255,120,0,${glow * 0.5})`);
    lg.addColorStop(1, 'rgba(255,40,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx, oy + GY, 80 + i * 10, 40);
  }

  // ── Ash cloud puffs drifting across sky ───────────────────────────────────
  ctx.fillStyle = 'rgba(30,12,5,0.55)';
  for (let i = 0; i < 8; i++) {
    const ax = ((ox + i * 600 + t * 25 * (0.5 + i * 0.08)) % (VW + 900)) - 450;
    const ay2 = oy + 60 + i * 50 + Math.sin(t * 0.3 + i * 1.2) * 20;
    const arx = 80 + i * 18;
    const ary = 22 + i * 5;
    ctx.beginPath(); ctx.ellipse(ax, ay2, arx, ary, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ax - arx * 0.38, ay2 + ary * 0.2, arx * 0.55, ary * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ax + arx * 0.35, ay2 + ary * 0.15, arx * 0.5, ary * 0.65, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ── Ember particles ────────────────────────────────────────────────────────
  const embers = getParticles('fire_embers', 50, (_, i) => ({
    x: 300+i*170, y: GY-Math.random()*350,
    vy: -(0.3+Math.random()*0.8), vx: (Math.random()-0.5)*0.5,
    r: 1+Math.random()*2.5, life: Math.random(),
  }));
  for (const e of embers) {
    e.y += e.vy; e.x += e.vx + Math.sin(t * 1.1 + e.x * 0.01) * 0.35; e.life += 0.007;
    if (e.y < GY - 520 || e.life > 1) { e.y = GY + 10; e.x = ox + 200 + Math.random() * 5500; e.life = 0; }
    const alpha = Math.sin(e.life * Math.PI) * 0.9;
    ctx.fillStyle = `rgba(255,${Math.round(75 + e.life * 130)},0,${alpha})`;
    ctx.beginPath(); ctx.arc(ox + e.x, oy + e.y, e.r, 0, Math.PI * 2); ctx.fill();
  }

  // ── Volcanic lava pools glowing at base ───────────────────────────────────
  for (let i = 0; i < 4; i++) {
    const lx2 = ox + 400 + i * 900;
    const pulse = 0.5 + 0.4 * Math.sin(t * 2.2 + i * 1.5);
    ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 20 * pulse;
    ctx.fillStyle = `rgba(255,80,0,${0.2 * pulse})`;
    ctx.beginPath(); ctx.ellipse(lx2, oy + GY + 8, 100 + i * 18, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// ── Water ─────────────────────────────────────────────────────────────────────
function drawWater(ox, oy, t) {
  ctx.fillStyle = '#020810';
  for (let i=0;i<5;i++) ctx.fillRect(ox+200+i*420, oy+120, 55+i*8, 960);
  for (let i = 0; i < 12; i++) {
    const kx = ox + 80 + i*320;
    const sway = Math.sin(t*0.9 + i*0.7) * 18;
    ctx.strokeStyle = `rgba(0,${80+i*8},${60+i*10},0.55)`;
    ctx.lineWidth = 3 + (i%3);
    ctx.beginPath();
    ctx.moveTo(kx, oy+GY+5);
    ctx.bezierCurveTo(kx + sway, oy+GY-120, kx - sway*0.5, oy+GY-240, kx + sway*0.3, oy+GY-340);
    ctx.stroke();
  }
  const bubbles = getParticles('water_bubbles', 30, (_, i) => ({
    x: 100 + i * 250, y: GY - Math.random()*400,
    vy: -(0.4 + Math.random()*0.6), r: 1.5 + Math.random()*3.5, life: Math.random(),
  }));
  for (const b of bubbles) {
    b.y += b.vy; b.x += Math.sin(t*0.8 + b.x*0.02)*0.5; b.life += 0.006;
    if (b.y < GY - 500 || b.life > 1) { b.y = GY+5; b.x = ox + 100 + Math.random()*3500; b.life = 0; }
    const alpha = Math.sin(b.life * Math.PI) * 0.5;
    ctx.strokeStyle = `rgba(100,220,255,${alpha})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(ox + b.x, oy + b.y, b.r, 0, Math.PI*2); ctx.stroke();
  }
  const fish = getParticles('water_fish', 8, (_, i) => ({
    x: i*900, y: 200 + Math.random()*300, speed: 0.3 + Math.random()*0.4, dir: Math.random()<0.5?1:-1,
  }));
  for (const f of fish) {
    f.x += f.speed * f.dir;
    if (f.x > 8200) f.x = -100; if (f.x < -100) f.x = 8200;
    const fx = ox + f.x, fy = oy + f.y;
    const tail = Math.sin(t*3 + f.x*0.01) * 6;
    ctx.fillStyle = 'rgba(30,120,200,0.35)';
    ctx.save(); ctx.translate(fx, fy); ctx.scale(f.dir, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI*2);
    ctx.moveTo(-22, 0); ctx.lineTo(-34, -8+tail); ctx.lineTo(-34, 8+tail); ctx.closePath();
    ctx.fill(); ctx.restore();
  }
}

// ── Air ───────────────────────────────────────────────────────────────────────
function drawAir(ox, oy, t) {
  // Deep sky atmospheric bands
  for (let i = 0; i < 5; i++) {
    const ay   = 40 + i * 55;
    const wave = Math.sin(t * 0.25 + i * 1.1) * 25;
    const hue  = 195 + i * 18 + Math.sin(t * 0.15) * 12;
    const ag = ctx.createLinearGradient(ox, oy + ay, ox, oy + ay + 55);
    ag.addColorStop(0,   `hsla(${hue},75%,65%,0)`);
    ag.addColorStop(0.5, `hsla(${hue},75%,65%,${0.09 + 0.04 * Math.sin(t * 0.5 + i)})`);
    ag.addColorStop(1,   `hsla(${hue},75%,65%,0)`);
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.ellipse(ox + VW * 0.5 + wave, oy + ay + 27, VW * 0.85, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Distant mountain silhouettes
  ctx.fillStyle = 'rgba(60,100,140,0.12)';
  const MTNS = [[300,GY-30],[800,GY-80],[1500,GY-50],[2400,GY-90],[3500,GY-60],[4800,GY-80],[6200,GY-45],[7500,GY-70]];
  for (const [mx, my] of MTNS) {
    ctx.beginPath(); ctx.moveTo(ox+mx-120, oy+GY+40); ctx.lineTo(ox+mx, oy+my); ctx.lineTo(ox+mx+120, oy+GY+40); ctx.closePath(); ctx.fill();
  }
  // Dark storm clouds far below
  ctx.fillStyle = 'rgba(30,50,80,0.42)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.ellipse(ox+80+i*580+Math.sin(t*0.08+i)*30, oy+GY-20+i*12, 200+i*20, 55+i*8, 0, 0, Math.PI*2); ctx.fill();
  }
  // Windmill
  ctx.fillStyle = 'rgba(20,50,80,0.5)'; ctx.fillRect(ox+1070, oy+200, 10, 200);
  ctx.save(); ctx.translate(ox+1075, oy+208); ctx.fillStyle = 'rgba(28,62,88,0.5)';
  for (let b=0;b<4;b++) { ctx.save(); ctx.rotate(b*Math.PI/2+t*0.55); ctx.fillRect(-3,-65,6,65); ctx.restore(); }
  ctx.restore();
  // Wind streaks
  for (let i = 0; i < 12; i++) {
    const wx = ((ox+i*420+t*120*(0.5+i*0.08)) % (VW+800))-400;
    const wy = oy+80+i*40+Math.sin(t*0.35+i)*18;
    ctx.strokeStyle = `rgba(160,210,255,${0.05+0.03*Math.sin(t*1.4+i)})`; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx+35+i*18, wy+1); ctx.stroke();
  }
  // Distant floating ruins
  ctx.fillStyle = 'rgba(18,36,58,0.38)';
  for (let i=0;i<6;i++) { const rx=ox+200+i*1100, ry=oy+GY-320-i*20; ctx.fillRect(rx, ry, 14, 180+i*25); ctx.fillRect(rx-8, ry, 30, 12); }
  // Bird flock
  const bd = getParticles('air_birds', 1, () => ({ x: 300, y: 160 }));
  bd[0].x = (bd[0].x+0.35) % 8200;
  const bxp=ox+bd[0].x, byp=oy+bd[0].y+Math.sin(t*0.5)*18;
  ctx.strokeStyle='rgba(100,160,230,0.42)'; ctx.lineWidth=1.5;
  for (const [ddx,ddy] of [[0,0],[-28,10],[-56,18],[28,10],[56,18]]) {
    const flap=Math.sin(t*4+ddx*0.1)*5;
    ctx.beginPath(); ctx.moveTo(bxp+ddx-7,byp+ddy+flap); ctx.lineTo(bxp+ddx,byp+ddy); ctx.lineTo(bxp+ddx+7,byp+ddy+flap); ctx.stroke();
  }
}

// ── Plants ────────────────────────────────────────────────────────────────────
function drawPlants(ox, oy, t) {
  // Giant background trees
  for (let i=0;i<5;i++) tree(ox+80+i*460, oy+60, 320, 600, '#03060a');

  // Dense vine curtains hanging between trees
  for (let ci = 0; ci < 8; ci++) {
    const cvx = ox + 300 + ci * 680;
    const vineCount = 18;
    for (let v = 0; v < vineCount; v++) {
      const vx2   = cvx + (v / (vineCount-1)) * 220 - 110;
      const vlen2 = 200 + (v % 5) * 60 + Math.sin(v * 0.8 + ci) * 40;
      const sway2 = Math.sin(t * 0.4 + v * 0.7 + ci * 1.3) * 10;
      ctx.strokeStyle = `rgba(15,${45 + v * 3},8,${0.45 + 0.1 * (v % 3)})`;
      ctx.lineWidth = 1 + (v % 3) * 0.5;
      ctx.beginPath();
      ctx.moveTo(vx2, oy);
      ctx.quadraticCurveTo(vx2 + sway2, oy + vlen2 * 0.5, vx2 + sway2 * 0.7, oy + vlen2);
      ctx.stroke();
      // Leaf clusters at intervals
      if (v % 3 === 0) {
        ctx.fillStyle = `rgba(20,${60 + v * 4},12,0.5)`;
        ctx.beginPath(); ctx.ellipse(vx2 + sway2 * 0.5, oy + vlen2 * 0.6, 5, 9, sway2*0.04, 0, Math.PI*2); ctx.fill();
      }
    }
  }

  // Massive exposed root systems at ground level
  ctx.strokeStyle = 'rgba(25,12,4,0.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const rx2 = ox + 200 + i * 820;
    for (let r = 0; r < 4; r++) {
      const angle2 = 0.3 + r * 0.35;
      const rlen  = 120 + r * 30;
      ctx.lineWidth = 3 - r * 0.5;
      ctx.beginPath();
      ctx.moveTo(rx2, oy + GY);
      ctx.bezierCurveTo(
        rx2 + Math.cos(angle2) * rlen * 0.4, oy + GY + rlen * 0.3,
        rx2 + Math.cos(angle2) * rlen * 0.8, oy + GY + rlen * 0.6,
        rx2 + Math.cos(angle2) * rlen, oy + GY + rlen * 0.9
      );
      ctx.stroke();
    }
  }

  // Hanging background vines (far layer)
  for (let i = 0; i < 14; i++) {
    const vx3  = ox + 60 + i * 380;
    const sway3 = Math.sin(t * 0.7 + i * 0.9) * 12;
    const vlen3 = 120 + i * 20;
    ctx.strokeStyle = `rgba(28,${78+i*6},18,0.5)`; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(vx3, oy + 40);
    ctx.quadraticCurveTo(vx3 + sway3, oy + vlen3 * 0.5, vx3 + sway3 * 0.5, oy + vlen3);
    ctx.stroke();
    ctx.fillStyle = `rgba(38,${98+i*5},28,0.48)`;
    ctx.beginPath(); ctx.ellipse(vx3+sway3*0.5, oy+vlen3, 6, 10, sway3*0.06, 0, Math.PI*2); ctx.fill();
  }

  // Falling leaf particles
  const leaves = getParticles('plants_leaves', 30, (_, i) => ({
    x: i*270, y: 50+Math.random()*500, vy: 0.3+Math.random()*0.4,
    vx: (Math.random()-0.5)*0.3, r: 3+Math.random()*4, angle: Math.random()*Math.PI*2,
    hue: 90+Math.random()*50,
  }));
  for (const l of leaves) {
    l.y += l.vy; l.x += l.vx + Math.sin(t*0.6+l.x*0.01)*0.4; l.angle += 0.02;
    if (l.y > GY+20) { l.y=-20; l.x=ox+Math.random()*5000; }
    ctx.save(); ctx.translate(ox+l.x, oy+l.y); ctx.rotate(l.angle);
    ctx.fillStyle = `hsla(${l.hue},60%,22%,0.55)`;
    ctx.beginPath(); ctx.ellipse(0, 0, l.r, l.r*1.8, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
  }

  // Thick background tree columns
  ctx.fillStyle = '#040c06';
  for (let i=0;i<7;i++) { ctx.fillRect(ox+40+i*330, oy, 10, 520+i*18); ctx.fillRect(ox+20+i*330, oy+55, 7, 420+i*14); }

  // Bioluminescent spore particles (large glowing clusters)
  const spores = getParticles('plants_spores', 25, (_, i) => ({ x: i*400+100, y: 180+Math.random()*420, r: 2+Math.random()*3.5, phase: Math.random()*Math.PI*2 }));
  for (const s of spores) {
    s.y += Math.sin(t*0.4+s.phase)*0.5;
    const glow = 0.3+0.3*Math.sin(t*1.5+s.phase);
    ctx.shadowColor = '#44ff88'; ctx.shadowBlur = 10;
    ctx.fillStyle = `rgba(55,255,110,${glow*0.75})`;
    ctx.beginPath(); ctx.arc(ox+s.x, oy+s.y, s.r, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
  }
}

// ── Cathedral ─────────────────────────────────────────────────────────────────
function drawCathedral(ox, oy, t) {
  ctx.fillStyle = '#070710';
  ctx.fillRect(ox+1260, oy+50, 120, 960); ctx.fillRect(ox+1180, oy+180, 280, 820);
  ctx.beginPath(); ctx.arc(ox+1320, oy+300, 55, 0, Math.PI*2);
  ctx.strokeStyle = '#0d0d1e'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#0a0a18';
  for (let i=0;i<6;i++) { const cx = ox+80+i*500; ctx.fillRect(cx, oy+280, 22, 800); ctx.beginPath(); ctx.arc(cx+11, oy+282, 18, Math.PI, 0); ctx.fill(); }
  const torches = [ox+200, ox+700, ox+1400, ox+2100, ox+2900, ox+3600, ox+4200];
  for (let i = 0; i < torches.length; i++) {
    const tx = torches[i], ty = oy + GY - 80;
    const flicker = 0.7 + 0.3*Math.sin(t*9.1 + i*2.3);
    const tg = ctx.createRadialGradient(tx, ty, 0, tx, ty, 90*flicker);
    tg.addColorStop(0, `rgba(255,180,60,${0.12*flicker})`); tg.addColorStop(1, 'rgba(255,120,0,0)');
    ctx.fillStyle = tg; ctx.fillRect(tx-90, ty-90, 180, 180);
    ctx.fillStyle = `rgba(255,${Math.round(160+70*flicker)},40,${0.85*flicker})`;
    ctx.shadowColor = '#ffaa20'; ctx.shadowBlur = 10*flicker;
    ctx.beginPath(); ctx.ellipse(tx, ty, 3, 8*flicker, 0, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
  }
  const motes = getParticles('cathedral_motes', 30, (_, i) => ({
    x: i*160, y: 100+Math.random()*500, r: 0.8+Math.random()*1.2,
    vy: -(0.05+Math.random()*0.1), phase: Math.random()*Math.PI*2,
  }));
  for (const m of motes) {
    m.y += m.vy; m.x += Math.sin(t*0.3+m.phase)*0.2; if (m.y < 50) { m.y = GY - 20; m.x = ox + Math.random()*4800; }
    ctx.fillStyle = `rgba(200,180,255,${0.2+0.15*Math.sin(t*0.8+m.phase)})`;
    ctx.beginPath(); ctx.arc(ox+m.x, oy+m.y, m.r, 0, Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = '#080812';
  for (let i=0;i<4;i++) {
    const ax = ox+80+i*740;
    ctx.fillRect(ax, oy+420, 18, 700); ctx.fillRect(ax+140, oy+420, 18, 700);
    ctx.beginPath(); ctx.arc(ax+9, oy+422, 130, Math.PI, 0, false); ctx.fill();
    ctx.beginPath(); ctx.arc(ax+149, oy+422, 130, Math.PI, 0, false); ctx.fill();
  }
}

// ── Chaos ─────────────────────────────────────────────────────────────────────
function drawChaos(ox, oy, t) {
  // Background: void sky with dimensional rift lines
  for (let i = 0; i < 5; i++) {
    if (Math.sin(t * 3 + i * 1.7) > 0.82) {
      // Lightning-like rift tears in the sky
      ctx.strokeStyle = `rgba(180,60,255,${0.3 + Math.random() * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      let ly = oy + 30, lx = ox + 250 + i * 700 - CAM.x * 0.06;
      ctx.moveTo(lx, ly);
      for (let s = 0; s < 9; s++) {
        ly += 45 + Math.random() * 35;
        lx += (Math.random() - 0.5) * 50;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
  }

  // Floating reality shards: tilted rectangles drifting slowly
  const shardDefs = [
    { x: 140, y: 160, w: 90,  h: 45, baseAngle: 0.3  },
    { x: 460, y: 220, w: 70,  h: 35, baseAngle: -0.5 },
    { x: 760, y: 140, w: 100, h: 50, baseAngle: 0.8  },
    { x: 1080,y: 200, w: 80,  h: 40, baseAngle: -0.25},
    { x: 1400,y: 170, w: 110, h: 55, baseAngle: 0.55 },
    { x: 1720,y: 240, w: 75,  h: 38, baseAngle: -0.7 },
    { x: 2040,y: 180, w: 95,  h: 48, baseAngle: 0.4  },
    { x: 2360,y: 210, w: 85,  h: 42, baseAngle: -0.3 },
    { x: 2680,y: 155, w: 105, h: 52, baseAngle: 0.65 },
  ];
  for (const s of shardDefs) {
    const sx = ox + s.x - CAM.x * 0.14;
    const sy = oy + s.y - CAM.y * 0.1;
    const ang = s.baseAngle + Math.sin(t * 0.3 + s.x * 0.004) * 0.08;
    ctx.save();
    ctx.translate(sx + s.w / 2, sy + s.h / 2);
    ctx.rotate(ang);
    ctx.fillStyle = '#12002a';
    ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
    const pulse = 0.4 + 0.3 * Math.sin(t * 1.8 + s.x * 0.008);
    ctx.strokeStyle = `rgba(160,40,255,${pulse * 0.6})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
    ctx.restore();
  }

  // Orbiting void fragments
  const orbiters = getParticles('chaos_orb', 6, (_, i) => ({
    angle: (i / 6) * Math.PI * 2, cx: 3500 + (i % 2) * 400, cy: 320, radius: 55 + i * 18,
  }));
  for (const o of orbiters) {
    o.angle += 0.018;
    const pulse = 0.3 + 0.2 * Math.sin(t * 2.5 + o.cx * 0.003);
    ctx.fillStyle = `rgba(160,50,255,${pulse})`;
    ctx.save();
    ctx.translate(ox + o.cx + Math.cos(o.angle) * o.radius - CAM.x * 0.1,
                  oy + o.cy + Math.sin(o.angle) * o.radius * 0.4);
    ctx.rotate(o.angle * 2);
    ctx.fillRect(-9, -5, 18, 10);
    ctx.restore();
  }
}

// ── Corrupt ───────────────────────────────────────────────────────────────────
function drawCorrupt(ox, oy, t) {
  ctx.fillStyle = '#0a0008';
  for (let i=0;i<5;i++) ctx.fillRect(ox+180+i*510, oy+50, 48+i*9, 960);
  for (let i = 0; i < 8; i++) {
    const vx = ox + 150 + i*500;
    ctx.strokeStyle = `rgba(255,0,60,${(0.3+0.3*Math.sin(t*2.5+i*0.9))*0.4})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(vx, oy+80); ctx.bezierCurveTo(vx+40, oy+200, vx-30, oy+400, vx+20, oy+600); ctx.stroke();
  }
  ctx.fillStyle = '#0d000e';
  for (let i=0;i<5;i++) { ctx.fillRect(ox+65+i*470, oy+240, 12, 820); ctx.fillRect(ox+45+i*470, oy+310, 9, 670); }
  const cspores = getParticles('corrupt_spores', 15, (_, i) => ({ x: i*520, y: 150+Math.random()*400, r: 2+Math.random()*3, phase: Math.random()*Math.PI*2, vy: -(0.1+Math.random()*0.2) }));
  for (const s of cspores) {
    s.y += s.vy; if (s.y < 50) s.y = GY-30;
    ctx.fillStyle = `rgba(255,0,80,${(0.25+0.2*Math.sin(t*2+s.phase))*0.6})`;
    ctx.beginPath(); ctx.arc(ox+s.x, oy+s.y, s.r, 0, Math.PI*2); ctx.fill();
  }
}

// ── Ruins ─────────────────────────────────────────────────────────────────────
function drawRuins(ox, oy, t) {
  // Distant skyline: city silhouettes tilting at different angles
  // Buildings get progressively more tilted left→right (city sinking into sinkhole)
  const buildings = [
    { x: 80,   w: 60,  h: 340, tilt: -0.04 },  // far left: nearly upright
    { x: 180,  w: 40,  h: 280, tilt: -0.06 },
    { x: 260,  w: 80,  h: 400, tilt: -0.08 },
    { x: 420,  w: 50,  h: 320, tilt: -0.11 },
    { x: 540,  w: 70,  h: 380, tilt: -0.14 },  // mid-zone: noticeable tilt
    { x: 680,  w: 45,  h: 260, tilt: -0.18 },
    { x: 780,  w: 90,  h: 430, tilt: -0.22 },  // sinkhole zone: heavy lean
    { x: 940,  w: 55,  h: 300, tilt: -0.28 },
    { x: 1060, w: 70,  h: 350, tilt: -0.35 },
    { x: 1200, w: 48,  h: 280, tilt: -0.20 },  // right side: starting to fall other way
    { x: 1320, w: 85,  h: 420, tilt: -0.15 },
    { x: 1480, w: 55,  h: 320, tilt: -0.10 },
    { x: 1600, w: 75,  h: 370, tilt: -0.07 },
    { x: 1740, w: 45,  h: 260, tilt: -0.04 },
  ];

  for (const b of buildings) {
    const bx = ox + b.x - CAM.x * 0.18;
    const by = oy + GY - b.h - CAM.y * 0.12;
    ctx.save();
    ctx.translate(bx + b.w / 2, oy + GY - CAM.y * 0.12);
    ctx.rotate(b.tilt);
    ctx.fillStyle = '#0d0900';
    ctx.fillRect(-b.w / 2, -b.h, b.w, b.h);
    // Window slits (dark patches)
    ctx.fillStyle = '#070500';
    for (let wy = -b.h + 20; wy < -20; wy += 48) {
      for (let wx = -b.w / 2 + 8; wx < b.w / 2 - 8; wx += 18) {
        ctx.fillRect(wx, wy, 7, 14);
      }
    }
    ctx.restore();
  }

  // Dust motes drifting rightward (the city crumbles)
  const dust = getParticles('ruins_dust', 24, (_, i) => ({
    x: i * 210, y: 120 + Math.random() * 500,
    r: 1 + Math.random() * 2.5, vx: 0.3 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
  }));
  for (const d of dust) {
    d.x += d.vx; if (d.x > 5100) d.x = 0;
    d.y += Math.sin(t * 0.5 + d.phase) * 0.25;
    ctx.fillStyle = `rgba(190,150,90,${0.18 + 0.1 * Math.sin(t * 0.7 + d.phase)})`;
    ctx.beginPath(); ctx.arc(ox + d.x - CAM.x * 0.12, oy + d.y, d.r, 0, Math.PI * 2); ctx.fill();
  }

  // Moon shafts penetrating the dust
  for (let i = 0; i < 4; i++) {
    const mx  = ox + 400 + i * 1100 - CAM.x * 0.08;
    const mw  = 50 + i * 12;
    const mg  = ctx.createLinearGradient(mx, oy, mx, oy + GY);
    mg.addColorStop(0, `rgba(220,200,140,${0.06 + 0.03 * Math.sin(t * 0.4 + i)})`);
    mg.addColorStop(1, 'rgba(220,200,140,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(mx, oy);
    ctx.lineTo(mx + mw, oy);
    ctx.lineTo(mx + mw * 2.5, oy + GY);
    ctx.lineTo(mx - mw * 0.8, oy + GY);
    ctx.closePath();
    ctx.fill();
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────
export function drawParallax() {
  const id = State.currentZoneId;
  const t  = Date.now() / 1000;
  const p0x = -CAM.x*0.08, p0y = -CAM.y*0.08;
  const p1x = -CAM.x*0.22, p1y = -CAM.y*0.22;

  ctx.save();
  const useP0 = id === 'fire' || id === 'chaos';
  const px = useP0 ? p0x : p1x;
  const py = useP0 ? p0y : p1y;
  ctx.translate(px, py);
  switch (id) {
    case 'fire':      drawFire(0, 0, t);      break;
    case 'water':     drawWater(0, 0, t);     break;
    case 'air':       drawAir(0, 0, t);       break;
    case 'plants':    drawPlants(0, 0, t);    break;
    case 'cathedral': drawCathedral(0, 0, t); break;
    case 'chaos':     drawChaos(0, 0, t);     break;
    case 'corrupt':   drawCorrupt(0, 0, t);   break;
    case 'ruins':     drawRuins(0, 0, t);     break;
  }
  ctx.restore();
}
