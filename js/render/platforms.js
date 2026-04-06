// render/platforms.js — zone-specific platform visuals
// Each zone gets completely different rendering: clouds, roots, volcanic rock, ruins, etc.

import { ctx, VW, VH } from '../canvas.js';
import { CAM, State }  from '../state.js';
import { ZONES }       from '../zones/zones.js';
import { GY }          from '../constants.js';

// ── Zone-colour palettes for ramps ─────────────────────────────────────────
const RAMP_STYLES = {
  fire:           { top: '#502010', body: '#2a0a04', edge: 'rgba(255,90,0,',    glow: true  },
  plants:         { top: '#3a220a', body: '#1e0e04', edge: 'rgba(40,90,20,',    glow: false },
  water:          { top: '#1a3a58', body: '#0a1e34', edge: 'rgba(60,160,220,',  glow: false },
  cathedral:      { top: '#1a1a2e', body: '#0e0e1c', edge: 'rgba(200,160,60,',  glow: false },
  ruins:          { top: '#3a2410', body: '#1e1208', edge: 'rgba(180,130,60,',  glow: false },
  chaos:          { top: '#2a0050', body: '#14002a', edge: 'rgba(180,60,255,',  glow: true  },
  corrupt:        { top: '#2a0010', body: '#140008', edge: 'rgba(255,0,50,',    glow: true  },
  dungeon_fire:   { top: '#3a1008', body: '#1e0602', edge: 'rgba(255,80,0,',    glow: true  },
  dungeon_water:  { top: '#0e2840', body: '#061420', edge: 'rgba(40,140,210,',  glow: false },
  dungeon_air:    { top: '#0a1830', body: '#040e20', edge: 'rgba(60,160,240,',  glow: false },
  dungeon_plants: { top: '#1a1a08', body: '#0c0e04', edge: 'rgba(160,220,120,', glow: false },
};

function _drawRamp(pl, z, id, t) {
  const style  = RAMP_STYLES[id] || { top: z.pc, body: z.gc, edge: z.acc + ',', glow: false };
  const lY     = pl._leftY;           // surface Y at left edge
  const rY     = pl._leftY + pl._rise; // surface Y at right edge
  const thick  = 22;
  const pulse  = style.glow ? 0.5 + 0.3 * Math.sin(t * 2 + pl.x * 0.015) : 0.6;

  ctx.save();

  // ── Body fill (parallelogram) ─────────────────────────────────────────────
  const g = ctx.createLinearGradient(pl.x, Math.min(lY, rY), pl.x, Math.max(lY, rY) + thick);
  g.addColorStop(0, style.body);
  g.addColorStop(1, '#030302');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(pl.x,         lY);
  ctx.lineTo(pl.x + pl.w,  rY);
  ctx.lineTo(pl.x + pl.w,  rY + thick);
  ctx.lineTo(pl.x,         lY + thick);
  ctx.closePath();
  ctx.fill();

  // ── Top surface line (the walkable edge) ─────────────────────────────────
  if (style.glow) {
    ctx.shadowColor = style.edge + '0.8)';
    ctx.shadowBlur  = 8 * pulse;
  }
  ctx.strokeStyle = style.edge + pulse + ')';
  ctx.lineWidth   = 2.5;
  ctx.beginPath();
  ctx.moveTo(pl.x,        lY);
  ctx.lineTo(pl.x + pl.w, rY);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── Surface texture (streaks along the slope) ────────────────────────────
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth   = 0.7;
  const streakCount = Math.floor(pl.w / 30);
  for (let i = 1; i < streakCount; i++) {
    const f  = i / streakCount;
    const sx = pl.x + f * pl.w;
    const sy = lY + f * pl._rise;
    ctx.beginPath();
    ctx.moveTo(sx,         sy);
    ctx.lineTo(sx,         sy + thick - 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPlatforms() {
  const z  = ZONES[State.currentZoneId];
  const id = State.currentZoneId;
  const t  = Date.now() / 1000;

  for (const pl of z.plats) {
    if (pl.x + pl.w < CAM.x - 60 || pl.x > CAM.x + VW + 60) continue;
    if (pl.y + pl.h < CAM.y - 60 || pl.y > CAM.y + VH + 60) continue;
    if (pl._bossGate && !pl.solid) continue;

    // Ramps get their own renderer regardless of zone
    if (pl._ramp) { _drawRamp(pl, z, id, t); continue; }

    // Visual-only columns (water zone arch pillars) — draw but no collision
    if (pl._col) { _drawColumn(pl, z, t); continue; }

    switch (id) {
      case 'air':       _air(pl, z, t);       break;
      case 'plants':    _plants(pl, z, t);    break;
      case 'water':     _water(pl, z, t);     break;
      case 'fire':      _fire(pl, z, t);      break;
      case 'cathedral': _cathedral(pl, z, t); break;
      case 'ruins':     _ruins(pl, z, t);     break;
      case 'chaos':     _chaos(pl, z, t);     break;
      case 'corrupt':   _corrupt(pl, z, t);   break;
      default:          _default(pl, z, t);   break;
    }
  }
}

// ── AIR — cloud platforms + rocky sky-island ground ──────────────────────────
function _air(pl, z, t) {
  if (pl.solid) { _skyIsland(pl, t); return; }
  _cloud(pl, t);
}

function _cloud(pl, t) {
  const cx = pl.x + pl.w / 2;
  const cy = pl.y + 7;
  const rx = pl.w / 2;

  // Drop shadow beneath cloud
  ctx.fillStyle = 'rgba(80,120,180,0.12)';
  ctx.beginPath();
  ctx.ellipse(cx, pl.y + pl.h + 10, rx * 0.65, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  ctx.shadowColor = 'rgba(160,210,255,0.65)';
  ctx.shadowBlur = 16;

  // Flat underside body
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, rx, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top bumps — number scales with width
  const nb = Math.max(2, Math.floor(pl.w / 48));
  for (let i = 0; i < nb; i++) {
    const frac = nb === 1 ? 0.5 : i / (nb - 1);
    const bx   = pl.x + 20 + frac * (pl.w - 40);
    const bw   = 15 + (i % 3) * 8;
    const bh   = 13 + (i % 2) * 7;
    ctx.beginPath();
    ctx.ellipse(bx, cy - 1, bw, bh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Subtle grey underside for depth
  ctx.fillStyle = 'rgba(140,180,230,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, pl.y + pl.h - 1, rx * 0.8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function _skyIsland(pl, t) {
  if (pl.w <= 44) {
    // Boss room wall pillar
    ctx.fillStyle = '#3a4858';
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = '#5a6878';
    ctx.fillRect(pl.x, pl.y, pl.w, 3);
    return;
  }
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0,   '#3a5060');
  g.addColorStop(0.2, '#2a3c4c');
  g.addColorStop(1,   '#0e1820');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  // Grassy top
  ctx.fillStyle = '#4a8a38';
  ctx.fillRect(pl.x, pl.y, pl.w, 7);
  ctx.fillStyle = '#5aaa44';
  for (let gx = pl.x + 8; gx < pl.x + pl.w - 8; gx += 22) {
    const gh = 3 + (gx % 5);
    ctx.fillRect(gx, pl.y - gh + 2, 3, gh);
    ctx.fillRect(gx + 6, pl.y - gh + 3, 2, gh - 1);
  }
  // Rock strata lines
  ctx.strokeStyle = 'rgba(15,25,35,0.35)';
  ctx.lineWidth = 0.8;
  for (let ly = pl.y + 14; ly < pl.y + pl.h; ly += 18) {
    ctx.beginPath();
    ctx.moveTo(pl.x + 2, ly);
    ctx.lineTo(pl.x + pl.w - 2, ly + (pl.x % 4 - 2));
    ctx.stroke();
  }
}

// ── PLANTS — root bridges with hanging vines + mossy trunks ──────────────────
function _plants(pl, z, t) {
  if (pl.solid) {
    if (pl.w <= 32) _treeTrunk(pl, t);
    else _forestFloor(pl, t);
    return;
  }
  _rootBridge(pl, t);
}

function _treeTrunk(pl, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x + pl.w, pl.y);
  g.addColorStop(0,    '#2e1406');
  g.addColorStop(0.35, '#4a2810');
  g.addColorStop(0.65, '#3d2008');
  g.addColorStop(1,    '#1e0c04');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  // Bark lines
  ctx.strokeStyle = 'rgba(12,4,0,0.5)';
  ctx.lineWidth = 0.9;
  for (let by = pl.y + 12; by < pl.y + pl.h; by += 22) {
    const j = (by % 7) - 3;
    ctx.beginPath();
    ctx.moveTo(pl.x + 2, by + j);
    ctx.bezierCurveTo(pl.x + pl.w * 0.45, by + j - 3, pl.x + pl.w * 0.7, by + j + 2, pl.x + pl.w - 2, by + j);
    ctx.stroke();
  }
  // Moss on side
  ctx.fillStyle = 'rgba(28,72,18,0.5)';
  for (let my = pl.y + 35; my < pl.y + pl.h; my += 32) {
    ctx.beginPath();
    ctx.ellipse(pl.x + 2, my, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function _forestFloor(pl, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0,   '#1c3e18');
  g.addColorStop(0.2, '#0d1e08');
  g.addColorStop(1,   '#050c04');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  // Moss bumps
  ctx.fillStyle = '#2a5e20';
  for (let mx = pl.x + 12; mx < pl.x + pl.w - 8; mx += 30) {
    ctx.beginPath();
    ctx.ellipse(mx, pl.y, (8 + (mx % 10)) * 0.5, 5 + (mx % 4), 0, 0, Math.PI);
    ctx.fill();
  }
  // Tiny mushrooms every ~70px
  ctx.fillStyle = '#cc4422';
  for (let sx = pl.x + 25; sx < pl.x + pl.w - 15; sx += 68) {
    ctx.beginPath(); ctx.arc(sx, pl.y - 6, 5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#5a2810';
    ctx.fillRect(sx - 1, pl.y - 6, 2, 6);
    ctx.fillStyle = '#cc4422';
  }
}

function _rootBridge(pl, t) {
  ctx.save();
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0,   '#4a2e0c');
  g.addColorStop(0.5, '#311a06');
  g.addColorStop(1,   '#1e0e04');
  ctx.fillStyle = g;

  // Irregular top edge
  ctx.beginPath();
  ctx.moveTo(pl.x, pl.y + pl.h);
  ctx.lineTo(pl.x, pl.y + 5);
  for (let rx = pl.x; rx <= pl.x + pl.w; rx += 14) {
    ctx.lineTo(rx, pl.y + 3 + Math.sin(rx * 0.18 + pl.y * 0.08) * 2.5);
  }
  ctx.lineTo(pl.x + pl.w, pl.y + pl.h);
  ctx.closePath();
  ctx.fill();

  // Moss top
  ctx.fillStyle = 'rgba(35,90,25,0.7)';
  ctx.fillRect(pl.x, pl.y, pl.w, 3);

  // Root grain lines
  ctx.strokeStyle = 'rgba(14,6,0,0.4)';
  ctx.lineWidth = 0.8;
  for (let rl = 0; rl < 3; rl++) {
    ctx.beginPath();
    ctx.moveTo(pl.x + 5, pl.y + 5 + rl * 4);
    for (let rx2 = pl.x + 5; rx2 < pl.x + pl.w - 5; rx2 += 20) {
      ctx.lineTo(rx2 + 8, pl.y + 5 + rl * 4 + Math.sin(rx2 * 0.2 + rl) * 1.5);
    }
    ctx.stroke();
  }

  // Hanging vines
  const vc = Math.max(2, Math.floor(pl.w / 38));
  for (let v = 0; v < vc; v++) {
    const frac = vc <= 1 ? 0.5 : v / (vc - 1);
    const vx   = pl.x + 8 + frac * (pl.w - 16);
    const vlen = 14 + ((v * 11 + Math.floor(pl.x / 10)) % 22);
    const sway = Math.sin(t * 0.7 + v * 1.4 + pl.x * 0.008) * 4;

    ctx.strokeStyle = `rgba(28,${58 + v * 8},16,0.85)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(vx, pl.y + pl.h);
    ctx.quadraticCurveTo(vx + sway * 0.6, pl.y + pl.h + vlen * 0.55, vx + sway, pl.y + pl.h + vlen);
    ctx.stroke();

    ctx.fillStyle = `rgba(30,${72 + v * 7},18,0.8)`;
    ctx.save();
    ctx.translate(vx + sway, pl.y + pl.h + vlen + 4);
    ctx.rotate(sway * 0.12);
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ── VISUAL-ONLY COLUMN — architectural pillar, no collision ──────────────────
function _drawColumn(pl, z, t) {
  const cx   = pl.x + pl.w / 2;
  const topY = pl._topY;
  const botY = GY + (z.id === 'water' ? 20 : 0);
  const w    = 14;
  const submerged = topY > (z.waterLine || GY - 180);
  const pulse = submerged ? 0.5 + 0.15 * Math.sin(t * 0.7 + pl.x * 0.005) : 0;

  // Shaft
  const g = ctx.createLinearGradient(cx, topY, cx, botY);
  g.addColorStop(0, submerged ? '#0c2e48' : '#1a3a5c');
  g.addColorStop(1, '#020810');
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, topY, w, botY - topY);

  // Capital (top decorative block)
  ctx.fillStyle = submerged ? '#0f344c' : '#1e4068';
  ctx.fillRect(cx - w / 2 - 3, topY, w + 6, 8);

  // Algae/barnacle texture if submerged
  if (submerged && pulse > 0) {
    ctx.fillStyle = `rgba(0,130,80,${0.3 + 0.15 * Math.sin(t + pl.x * 0.01)})`;
    for (let ay = topY + 20; ay < botY - 10; ay += 30) {
      ctx.beginPath();
      ctx.ellipse(cx - w / 2 + 2, ay, 3, 7 + Math.sin(t * 0.8 + ay * 0.05) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Vertical wear lines
  ctx.strokeStyle = submerged ? 'rgba(30,80,110,0.4)' : 'rgba(60,100,150,0.25)';
  ctx.lineWidth = 0.6;
  for (let lx = cx - w / 2 + 3; lx < cx + w / 2; lx += 5) {
    ctx.beginPath();
    ctx.moveTo(lx, topY + 10);
    ctx.lineTo(lx, botY - 4);
    ctx.stroke();
  }
}

// ── WATER — sunken ruins with algae, coral, caustic shimmer ──────────────────
function _water(pl, z, t) {
  const waterLine = z.waterLine || GY - 180;
  const submerged = pl.y > waterLine - 20;
  if (pl.solid) { _stoneWall(pl, submerged, t); return; }
  _ruinSlab(pl, submerged, t);
}

function _stoneWall(pl, submerged, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0, submerged ? '#0c2a3e' : '#1a3456');
  g.addColorStop(1, '#040e18');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  // Brick joints
  ctx.strokeStyle = 'rgba(0,55,85,0.3)';
  ctx.lineWidth = 0.7;
  const rh = 22;
  for (let by = pl.y; by < pl.y + pl.h; by += rh) {
    ctx.beginPath(); ctx.moveTo(pl.x, by); ctx.lineTo(pl.x + pl.w, by); ctx.stroke();
    const offset = Math.floor((by - pl.y) / rh) % 2 === 0 ? 0 : 30;
    for (let bx = pl.x + offset; bx < pl.x + pl.w; bx += 60) {
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + rh); ctx.stroke();
    }
  }
  if (submerged) {
    ctx.fillStyle = `rgba(0,${110 + Math.round(Math.sin(t * 0.6) * 20)},50,0.4)`;
    for (let ax = pl.x + 4; ax < pl.x + pl.w; ax += 18) {
      const ah = 6 + (ax % 12);
      ctx.beginPath(); ctx.ellipse(ax, pl.y + ah * 0.5, 4, ah, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function _ruinSlab(pl, submerged, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  if (submerged) { g.addColorStop(0, '#0e2e48'); g.addColorStop(1, '#061624'); }
  else           { g.addColorStop(0, '#223a5a'); g.addColorStop(1, '#0e1e34'); }
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

  if (submerged) {
    // Swaying kelp/algae on top
    ctx.lineWidth = 2.5;
    for (let cx2 = pl.x + 6; cx2 < pl.x + pl.w - 6; cx2 += 18) {
      const ch2 = 5 + ((cx2 + Math.floor(pl.y)) % 9);
      const sway = Math.sin(t * 1.2 + cx2 * 0.12) * 2;
      ctx.strokeStyle = `rgba(0,${130 + Math.round(Math.sin(t * 0.5) * 20)},70,0.65)`;
      ctx.beginPath();
      ctx.moveTo(cx2, pl.y);
      ctx.quadraticCurveTo(cx2 + sway, pl.y - ch2 * 0.5, cx2 + sway * 0.5, pl.y - ch2);
      ctx.stroke();
    }
    // Caustic shimmer
    const shimmer = 0.14 + 0.1 * Math.sin(t * 3.1 + pl.x * 0.04);
    ctx.strokeStyle = `rgba(80,200,255,${shimmer})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pl.x, pl.y);
    for (let wx = pl.x; wx <= pl.x + pl.w; wx += 10) {
      ctx.lineTo(wx, pl.y + Math.sin(t * 4 + wx * 0.1) * 1.5);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(80,140,200,0.65)';
    ctx.fillRect(pl.x, pl.y, pl.w, 2);
    ctx.fillStyle = 'rgba(0,20,50,0.2)';
    for (let dx = pl.x + 16; dx < pl.x + pl.w - 10; dx += 42) {
      ctx.beginPath(); ctx.ellipse(dx, pl.y + 6, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// ── FIRE — volcanic rock with lava crack veins and glow drips ────────────────
function _fire(pl, z, t) {
  if (pl.solid) { _volcanicGround(pl, t); return; }
  _lavaRock(pl, t);
}

function _volcanicGround(pl, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0,   '#2e1008');
  g.addColorStop(0.3, '#1c0804');
  g.addColorStop(1,   '#0a0202');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  const pulse = 0.5 + 0.3 * Math.sin(t * 1.8 + pl.x * 0.008);
  ctx.strokeStyle = `rgba(255,${Math.round(65 + 55 * pulse)},0,${0.4 * pulse})`;
  ctx.lineWidth = 1.1;
  for (let crx = pl.x + 14; crx < pl.x + pl.w - 8; crx += 55) {
    ctx.beginPath();
    ctx.moveTo(crx, pl.y + 2);
    ctx.lineTo(crx + 10, pl.y + pl.h * 0.38);
    ctx.lineTo(crx - 5, pl.y + pl.h * 0.7);
    ctx.stroke();
  }
}

function _lavaRock(pl, t) {
  const pulse = 0.5 + 0.4 * Math.sin(t * 2.2 + pl.x * 0.018);

  // Jagged silhouette
  ctx.fillStyle = '#200c04';
  ctx.beginPath();
  ctx.moveTo(pl.x + 4, pl.y + pl.h);
  ctx.lineTo(pl.x, pl.y + 10);
  ctx.lineTo(pl.x + 7, pl.y + 2);
  for (let rx = pl.x + 7; rx <= pl.x + pl.w - 7; rx += 16) {
    ctx.lineTo(rx, pl.y + Math.sin(rx * 0.25 + pl.y * 0.1) * 3);
  }
  ctx.lineTo(pl.x + pl.w - 7, pl.y + 2);
  ctx.lineTo(pl.x + pl.w, pl.y + 10);
  ctx.lineTo(pl.x + pl.w - 4, pl.y + pl.h);
  ctx.closePath();
  ctx.fill();

  // Glowing lava crack veins
  ctx.shadowColor = '#ff4400';
  ctx.shadowBlur = 8 * pulse;
  ctx.strokeStyle = `rgba(255,${Math.round(88 + 78 * pulse)},0,${0.7 * pulse})`;
  ctx.lineWidth = 1.8;
  const crackN = Math.max(1, Math.floor(pl.w / 32));
  for (let c = 0; c < crackN; c++) {
    const crx = pl.x + 12 + c * (pl.w / crackN);
    ctx.beginPath();
    ctx.moveTo(crx, pl.y + 3);
    ctx.lineTo(crx + 7, pl.y + 9);
    ctx.lineTo(crx - 4, pl.y + 14);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Orange glow drip below
  const dg = ctx.createLinearGradient(pl.x, pl.y + pl.h, pl.x, pl.y + pl.h + 22);
  dg.addColorStop(0, `rgba(255,70,0,${0.16 + 0.1 * Math.sin(t * 1.5 + pl.x * 0.01)})`);
  dg.addColorStop(1, 'rgba(255,40,0,0)');
  ctx.fillStyle = dg;
  ctx.fillRect(pl.x, pl.y + pl.h, pl.w, 22);
}

// ── CATHEDRAL — carved gothic stone with gold accents ────────────────────────
function _cathedral(pl, z, t) {
  const isWall = pl.w <= 44;
  if (pl.solid) { _cathedralStone(pl, isWall, z.acc, t); return; }
  _cathedralSlab(pl, z.acc, t);
}

function _cathedralStone(pl, isWall, acc, t) {
  ctx.fillStyle = '#0e0e1c';
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  ctx.strokeStyle = 'rgba(40,40,70,0.4)';
  ctx.lineWidth = 0.8;
  for (let by = pl.y; by < pl.y + pl.h; by += 24) {
    ctx.beginPath(); ctx.moveTo(pl.x, by); ctx.lineTo(pl.x + pl.w, by); ctx.stroke();
  }
  ctx.fillStyle = acc + '55';
  if (isWall) {
    ctx.fillRect(pl.x, pl.y, 2, pl.h);
    ctx.fillRect(pl.x + pl.w - 2, pl.y, 2, pl.h);
  } else {
    ctx.fillRect(pl.x, pl.y, pl.w, 3);
  }
}

function _cathedralSlab(pl, acc, t) {
  ctx.fillStyle = '#16162a';
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

  const glow = 0.55 + 0.2 * Math.sin(t * 1.2 + pl.x * 0.005);
  ctx.fillStyle = acc + Math.round(glow * 200).toString(16).padStart(2, '0');
  ctx.fillRect(pl.x, pl.y, pl.w, 2);

  ctx.strokeStyle = 'rgba(28,28,60,0.55)';
  ctx.lineWidth = 1;
  for (let px2 = pl.x + 48; px2 < pl.x + pl.w; px2 += 48) {
    ctx.beginPath(); ctx.moveTo(px2, pl.y); ctx.lineTo(px2, pl.y + pl.h); ctx.stroke();
  }

  if (pl.w > 100) {
    ctx.fillStyle = acc + '55';
    const cx2 = pl.x + pl.w / 2;
    ctx.beginPath();
    ctx.moveTo(cx2, pl.y + 5); ctx.lineTo(cx2 + 4, pl.y + 9);
    ctx.lineTo(cx2, pl.y + 13); ctx.lineTo(cx2 - 4, pl.y + 9);
    ctx.closePath(); ctx.fill();
  }
}

// ── RUINS — cracked sandstone with moss + collapse detail ────────────────────
function _ruins(pl, z, t) {
  if (pl.solid) { _ruinFloor(pl, t); return; }
  _crumbledSlab(pl, t);
}

function _ruinFloor(pl, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0, '#2e1e0c'); g.addColorStop(0.3, '#1e1008'); g.addColorStop(1, '#0e0804');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  ctx.strokeStyle = 'rgba(80,50,20,0.3)';
  ctx.lineWidth = 0.8;
  for (let tx = pl.x + 40; tx < pl.x + pl.w; tx += 40) {
    ctx.beginPath(); ctx.moveTo(tx, pl.y); ctx.lineTo(tx, pl.y + pl.h); ctx.stroke();
  }
}

function _crumbledSlab(pl, t) {
  const g = ctx.createLinearGradient(pl.x, pl.y, pl.x, pl.y + pl.h);
  g.addColorStop(0, '#3a2410'); g.addColorStop(0.5, '#281806'); g.addColorStop(1, '#180c04');
  ctx.fillStyle = g;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

  // Crack lines
  const seed = Math.floor(pl.x / 10);
  ctx.strokeStyle = 'rgba(200,140,60,0.22)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(pl.x + 10 + seed % 20, pl.y + 2);
  ctx.lineTo(pl.x + 30 + seed % 15, pl.y + 10);
  ctx.lineTo(pl.x + 20 + seed % 18, pl.y + pl.h - 2);
  ctx.stroke();
  if (pl.w > 80) {
    ctx.beginPath();
    ctx.moveTo(pl.x + pl.w - 22 - seed % 12, pl.y + 2);
    ctx.lineTo(pl.x + pl.w - 38 - seed % 8, pl.y + pl.h * 0.6);
    ctx.stroke();
  }

  ctx.fillStyle = '#aa885599';
  ctx.fillRect(pl.x, pl.y, pl.w, 2);

  ctx.fillStyle = 'rgba(50,80,20,0.32)';
  for (let mx = pl.x + 15 + seed % 10; mx < pl.x + pl.w - 12; mx += 50) {
    ctx.beginPath(); ctx.ellipse(mx, pl.y + 1, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ── CHAOS — fractured void-stone with dimensional rift energy ─────────────────
function _chaos(pl, z, t) {
  if (pl.solid) { _voidStone(pl, z.acc, t); return; }
  _chaosFragment(pl, z.acc, t);
}

function _voidStone(pl, acc, t) {
  ctx.fillStyle = '#0e001e';
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  const pulse = 0.3 + 0.2 * Math.sin(t * 1.5 + pl.x * 0.006);
  ctx.fillStyle = acc + Math.round(pulse * 80).toString(16).padStart(2, '0');
  ctx.fillRect(pl.x, pl.y, pl.w, 3);
  ctx.strokeStyle = `rgba(160,50,255,${0.14 + 0.1 * Math.sin(t * 2 + pl.x * 0.01)})`;
  ctx.lineWidth = 1;
  for (let vx = pl.x + 20; vx < pl.x + pl.w - 10; vx += 60) {
    ctx.beginPath(); ctx.moveTo(vx, pl.y + 5); ctx.lineTo(vx + 12, pl.y + pl.h * 0.55); ctx.stroke();
  }
}

function _chaosFragment(pl, acc, t) {
  const tilt = Math.sin(pl.x * 0.007) * 0.10 + Math.sin(t * 0.4 + pl.x * 0.003) * 0.04;
  const cx2  = pl.x + pl.w / 2;
  const cy2  = pl.y + pl.h / 2;

  ctx.save();
  ctx.translate(cx2, cy2);
  ctx.rotate(tilt);

  ctx.fillStyle = '#1c0038';
  ctx.fillRect(-pl.w / 2, -pl.h / 2, pl.w, pl.h);

  const pulse = 0.4 + 0.3 * Math.sin(t * 2.5 + pl.x * 0.02);
  ctx.strokeStyle = `rgba(180,60,255,${pulse})`;
  ctx.lineWidth = 1.4;
  ctx.shadowColor = '#aa44ff';
  ctx.shadowBlur = 5 * pulse;
  ctx.beginPath();
  ctx.moveTo(-pl.w * 0.35, -pl.h * 0.4); ctx.lineTo(pl.w * 0.2, pl.h * 0.3);
  ctx.moveTo(-pl.w * 0.1, pl.h * 0.2);   ctx.lineTo(pl.w * 0.38, -pl.h * 0.3);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = acc + Math.round(pulse * 200).toString(16).padStart(2, '0');
  ctx.fillRect(-pl.w / 2, -pl.h / 2, pl.w, 2);
  ctx.restore();
}

// ── CORRUPT — void-infected stone pulsing with red energy ────────────────────
function _corrupt(pl, z, t) {
  const pulse = 0.4 + 0.3 * Math.sin(t * 2 + pl.x * 0.015);
  if (pl.solid) {
    ctx.fillStyle = z.gc;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = `rgba(255,0,40,${0.24 + 0.14 * pulse})`;
    ctx.fillRect(pl.x, pl.y, pl.w, 3);
    ctx.fillStyle = `rgba(255,0,40,${0.07 * pulse})`;
    for (let cx2 = pl.x + 25; cx2 < pl.x + pl.w - 10; cx2 += 45) {
      ctx.fillRect(cx2, pl.y + 6, 2, 10);
    }
    return;
  }
  ctx.fillStyle = z.pc;
  ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  ctx.shadowColor = z.acc; ctx.shadowBlur = 4 * pulse;
  ctx.fillStyle = z.acc + Math.round((0.7 + 0.2 * pulse) * 255).toString(16).padStart(2, '0');
  ctx.fillRect(pl.x, pl.y, pl.w, 2);
  ctx.shadowBlur = 0;
  ctx.fillStyle = z.acc + '30';
  ctx.fillRect(pl.x, pl.y, 3, pl.h);
  ctx.fillRect(pl.x + pl.w - 3, pl.y, 3, pl.h);
  ctx.fillStyle = z.acc + '50';
  for (let cx2 = pl.x + 10; cx2 < pl.x + pl.w - 8; cx2 += 20) {
    ctx.fillRect(cx2, pl.y + 5, 2, 4);
  }
}

// ── DEFAULT ───────────────────────────────────────────────────────────────────
function _default(pl, z, t) {
  const acc = z.acc;
  if (pl.solid) {
    ctx.fillStyle = z.gc;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = acc + '40'; ctx.fillRect(pl.x, pl.y, pl.w, 3);
    ctx.fillStyle = acc + '18';
    for (let tx = pl.x + 30; tx < pl.x + pl.w - 10; tx += 50) {
      ctx.fillRect(tx, pl.y + 8, 2, 10);
    }
  } else {
    ctx.fillStyle = z.pc;
    ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
    ctx.fillStyle = acc + 'cc'; ctx.fillRect(pl.x, pl.y, pl.w, 2);
    ctx.fillStyle = acc + '35';
    ctx.fillRect(pl.x, pl.y, 3, pl.h);
    ctx.fillRect(pl.x + pl.w - 3, pl.y, 3, pl.h);
    ctx.fillStyle = acc + '30';
    for (let tx = pl.x + 10; tx < pl.x + pl.w - 8; tx += 20) {
      ctx.fillRect(tx, pl.y + 7, 3, 3);
    }
  }
}
